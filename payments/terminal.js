'use strict'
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
    timer,
    generation = 0
  const tab = (key, label, pressed) => `<button data-tab="${key}" aria-pressed="${pressed}">${label}</button>`
  function stop() {
    clearInterval(timer)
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
    $('#drawerTitle').innerHTML =
      `<img src="/assets/mark.svg" alt="OXINVO">${w.title}<span data-environment="manual">${w.mode}</span>`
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
  function nav(active = false) {
    return `<div class="op-nav">${tab('catalog', w.fundLabel, !active)}${tab('history', icon('history') + w.history, active)}<button type="button" data-pay="withdraw">${icon("withdraw")}${w.withdraw}</button></div>`
  }
  const error = () => '<div class="op-error" role="alert"></div>'
  function surface(html, focus) {
    root.innerHTML = html
    dialog.scrollTop = 0
    if (focus) root.querySelector(focus)?.focus({ preventScroll: true })
  }
  document.addEventListener('oxinvo:balances',()=>{
    const amount=root?.querySelector('.op-funds strong')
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
    const usd = state.currency === 'USD'
    const summary = `<div class="op-bar">${nav()}</div>
    <div class="op-funds"><span>${oxLabel('Balansı artır','Bakiye yükle','Add funds')} · ${state.currency}</span><strong>${data.signed ? esc(selectedBalance()) : ''}</strong>
    ${walletMode==='real' && state.currency!==accountCode ? `<small>${oxLabel('Seçilmiş hesab','Seçili hesap','Selected account')} · ${accountCode} — ${oxLabel('Depozit yalnız göstərilən valyutanın balansına əlavə olunur.','Yatırılan tutar sadece belirtilen para biriminin bakiyesine eklenir.','Only the deposit currency balance is credited.')}</small>` : ''}
    <small>${w.fixedRate} · ${w.minOut}</small></div>`
    surface(`${summary}
   <div class="op-grid"><div class="op-rail"><div class="op-tabs" aria-label="${w.pick}">${(usd ? ['crypto'] : keys.concat('saved'))
     .map((k) => tab(k, (k === 'saved' ? icon('star') : '') + w[k], state.tab === k))
     .join('')}</div>
    </div>
   <div class="op-results"><h3>${w.pick}</h3>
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
          .join('') + wallets.map(m=>`<div class="op-entry"><button data-usdt="${esc(m.network)}">${logo(m)}<span class="op-meta"><strong>USDT · ${esc(m.network)}</strong><small>${w.fixedRate}</small><span>${w.min} · 2.95 USDT</span></span>${icon('right')}</button></div>`).join('')
      : `<div class="op-empty">${tab==='card'&&!methods.length?w.offline:''}${tab === 'card'&&!methods.length?'':tab === 'saved' && !favorites.length ? w.noStars : w.empty}<button class="op-link" data-op="all">${state.currency==="USD"?w.crypto:w.all}</button></div>`
    target.scrollTop = 0
  }
  function top(title) {
    return `<div class="op-top"><button class="op-link" data-op="back">${icon('left')}${state.origin === 'history' ? w.history : w.back}</button></div><h3 class="op-heading" tabindex="-1">${title}</h3>`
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
    state.method={id:network,asset:'USDT',minimum:295}
    state.key=crypto.randomUUID()
    surface(top('USDT · '+esc(network))+`<div class="op-proof"><section>
      <div class="op-art"><img width="50" src="/assets/pay-usdt.svg" alt=""><strong>USDT · ${esc(network)}</strong><span>${w.fixedRate}</span></div><p>${w.selfOnly}</p>
      </section><section><label class="op-money">${w.amount}<span><input id="op-amount" inputmode="decimal" maxlength="10" autocomplete="off" value="30"><b>USDT</b></span></label>
      <small id="op-min">${w.min} · 2.95 USDT</small><strong id="ox-equivalent">51 AZN</strong><p>${w.balanceNote}</p>
      ${error()}${state.data.signed?`<button class="op-main" data-op="create">${w.next}${icon('right')}</button>`:signIn()}</section></div>`,'.op-heading')
  }
  function signIn() {
    return `<div class="op-login">${w.login}<a class="op-main" href="${OX.url('index')}?account=login">${w.signIn}</a></div>`
  }
  function input(e) {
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
  const status = (s) => `<span class="op-status op-${s}">${w[s]}</span>`
  async function historyPage(page) {
    const seq = ++generation
    state.page = page
    state.view = 'history'
    state.record = null
    try {
      const data = state.data.signed ? await api('statement', { page }) : null
      if (seq !== generation) return
      surface(`<div class="op-bar">${nav(true)}</div><div class="op-history">
    ${data ? data.items.map((r) => r.kind==='return' ? `<button data-pay="withdraw"><span class="op-logo">${icon('withdraw')}</span><span><strong>${w.withdraw} · AZN</strong><small>${date(r.created)} · #${r.id.slice(0,8)}</small></span><span>${money(r.cents)}${status(r.status)}</span>${icon('right')}</button>` : `<button data-record="${r.id}">${logo(r.method)}<span><strong>${esc(r.method.title[lang])} ${esc(r.method.network)}</strong><small>${date(r.created)} · #${r.id.slice(0, 8)}</small></span><span>${money(r.cents)}${status(r.status)}</span>${icon('right')}</button>`).join('') || `<div class="op-empty">${w.noHistory}</div>` : signIn()}
    <div class="op-pages">${page ? `<button class="op-link" data-page="${page - 1}">${w.prev}</button>` : ''}<button class="op-link" data-tab="history">${w.refreshList}</button>${data?.more ? `<button class="op-link" data-page="${page + 1}">${w.more}</button>` : ''}</div></div>${error()}`)
    } catch (e) {
      if (seq === generation) failure(e)
    }
  }
  function display(r) {
    generation++
    state.view = 'record'
    state.record = r
    const done = final(r.status),
      good = r.status === 'approved'
    if(good && r.credited)refreshWallet()
    const title = r.status === 'created' ? (!r.identifier?w.disabled:r.method.asset==='USDT'?'USDT · '+r.method.network:w.confirmTitle) : w[r.status]
    const content =
      r.status === 'created'
        ? r.identifier ? OXPay.confirmation(r.method, w, lang, r) :
          `<div class="op-empty" role="alert">${oxLabel('Əvvəlki rekvizitlərdən istifadə etməyin. Artıq ödəmisinizsə, sorğu ID-si ilə dəstəyə müraciət edin.','Önceki alıcı bilgilerini kullanmayın. Ödeme yaptıysanız talep kimliğiyle destek alın.','Do not use the previous details. If you already paid, contact support with the request ID.')}<button class="op-link" data-tab="history">${w.history}</button></div>`
        : `<div class="op-proof"><section class="op-result ${done ? 'is-final' : ''}">
    <div class="op-orb op-${r.status}">${done ? icon(good ? 'check' : r.status === 'expired' ? 'clock' : 'close') : '<i></i>'}</div>
    <strong>${money(r.cents)}</strong><span>${esc(r.method.title[lang])} ${esc(r.method.network)}</span>
    <p>${good ? (r.credited ? w.credited : w.receipt) : done ? w.closed : w.wait}</p></section>
    <section><strong>${w.timeline}</strong><ol class="op-steps">${r.events.map((ev) => `<li><span>${w[ev.status]}</span><small>${date(ev.at)}</small></li>`).join('')}</ol>
    ${done ? `<button class="op-main" data-op="again">${w.again}</button>` : `<button class="op-main" data-tab="history">${w.history}</button>`}</section></div>`
    surface(
      top(title) +
        content +
        `<div class="op-foot"><span>${w.code} · ${r.id}</span>${r.status!=='created' ? '' : `<span>${w.expires} · ${date(r.expires)}</span>`}</div>${error()}`,
      '.op-heading',
    )
    root.querySelector('.op-heading').setAttribute('role', 'status')
  }
  async function refresh() {
    if (!root || state.busy || document.hidden || !dialog.open || state.refreshing) return
    const seq = generation,
      old = state
    old.refreshing = true
    try {
      if (state.view === 'record' && !final(state.record.status)) {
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
    if(d.usdt) return selectToken(d.usdt)
    if (d.tab === 'history') return historyPage(0)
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
        const latest=await api('request',{id:state.record.id})
        if(token!==generation || state.busy)return
        if(latest.status!=='created'||!latest.identifier||latest.identifier!==state.record.identifier)return display(latest)
        await navigator.clipboard.writeText(latest.identifier)
        btn.textContent = w.copied
        setTimeout(() => (btn.textContent = w.copy), 1600)
      } catch {
        notify(w.copyFail)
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

async function mountReturns(page=0) {
 const root=$('#ox-return')
 if(!root)return
 const {api,post,words,cents,money,text}=OXPay
 const w=words(oxLabel)
 const seq=crypto.randomUUID()
 root.dataset.seq=seq
 const active=()=>root.isConnected&&root.dataset.seq===seq
 const date=v=>new Date(v).toLocaleString(OX.format,{dateStyle:'short',timeStyle:'short'})
 root.innerHTML='<p role="status">'+w.loading+'</p>'
 let data
 try{data=await api('myReturns',{page})}
 catch(e){
  if(!active())return
  root.innerHTML=e.status===401?'<p>'+w.login+'</p><a class="op-main" href="'+OX.url('index')+'?account=login">'+w.signIn+'</a>':'<p role="alert">'+w.service+'</p><button type="button" class="op-link">'+w.retry+'</button>'
  const retry=root.querySelector('button')
  if(retry)retry.onclick=()=>mountReturns(page)
  return
 }
 if(!active())return
 const {balance,sources,items,more}=data
 sources.sort((a,b)=>b.available-a.available)
 const tag=(s)=>'<span class="op-status op-'+s+'">'+w[s]+'</span>'
 const esc=text
 root.innerHTML=`<section class="return-summary"><small>${w.available}</small><strong>${money(balance.cents)}</strong>
 <div>${w.reserved} · ${money(balance.reserved)}</div><small>${w.minOut}</small></section>
 ${sources.length?`<form class="return-form">
 <label>${w.sourceCredit}<select required name="credit">${sources.map(s=>`<option value="${s.request}">${s.asset==='USDT'?'USDT · '+esc(s.network):w.card} ${esc(s.masked)} · ${money(s.available)} · #${s.request.slice(0,8)}</option>`).join('')}</select></label>
 <label class="op-money">${w.amount}<span><input name="amount" required inputmode="decimal" maxlength="10" placeholder="0.00" autocomplete="off"><b>AZN</b></span></label>
 <div class="returnShortcuts"><button type="button" data-ratio="25">25%</button><button type="button" data-ratio="50">50%</button><button type="button" data-ratio="100">${oxLabel('Hamısı','Tümü','Max')}</button></div>
 <small id="returnBalance" role="status"></small><p>${w.returnInfo}</p>
 <button type="submit" class="op-main" disabled>${w.returnSend}</button></form>`:`<p>${w.noCredit}</p>`}
 <div role="alert" class="op-error"></div>
 <div class="return-head"><strong>${w.returnList}</strong><button class="op-link" type="button" data-reload>${w.refreshList}</button></div>
 ${items.map(item=>`<section class="return-item"><div class="return-head"><strong>${money(item.cents)}</strong>${tag(item.status)}</div>
 <small>${date(item.created)} · #${esc(item.id.slice(0,8))}</small>
 <small>${w.sourceCredit} · #${esc(item.credit.slice(0,8))}</small>
 ${item.status==='pending'?`<button class="op-link" data-cancel-return="${item.id}">${w.cancel}</button>`:''}</section>`).join('')||'<p>'+w.returnNone+'</p>'}
 <div class="return-head">${page?'<button class="op-link" data-prev>'+w.prev+'</button>':''}${more?'<button class="op-link" data-more>'+w.more+'</button>':''}</div>`
 const form=root.querySelector('form')
 let busy=false,key=crypto.randomUUID()
 async function send(action,params){
  if(busy)return
  busy=true
  root.querySelectorAll('button,input,select').forEach(el=>el.disabled=true)
  try{
   await post(action,params)
   refreshWallet()
   if(active())mountReturns()
  }catch(e){
   if(!active())return
   busy=false
   root.querySelectorAll('button,input,select').forEach(el=>el.disabled=false)
   if(form)form.oninput()
   root.querySelector('[role=alert]').textContent=w[e.code]||w.service
  }
 }
 if(form){
  const {credit,amount}=form.elements
  function sync(){
   key=crypto.randomUUID()
   const n=cents(amount.value)
   const limit=Number(sources[credit.selectedIndex].available)
   amount.setAttribute('aria-invalid',String(!!amount.value&&(n<5000||n>limit)))
   for(const button of form.querySelectorAll('[data-ratio]')){
    const target=Math.floor(limit*Number(button.dataset.ratio)/100)
    button.disabled=target<5000
    button.setAttribute('aria-pressed',String(n>0&&n===target))
   }
   form.querySelector('[type=submit]').disabled=n<5000||n>limit
   root.querySelector('#returnBalance').textContent=n>limit?w.insufficient:n<5000?w.minOut:(sources[credit.selectedIndex].asset==='USDT'? (n/170).toFixed(6)+' USDT · '+w.fixedRate+' · ':'')+w.remaining+' · '+money(Number(balance.cents)-n)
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
   if(!busy && n>=5000 && n<=Number(sources[credit.selectedIndex].available))send('withdraw',{key,credit:credit.value,cents:n})
  }
  sync()
 }
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b||busy)return
  if(b.hasAttribute('data-reload'))mountReturns(page)
  if(b.hasAttribute('data-prev'))mountReturns(page-1)
  if(b.hasAttribute('data-more'))mountReturns(page+1)
  if(b.dataset.cancelReturn)send('cancelReturn',{id:b.dataset.cancelReturn,status:'cancelled'})
 }
}
