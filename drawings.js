'use strict'
const toolsList = ['horizontal', 'vertical', 'trend', 'ray', 'rect', 'fib', 'text', 'measure']
let shapes = [],
  selectedShape = null,
  pen = '',
  startPoint = null,
  previewEnd = null,
  handles = [],
  editDrag = null,
  undoStack = [],
  redoStack = []
const shapeKey = () => 'draw.' + pref.symbol
function loadDrawings() {
  shapes = read(shapeKey(), [])
  undoStack = []
  redoStack = []
  cancelTool()
}
function snapshot() {
  undoStack.push(structuredClone(shapes))
  if (undoStack.length > 50) undoStack.shift()
  redoStack = []
}
function storeDrawings() {
  save(shapeKey(), shapes)
  queueChart()
  modeBar()
}
function drawingHistory(type) {
  const [from, to] = type === 'undo' ? [undoStack, redoStack] : [redoStack, undoStack]
  if (!from.length) return
  to.push(shapes)
  shapes = from.pop()
  cancelTool()
  storeDrawings()
}
function cancelTool() {
  pen = ''
  startPoint = previewEnd = editDrag = selectedShape = null
  modeBar()
  queueChart()
}
function deleteShape() {
  if (!selectedShape) return
  snapshot()
  shapes = shapes.filter((s) => s !== selectedShape)
  cancelTool()
  storeDrawings()
}
function modeBar() {
  const bar = $('#drawMode')
  bar.hidden = !pen && !selectedShape
  bar.innerHTML =
    (pen
      ? T(pen) + ' · ' + T(startPoint ? 'second' : 'point')
      : selectedShape
        ? T(selectedShape.kind) +
          button('draw', T('edit'), 'data-panel="editShape"') +
          button('remove', T('remove'), 'data-action="deleteShape"')
        : '') + button('close', T('cancel'), 'data-action="cancelTool"')
}
function drawingTools() {
  return (
    `<div class="toolGrid">${toolsList.map((k) => `<button data-pen="${k}">${icon(k)}${T(k)}</button>`).join('')}</div>
 <div class="filters">${['undo', 'redo', 'clear'].map((a, i) => `<button data-shape-action="${a}" ${[undoStack, redoStack, shapes][i].length ? '' : 'disabled'}>${icon(['undo', 'redo', 'remove'][i])}${T(a)}</button>`).join('')}</div>` +
    info(T('drawHint')) +
    shapes
      .map(
        (s, i) =>
          `<button class="row" data-select-shape="${i}">${icon(s.kind)}<span>${T(s.kind)} · ${price(s.a.v)}</span>${icon('draw')}</button>`,
      )
      .join('')
  )
}
function editShapePage() {
  const s = selectedShape
  return `<form id="shapeForm"><label class="row">${T('color')}<input type="color" name="color" value="${s.color}"></label>
 ${s.kind === 'text' ? `<input name="annotation" aria-label="${T('text')}" maxlength="72" required value="${esc(s.text)}">` : ''}
 ${s.kind !== 'vertical' ? ['a', ...(s.b ? ['b'] : [])].map((k) => `<label>${T('price')} · ${k.toUpperCase()}<input name="${k}" type="number" min="0" step="any" required value="${s[k].v.toFixed(asset().precision)}"></label>`).join('') : ''}
 <button class="primary">${T('save')}</button></form><button class="reset" data-action="deleteShape">${T('remove')}</button>`
}
function chartPoint(p) {
  return { t: geo.time(p.x), v: geo.value(p.y) }
}
function shapeDown(pt) {
  if (pt.y > geo.height || pt.x > geo.w) return false
  const p = chartPoint(pt)
  if (pen) {
    if (!startPoint && !['horizontal', 'vertical', 'text'].includes(pen)) {
      startPoint = p
      modeBar()
      return true
    }
    const s = { a: startPoint || p, b: startPoint ? p : null, kind: pen, color: '#78adff', text: T('text') }
    snapshot()
    shapes.push(s)
    cancelTool()
    selectedShape = s
    storeDrawings()
    if (s.kind === 'text') openPanel('editShape')
    return true
  }
  const h = handles
    .slice()
    .reverse()
    .find(({ a, b }) => {
      const dx = b.x - a.x,
        dy = b.y - a.y,
        k = clamp(((pt.x - a.x) * dx + (pt.y - a.y) * dy) / (dx * dx + dy * dy || 1), 0, 1)
      return Math.hypot(a.x + k * dx - pt.x, a.y + k * dy - pt.y) < 10
    })
  selectedShape = h?.s
  modeBar()
  queueChart()
  if (!h) return false
  const near = (q) => q && Math.hypot(geo.x(q.t) - pt.x, geo.y(q.v) - pt.y) < 13
  editDrag = { p, handle: near(h.s.a) ? 'a' : near(h.s.b) ? 'b' : 'both', initial: structuredClone(h.s) }
  return true
}
function shapeMove(pt) {
  if (startPoint) {
    previewEnd = chartPoint(pt)
    queueChart()
    return true
  }
  if (!editDrag) return false
  const p = chartPoint(pt)
  if (!editDrag.moved) {
    snapshot()
    editDrag.moved = true
  }
  for (const k of ['a', 'b']) {
    const prev = editDrag.initial[k]
    if (prev && ['both', k].includes(editDrag.handle))
      selectedShape[k] = { t: prev.t + p.t - editDrag.p.t, v: Math.max(0, prev.v + p.v - editDrag.p.v) }
  }
  queueChart()
  return true
}
function shapeUp() {
  if (editDrag?.moved) storeDrawings()
  editDrag = null
}
function renderShapes({ x, y, w, height }) {
  handles = []
  const layers = [...shapes]
  if (startPoint && previewEnd) layers.push({ kind: pen, a: startPoint, b: previewEnd, color: '#78adff' })
  for (const s of layers) {
    const a = x(s.a.t),
      b = y(s.a.v),
      c = s.b ? x(s.b.t) : a,
      d = s.b ? y(s.b.v) : b,
      col = s.color
    function edge(x1, y1, x2, y2) {
      segment(x1, y1, x2, y2, col, s === selectedShape ? 2.4 : 1.5)
      if (shapes.includes(s)) handles.push({ s, a: { x: x1, y: y1 }, b: { x: x2, y: y2 } })
    }
    switch (s.kind) {
      case 'horizontal':
        edge(0, b, w, b)
        label(price(s.a.v), 8, b - 9, col)
        break
      case 'vertical':
        edge(a, 0, a, height)
        break
      case 'rect':
        ctx.fillStyle = col + '18'
        ctx.fillRect(a, b, c - a, d - b)
        edge(a, b, a, d)
        edge(a, d, c, d)
        edge(c, d, c, b)
        edge(c, b, a, b)
        break
      case 'fib':
        for (const r of [0, 0.236, 0.382, 0.5, 0.618, 0.786, 1]) {
          const Y = b + (d - b) * r
          edge(a, Y, c, Y)
          label(OX.num(r * 100, 1) + '%', Math.min(a, c) + 4, Y - 9, col)
        }
        break
      case 'ray': {
        const k = Math.max(1, ((w + height) * 3) / Math.max(1, Math.hypot(c - a, d - b)))
        edge(a, b, a + (c - a) * k, b + (d - b) * k)
        break
      }
      case 'text':
        label(s.text, a, b - 12, col)
        edge(a, b, a + ctx.measureText(s.text).width, b)
        break
      case 'measure':
        edge(a, b, c, d)
        pill(
          sign((s.b.v / s.a.v - 1) * 100) +
            '% · ' +
            OX.num(Math.round(Math.abs(s.b.t - s.a.t))) +
            ' ' +
            T('sec'),
          clamp(c, 0, w - 122),
          d - 14,
          col,
          '#101010',
        )
        break
      default:
        edge(a, b, c, d)
    }
    if (selectedShape === s)
      for (const pt of [s.a, s.b].filter(Boolean)) {
        ctx.beginPath()
        ctx.arc(x(pt.t), y(pt.v), 5, 0, 2 * Math.PI)
        ctx.fillStyle = col
        ctx.fill()
      }
  }
}
function drawingAction(d) {
  if (d.pen) {
    cancelTool()
    pen = d.pen
    modeBar()
    dialog.close()
  }
  if (d.action === 'cancelTool') cancelTool()
  if (d.action === 'deleteShape') {
    deleteShape()
    dialog.close()
  }
  if (d.selectShape != null) {
    selectedShape = shapes[d.selectShape]
    modeBar()
    openPanel('editShape')
  }
  if (d.shapeAction) {
    if (d.shapeAction === 'clear') {
      snapshot()
      shapes = []
      cancelTool()
      storeDrawings()
    } else drawingHistory(d.shapeAction)
    redrawPanel()
  }
}