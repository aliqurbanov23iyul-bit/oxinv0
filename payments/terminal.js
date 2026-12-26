'use strict'
function payHeading(w) {
  $('#drawerTitle').innerHTML=`<img src="/assets/mark.svg" alt="OXINVO">${w.title}<span data-environment="manual">${w.mode}</span>`
}
function payNav(w,page) {
  return `<div class="op-bar"><div class="op-nav">${[['deposit',w.fundLabel],['withdraw',w.withdraw],['history',w.history]].map(([key,label])=>
    `<button type="button" data-pay="${key}" aria-pressed="${page===key}">${icon(key)}${label}</button>`).join('')}</div></div>`
}
function paySymbol(status) {
  const ok=status==='approved'||status==='paid', waiting=['pending','under_review','created','review'].includes(status)
  return `<div aria-hidden="true" class="ox-seal ${ok?'ox-ok':waiting?'ox-pulse':'ox-ended'}">
    ${ok?'<svg viewBox="0 0 64 64"><path d="M16 33l11 11 22-24" pathLength="1"/></svg>':waiting?'<i></i><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="16"/><path d="M24 14v10l7 4"/></svg>':icon(status==='expired'?'clock':'close')}
  </div>`
}
function payStatus(w,s) {
  return `<span class="op-status op-${s}">${['approved','paid'].includes(s)?paySymbol(s):'<i></i>'}${w[s]}</span>`
}
let clearReturnWatch=()=>{}
const checkout = (() => {
  const { api, post, money, cents, logo, artwork, networkName } = OXPay
  const keys = ['all', 'crypto', 'card']
  const norm = (s) =>
    s.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase().replaceAll('ı', 'i').replace(/[-\s]/g, '')
  const final = (s) => ['approved', 'rejected', 'expired', 'cancelled'].includes(s)
  let root,
    lang,
    w,
    state,
    timer,clock,
    generation = 0
  const tab = (key, label, pressed) => `<button type="button" data-tab="${key}" aria-pressed="${pressed}">${label}</button>`
  function stop() {
    clearReturnWatch()
    clearInterval(timer)
    clearInterval(clock)
    root = null
    generation++
  }
  function mount(key) {
    stop()
    root = $('#ox-pay')
    lang = document.documentElement.lang
    w = OXPay.words(oxLabel)
    state = {
      view: key === 'history' ? 'history' : 'catalog',
      page: 0,
      currency: 'AZN',
      tab: 'all',
      q: '',
      sort: 'standard',
      data: null,
      busy: false,
    }
    root.addEventListener('click', click)
    root.addEventListener('change', change)
    root.addEventListener('input', input)
    payHeading(w)
    launch()
    timer = setInterval(refresh, 3500)
  }
  async function launch() {
    const seq = ++generation
    root.innerHTML = `<div class="op-load" role="status"><i></i>${w.loading}</div>`
    try {
      const data = await api('catalog')
      if (seq !== generation) return
      state.data = data
      if(data.signed)refreshWallet()
      if (state.currency === 'USD') state.tab = 'crypto'
      if (state.view === 'history') return historyPage(0)
      list()
    } catch (e) {
      if (seq === generation) failure(e)
    }
  }
  function failure(e) {
    if (!root) return
    const msg = w[e.code] || w.service
    const html =
      e.status === 401
        ? `<a class="op-main" href="${OX.url('index')}?account=login">${w.signIn}</a>`
        : `<button class="op-link" data-op="reload">${w.retry}</button>`
    const el = root.querySelector('.op-error')
    if (el) el.innerHTML = msg + ' ' + html
    else root.innerHTML = `<div class="op-empty" role="alert">${msg}${html}</div>`
  }
  const nav=(history=false)=>payNav(w,history?'history':'deposit')
  const error = () => '<div class="op-error" role="alert"></div>'
  function surface(html, focus) {
    clearInterval(clock)
    root.innerHTML = html
    dialog.scrollTop = 0
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true })
  }
  document.addEventListener('oxinvo:demo-balance',()=>{
    const amount=root?.querySelector('[data-demo-available]')
    if(amount)amount.textContent=demoBalanceLabel()
  })
  document.addEventListener('oxinvo:balances',()=>{
    const amount=root?.querySelector('[data-payment-available]')
    if(amount && state?.data?.signed)amount.textContent=selectedBalance()
  })
  function selectedBalance(){
    return state.currency === 'USD' ? usdLabel() : aznAmount
  }
  function list() {
    generation++
    state.view = 'catalog'
    state.record = null
    const { data, q, sort } = state

    const summary = `${nav()}
      <div class="op-funds">
      <div><span>${oxLabel('İstifadə edilə bilən demo balansı','Kullanılabilir demo bakiyesi','Available demo balance')}
        <small style="display:block;margin-top:3px">${oxLabel('Virtual vəsait çıxarıla bilməz','Sanal para çekilemez','Virtual funds cannot be withdrawn')}</small></span>
        <strong data-demo-available>${esc(demoBalanceLabel())}</strong></div>
      <div>${data.signed?`<div>${oxLabel('Real balans','Gerçek bakiye','Real balance')} · <b data-payment-available>${esc(selectedBalance())}</b></div>`:''}
      <span>${w.fixedRate}</span></div></div>`
    surface(`${summary}
   <div class="op-grid"><div class="op-rail"><div class="op-tabs" aria-label="${w.pick}">${keys.concat('saved')
     .map((k) => tab(k, (k === 'saved' ? icon('star') : '') + w[k], state.tab === k))
     .join('')}</div>
    </div>
   <div class="op-results"><div class="ox-pick"><h3>${w.pick}</h3><button data-op="filters" aria-label="${w.search}" aria-expanded="false">${icon('search')}</button></div>
   <div class="op-filters"><label>${icon('search')}<input type="search" value="${esc(q)}" autocomplete="off" id="op-search" placeholder="${w.search}" aria-label="${w.search}"></label>
    <select id="op-sort" aria-label="${w.sort}">${['standard', 'low', 'A–Z'].map((k) => `<option value="${k}" ${sort === k ? 'selected' : ''}>${w[k] || k}</option>`).join('')}</select></div>
    ${error()}<div class="op-matches" aria-live="polite"></div>
   </div></div>`)
    results()
  }
  function results() {
    const {
      q,
      tab,
      sort,
      data: { favorites, methods },
    } = state
    const simple=methods.length+(state.data.usdt?.length||0)<=5&&!q&&tab==='all'&&sort==='standard'
    root.querySelector('.op-grid').classList.toggle('ox-simple',simple)
    let rows = methods.filter((m) => {
      if(state.currency !== 'AZN' || m.kind !== 'card' || m.asset !== 'AZN') return false
      const included =
        tab === 'saved'
          ? favorites.includes(m.id)
          : tab === 'all' || (tab === 'recommended' ? m.recommended : tab === m.kind)
      return (
        included &&
        norm([m.title[lang], m.asset, m.network, networkName[m.network] || '', w[m.kind]].join(' ')).includes(
          norm(q),
        )
      )
    })
    if (sort === 'low') rows.sort((a, b) => a.minimum - b.minimum)
    if (sort === 'A–Z') rows.sort((a, b) => a.title[lang].localeCompare(b.title[lang], lang))
    root
      .querySelectorAll('.op-tabs button')
      .forEach((b) => b.setAttribute('aria-pressed', b.dataset.tab === tab))
    const target = root.querySelector('.op-matches')
    const wallets = ['all','crypto'].includes(tab) ? (state.data.wallets || []).filter(m=>
      m.asset==='USDT' && state.data.usdt?.includes(m.network) &&
      norm([m.asset,m.network,networkName[m.network]||'',w.crypto].join(' ')).includes(norm(q))) : []
    if (!wallets.length && tab==='crypto' && !q) {
      target.innerHTML = `<div class="op-empty" role="status">${state.currency} · ${oxLabel('Kripto qəbulu hələ qoşulmayıb','Kripto yatırma henüz etkin değil','Crypto deposits are not enabled yet')}</div>`
      return
    }
    target.innerHTML = rows.length || wallets.length
      ? rows
          .map((m) => {
            const saved = favorites.includes(m.id)
            return `<div class="op-entry"><button data-select="${m.id}" ${state.data.configured ? "" : "disabled"}>${logo(m)}<span class="op-meta"><strong>${esc(m.title[lang])}</strong>
    <small>${m.kind === 'crypto' ? esc(m.asset) + ` <b>${esc(m.network)}</b>` : esc(m.kind === 'card' ? w.cardFee : w.wallet)}</small>
    <span>${w.min} · ${money(m.minimum)}</span>
    ${state.data.configured ? '' : `<small>${oxLabel('Qəbul rekvizitləri hələ təyin edilməyib','Alıcı bilgileri henüz tanımlanmadı','Recipient details are not set yet')}</small>`}</span></button>
    <button class="op-star" aria-label="${esc((saved ? w.unstar : w.star) + ' · ' + m.title[lang] + ' ' + m.network)}" aria-pressed="${saved}" data-star="${m.id}">${icon('star')}</button></div>`
          })
          .join('') + wallets.map(m=>`<div class="op-entry"><button data-usdt="${esc(m.network)}">${logo(m)}<span class="op-meta"><strong>USDT <b class="ox-net-chip">${esc(m.network)}</b></strong><small>${esc(networkName[m.network])}</small><span>${w.min} · ${OXPay.tokenMin(state.data.usdtMinimum)} USDT</span></span>${icon('right')}</button></div>`).join('')
      : `<div class="op-empty">${tab==='card'&&!methods.length?w.offline:''}${tab === 'card'&&!methods.length?'':tab === 'saved' && !favorites.length ? w.noStars : w.empty}<button class="op-link" data-op="all">${state.currency==="USD"?w.crypto:w.all}</button></div>`
    target.scrollTop = 0
  }
  function top(title) {
    return `<div class="op-top"><button class="op-link" data-op="back">${icon('left')}${state.origin === 'history' ? w.history : w.back}</button></div>` + (title ? `<h3 class="op-heading" tabindex="-1">${title}</h3>` : "")
  }
  function select(id, keep = false) {
    const { methods, signed } = state.data
    const m = methods.find((x) => x.id === id)
    if (!m || !state.data.configured || state.currency!=='AZN' || m.kind!=='card' || m.asset!=='AZN') return
    generation++
    state.view = 'amount'
    state.origin = 'catalog'
    state.method = m
    state.key = crypto.randomUUID()
    const value =
      Math.max(m.minimum, keep ? cents(root.querySelector('#op-amount')?.value || '') : 2500) / 100
    surface(
      top(w.details) +
        `<div class="op-proof"><section>${artwork(m, w, lang)}<p>${esc(m.description[lang])}</p></section>
  <section>
   <label class="op-money">${w.amount}<span><input id="op-amount" inputmode="decimal" maxlength="10" autocomplete="off" value="${value}"><b>AZN</b></span></label>
   <small id="op-min">${w.min} · ${money(m.minimum)}</small>
   <div class="op-presets">${[...new Set([m.minimum, 1000, 2500, 5000, 10000].filter((n) => n >= m.minimum))]
     .slice(0, 4)
     .map((n) => `<button aria-pressed="${value === n / 100}" data-sum="${n}">${n / 100} ₼</button>`)
     .join('')}</div>
   <p class="op-balance-note">${w.balanceNote}</p>
   ${error()}${signed ? `<button class="op-main" data-op="create">${w.next}${icon('right')}</button>` : signIn()}</section></div>`,
      keep ? '#op-network' : '.op-heading',
    )
  }
  function selectToken(network){
    if(!state.data.usdt?.includes(network))return
    generation++
    state.view='amount'
    state.origin='catalog'
    const minimum=Math.ceil(state.data.usdtMinimum*10/17)
    const units=Math.max(3000,minimum)
    state.method={id:network,asset:'USDT',minimum}
    state.key=crypto.randomUUID()
    surface(top('USDT · '+esc(network))+`<div class="op-proof"><section>
      <div class="op-art"><img width="50" src="/assets/pay-usdt.svg" alt=""><strong>USDT · ${esc(network)}</strong><span>${w.fixedRate}</span></div><p>${w.selfOnly}</p>
      </section><section><label class="op-money">${w.amount}<span><input id="op-amount" inputmode="decimal" maxlength="10" autocomplete="off" value="${units/100}"><b>USDT</b></span></label>
      <small id="op-min">${w.min} · ${OXPay.tokenMin(state.data.usdtMinimum)} USDT</small><strong id="ox-equivalent">${money(Math.floor((units*17+5)/10))}</strong><p>${w.balanceNote}</p>
      ${error()}${state.data.signed?`<button class="op-main" data-op="create">${w.next}${icon('right')}</button>`:signIn()}</section></div>`,'.op-heading')
  }
  function signIn() {
    return `<div class="op-login">${w.login}<a class="op-main" href="${OX.url('index')}?account=login">${w.signIn}</a></div>`
  }
  function input(e) {
    if (e.target.id === 'ox-txid') {
      const hash=e.target.value.trim().replace(/^0x/i,'')
      const valid=/^[a-f0-9]{64}$/i.test(hash)&&!/^0+$/.test(hash)
      const invalid=!!e.target.value&&!valid
      e.target.setAttribute('aria-invalid',String(invalid))
      root.querySelector('#ox-tx-help').textContent=invalid?w.badTx:''
      root.querySelector('[data-op=pending]').disabled=!valid
      return
    }
    if (e.target.id === 'op-search') {
      state.q = e.target.value
      results()
    }
    if (e.target.id === 'op-amount') {
      const n = cents(e.target.value)
      const converted=state.method.asset==='USDT'?Math.floor((n*17+5)/10):n
      const output=root.querySelector('#ox-equivalent')
      if(output)output.textContent=money(converted)
      const bad = n < state.method.minimum || converted > 100000000
      root.querySelector('#op-min').classList.toggle('op-bad', bad)
      e.target.setAttribute('aria-invalid', bad)
      root
        .querySelectorAll('[data-sum]')
        .forEach((x) => x.setAttribute('aria-pressed', Number(x.dataset.sum) === n))
      const btn = root.querySelector('[data-op=create]')
      if (btn) btn.disabled = bad
      state.key = crypto.randomUUID()
    }
  }
  function change(e) {
    const { id, value } = e.target
    if (id === 'op-sort') {
      state.sort = value
      results()
    }
    if (id === 'op-asset')
      select(state.data.methods.find((m) => m.kind === 'crypto' && m.asset === value).id, true)
    if (id === 'op-network') select(value, true)
  }
  const date = (iso) =>
    new Date(iso).toLocaleString(OX.format, {
      day: 'numeric',
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  function historyRow(r){
    const outbound=r.kind==='return'
    const label=outbound?w.withdraw:w.fundLabel
    const asset=r.method?.asset==='USDT'?'USDT · '+esc(r.method.network):w.card
    return `<button class="ox-row" ${outbound?'aria-expanded="false" data-payout="'+r.id+'"':'data-record="'+r.id+'"'}>
      <span class="ox-type ${outbound?'out':''}">${icon(outbound?'withdraw':'deposit')}</span>
      <span class="ox-event"><strong>${label}</strong><small>${asset}</small></span>
      <span class="ox-date">${date(r.created)}<small>#${r.id.slice(0,8)}</small></span>
      ${payStatus(w,r.status)}
      <strong class="ox-amount">${money(r.cents)}</strong>${icon('right')}
    </button>`
  }
  async function historyPage(page,quiet=false) {
    const seq=quiet?generation:++generation
    state.page=page
    state.view='history'
    state.record=null
    const kind=state.kind||'all'
    if(!quiet)surface(`${nav(true)}<div class="op-load" role="status"><i></i>${w.loading}</div>`)
    try{
      const data=state.data.signed ? await api('statement',{page,kind}) : null
      if(seq!==generation)return
      const signature=JSON.stringify(data)
      if(quiet && (signature===state.signature||state.busy))return
      state.signature=signature
      const scroll=dialog.scrollTop
      const activeId=document.activeElement?.dataset.record
      const filters=[['all',w.allActivity],['deposit',w.fundLabel],['return',w.withdraw]]
      surface(`${nav(true)}<div class="op-history">
        <div class="ox-history-head"><h3>${w.history}</h3><button class="op-link" data-page="${page}">↻ &nbsp;${w.refreshList}</button></div>
        ${data?`<div class="ox-filters">${filters.map(([k,l])=>`<button data-kind="${k}" aria-pressed="${kind===k}">${l}</button>`).join('')}</div>
        <div class="ox-ledger">${data.items.map(historyRow).join('')||`<div class="op-empty">${icon('history')}${w.noHistory}</div>`}</div>
        ${page||data.more?`<div class="op-pages"><button class="op-link" data-page="${page-1}" ${!page?'disabled':''}>${w.prev}</button><span>${page+1}</span><button class="op-link" data-page="${page+1}" ${!data.more?'disabled':''}>${w.more}</button></div>`:''}`:signIn()}
        ${error()}</div>`)
      if(quiet){dialog.scrollTop=scroll;if(activeId)root.querySelector('[data-record="'+activeId+'"]')?.focus({preventScroll:true})}
    }catch(e){if(seq===generation&&!quiet)failure(e)}
  }
  function tick(){
    const el=root?.querySelector('[data-countdown]')
    if(!el||!state.record)return
    const seconds=Math.max(0,Math.ceil((Date.parse(state.record.expires)-Date.now())/1000))
    el.textContent=[Math.floor(seconds/60),seconds%60].map(v=>String(v).padStart(2,'0')).join(':')
    el.classList.toggle('urgent',seconds<60)
    if(!seconds){clearInterval(clock);refresh()}
  }
  function display(r) {
    generation++
    state.view = 'record'
    state.record = r
    const done = final(r.status),
      good = r.status === 'approved'
    if(good && r.credited)refreshWallet()
    const title = r.status==='created'?(!r.identifier?w.disabled:r.method.asset==='USDT'?w.fundLabel+' · USDT':w.confirmTitle):
      good?w.complete:r.status==='pending'?w.waiting:r.status==='under_review'?w.checking:w[r.status]
    const content =
      r.status === 'created'
        ? r.identifier ? OXPay.confirmation(r.method, w, lang, r) :
          `<div class="op-empty" role="alert">${oxLabel('Əvvəlki rekvizitlərdən istifadə etməyin. Artıq ödəmisinizsə, sorğu ID-si ilə dəstəyə müraciət edin.','Önceki alıcı bilgilerini kullanmayın. Ödeme yaptıysanız talep kimliğiyle destek alın.','Do not use the previous details. If you already paid, contact support with the request ID.')}<button class="op-link" data-tab="history">${w.history}</button></div>`
        : `<div class="ox-receipt">
         <section class="op-result op-${r.status}" role="status">${paySymbol(r.status)}
           <h3 tabindex="-1" class="op-heading">${title}</h3>
           <strong>${money(r.cents)}</strong>
           <small>${esc(r.method.title[lang])} ${esc(r.method.network)}</small>
           <p>${good?(r.credited?w.credited:w.receipt):done?w.closed:w.wait}</p>
         </section>
         <section class="ox-timeline"><strong>${w.timeline}</strong>
           <ol class="op-steps">${r.events.map(ev=>`<li class="step-${ev.status}"><span>${w[ev.status]||w['origin.verified']}</span><small>${date(ev.at)}</small></li>`).join('')}</ol>
           ${done?`<button class="op-main" data-op="again">${w.again}</button>`:`<button class="op-main" data-tab="history">${w.history}</button>`}
         </section></div>`
    const created=r.status==='created'
    surface(top(created?title:'')+content+
        `<div class="op-foot"><span>${w.code} · <code>${r.id}</code></span>${created&&r.identifier?`<span>${w.timeLeft} <b data-countdown></b></span>`:''}</div>${error()}`,'.op-heading')
    if(created && r.identifier){clock=setInterval(tick,1000);tick()}
    root.querySelector('.op-heading').setAttribute('role', 'status')
  }
  async function refresh() {
    if (!root || state.busy || document.hidden || !dialog.open || state.refreshing) return
    const seq = generation,
      old = state
    old.refreshing = true
    try {
      if(state.view==='history'&&state.data?.signed&&root.querySelector('.op-history')){
        await historyPage(state.page,true)
      } else if (state.view === 'record' && !final(state.record.status)) {
        const r = await api('request', { id: state.record.id })
        if (seq === generation && !state.busy && (r.status !== state.record.status || (r.identifier??null)!==(state.record.identifier??null))) display(r)
      } else if (state.view === 'catalog' && state.data) {
        const data = await api('catalog')
        if (
          seq === generation &&
          !state.busy &&
          (data.configured !== state.data.configured ||
            data.revision !== state.data.revision ||
            data.signed !== state.data.signed ||
            JSON.stringify(data.favorites) !== JSON.stringify(state.data.favorites))
        ) {
          state.data = data
          if ((!data.methods.length && !data.wallets?.length) || !root.querySelector('.op-matches')) {
            state.tab = state.currency==='USD' ? 'crypto' : 'all'
            list()
          } else results()
        }
      }
    } catch (e) {
      if(seq===generation && !state.busy){
        if(state.record?.status==='created' && state.record.identifier)display({...state.record,identifier:null,recipient:null})
        failure(e)
      }
    } finally {
      old.refreshing = false
    }
  }
  function back() {
    if (!root || !['amount', 'record'].includes(state.view)) return false
    if (!state.busy) state.origin === 'history' ? historyPage(state.page) : list()
    return true
  }
  async function click(e) {
    const btn = e.target.closest('button')
    if (!btn || btn.disabled || btn.hasAttribute('data-pay') || btn.hasAttribute('data-panel')) return
    e.stopPropagation()
    if (state.busy) return
    const d = btn.dataset,
      action = d.op
    if(d.payout){
      const opened=btn.getAttribute('aria-expanded')==='true'
      btn.setAttribute('aria-expanded',String(!opened))
      if(opened)btn.nextElementSibling?.remove()
      else btn.insertAdjacentHTML('afterend',`<div class="ox-more"><span>${w.code} · <code>${d.payout}</code></span><button class="op-link" data-pay="withdraw">${w.returnList} →</button></div>`)
      return
    }
    if(action==='filters'){
      const opened=root.querySelector('.op-grid').classList.toggle('ox-show-tools')
      btn.setAttribute('aria-expanded',String(opened))
      if(opened)root.querySelector('#op-search').focus()
      return
    }
    if(action==='qr'){
      const opened=btn.closest('.ox-address').classList.toggle('ox-expanded')
      btn.setAttribute('aria-expanded',String(opened))
      if(opened)root.querySelector('#ox-address-qr').scrollIntoView({block:'nearest'})
      return
    }
    if(d.usdt) return selectToken(d.usdt)
    if(d.kind){state.kind=d.kind;return historyPage(0)}
    if(d.tab==='history')return historyPage(0)
    if (d.tab === 'catalog' || action === 'again' || action === 'reload') {
      state.view = 'catalog'
      return launch()
    }
    if (d.page) return historyPage(Number(d.page))
    if (action === 'back') return back()
    if (d.tab || action === 'all') {
      state.tab = state.currency==='USD' ? 'crypto' : d.tab || 'all'
      state.q = ''
      root.querySelector('#op-search').value = ''
      results()
      root
        .querySelector('.op-tabs [aria-pressed=true]')
        .scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: reduced() ? 'instant' : 'smooth' })
      return
    }
    if (d.select) return select(d.select)
    if (d.sum) {
      const el = root.querySelector('#op-amount')
      el.value = d.sum / 100
      return input({ target: el })
    }
    if (action === 'copy') {
      try {
        const token=generation
        async function verified(){
          const latest=await api('request',{id:state.record.id})
          if(token!==generation || state.busy)throw Error('closed')
          if(latest.status!=='created'||!latest.identifier||latest.identifier!==state.record.identifier){
            display(latest)
            throw Error('changed')
          }
          return latest.identifier
        }
        // Start the clipboard write during the tap, and only supply data after verification.
        if(window.ClipboardItem&&navigator.clipboard?.write){
          const content=verified().then(v=>new Blob([v],{type:'text/plain'}))
          content.catch(()=>{})
          await navigator.clipboard.write([new ClipboardItem({'text/plain':content})])
        }else await navigator.clipboard.writeText(await verified())
        if(token!==generation)return
        const label=btn.querySelector('span')||btn
        label.textContent=w.copied
        btn.classList.add('ox-copied')
        setTimeout(()=>{label.textContent=btn.dataset.label||w.copy;btn.classList.remove('ox-copied')},1800)
      } catch {
        if(btn.isConnected && root?.querySelector('.op-error'))root.querySelector('.op-error').textContent=w.copyFail
      }
      return
    }
    const seq = generation,
      old = state
    state.busy = true
    try {
      if (d.star) {
        if (!state.data.signed) {
          failure({ code: 'login', status: 401 })
          return
        }
        const fav = state.data.favorites,
          on = !fav.includes(d.star)
        await post('favorite', { method: d.star, on })
        if (seq !== generation) return
        state.data.favorites = on ? [...fav, d.star] : fav.filter((x) => x !== d.star)
        const y = root.querySelector('.op-matches').scrollTop
        results()
        root.querySelector('.op-matches').scrollTop = y
        root.querySelector(`[data-star="${d.star}"]`)?.focus({ preventScroll: true })
      } else if (d.record) {
        const record = await api('request', { id: d.record })
        if (seq === generation) {
          state.origin = 'history'
          display(record)
        }
      } else if (['create', 'pending', 'cancelled'].includes(action)) {
        if(action==='create' && state.currency!=='AZN')return
        const payload =
          action === 'create'
            ? {
                method: state.method.id,
                cents: cents(root.querySelector('#op-amount').value),
                key: state.key,
                revision: state.data.revision,
              }
            : { id: state.record.id, status: action,...(action==='pending' && state.record.method.asset==='USDT'?{txid:root.querySelector('#ox-txid').value.trim()}:{}) }
        const box = root
        box.setAttribute('aria-busy', 'true')
        box.insertAdjacentHTML(
          'beforeend',
          `<div class="op-progress" role="status"><i></i>${w.processing}</div>`,
        )
        const [r] = await Promise.all([
          post(action === 'create' ? 'create' : 'update', payload),
          new Promise((resolve) => setTimeout(resolve, reduced() ? 0 : action === 'pending' ? 900 : 330)),
        ])
        if (seq === generation) display(r)
      }
    } catch (e) {
      if(seq===generation){
        if(state.record?.status==='created' && e.code==='disabled')display({...state.record,identifier:null,recipient:null})
        failure(e)
      }
    } finally {
      old.busy = false
      if (old === state && root) {
        root.removeAttribute('aria-busy')
        root.querySelector('.op-progress')?.remove()
      }
    }
  }
  return { mount, stop, back }
})()

async function mountReturns(page=0,focusId=null) {
 const root=$('#ox-return')
 if(!root)return
 const {api,post,words,cents,money,text}=OXPay
 const w=words(oxLabel)
 clearReturnWatch()
 payHeading(w)
 const nav=payNav(w,'withdraw')
 const seq=crypto.randomUUID()
 root.dataset.seq=seq
 const active=()=>dialog.open&&root.isConnected&&root.dataset.seq===seq
 const date=v=>new Date(v).toLocaleString(OX.format,{dateStyle:'short',timeStyle:'short'})
 root.onclick=null
 root.innerHTML=nav+'<div class="op-load" role="status"><i></i>'+w.loading+'</div>'
 let data
 try{data=await api('myReturns',{page})}
 catch(e){
  if(!active())return
  root.innerHTML=nav+'<div class="op-empty">'+(e.status===401?'<p>'+w.login+'</p><a class="op-main" href="'+OX.url('index')+'?account=login">'+w.signIn+'</a>':'<p role="alert">'+w.service+'</p><button type="button" class="op-link">'+w.retry+'</button>')+'</div>'
  const retry=root.querySelector('.op-empty button')
  if(retry)retry.onclick=()=>mountReturns(page)
  return
 }
 if(!active())return
 const {balance,sources,items,more}=data
 sources.sort((a,b)=>b.available-a.available)
 const tag=s=>payStatus(w,s)
 const esc=text
 root.innerHTML=`${nav}<div class="ox-out-grid"><div class="ox-request"><section class="return-summary"><small>${w.available}</small><strong>${money(balance.cents)}</strong>
 <div>${w.reserved} · ${money(balance.reserved)}</div></section>
 ${sources.length?`<form class="return-form">
 <label>${w.sourceCredit}<select required name="credit">${sources.map(s=>`<option value="${s.request}">${s.asset==='USDT'?'USDT · '+esc(s.network):w.card} ${esc(s.masked)} · ${money(s.available)} · #${s.request.slice(0,8)}</option>`).join('')}</select></label>
 <label class="op-money">${w.amount}<span><input name="amount" required inputmode="decimal" maxlength="10" placeholder="0.00" autocomplete="off"><b>AZN</b></span></label>
 <div class="returnShortcuts"><button type="button" data-ratio="25">25%</button><button type="button" data-ratio="50">50%</button><button type="button" data-ratio="100">${oxLabel('Hamısı','Tümü','Max')}</button></div>
 <small id="returnBalance" role="status"></small><p>${w.returnInfo}</p>
 <button type="submit" class="op-main" disabled>${w.returnSend}</button></form>`:`<p>${w.noCredit}</p>`}
 <div role="alert" class="op-error"></div></div>
 <div class="ox-out-list">
 <div class="return-head"><strong>${w.returnList}</strong><button class="op-link" type="button" data-reload>${w.refreshList}</button></div>
 ${items.map(item=>`<section class="return-item"><div class="return-head"><strong>${money(item.cents)}</strong>${tag(item.status)}</div>
 <small>${item.network?'USDT · '+esc(item.network):w.card} · ${date(item.created)}</small>
 <small>${w.code} · #${esc(item.id.slice(0,8))}</small>
 ${item.status==='pending'?`<button class="op-link" data-cancel-return="${item.id}">${w.cancel}</button>`:''}</section>`).join('')||'<div class="op-empty">'+icon('history')+w.returnNone+'</div>'}
 <div class="return-head">${page?'<button class="op-link" data-prev>'+w.prev+'</button>':''}${more?'<button class="op-link" data-more>'+w.more+'</button>':''}</div></div></div>`
 const focusItem=focusId&&items.find(r=>r.id===focusId)
 if(focusItem){
   const list=root.querySelector('.ox-out-list')
   if(['pending','review','paid'].includes(focusItem.status)){
     const settled=focusItem.status==='paid'
     const title=settled?w.outDone:focusItem.status==='review'?w.review:w.outPending
     list.insertAdjacentHTML('afterbegin',`<div class="${settled?'ox-paid':'ox-waiting'}" role="status">${paySymbol(focusItem.status)}<strong>${title}</strong> ${money(focusItem.cents)}</div>`)
   }
   list.scrollIntoView({block:'nearest',behavior:reduced()?'instant':'smooth'})
 }
 const form=root.querySelector('form')
 let busy=false,key=crypto.randomUUID()
 async function send(action,params){
  if(busy)return
  busy=true
  root.insertAdjacentHTML('beforeend',`<div class="op-progress" role="status"><i></i>${w.processing}</div>`)
  root.querySelectorAll('button,input,select').forEach(el=>el.disabled=true)
  try{
   const response=await post(action,params)
   refreshWallet()
   if(active())mountReturns(0,response.id||params.id)
  }catch(e){
   if(!active())return
   busy=false
   root.querySelector('.op-progress')?.remove()
   root.querySelectorAll('button,input,select').forEach(el=>el.disabled=false)
   if(form)form.oninput(true)
   root.querySelector('[role=alert]').textContent=w[e.code]||w.service
  }
 }
 if(form){
  const {credit,amount}=form.elements
  function sync(retry){
   if(retry!==true)key=crypto.randomUUID()
   const n=cents(amount.value)
   const limit=Number(sources[credit.selectedIndex].available)
   amount.setAttribute('aria-invalid',String(!!amount.value&&(n<5000||n>limit||n>100000000)))
   for(const button of form.querySelectorAll('[data-ratio]')){
    const target=Math.floor(limit*Number(button.dataset.ratio)/100)
    button.disabled=target<5000||target>100000000
    button.setAttribute('aria-pressed',String(n>0&&n===target))
   }
   form.querySelector('[type=submit]').disabled=n<5000||n>limit||n>100000000
   root.querySelector('#returnBalance').textContent=!amount.value.trim()?'':n>limit||n>100000000?w.insufficient:n<5000?w.lowWithdrawal:(sources[credit.selectedIndex].asset==='USDT'? (n/170).toFixed(6)+' USDT · '+w.fixedRate+' · ':'')+w.remaining+' · '+money(Number(balance.cents)-n)
  }
  form.oninput=sync
  form.onclick=e=>{
   const button=e.target.closest('[data-ratio]')
   if(!button||busy)return
   amount.value=(Math.floor(Number(sources[credit.selectedIndex].available)*Number(button.dataset.ratio)/100)/100).toFixed(2)
   sync()
  }
  form.onsubmit=e=>{
   e.preventDefault()
   const n=cents(amount.value)
   if(!busy && n>=5000 && n<=100000000 && n<=Number(sources[credit.selectedIndex].available))send('withdraw',{key,credit:credit.value,cents:n})
  }
  sync()
 }
 let polling=false
 const watcher=setInterval(async()=>{
  if(!active()){clearInterval(watcher);return}
  if(busy||polling||document.hidden)return
  polling=true
  try{
    const next=await api('myReturns',{page})
    if(!active()||busy||root.querySelector('form:focus-within')||form?.elements.amount.value)return
    next.sources.sort((a,b)=>b.available-a.available)
    if(JSON.stringify(next)!==JSON.stringify(data)){
      const changed=next.items.find(r=>r.status==='paid'&&items.some(x=>x.id===r.id&&x.status!=='paid'))
      refreshWallet()
      await mountReturns(page,changed?.id||focusId)
    }
  }catch(e){
    if(active()&&e.status===401)mountReturns(page)
  }finally{polling=false}
 },5000)
 clearReturnWatch=()=>clearInterval(watcher)
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||busy)return
  if(b.hasAttribute('data-reload'))mountReturns(page)
  if(b.hasAttribute('data-prev'))mountReturns(page-1)
  if(b.hasAttribute('data-more'))mountReturns(page+1)
  if(b.dataset.cancelReturn)send('cancelReturn',{id:b.dataset.cancelReturn,status:'cancelled'})
 }
}
