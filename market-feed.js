'use strict'
// Kraken public trades only. There are no credentials or order endpoints in this feed.
class ExchangeFeed extends SyntheticFeed {
  pairs = new Set(['BTC-USD','ETH-USD','SOL-USD'])
  ticks = new Map()
  history = new Map()
  pending = new Map()
  revision = 0
  heartbeat = 0
  retryAt = 0
  online = false
  live(id){return this.pairs.has(id)}
  ingest(id,rows){
    if(!this.live(id))return
    const ticks=this.ticks.get(id)||[]
    const clean=rows.filter(([t,v])=>Number.isFinite(t)&&t>0&&Number.isFinite(v)&&v>0)
    if(!clean.length)return
    if(ticks.length && clean[0][2]>ticks.at(-1)[2] && clean[0][0]>=ticks.at(-1)[0]){
      ticks.push(...clean)
      if(ticks.length>30000)ticks.splice(0,2000)
      this.revision++
      return
    }
    // REST snapshots may arrive after the stream. Keep the exchange sequence.
    const merged=new Map([...ticks,...clean].map(r=>[r[2],r]))
    this.ticks.set(id,[...merged.values()].sort((a,b)=>a[0]-b[0]||a[2]-b[2]).slice(-30000))
    this.revision++
  }
  connect(){
    const clock=Date.now()
    if(this.socket && clock-this.heartbeat<12000)return
    if(clock<this.retryAt)return
    this.socket?.close()
    this.online=false
    this.retryAt=clock+6000
    this.heartbeat=clock
    let ws
    try{ws=new WebSocket('wss://ws.kraken.com/v2')}catch{return}
    this.connectionId=crypto.randomUUID()
    this.socket=ws
    ws.onopen=()=>{
      if(this.socket===ws)ws.send(JSON.stringify({method:'subscribe',params:{channel:'trade',symbol:Array.from(this.pairs,id=>id.replace('-','/')),snapshot:true}}))
    }
    ws.onclose=()=>{if(this.socket===ws){this.online=false;this.socket=null}}
    ws.onmessage=e=>{
      if(this.socket!==ws)return
      let event
      try{event=JSON.parse(e.data)}catch{return}
      this.heartbeat=Date.now()
      if(event.channel==='status')this.online=event.data?.[0]?.system==='online'
      if(event.channel!=='trade'||!Array.isArray(event.data))return
      for(const id of this.pairs){
        const rows=event.data.filter(x=>x.symbol===id.replace('-','/')).map(x=>[Date.parse(x.timestamp),x.price,x.trade_id])
        if(rows.length){this.ingest(id,rows);this.onPrice?.(id)}
      }
    }
  }
  async load(id,frame){
    if(!this.live(id))return
    const interval=frame<60?'trades':frame/60
    const key=id+':'+interval
    if((this.pending.get(key)||0)>Date.now())return
    this.pending.set(key,Date.now()+60000)
    try{
      const response=await fetch('/api/quotes?pair='+id+'&interval='+interval,{credentials:'omit',signal:AbortSignal.timeout(10000)})
      if(!response.ok)throw Error()
      const data=await response.json()
      if(data.source!=='Kraken'||!data.points?.length)throw Error()
      if(interval==='trades')this.ingest(id,data.points)
      else{
        this.history.set(key,new Map(data.points.map(([t,open,high,low,close])=>[t/1000,{time:t/1000,open,high,low,close}])))
        this.revision++
      }
    }catch{this.pending.set(key,Date.now()+15000)}
  }
  indexAt(id,ms){
    const rows=this.ticks.get(id)||[]
    let l=0,r=rows.length
    while(l<r){const m=(l+r)>>1;if(rows[m][0]<=ms)l=m+1;else r=m}
    return l-1
  }
  last(id,ms){
    return this.ticks.get(id)?.[this.indexAt(id,ms)]
  }
  ready(id,ms=Date.now()){
    const tick=this.last(id,ms)
    return !!(tick && ms-tick[0]<=15000 && this.online && this.socket?.readyState===1 && Date.now()-this.heartbeat<4500)
  }
  price(id,t){
    if(!this.live(id))return super.price(id,t)
    const ms=Math.min(Date.now(),t*1000+999)
    return this.last(id,ms)?.[1]??this.history.get(id+':1')?.get(bucket(t,60))?.close??NaN
  }
  bar(id,t,frame,now){
    if(!this.live(id))return super.bar(id,t,frame,now)
    const time=bucket(t,frame)
    const saved=this.history.get(id+':'+frame/60)?.get(time)
    if(saved && time+frame<=now)return saved
    const from=time*1000,end=Math.min(Date.now(),from+frame*1000-1)
    const rows=this.ticks.get(id)||[]
    let first,close,high=-Infinity,low=Infinity
    for(let i=this.indexAt(id,end);i>=0 && rows[i][0]>=from;i--){
      const [ms,v]=rows[i]
      if(ms>end)continue
      close??=v
      first=v
      high=Math.max(high,v);low=Math.min(low,v)
    }
    if(saved)return {...saved,high:Math.max(saved.high,high),low:Math.min(saved.low,low),close:close??saved.close}
    const prior=this.last(id,from-1)
    if(!first && (!prior||from-prior[0]>15000))return null
    const open=first??prior[1]
    return {time,open,high:first?high:open,low:first?low:open,close:close??open}
  }
  // A lost feed voids the practice position. No invented closing price.
  result(p,ms,manual,checked){
    const end=Math.min(ms,p.deadlineMs)
    const tick=this.last(p.asset,end)
    // Another tab must not settle a position against its own socket.
    if(p.session!==this.session && ms<p.deadlineMs+2500)return null
    if(!this.ready(p.asset,end)||p.session!==this.session||ms-checked>5500){
      return {reason:'void',ended:Math.floor(end/1000),exit:null,pnl:0}
    }
    let exit=tick[1],ended=Math.floor(end/1000)
    let reason=end===p.deadlineMs?'expired':manual?'manual':''
    if(p.stop||p.take){
      const rows=this.ticks.get(p.asset)||[]
      for(let i=this.indexAt(p.asset,checked)+1;i<rows.length;i++){
        const [ts,value]=rows[i]
        if(ts>end)break
        if(ts<=checked||ts>end)continue
        const pnl=gain(p,value)
        if((p.stop&&pnl<=-p.stop)||(p.take&&pnl>=p.take)){
          reason=pnl<0?'stop':'take';exit=value;ended=Math.floor(ts/1000);break
        }
      }
    }
    if(!reason)return null
    return {reason,ended,exit,pnl:reason==='expired'?expiryResult(p,exit):gain(p,exit)}
  }
  get session(){return this.connectionId}
}
