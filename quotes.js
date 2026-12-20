'use strict'
;(()=>{
 const chart=document.querySelector('.chart'),orig=chart.getAttribute('aria-label')
 const board=document.createElement('section')
 board.id='marketBoard'
 board.hidden=true
 const t=oxLabel
 const label=t('Bazar qiymətləri','Piyasa fiyatları','Market prices')
 const pairs=repo.list.filter(x=>['fx','crypto'].includes(x.category)||['XAU-USD','XAG-USD','XPT-USD','XPD-USD'].includes(x.id))
 board.innerHTML='<div class="mb-controls"><span id="mbLogo"></span><select id="mbPair" aria-label="'+label+'">'+pairs.map(x=>'<option value="'+x.id+'">'+x.symbol+'</option>').join('')+'</select><select id="mbFrame" aria-label="'+t('İnterval','Aralık','Interval')+'"><option value="1">1 min</option><option value="5">5 min</option><option value="15">15 min</option><option value="60">1 h</option></select><button id="mbReload" aria-label="'+t('Yenilə','Yenile','Refresh')+'">↻</button></div><div class="mb-info"><strong id="mbPrice"></strong><span id="mbDelta"></span></div><div id="mbPlot"><canvas id="mbGraph" tabindex="0" role="img"></canvas><p role="status" id="mbMessage"></p></div><footer><a id="mbSource" target="_blank" rel="noopener"></a><time id="mbTime"></time></footer>'
 chart.append(board)
 const el=k=>board.querySelector('#mb'+k),picker=el('Pair'),frame=el('Frame'),canvas=el('Graph')
 const links={Kraken:'https://www.kraken.com/prices',CBAR:'https://www.cbar.az/currency/rates',ECB:'https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html'}
 let data=null,ctrl,timer,hover=null
 function draw(){
  if(!data||board.hidden)return
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(w<120||h<54)return
  const dpr=Math.min(2,devicePixelRatio||1)
  canvas.width=w*dpr;canvas.height=h*dpr
  const c=canvas.getContext('2d')
  c.scale(dpr,dpr)
  const crypto=data.source==='Kraken',rows=data.points.slice(-Math.max(12,Math.floor((w-80)/(crypto?7:4))))
  const highs=rows.map(r=>crypto?r[2]:r[1]),lows=rows.map(r=>crypto?r[3]:r[1])
  const high=Math.max(...highs),low=Math.min(...lows),spread=high-low||high*.002
  const digits=Math.min(8,Math.max(2,Math.ceil(-Math.log10(spread))+2))
  const fmt=n=>n.toFixed(digits)
  const start=12,end=w-Math.max(70,fmt(high).length*7+13),step=(end-start)/rows.length
  const X=i=>start+step*(i+.5),Y=n=>10+(high+spread*.1-n)/(spread*1.2)*(h-46)
  const green='#34d88d',red='#ff6176'
  function line(x,y,u,v,col){c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()}
  c.font='11px system-ui';c.textBaseline='middle'
  const count=Math.max(1,Math.min(5,Math.floor(h/53)))
  for(let i=0;i<=count;i++){
   const n=high+spread*.1-spread*1.2*i/count
   line(start,Y(n),end,Y(n),'#87959226');c.fillStyle='#94a39f';c.fillText(fmt(n),end+6,Y(n))
  }
  for(let i=0;i<rows.length;i++){
   const r=rows[i],x=X(i)
   if(crypto){
    const col=r[4]>=r[1]?green:red
    line(x,Y(r[2]),x,Y(r[3]),col);c.fillStyle=col;c.fillRect(x-step*.32,Math.min(Y(r[1]),Y(r[4])),step*.64,Math.max(1,Math.abs(Y(r[4])-Y(r[1]))))
   }else{
    c.lineWidth=2
    if(i)line(X(i-1),Y(rows[i-1][1]),x,Y(r[1]),green)
    c.lineWidth=1;c.fillStyle=green;c.beginPath();c.arc(x,Y(r[1]),2.5,0,Math.PI*2);c.fill()
   }
   if(i%Math.ceil(rows.length/Math.max(2,Math.floor((end-start)/80)))===0){
    c.fillStyle='#94a39f';c.fillText(new Date(r[0]).toISOString().slice(crypto?11:5,crypto?16:10),x-8,h-12)
   }
  }
  const index=hover===null?rows.length-1:Math.max(0,Math.min(rows.length-1,Math.floor((hover-start)/step)))
  const row=rows[index],price=row.at(-1),diff=(price/(crypto?row[1]:(data.points[data.points.length-rows.length+index-1]?.[1]||price))-1)*100
  c.setLineDash([4,4]);line(start,Y(price),end,Y(price),green)
  if(hover!==null)line(X(index),10,X(index),h-26,'#a6b2b6')
  el('Price').textContent=fmt(price)
  el('Delta').textContent=(diff>=0?'+':'')+diff.toFixed(2)+'%'
  el('Delta').style.color=diff>=0?green:red
  el('Time').textContent=new Date(row[0]).toISOString().slice(0,crypto?16:10).replace('T',' ')+(crypto?' UTC':'')
  canvas.setAttribute('aria-label',[picker.value,fmt(price),el('Time').textContent].join(' · '))
  canvas.onkeydown=e=>{if(!['ArrowLeft','ArrowRight'].includes(e.key))return;e.preventDefault();hover=X(Math.min(rows.length-1,Math.max(0,index+(e.key==='ArrowLeft'?-1:1))));draw()}
 }
 async function load(quiet=false){
  clearTimeout(timer);ctrl?.abort()
  if(board.hidden||document.hidden)return
  ctrl=new AbortController()
  const {signal}=ctrl,asset=repo.get(picker.value),isCrypto=asset.category==='crypto'
  el('Logo').innerHTML=assetIcon(asset)
  frame.hidden=!isCrypto
  if(!quiet){data=null;hover=null;canvas.width=1;el('Message').textContent=t('Yüklənir…','Yükleniyor…','Loading…')
   for(const k of ['Price','Delta','Time','Source'])el(k).textContent=''
  }
  try{
   const res=await fetch('/api/quotes?pair='+picker.value+'&interval='+(isCrypto?frame.value:1),{signal,credentials:'omit'})
   if(!res.ok)throw Error()
   const next=await res.json()
   if(signal.aborted)return
   if(!next.points?.length||!links[next.source])throw Error()
   if(isCrypto && Math.abs(Date.now()-next.points.at(-1)[0])>(Number(frame.value)+5)*60000)throw Error()
   data=next
   el('Message').textContent=''
   el('Source').href=links[data.source]
   el('Source').textContent=data.source+' · '+(isCrypto?frame.value+' min':t('Gündəlik','Günlük','Daily'))
   draw()
  }catch{
   if(signal.aborted)return
   data=null;canvas.width=1;canvas.removeAttribute('aria-label')
   for(const k of ['Price','Delta','Time','Source'])el(k).textContent=''
   el('Message').textContent=t('Qiymət alınmadı. Yenidən sına.','Fiyat alınamadı. Tekrar dene.','Price unavailable. Try again.')
  }
  if(!signal.aborted)timer=setTimeout(()=>load(true),isCrypto?30000:1800000)
 }
 canvas.onpointermove=e=>{hover=e.offsetX;draw()}
 canvas.onpointerleave=canvas.onblur=()=>{hover=null;draw()}
 picker.onchange=frame.onchange=el('Reload').onclick=()=>load()
 new ResizeObserver(draw).observe(el('Plot'))
 window.showMarket=on=>{
  chart.setAttribute('aria-label',on?label:orig)
  if(on===!board.hidden)return
  board.hidden=!on
  if(on){picker.value=pairs.some(x=>x.id===pref.symbol)?pref.symbol:'BTC-USD';load()}
  else{ctrl?.abort();clearTimeout(timer)}
 }
 document.addEventListener('visibilitychange',()=>{if(!board.hidden)load(true)})
})()
