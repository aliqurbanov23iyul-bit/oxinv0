'use strict'
const { randomUUID } = require('node:crypto')
const { z } = require('zod')
const { transaction, fail } = require('./db')
const { parse } = require('./catalog')
const broker = require('./spot-provider')
const assets = ['BTC', 'ETH', 'SOL']
const quoteSchema = z.strictObject({
  action: z.literal('spotQuote'), asset: z.enum(assets), memberNo: z.string().regex(/^\d+$/),
  side: z.enum(['buy', 'sell']), amount: z.int().positive()
})
const orderSchema = z.strictObject({
  action: z.enum(['spotOrder', 'spotCheck']), id: z.uuid()
})
function summary(o) {
  return { id: o.id, asset: o.asset, side: o.side, cents: o.cents,
    units: Number(o.units), fee: o.fee, status: o.status,
    expiresMs: o.expires.getTime(), submitted: o.submitted, finished: o.finished }
}
async function state(pool, user) {
  const positions = await pool.query(`SELECT asset,sum(units)::text AS units
    FROM ox_spot_inventory WHERE uid=$1 GROUP BY asset`, [user.id])
  const orders = await pool.query(`SELECT * FROM ox_spot_orders WHERE uid=$1
    AND status<>'quoted' ORDER BY (status='pending') DESC,submitted DESC LIMIT 12`, [user.id])
  return { enabled: !!broker.config(), memberNo: String(user.member_no), currency: 'AZN',
    holdings: Object.fromEntries(positions.rows.map(p => [p.asset,p.units])),
    orders: orders.rows.map(summary) }
}
// Submit and withdraw use the same account lock. Never keep it across HTTP.
async function lock(c, user) {
  await c.query('SELECT pg_advisory_xact_lock($1::bigint)', [user.member_no])
}
async function sources(c, uid, asset, buying) {
  return (await c.query(buying ?
    `SELECT a.request AS credit, a.available AS amount FROM ox_azn_available a
     JOIN ox_azn_requests d ON d.id=a.request WHERE a.uid=$1 AND a.available>0
     AND d.verified_source IS NOT NULL ORDER BY a.credited_at,a.request` :
    `SELECT i.credit, i.units AS amount FROM ox_spot_inventory i
     JOIN ox_azn_credits c ON c.request=i.credit
     WHERE i.uid=$1 AND i.asset=$2 AND i.units>0 ORDER BY c.credited_at,i.credit`,
    buying ? [uid] : [uid,asset])).rows
}
async function preview(pool,user,b,cfg) {
  if (!cfg) fail('spotOffline',503)
  if (b.memberNo !== String(user.member_no)) fail('login',401)
  const buying = b.side === 'buy'
  if (buying && b.amount > 100000000) fail('invalid',422)
  const lots = await sources(pool,user.id,b.asset,buying)
  if (lots.reduce((n,r) => n+BigInt(r.amount),0n) < BigInt(b.amount)) fail('insufficient',409)
  // Only unconfirmed, expired quotes can be pruned. Never delete order history.
  await pool.query("DELETE FROM ox_spot_orders WHERE uid=$1 AND status='quoted' AND expires < now()-interval '1 day'",[user.id])
  const id = randomUUID()
  const q = await broker.quote(cfg,{id,uid:user.id,asset:b.asset,side:b.side},b.amount)
  const res = await pool.query(`INSERT INTO ox_spot_orders
    (id,uid,asset,side,cents,units,fee,provider,quote,expires)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
    [id,user.id,b.asset,b.side,q.cents,q.units,q.fee,cfg.base,q.quoteId,new Date(q.expiresMs)])
  return summary(res.rows[0])
}
async function allocate(c,o) {
  const buy = o.side === 'buy'
  const total = BigInt(buy ? o.cents : o.units), output = BigInt(buy ? o.units : o.cents)
  let used = 0n
  // Cumulative integer allocation preserves both totals without float rounding.
  for (const row of await sources(c,o.uid,o.asset,buy)) {
    const left = total-used
    const part = BigInt(row.amount) < left ? BigInt(row.amount) : left
    const value = (used+part)*output/total - used*output/total
    await c.query('INSERT INTO ox_spot_parts(trade,credit,cents,units) VALUES($1,$2,$3,$4)',
      [o.id,row.credit,buy ? part : value,buy ? value : part])
    used += part
    if (used === total) return
  }
  fail('insufficient',409)
}
async function find(c, user, id) {
  const o = (await c.query('SELECT * FROM ox_spot_orders WHERE uid=$1 AND id=$2 FOR UPDATE',
    [user.id,id])).rows[0]
  if (!o) fail('missing',404)
  return o
}
async function handle(pool,user,body) {
  const cfg = broker.config()
  if (body.action === 'spotQuote') return preview(pool,user,parse(quoteSchema,body),cfg)
  const b = parse(orderSchema,body)
  const { o, place } = await transaction(async c => {
    await lock(c,user)
    const prior = await find(c,user,b.id)
    if (prior.status !== 'quoted') return {o:prior,place:false}
    if (b.action !== 'spotOrder') fail('conflict',409)
    if (!cfg || cfg.base !== prior.provider) fail('spotOffline',503)
    if ((await c.query("SELECT 1 FROM ox_spot_orders WHERE uid=$1 AND status='pending' LIMIT 1",
      [user.id])).rowCount) fail('spotPending',409)
    await allocate(c,prior)
    const updated = await c.query(`UPDATE ox_spot_orders SET status='pending',submitted=clock_timestamp()
      WHERE id=$1 AND expires > clock_timestamp() + interval '500 milliseconds' RETURNING *`, [prior.id])
    if (!updated.rowCount) fail('spotExpired',409)
    return {o:updated.rows[0],place:true}
  })
  if (o.status !== 'pending' || (!place && b.action === 'spotOrder')) return summary(o)
  // After a timeout delivery is unknown. Keep funds held; only query by the original ID.
  let result
  try { result = await broker.result(cfg,o,place) }
  catch { return summary(o) }
  if (result.status === 'pending') return summary(o)
  return transaction(async c => {
    await lock(c,user)
    const current = await find(c,user,o.id)
    if (current.status !== 'pending') return summary(current)
    const settled = await c.query(`UPDATE ox_spot_orders SET status=$2,receipt=$3,finished=clock_timestamp()
      WHERE id=$1 RETURNING *`, [o.id,result.status,result.receipt ?? null])
    return summary(settled.rows[0])
  })
}
module.exports = {state,handle}
