// Only the explicit language choice is persisted. Simulation state stays in this document.
const OX=(()=>{
 const {id,lang,config,options}=JSON.parse(document.querySelector('#localeData').textContent)
 let state=config[lang],numbers,plurals,clock
 function formatters(){
  numbers=new Map()
  plurals=new Intl.PluralRules(state.format)
  clock=new Intl.DateTimeFormat(state.format,{timeStyle:'medium'})
 }
 formatters()
 function num(n,digits=0,width=1){
  const key=digits+'-'+width
  if(!numbers.has(key))numbers.set(key,new Intl.NumberFormat(state.format,{minimumIntegerDigits:width,minimumFractionDigits:digits,maximumFractionDigits:digits}))
  return numbers.get(key).format(n)
 }
 function t(key){
  if(!Object.hasOwn(state.words,key))throw Error('Missing UI key '+key)
  return state.words[key]
 }
 function url(ref){
  const [page,anchor]=ref.split('#')
  if(!Object.hasOwn(state.urls,page))throw Error('Unknown page '+page)
  return state.urls[page]+(anchor?'#'+anchor:'')
 }
 function remember(code){
  try{document.cookie='ox_locale='+code+'; Path=/; Max-Age=31536000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')}catch{}
 }
 function switchTerminal(code){
  if(!config[code])return
  state=config[code]
  formatters()
  const doc=document.documentElement
  doc.lang=state.format
  doc.dir=code==='ar'?'rtl':'ltr'
  document.title=t('practiceTitle')
  document.querySelector('meta[name=description]').content=t('terminalMeta')
  document.querySelector('link[rel=canonical]').href=document.querySelector('link[hreflang="'+state.format+'"]').href
  const comments=document.createTreeWalker(document.body,NodeFilter.SHOW_COMMENT)
  while(comments.nextNode()){
   const node=comments.currentNode
   if(!node.data.startsWith('msg:')||node.nextSibling?.nodeType!==3)continue
   const key=node.data.slice(4)
   node.nextSibling.data=(key==='balance'?state.balance:t(key))+' '
  }
  for(const el of document.querySelectorAll('[data-label]'))el.setAttribute('aria-label',t(el.dataset.label))
  for(const el of document.querySelectorAll('a.logo,.notice a'))el.href=url('index')
  document.dispatchEvent(new Event('oxinvo:language'))
 }
 if(id==='terminal')addEventListener('popstate',()=>switchTerminal(location.pathname.split('/')[1]))
 document.addEventListener('keydown',event=>{
  const target=event.target.closest('a[data-lang]')
  if(!target)return
  const links=[...target.closest('ul').querySelectorAll('a[data-lang]')]
  const i=links.indexOf(target)
  const move={ArrowDown:i+1,ArrowUp:i-1,ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:links.length-1}
  if(Object.hasOwn(move,event.key)){
   event.preventDefault();event.stopPropagation()
   links[(move[event.key]+links.length)%links.length].focus()
  }
 },true)
 document.addEventListener('click',event=>{
  const a=event.target.closest('a[data-lang]')
  if(!a||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
  event.preventDefault()
  const code=a.dataset.lang
  const next=new URL(a.href)
  next.search=location.search
  next.hash=location.hash
  if(code===state.lang){
   remember(code)
   if(id==='terminal')document.querySelector('dialog').close()
   else setMenu(false)
   return
  }
  if(id==='terminal'){
   history.pushState(null,'',next)
   switchTerminal(code)
  }else{
   const course=document.querySelector('.course')
   if(course){
    if([...course.querySelectorAll('textarea')].some(n=>n.value)&&!confirm(t('notesWarning')))return
    for(const selector of ['choices','answers']){
     const buttons=[...course.querySelectorAll('.'+selector+' button')]
     const chosen=buttons.findIndex(el=>el.getAttribute('aria-pressed')==='true')
     if(chosen>=0)next.searchParams.set('ox_'+selector,chosen)
    }
   }
   location.assign(next)
  }
  remember(code)
 },true)
 return {url,t,num,get titles(){return state.titles},get format(){return state.format},
  identify:path=>Object.keys(state.urls).find(id=>state.urls[id]===path),
  pad:n=>num(n,0,2),time:n=>clock.format(n),
  count:(n,unit,digits=0)=>num(n,digits)+' '+t(unit+'.'+(plurals.select(n)==='one'?'one':'other')),
  selected:()=>'<img class="selectedFlag" src="/assets/flag-'+state.flag+'.svg" alt=""> '+state.selected,
  languages:()=>'<ul class="terminalLanguages">'+options[state.lang]+'</ul>'}
})()