let view='dashboard'
function panelVisible(visible){
  el('loginCSS').disabled=visible
  el('panelCSS').media=visible?'all':'not all'
  el('loginHeader').hidden=el('loginMain').hidden=visible
  el('dash').hidden=!visible
  if(!visible) menuOpen(false)
}
function menuOpen(open){
  el('sidebar').classList.toggle('open',open)
  el('menuBtn').setAttribute('aria-expanded',String(open))
  if(open) document.querySelector('summary').focus()
}
function showView(key){
  view=key
  menuOpen(false)
  el('search').value=''
  filter(view==='verification')
}
function updatePanel(stats){
  for(const btn of all('[data-view]')){
    const current=btn.dataset.view===view
    btn.classList.toggle('selected',current)
    if(current){
      el('heading').textContent=btn.textContent
      btn.closest('details').open=true
    }
  }
  el('list').hidden=!['users','dashboard','verification'].includes(view)
  el('status').hidden=el('list').hidden
  el('metrics').hidden=view==='settings'
  el('analysis').hidden=view!=='analytics'
  el('report').hidden=view!=='reports'
  el('options').hidden=view!=='settings'
  for(const [name,key] of [['new','recent'],['active','active']]){
    const pct=Number(stats.members)?100*Number(stats[key])/Number(stats.members):0
    el(name+'Percent').textContent=Number(stats.members)?pct.toFixed(1)+'%':'—'
    el(name+'Bar').value=pct
  }
  el('stamp').textContent=new Date().toLocaleString('az-AZ')
}
document.addEventListener('DOMContentLoaded',()=>{
  for(const btn of all('[data-view]')) btn.onclick=()=>showView(btn.dataset.view)
  el('menuBtn').onclick=()=>menuOpen(!el('sidebar').classList.contains('open'))
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&el('sidebar').classList.contains('open')){
      menuOpen(false);el('menuBtn').focus()
    }
  })
  el('exitPanel').onclick=el('exitTop').onclick=()=>el('logout').click()
  const root=document.documentElement
  try{if(localStorage.getItem('ox-admin-theme')==='light')root.dataset.theme='light'}catch{}
  el('theme').onclick=el('changeTheme').onclick=()=>{
    root.dataset.theme=root.dataset.theme==='light'?'dark':'light'
    try{localStorage.setItem('ox-admin-theme',root.dataset.theme)}catch{}
  }
  el('download').onclick=()=>{
    const csv=all('#metrics div').map(d=>d.querySelector('span').textContent+','+Number(d.querySelector('b').textContent)).join('\r\n')
    const a=document.createElement('a')
    a.href=URL.createObjectURL(new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}))
    a.download='oxinvo-icmal.csv'
    a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
})
