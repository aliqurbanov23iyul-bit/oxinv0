'use strict'
const categories = ['fx','crypto','metal','equity','index','otc']
const categoryMarks={all:'grid',kraken:'trend',fx:'swap',crypto:'crypto',metal:'layers',equity:'bars',index:'trend',otc:'candle',favorite:'star',recent:'history',watch:'bookmark',hoursList:'clock'}
const assetName = (a) => (a.category === 'metal' && a.name !== 'Brent' ? T(a.name) : a.name)
const coins = ['#566fc2', '#387670', '#6757a3', '#2c7297', '#996545', '#635288']
function assetIcon(a) {
  if (a.category === 'fx')
    return (
      '<span aria-hidden="true" class="flags">' +
      a.icon
        .split(' ')
        .map((flag) => `<img src="/assets/flag-${flag}.svg" alt="">`)
        .join('') +
      '</span>'
    )
  const mark = a.symbol.split('/')[0]
  if (a.category === 'equity' || (a.category === 'otc' && a.icon !== 'OX')) {
    const tone = ['AAPL','AMZN','BA','DIS','IBM','INTC','NKE','UBER','V'].includes(a.icon) ? ' dark' : ''
    return `<span class="coin stockLogo${tone}" aria-hidden="true"><img src="/assets/stock-${a.icon}.png" alt=""></span>`
  }
  if(a.category==='crypto'){
 const marks={BTC:['₿','#e28b0a'],ETH:['♦','#616dc5'],XRP:['X','#303843'],SOL:['≋','#7045c8'],DOGE:['Ð','#9b7723'],LTC:['Ł','#436cc2']}
 const [glyph,bg]=marks[mark]||[mark.slice(0,2),coins[Math.abs(a.seed)%coins.length]]
 return '<span aria-hidden="true" class="coin marketAvatar" style="--coin:'+bg+'">'+glyph+'</span>'
 }
 const color =
    { BTC: '#e99118', ETH: '#6279ca', XAU: '#cfa743' }[mark] || coins[Math.abs(a.seed) % coins.length]
  return `<span aria-hidden="true" class="coin" style="--coin:${color}">${a.category === 'otc' ? '<i style="transform:rotate(' + Number(a.id.slice(-2)) * 13 + 'deg)"></i>' : mark === 'XAU' ? 'Au' : mark === 'XAG' ? 'Ag' : mark === 'BTC' ? '₿' : mark.slice(0, 2)}</span>`
}
function switchAsset(id) {
  if (!repo.index.has(id)) return
  pref.tabs = [pref.symbol, ...pref.tabs.filter((k) => k !== id && k !== pref.symbol)]
    .filter((k) => k !== id)
    .slice(0, 4)
  pref.symbol = id
  updateFeed()
  renderWallet()
  pref.recent = [id, ...pref.recent.filter((k) => k !== id)].slice(0, 12)
  loadDrawings()
  followPrice()
  persist()
  renderTabs()
  updateQuotes()
  dialog.close()
  if (!reduced()) plot.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 230 })
}
function renderTabs() {
  $('#demoRate').textContent='+'+demoRate(pref.symbol)+'%'
  $('#demoRate').title=T('rateInfo')
  updateEstimate()
  $('.symbol').innerHTML = assetIcon(asset()) + '<h1>' + asset().symbol + '</h1><b class="symbolRate">+'+demoRate(pref.symbol)+'%</b>' + icon('chevron')
  $('#tabs').innerHTML = pref.tabs
    .map(
      (id) =>
        `<button data-asset="${id}">${assetIcon(repo.get(id))}<span>${repo.get(id).symbol}<small data-ticker="${id}"></small></span></button>`,
    )
    .join('')
  $('#favorite').setAttribute('aria-pressed', repo.favorite(pref.symbol))
}
function delta(id, t) {
  return (current(id, t) / current(id, t - 3600) - 1) * 100
}
function updateQuotes() {
  const t = now()
  $('#quote').textContent = price(current(pref.symbol, t))
  for (const node of all('[data-ticker],#change')) {
    const value = delta(node.dataset.ticker || pref.symbol, t)
    node.className = tone(value)
    node.textContent = sign(value) + '%'
    node.title = T('changeHour')
  }
  if (dialog.open && ['market', 'assets'].includes(panel)) {
    for (const el of all('[data-quote]')) el.textContent = price(current(el.dataset.quote, t), el.dataset.quote)
  }
}
function spark(values, width = 70, height = 30) {
  values=values.filter(Number.isFinite)
  if(values.length<2)return '<span></span>'
  const lo = Math.min(...values),
    range = Math.max(...values) - lo || 1
  const path = values
    .map(
      (v, i) =>
        (i ? 'L' : 'M') +
        (2 + (i * (width - 4)) / (values.length - 1 || 1)).toFixed(1) +
        ' ' +
        (height - 3 - ((v - lo) / range) * (height - 6)).toFixed(1),
    )
    .join(' ')
  return `<svg class="spark ${tone(values.at(-1) - values[0])}" viewBox="0 0 ${width} ${height}" aria-hidden="true"><path d="${path}V${height}H0Z" fill="currentColor" opacity=".08"/><path d="${path}" fill="none" stroke-width="1.65" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"/></svg>`
}
let filter = 'all',
  sort = 'default',
  searchText = '',
  detailId = '',
  alertId = '',
  alerts = read('alerts', [])
const reloadAlerts = () => (alerts = read('alerts', []))
pref.lists ??= []
const listRef = () => pref.lists.find((item) => item.id === pref.activeList)
const watchItems = () => listRef()?.items ?? pref.watch
function watchMenu() {
  return `<div class="inline watchMenu">
 <select aria-label="${T('watch')}" id="watchList"><option value="">${T('watch')}</option>
 ${pref.lists.map((l) => `<option value="${l.id}" ${pref.activeList === l.id ? 'selected' : ''}>${esc(l.name)}</option>`).join('')}</select>
 ${button('plus', T('addList'), 'data-action="addList"')}
 ${listRef() ? button('remove', T('remove'), 'data-action="removeList"') : ''}</div>
 <form id="addList" hidden><label>${T('listName')}<input name="list" required maxlength="28" autocomplete="off"></label>
 <button class="primary">${T('save')}</button></form>`
}
function setupWatchMenu() {
  const select = $('#watchList')
  if (!select) return
  select.onchange = () => {
    pref.activeList = select.value
    persist()
    redrawPanel()
  }
  $('#addList').onsubmit = (e) => {
    e.preventDefault()
    e.stopPropagation()
    const name = e.target.elements.list.value.trim()
    if (!name) return
    pref.activeList = crypto.randomUUID()
    pref.lists.push({ name, id: pref.activeList, items: [] })
    persist()
    redrawPanel()
  }
}

// The asset shortcut shares the Market data, but opens at the invoking ticker control.
let pickerAnchor
function positionPicker(opener) {
  if (opener || !pickerAnchor) pickerAnchor = opener?.matches?.('.ticker [data-panel="assets"]') ? opener : $('.symbol')
  if (!pickerAnchor.getClientRects().length) pickerAnchor = $('.symbol')
  const box = pickerAnchor.getBoundingClientRect()
  const viewport = window.visualViewport
  const top = viewport?.offsetTop || 0
  const height = viewport?.height || innerHeight
  const y = Math.max(top + 6, Math.min(box.bottom + 8, top + height - 200))
  dialog.style.setProperty('--anchor-left', box.left + 'px')
  dialog.style.setProperty('--anchor-top', y + 'px')
  dialog.style.setProperty('--picker-room', Math.max(0, top + height - y - 8) + 'px')
}
function setPickerExpanded(open) {
  for (const b of all('.ticker [data-panel="assets"]')) b.setAttribute('aria-expanded', String(open && b === pickerAnchor))
}
function resizePicker() {
  if (dialog.open && panel === 'assets') {
    positionPicker()
    setPickerExpanded(true)
  }
}
window.addEventListener('resize', resizePicker)
$('main').addEventListener('animationend', e => {
  if (e.target === e.currentTarget) resizePicker()
})
window.visualViewport?.addEventListener('resize', resizePicker)
window.visualViewport?.addEventListener('scroll', resizePicker)

function marketPanel() {
  const picker = panel === 'assets'
  const search = `<label class="searchBox">${icon('search')}<input type="search" id="assetSearch" aria-label="${U('search.by.name')}" placeholder="${U('search.by.name')}" value="${esc(searchText)}" autocomplete="off" enterkeyhint="search"></label>`
  const keys = Object.keys(categoryMarks).filter(k => (k!=='kraken'||feed.pairs.size)&&(!picker||k!=='all'))
  const rail = `<div class="filters assetRail">${keys.map(k => `<button data-filter="${k}" aria-pressed="${filter===k}">${icon(categoryMarks[k])}<span>${k==='kraken'?'Kraken':k==='all'?U(k):T(k)}</span></button>`).join('')}</div>`
  const results = `<div class="inline split"><small id="matchCount" role="status"></small>
    <select id="sort" aria-label="${T('sort')}">${['default','rateAsc','alpha','change','price'].map(k => `<option value="${k}" ${sort===k?'selected':''}>${T(k==='default'?'rateDesc':k)}</option>`).join('')}</select></div>
    <div id="matches"></div>`
  if (picker) return `<div class="marketGrid assetPicker">${search}${rail}
    <section class="marketList">${pref.lists.length ? watchMenu() : ''}${results}</section></div>`
  return `<div class="marketGrid"><section class="marketList"><div class="inline disclosure"><i></i>${T('sim')} · ${T('rateInfo')}</div>
    ${search}${watchMenu()}${results}</section>${rail}</div>`
}
function renderMarket() {
  const q = normalizeMethod(searchText.trim()),
    t = now()
  const picker = panel === 'assets'
  feed.connect()
  for(const id of feed.pairs)feed.load(id,60)
  // A typed symbol can belong to another category. Clearing the search restores the last tab.
  const searching = picker && !!q
  for (const b of all('[data-filter]')) b.setAttribute('aria-pressed', String(!searching && b.dataset.filter === filter))
  if (picker) {
    const watch = !searching && filter === 'watch'
    if ($('#watchList')) {
      $('.watchMenu').hidden = !watch
      if (!watch) $('#addList').hidden = true
    }
    $('#sort').hidden = !searching && filter === 'hoursList'
  }
  let rows = repo.list.filter((a) => {
    const match = normalizeMethod((feed.live(a.id)?'Kraken ':'')+a.keywords + ' ' + assetName(a) + ' ' + T(a.category)).includes(q)
    return (
      match &&
      (searching || filter === 'all' ||
        filter === a.category || (filter==='kraken'&&feed.live(a.id)) ||
        (filter === 'favorite' && repo.favorite(a.id)) ||
        (filter === 'recent' && pref.recent.includes(a.id)) ||
        (filter === 'watch' && watchItems().includes(a.id)))
    )
  })
  if (filter === 'recent' && !searching) rows.sort((a, b) => pref.recent.indexOf(a.id) - pref.recent.indexOf(b.id))
  if((filter!=='recent' || searching) && ['default','rateAsc'].includes(sort)) rows.sort((a,b)=>(demoRate(b.id)-demoRate(a.id))*(sort==='default'?1:-1))
  if (sort === 'alpha') rows.sort((a, b) => a.symbol.localeCompare(b.symbol))
  if (sort === 'change') rows.sort((a, b) => delta(b.id, t) - delta(a.id, t))
  if (sort === 'price') rows.sort((a, b) => current(b.id, t) - current(a.id, t))
  $('#matchCount').textContent = picker ? (filter==='kraken'&&!searching?'Kraken':T('sim')) + ' · ' + OX.num(rows.length) : OX.num(rows.length) + ' / ' + repo.list.length + ' · 24/7'
  $('#matches').scrollTop=0
  if(filter==='hoursList' && !searching){
    $('#matchCount').textContent='24/7'
    $('#matches').innerHTML=intro('clock',T('hoursList'),T('hoursInfo'))+categories.map(k=>'<div class="scheduleLine">'+icon(categoryMarks[k])+T(k)+'<b>24/7</b></div>').join('')
    return
  }
  $('#matches').innerHTML =
    rows
      .map((a) => {
        const id = a.id,
          v = delta(id, t)
        return `<div class="instrument ${id === pref.symbol ? 'chosen' : ''}">
   <button data-fav="${id}" aria-label="${T('favorite')} ${a.symbol}" aria-pressed="${repo.favorite(id)}">${icon('star')}</button>
   <button class="pick" ${panel === 'market' ? 'data-detail' : 'data-asset'}="${id}" aria-pressed="${id === pref.symbol}">${assetIcon(a)}
   <span><b>${a.symbol}</b><small><i></i>${feed.live(id) ? 'Kraken' : a.category === 'fx' ? T(a.category) : assetName(a)}</small></span>
   ${picker ? '' : spark(Array.from({ length: 31 }, (_, i) => current(id, t - (30 - i) * 120)))}
   <span><b data-quote="${id}">${price(current(id, t), id)}</b><small data-ticker="${id}" class="${tone(v)}">${sign(v)}%</small></span><strong class="marketRate" title="${T('rateInfo')}">+${demoRate(id)}%</strong></button>
   ${button(panel === 'market' ? 'bookmark' : 'info', panel === 'market' ? T('watch') : U('market'), panel === 'market' ? `data-watch="${id}" aria-pressed="${watchItems().includes(id)}"` : `data-detail="${id}"`)}
  </div>`
      })
      .join('') || intro('search', T('noMatch'), T('local'))
}
function setupMarket() {
  setupWatchMenu()
  $('#assetSearch').oninput = (e) => {
    searchText = e.target.value
    if(panel==='market' && filter==='hoursList') filter='all'
    renderMarket()
  }
  $('#sort').onchange = (e) => {
    sort = e.target.value
    renderMarket()
  }
  renderMarket()
  if (panel === 'assets') {
    $('.assetRail [aria-pressed=true]')?.scrollIntoView({block:'nearest',inline:'nearest'})
    if (!searchText) $('#matches .chosen')?.scrollIntoView({block:'nearest'})
  }
  if (innerWidth > 720) $('#assetSearch').focus({ preventScroll: true })
}
dialog.addEventListener('keydown', (e) => {
  if (!['assets', 'market'].includes(panel) || e.target.matches('select')) return
  const rows = all('#matches .pick'),
    i = rows.indexOf(document.activeElement)
  if (!rows.length || e.target.closest('form')) return
  if (e.key === 'Enter' && e.target.id === 'assetSearch') rows[0].click()
  if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
    e.preventDefault()
    rows[(i + (e.key === 'ArrowDown' ? 1 : i < 0 ? 0 : -1) + rows.length) % rows.length].focus()
  }
})
function assetDetail() {
  const a = repo.get(detailId),
    id = a.id,
    t = now(),
    values = Array.from({ length: 61 }, (_, i) => current(id, t - (60 - i) * 60))
  return (
    `<div class="inline">${assetIcon(a)}<h3>${a.symbol}</h3><small>${assetName(a)}</small></div>
 <div class="mini" tabindex="0" role="img" aria-label="${T('changeHour')}">${spark(values, 330, 114)}<output></output></div>
 <div class="filters"><button data-fav="${id}" aria-pressed="${repo.favorite(id)}">${icon('star')}${T('favorite')}</button>
 <button data-watch="${id}" aria-pressed="${watchItems().includes(id)}">${icon('bookmark')}${T('watch')}</button></div>
 <dl><dt>${T(a.category)}</dt><dd>${feed.live(id)?'Kraken':T('sim')}</dd><dt>${T('session')}</dt><dd>${a.session}</dd><dt>${T('changeHour')}</dt><dd>${sign(delta(id, t))}%</dd></dl>
 <button class="primary" data-asset="${id}">${T('openChart')}</button>` + link('bell', T('alert'), 'alert')
  )
}
function setupMini() {
  const mini = $('.mini'),
    t = now()
  let index = 60
  function inspect(n) {
    index = clamp(n, 0, 60)
    const time = t - (60 - index) * 60
    mini.style.setProperty('--at', (index / 60) * 100 + '%')
    mini.querySelector('output').textContent =
      OX.time(time * 1000) + ' · ' + price(current(detailId, time), detailId)
  }
  mini.onpointermove = mini.onpointerdown = (e) =>
    inspect(Math.round(((e.clientX - mini.getBoundingClientRect().left) / mini.clientWidth) * 60))
  mini.onkeydown = (e) => {
    if (e.key.startsWith('Arrow')) inspect(index + (e.key === 'ArrowLeft' ? -1 : 1))
  }
  inspect(index)
}
function alertPage() {
  const a = repo.get(detailId || pref.symbol),
    entry = alerts.find((v) => v.id === alertId)
  return (
    `<div class="inline">${assetIcon(a)}<b>${a.symbol}</b><small>${price(current(a.id), a.id)}</small></div>
 <form id="alertForm"><label>${T('target')}<input type="number" required step="${10 ** -a.precision}" min="${10 ** -a.precision}" name="target" value="${entry?.target ?? current(a.id)}"></label>
 <button class="primary">${T('save')}</button></form>` +
    info(T('targetInfo')) +
    alertList()
  )
}
function alertList() {
  return (
    block(
      T('alerts'),
      alerts
        .map(
          (a) =>
            `<div class="row"><span>${repo.get(a.asset).symbol}<small>${a.above ? '↑' : '↓'} ${price(a.target, a.asset)}</small></span>${button('draw', T('edit'), 'data-edit-alert="' + a.id + '"')}${button('remove', T('remove'), 'data-remove-alert="' + a.id + '"')}</div>`,
        )
        .join('') || info(T('noData')),
    ) + block(T('history'), notificationRows(true))
  )
}
function checkAlerts() {
  const hit = alerts.filter((a) => (a.above ? current(a.asset) >= a.target : current(a.asset) <= a.target))
  if (!hit.length) return
  alerts = alerts.filter((a) => !hit.includes(a))
  save('alerts', alerts)
  for (const a of hit) {
    notifications.publish('alert', a.asset, now(), current(a.asset))
    if (pref.alertToast)
      notify(T('alert') + ' · ' + repo.get(a.asset).symbol + ' ' + price(current(a.asset), a.asset))
  }
  if (['notifications', 'alert'].includes(panel) && !body.contains(document.activeElement.closest('input')))
    redrawPanel()
}
function marketAction(d, b) {
  if (d.action === 'addList') {
    $('#addList').hidden = !$('#addList').hidden
    if (!$('#addList').hidden) $('#addList input').focus()
  }
  if (d.action === 'removeList' && confirm(T('removeList'))) {
    pref.lists = pref.lists.filter((l) => l.id !== pref.activeList)
    pref.activeList = ''
    persist()
    redrawPanel()
  }
  if (d.asset) switchAsset(d.asset)
  if (d.detail) {
    detailId = d.detail
    openPanel('detail')
  }
  if (d.filter) {
    filter = d.filter
    if (panel === 'assets') {
      searchText = $('#assetSearch').value = ''
      b.scrollIntoView({block:'nearest',inline:'nearest',behavior:reduced()?'instant':'smooth'})
    }
    renderMarket()
  }
  if (d.fav || d.watch || b.id === 'favorite') {
    const id = d.fav || d.watch || pref.symbol
    const items = d.watch ? watchItems() : pref.favorites
    if (items.includes(id)) items.splice(items.indexOf(id), 1)
    else items.unshift(id)
    persist()
    b.setAttribute('aria-pressed', items.includes(id))
    $('#favorite').setAttribute('aria-pressed', repo.favorite(pref.symbol))
    if (!reduced())
      b.animate([{ transform: 'scale(.82)' }, { transform: 'scale(1.18)' }, { transform: 'scale(1)' }], {
        duration: 280,
      })
    if ((filter === 'favorite' || filter === 'watch') && $('#matches')) renderMarket()
  }
  if (d.removeAlert) {
    alerts = alerts.filter((a) => a.id !== d.removeAlert)
    save('alerts', alerts)
    alertId = ''
    redrawPanel()
  }
  if (d.editAlert) {
    alertId = d.editAlert
    detailId = alerts.find((a) => a.id === alertId).asset
    openPanel('alert')
  }
}