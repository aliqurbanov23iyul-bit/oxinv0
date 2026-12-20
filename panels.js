const link = (symbol, name, to, caption = '') => {
  const inner =
    icon(symbol) +
    '<span>' +
    name +
    (caption ? '<small>' + caption + '</small>' : '') +
    '</span>' +
    icon('right')
  return to.startsWith('/')
    ? '<a class="row" href="' + to + '">' + inner + '</a>'
    : '<button class="row" data-panel="' + to + '">' + inner + '</button>'
}
const block = (title, content) =>
  '<h3 class="sectionTitle">' + title + '</h3><div class="group">' + content + '</div>'
const info = (msg) => '<p class="hint">' + icon('info') + '<span>' + msg + '</span></p>'
const intro = (s, h, p) =>
  '<article class="intro">' + icon(s) + '<strong>' + h + '</strong><p>' + p + '</p></article>'
const faq = (q, a) => '<details><summary>' + q + icon('chevron') + '</summary><p>' + a + '</p></details>'
const toggle = (id, title, text, value, disabled = false) =>
  `<label class="row"><span>${title}<small>${text}</small></span><input id="${id}" role="switch" type="checkbox" ${value ? 'checked' : ''} ${disabled ? 'disabled' : ''}></label>`
const choice = (id, items, value) =>
  '<div class="group">' +
  items
    .map(
      ([v, label, sym, desc]) =>
        `<button class="row" data-choice="${id}" data-value="${v}" aria-pressed="${v === value}">${sym ? icon(sym) : ''}<span>${label}${desc ? '<small>' + desc + '</small>' : ''}</span>${v === value ? icon('check') : ''}</button>`,
    )
    .join('') +
  '</div>'
const methods = () => [['Binance Pay',2,'bnb'],['Google Pay',3,'google']]
function realAccountPage(){
 const state=oxMember?.requestState
 const heading=state==='pending'?oxLabel('Müraciət qeydə alındı','Başvuru alındı','Application received'):state==='reviewed'?oxLabel('Müraciətə baxılıb','Başvuru incelendi','Application reviewed'):oxLabel('USD hesabı üçün müraciət','USD hesabı başvurusu','USD account application')
 let out=intro('wallet',heading,oxLabel('Hesab valyutası USD olacaq. Hazırda yalnız müraciətlər qəbul olunur. Real ödənişlər və ticarət bağlıdır.','Hesap para birimi USD olacak. Şu an yalnızca başvuru alınır. Gerçek ödemeler ve işlemler kapalıdır.','Account currency will be USD. Applications only. Real payments and trading are unavailable.'))
 if(!oxMember)return out+link('person',oxLabel('Daxil ol','Giriş yap','Sign in'),OX.url('index')+'?account=login')
 if(!oxMember.firstName||!oxMember.lastName)return out+link('person',U('personal.details'),'personal')
 return out+block(U('account'),link('person',esc(oxFull()),'personal','@'+esc(oxMember.username)+' · ID '+oxNumber()))+
 '<button class="primary" style="width:100%;justify-content:center;margin-top:18px" data-action="requestReal">'+
 (state?oxLabel('Müraciəti geri götür','Başvuruyu geri çek','Withdraw application'):oxLabel('Müraciət et','Başvur','Apply'))+'</button>'+
 link('wallet',U('payments'),'deposit')
}
async function requestReal(button){
 if(!oxMember||button.disabled)return
 button.disabled=true
 try{
  const resp=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json','X-OX':'1'},body:JSON.stringify({action:'request',withdraw:!!oxMember.requestState})})
  if(!resp.ok)throw Error()
  oxMember=(await resp.json()).user
  if(panel==='realAccount')redrawPanel()
 }catch{notify(oxLabel('Yenidən daxil olun.','Tekrar giriş yapın.','Please sign in again.'))}
 finally{button.disabled=false}
}
function payments(key) {
  const tabs = [
    ['deposit', OX.t('ui.deposit.569'), 'deposit'],
    ['withdraw', OX.t('ui.withdraw'), 'withdraw'],
    ['transfer', OX.t('ui.transfer'), 'swap'],
    ['history', OX.t('ui.trades'), 'history'],
  ]
  const head =
    '<div class="payNav">' +
    tabs
      .map(
        ([id, label, sym]) =>
          `<button data-pay="${id}" aria-pressed="${key === id}">${icon(sym)}${label}</button>`,
      )
      .join('') +
    '</div>'
  if (key === 'history')
    return (
      head +
      ('<h3 class="headline">' +
        OX.t('ui.payment.history') +
        '</h3><div class="ledger"><small>' +
        OX.t('ui.date') +
        '</small><small>' +
        OX.t('ui.method') +
        '</small><small>' +
        OX.t('ui.amount') +
        '</small></div>') +
      intro('history', OX.t('ui.no.records'), OX.t('ui.virtual.exercises.do.not.create')) +
      link('swap', OX.t('ui.view.local.examples'), 'trades')
    )
  if (key === 'withdraw')
    return (
      head +
      intro('withdraw', OX.t('ui.withdrawals.disabled'), OX.t('ui.virtual.units.have.no.cash')) +
      link('history', OX.t('ui.payment.history'), 'history')
    )
  if (key === 'transfer')
    return (
      head +
      intro('swap', OX.t('ui.transfers.unavailable'), OX.t('ui.transfers.between.accounts.are.planned')) +
      link('history', OX.t('ui.payment.history'), 'history')
    )
  return (
    head +
    `<h3 class="headline">${OX.t('ui.choose.a.payment.method')} · USD</h3>
  <label class="searchBox">${icon('search')}<input id="find" type="search" autocomplete="off" placeholder="${OX.t('ui.search.by.name')}" aria-label="${OX.t('ui.find.a.payment.method')}"></label>
  <div class="filters">${[OX.t('ui.all'), null, OX.t('ui.crypto'), OX.t('ui.e.payments')].map((cat, i) => !cat?'':`<button data-category="${i}" aria-pressed="${paymentCategory === i}">${cat}</button>`).join('')}</div>
  ${info(OX.t('ui.methods.are.planned.no.funds'))}
  <div id="methods" aria-live="polite"></div><div id="methodNote"></div>`
  )
}
function normalizeMethod(text) {
  return text.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replaceAll('ı', 'i')
}
function searchMethods() {
  const q = normalizeMethod($('#find').value.trim())
  const note = $('#methodNote')
  // Keep the explanation outside the list while replacing its children.
  $('#methods').after(note)
  note.replaceChildren()
  $('#methods').innerHTML =
    methods()
      .map(([name, cat, sym], i) => {
        if ((paymentCategory && paymentCategory !== cat) || !normalizeMethod(name).includes(q)) return ''
        return `<button class="row method m${i}" data-method="${i}" aria-expanded="false"><b>${sym === 'card' ? icon(sym) : '<img src="/assets/pay-' + sym + '.svg" alt="">'}</b><span>${name}<small>${OX.t('ui.planned.302')}</small></span>${icon('chevron')}</button>`
      })
      .join('') || '<p>' + OX.t('ui.no.payment.methods.found') + '</p>'
}

function chartOptions() {
  return block(
    U('chart.display'),
    toggle('grid', U('grid.lines'), '', pref.grid) +
      toggle('inspect', U('crosshair'), U('tap.or.use.arrow.keys'), pref.inspect) +
      toggle('showMarker', U('entry.marker'), '', pref.showMarker),
  )
}
const wallPosition = (i) => (i > 9 ? 'center' : ((i - 1) % 3) * 50 + '% ' + Math.floor((i - 1) / 3) * 50 + '%')
const wall = (i, preview = false) =>
  i
    ? i < 10
      ? 'url(/assets/wallpaper' + (preview ? '-preview' : 's') + '.webp)'
      : 'url(/assets/material-' + i + '.svg)'
    : 'none'
function appearancePage() {
  const themes = ['classic', 'ocean', 'lavender']
  const walls = [
    'plain',
    'northern.lights',
    'city',
    'ocean',
    'velvet',
    'stadium',
    'carbon',
    'sky',
    'forest',
    'dunes',
    'stone',
    'ribbon',
    'ridge',
  ]
  return (
    `<div class="choices">${themes
      .map(
        (key, i) =>
          `<button data-theme="${i}" aria-pressed="${pref.theme === i}"><svg viewBox="0 0 100 60" aria-hidden="true">${[
            4, -6, 12, 7, -9, 12, 5, -6,
          ]
            .map((v, j) => {
              const x = 8 + j * 12,
                y = 40 - j * 3 + (j % 3) * 4,
                color = palette[i][v > 0 ? 0 : 1]
              return `<path stroke="${color}" d="M${x} ${y - 10}v20"/><rect x="${x - 3.5}" y="${y - Math.abs(v) / 2}" width="7" height="${Math.abs(v)}" fill="${color}"/>`
            })
            .join('')}</svg>${U(key)}</button>`,
      )
      .join('')}</div>
 <h3 class="sectionTitle">${U('chart.background')}</h3>
 <div class="choices">${walls.map((name, i) => `<button style="--place:${wallPosition(i)};--wall:${wall(i, true)};--scale:${i > 9 ? 'cover' : '305% 305%'}" class="wall" aria-label="${i < 10 ? U(name) : T(name)}" data-bg="${i}" aria-pressed="${pref.background === i}">${i ? '' : U(name)}${pref.background === i ? icon('check') : ''}</button>`).join('')}</div>
 <label class="row"><span>${T('opacity')}</span><input type="range" min="0" max="48" value="${pref.opacity}" data-range="opacity"></label>` +
    block(
      U('chart.theme'),
      [U('up'), U('down'), U('grid.lines'), T('priceLine')]
        .map(
          (name, i) =>
            `<label class="row"><span>${name}</span><input type="color" data-color="${i}" value="${[...pref.colors, pref.gridColor, pref.priceLine][i]}"></label>`,
        )
        .join(''),
    ) +
    chartOptions() +
    block(
      U('sounds'),
      `<label class="row sound">${icon('sound')}<span>${U('sounds')}</span><select id="sound">${['off', 'calm', 'crystal', 'short'].map((k) => `<option value="${k}" ${k === pref.sound ? 'selected' : ''}>${U(k)}</option>`).join('')}</select></label>
 <label class="row"><span>${T('volume')}</span><input type="range" data-range="volume" value="${pref.volume}"></label>` +
        toggle('mute', T('mute'), '', pref.mute) +
        `<button class="row" data-action="chime">${icon('sound')}${T('testSound')}</button>`,
    ) +
    toggle('reducedMotion', T('motion'), '', pref.reducedMotion) +
    `<button class="reset" id="reset">${U('reset.chart.settings')}</button>`
  )
}
function studyPage() {
  return Object.entries(defaults)
    .map(([key, base]) => {
      const current = pref.studies[key],
        s = current || base
      const labels =
        key === 'MACD' ? ['fast', 'slow', 'signal'] : ['period', key === 'BB' ? 'deviation' : 'signal']
      return `<details data-study="${key}"><summary><b class="${current?.enabled ? 'pos' : ''}">${key} · ${T(key)}</b>${icon('chevron')}</summary>
 <form data-study-form="${key}">${toggle('study' + key, T('on'), '', !!current?.enabled)}
 <div class="inline">${s.params.map((v, i) => `<label>${T(labels[i])}<input type="number" name="p" value="${v}" required min="1" max="${labels[i] === 'deviation' ? 10 : 150}"></label>`).join('')}
 <label>${T('color')}<input type="color" name="color" value="${s.color}"></label></div>
 <small class="neg" role="status"></small>
 <button class="primary">${T('save')}</button>
 <div class="inline"><button type="button" class="reset" data-default="${key}">${T('reset')}</button><button type="button" class="reset" data-remove-study="${key}" ${current ? '' : 'disabled'}>${T('remove')}</button></div></form></details>`
    })
    .join('')
}
function riskPage() {
  const r = pref.risk
  return (
    `<form id="riskForm"><div class="inline split"><b>${U('amount')} · ${OX.num(pref.amount)}</b>
 <select aria-label="${T('risk')}" name="unit"><option value="percent" ${r.unit === 'percent' ? 'selected' : ''}>${T('percent')} %</option><option value="units" ${r.unit === 'units' ? 'selected' : ''}>${U('units')}</option></select></div>
 ${['stop', 'take']
   .map(
     (k) => `<div class="riskGroup">${toggle('use' + k, T(k), '', r[k] > 0)}
 <input type="number" aria-label="${T(k)}" name="${k}" min=".01" step=".01" required value="${r[k] || 5}"></div>`,
   )
   .join('')}
 <div id="levels"></div><small class="neg" role="status"></small>
 <button class="primary" id="saveLimit">${U('apply')}</button><button type="button" class="reset" data-action="resetRisk">${T('reset')}</button></form>` +
    info(T('riskInfo')) +
    link('book', U('explore.levels'), OX.url('seviyeler'))
  )
}
function riskDraft() {
  const form = $('#riskForm')
  const r = { unit: form.elements.unit.value }
  for (const k of ['stop', 'take']) {
    const input = form.elements[k]
    input.disabled = input.hidden = !$('#use' + k).checked
    r[k] = input.disabled ? 0 : input.valueAsNumber
  }
  return r
}
function previewRisk() {
  const r = riskDraft(),
    [sl, tp] = riskUnits(r, pref.amount).map((v) => v || 0),
    p = { amount: pref.amount, entry: current(), side: 'up' }
  $('#levels').innerHTML =
    `<b>${T('preview')}</b><div class="meter"><i style="width:${clamp((sl / pref.amount) * 50, 0, 50)}%"></i><i style="width:${clamp((tp / pref.amount) * 50, 0, 50)}%"></i></div>` +
    ['up', 'down']
      .map((side) => {
        p.side = side
        return `<div class="inline split"><b>${U(side)}</b><small class="neg">SL ${sl ? price(levelPrice(p, -sl)) : '—'}</small><small class="pos">TP ${tp ? price(levelPrice(p, tp)) : '—'}</small></div>`
      })
      .join('') +
    `<div class="inline split"><small>${T('virtual')}</small><span>${sign(-sl)} / ${sign(tp)}</span></div>`
}
function helpPage() {
  return (
    intro('help', U('help.centre'), T('stream')) +
    block(
      U('guides'),
      link('clock', U('quick.trades'), 'guide') +
        link('stop', T('risk'), 'stop') +
        link('candle', U('reading.charts'), OX.url('mumlar')) +
        link('book', U('learning.catalogue'), OX.url('egitim')) +
        link('help', U('frequently.asked.questions'), OX.url('sss')) +
        link('info', U('risk.disclosure'), OX.url('risk')),
    ) +
    block(
      T('shortcuts'),
      `<dl>${[
        ['/', U('select.an.asset')],
        ['I', T('indicators')],
        ['D', T('drawings')],
        ['J', T('journal')],
        ['Home', T('present')],
        ['Ctrl + Z', T('undo')],
        ['Ctrl + Shift + Z', T('redo')],
        ['Delete', T('remove')],
        ['Esc', U('close.panel')],
      ]
        .map(([key, v]) => `<dt>${key}</dt><dd>${v}</dd>`)
        .join('')}</dl>`,
    )
  )
}
function panelPages() {
  return {
    start: [T('overview'), overviewPage],
    tasks: [T('missions'), missionPage],
    funded: ['Funded', fundedPage],
    endTrial: ['Funded', trialConfirmation],
    profile: [U('profile'), profilePage],
    realAccount: [oxLabel('USD hesabı','USD hesabı','USD account'),realAccountPage],
    avatar: [T('avatar'), avatarPage],
    status: [T('levels'), levelPage],
    stats: [T('stats'), () => filterControls() + '<div id="analytics">' + analytics() + '</div>'],
    trades: [T('transactions'), tradesPage],
    review: [T('journal'), reviewPage],
    help: [U('help'), helpPage],
    guide: [
      U('quick.trades'),
      () =>
        intro('clock', U('how.does.it.work'), T('rules')) +
        info(T('stream')) +
        info(T('riskInfo')) +
        link('swap', T('transactions'), 'trades'),
    ],
    assets: [U('select.an.asset'), marketPanel],
    market: [U('market'), marketPanel],
    detail: [U('market'), assetDetail],
    alert: [T('alert'), alertPage],
    interval: [U('chart.timeframe'), framePage],
    chartType: [
      U('chart.type'),
      () =>
        choice(
          'style',
          ['candle', 'area', 'line', 'bars'].map((k) => [
            k,
            k === 'candle' ? OX.t('candle') : k === 'area' ? U(k) : T(k),
            k,
          ]),
          pref.style,
        ) + link('book', U('chart.guide'), OX.url('araclar')),
    ],
    tools: [
      U('chart.tools'),
      () =>
        block(
          U('chart'),
          link('candle', U('chart.type'), 'chartType') +
            link('studies', T('indicators'), 'studies') +
            link('draw', T('drawings'), 'drawings') +
            link('clock', U('chart.timeframe'), 'interval') +
            '<button class="row" data-desk="full">'+icon('full')+'<span>'+T('full')+'</span>'+icon('right')+'</button>' +
            link('palette', U('appearance.and.sounds'), 'appearance') +
            link('bell', T('alert'), 'alert'),
        ) + chartOptions(),
    ],
    studies: [T('indicators'), studyPage],
    drawings: [T('drawings'), drawingTools],
    editShape: [T('edit'), editShapePage],
    duration: [U('duration'), durationPage],
    stop: [T('risk'), riskPage],
    appearance: [U('appearance.and.sounds'), appearancePage],
    platform: [
      U('trading.platform'),
      () =>
        chartOptions() +
        toggle('reducedMotion', T('motion'), '', pref.reducedMotion) +
        toggle('shortcuts', T('shortcuts'), '', pref.shortcuts) +
        `<button class="reset" id="reset">${U('reset.chart.settings')}</button><button class="reset neg" data-panel="resetBook">${T('resetBook')}</button>`,
    ],
    resetBook: [
      T('resetBook'),
      () => info(T('confirm')) + `<button class="reset neg" data-action="resetBook">${T('resetBook')}</button>`,
    ],
    notifications: [
      U('notifications'),
      () =>
        toggle('showToast', U('closing.alert'), '', pref.showToast) +
        toggle('alertToast', T('alerts'), '', pref.alertToast) +
        link('bell', T('alert'), 'alert') +
        block(T('history'), notificationRows()),
    ],
    personal: [
      U('personal.details'),
      () => profileCard() + oxPersonal() + link('person', T('avatar'), 'avatar') + info(oxNotice()),
    ],

    settings: [
      OX.t('ui.settings'),
      () =>
        block(
          OX.t('ui.profile'),
          link('person', OX.t('ui.personal.details'), 'personal') +
            link('award', OX.t('ui.verification'), 'verify') +
            link('lock', OX.t('ui.two.factor.authentication'), 'twoFactor') +
            link('key', OX.t('ui.password'), 'password'),
        ) +
        block(
          OX.t('ui.setup'),
          link('globe', OX.t('ui.language'), 'language', OX.selected()) +
            link('palette', OX.t('ui.appearance.and.sounds'), 'appearance') +
            link('settings', OX.t('ui.trading.platform'), 'platform') +
            link('bell', OX.t('ui.notifications'), 'notifications'),
        ) +
        info(oxNotice()),
    ],
    verify: [
      OX.t('ui.verification'),
      () =>
        intro('award', OX.t('ui.verification.is.planned'), OX.t('ui.no.document.upload.or.identity')) +
        info(OX.t('ui.this.sample.profile.does.not')),
    ],
    twoFactor: [
      OX.t('ui.two.factor.authentication'),
      () =>
        intro('lock', OX.t('ui.setup.preview'), OX.t('ui.this.panel.cannot.enable.account')) +
        block(
          OX.t('ui.planned.options'),
          toggle('app2', OX.t('ui.authenticator.app'), OX.t('ui.not.connected'), false, true) +
            toggle('sms2', OX.t('ui.text.message'), OX.t('ui.sending.disabled'), false, true),
        ),
    ],
    password: [
      OX.t('ui.password'),
      () => intro('key', OX.t('ui.password.management'), OX.t('ui.this.preview.has.no.real')),
    ],
    language: [OX.t('ui.language'), () => OX.languages()],
    deposit: [OX.t('ui.payments'), () => payments('deposit')],
    withdraw: [OX.t('ui.payments'), () => payments('withdraw')],
    transfer: [OX.t('ui.payments'), () => payments('transfer')],
    history: [OX.t('ui.payments'), () => payments('history')],
  }
}

const panelControls = 'button,a[href],input,select,textarea,summary,[tabindex]'
function focusKey(node) {
  if(!node || !body.contains(node))return null
  const list=Array.from(body.querySelectorAll(panelControls))
  return {id:node.id, index:list.indexOf(node), data:JSON.stringify(node.dataset), tag:node.tagName}
}
function focusBack(target) {
  if(!target)return false
  const list=Array.from(body.querySelectorAll(panelControls))
  const matches=node=>node && node.tagName===target.tag && JSON.stringify(node.dataset)===target.data
  const node=target.id?document.getElementById(target.id):
    matches(list[target.index])?list[target.index]:list.find(matches)
  if(!node||node.disabled||!node.getClientRects().length)return false
  node.focus({preventScroll:true})
  return document.activeElement===node
}
function openPanel(key, push = true, opener = document.activeElement) {
  const from=dialog.open?panel:''
  if(panel==='avatar' && (!dialog.open || key!=='avatar'))restoreAvatar()
  accountMenu(false)
  releasePhoto()
  if (!dialog.open) {
    stack = []
    paymentCategory = 0
    if (key !== 'detail' && key !== 'alert') detailId = ''
  } else if (push && key !== panel) stack.push({
    key: panel, scroll: dialog.scrollTop, focus:focusKey(opener),
    results: panel === 'assets' ? $('#matches').scrollTop : 0
  })
  if (['assets', 'market'].includes(key) && push) {
    searchText = ''
    filter = key === 'assets' ? asset().category : 'all'
    sort = 'default'
  }
  if (key === 'notifications') {
    save('unread', false)
    $('#bell').classList.remove('unread')
  }
  panel = key
  const [title, render] = panelPages()[key]
  all('nav button').forEach((b) => b.classList.toggle('here', b.dataset.panel === key))
  dialog.dataset.page = key
  if (key === 'assets') positionPicker(push ? opener : null)
  if (key === 'assets' || from === 'assets') setPickerExpanded(key === 'assets')
  $('#drawerTitle').textContent = walletMode==='real' && ['trades','stats','journal','funded'].includes(key) ? 'Demo · '+title : title
  $('#back').hidden = !stack.length
  body.innerHTML = render()
  if (from && key!==from && !reduced()) {
    const origin=push?'right top':'left top'
    body.animate([{opacity:.35,transformOrigin:origin,transform:'scale(.975)'},{opacity:1,transformOrigin:origin,transform:'none'}],
      {duration:175,easing:'cubic-bezier(.2,.75,.25,1)'})
  }
  renderAvatar()
  if (!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus({ preventScroll: true })
  if (key === 'trades') renderTrades()
  if (key === 'editShape' && selectedShape.kind === 'text') {
    const input = body.querySelector('[name=annotation]')
    input?.focus()
    input?.select()
  }
  if (key === 'deposit') {
    searchMethods()
    $('#find').oninput = searchMethods
  }
  if (key === 'avatar') setupCrop()
  if (key === 'duration') setupDuration()
  if (key === 'stop') {
    $('#riskForm').oninput = previewRisk
    previewRisk()
  }
  if (key === 'detail') setupMini()
  if (['market', 'assets'].includes(key)) setupMarket()
}
function redrawPanel() {
  if (!dialog.open) return
  const scroll = dialog.scrollTop, focus=focusKey(document.activeElement)
  const openItems=Array.from(body.querySelectorAll('details'), el=>el.open)
  openPanel(panel, false)
  body.querySelectorAll('details').forEach((el,i)=>el.open=!!openItems[i])
  dialog.scrollTop = scroll
  focusBack(focus)
}
function previous() {
  const prev = stack.pop()
  if (!prev) return dialog.close()
  const from = panel
  openPanel(prev.key, false)
  dialog.scrollTop = prev.scroll
  if (prev.key === 'assets') $('#matches').scrollTop = prev.results
  if (!focusBack(prev.focus)) body.querySelector('[data-panel="' + from + '"]')?.focus({ preventScroll: true })
}
$('#close').onclick = () => dialog.close()
$('#back').onclick = previous
dialog.oncancel = e => {
  if(stack.length) {e.preventDefault();previous()}
}
dialog.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !e.isComposing && stack.length) {
    e.preventDefault()
    if(!e.repeat) previous()
    return
  }
  if(e.key!=='Tab')return
  const stops=Array.from(dialog.querySelectorAll(panelControls)).filter(el=>
    !el.disabled && el.tabIndex>=0 && el.getClientRects().length && !el.closest('[hidden]'))
  if(!stops.length)return
  const first=stops[0], last=stops.at(-1)
  if((e.shiftKey && document.activeElement===first)||(!e.shiftKey && document.activeElement===last)){
    e.preventDefault()
    ;(e.shiftKey?last:first).focus()
  }
})
dialog.onclose = () => {
  if (!dialog.open) {
    setPickerExpanded(false)
    if(panel==='avatar')restoreAvatar()
    panel = ''
    stack = []
    releasePhoto()
    all('nav button').forEach((b) => b.classList.remove('here'))
  }
}
dialog.onclick = (e) => {
  const box = dialog.getBoundingClientRect()
  if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom))
    dialog.close()
}
body.oninput = (e) => {
  const { range, color } = e.target.dataset,
    v = e.target.value
  if (range) pref[range] = Number(v)
  else if (color != null) {
    if (+color < 2) pref.colors[color] = v
    else pref[+color === 2 ? 'gridColor' : 'priceLine'] = v
  } else return
  appearance()
  persist()
}
body.onchange = (e) => {
  const el = e.target
  if (el.id === 'sound') {
    pref.sound = el.value
    chime()
  } else if (el.type === 'checkbox' && Object.hasOwn(pref, el.id)) pref[el.id] = el.checked
  else return
  appearance()
  persist()
}
body.onsubmit = (e) => {
  e.preventDefault()
  const form = e.target,
    data = new FormData(form),
    v = Object.fromEntries(data),
    key = form.dataset.studyForm
  if(form.id==='oxPersonal')return oxSave(form,v)
  if (key) {
    const params = data.getAll('p').map(Number)
    if (!validStudy(key, params)) {
      form.querySelector('[role=status]').textContent = T('paramError')
      return
    }
    pref.studies[key] = { params, enabled: form.querySelector('input[type=checkbox]').checked, color: v.color }
    if (pref.studies[key].enabled) milestones('study')
    persist()
    appearance()
    redrawPanel()
  } else if (form.id === 'shapeForm') {
    snapshot()
    selectedShape.color = v.color
    if (v.annotation) selectedShape.text = v.annotation
    for (const k of ['a', 'b']) if (v[k]) selectedShape[k].v = Number(v[k])
    storeDrawings()
    dialog.close()
  } else if (form.id === 'riskForm') {
    const r = riskDraft()
    if (
      [r.stop, r.take].some(
        (n) =>
          n > (r.unit === 'percent' ? 100 : pref.amount) ||
          (n > 0 && r.unit === 'percent' && n * pref.amount < 0.5),
      )
    ) {
      form.querySelector('[role=status]').textContent = T('badRisk')
      return
    }
    pref.risk = r
    scenario()
    dialog.close()
  } else if (form.id === 'journalForm') {
    const id = reviewedId
    transact(() => {
      const p = book.closed.find((p) => p.id === id)
      if (!p) return false
      p.note = v.note.trim()
      p.tags = v.tags.trim()
      if (p.note) milestones('note')
      historyTab = 'closed'
      renderBook()
      previous()
      return true
    })
  } else if (form.id === 'alertForm') {
    const asset = detailId || pref.symbol,
      target = Number(v.target)
    if (!Number.isFinite(target) || target <= 0 || target === current(asset)) {
      form.elements.target.setCustomValidity(T('invalidTarget'))
      form.elements.target.reportValidity()
      form.elements.target.oninput = () => form.elements.target.setCustomValidity('')
      return
    }
    alerts = alerts.filter((a) => a.id !== alertId)
    alerts.push({ id: crypto.randomUUID(), asset, target, above: target > current(asset) })
    save('alerts', alerts)
    alertId = ''
    redrawPanel()
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button')
  if (!b || b.disabled || (b.type === 'submit' && b.form)) return
  const d = b.dataset
  if (d.panel) {
    if (d.panel === 'alert') {
      alertId = ''
      if (panel !== 'detail') detailId = pref.symbol
    }
    if (d.panel === 'trades')
      historyTab =
        panel === 'profile' ||
        panel === 'start' ||
        panel === 'status' || panel === 'funded' || panel === 'tasks' ||
        (!book.open.length && book.closed.length)
          ? 'closed'
          : 'open'
    openPanel(d.panel,true,b)
    if(d.resume) {
      const stage=body.querySelector('.mission[aria-current]')
      if(stage) {
        const next=stage.querySelector('[data-quiz]:enabled,.taskLink:not(.earned)')
        next?.focus({preventScroll:true})
        stage.scrollIntoView({block:'nearest'})
      }
    }
    return
  }
  if(d.action==='requestReal')return requestReal(b)
  if (d.pay) return openPanel(d.pay, false)
  if (d.category != null) {
    paymentCategory = Number(d.category)
    all('[data-category]').forEach((el) => el.setAttribute('aria-pressed', el === b))
    searchMethods()
  }
  if (d.method != null) {
    const expanded = b.getAttribute('aria-expanded') !== 'true'
    all('[data-method]').forEach((el) => el.setAttribute('aria-expanded', expanded && el === b))
    const note = $('#methodNote')
    b.after(note)
    note.innerHTML=expanded?(d.method==='1'?info(oxLabel('Tezliklə aktiv olacaq','Yakında aktif olacak','Coming soon')):info(oxLabel('Binance Pay hələ qoşulmayıb. Vəsait göndərməyin.','Binance Pay henüz bağlı değil. Para göndermeyin.','Binance Pay is not connected. Do not send funds.'))+link('wallet',oxLabel('USD hesabı','USD hesabı','USD account'),'realAccount')):''
    if(expanded)note.scrollIntoView({block:'nearest'})
  }
  if (d.choice) {
    if (d.choice === 'seconds') pref.deadline = 0
    pref[d.choice] = d.choice === 'style' ? d.value : Number(d.value)
    if (d.choice === 'frame') followPrice()
    scenario()
    appearance()
    previous()
  }
  if (d.bg != null || d.theme != null || b.id === 'reset') {
    if (b.id === 'reset') {
      Object.assign(pref, appearanceDefaults(), { style: 'candle', size: 8, frame: 5 })
      followPrice()
    } else if (d.bg != null) pref.background = Number(d.bg)
    else {
      pref.theme = Number(d.theme)
      pref.colors = [...palette[pref.theme]]
      pref.gridColor = ['#2a2b2b', '#213444', '#333043'][pref.theme]
    }
    appearance()
    persist()
    redrawPanel()
    body
      .querySelector(
        d.bg != null
          ? '[data-bg="' + pref.background + '"]'
          : d.theme != null
            ? '[data-theme="' + pref.theme + '"]'
            : '#reset',
      )
      ?.focus({ preventScroll: true })
  }
  if (d.action === 'chime') chime()
  if (d.action === 'resetRisk') {
    pref.risk = { unit: 'percent', stop: 0, take: 0 }
    scenario()
    redrawPanel()
  }
  if (d.action === 'resetBook')
    transact(() => {
      book = fresh()
      alerts = []
      latestClosed = opening = null
      save('progress', {})
      save('alerts', [])
      save('notifications', [])
      save('unread', false)
      Object.keys(filters).forEach((k) => (filters[k] = ''))
      dialog.close()
      followPrice()
      renderBook()
      appearance()
      return true
    })
  if (d.default || d.removeStudy) {
    if (d.default) pref.studies[d.default] = structuredClone(defaults[d.default])
    else delete pref.studies[d.removeStudy]
    persist()
    redrawPanel()
    queueChart()
  }
  deskAction(d,b)
  marketAction(d, b)
  drawingAction(d)
  journalAction(d)
  profileAction(d, b)
})
loadDrawings()
renderTabs()
scenario()
appearance()
renderBook()
updateQuotes()
if (storageFailed) notify(T('storage'))

