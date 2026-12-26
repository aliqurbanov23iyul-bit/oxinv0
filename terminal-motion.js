/* Presentation only. Events are emitted once the server has accepted an order or settled it. */
;(() => {
  'use strict'
  const chart = document.querySelector('.workspace .canvas')
  const ticker = document.querySelector('.workspace .ticker .quote')
  if (!chart || !ticker) return
  const one = selector => document.querySelector(selector)
  const svgNS = 'http://www.w3.org/2000/svg'
  function svg(tag,attrs){
    const el = document.createElementNS(svgNS,tag)
    for(const [key,value] of Object.entries(attrs)) el.setAttribute(key,value)
    return el
  }
  const canMove = () => !document.hidden && !document.documentElement.classList.contains('reduced') &&
    !matchMedia('(prefers-reduced-motion:reduce)').matches && !!Element.prototype.animate
  const animate = (el,frames,duration=350,delay=0) => {
    if(el && canMove()) return el.animate(frames,{duration,delay,easing:'cubic-bezier(.18,.74,.2,1)',fill:'backwards'})
  }
  const colors = () => typeof pref !== 'undefined' ? pref.colors : ['#42e9af','#ff7184']
  const flash = (node,color) => animate(node,[{color,transform:'translateY(2px)'},{color,offset:.38},{transform:'none'}],660)
  const spark = svg('svg',{viewBox:'0 0 78 28',class:'ox-spark','aria-hidden':'true'})
  const stroke = svg('path',{fill:'none','stroke-linejoin':'round','stroke-linecap':'round','stroke-width':1.65})
  const dot = svg('circle',{r:2.1})
  spark.append(stroke,dot)
  ticker.prepend(spark)
  let sparkStamp
  function miniChart(){
    if(!spark.clientWidth || typeof geo==='undefined' || !geo?.bars?.length)return
    const stampTime=Math.floor(Date.now()/1000)
    if(sparkStamp===pref.symbol+'-'+stampTime)return
    const values = Array.from({length:41},(_,i)=>current(pref.symbol,stampTime-3600+90*i))
    const stamp=pref.symbol+'-'+stampTime
    if(!values.every(Number.isFinite)){spark.style.visibility='hidden';return}
    spark.style.visibility=''
    sparkStamp=stamp
    const lo=Math.min(...values), hi=Math.max(...values)
    const y=n=>hi===lo?14:24-(n-lo)*20/(hi-lo)
    const ink=colors()[values.at(-1)>=values[0]?0:1]
    const path=values.map((v,i)=>(i?'L':'M')+(2+i*72/(values.length-1)).toFixed(1)+' '+y(v).toFixed(1)).join(' ')
    stroke.setAttribute('d',path)
    stroke.setAttribute('stroke',ink)
    dot.setAttribute('cx',74)
    dot.setAttribute('cy',y(values.at(-1)))
    dot.setAttribute('fill',ink)
  }
  function refresh(){
    if(document.hidden)return
    miniChart()
    if(typeof book==='undefined'||!book.open?.length)return
    const now=Date.now()/1000
    for(const el of document.querySelectorAll('#positions .position[data-id]')){
      const order=book.open.find(p=>p.id===el.dataset.id)
      if(!order)continue
      el.style.setProperty('--ox-left',Math.min(1,Math.max(0,(order.expires-now)/order.seconds)))
      el.style.setProperty('--ox-entry',colors()[order.side==='up'?0:1])
    }
  }
  setInterval(refresh,500)
  document.addEventListener('visibilitychange',refresh)
  requestAnimationFrame(refresh)
  function point(order,closing){
    if(typeof geo==='undefined'||!geo || typeof pref==='undefined'||pref.symbol!==order.asset)return
    const x=geo.x(closing?order.ended:order.started), y=geo.y(closing?order.exit:order.entry)
    if(!Number.isFinite(x+y)||x<0||y<0||x>geo.w||y>geo.height)return
    const bounds=one('#plot').getBoundingClientRect()
    return {x:x+bounds.left,y:y+bounds.top}
  }
  // A short light trail follows the confirmed order from the control to its entry point.
  function trace(order,sideButton,ink,closing=false){
    if(!canMove()||document.querySelector('dialog[open]'))return
    const dest=point(order,closing)
    if(!dest)return
    const fx=svg('svg',{width:'100%',height:'100%','aria-hidden':'true'})
    fx.style.cssText='position:fixed;inset:0;display:block;z-index:6;pointer-events:none;overflow:hidden'
    document.body.append(fx)
    setTimeout(()=>fx.remove(),1450)
    const {x,y}=dest
    const delay=closing?0:320
    if(!closing&&sideButton){
      const rect=sideButton.getBoundingClientRect()
      const sx=rect.left+rect.width*.5,sy=rect.top+rect.height*.5
      const path=svg('path',{d:'M'+sx+' '+sy+' Q'+(sx*.55+x*.45)+' '+(Math.min(sy,y)-Math.min(60,Math.abs(y-sy)*.4))+' '+x+' '+y,
        fill:'none',stroke:ink,'stroke-linecap':'round','stroke-width':2.4,pathLength:100,'stroke-dasharray':'20 110'})
      path.style.filter='drop-shadow(0 0 4px '+ink+')'
      path.style.opacity=0
      fx.append(path)
      path.animate([{strokeDashoffset:20,opacity:.3},{opacity:1,offset:.4},{strokeDashoffset:-100,opacity:.1}],{duration:360,easing:'cubic-bezier(.3,.04,.6,1)'})
    }
    const center=svg('g',{transform:'translate('+x+','+y+')'})
    fx.append(center)
    for(const [r,offset] of [[24,0],[38,80]]){
      const ring=svg('circle',{cx:0,cy:0,r,stroke:ink,fill:'none','stroke-width':1.6})
      ring.style.opacity=0
      center.append(ring)
      animate(ring,[{opacity:.96,transform:'scale(.09)'},{opacity:.5,offset:.4},{opacity:0,transform:'scale(1.24)'}],620,delay+offset)
    }
    const mark=svg('g',{})
    center.append(mark)
    mark.style.opacity=0
    mark.append(svg('circle',{r:12,fill:'#0b151a',stroke:ink,'stroke-width':1.5}),
      svg('path',{d:closing?'M-5 0L-1 4L6 -4':order.side==='up'?'M-5 2 L0 -3 L5 2':'M-5 -2 L0 3 L5 -2',stroke:ink,fill:'none','stroke-linecap':'round','stroke-linejoin':'round','stroke-width':2.3}))
    animate(mark,[{opacity:0,transform:'scale(.25)'},{opacity:1,transform:'scale(1.08)',offset:.22},{opacity:1,transform:'scale(1)',offset:.7},{opacity:0,transform:'scale(.7)'}],820,delay)
  }
  document.addEventListener('oxinvo:demo-open',e=>{
    const p=e.detail?.position
    if(!p)return
    const btn=one('[data-direction="'+(p.side==='up'?'up':'down')+'"]'),ink=colors()[p.side==='up'?0:1]
    animate(btn,[{transform:'scale(.96)'},{transform:'scale(1.015)',offset:.45},{transform:'none'}],320)
    flash(one('#cash'),ink)
    requestAnimationFrame(()=>{
      refresh()
      trace(p,btn,ink)
      const row=[...document.querySelectorAll('#positions .position')].find(el=>el.dataset.id===p.id)
      animate(row,[{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],390)
    })
  })
  document.addEventListener('oxinvo:demo-close',e=>{
    const positions=e.detail?.positions
    if(!positions?.length)return
    const total=positions.reduce((sum,p)=>sum+p.pnl,0)
    const color=total===0?'#bfd3ed':colors()[total>0?0:1]
    flash(one('#cash'),color)
    requestAnimationFrame(()=>{
      const result=positions.find(p=>p.asset===pref.symbol)
      if(result)trace(result,null,result.pnl===0?'#bfd3ed':colors()[result.pnl>0?0:1],true)
      const notice=one('body>#announcer:not([hidden])')
      if(notice)animate(notice,[{boxShadow:'0 0 0 1px '+color},{boxShadow:'0 0 0 1px transparent'}],1100)
    })
  })
  document.querySelector('.workspace aside')?.addEventListener('click',e=>{
    const button=e.target.closest('.presets button,.stepper button')
    if(!button||button.disabled)return
    animate(button,[{transform:'scale(.93)'},{transform:'none'}],280)
  })
})()
