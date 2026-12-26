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
const fresh = () => ({ open: [], closed: [] })
/** @type {VirtualPositionRepository} */
const positionRepo = { load: () => read('ledger', fresh()), save: (book) => save('ledger', book) }
let book = positionRepo.load()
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
const oxNotice=()=>oxMember?oxLabel('Məşq məlumatları və profil şəkli bu brauzerdə saxlanılır.','Alıştırma verileri ve profil resmi bu tarayıcıda saklanır.','Practice data and profile pictures stay in this browser.'):T('profileNote')
const persist = () => save('preferences', {...pref, avatar:oxMember?read('preferences',{}).avatar||'jade':savedAvatar})
const repo = new Instruments((id) => pref.favorites.includes(id)),
  feed = new ExchangeFeed(repo),
  engine = new PracticeEngine(feed)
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
let walletMode='demo', walletReady=false, walletRefresh=0
const realEntry=$('#realWallet')
const usd=(value)=>'$'+OX.num(value,2)
function usdLabel(){
 const cents=oxMember?.balanceUsdCents
 return Number.isSafeInteger(cents) ? usd(cents/100) : '—'
}
let aznAmount='—',otherBalances=null,accountCode='AZN'
const walletCodes='AZN USD EUR TRY GBP RUB GEL AED CAD CHF JPY AUD CNY SAR KZT UAH INR SEK NOK NZD PLN SGD DKK KRW BYN CZK HKD HUF ILS KGS KWD MDL PKR QAR RON RSD TMT UZS'.split(' ')
const walletFlags={AZN:'az',USD:'us',EUR:'eu',TRY:'tr',GBP:'gb',RUB:'ru',CAD:'ca',CHF:'ch',JPY:'jp',AUD:'au',SAR:'sa',INR:'in',SEK:'se',NOK:'no',NZD:'nz',SGD:'sg'}
const azCurrencyNames={
 AZN:'Azərbaycan manatı',USD:'ABŞ dolları',EUR:'Avro',TRY:'Türkiyə lirəsi',GBP:'Funt sterlinq',RUB:'Rusiya rublu',GEL:'Gürcüstan larisi',AED:'BƏƏ dirhəmi',
 CAD:'Kanada dolları',CHF:'İsveçrə frankı',JPY:'Yaponiya yeni',AUD:'Avstraliya dolları',CNY:'Çin yuanı',SAR:'Səudiyyə rialı',KZT:'Qazaxıstan tengəsi',UAH:'Ukrayna qrivnası',
 INR:'Hindistan rupisi',SEK:'İsveç kronu',NOK:'Norveç kronu',NZD:'Yeni Zelandiya dolları',PLN:'Polşa zlotısı',SGD:'Sinqapur dolları',DKK:'Danimarka kronu',KRW:'Cənubi Koreya vonu',
 BYN:'Belarus rublu',CZK:'Çexiya kronu',HKD:'Honq Konq dolları',HUF:'Macarıstan forinti',ILS:'İsrail şekeli',KGS:'Qırğızıstan somu',KWD:'Küveyt dinarı',MDL:'Moldova leyi',
 PKR:'Pakistan rupisi',QAR:'Qətər rialı',RON:'Rumıniya leyi',RSD:'Serbiya dinarı',TMT:'Türkmənistan manatı',UZS:'Özbəkistan somu'
}
const coinNames=Intl.DisplayNames && new Intl.DisplayNames(document.documentElement.lang,{type:'currency'})
const currencyTitle=oxLabel('Hesab valyutası','Hesap para birimi','Account currency')
const walletIcon=code=>walletFlags[code]?`<img class="walletCoin" alt="" src="/assets/flag-${walletFlags[code]}.svg">`:`<b aria-hidden="true" class="walletCoin" style="--tone:${code.charCodeAt(0)*43%360}">${code.slice(0,2)}</b>`
const currencyBox=document.createElement('section')
currencyBox.className='currencyBox'
currencyBox.innerHTML=`<button id="changeCurrency" aria-controls="currencyPanel" aria-expanded="false">${icon('swap')}<span>${currencyTitle}</span><b></b>${icon('chevron')}</button>
<div id="currencyPanel" hidden><label>${icon('search')}<input type="search" autocomplete="off" aria-label="${currencyTitle}" placeholder="${oxLabel('Valyuta axtar','Para birimi ara','Find currency')}"></label>
<div class="coinList"></div><small role="status" hidden>${oxLabel('Nəticə yoxdur','Sonuç yok','No matches')}</small></div>`
realEntry.after(currencyBox)
const changeCurrency=$('#changeCurrency'), currencyPanel=$('#currencyPanel'),coinSearch=currencyPanel.querySelector('input'),coinList=currencyPanel.querySelector('.coinList')
const currencyButtons=walletCodes.map((code,i)=>{
 const button=document.createElement('button')
 button.dataset.currencyCode=code
 button.innerHTML=`${walletIcon(code)}<span><b>${code}</b><small></small></span><strong></strong>${icon('check')}`
 button.querySelector('small').textContent=oxLabel(azCurrencyNames[code],coinNames?.of(code),coinNames?.of(code))||code
 button.style.setProperty('--i',Math.min(i,6))
 button.onclick=()=>{
  if(!walletReady)return
  if(!oxMember)return switchWallet('real')
  accountCode=code
  switchWallet('real')
 }
 coinList.append(button)
 return button
})
function coinText(code){
 if(code==='AZN')return aznAmount
 if(code==='USD')return usdLabel()
 if(!otherBalances)return '—'
 const minor=Number(otherBalances[code]??0)
 const digits=['JPY','KRW'].includes(code)?0:code==='KWD'?3:2
 return Number.isSafeInteger(minor)&&minor>=0?OX.num(minor/10**digits,digits):'—'
}
function filterCoins(){
 const q=coinSearch.value.trim().toLowerCase()
 for(const btn of currencyButtons)btn.hidden=!btn.querySelector('span').textContent.toLowerCase().includes(q)
 currencyPanel.querySelector('[role=status]').hidden=currencyButtons.some(b=>!b.hidden)
 coinList.scrollTop=0
}
function toggleCoins(open){
 currencyPanel.hidden=!open
 changeCurrency.setAttribute('aria-expanded',String(open))
 if(open){
  coinSearch.value=''
  filterCoins()
  renderWallet()
  if(!matchMedia('(pointer:coarse)').matches)coinSearch.focus({preventScroll:true})
  currencyPanel.scrollIntoView({block:'nearest'})
 }
}
changeCurrency.onclick=()=>toggleCoins(currencyPanel.hidden)
coinSearch.oninput=filterCoins
currencyBox.onkeydown=e=>{
 if(currencyPanel.hidden)return
 if(e.key==='Escape'){e.stopPropagation();toggleCoins(false);changeCurrency.focus();return}
 const list=currencyButtons.filter(b=>!b.hidden)
 if(!list.length)return
 if(e.target===coinSearch && e.key==='Enter'){e.preventDefault();list[0].click();return}
 if(!['ArrowDown','ArrowUp'].includes(e.key))return
 e.preventDefault()
 const next=list.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
 ;(list[next]||coinSearch).focus()
}
function renderWallet(){
 const real=walletMode!=='demo',azn=accountCode==='AZN'
 const practiceLabel=document.documentElement.lang==='az'?'Virtual':'Demo'
 const available=usd(engine.available(book))
 const login=oxLabel('Daxil ol','Giriş yap','Sign in')
 const active=coinText(accountCode)
 $('#accountLabel').textContent=real?accountCode:practiceLabel
 $('#cash').textContent=real?active:available
 balance.title=(real?accountCode+' ':practiceLabel+' ')+$('#cash').textContent
 $('#demoValue').textContent=available
 $('#realName').textContent=accountCode
 $('#selectedAmount').textContent=!walletReady?'…':oxMember?active:login
 changeCurrency.querySelector('b').textContent=accountCode
 if(realEntry.dataset.code!==accountCode){
  realEntry.dataset.code=accountCode
  realEntry.firstElementChild.outerHTML=walletIcon(accountCode)
 }
 if(!currencyPanel.hidden)for(const btn of currencyButtons){
  const code=btn.dataset.currencyCode
  btn.setAttribute('aria-pressed',String(code===accountCode))
  btn.querySelector('strong').textContent=oxMember?coinText(code):''
 }
 $('#realTotal').textContent=active
 $('#walletView div span').textContent=accountCode
 $('#walletView p').textContent=feed.live(pref.symbol)?oxLabel('Kraken · Yalnız baxış','Kraken · Yalnızca izleme','Kraken · View only'):oxLabel('Sintetik qrafik · Yalnız baxış','Sentetik grafik · Yalnızca izleme','Synthetic chart · View only')
 $('#fundAZN').hidden=!azn
 realEntry.disabled=changeCurrency.disabled=!walletReady
 for(const [id,mode] of [['realWallet','real'],['virtual','demo']]) $('#'+id).setAttribute('aria-pressed',String(walletMode===mode))
 $('#walletView').hidden=!real
 document.body.classList.toggle('view-real',real)
}
async function refreshWallet(){
 if(!walletReady || !oxMember)return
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
  otherBalances=data.balances
  oxMember.balanceUsdCents=Number(data.usdCents)
  aznAmount=OX.num(Number(data.cents)/100,2)+' ₼'
 }catch{
  if(request!==walletRefresh)return
  otherBalances=null
  delete oxMember.balanceUsdCents
  aznAmount='—'
 }
 renderWallet()
 document.dispatchEvent(new Event('oxinvo:balances'))
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&walletMode!=='demo')refreshWallet()
})
function accountMenu(open) {
  accounts.hidden = !open
  balance.setAttribute('aria-expanded', open)
  if(open){accounts.scrollTop=0;renderWallet();refreshWallet()}else toggleCoins(false)
}
function switchWallet(mode){
 if(mode==='real'&&!oxMember){
   location.assign(OX.url('index')+'?account=login')
   return
 }
 walletMode=mode
 if(oxMember)save('activeWallet.'+oxMember.id,{mode,code:accountCode})
 if(mode==='real')refreshWallet()
 if(!reduced())balance.animate([{transform:'scale(.94)',background:'var(--accent)'},{transform:'scale(1)',background:'var(--tile)'}],{duration:380,easing:'ease-out'})
 accountMenu(false)
 balance.focus()
 renderWallet()
 $('#announcer').hidden=true
 queueChart()
}
balance.onclick=()=>accountMenu(accounts.hidden)
$('#virtual').onclick=$('#backToDemo').onclick=()=>switchWallet('demo')
realEntry.onclick=()=>switchWallet('real')
$('#fundAZN').onclick=()=>{
 if(walletMode==='real' && accountCode==='AZN' && oxMember)openPanel('deposit')
}
setInterval(()=>{if(!document.hidden && (walletMode==='real'||!accounts.hidden||document.querySelector('.op-funds')))refreshWallet()},15000)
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
function transact(operation) {
  const commit = () => {
    if (!storageFailed) book = positionRepo.load()
    if (operation()) positionRepo.save(book)
  }
  if (navigator.locks) return navigator.locks.request(prefix + 'ledger', commit)
  commit()
}
function settle(closeId) {
  const results = engine.settle(book, now(), closeId)
  if (!results.length) return false
  for (const p of results) notifications.publish(p.reason, p.asset, p.ended, p.pnl)
  latestClosed = { position: results[0], at: performance.now() }
  if (walletMode==='demo' && pref.showToast)
    notify(
      results
        .map((p) => repo.get(p.asset).symbol + ' · ' + reasonLabel(p.reason) + ' ' + sign(p.pnl))
        .join(' / '),
    )
  if (panel === 'trades') historyTab = 'closed'
  chime()
  milestones('practice')
  renderBook()
  queueChart()
  return true
}
function openPosition(side) {
  if (walletMode!=='demo') return
  if (performance.now() < pendingClick) return
  pendingClick = performance.now() + 550
  const val = amount.valueAsNumber,
    fixedEnd = pref.deadline,
    duration = pref.seconds,
    id = pref.symbol,
    limits = riskUnits(pref.risk, val)
  transact(() => {
    if(walletMode!=='demo')return false
    const changed = settle()
    try {
      const opened=now(), seconds=fixedEnd ? fixedEnd-opened : duration
      if(fixedEnd && (seconds<5 || seconds>3600)) throw Error('timeExpired')
      const p = engine.open(book, id, side, val, seconds, opened, ...limits, crypto.randomUUID())
      recordTrialEntry(p)
      sideTab = 'open'
      if(!reduced()) $('[data-direction="'+side+'"]').animate(
        [{boxShadow:'inset 0 0 0 2px #fff9',transform:'scale(.965)'},{boxShadow:'inset 0 0 0 1px #fff0',transform:'scale(1)'}],
        {duration:270,easing:'ease-out'})
      opening = { id: p.id, at: performance.now() }
      followPrice()
      chime()
      renderBook()
      return true
    } catch (e) {
      notify(e.message==='staleQuote'?quoteWait():T(e.message))
      return changed
    }
  })
}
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
 for(const button of all('[data-direction]'))button.disabled=live&&!ready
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
  if (book.open.length) transact(() => settle())
  updateClock()
  updateQuotes()
  checkAlerts()
  queueChart()
  pulseTimer = setTimeout(pulse, 1010 - (Date.now() % 1000))
}
addEventListener('storage', (e) => {
  if (e.key === prefix + 'ledger') {
    book = positionRepo.load()
    renderBook()
    queueChart()
  }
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
  if (book.open.length) transact(() => settle())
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
  walletReady=true
  oxMember=user||null
  if(user){
   const last=read('activeWallet.'+user.id,null)
   if(walletCodes.includes(last?.code)){
    accountCode=last.code
    walletMode=last.mode==='real'?'real':'demo'
   }
  }
  refreshWallet()
  renderWallet()
  if(!user)return
  demoOrders(pick)
  pref.avatar=savedAvatar=read('avatar.'+user.id,'initial')
  renderAvatar()
  if(dialog.open&&['profile','personal','start','avatar','settings','realAccount'].includes(panel))redrawPanel()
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
 }).catch(()=>{ $('#selectedAmount').textContent=pick('Əlaqə yoxdur','Bağlantı yok','Unavailable') })
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()


function demoOrders(t){
 if(document.getElementById('demoOrders'))return
 const host=document.createElement('section')
 host.id='demoOrders'
 host.style.cssText='display:block;grid-column:1/-1;min-width:0;width:100%'
 const style=document.createElement('style')
 style.textContent=`
 body.view-real .workspace aside:has(#demoOrders){background:#151515;padding:0 16px 16px;display:block;overflow-y:auto}
 body.view-real #walletView:has(#demoOrders){display:block;padding:0;background:none;border-radius:0}
 body.view-real #walletView:has(#demoOrders)>:not(#demoOrders){display:none!important}
 @media(max-width:760px){body.view-real .workspace aside:has(#demoOrders){max-height:60dvh;box-sizing:border-box;width:100%}}
 `
 document.head.append(style)
 $('#backToDemo').before(host)
 const root=host.attachShadow({mode:'open'})
 const q=s=>root.querySelector(s)
 const units=[5,60,300],fmt=n=>n.toLocaleString(document.documentElement.lang,{minimumFractionDigits:2,maximumFractionDigits:2})
 const time=n=>n<60?n+t(' san',' sn',' s'):n/60+t(' dəq',' dk',' min')
 const up=t('Yuxarı','Yukarı','Up'),down=t('Aşağı','Aşağı','Down')
 root.innerHTML=`
 <style>
 *{box-sizing:border-box}main{background:#151515;color:white;font:13px/1.4 Arial,sans-serif;padding:0}
 header,nav,article,footer{display:flex;align-items:center;justify-content:space-between;gap:6px}
 header{height:54px;font-size:15px;font-weight:700}header button{background:none!important;font-size:18px!important;color:#b9c1c1}em{font:700 12px system-ui;color:#64ff84}
 p{font-size:12px;color:#ced5da;margin:7px 0 12px}
 button,input,select{font:inherit;color:inherit;background:transparent;border:0;min-width:0}
 button,summary,select{cursor:pointer}button{min-height:44px;flex:1;border-radius:7px;background:#1d1d1d}
 button:hover{filter:brightness(1.2)}button:disabled{opacity:.4;cursor:default}
 article{background:#1e1e1e;border:1px solid #404040;border-radius:12px;padding:6px 0;text-align:center;color:#c5cdd3}
 article button,header button{flex:0 0 44px;font-size:22px;background:none}
 label{flex:1;min-width:0}input,b{display:block;text-align:center;width:100%;font:bold 20px Arial;color:white}
 input{appearance:textfield}input::-webkit-inner-spin-button{appearance:none}
 nav{margin:6px 0 15px}button[aria-pressed=true]{background:#19382b;color:#62ff78;font-weight:bold}
 details{background:#202020;border-radius:12px;padding:15px;margin-bottom:15px}summary span{float:right;color:#ccd3d8}
 select{margin-top:12px;background:#303030;padding:6px;width:100%}
 .dir{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 17px;color:#070707;font:bold 16px system-ui;background:#26bf76;border-radius:14px;margin:10px 0}
 .dir:last-of-type{background:#ff5969}i{font:700 25px system-ui}
 center{margin:15px 0;font-size:12px}strong{color:#62ff78}
 section{border-block:1px solid #303030;margin-top:12px}section button{background:none;border-radius:0;padding:0 8px}
 section button[aria-pressed=true]{border-bottom:2px solid #5aff73;background:none;color:white}
 aside{text-align:center;padding:18px 0;color:#c5cdd3;overflow-wrap:anywhere}aside div{padding:7px 0;border-bottom:1px solid #333}
 [hidden]{display:none}
 article{height:75px;padding:0}article+nav+article{height:66px}
 nav{gap:5px}nav button{color:#c9d1da}
 details{padding:0 14px}summary{height:52px;line-height:52px;list-style:none;font-weight:bold}summary:before{content:'♢';font-size:18px;margin-right:8px;color:#b4bebe}summary span{font-weight:400}
 details[open]{padding-bottom:12px}
 .dir{font:700 16px Arial;padding:0 18px}.dir i{font:700 24px system-ui}
 center{margin:15px 0 4px}footer{margin-top:14px}
 section{margin:10px -16px 0;padding:0 14px;display:flex;align-items:center;gap:10px}section button{flex:none;padding:0;min-height:50px;color:#b6c1cd}section button[aria-pressed=true]{color:white}
 section:after{content:'›';margin-left:auto;font-size:22px;color:#abb}
 aside{padding-top:12px}aside:empty{display:none}
 aside.empty:before{content:'◈';display:block;border:1px solid #303030;border-radius:50%;width:40px;line-height:40px;margin:4px auto 12px;font-size:24px}
 aside.empty{font-weight:bold;color:white}aside.empty small{display:block;margin-top:9px;color:#bdcad6;font-size:12px;font-weight:400}
 .notice{text-align:center;font-size:12px;color:#bfc9d2}
 </style>
 <main><header>${t('Sürətli əməliyyatlar','Hızlı İşlemler','Quick trades')}<em style="margin-left:auto">DEMO</em><button id="help" aria-label="Help">ⓘ</button></header>
 <p id="info" hidden>${t('Virtual məbləğ və müddət seçin, sonra istiqaməti seçin.','Sanal tutar ve süreyi, ardından yönü seçin.','Choose a virtual amount, duration and direction.')}</p>
 <article><button>−</button><label>${t('Məbləğ','Tutar','Amount')}<br>$<input type="number" required min="1" max="10000" value="100"></label><button>+</button></article>
 <nav id="cash"></nav>
 <article><button>−</button><label>${t('Müddət','Süre','Duration')}<b></b></label><button>+</button></article>
 <nav id="times"></nav>
 <details><summary><span></span>${t('Risk ayarları','Risk ayarları','Risk settings')}</summary>
 <label>${t('Açıq mövqe limiti','Açık pozisyon limiti','Open position limit')}<select><option value="0">${t('Bağlı','Kapalı','Off')}</option><option>1</option><option>3</option><option>5</option></select></label></details>
 <button class="dir">${up}<i>↑</i></button><button class="dir">${down}<i>↓</i></button>
 <center>${t('Demo qazancı','Demo kazancı','Demo gain')} <strong></strong> ⓘ</center>
 <div class="notice">${t('DEMO · Nəticə əvvəlcədən seçilib: qazanc','DEMO · Önceden ayarlı sonuç: kazanç','DEMO · Preset outcome: win')}</div>
 <footer>${t('Ayrılan','Ayrılan','Allocated')} <output></output></footer>
 <section><button></button><button>${t('Tarixçə','Geçmiş','History')}</button></section><aside></aside></main>`
 const amount=q('input'),limit=q('select'),all=s=>[...root.querySelectorAll(s)]
 let duration=5,history=false,open=[],closed=[]
 q('#help').onclick=()=>q('#info').hidden=!q('#info').hidden
 function presets(id,values,change){
  for(const n of values){
   const btn=document.createElement('button')
   btn.textContent=id==='#cash'?n:time(n)
   btn.onclick=()=>{change(n);render()}
   q(id).append(btn)
  }
 }
 presets('#cash',[10,50,100],n=>amount.value=n)
 presets('#times',units,n=>duration=n)
 all('article button').forEach((btn,i)=>btn.onclick=()=>{
  const sign=i%2?1:-1
  if(i<2)amount.value=Math.max(1,Math.min(10000,+amount.value+sign*10))
  else duration=units[units.indexOf(duration)+sign]
  render()
 })
 all('section button').forEach((btn,i)=>btn.onclick=()=>{history=!!i;render()})
 all('.dir').forEach((btn,i)=>btn.onclick=()=>{
  if(!amount.reportValidity()||btn.disabled)return
  const item={symbol:pref.symbol,name:i?down:up,value:+amount.value,end:Date.now()+duration*1000}
  open.unshift(item)
  history=false
  render()
  function tick(){
   if(Date.now()>=item.end){
    open=open.filter(x=>x!==item)
    closed.unshift(item)
    closed.length=Math.min(closed.length,50)
   }else setTimeout(tick,Math.min(1000,item.end-Date.now()))
   render()
  }
  tick()
 })
 function render(){
  q('b').textContent=time(duration)
  all('article button').forEach((b,i)=>b.disabled=[+amount.value<=1,+amount.value>=10000,duration===5,duration===300][i])
  all('nav button,section button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i<3?+b.textContent===+amount.value:i<6?units[i-3]===duration:i===6?!history:history)))
  q('summary span').textContent=limit.selectedOptions[0].textContent+'   ›'
  all('.dir').forEach(b=>b.disabled=!!+limit.value&&open.length>=+limit.value)
  q('strong').textContent=amount.validity.valid?' +'+fmt(+amount.value*.95)+' USD':'—'
  q('output').textContent=fmt(open.reduce((sum,x)=>sum+x.value,0))+' USD'
  q('section button').textContent=t('Açıq','Açık','Open')+'  '+open.length
  const list=q('aside')
  list.textContent=history?t('Tarixçə boşdur','Geçmiş boş','No history'):t('Açıq mövqe yoxdur','Açık pozisyon yok','No open positions')
  const items=history?closed:open
  list.classList.toggle('empty',!items.length)
  if(items.length)list.replaceChildren()
  else if(!history){
   const hint=document.createElement('small')
   hint.textContent=t('Virtual mövqe açmaq üçün istiqamət seçin.','Sanal pozisyon açmak için yön seçin.','Choose a direction to open a virtual position.')
   list.append(hint)
  }
  for(const x of items){
   const row=document.createElement('div')
   row.textContent='DEMO · '+x.symbol+' · '+x.name+' · $'+x.value+' · '+(history?'+$'+fmt(x.value*.95):Math.max(0,Math.ceil((x.end-Date.now())/1000))+'s')
   list.append(row)
  }
 }
 amount.oninput=limit.onchange=render
 render()
}
