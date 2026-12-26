'use strict'
const filters = { from: '', to: '', asset: '', query: '' }
let reviewedId = '',
  calendarMonth = new Date()
function dayKey(t) {
  const d = new Date(t * 1000)
  return [
    d.getFullYear(),
    String(d.getMonth() + 1).padStart(2, '0'),
    String(d.getDate()).padStart(2, '0'),
  ].join('-')
}
function filterRows(rows) {
  return rows.filter((p) => {
    const date = dayKey(p.ended ?? p.started)
    return (
      (!filters.from || date >= filters.from) &&
      (!filters.to || date <= filters.to) &&
      (!filters.asset || filters.asset === p.asset) &&
      normalizeMethod(
        [repo.get(p.asset).symbol, p.note, p.tags, stamp(p.started), sideLabel(p.side)].join(' '),
      ).includes(normalizeMethod(filters.query.trim()))
    )
  })
}
function filterControls() {
  return `<div class="dateGrid">${['from', 'to'].map((k) => `<label>${T(k)}<input type="date" data-filter-key="${k}" value="${filters[k]}"></label>`).join('')}
 <select data-filter-key="asset" aria-label="${U('select.an.asset')}"><option value="">${U('all')}</option>
 ${[...new Set([...book.open, ...book.closed].map((p) => p.asset))].map((id) => `<option value="${id}" ${id === filters.asset ? 'selected' : ''}>${repo.get(id).symbol}</option>`).join('')}</select>
 <button class="reset" data-action="filterReset">${T('reset')}</button></div>
 <label class="searchBox">${icon('search')}<input type="search" data-filter-key="query" value="${esc(filters.query)}" aria-label="${T('find')}" placeholder="${T('find')}"></label>`
}
function tradesPage() {
  return (
    `<div class="filters">${['open', 'closed'].map((k) => `<button data-trades="${k}" aria-pressed="${k === historyTab}">${k === 'open' ? T('active') : T('journal')} · ${book[k].length}</button>`).join('')}</div>
 <div id="searchJournal" ${historyTab === 'open' ? 'hidden' : ''}>${filterControls()}</div>
 <div id="tradeBody"></div>` + link('studies', T('stats'), 'stats')
  )
}
function renderTrades() {
  if (panel !== 'trades') return
  for (const b of all('[data-trades]')) {
    const k = b.dataset.trades
    b.textContent = (k === 'open' ? T('active') : T('journal')) + ' · ' + book[k].length
    b.setAttribute('aria-pressed', k === historyTab)
  }
  $('#searchJournal').hidden = historyTab === 'open'
  const rows = historyTab === 'open' ? book.open : filterRows(book.closed)
  $('#tradeBody').innerHTML = rows.length
    ? (historyTab === 'closed'
        ? `<button class="reset" data-action="csv">${T('export')} · ${rows.length}</button>`
        : '') +
      rows
        .map(
          (p) => `<article class="trade">${positionRow(p)}
 <small>${stamp(p.started)}</small><dl><dt>${T('entry')}</dt><dd>${price(p.entry, p.asset)}</dd>
 ${
   p.reason
     ? `<dt>${T('exit')}</dt><dd>${price(p.exit, p.asset)}</dd><dt>${reasonLabel(p.reason)}</dt><dd>${timerText(p.ended - p.started)}</dd>`
     : `<dt>${U('duration')}</dt><dd>${timerText(p.seconds)}</dd><dt>${T('expires')}</dt><dd>${OX.time(p.expires * 1000)}</dd>${p.stop ? '<dt>' + T('stop') + '</dt><dd>' + price(levelPrice(p, -p.stop), p.asset) + '</dd>' : ''}${p.take ? '<dt>' + T('take') + '</dt><dd>' + price(levelPrice(p, p.take), p.asset) + '</dd>' : ''}`
 }</dl>
 ${p.note ? `<p>${esc(p.note)}</p>` : ''}${p.tags ? `<p>${esc(p.tags)}</p>` : ''}
 ${p.reason ? `<button data-review="${p.id}" class="reset">${T('journal')} ${icon('draw')}</button>` : ''}</article>`,
        )
        .join('')
    : emptyState(historyTab)
  updateClock()
}
function reviewPage() {
  const p = book.closed.find((p) => p.id === reviewedId)
  if (!p) return emptyState('closed')
  return (
    positionRow(p) +
    `<dl><dt>${T('entry')}</dt><dd>${price(p.entry, p.asset)}<br>${stamp(p.started)}</dd><dt>${T('exit')}</dt><dd>${price(p.exit, p.asset)}<br>${stamp(p.ended)}</dd>
 <dt>${reasonLabel(p.reason)}</dt><dd>${sign(p.pnl)}</dd></dl>
 <button data-action="showEntry" class="row">${icon('candle')}${T('review')}</button>
 <form id="journalForm"><label>${T('note')}<textarea name="note" maxlength="900" rows="5">${esc(p.note)}</textarea></label>
 <label>${T('tags')}<input name="tags" maxlength="120" value="${esc(p.tags)}"></label>
 <button class="primary">${T('save')}</button></form>`
  )
}
function exportCSV() {
  const cell = (v) =>
    '"' + (typeof v === 'string' && /^[\s]*[=+@-]/.test(v) ? "'" : '') + String(v).replaceAll('"', '""') + '"'
  const rows = filterRows(book.closed).map((p) => [
    p.id,
    p.asset,
    sideLabel(p.side),
    p.amount,
    new Date(p.started * 1000).toISOString(),
    p.entry,
    new Date(p.ended * 1000).toISOString(),
    p.exit,
    reasonLabel(p.reason),
    p.pnl,
    p.note,
    p.tags,
  ])
  const header = [
    'ID',
    T('alpha'),
    T('direction'),
    U('amount'),
    T('entry') + ' UTC',
    T('entry'),
    T('exit') + ' UTC',
    T('exit'),
    U('closed'),
    T('result'),
    T('note'),
    T('tags'),
  ]
  const blob = new Blob(['\ufeff' + [header, ...rows].map((row) => row.map(cell).join(',')).join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.download = 'OXINVO-' + dayKey(now()) + '.csv'
  link.href = URL.createObjectURL(blob)
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1500)
}
const statsGrid = (items,icons=[]) =>
  '<div class="stats">' +
  items.map(([title, v],i) => `<div>${icons[i]?icon(icons[i]):''}<small>${title}</small><strong>${v}</strong></div>`).join('') +
  '</div>'
function analytics() {
  const closed = filterRows(book.closed),
    open = filterRows(book.open),
    rows = [...closed, ...open]
  if (!rows.length) return emptyState('closed') + link('book',T('journal'),'trades') + statusCard()
  const result=outcomeSummary(closed)
  const counts = {},
    days = {},
    d = new Date()
  d.setDate(d.getDate() - 6)
  const weekStart = dayKey(d.getTime() / 1000)
  for (const p of rows) {
    counts[p.asset] = (counts[p.asset] || 0) + 1
    const day = dayKey(p.ended ?? p.started)
    days[day] = (days[day] || 0) + 1
  }
  const values = [0]
  for (const p of closed.slice().reverse()) values.push((cents(values.at(-1)) + cents(p.pnl)) / 100)
  const up = rows.filter((p) => p.side === 'up').length
  const year = calendarMonth.getFullYear(),
    month = calendarMonth.getMonth()
  const day1 = new Date(year, month, 1),
    last = new Date(year, month + 1, 0).getDate()
  const labels = Array.from({ length: 7 }, (_, i) =>
    new Date(2025, 0, 6 + i).toLocaleDateString(OX.format, { weekday: 'short' }),
  )
  const dates = Array.from({ length: last }, (_, i) => {
    const date = dayKey(new Date(year, month, i + 1).getTime() / 1000),
      n = days[date] || 0
    return `<button data-day="${date}" style="--a:${Math.min(0.85, n * 0.12 + 0.15)}" ${n ? '' : 'disabled'} title="${date} · ${n}">${i + 1}<small>${n || ''}</small></button>`
  }).join('')
  return (
    statsGrid([
      [T('trialNet'), result?sign(result.net):'—'],
      [T('positiveShare'),result?OX.num(result.positive,1)+'%':'—'],
      [T('bestResult'),result?sign(result.best):'—'],
      [T('lastPractice'),closed.length?sign(closed[0].pnl):'—'],
      [T('positions'), rows.length],
      [U('closed'), closed.length],
      ...['positive', 'negative', 'neutral'].map((k, i) => [
        T(k),
        closed.filter((p) => Math.sign(p.pnl) === [1, -1, 0][i]).length,
      ]),
      [
        T('avg'),
        closed.length
          ? timerText(Math.round(closed.reduce((n, p) => n + p.ended - p.started, 0) / closed.length))
          : '—',
      ],
      [T('today'), days[dayKey(now())] || 0],
      [T('week'), Object.entries(days).reduce((sum, [k, v]) => sum + (k >= weekStart ? v : 0), 0)],
    ]) +
    `<div class="summary"><b>${T('curve')}</b><h3>${OX.num(values.at(-1), 2)}</h3>${spark(values, 330, 90)}<small>${oxLabel('Seçilmiş nəticələrin cəmi','Seçilen sonuçların toplamı','Cumulative filtered results')}</small></div>
 <div class="inline split"><b>${U('up')} · ${up}</b><b>${U('down')} · ${rows.length - up}</b></div><div class="distribution"><i style="width:${(up / rows.length) * 100}%"></i></div>` +
    block(
      T('top'),
      Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(
          ([id, n]) =>
            `<button class="row" data-asset="${id}">${assetIcon(repo.get(id))}<span>${repo.get(id).symbol}</span>${n}</button>`,
        )
        .join(''),
    ) +
    block(
      T('calendar'),
      `<div class="inline split">${button('left', T('previous'), 'data-month="-1"')}${day1.toLocaleDateString(OX.format, { month: 'long', year: 'numeric' })}${button('right', T('next'), 'data-month="1"')}</div>
 <div class="calendar">${labels.map((v) => '<small>' + v + '</small>').join('')}${'<i></i>'.repeat((day1.getDay() + 6) % 7)}${dates}</div>`,
    ) +
    link('book',T('journal'),'trades') + statusCard()
  )
}
function journalAction(d) {
  if (d.trades) {
    historyTab = d.trades
    renderTrades()
  }
  if (d.action === 'csv') exportCSV()
  if (d.action === 'filterReset') {
    Object.keys(filters).forEach((k) => (filters[k] = ''))
    redrawPanel()
  }
  if (d.review) {
    const p = book.open.find((p) => p.id === d.review)
    if (p) switchAsset(p.asset)
    else {
      reviewedId = d.review
      openPanel('review')
    }
  }
  if (d.exit) transact(() => settle(d.exit))
  if (d.action === 'showEntry') showEntry(book.closed.find((p) => p.id === reviewedId))
  if (d.month) {
    calendarMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + Number(d.month), 1)
    $('#analytics').innerHTML = analytics()
  }
  if (d.day) {
    filters.from = filters.to = d.day
    historyTab = 'closed'
    openPanel('trades')
  }
}
body.addEventListener('input', (e) => {
  const key = e.target.dataset.filterKey
  if (key) {
    filters[key] = e.target.value
    if (panel === 'stats') $('#analytics').innerHTML = analytics()
    else renderTrades()
  }
})