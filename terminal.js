'use strict'
const T = (k) => OX.t('v.' + k),
  U = (k) => OX.t('ui.' + k)
const esc = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
const normalizeMethod=value=>String(value).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replaceAll('ı','i').replace(/[\s/-]/g,'')
const now = () => Math.floor(Date.now() / 1000)
const stamp = (t) => new Date(t * 1000).toLocaleString(OX.format, { dateStyle: 'short', timeStyle: 'medium' })
const timerText = (s) => OX.pad(Math.floor(s / 60)) + ':' + OX.pad(Math.max(0, s % 60))
const frameLabel = (s) =>
  OX.num(s >= 86400 ? s / 86400 : s >= 3600 ? s / 3600 : s >= 60 ? s / 60 : s) +
  ' ' +
  T(s >= 86400 ? 'day' : s >= 3600 ? 'hour' : s >= 60 ? 'min' : 'sec')
const sideLabel = (s) => U(s)
const reasonLabel = (r) => r==='void'?oxLabel('Məlumat kəsildi · məbləğ qaytarıldı','Veri kesildi · tutar iade edildi','Feed interrupted · stake returned'):(r === 'manual' ? U('closed.manually') : r === 'expired' ? U('time.expired') : T(r))
const sign = (n, d = 2) => !Number.isFinite(n)?'—':(Math.abs(n) < 0.5 / 10 ** d ? OX.num(0, d) : (n > 0 ? '+' : '') + OX.num(n, d))
const tone = (n) => (n > 0 ? 'pos' : n < 0 ? 'neg' : '')
const button = (sym, title, attr) =>
  `<button aria-label="${esc(title)}" title="${esc(title)}" ${attr}>${icon(sym)}</button>`
let toastTimer,
  storageFailed = false
function notify(message) {
  const n = $('#announcer')
  ;(dialog.open ? dialog : document.body).append(n)
  n.textContent = message
  n.hidden = false
  clearTimeout(toastTimer)
  toastTimer = setTimeout(() => (n.hidden = true), 3400)
}
const prefix = 'oxinvo.terminal.v2.'
function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback
  } catch {
    storageFailed = true
    return fallback
  }
}
function save(key, data) {
  try {
    localStorage.setItem(prefix + key, JSON.stringify(data))
    return true
  } catch {
    storageFailed = true
    notify(T('storage'))
    return false
  }
}
let book={enabled:false,availableCents:0,open:[],closed:[]}
const palette = [
  ['#23c575', '#ff5568'],
  ['#51c9ee', '#fa9664'],
  ['#b6a1ff', '#ff85b1'],
]
const appearanceDefaults = () => ({
  theme: 0,
  background: 0,
  opacity: 18,
  colors: [...palette[0]],
  grid: true,
  gridColor: '#2a2b2b',
  priceLine: '#e5f3f1',
  inspect: true,
  showMarker: true,
  reducedMotion: false,
  sound: 'off',
  volume: 40,
  mute: false,
})
const pref = Object.assign(
  {
    symbol: 'BTC-USD',
    frame: 5,
    style: 'candle',
    size: 8,
    seconds: 5,
    deadline: 0,
    amount: 100,
    recent: [],
    tabs: ['ETH-USD', 'XAU-USD', 'OX-01'],
    favorites: [],
    watch: [],
    studies: structuredClone(defaults),
    risk: { unit: 'percent', stop: 0, take: 0 },
    avatar: 'jade',
    showToast: true,
    alertToast: true,
    shortcuts: true,
  },
  appearanceDefaults(),
  read('preferences', {}),
)
let oxMember=null
const oxLabel=(az,tr,en)=>({az,tr,en}[document.documentElement.lang]||en)
const oxFull=()=>oxMember?([oxMember.firstName,oxMember.lastName].filter(Boolean).join(' ')||oxMember.email.split('@')[0]):oxLabel('Qonaq','Misafir','Guest')
const oxNumber=()=>oxMember?String(oxMember.memberNo):''
const oxInitials=()=>esc(oxFull().split(' ').filter(Boolean).slice(0,2).map(n=>Array.from(n)[0]).join('').toLocaleUpperCase(document.documentElement.lang))
const oxNotice=()=>oxMember?oxLabel('Demo balansını admin idarə edir.','Demo bakiyesini yönetici belirler.','The administrator controls demo credit.'):T('profileNote')
const persist = () => save('preferences', {...pref, avatar:oxMember?read('preferences',{}).avatar||'jade':savedAvatar})
const repo = new Instruments((id) => pref.favorites.includes(id)),
  feed = new ExchangeFeed(repo),
  engine = new PracticeEngine(feed)
// Use the same deterministic practice prices as server-side settlement.
feed.pairs.clear()
feed.connect=()=>{}
const asset = () => repo.get(pref.symbol),
  price = (v, id = pref.symbol) => Number.isFinite(v)?OX.num(v, repo.get(id).precision):'—'
const current = (id = pref.symbol, t = now()) => feed.price(id, t)
const motion = matchMedia('(prefers-reduced-motion: reduce)')
const reduced = () => pref.reducedMotion || motion.matches
const plot = $('#plot'),
  amount = $('#amount'),
  dialog = $('dialog'),
  body = $('#details')
let panel = '',
  stack = [],
  historyTab = 'open',
  sideTab = 'open',
  paymentCategory = 0
/** @type {NotificationProvider} */
const notifications = {
  publish(code, asset, time, value) {
    const rows = read('notifications', [])
    rows.unshift({ code, asset, time, value })
    save('notifications', rows.slice(0, 150))
    save('unread', true)
    $('#bell').classList.add('unread')
  },
}
let audio
function chime() {
  if (pref.mute || pref.sound === 'off' || !window.AudioContext) return
  try {
    audio ??= new AudioContext()
    if (audio.state === 'suspended') audio.resume().catch(() => {})
    const osc = audio.createOscillator(),
      g = audio.createGain()
    osc.frequency.value = { calm: 440, crystal: 720, short: 550 }[pref.sound]
    osc.connect(g)
    g.connect(audio.destination)
    g.gain.setValueAtTime(Math.max(0.0001, pref.volume * 0.0012), audio.currentTime)
    g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + (pref.sound === 'short' ? 0.1 : 0.32))
    osc.start()
    osc.stop(audio.currentTime + 0.35)
  } catch {}
}
function scenario() {
  renderDuration()
  const val = amount.valueAsNumber
  if (Number.isInteger(val) && val > 0 && val <= 10000) pref.amount = val
  for (const b of all('[data-amount]')) b.setAttribute('aria-pressed', Number(b.dataset.amount) === val)
  for (const b of all('[data-seconds]'))
    b.setAttribute('aria-pressed', !pref.deadline && Number(b.dataset.seconds) === pref.seconds)
  for (const b of all('[data-time]'))
    b.disabled = !nextDuration(+b.dataset.time)
  $('#stopValue').textContent = T(pref.risk.stop || pref.risk.take ? 'on' : 'off')
  $('#stopValue').classList.toggle('pos', !!(pref.risk.stop || pref.risk.take))
  persist()
}
amount.value = pref.amount
amount.onchange = scenario
amount.oninput = () => updateEstimate()
for (const b of all('[data-adjust],[data-amount],[data-seconds],[data-time]'))
  b.onclick = () => {
    const d = b.dataset
    if (d.adjust) amount.value = clamp(Math.round(Number(amount.value)) + Number(d.adjust), 1, 10000)
    if (d.amount) amount.value = d.amount
    if (d.seconds || d.time) {
      const stepped=nextDuration(+d.time)
      if(d.time && pref.deadline && !stepped) return
      pref.seconds=Number(d.seconds)||stepped||pref.seconds
      pref.deadline=0
    }
    scenario()
  }

const balance = $('#balance'),
  accounts = $('#accounts')
const walletMode='demo'
// Payment balances are restricted to checkout. Trading uses the practice book.
let walletRefresh=0,aznAmount='—'
const usd=(value)=>'$'+OX.num(value,2)
function usdLabel(){
 const cents=oxMember?.balanceUsdCents
 return Number.isSafeInteger(cents) ? usd(cents/100) : '—'
}
async function refreshWallet(){
 if(!oxMember)return
 const request=++walletRefresh
 const validMinor=v=>typeof v==='string' && /^\d+$/.test(v) && Number.isSafeInteger(Number(v))
 try{
  const res=await fetch('/api/payments?action=balance',{cache:'no-store',signal:AbortSignal.timeout(10000)})
  if(request!==walletRefresh)return
  if(res.status===401){
   const auth=await fetch('/api/auth',{cache:'no-store',signal:AbortSignal.timeout(8000)})
   if(auth.ok){
    const {user}=await auth.json()
    if(request===walletRefresh && user?.id!==oxMember.id){location.reload();return}
   }
   throw Error()
  }
  if(!res.ok)throw Error()
  const data=await res.json()
  if(request!==walletRefresh)return
  if(data.memberNo && data.memberNo!==String(oxMember.memberNo)){location.reload();return}
  if(!data.memberNo || data.currency!=='AZN'|| !validMinor(data.cents) || !validMinor(data.usdCents) ||
    !data.balances || typeof data.balances!=='object' || Array.isArray(data.balances) ||
    !Object.values(data.balances).every(validMinor))throw Error()
  oxMember.balanceUsdCents=Number(data.usdCents)
  aznAmount=OX.num(Number(data.cents)/100,2)+' ₼'
 }catch{
  if(request!==walletRefresh)return
  delete oxMember.balanceUsdCents
  aznAmount='—'
 }
 document.dispatchEvent(new Event('oxinvo:balances'))
}
setInterval(()=>{if(!document.hidden&&document.querySelector('.op-funds'))refreshWallet()},15000)
function demoBalanceLabel(){
 return '$'+OX.num(engine.available(book),2)
}
function renderWallet(){
 const label=oxLabel('Virtual','Demo','Demo')
 const available=demoBalanceLabel()
 $('#accountLabel').textContent=label
 $('#cash').textContent=available
 $('#demoValue').textContent=available
 document.dispatchEvent(new Event('oxinvo:demo-balance'))
 balance.title=label+' '+available
}
function accountMenu(open){
 accounts.hidden=!open
 balance.setAttribute('aria-expanded',String(open))
 if(open){accounts.scrollTop=0;renderWallet()}
}
balance.onclick=()=>accountMenu(accounts.hidden)
$('#virtual').onclick=()=>{accountMenu(false);balance.focus()}
document.addEventListener('click', (e) => {
  if (!e.target.closest('.account')) accountMenu(false)
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !accounts.hidden) {
    accountMenu(false)
    balance.focus()
  }
})
$('.account').onfocusout = (e) => {
  if (!$('.account').contains(e.relatedTarget)) accountMenu(false)
}

function riskUnits(risk, amount) {
  return ['stop', 'take'].map((k) =>
    risk.unit === 'percent'
      ? risk[k] && Math.round(risk[k] * amount) < 1
        ? NaN
        : Math.round(risk[k] * amount) / 100
      : risk[k],
  )
}
function renderBook() {
  refreshMissions()
  renderWallet()
  $('#unitMark').textContent = '$'
  $('#held').textContent = OX.num(book.open.reduce((v, p) => v + p.amount, 0)) + ' USD'
  $('#total').textContent = book.open.length
  $('#liveDot').hidden = !book.open.length
  $('#liveDot').textContent = book.open.length
  $('#currentTab').setAttribute('aria-pressed', sideTab === 'open')
  $('#pastTab').setAttribute('aria-pressed', sideTab === 'closed')
  $('#positions').innerHTML =
    book[sideTab]
      .slice(0, 8)
      .map((p) => positionRow(p))
      .join('') || emptyState(sideTab)
  if (dialog.open) {
    if (panel === 'trades') renderTrades()
    if (['profile', 'start', 'stats', 'status','funded','tasks'].includes(panel)) redrawPanel()
  }
  updateClock()
}
function emptyState(tab) {
  return `<div class="empty">${icon(tab === 'open' ? 'layers' : 'history')}<b>${T(tab === 'open' ? 'empty' : 'noData')}</b><small>${T(tab === 'open' ? 'emptyHint' : 'nothing')}</small></div>`
}
function positionRow(p) {
  const active = !p.reason
  return `<div class="position" data-id="${p.id}">
 <button data-review="${p.id}">${assetIcon(repo.get(p.asset))}<span><b>${repo.get(p.asset).symbol}</b><small>${sideLabel(p.side)} · ${OX.num(p.amount)}</small></span>
 <span><b data-gain class="${tone(p.pnl)}">${active ? '' : sign(p.pnl)}</b><small data-left>${active ? '' : OX.time(p.ended * 1000)}</small></span></button>
 ${active ? button('close', T('close'), 'data-exit="' + p.id + '"') : ''}</div>`
}
function updateClock() {
  tickDuration()
  $('#clock').textContent = OX.time(Date.now())
  for (const node of all('[data-id]')) {
    const p = book.open.find((p) => p.id === node.dataset.id)
    if (!p) continue
    const n = gain(p, current(p.asset)),
      el = node.querySelector('[data-gain]')
    el.textContent = sign(n)
    el.className = tone(n)
    node.querySelector('[data-left]').textContent = timerText(Math.max(0, p.expires - now()))
  }
}
$('#currentTab').onclick = () => {
  sideTab = 'open'
  renderBook()
}
$('#pastTab').onclick = () => {
  sideTab = 'closed'
  renderBook()
}
let pendingClick = 0,
  latestClosed = null,
  opening = null
// Only UI notes and practice goals are local. The server owns positions and balances.
function detailKey(){return 'demo-details.'+oxMember.id}
function transact(operation){
 if(!oxMember)return
 if(operation()){
  const notes=Object.fromEntries(book.closed.filter(p=>p.note||p.tags||p.trialId).map(p=>[p.id,{note:p.note,tags:p.tags,trialId:p.trialId}]))
  save(detailKey(),{notes,trial:book.trial})
 }
}
let demoLoaded=false,demoBusy=false,demoRevision=-1,demoNext=0,demoOffline=false
const demoInfo=document.createElement('div')
demoInfo.id='demoAccess'
demoInfo.setAttribute('role','status')
demoInfo.style.cssText='grid-column:1/-1;color:var(--muted,#c6cbd1);font-size:12px;line-height:1.4;margin:6px 0'
$('.directions').before(demoInfo)
function demoGate(){
 if(!demoLoaded)return oxLabel('Hesab yoxlanılır…','Hesap kontrol ediliyor…','Checking account…')
 if(demoOffline)return oxLabel('Əlaqə kəsildi. Yenidən yoxlanılır.','Bağlantı kesildi. Tekrar deneniyor.','Offline. Retrying.')
 if(!oxMember)return oxLabel('Əməliyyat üçün hesaba daxil olun.','İşlem için giriş yapın.','Sign in to trade.')
 if(!book.enabled)return oxLabel('Əməliyyat üçün admin icazəsi lazımdır.','İşlem için yönetici izni gerekiyor.','Admin approval required to trade.')
 if(book.availableCents<100)return oxLabel('Demo balansı kifayət etmir.','Demo bakiyesi yetersiz.','Insufficient demo balance.')
 return ''
}
function updateAccess(){
 const reason=demoGate()
 demoInfo.hidden=!reason
 demoInfo.textContent=reason
 if(demoLoaded&&!demoOffline&&!oxMember){
  const link=document.createElement('a')
  link.href=OX.url('index')+'?account=login'
  link.textContent=oxLabel('Daxil ol','Giriş yap','Sign in')
  link.style.cssText='display:block;color:var(--accent);font-weight:600'
  demoInfo.append(link)
 }
 for(const b of all('[data-direction]'))b.disabled=!!reason||demoBusy
}
function receiveDemo(data){
 if(data.revision<demoRevision)return
 demoRevision=data.revision
 if(data.unchanged)return
 const previous=book,extras=read(detailKey(),{})||{}
 book={enabled:data.enabled,availableCents:data.availableCents,open:data.open,closed:data.closed,trial:previous.trial||extras.trial}
 for(const p of [...book.open,...book.closed]){
  const local=previous.open.find(x=>x.id===p.id)||previous.closed.find(x=>x.id===p.id)||extras.notes?.[p.id]
  if(local){
   p.note=local.note||''
   p.tags=local.tags||''
   p.trialId=local.trialId
  }
 }
 const added=book.open.find(x=>x.id===data.opened)
 if(added){
  recordTrialEntry(added)
  sideTab='open'
  opening={id:added.id,at:performance.now()}
  followPrice()
  chime()
 }
 const results=book.closed.filter(p=>previous.open.some(x=>x.id===p.id))
 if(results.length){
  for(const p of results)notifications.publish(p.reason,p.asset,p.ended,p.pnl)
  latestClosed={position:results[0],at:performance.now()}
  if(pref.showToast&&!window.oxMotionReady)notify(results.map(p=>repo.get(p.asset).symbol+' · '+reasonLabel(p.reason)+' '+sign(p.pnl)).join(' / '))
  if(panel==='trades')historyTab='closed'
  chime()
  milestones('practice')
 }
 renderBook()
 queueChart()
 if(added)document.dispatchEvent(new CustomEvent('oxinvo:demo-open',{detail:{position:added}}))
 if(results.length)document.dispatchEvent(new CustomEvent('oxinvo:demo-close',{detail:{positions:results}}))
}
async function demoRequest(action='demoSync',fields={}){
 if(!oxMember||demoBusy)return
 demoBusy=true
 const syncing=action==='demoSync'
 if(!syncing)updateAccess()
 try{
  const response=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json','X-OX':'1'},cache:'no-store',
   body:JSON.stringify({action,memberId:oxMember.id,revision:demoRevision,...fields}),signal:AbortSignal.timeout(10000)})
  const data=await response.json()
  if(response.status===401){location.reload();return}
  if(!response.ok){
   if(data.error==='demoDenied')book.enabled=false
   else if(['invalid','insufficient','badRisk'].includes(data.error))notify(T(data.error))
   else if(data.error==='demoLimit')notify(oxLabel('Maksimum 30 mövqe','En fazla 30 pozisyon','Maximum 30 positions'))
   else throw Error()
   demoNext=0
   return
  }
  demoOffline=false
  receiveDemo(data)
  demoNext=Date.now()+(book.open.length?3000:15000)
 }catch{
  demoOffline=true
  demoNext=Date.now()+6000
 }finally{
  demoBusy=false
  demoLoaded=true
  updateAccess()
 }
}
function pollDemo(){
 if(!oxMember||demoBusy||document.hidden)return
 if(Date.now()>=demoNext||(!demoOffline&&book.open.some(p=>p.expires<=now()||p.stop||p.take)))demoRequest()
}
function settle(id){
 if(id&&!demoBusy)demoRequest('demoClose',{id})
 return false
}
function openPosition(side){
 if(demoBusy||demoGate()||performance.now()<pendingClick)return
 const val=amount.valueAsNumber,deadline=pref.deadline||null
 if(!Number.isInteger(val)||val<1||val>10000)return notify(T('invalid'))
 if(val>engine.available(book))return notify(T('insufficient'))
 if(deadline&&(deadline-now()<5||deadline-now()>3600))return notify(T('timeExpired'))
 const [stop,take]=riskUnits(pref.risk,val)
 pendingClick=performance.now()+550
 demoRequest('demoOpen',{requestId:crypto.randomUUID(),asset:pref.symbol,side,amount:val,seconds:pref.seconds,deadline,stop,take})
}
updateAccess()
for (const b of all('[data-direction]')) b.onclick = () => openPosition(b.dataset.direction)
$('#terminalTab').onclick = () => {
  accountMenu(false)
  followPrice()
  plot.focus()
}
$('#full').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch {
    document.body.classList.toggle('expanded')
    queueChart()
  }
}
function appearance() {
  const root = document.documentElement,
    s = $('.canvas').style
  root.dataset.theme = pref.theme
  root.classList.toggle('reduced', reduced())
  s.setProperty('--wall', wall(pref.background))
  s.setProperty('--place', wallPosition(pref.background))
  s.setProperty('--opacity', pref.opacity / 100)
  s.setProperty('--scale', pref.background > 9 ? 'cover' : '305% 305%')
  $('#range').textContent = frameLabel(pref.frame)
  $('#type').innerHTML = icon(pref.style)
  $('#bell').classList.toggle('unread', read('unread', false))
  renderAvatar()
  refreshMissions()
  queueChart()
}
motion.addEventListener('change', appearance)
const quoteWait=()=>oxLabel('Qiymət gözlənilir','Fiyat bekleniyor','Waiting for price')
const feedBadge=document.createElement('div')
feedBadge.id='feedBadge'
$('.canvas').append(feedBadge)
function updateFeed(){
 const id=pref.symbol,live=feed.live(id)
 if(live || book.open.some(p=>p.source==='Kraken')){
  feed.connect()
  if(live){feed.load(id,pref.frame);if(pref.frame!==60)feed.load(id,60)}
 }
 const ready=live&&feed.ready(id)
 feedBadge.textContent=live?'Kraken · '+(ready?oxLabel('Bazar qiyməti','Piyasa fiyatı','Market price'):quoteWait()):oxLabel('Sintetik','Sentetik','Synthetic')
 feedBadge.classList.toggle('ready',ready)
 $('.quote small').textContent=live?'Kraken':T('sim')
 plot.setAttribute('aria-label',asset().symbol+' · '+feedBadge.textContent)
 updateAccess()
}
feed.onPrice=id=>{
 if(document.hidden || id!==pref.symbol)return
 queueChart()
 $('#quote').textContent=price(current())
}
let pulseTimer
function pulse() {
  clearTimeout(pulseTimer)
  if (document.hidden) return
  updateFeed()
  pollDemo()
  updateClock()
  updateQuotes()
  checkAlerts()
  queueChart()
  pulseTimer = setTimeout(pulse, 1010 - (Date.now() % 1000))
}
addEventListener('storage', (e) => {
  if (e.key === prefix + 'progress') {
    refreshMissions()
    if(dialog.open && ['profile','start','tasks','status','stats'].includes(panel))redrawPanel()
  }
  if (e.key===prefix+(oxMember?'avatar.'+oxMember.id:'preferences') && panel!=='avatar') {
    const next=oxMember?read('avatar.'+oxMember.id,'initial'):read('preferences',{}).avatar
    if(typeof next==='string' && next!==savedAvatar) {
      pref.avatar=savedAvatar=next
      renderAvatar()
    }
  }
  if (e.key === prefix + 'alerts') reloadAlerts()
})
addEventListener('pagehide', () => {
  clearTimeout(pulseTimer)
  cancelAnimationFrame(chartTask)
  chartTask = 0
  audio?.close()
  audio = null
})
addEventListener('pageshow', pulse)
document.addEventListener('visibilitychange', pulse)
document.addEventListener('resume', () => {
  pollDemo()
  pulse()
})
addEventListener('focus', pulse)
document.addEventListener('oxinvo:language', () => {
  $('#announcer').hidden = true
  renderTabs()
  scenario()
  renderBook()
  appearance()
  updateQuotes()
  if (dialog.open) {
    redrawPanel()
    if (panel === 'language') body.querySelector('[aria-current=page]')?.focus()
  }
})
document.addEventListener('keydown', (e) => {
  if (dialog.open || e.target.closest('input,select,textarea,.currencyBox') || e.altKey) return
  if (e.key === 'Escape') {
    cancelTool()
    return
  }
  if (!pref.shortcuts) return
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
    e.preventDefault()
    drawingHistory(e.shiftKey ? 'redo' : 'undo')
    return
  }
  if (e.ctrlKey || e.metaKey) return
  if (e.key === 'Delete' && selectedShape) {
    deleteShape()
    return
  }
  const page = { '/': 'assets', i: 'studies', d: 'drawings', '?': 'help', j: 'trades' }[e.key]
  if (page) {
    e.preventDefault()
    openPanel(page)
  }
  if (e.key === 'Home') followPrice()
})
;(() => {
 const pick=(az,tr,en)=>({az,tr,en}[document.documentElement.lang]||en)
 fetch('/api/auth',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(({user})=>{
  oxMember=user||null
  if(!user){demoLoaded=true;updateAccess();return}
  demoRequest()
  if(document.querySelector(".op-funds"))refreshWallet()
  pref.avatar=savedAvatar=read('avatar.'+user.id,'initial')
  renderAvatar()
  if(dialog.open&&['profile','personal','start','avatar','settings'].includes(panel))redrawPanel()
  const btn=document.createElement('button')
  btn.type='button';btn.textContent=pick('Çıxış','Çıkış','Sign out')
  btn.style.cssText='display:block;color:#73efa3;cursor:pointer;padding:10px 12px;width:100%;text-align:left'
  btn.onclick=async()=>{
   btn.disabled=true
   try{
    const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json','X-OX':'1'},body:JSON.stringify({action:'logout'})})
    if(!r.ok)throw Error()
    location.replace(OX.url('index'))
   }catch{btn.disabled=false;btn.textContent=pick('Yenidən sına','Tekrar dene','Try again')}
  }
  accounts.append(btn)
 }).catch(()=>{ demoLoaded=true;demoOffline=true;updateAccess();balance.title=pick('Əlaqə yoxdur','Bağlantı yok','Unavailable') })
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
