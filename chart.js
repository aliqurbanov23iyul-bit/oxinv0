'use strict'
const ctx = plot.getContext('2d')
let chartTask = 0,
  offsetBars = 0,
  cursor = null,
  geo,
  review = null,
  drag = null,
  gesture = null
const touches = new Map()
// Pointer inspection and entry animations reuse the same one-second study snapshot.
let lastSnapshot
function studySnapshot(id, start, count, warm, frame, second, studies) {
  const key = JSON.stringify([id, start, count, warm, frame, second, studies,feed.live(id)?feed.revision:0])
  if (lastSnapshot?.key === key) return lastSnapshot
  const series = Array.from({ length: count + warm }, (_, i) =>
    feed.bar(id, start + (i - warm) * frame, frame, second),
  )
  const visible=series.slice(warm).filter(Boolean)
  const history=series.filter(Boolean)
  warm=history.length-visible.length
  const lines = studies.map(([k, s]) => [k, s, indicator(history, k, s.params).map((row) => row.slice(warm))])
  lastSnapshot = { key, bars: visible, lines }
  return lastSnapshot
}
function queueChart() {
  if (!chartTask)
    chartTask = requestAnimationFrame(() => {
      chartTask = 0
      paintChart()
    })
}
function followPrice() {
  offsetBars = 0
  review = cursor = null
  queueChart()
}
function showEntry(p) {
  if (pref.symbol !== p.asset) switchAsset(p.asset)
  review = p
  const needed = (p.ended - p.started) / Math.max(1, ((plot.clientWidth - 100) / pref.size) * 0.54)
  pref.frame = timeframes.find((f) => f >= needed) || 86400
  offsetBars = Math.max(0, Math.floor((now() - p.ended) / pref.frame) - 1)
  appearance()
  persist()
  dialog.close()
}
function segment(x, y, x2, y2, color, width = 1, dash = []) {
  ctx.strokeStyle = color
  ctx.lineWidth = width
  ctx.setLineDash(dash)
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x2, y2)
  ctx.stroke()
  ctx.setLineDash([])
}
function label(value, x, y, color = '#959ba7', align = 'left', font = '11px Inter, sans-serif') {
  ctx.fillStyle = color
  ctx.font = font
  ctx.textAlign = align
  ctx.textBaseline = 'middle'
  ctx.fillText(value, x, y)
}
function pill(text, x, y, bg, fg = '#fff', w = 0) {
  ctx.font = '600 11px Inter, sans-serif'
  const width = w || ctx.measureText(text).width + 14
  ctx.fillStyle = bg
  ctx.beginPath()
  ctx.roundRect(x, y - 10, width, 21, 4)
  ctx.fill()
  label(text, x + width / 2, y, fg, 'center', ctx.font)
}
const timeFormats = new Map()
function axis(t, full = false) {
  const f = pref.frame,
    key = [OX.format, f, full].join()
  if (!timeFormats.has(key))
    timeFormats.set(
      key,
      new Intl.DateTimeFormat(OX.format, {
        ...(full || f >= 1800 ? { day: '2-digit', month: 'short' } : {}),
        ...(full || f < 86400 ? { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' } : { year: '2-digit' }),
        ...(full || f < 60 ? { second: '2-digit' } : {}),
      }),
    )
  return timeFormats.get(key).format(t * 1000)
}
function paintChart() {
  const W = plot.clientWidth,
    H = plot.clientHeight,
    dpr = Math.min(3, devicePixelRatio)
  if (W < 100 || H < 65) return
  if (plot.width !== Math.round(W * dpr) || plot.height !== Math.round(H * dpr)) {
    plot.width = Math.round(W * dpr)
    plot.height = Math.round(H * dpr)
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, W, H)
  const t = now(),
    f = pref.frame,
    assetId = pref.symbol,
    tick = 10 ** -asset().precision,
    spot = current(assetId, t)
  const size = pref.size,
    margin = clamp(18 + price(spot).length * 7, 60, 110),
    w = W - margin,
    h = H - 27
  const right = bucket(t, f) - offsetBars * f,
    anchor = w * (offsetBars ? 0.948 : W < 550 ? 0.75 : 0.798),
    N = Math.ceil(anchor / size) + 2
  const first = right - (N - 1) * f
  const studies = Object.entries(pref.studies).filter(([, s]) => s.enabled)
  const osc = studies.filter(([k]) => !['EMA', 'SMA', 'BB'].includes(k))
  const pane = osc.length ? Math.min(134, Math.max(h < 158 ? 46 : 62, h * 0.19), (h * 0.55) / osc.length) : 0
  const height = h - pane * osc.length
  const x = (time) => anchor + ((time - right) / f) * size,
    time = (x) => right + ((x - anchor) / size) * f
  const warm = studies.length
    ? Math.max(110, ...studies.map(([, s]) => s.params.reduce((x, y) => x + y) * 3))
    : 0
  const count = N + Math.min(Math.floor((w - anchor) / size) + 1, offsetBars)
  const { bars, lines } = studySnapshot(assetId, first, count, warm, f, t, studies)
  if(!bars.length || !Number.isFinite(spot)){
    geo=null
    ctx.fillStyle='#9aa8aa';ctx.textAlign='center';ctx.font='14px system-ui'
    ctx.fillText(offsetBars?oxLabel('Tarixçə yoxdur','Geçmiş yok','No history'):quoteWait(),W/2,H/2)
    return
  }
  const overlay = lines.filter(([k]) => ['EMA', 'SMA', 'BB'].includes(k))
  const positions = walletMode === 'real'
    ? (typeof presetChartPositions === 'undefined' ? [] : presetChartPositions)
    : book.open
  const open = positions.filter(p => p.asset === assetId)
  const done = walletMode==="real"?null:
    review || (latestClosed && performance.now() - latestClosed.at < 4200 ? latestClosed.position : null)
  const guides = [...open, ...(done && done.reason!=='void' && done.asset === assetId ? [done] : [])].filter(
    (p) => p.started <= time(w) && p.expires >= time(0),
  )
  let min = Math.min(...bars.map((b) => b.low)),
    max = Math.max(...bars.map((b) => b.high))
  for (const [, s, sets] of overlay)
    for (const line of sets)
      for (const n of line)
        if (isFinite(n)) {
          min = Math.min(n, min)
          max = Math.max(n, max)
        }
  for (const p of guides) {
    min = Math.min(min, p.entry, p.exit ?? p.entry)
    max = Math.max(max, p.entry, p.exit ?? p.entry)
  }
  const pad = Math.max(5 * tick, (max - min) * 0.125)
  min -= pad
  max += pad
  const y = (v) => (height * (max - v)) / (max - min),
    value = (y) => max - (y / height) * (max - min)
  geo = { x, y, w, height, time, value, bars, f, size }
  const [up, down] = pref.colors,
    grid = pref.gridColor,
    soft = '#8d939f'
  const step = [1, 2, 3, 5, 6, 10, 12, 15, 20, 30, 60, 120].find(
    (a) => a * size >= (f >= 1800 ? 130 : f < 60 ? 85 : 70),
  )
  for (let tm = Math.ceil(time(0) / f / step) * f * step; tm <= time(w); tm += step * f) {
    const X = x(tm),
      str = axis(tm)
    if (pref.grid) segment(X, 0, X, h, grid, 0.75)
    if (X > str.length * 3 && X < w - str.length * 2) label(str, X, h + 15, soft, 'center')
  }
  const raw = (max - min) / Math.max(3, Math.floor(height / 61)),
    mag = 10 ** Math.floor(Math.log10(raw))
  const inc = Math.max(tick, [1, 2, 2.5, 4, 5, 8, 10].find((d) => d * mag >= raw) * mag)
  const lastY = y(spot)
  const priceY=clamp(lastY,11,height-11)
  const tagY=cursor && pref.inspect ? clamp(cursor.y,11,height-11) : -100
  const readY=!offsetBars && Math.abs(tagY-priceY)<24 ? priceY+(priceY>height/2?-24:24):tagY
  for (let v = Math.ceil(min / inc) * inc; v < max; v += inc) {
    if (pref.grid) segment(0, y(v), w, y(v), grid, 0.8)
    if (y(v) > 8 && y(v) < height - 7 && Math.abs(y(v)-readY)>17 && (offsetBars || Math.abs(y(v)-priceY)>17))
      label(price(v), W - 8, y(v), soft, 'right')
  }
  segment(w, 0, w, h, grid)
  segment(0, h, W, h, grid)
  ctx.save()
  ctx.beginPath()
  ctx.rect(0, 0, w, height)
  ctx.clip()
  function path(set, scale, color, thickness = 1.45, area = false) {
    ctx.beginPath()
    set.forEach((v, i) => {
      if (isFinite(v)) ctx.lineTo(x(bars[i].time), scale(v))
    })
    ctx.strokeStyle = color
    ctx.lineWidth = thickness
    ctx.lineJoin = 'round'
    ctx.stroke()
    if (area) {
      ctx.lineTo(x(bars.at(-1).time), height)
      ctx.lineTo(x(bars[0].time), height)
      ctx.closePath()
      const g = ctx.createLinearGradient(0, 0, 0, height)
      g.addColorStop(0, color + '65')
      g.addColorStop(1, color + '03')
      ctx.fillStyle = g
      ctx.fill()
    }
  }
  // Mark proposed entry and expiry only where their timestamps fit on the visible axis.
  if (!offsetBars && !guides.length && !cursor && pref.showMarker && height>145) {
    const start=x(t), end=x(pref.deadline||t+pref.seconds)
    if (end>start && start<w) {
      segment(start,0,start,height,'#a0b4b333',1,[3,4])
      if(end<w) {
        ctx.fillStyle='#94b59d0b'
        ctx.fillRect(start,0,end-start,height)
        segment(end,0,end,height,'#bbd7ca55',1,[3,4])
      }
      if(w>455 && lastY>55 && start>254) {
        label(T('entry'),start-9,18,'#889593','right')
        if(end<w-60) label(T('exit'),end+9,18,'#889593')
        else label(clockText(pref.deadline||t+pref.seconds)+' →',w-7,18,'#889593','right')
      }
    }
  }
  const cw = Math.max(1, Math.floor(size * 0.7))
  if (['area', 'line'].includes(pref.style))
    path(
      bars.map((b) => b.close),
      y,
      up,
      2,
      pref.style === 'area',
    )
  else
    for (const b of bars) {
      const X = x(b.time),
        a = y(b.open),
        c = y(b.close),
        color = b.close >= b.open ? up : down
      segment(X, y(b.high), X, y(b.low), color, 1.15)
      if (pref.style === 'bars') {
        segment(X - cw / 2, a, X, a, color, 1.5)
        segment(X, c, X + cw / 2, c, color, 1.5)
      } else {
        ctx.fillStyle = color
        ctx.fillRect(X - cw / 2, Math.min(a, c), cw, Math.max(1.3, Math.abs(c - a)))
      }
    }
  for (const [key, s, sets] of overlay) sets.forEach((row, i) => path(row, y, s.color + (i ? 'b0' : ''), 1.5))
  const inspected = cursor
    ? bars.reduce((a,b)=>Math.abs(x(b.time)-cursor.x)<Math.abs(x(a.time)-cursor.x)?b:a)
    : bars.at(-1)
  const sel = bars.indexOf(inspected)
  const compact=innerWidth<=930 || matchMedia("(max-height:540px) and (orientation:landscape)").matches
  if (!offsetBars) {
    segment(0, lastY, w, lastY, pref.priceLine + '99', 1)
    ctx.fillStyle = pref.priceLine
    ctx.beginPath()
    ctx.arc(anchor, lastY, 2.6, 0, Math.PI * 2)
    ctx.fill()
  }
  renderShapes(geo)
  // Reserve real label widths and the floating controls before placing markers.
  const busy = [], labels=[], smallChart=W<640 && !!guides.length
  geo.labels=labels
  const zoom=$('.zoom')
  zoom.classList.toggle('asideZoom',smallChart)
  zoom.classList.toggle('short',height<175)
  zoom.style.bottom=36+pane*osc.length+'px'
  const origin=plot.getBoundingClientRect()
  for(const node of [zoom,$('.ticker .tools'),$('#drawMode')]){
    const b=node.getBoundingClientRect()
    if(b.width && b.bottom>origin.top)
      busy.push({x:b.left-origin.left,y:b.top-origin.top,w:b.width,h:b.height})
  }
  const badge=document.getElementById('presetBadge')
  if(badge&&walletMode==='real'){
    const r=badge.getBoundingClientRect()
    busy.push({x:r.left-origin.left,y:r.top-origin.top,w:r.width,h:r.height})
  }
  if(overlay.length) busy.push({x:0,y:0,w:Math.min(183,w),h:overlay.length*18+(compact?29:10)})
  if(compact)busy.push({x:0,y:0,w:120,h:23})
  function place(text,X,Y,bg,fg='#0b1315',opacity=1) {
    ctx.font='600 11px Inter, sans-serif'
    const width=Math.ceil(ctx.measureText(text).width)+14
    if(w<width+4 || height<25)return
    const left=clamp(X,2,w-width-2), start=clamp(Y,13,height-13)
    for(let step=0;step<=Math.ceil(height/25);step++){
      for(const delta of step?[step*25,-step*25]:[0]){
        const y=clamp(start+delta,13,height-13)
        if(busy.some(q=>left<q.x+q.w+4 && left+width+4>q.x && y-13<q.y+q.h && y+14>q.y))continue
        const box={x:left,y:y-10,w:width,h:21}
        busy.push(box)
        labels.push({...box,text,bg,fg,opacity})
        return
      }
    }
  }
  if(!offsetBars && f<3600 && height>95 && (!guides.length || height>180))
    place(timerText(f-t%f),anchor+6,lastY,'#293333','#ecf7f2')
  const limits=new Map()
  for (const [j, p] of guides.entries()) {
    const ink=p.side==='up'?up:down, entryX=x(p.preset?bucket(p.started,f):p.started), Y=y(p.entry), endX=x(p.ended??p.expires)
    const progress = reduced() || p.id !== opening?.id ? 1 : clamp((performance.now() - opening.at) / 430, 0, 1)
    const growth=1-(1-progress)**3
    if(progress<1)queueChart()
    segment(entryX*(1-growth),Y,entryX+(w-entryX)*growth,Y,ink,1.25,[6,3])
    const X=clamp(endX,0,w-1)
    segment(X,0,X,height,ink+(progress<1?'e0':'80'),progress<1?2:1,[4,4])
    if(!p.reason) {
      for (const [name,v,color] of [['SL',-p.stop,down],['TP',p.take,up]]) {
        if(!v)continue
        const value=levelPrice(p,v), level=y(value), Y1=clamp(level,11,height-11)
        const title=name+' '+price(value)+(level!==Y1?(level<0?' ↑':' ↓'):'')
        if(!limits.has(title)) {
          segment(0,Y1,w,Y1,color,1,[2,5])
          limits.set(title,{Y1,color})
        }
      }
    }
    if(!pref.showMarker&&!p.preset)continue
    ctx.fillStyle=ink
    ctx.beginPath()
    ctx.arc(entryX,Y,4+10*(1-growth),0,Math.PI*2)
    ctx.fill()
    if(p.preset){
      ctx.strokeStyle='#101317'
      ctx.lineWidth=1.5
      ctx.stroke()
      if(j<6){
        const remaining=Math.max(0,Math.ceil(p.expires-Date.now()/1000))
        const title=(p.side==='up'?'↑ ':'↓ ')+(p.stakeLabel||('$'+OX.num(p.amount)))+' · '+timerText(remaining)
        ctx.font='600 11px Inter, sans-serif'
        const left=entryX-Math.ceil(ctx.measureText(title).width)-26
        place(title,left,Y,ink,'#081210',growth)
        if(j<3)place(price(p.entry),entryX+10,Y-22,'#1d272e',ink,growth)
      }
      continue
    }
    if(j<4)place((p.side==='up'?'↑ ':'↓ ')+OX.num(p.amount),entryX-66,Y-17,ink,'#0d1114',growth)
    if(!p.reason && j<3)
      place((endX>w?'→ ':'')+timerText(Math.max(0,p.expires-t)),X-28,16+j*25,'#303640','#fff',growth)
    if(p.reason){
      const closing=reduced()||review||p.id!==latestClosed?.position.id?1:clamp((performance.now()-latestClosed.at)/370,0,1)
      if(closing<1)queueChart()
      ctx.beginPath()
      ctx.arc(X,y(p.exit),4.5+(1-closing)*7,0,Math.PI*2)
      ctx.fillStyle='#e3e9f3'
      ctx.fill()
      place(sign(p.pnl),X+5,y(p.exit)+16,'#e3e9f3','#111817',.5+.5*closing)
    }
  }
  for(const [title,{Y1,color}] of limits)place(title,5,Y1,color)
  overlay.forEach(([key, s, sets], i) => {
    const line=key+' '+s.params.join(', ')+'   '+price(sets[0][sel])
    const baseline=40+i*18
    ctx.font='11px Inter, sans-serif'
    ctx.fillStyle='#101818ed'
    ctx.fillRect(7,baseline-9,ctx.measureText(line).width+13,18)
    label(line,14,baseline,s.color)
  })
  for(const box of labels) {
    ctx.globalAlpha=box.opacity
    pill(box.text,box.x,box.y+10,box.bg,box.fg,box.w)
  }
  ctx.globalAlpha=1
  ctx.restore()
  if (!offsetBars)
    pill(price(spot), w - 1, priceY, pref.priceLine, '#070b10', margin + 1)
  let top = height
  for (const [key, s, sets] of lines.filter(([k]) => osc.some(([id]) => id === k))) {
    const bounded = key === 'STOCH' || key === 'RSI',
      values = sets.flat().filter(Number.isFinite)
    const lo = bounded ? 0 : Math.min(...values, 0),
      hi = bounded ? 100 : Math.max(...values, tick)
    const scale = (v) => top + pane - 5 - ((v - lo) / (hi - lo)) * (pane - 10)
    segment(0, top, W, top, grid, 1.3)
    for (const level of bounded ? (key === 'RSI' ? [30, 70] : [20, 80]) : [hi * 0.7, 0]) {
      const pos = scale(level)
      if (pref.grid) segment(0, pos, w, pos, '#777b885e', 1, [3, 5])
      if (pane > 43 || level > 0)
        label(bounded ? level : OX.num(level, asset().precision), W - 8, pos, soft, 'right')
    }
    ctx.save()
    ctx.beginPath()
    ctx.rect(0, top, w, pane)
    ctx.clip()
    if (sets[2])
      sets[2].forEach((v, i) => {
        ctx.fillStyle = v >= 0 ? up : down
        ctx.fillRect(x(bars[i].time) - cw / 2, scale(0), cw, scale(v) - scale(0))
      })
    for (const [i, row] of sets.slice(0, 2).entries()) path(row, scale, i ? '#f8b666' : s.color)
    const text = key + ' ' + s.params.join(', ') + '   ' + OX.num(sets[0][sel], bounded ? 2 : asset().precision)
    ctx.fillStyle = '#121417dc'
    ctx.fillRect(10, top + 2, ctx.measureText(text).width + 10, 18)
    label(text, 14, top + 11, s.color)
    ctx.restore()
    top += pane
  }
  if (cursor && pref.inspect) {
    const X = x(inspected.time),
      Y = clamp(cursor.y, 0, height)
    segment(X, 0, X, h, '#c7d3df99', 1, [4, 4])
    segment(0, Y, w, Y, '#c7d3df99', 1, [4, 4])
    pill(axis(inspected.time, true), clamp(X - 58, 0, w - 128), h + 13, '#424955')
    if(readY>=10 && readY<=height-10)pill(price(value(Y)),w,readY,'#424955','#fff',margin)
    if (document.activeElement === plot)
      $('#plotReadout').textContent = axis(inspected.time, true) + ' ' + price(inspected.close)
  }
  $('#follow').classList.toggle('pos', !!(offsetBars || review))
}
function changeZoom(next, at) {
  const before = pref.size
  pref.size = clamp(next, 4, 34)
  if (at && geo && offsetBars)
    offsetBars = clamp(Math.round(offsetBars + (geo.w * 0.948 - at) * (1 / before - 1 / pref.size)), 0, 50000)
  queueChart()
}
for (const b of all('[data-zoom]'))
  b.onclick = () => {
    changeZoom(pref.size + Number(b.dataset.zoom) * 2)
    persist()
  }
$('#follow').onclick = followPrice
plot.onwheel = (e) => {
  e.preventDefault()
  changeZoom(pref.size - Math.sign(e.deltaY), e.offsetX)
  persist()
}
function localPoint(e) {
  const r = plot.getBoundingClientRect()
  return { x: e.clientX - r.left, y: e.clientY - r.top }
}
function distance() {
  const [a, b] = touches.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}
plot.onpointerdown = (e) => {
  if (!geo) return
  plot.setPointerCapture(e.pointerId)
  const pt = localPoint(e)
  touches.set(e.pointerId, pt)
  if (touches.size === 2) {
    // A pinch takes precedence over a tentative touch selection.
    if (drag?.tentative || editDrag) cancelTool()
    gesture = { distance: distance(), size: pref.size }
    drag = null
    cursor = null
    return
  }
  const selected = selectedShape
  if (shapeDown(pt)) {
    // On touch, select first and drag on a second contact. Panning across
    // an unselected drawing must never move it or create an undo entry.
    if (e.pointerType !== 'touch' || !editDrag || selected === selectedShape) return
    editDrag = null
    drag = { ...pt, offset: offsetBars, tentative:true }
    return
  }
  drag = { ...pt, offset: offsetBars }
  cursor = pt
  queueChart()
}
plot.onpointermove = (e) => {
  if (!geo) return
  const pt = localPoint(e)
  if (touches.has(e.pointerId)) touches.set(e.pointerId, pt)
  if (gesture && touches.size >= 2) {
    changeZoom(Math.round((gesture.size * distance()) / Math.max(gesture.distance, 1)))
    return
  }
  if (shapeMove(pt)) return
  if (drag && Math.abs(pt.x - drag.x) > 4) {
    if (drag.tentative) {
      drag.tentative = false
      cancelTool()
    }
    offsetBars = clamp(drag.offset + Math.round((pt.x - drag.x) / pref.size), 0, 50000)
    cursor = null
  } else cursor = pt
  queueChart()
}
plot.onpointerup = plot.onpointercancel = (e) => {
  touches.delete(e.pointerId)
  if (gesture) persist()
  gesture = drag = null
  shapeUp()
  queueChart()
}
plot.onpointerleave = plot.onblur = () => {
  cursor = null
  queueChart()
}
plot.onkeydown = (e) => {
  if (e.key === 'Escape') cursor = null
  if (['ArrowLeft', 'ArrowRight'].includes(e.key) && geo) {
    e.preventDefault()
    const dx = e.key === 'ArrowLeft' ? -1 : 1
    cursor = { x: (cursor?.x ?? geo.x(geo.bars.at(-1).time)) + dx * pref.size, y: cursor?.y ?? geo.height / 2 }
    if (cursor.x < 0 || cursor.x > geo.w) {
      offsetBars = Math.max(0, offsetBars - dx)
      cursor.x = clamp(cursor.x, 0, geo.w)
    }
  }
  if (['+', '=', '-'].includes(e.key)) changeZoom(pref.size + (e.key === '-' ? -1 : 1))
  queueChart()
}
new ResizeObserver(queueChart).observe(plot)