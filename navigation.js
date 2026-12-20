const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const narrow=matchMedia('(max-width: 980px)')
const icons={
 login:'M14 3h6v18h-6M3 12h13m-5-5 5 5-5 5',
 next:'M9 5l7 7-7 7',tick:'M4 12l5 5 11-11',
 kampanyalar:'M3 9h5l11-5v16L8 15H3z M8 9v6m-3 0 2 6h3l-2-6 M22 10v4',
 down:'M5 9l7 7 7-7',search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0zM15 15l6 6',
 ozellikler:'M4 6h6m5 0h5M12 3v6M4 12h11m4 0h1M17 9v6M4 18h2m4 0h10M8 15v6',
 odemeler:'M3 7l13-4 1 4M3 8h18v12H3zM21 12h-6v4h6',
 bank:'M2 5h20v14H2zM3 9h18M6 15h4m2 0h1',
 tether:'M5 5h14M12 5v16M12 10a10 2 0 1 0 .01 0',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l5 2',
 trend:'M3 18l6-7 4 3 8-9m-7 0h7v7',
 layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
 up:'M5 19 19 5M5 5h14v14',left:'M20 12H4m7-7-7 7 7 7',right:'M4 12h16m-7-7 7 7-7 7',
 mouse:'M4.5 9a7.5 7.5 0 0 1 15 0v6a7.5 7.5 0 0 1-15 0z M12 6v4',
 play:'M7 4 20 12 7 20Z',pause:'M7 5h3v14H7zM15 5h3v14h-3z',
 platform:'M3 4h7v7H3zM14 4h7v4h-7zM3 15h7v5H3zM14 12h7v8h-7z',
 piyasalar:'M5 4v4m0 8v4M3 8h4v8H3zM12 2v3m0 9v4M10 5h4v9h-4zM19 6v5m0 6v5m-2-11h4v6h-4z',
 egitim:'M2 8l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 8v8',
 topluluk:'M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM2 21a8 7 0 0 1 16 0M17 4a4 4 0 0 1 0 8M19 15q3 1 3 6',
 hakkinda:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM12 11v6M12 7v.3',
 kesif:'M12 2Q13 11 22 12 13 13 12 22 11 13 2 12 11 11 12 2z'
}
function icon(key){
  return `<svg aria-hidden="true" class="icon" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.7" fill="${['play','pause'].includes(key)?'currentColor':'none'}" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[key].replace(' M','"/><path d="M')}"/></svg>`
}
all('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon))
function appear(el,each=false){
  if(reduced.matches)return
  ;(each?[...el.children]:[el]).forEach((part,i)=>part.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],{duration:420,delay:i*54,fill:'backwards',easing:'cubic-bezier(.2,.65,.24,1)'}))
}
const menus=[
  [OX.t('ui.trading'),'lab-demo-sm',OX.t('ui.discover.the.platform'),'platform',[
    [OX.t('ui.markets'),[OX.t('ui.forex'),'doviz'],[OX.t('ui.crypto'),'kripto'],[OX.t('ui.stocks'),'hisse'],[OX.t('ui.commodities'),'emtia'],[OX.t('ui.watchlist'),'takip']],
    [OX.t('ui.platform'),[OX.t('ui.demo.terminal'),'terminal',OX.t('ui.10.000.virtual.units')],['Fixed Time','sure',OX.t('ui.duration.and.direction')],[OX.t('ui.platform.tour'),'platform'],[OX.t('ui.chart.tools'),'araclar'],[OX.t('ui.ready.made.strategies'),'stratejiler',OX.t('ui.planned.tools')]],
    [OX.t('ui.conditions.and.risk'),[OX.t('ui.trading.experience'),'deneyim'],['Stop Loss / Take Profit','seviyeler'],[OX.t('ui.negative.balance'),'bakiye'],[OX.t('ui.fund.insurance'),'sigorta'],[OX.t('ui.payment.methods'),'odemeler'],[OX.t('ui.risk.disclosure'),'risk']]
  ]],
  [OX.t('ui.markets'),'market',OX.t('ui.explore.markets.289'),'piyasalar',[
    [OX.t('ui.currencies'),[OX.t('ui.forex'),'doviz',OX.t('ui.explore.currency.pairs')],[OX.t('ui.crypto'),'kripto',OX.t('ui.digital.assets')]],
    [OX.t('ui.other.assets'),[OX.t('ui.stocks'),'hisse',OX.t('ui.shares.in.companies')],[OX.t('ui.commodities'),'emtia',OX.t('ui.gold.and.other.goods')]],
    [OX.t('ui.tools'),[OX.t('ui.watchlist'),'takip'],[OX.t('ui.reading.charts'),'mumlar']]
  ]],
  [OX.t('ui.learn.support'),'reader-sm',OX.t('ui.learn.together'),'egitim',[
    [OX.t('ui.getting.started'),[OX.t('ui.all.lessons'),'egitim'],[OX.t('ui.demo.guide'),'demo',OX.t('ui.explore.your.virtual.balance')],[OX.t('ui.key.concepts'),'kavramlar'],[OX.t('ui.reading.charts'),'mumlar',OX.t('ui.identify.the.body.and.wicks')],[OX.t('ui.chart.example'),'ornek']],
    [OX.t('ui.practice'),[OX.t('ui.timeframes'),'zaman',OX.t('ui.combine.five.candles.into.one')],[OX.t('ui.practice.journal'),'gunluk'],[OX.t('ui.risk.exercise'),'alistirma'],[OX.t('ui.ready.made.strategies'),'stratejiler',OX.t('ui.planned.302')]],
    [OX.t('ui.help'),[OX.t('ui.frequently.asked.questions'),'sss',OX.t('ui.search.eight.questions')],[OX.t('ui.language.support'),'destek',OX.t('ui.planned.302')],[OX.t('ui.community'),'topluluk',OX.t('ui.planned.302')]]
  ]],
  [OX.t('ui.about'),'mentor-sm','OXINVO','hakkinda',[
    ['OXINVO',[OX.t('ui.about.us'),'hakkinda'],[OX.t('ui.community'),'topluluk']],
    [OX.t('ui.future.plans'),[OX.t('ui.trading.experience'),'deneyim'],[OX.t('ui.payments'),'odemeler']],
    [OX.t('ui.information'),[OX.t('ui.risk.disclosure'),'risk'],[OX.t('ui.platform.tour'),'platform']]
  ]]
]
// Keep each category overview accessible even while the preview follows a link.
const trade=menus[0][4]
trade[1].splice(3,1)
trade[1].splice(1,0,[OX.t('ui.platform.tour'),'platform'])
trade.unshift(trade.splice(1,1)[0])
menus[1][4][0].splice(1,0,[OX.t('ui.markets'),'piyasalar'])
menus[3][4][1].push(...['cuzdan','aglar','kartlar'].map(id=>[OX.titles[id],id]))
const header=$('header'),toggle=$('#toggle'),menu=$('#menu'),preview=$('.preview'),query=$('#query')
let active=-2,closeTimer,hovered=false,origin
function linkMarkup([label,id,description]){
  return `<a data-id="${id}" href="${OX.url(id)}">${label}${description?'<small>'+description+'</small>':''}</a>`
}
function column([label,...items]){
  return '<div><span>'+label+'</span>'+items.map(linkMarkup).join('')+'</div>'
}
const campaignTarget=OX.url('kampanyalar')
menus.forEach(([label,,,id,groups],i)=>{
  $('.topnav').insertAdjacentHTML('beforeend',`<button aria-expanded="false" aria-controls="menu" data-section="${id}">${label}${icon('down')}</button>`)
  $('.categories').insertAdjacentHTML('beforeend',`<button aria-expanded="false" aria-controls="sub${i}">${icon('left')}<span>${label}</span>${icon('next')}</button><div class="sub" id="sub${i}">${groups.map(column).join('')}</div>`)
})
for(const container of ['.topnav','.categories']){
  $(container).insertAdjacentHTML('beforeend',`<a class="campaignNav" href="${campaignTarget}">${OX.t('ui.promotions')}</a>`)
}
if($('.campaignPage'))all('.campaignNav').forEach(a=>a.setAttribute('aria-current','page'))
document.querySelector('.categories .campaignNav').dataset.badge=OX.t('ui.coming.soon')
const campaignTab=$('.topnav .campaignNav')
campaignTab.setAttribute('aria-controls','menu')
campaignTab.setAttribute('aria-expanded','false')
menus.push([OX.t('ui.promotions'),'first-deposit-small',OX.t('ui.first.deposit.bonus'),'kampanyalar',[
  [OX.t('ui.announcements'),[OX.t('ui.all.promotions'),'kampanyalar',OX.t('ui.status.and.eligibility')]],
  [OX.t('ui.preview'),[OX.t('ui.first.deposit.bonus'),'kampanyalar#ilk-yatirim',OX.t('ui.coming.soon.not.yet.started')]],
  [OX.t('ui.information'),[OX.t('ui.risk.disclosure'),'risk'],[OX.t('ui.frequently.asked.questions'),'sss']]
]])
campaignTab.onpointerenter=e=>{if(e.pointerType==='mouse'&&(menu.hidden||hovered||active<4))setMenu(true,false,5,campaignTab,true)}
campaignTab.onkeydown=e=>{if(e.key==='ArrowDown'){e.preventDefault();setMenu(true,false,5,campaignTab)}}
campaignTab.addEventListener('click',e=>{
  if(e.pointerType==='touch'&&active!==5){e.preventDefault();setMenu(true,false,5,campaignTab)}
})
$('.topnav').insertAdjacentHTML('beforeend',("<button class=\"search\" aria-label=\""+OX.t('ui.search.the.site')+"\" aria-expanded=\"false\" aria-controls=\"menu\">")+icon('search')+'</button>')
if($('.chips'))$('.chips').innerHTML=[['platform',OX.t('ui.platform')],['ozellikler',OX.t('ui.features')],['kampanyalar',OX.t('ui.promotions')],['piyasalar',OX.t('ui.markets')],['egitim',OX.t('ui.learning.and.support')],['odemeler',OX.t('ui.payments')],['topluluk',OX.t('ui.community')]].map(([id,name])=>`<a href="${id==='platform'||id==='kampanyalar'?OX.url(id):'#'+id}">${icon(id)}${name}</a>`).join('')
const tabs=all('.topnav button'),cats=all('.categories button')
const byTopic=new Map(menus.slice(0,4).flatMap(m=>m[4].flatMap(g=>g.slice(1))).map(item=>[item[1],item]))
// Include topics reached through footer links or the market overview.
for(const link of all('footer a[href]')){
  const id=OX.identify(link.pathname)
  if(id&&id!=='index'&&!byTopic.has(id))byTopic.set(id,[link.textContent,id])
}
byTopic.set('kampanyalar',[OX.t('ui.promotions'),'kampanyalar',OX.t('ui.100.first.deposit.bonus.coming')])
const topics=[...byTopic.values()]
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'').replaceAll('ı','i')
const searchIndex=topics.map(item=>[item,fold([item[0],item[2]||'',OX.titles[item[1]]||''].join(' '))])
const desktopLocale=$('#desktopLocale')
const languages=$('#languages'),languageList=$('#languageList')
function setLanguages(open){
  if(open)for(const flag of languageList.querySelectorAll("img"))flag.loading="eager"
  menu.classList.toggle('languageMode',open)
  languages.setAttribute('aria-expanded',open)
  languageList.hidden=!open
  desktopLocale.setAttribute('aria-expanded',open&&!narrow.matches)
}
desktopLocale.onclick=()=>setMenu(active!==6,true,6,desktopLocale)
languages.onclick=()=>{
  setLanguages(true)
  $('.languageBack').focus()
  menu.scrollTop=0
}
$('.languageBack').onclick=()=>{
  if(!narrow.matches)return setMenu(false)
  setLanguages(false)
  languages.focus()
}
query.oninput=()=>{
  const q=fold(query.value.trim())
  const show=!narrow.matches||!!q
  menu.classList.toggle('hasQuery',narrow.matches&&show)
  const results=$('.matches')
  results.hidden=!show
  if(!show){results.replaceChildren();return}
  results.innerHTML=searchIndex.filter(([,text])=>text.includes(q)).map(([item])=>linkMarkup(item)).join('')||("<p>"+OX.t('ui.no.matching.section.found')+"</p>")
}
query.onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='Enter'){
    const link=$('.matches a')
    if(link){e.preventDefault();if(e.key==='Enter')link.click();else link.focus()}
  }
}
const previewCTAs=[OX.t('ui.start.tour'),OX.t('ui.view.markets'),OX.t('ui.view.lessons'),OX.t('ui.about.us.323'),OX.t('ui.view.details')]
const miniatures={
 platform:'public-tour-sm',terminal:'public-tour-sm',egitim:'reader-sm',demo:'lab-demo-sm',hakkinda:'public-manifest-sm',deneyim:'lab-journal-sm',topluluk:'mentor-sm',piyasalar:'public-cash-sm',doviz:'public-passport-sm',kripto:'public-coin-sm',hisse:'public-company-sm',emtia:'public-gold-sm',cuzdan:'public-wallet-sm',kampanyalar:'first-deposit-small',sure:'lab-timer-sm'
}
const menuCaptions=JSON.parse($('#sceneTitles')?.textContent || '{}')
// Only the introductory left card uses motion. Per-link art and mobile menus stay independent.
const coverNames={platform:'trading',piyasalar:'markets',egitim:'education',hakkinda:'about',kampanyalar:'promotions'}
let openingMenu=false
function stopCover(){
 const video=preview.querySelector('video')
 if(video){video.pause();video.remove()}
}
function syncCover(){
 const poster=preview.querySelector('img[data-clip]')
 const bounds=preview.getBoundingClientRect()
 const visible=bounds.width>0&&bounds.bottom>0&&bounds.top<innerHeight
 if(!poster||!visible||menu.hidden||document.hidden||narrow.matches||reduced.matches||active===4||active===6){
  stopCover()
  return
 }
 if(preview.querySelector('video'))return
 const video=document.createElement('video')
 video.muted=video.defaultMuted=video.loop=video.playsInline=true
 video.disablePictureInPicture=true
 video.tabIndex=-1
 video.onplaying=()=>video.classList.add('playing')
 video.onerror=()=>video.remove()
 video.src=poster.dataset.clip
 poster.after(video)
 video.play().catch(()=>video.remove())
}
const coverObserver=new IntersectionObserver(syncCover)
coverObserver.observe(preview)
document.addEventListener('visibilitychange',syncCover)
reduced.addEventListener('change',syncCover)
function feature(index,item=null){
 const [, ,defaultTitle,root]=menus[index]
 const id=item?.dataset.id||root,key=id.split('#')[0],file=miniatures[key]
 const title=item?.firstChild?.nodeValue||defaultTitle
 const caption=menuCaptions[key]||item?.querySelector('small')?.textContent||defaultTitle
 const cover=(!item&&!narrow.matches)?coverNames[root]:null
 const art=cover?`<img alt="" src="/assets/menu-${cover}.webp" data-clip="/assets/menu-${cover}.mp4">`:file?`<img class="cut" src="/assets/${file}.webp" alt="">`:`<img class="miniIcon" src="/assets/public-menu-${key}.svg" alt="">`
 return `<div class="previewArt${cover?' coverLoop':''}" data-art="${key}" aria-hidden="true" data-visual lang="en" translate="no" dir="ltr">${art}</div><strong>${title}</strong><small class="menuCaption">${caption}</small><b>${id===root?previewCTAs[index]:OX.t('ui.learn.more')} ${icon('right')}</b>`
}
function previewTopic(e){
 const link=e.target.closest('.links a')
 if(openingMenu||!link||narrow.matches||preview.dataset.selected===link.dataset.id)return
 stopCover()
 preview.href=link.href
 preview.dataset.selected=link.dataset.id
 preview.innerHTML=feature(active===5?4:active,link)
 for(const el of all('.links a'))el.classList.toggle('featured',el===link)
}
$('.links').addEventListener('focusin',previewTopic)
$('.links').addEventListener('pointerover',previewTopic)
$('.links').addEventListener('pointerdown',previewTopic)
function choose(index){
  stopCover()
  campaignTab.setAttribute('aria-expanded',index===5)
  active=index
  ;[tabs,cats].forEach(list=>list.forEach((b,i)=>b.setAttribute('aria-expanded',i===index)))
  if(narrow.matches){
    menu.classList.remove('searching')
    all('.mobileFeature').forEach(node=>node.remove())
    if(index>=0){
      cats[index].nextElementSibling.insertAdjacentHTML('afterbegin',`<a class="mobileFeature" href="${OX.url(menus[index][3])}">${feature(index)}</a>`)
    }
    menu.classList.toggle('nested',index>=0)
    $('.searchPanel').hidden=index>=0
    query.value=''
    query.oninput()
    menu.scrollTop=0
    return
  }
  menu.classList.toggle('searching',index===4)
  $('.searchPanel').hidden=index!==4
  if(index===4){query.value='';query.oninput();query.focus();return}
  if(index===6){setLanguages(true);$('.languageBack').focus();return}
  const idx=index===5?4:index
  const [,,,id,groups]=menus[idx]
  $('.links').innerHTML=groups.map(column).join('')
  preview.dataset.selected=""
  preview.href=OX.url(id)
  preview.innerHTML=feature(idx)
  syncCover()
  appear($('.links'),true)
  if(!reduced.matches)preview.animate([{clipPath:'inset(0 15% 0 0 round 28px)',opacity:.45},{clipPath:'inset(0 round 28px)',opacity:1}],{duration:340,easing:'ease-out'})
}
function setMenu(open,restore=true,index=0,source=toggle,hover=false){
  clearTimeout(closeTimer)
  if(open&&index===active&&hover)return
  hovered=hover
  header.classList.toggle('open',open)
  setLanguages(false)
  menu.classList.remove('nested','hasQuery')
  document.documentElement.classList.toggle('menuLocked',open&&narrow.matches)
  document.body.classList.toggle('lock',open&&!hover)
  $('main').inert=$('footer').inert=open&&!hover
  menu.hidden=$('.shade').hidden=!open
  toggle.setAttribute('aria-expanded',open)
  toggle.setAttribute('aria-label',open?OX.t('ui.close.menu'):OX.t('ui.open.menu'))
  if(open){
    origin=source
    choose(narrow.matches?-1:index)
    menu.scrollTop=0
    if(!hover&&index!==4&&index!==6){
      // Programmatic focus on open should not replace the introductory cover.
      openingMenu=true
      try{(narrow.matches?cats[0]:$('.links a')).focus({preventScroll:true})}
      finally{openingMenu=false}
    }
  }else{
    stopCover()
    campaignTab.setAttribute('aria-expanded','false');active=-2;tabs.forEach(b=>b.setAttribute('aria-expanded',false))
    if(restore)(origin?.getClientRects().length?origin:toggle).focus({preventScroll:true})
  }
}
tabs.forEach((btn,i)=>{
  btn.onpointerenter=e=>{if(e.pointerType==='mouse'&&i!==4&&(menu.hidden||hovered||(active!==i&&(active<4||active===5))))setMenu(true,false,i,btn,true)}
  btn.onclick=()=>setMenu(active!==i||hovered,true,i,btn)
  btn.onkeydown=e=>{
    if(e.key==='ArrowDown'){e.preventDefault();setMenu(true,false,i,btn)}

  }
})
function cycleNavigation(container,selector){
  const items=all(selector)
  $(container).addEventListener('keydown',event=>{
    const i=items.indexOf(event.target), key=event.key
    if(i===-1)return
    if(container==='.categories'&&active>=0){
      const group=[cats[active],...cats[active].nextElementSibling.querySelectorAll('a')]
      if(event.target===cats[active]&&key==='ArrowDown'){
        event.preventDefault()
        group[1]?.focus()
      }
      return
    }
    const next=container==='.topnav'
      ? {ArrowLeft:i-1,ArrowRight:i+1}
      : {ArrowUp:i-1,ArrowDown:i+1,Home:0,End:items.length-1}
    if(!Object.hasOwn(next,key))return
    event.preventDefault()
    items[(next[key]+items.length)%items.length].focus()
  })
}
cycleNavigation('.topnav','.topnav button,.topnav a')
cycleNavigation('.categories','.categories button,.categories .campaignNav')
header.onpointerleave=()=>{if(hovered)closeTimer=setTimeout(()=>setMenu(false,false),190)}
header.onpointerenter=()=>clearTimeout(closeTimer)
cats.forEach((btn,i)=>{
  btn.onclick=()=>{
    choose(active===i?-1:i)
    btn.focus({preventScroll:true})
  }
  btn.onkeydown=e=>{if(e.key==='ArrowRight'&&active!==i){e.preventDefault();btn.click()}}
})
toggle.onclick=()=>setMenu(menu.hidden||hovered)
$('.shade').onclick=()=>setMenu(false)
narrow.onchange=()=>{if(!menu.hidden&&narrow.matches!==document.documentElement.classList.contains('menuLocked'))setMenu(false)}
document.addEventListener('keydown',e=>{
  if(menu.hidden)return
  if(e.key==='Escape'){e.preventDefault();if(narrow.matches&&!languageList.hidden){setLanguages(false);languages.focus()}else setMenu(false);return}
  if(narrow.matches&&e.key==='ArrowLeft'&&e.target!==query){
    if(active>=0)cats[active].click()
    else if(!languageList.hidden)$('.languageBack').click()
  }
  if(e.target.closest('.sub,.matches,.links')&&['ArrowDown','ArrowUp'].includes(e.key)){
    e.preventDefault()
    const links=[...e.target.closest('.sub,.matches,.links').querySelectorAll('a')]
    const next=links.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)
    if(next<0)(active>=0&&narrow.matches?cats[active]:active===4?query:origin).focus()
    else links[next%links.length]?.focus()
  }
  if(!narrow.matches&&e.target.closest('.links,.preview')&&['ArrowLeft','ArrowRight'].includes(e.key)){
    e.preventDefault()
    const n=((active===5?4:active)+(e.key==='ArrowLeft'?4:1))%5
    setMenu(true,false,n===4?5:n,n===4?campaignTab:tabs[n])
    return
  }
  if(e.key==='Tab'&&hovered){
    if(e.target.closest('#menu'))hovered=false
    else{setMenu(false,false);return}
  }
  if(e.key==='Tab'){
    const items=all('header a,header button,header input').filter(el=>el.getClientRects().length)
    const last=items.at(-1),first=items[0]
    if((document.activeElement===last&&!e.shiftKey)||(document.activeElement===first&&e.shiftKey)){
      e.preventDefault();(e.shiftKey?last:first).focus()
    }
  }
})

header.addEventListener('click',event=>{
  if(!event.defaultPrevented && !menu.hidden && event.target.closest('a'))setMenu(false,false)
})
if(!$('.hero')){
  header.classList.add('scrolled')
  document.querySelectorAll('.guideSteps article').forEach((el,i)=>el.style.setProperty('--order',i))
}