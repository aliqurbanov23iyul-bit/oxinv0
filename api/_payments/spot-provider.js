'use strict'
// Only the server knows the broker credentials. No wallet data or browser quotes
// are used to invent a fill. The owner can adapt these three operations.
const { z } = require('zod')
const { fail } = require('./db')
const token = z.string().regex(/^[A-Za-z0-9._:-]{1,160}$/)
const money = z.int().min(1).max(100000000)
const size = z.int().positive()
const terms = {
  cents: money, units: size, fee: z.int().nonnegative(), quoteId: token, expiresMs: size
}
function config() {
  if (process.env.OX_SPOT_ENABLED !== '1' || !process.env.OX_SPOT_TOKEN) return null
  try {
    const url = new URL(process.env.OX_SPOT_URL)
    if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash) return null
    const base = url.href.replace(/\/+$/, '')
    return { base, authorization: 'Bearer ' + process.env.OX_SPOT_TOKEN }
  } catch { return null }
}
async function send(cfg, method, body, schema) {
  if (!cfg) fail('spotOffline', 503)
  try {
    const r = await fetch(cfg.base + '/' + method, {
      method: 'POST', redirect: 'error', cache: 'no-store',
      headers: { 'Content-Type': 'application/json', Authorization: cfg.authorization,
        'Idempotency-Key': method + '-' + body.orderId },
      signal: AbortSignal.timeout(6500), body: JSON.stringify(body)
    })
    if (!r.ok) throw Error()
    return schema.parse(await r.json())
  } catch { fail('spotUnavailable', 503) }
}
const request = (o) => ({
  orderId: o.id, accountId: o.uid, asset: o.asset, side: o.side, currency: 'AZN'
})
const echo = (object) => Object.fromEntries(Object.entries(object).map(([k,v]) => [k,z.literal(v)]))
async function quote(cfg, order, amount) {
  const identity = request(order)
  const q = await send(cfg, 'quote', {
    ...identity, [order.side === 'buy' ? 'cents' : 'units']: amount
  }, z.object({ ...echo(identity), ...terms, status: z.literal('quoted') }))
  if (q.fee >= q.cents || (order.side === 'buy' ? q.cents : q.units) !== amount ||
      q.expiresMs < Date.now() + 1000 || q.expiresMs > Date.now() + 120000) fail('spotInvalidQuote', 409)
  return q
}
async function result(cfg, order, place) {
  if (!cfg || cfg.base !== order.provider) fail('spotOffline', 503)
  const body = { ...request(order), quoteId: order.quote, cents: order.cents,
    fee: order.fee, units: Number(order.units), expiresMs: order.expires.getTime() }
  const expected = echo(body)
  return send(cfg, place ? 'execute' : 'status', body, z.discriminatedUnion('status', [
    z.object({ ...expected, status: z.literal('filled'), receipt: token }),
    z.object({ ...expected, status: z.literal('pending') }),
    z.object({ ...expected, status: z.literal('rejected') })
  ]))
}
module.exports = { config, quote, result }
