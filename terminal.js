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
let aznMinor=null,aznAmount='—',otherBalances=null,accountCode='AZN'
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
 document.dispatchEvent(new Event('oxinvo:wallet-rendered'))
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
  aznMinor=Number(data.cents)
  aznAmount=OX.num(aznMinor/100,2)+' ₼'
 }catch{
  if(request!==walletRefresh)return
  otherBalances=null
  delete oxMember.balanceUsdCents
  aznMinor=null
  aznAmount='—'
 }
 renderWallet()
 document.dispatchEvent(new Event('oxinvo:balances'))
 return aznMinor!==null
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


// Read-only chart snapshot. Preset demo positions never enter the wallet or practice engine.
let presetChartPositions=[]
function demoOrders(t){
 if(document.getElementById('demoOrders'))return
 const host=document.createElement('section')
 host.id='demoOrders'
 const layout=document.createElement('style')
 layout.textContent=`
 body.view-real .workspace aside:has(#demoOrders){background:#141516;padding:0;display:block;overflow-y:auto;overscroll-behavior:contain}
 body.view-real #walletView:has(#demoOrders){display:block;padding:0;background:none;border-radius:0}
 body.view-real #walletView:has(#demoOrders)>:not(#demoOrders){display:none!important}
 @media(max-width:760px){body.view-real .workspace aside:has(#demoOrders){max-height:56dvh;width:100%;box-sizing:border-box}}
 `
 layout.textContent+=`
 #presetBadge{display:none}
 body.view-real #presetBadge{display:flex;position:absolute;z-index:4;left:14px;top:40px;pointer-events:none;align-items:center;gap:11px;border:1px solid #36574e;border-radius:10px;background:#11231fee;padding:7px 12px;color:#e5f6ef;font:500 12px/1.2 system-ui;max-width:calc(100% - 24px)}
 #presetBadge strong{font:800 24px/1 system-ui;letter-spacing:1px;color:#7cf6be}
 #presetBadge span{max-width:145px}
 @media(max-width:930px){
  body.view-real #presetBadge{left:auto;right:7px;top:5px;padding:4px 7px;gap:6px;max-width:55%;font-size:10px}
  #presetBadge strong{font-size:18px}
  #presetBadge span{max-width:102px}
 }
 `
 document.head.append(layout)
 const badge=document.createElement('div')
 badge.id='presetBadge'
 badge.innerHTML='<strong>DEMO</strong><span></span>'
 badge.lastChild.textContent=t('Bütün nəticələr əvvəlcədən qazanc seçilib','Tüm sonuçlar kazanç olarak ayarlı','All outcomes are preset wins')
 $('.canvas').append(badge)
 $('#backToDemo').before(host)
 const root=host.attachShadow({mode:'open'})
 const q=s=>root.querySelector(s), all=s=>[...root.querySelectorAll(s)]
 const icons={
  shield:'M12 2 3.5 5.5v6c0 5 4 8.6 8.5 10.5 4.5-1.9 8.5-5.5 8.5-10.5v-6ZM8.5 12l2.5 2.5 4.5-5',
  up:'M12 21V3M4 11l8-8 8 8',down:'M12 3v18M4 13l8 8 8-8',
  plus:'M5 12h14M12 5v14',minus:'M5 12h14',
  layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
  clock:'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0ZM12 6v6l4 2',
  check:'m5 12 4 4L19 6',chevron:'m7 10 5 5 5-5',
 }
 const svg=id=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[id]}"/></svg>`
 const locale=document.documentElement.lang||'en'
 // Legacy positions were denominated in USD, regardless of the selected account.
 const unitOf=x=>x.currency||'USD'
 const digits=code=>['JPY','KRW'].includes(code)?0:code==='KWD'?3:2
 const factor=code=>10**digits(code)
 function display(minor,code,compact=false){
  const value=minor/factor(code)
  const precision=compact&&Number.isInteger(value)?0:digits(code)
  const text=value.toLocaleString(locale,{minimumFractionDigits:precision,maximumFractionDigits:precision})
  return code==='AZN'?text+' ₼':code==='USD'?'$'+text:text+' '+code
 }
 function availableForPreview(book,code){
  const total=code==='AZN'?aznMinor:code==='USD'?oxMember.balanceUsdCents:
   otherBalances?Number(otherBalances[code]??0):null
  if(!Number.isSafeInteger(total)||total<0)return null
  const reserved=book.open.reduce((sum,x)=>sum+(unitOf(x)===code?x.cost:0),0)
  return Math.max(0,total-reserved)
 }
 const times=[5,60,300], time=s=>s<60?s+t(' san',' sn',' s'):s/60+t(' dəq',' dk',' min')
 const direction=side=>side==='up'?t('Yuxarı','Yukarı','Up'):t('Aşağı','Aşağı','Down')
 const labels=[t('Məbləğ','Tutar','Amount'),t('Müddət','Süre','Duration')]
 const stepper=(index,content,choices)=>`<div class="step">
 <button type="button" aria-label="${labels[index]} −">${svg('minus')}</button>
 <div><label for="${index?'duration':'stake'}">${labels[index]}</label>${content}</div>
 <button type="button" aria-label="${labels[index]} +">${svg('plus')}</button></div>
 <nav>${choices.map(n=>`<button data-value="${n}">${index?time(n):n}</button>`).join('')}</nav>`
 root.innerHTML=`<style>
 :host{display:block;color:#f6f7f8;font:13px/1.4 Inter,system-ui,sans-serif;--mint:#56edab;--dim:#afb8c0;--line:#303336;color-scheme:dark}
 *{box-sizing:border-box}
 main{padding:14px 15px 18px;font-variant-numeric:tabular-nums}
 svg{width:18px;height:18px;flex:none}
 summary,.step,nav,.trade,.tabs,.dir,.info{display:flex;align-items:center;gap:8px}
 summary,.dir{justify-content:space-between}
 button,input,select{font:inherit;color:inherit;border:none;min-width:0;background:transparent;font-variant-numeric:tabular-nums}
 button,summary,select{cursor:pointer;touch-action:manipulation}
 button{min-height:42px;border-radius:9px;transition:background .16s,transform .14s,filter .15s}
 button:hover:not(:disabled){filter:brightness(1.12)}
 button:active:not(:disabled){transform:scale(.97)}
 button:disabled{cursor:not-allowed;opacity:.42}
 :focus-visible{outline:2px solid #a6e9ff;outline-offset:2px}
 .step{background:#1d1f21;border:1px solid #393c3f;border-radius:13px;min-height:66px;padding:6px;gap:0}
 .step:focus-within{border-color:var(--mint)}
 .step button{display:grid;place-items:center;flex:0 0 42px;color:#e4e9ee}
 .step button:hover{background:#292d30}
 .step div{flex:1;min-width:0;text-align:center}
 label,.sub{color:var(--dim);font-size:12px}
 input,#duration{display:block;font-size:20px;font-weight:700;width:100%;text-align:center;line-height:1.25;appearance:textfield}
 input::-webkit-inner-spin-button,input::-webkit-outer-spin-button{appearance:none}
 input:focus-visible{outline:none}
 nav{margin:6px 0 13px;gap:6px}
 nav button{flex:1;background:#1f2123;color:#ced4da;font-weight:600;border:1px solid transparent}
 nav button[aria-pressed=true]{color:#74f8b8;background:#16382b;border-color:#255941}
 details{background:#1e2022;border-radius:11px;margin-bottom:12px;padding:0 12px}
 summary{list-style:none;min-height:46px;font-weight:600}
 summary::-webkit-details-marker{display:none}
 summary svg{color:#b7c2cc}
 summary .sub{margin-left:auto;font-weight:400}
 details[open] summary>svg{transform:rotate(180deg)}
 details label{display:block;padding:4px 0 12px}
 select{display:block;background:#292e31;padding:8px;border-radius:6px;width:100%;margin-top:6px}
 .dir{width:100%;min-height:46px;border-radius:13px;margin-top:9px;padding:0 17px;font-size:16px;font-weight:700;color:#061c13;background:#27c580}
 .dir svg{width:23px;height:23px;stroke-width:2.6}
 .down{color:#26090e;background:#ff606f}
 .error{font-size:12px;color:#ffabb1;margin:7px 0}
 .error:empty{display:none}
 .gain{color:var(--mint);font-size:14px}
 .tabs{border-block:1px solid var(--line);margin:13px -15px 0;padding:0 15px;gap:17px}
 .tabs button{display:flex;align-items:center;gap:6px;min-height:48px;color:var(--dim);padding:0;border-radius:0;font-weight:600;border-bottom:2px solid transparent}
 .tabs button[aria-pressed=true]{border-color:var(--mint);color:white}
 .tabs b{background:#292d30;font-size:11px;border-radius:6px;padding:1px 6px}
 .empty{text-align:center;padding:20px 0 5px;color:#f1f3f4}
 .empty svg{display:block;margin:0 auto 10px;color:#aab3bc;background:#202326;border:1px solid #363b3e;width:42px;height:42px;padding:10px;border-radius:50%}
 .empty .sub{margin-top:6px}
 .trade{position:relative;padding:13px 0;border-bottom:1px solid var(--line)}
 .trade>svg{padding:6px;width:30px;height:30px;border-radius:10px;background:#183b30;color:var(--mint)}
 .trade.sell>svg{background:#42262b;color:#ff8793}
 .trade div{min-width:0;overflow-wrap:anywhere}
 .trade div:last-of-type{margin-left:auto;text-align:right;flex:none}
 .trade small{display:block;font-size:11px;color:var(--dim);margin-top:2px}
 .trade i{position:absolute;bottom:0;left:0;width:100%;height:2px;background:var(--mint);transform-origin:left;transition:transform .3s linear}
 .trade.sell i{background:#ff7889}
 @media(max-width:760px){
 main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:8px;padding:9px 12px 14px}
 main>*{grid-column:1/-1}
 .step,nav,.dir{grid-column:auto}
 .step{grid-row:1;gap:0;padding:3px;min-height:56px}
 .step button{flex:0 0 30px;padding:0}
 .step button svg{width:16px}
 input,#duration{font-size:17px;padding:0}
 nav{grid-row:2;gap:3px;margin:4px 0 7px}
 nav button{font-size:12px;padding:0;min-height:36px}
 details{margin:0}
 summary{min-height:36px}
 .dir{margin-top:7px;padding:0 12px;min-height:43px;font-size:15px}
 .tabs{margin:7px -12px 0;padding:0 12px}
 .tabs button{min-height:41px}
 }
 @media(prefers-reduced-motion:reduce){*{transition:none!important}}
 </style>
 <main>
 ${stepper(0,'<input id="stake" type="number" min="1" max="10000" step="1" value="100" required inputmode="numeric" aria-describedby="error">',[10,50,100])}
 ${stepper(1,'<output id="duration"></output>',times)}
 <details><summary><span class="info">${svg('shield')}${t('Risk ayarları','Risk ayarları','Risk settings')}</span><span class="sub"></span>${svg('chevron')}</summary>
 <label>${t('Açıq mövqe limiti','Açık pozisyon limiti','Open position limit')}<select><option value="0">${t('Bağlı','Kapalı','Off')}</option><option>1</option><option>3</option><option>5</option></select></label></details>
 <div id="error" class="error" role="status"></div>
 <button class="dir" data-side="up" disabled>${direction('up')}${svg('up')}</button>
 <button class="dir down" data-side="down" disabled>${direction('down')}${svg('down')}</button>
 <div class="tabs"><button>${t('Açıq','Açık','Open')} <b>0</b></button><button>${svg('clock')}${t('Tarixçə','Geçmiş','History')}</button></div>
 <div id="rows"></div></main>`
 const amount=q('#stake'),limit=q('select')
 const key=String(oxMember.id)
 let state=null,db,busy=false,failed=false,duration=5,history=false,wake,hide
 const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches
 const popup=document.createElement('div')
 popup.setAttribute('role','status')
 popup.setAttribute('aria-live','polite')
 popup.style.cssText='position:fixed;z-index:1000;pointer-events:none;display:none;align-items:center;gap:10px;border:1px solid #407760;background:#11251ff7;box-shadow:0 10px 28px #0006;padding:12px 16px;color:white;border-radius:14px;font:600 13px/1.5 system-ui;max-width:calc(100vw - 24px);box-sizing:border-box;overflow-wrap:anywhere'
 document.body.append(popup)
 function announce(text,side){
  if(walletMode!=='real'||document.hidden)return
  const chart=document.querySelector('.chart')?.getBoundingClientRect()
  const left=chart?.width>250?chart.left+chart.width/2:innerWidth/2
  const top=innerWidth<931?12:chart?.height>120?chart.top+150:18
  popup.innerHTML=svg(side||'check')+'<span></span>'
  popup.firstChild.style.cssText='width:23px;height:23px;flex:none;color:'+(side==='down'?'#ff8995':'#63f5b5')
  popup.lastChild.textContent=text
  popup.style.display='flex'
  popup.style.left='0'
  popup.style.top=Math.max(12,Math.min(innerHeight-90,top))+'px'
  popup.style.left=Math.max(12,Math.min(innerWidth-popup.offsetWidth-12,left-popup.offsetWidth/2))+'px'
  popup.getAnimations().forEach(a=>a.cancel())
  if(!reducedMotion())popup.animate([{opacity:0,transform:'translateY(-12px) scale(.97)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})
  clearTimeout(hide)
  hide=setTimeout(()=>popup.style.display='none',3000)
 }
 const noQuote=t('Qiymət gözlənilir. Yenidən cəhd edin.','Fiyat bekleniyor. Tekrar deneyin.','Waiting for a price. Try again.')
 const storageError=t('Yaddaş əlçatan deyil. Səhifəni yeniləyin.','Kayda erişilemiyor. Sayfayı yenileyin.','Storage unavailable. Reload to retry.')
 const insufficient=t('Balans kifayət etmir.','Bakiye yetersiz.','Insufficient balance.')
 const cap=t('Açıq mövqe limitinə çatdınız.','Açık pozisyon limitine ulaştınız.','Open position limit reached.')
 function problem(book,value){
  const available=availableForPreview(book,accountCode)
  if(available===null)return accountCode+t(' balansı təsdiqlənməyib.',' bakiyesi doğrulanamadı.',' balance unavailable.')
  if(available===0)return accountCode+t(' üzrə sərbəst məbləğ yoxdur.',' için kullanılabilir tutar yok.',' amount unavailable.')
  if(!Number.isInteger(value)||value<1||value>10000)return t('1–10 000 arası tam məbləğ yazın.','1–10.000 arasında bir tam sayı girin.','Enter a whole amount from 1 to 10,000.')
  if(value*factor(accountCode)>available)return insufficient
  if(+limit.value&&book.open.length>=+limit.value)return cap
  return ''
 }
 // An IndexedDB read/write transaction serializes stake checks and settlement across tabs.
 // Preview stakes use the currency's minor unit. Never debit or credit real accounts.
 const channel=typeof BroadcastChannel==='function'?new BroadcastChannel('oxinvo-preset-demo-v1'):null
 function sync(order){
  if(!db||failed)return
  const tx=db.transaction('accounts','readwrite')
  const store=tx.objectStore('accounts'),req=store.get(key)
  let book,opened,issue='',finished=[]
  req.onsuccess=()=>{
   book=req.result||{open:[],closed:[],serial:0}
   const now=Date.now()
   finished=book.open.filter(x=>x.end<=now)
   if(finished.length){
    book.open=book.open.filter(x=>x.end>now)
    book.closed=[...finished,...book.closed].sort((a,b)=>b.end-a.end).slice(0,50)
   }
   if(order){
    issue=walletMode!=='real'||order.currency!==accountCode? t('Hesab dəyişdi.','Hesap değişti.','Account changed.'):problem(book,order.value)
    if(!issue&&!Number.isFinite(order.entry))issue=noQuote
    if(!issue){
     const cost=order.value*factor(order.currency)
     opened={id:++book.serial,side:order.side,symbol:order.symbol,entry:order.entry,
      currency:order.currency,cost,gain:Math.round(cost*95/100),start:now,end:now+order.seconds*1000}
     book.open.unshift(opened)
    }
   }
   if(!req.result||opened||finished.length)store.put(book,key)
  }
  tx.onabort=unavailable
  tx.oncomplete=()=>{
   if(order)busy=false
   const previous=state
   state=book
   presetChartPositions=book.open.filter(x=>Number.isFinite(x.entry)).map(x=>({
    preset:true,id:'preset-'+x.id,asset:x.symbol,entry:x.entry,side:x.side,amount:x.cost/factor(unitOf(x)),stakeLabel:display(x.cost,unitOf(x),true),
    started:Math.floor(x.start/1000),expires:x.end/1000
   }))
   if(opened&&walletMode==='real'&&opened.symbol===pref.symbol){
    opening={id:'preset-'+opened.id,at:performance.now()}
    followPrice()
   }else queueChart()
   if(opened)history=false
   render()
   if(issue)announce(issue)
   if(opened||finished.length)channel?.postMessage(key)
   const settled=finished.length?finished:book.closed.filter(x=>previous?.open.some(y=>y.id===x.id))
   if(opened)announce(direction(opened.side)+' · '+opened.symbol+' · '+display(opened.cost,unitOf(opened)),opened.side)
   if(settled.length){
    const gains=new Map()
    for(const x of settled)gains.set(unitOf(x),(gains.get(unitOf(x))||0)+x.gain)
    const summary=[...gains].map(([code,n])=>'+'+display(n,code)).join(' · ')
    announce(t('Qazanc','Kazanç','Profit')+' '+summary+' · '+(settled.length===1?settled[0].symbol:settled.length+'×'))
   }
   clearTimeout(wake)
   if(book.open.length)wake=setTimeout(()=>sync(),Math.max(0,Math.min(...book.open.map(x=>x.end))-Date.now()))
  }
 }
 function unavailable(){
  failed=true
  busy=false
  clearTimeout(wake)
  render()
 }
 if(channel)channel.onmessage=e=>{if(e.data===key)sync()}
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()})
 for(const b of all('nav button'))b.onclick=()=>{
  if(b.parentElement===q('nav'))amount.value=b.dataset.value
  else duration=+b.dataset.value
  render()
 }
 all('.step button').forEach((btn,i)=>btn.onclick=()=>{
  const sign=i%2?1:-1
  if(i<2)amount.value=Math.max(1,Math.min(10000,Math.round(+amount.value)+sign))
  else duration=times[times.indexOf(duration)+sign]
  render()
 })
 all('.tabs button').forEach((btn,i)=>btn.onclick=()=>{history=!!i;render()})
 document.addEventListener('oxinvo:wallet-rendered',render)
 for(const btn of all('.dir'))btn.onclick=async()=>{
  if(busy||!state||failed||walletMode!=='real'||problem(state,amount.valueAsNumber))return
  busy=true
  render()
  const currency=accountCode,symbol=String(pref.symbol),value=amount.valueAsNumber,seconds=duration
  const confirmed=await refreshWallet()
  if(!confirmed||failed||walletMode!=='real'||currency!==accountCode||symbol!==pref.symbol||
     seconds!==duration||value!==amount.valueAsNumber||problem(state,value)){
   busy=false
   render()
   return
  }
  sync({side:btn.dataset.side,value,symbol,entry:current(),seconds,currency})
 }
 let signature=''
 function render(){
  const value=amount.valueAsNumber
  const error=failed?storageError:state?problem(state,value):''
  q('#error').textContent=error
  q('label[for="stake"]').textContent=labels[0]+' · '+accountCode
  q('#duration').textContent=time(duration)
  q('summary .sub').textContent=limit.selectedOptions[0].textContent
  all('.step button').forEach((b,i)=>b.disabled=[value<=1,value>=10000,duration===5,duration===300][i])
  all('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',String(+b.dataset.value===(i<3?value:duration))))
  all('.tabs button').forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===history)))
  all('.dir').forEach(b=>b.disabled=!state||busy||!!error)
  if(!state)return
  q('.tabs b').textContent=state.open.length
  const list=q('#rows'),items=history?state.closed:state.open
  const next=history+':'+items.map(x=>x.id).join(',')
  if(signature===next)return
  signature=next
  list.replaceChildren()
  if(!items.length){
   const title=history?t('Tarixçə boşdur','Geçmiş boş','No history'):t('Açıq mövqe yoxdur','Açık pozisyon yok','No open positions')
   const hint=history?t('Bağlanan mövqelər burada görünəcək.','Kapanan pozisyonlar burada görünür.','Closed positions will appear here.'):t('Virtual mövqe açmaq üçün istiqamət seçin.','Sanal pozisyon açmak için yön seçin.','Choose a direction to open a virtual position.')
   list.innerHTML=`<div class="empty">${svg('layers')}<b>${title}</b><div class="sub">${hint}</div></div>`
  }
  for(const x of items){
   const row=document.createElement('div')
   row.className='trade'+(x.side==='down'?' sell':'')
   row.innerHTML=svg(x.side)+'<div><b></b><small></small></div><div><b></b><small></small></div>'
   const [name,result]=row.querySelectorAll('b'),[detail,timing]=row.querySelectorAll('small')
   name.textContent=x.symbol.replace('-','/')
   detail.textContent=direction(x.side)+' · '+(history?display(x.cost,unitOf(x)):time((x.end-x.start)/1000))
   result.textContent=history?'+'+display(x.gain,unitOf(x)):display(x.cost,unitOf(x))
   if(history){
    result.className='gain'
    timing.textContent=new Date(x.end).toLocaleTimeString(locale)
   }else{
    row.append(document.createElement('i'))
    timing.className='timer'
   }
   list.append(row)
   if(!history&&Date.now()-x.start<600&&!reducedMotion())row.animate([{opacity:0,transform:'translateX(16px)'},{opacity:1,transform:'none'}],{duration:300})
  }
  countdown()
 }
 function countdown(){
  if(history||!state?.open.length||document.hidden)return
  const now=Date.now()
  all('.timer').forEach((node,i)=>{
   const x=state.open[i],left=Math.max(0,x.end-now),s=Math.ceil(left/1000)
   node.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
   node.closest('.trade').querySelector('i').style.transform='scaleX('+left/(x.end-x.start)+')'
  })
 }
 setInterval(()=>{if(state?.open.length)countdown()},250)
 amount.oninput=limit.onchange=render
 render()
 try{
  const request=indexedDB.open('oxinvo-preset-demo-v1',1)
  request.onupgradeneeded=()=>request.result.createObjectStore('accounts')
  request.onerror=request.onblocked=unavailable
  request.onsuccess=()=>{
   db=request.result
   db.onversionchange=()=>{db.close();unavailable()}
   db.onclose=unavailable
   sync()
  }
 }catch{unavailable()}
}
