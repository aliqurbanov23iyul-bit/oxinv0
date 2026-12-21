'use strict'
const { z } = require('zod')
const { PNG } = require('pngjs')
const { fail, transaction } = require('./db')
const networks = {
  USDT: ['TRC20', 'BEP20', 'ERC20', 'Solana', 'TON'],
  USDC: ['Ethereum', 'Solana', 'Base'],
  BTC: ['Bitcoin'],
  ETH: ['Ethereum', 'Base'],
  SOL: ['Solana'],
  BNB: ['BEP20'],
  LTC: ['Litecoin'],
  TRX: ['TRON'],
  DOGE: ['Dogecoin'],
  XRP: ['XRP Ledger'],
  TON: ['TON'],
}
const logos = ['card', 'google', ...Object.keys(networks).map((x) => x.toLowerCase())]
const id = z.uuid(),
  revision = z.int().positive()
const locale = (n) =>
  z
    .string()
    .trim()
    .min(1)
    .max(n)
    .regex(/^[^<>\p{Cc}\p{Cf}]+$/u)
const labels = (n) => z.strictObject({ az: locale(n), tr: locale(n), en: locale(n) })
const schema = z
  .strictObject({
    id: id.optional(),
    kind: z.enum(['crypto', 'wallet', 'card']),
    asset: z.string().regex(/^[A-Z0-9_-]{1,20}$/),
    title: labels(48),
    description: labels(150),
    network: z.string().max(24),
    logo: z.union([
      z.enum(logos),
      id,
      z
        .string()
        .max(160000)
        .regex(/^data:image\/png;base64,[A-Za-z0-9+/]+=*$/),
    ]),
    enabled: z.boolean(),
    recommended: z.boolean(),
    minimum: z.int().min(1).max(100000000),
  })
  .refine((m) => (m.kind === 'crypto' ? networks[m.asset]?.includes(m.network) : m.network === ''))
const parse = (schema, value) => {
  const result = schema.safeParse(value)
  if (!result.success) fail('invalid', 422)
  return result.data
}
const fields = 'id,kind,asset,network,title,description,logo,minimum,enabled,recommended,position'
async function catalog(pool, user, admin) {
  // A single statement keeps ordering and the optimistic revision in the same snapshot.
  const data = (
    await pool.query(
      `SELECT revision,receiving_card,usdt_minimum AS "usdtMinimum",
 COALESCE((SELECT jsonb_agg(w) FROM ox_wallet_directory w WHERE visible OR $1),'[]') AS wallets,
 COALESCE((SELECT jsonb_agg(m ORDER BY position,id) FROM ox_azn_methods m WHERE enabled OR $1),'[]') AS methods,
 COALESCE((SELECT jsonb_agg(method) FROM ox_azn_favorites WHERE uid=$2),'[]') AS favorites
 FROM ox_azn_config`,
      [admin, user?.id || null],
    )
  ).rows[0]
  data.wallets = require('./wallets').present(data.wallets,networks,admin)
  const directory = require('./recipient')
  const {cards,draft} = directory.directory(data.receiving_card)
  const target = cards.find(c=>c.enabled)
  delete data.receiving_card
  const funding=require('./funding')
  data.usdt = data.wallets.filter(m=>m.asset==='USDT' && funding.networks.includes(m.network) && m.accepting).map(m=>m.network)
  data.configured = !!target
  if(admin && target) data.last4 = target.number.slice(-4)
  if (admin) Object.assign(data, { networks, logos, cardLimit:directory.limit, draft:draft?.reason, cards:cards.map(({number,enabled,draft})=>({last4:number.slice(-4),enabled,draft:draft?.reason})) })
  else data.signed = Boolean(user)
  return data
}
async function limits(body){
  const input=parse(z.strictObject({
    action:z.literal('depositLimits'),revision,usdtMinimum:z.int().min(1).max(99999999),
    methods:z.array(z.strictObject({id,minimum:z.int().min(1).max(100000000)})).max(500)
  }),body)
  if(new Set(input.methods.map(m=>m.id)).size!==input.methods.length)fail('invalid',422)
  await transaction(async c=>{
    const update=await c.query('UPDATE ox_azn_config SET usdt_minimum=$1, revision=revision+1 WHERE revision=$2',[input.usdtMinimum,input.revision])
    if(!update.rowCount)fail('stale',409)
    const result=await c.query(`UPDATE ox_azn_methods m SET minimum=p.minimum
      FROM jsonb_to_recordset($1::jsonb) AS p(id uuid,minimum integer)
      WHERE m.id=p.id AND m.kind='card' AND m.asset='AZN'`,[JSON.stringify(input.methods)])
    if(result.rowCount!==input.methods.length)fail('invalid',422)
    await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin','catalog.limits',$1)",
      [{...input,revision:input.revision+1}])
  })
}
async function storeLogo(c, value) {
  if (!value.startsWith('data:')) {
    if (!logos.includes(value) && !(await c.query('SELECT 1 FROM ox_azn_logos WHERE id=$1', [value])).rowCount)
      fail('image', 422)
    return value
  }
  let safe
  try {
    const b = Buffer.from(value.split(',')[1], 'base64')
    if (b.length > 119000 || b.readUInt32BE(16) > 192 || b.readUInt32BE(20) > 192) throw Error()
    const pic = PNG.sync.read(b, { checkCRC: true })
    if (pic.width < 16 || pic.height < 16) throw Error()
    safe = PNG.sync.write(pic)
    if (safe.length > 120000) throw Error()
  } catch {
    fail('image', 422)
  }
  return (await c.query('INSERT INTO ox_azn_logos(png) VALUES($1) RETURNING id', [safe])).rows[0].id
}
async function change(body) {
  if(body.action==='save' && (body.method?.kind!=='card' || body.method.asset!=='AZN')) fail('invalid')
  const order = body.action === 'reorder'
  const input = parse(
    order
      ? z.strictObject({ action: z.literal('reorder'), revision, ids: z.array(id).min(1).max(500) })
      : z.strictObject({ action: z.literal('save'), revision, method: schema }),
    body,
  )
  await transaction(async (c) => {
    const updated = await c.query(
      'UPDATE ox_azn_config SET revision=revision+1 WHERE revision=$1 RETURNING revision',
      [input.revision],
    )
    if (!updated.rowCount) fail('stale', 409)
    let detail
    if (order) {
      const { ids } = input
      const result = await c.query(
        `UPDATE ox_azn_methods m SET position=s.n FROM unnest($1::uuid[]) WITH ORDINALITY AS s(id,n) WHERE m.id=s.id`,
        [ids],
      )
      if (
        result.rowCount !== ids.length ||
        (await c.query('SELECT count(*)::int n FROM ox_azn_methods')).rows[0].n !== ids.length
      )
        fail('stale', 409)
      detail = { ids }
    } else {
      const m = input.method
      m.logo = await storeLogo(c, m.logo)
      const params = [
        m.kind,
        m.asset,
        m.network,
        m.title,
        m.description,
        m.logo,
        m.minimum,
        m.enabled,
        m.recommended,
      ]
      const row = m.id
        ? await c.query(
            `UPDATE ox_azn_methods SET (kind,asset,network,title,description,logo,minimum,enabled,recommended)=($1,$2,$3,$4,$5,$6,$7,$8,$9) WHERE id=$10 RETURNING id`,
            [...params, m.id],
          )
        : await c.query(
            `INSERT INTO ox_azn_methods(kind,asset,network,title,description,logo,minimum,enabled,recommended,position)
     SELECT $1,$2,$3,$4,$5,$6,$7,$8,$9,1+count(*) FROM ox_azn_methods HAVING count(*)<500 RETURNING id`,
            params,
          )
      if (!row.rowCount) fail('invalid', 422)
      detail = { ...m, id: row.rows[0].id }
    }
    await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin',$1,$2)", [
      'catalog.' + body.action,
      { ...detail, revision: input.revision + 1 },
    ])
  })
}
async function favorite(pool, user, b) {
  const { method, on } = parse(
    z.strictObject({ action: z.literal('favorite'), method: id, on: z.boolean() }),
    b,
  )
  if (on)
    await pool.query(
      'INSERT INTO ox_azn_favorites(uid,method) SELECT $1,id FROM ox_azn_methods WHERE enabled AND id=$2 ON CONFLICT DO NOTHING',
      [user.id, method],
    )
  else await pool.query('DELETE FROM ox_azn_favorites WHERE uid=$1 AND method=$2', [user.id, method])
  return { ok: true }
}
module.exports = { limits, networks, catalog, change, favorite, fields, id, parse, logos }
