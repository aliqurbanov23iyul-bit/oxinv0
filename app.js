document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]')
  if(!link)return
  if(!menu.hidden)setMenu(false,false)
  const target=document.getElementById(link.hash.slice(1))
  if(!target)return
  target.tabIndex=-1;target.focus({preventScroll:true})
})

const markets=[
 [OX.t('ui.forex'),'EUR / USD',OX.t('ui.a.pair.shows.the.relative'),'€','#275ed6'],
 [OX.t('ui.crypto'),'Bitcoin',OX.t('ui.bitcoin.is.a.digital.asset'),'₿','#ec8808'],
 [OX.t('ui.stocks'),OX.t('ui.company.share'),OX.t('ui.a.share.represents.part.ownership'),'%','#7c57db'],
 [OX.t('ui.commodities'),OX.t('ui.gold'),OX.t('ui.commodities.include.physical.goods.such'),'Au','#ba8828']
]
const coin=(s,c)=>`<span aria-hidden="true" class="coin" style="--color:${c}">${s}</span>`
$('.marketButtons').innerHTML=markets.map(([name])=>`<button>${name}${icon('up')}</button>`).join('')
all('.marketButtons button').forEach((b,i)=>b.onclick=()=>{
  const [,name,desc,s,c]=markets[i]
  all('.marketButtons button').forEach(el=>el.setAttribute('aria-pressed',el===b))
  $('.marketInfo').innerHTML=coin(s,c)+'<h3>'+name+'</h3><p>'+desc+'</p><a class="marketGuide" href="'+OX.url(['doviz','kripto','hisse','emtia'][i])+("\">"+OX.t('ui.explore.the.example')+" ")+icon('right')+'</a>'
  $(".marketInfo").insertAdjacentHTML("beforeend",'<div class="marketSpark" data-visual lang="en" dir="ltr" translate="no" aria-hidden="true">'+spark(75+i,50,"#16d978")+'</div>')
  appear($(".marketInfo"))
})
$('.marketButtons button').click()
const month=samples(137,720)
function spark(seed,count,color,fill=false){
  const series=fill?month.slice(-count):samples(seed,count)
  if(!fill&&color!=='#16d978')series.reverse()
  const low=Math.min(...series), range=Math.max(...series)-low
  const pts=series.map((y,i)=>[i*200/(count-1),69-65*(y-low)/range]).join(' ')
  return `<svg viewBox="0 0 200 74" preserveAspectRatio="none" aria-hidden="true">
  ${fill?`<defs><linearGradient id="shade-${seed}" x2="0%" y2="100%"><stop stop-color="#14df8055"/><stop offset="1" stop-color="#14df8000"/></linearGradient></defs><polygon points="0,74 ${pts} 200,74" fill="url(#shade-${seed})"/>`:''}
  <polyline pathLength="1" fill="none" points="${pts}" stroke="${color}" stroke-width="${fill?1:3}"/></svg>`
}
$('.listMock').innerHTML=instruments.slice(0,3).map(([name,s,c],i)=>`<div>${coin(s,c)}${name}${spark(15+i,31,i===2?'#ff6269':'#16d978')}</div>`).join('')
all('.intervals button').forEach((b,i)=>b.onclick=()=>{
  all('.intervals button').forEach(el=>el.setAttribute('aria-pressed',b===el))
  $('.chartMock').innerHTML=spark(137,[24,168,720][i],'#16d978',true);appear($('.chartMock'))
})
$('.intervals button').click()
all('.features article,.panel').forEach(el=>{
  el.onpointermove=e=>{
    if(reduced.matches||e.pointerType!=='mouse')return
    const r=el.getBoundingClientRect()
    el.style.setProperty('--ry',5*((e.clientX-r.left)/r.width-.5)+'deg')
    el.style.setProperty('--rx',-5*((e.clientY-r.top)/r.height-.5)+'deg')
  }
  el.onpointerleave=()=>{
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
  }
})
const visibility=new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.classList.toggle('motionIdle',!entry.isIntersecting)
})
all('.panel,.community,.payDeck,.marketInfo,.labCard,.features,.hero').forEach(el=>visibility.observe(el))
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  reveal.unobserve(target)
  if(reduced.matches)return
  if(target.matches('.labCard')){
    target.classList.add('labVisible')
    return
  }
  const mask=target.tagName==='FIGURE'
  target.animate([{clipPath:mask?'inset(14% 8% round 40px)':'inset(0 0 100%)',transform:'translateY(24px)'},{clipPath:mask?'inset(0 round 26px)':'inset(-12%)',transform:'none'}],{duration:900,easing:'cubic-bezier(.2,.72,.19,1)'})
}),{threshold:.12})
all('.pad h2,figure,.explore h2,.labCard').forEach(el=>reveal.observe(el))

let dirty=true,raf=0,lastPaint=0,ringDraw,ready=false
const hero=$('.hero'),portrait=$('.portrait')
const clamp=v=>Math.min(1,Math.max(0,v))
const updateMotion=installMotion()
function invalidate(){
  dirty=true
  if(!raf&&ready)raf=requestAnimationFrame(paint)
}
function paint(time){
  raf=0
  const motion=!reduced.matches
  if(document.hidden||!menu.hidden||document.querySelector('#access').open)return
  if(!dirty&&time-lastPaint<32){raf=requestAnimationFrame(paint);return}
  lastPaint=time;dirty=false
  const t=motion?time*.001:0,h=innerHeight
  const sculpture=$('#sculpture')
  const a=hero.getBoundingClientRect(),c=sculpture.getBoundingClientRect()
  let animate=false
  header.classList.toggle('scrolled',scrollY>24)
  animate=updateMotion(t,h,motion,a)
  if(c.top<h&&c.bottom>0){
    const p=motion?clamp((h-c.top)/(h+c.height)):.5
    ringDraw??=scene(sculpture,true)
    ringDraw(.43+p*.46,.23+Math.sin(t*.57)*.3-p*.61,-1.47+2.18*p+Math.sin(.41*t)*.22,.72+.09*Math.sin(p*Math.PI))
    animate=true
  }
  if(motion&&animate&&!document.hidden&&!raf)raf=requestAnimationFrame(paint)
}
for(const evt of ['scroll','resize','pageshow'])window.addEventListener(evt,invalidate,{passive:true})
reduced.onchange=invalidate
document.addEventListener('visibilitychange',invalidate)
new MutationObserver(invalidate).observe(menu,{attributeFilter:['hidden']})
new MutationObserver(invalidate).observe($('#access'),{attributeFilter:['open']})
document.fonts.ready.then(()=>{ready=true;invalidate()})