'use strict'
const { z } = require('zod')
const { connect, identity, fail } = require('./_payments/db')
const { catalog, change, favorite, id, parse } = require('./_payments/catalog')
const requests = require('./_payments/requests')

const returns = require('./_payments/returns')
const adminActions = new Set([
  'adminBalances','returnQueue','returnDecision','bindSource',
  'manage', 'recipient', 'recipientDraft', 'depositLimits',
  'wallet',
  'save',
  'reorder',
  'records',
  'inspect',
  'decide',
  'telegram',
  'toggle',
  'retry',
  'preview',
  'audit',
])
module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  const reply = (data) => res.status(200).json(data)
  try {
    const get = req.method === 'GET'
    if (!get) {
      if (req.method !== 'POST') fail('method', 405)
      if (
        !['https://oxinvo.com', 'https://www.oxinvo.com'].includes(req.headers.origin) ||
        req.headers['x-ox'] !== '1' ||
        req.headers['content-type']?.split(';')[0] !== 'application/json'
      )
        fail('denied', 403)
      if (!req.body || JSON.stringify(req.body).length > 164000) fail('invalid', 422)
    }
    const b = get ? req.query : req.body,
      action = b.action,
      admin = adminActions.has(action)
    if (typeof action !== 'string') fail('invalid')
    const user = await identity(req, admin, action === 'catalog' || action === 'image')
    const pool = await connect()
    if (get)
      switch (action) {
        case 'catalog':
        case 'manage':
          return reply(await catalog(pool, user, admin))
        case 'adminBalances':
          return reply(await require('./_payments/balances').adminBalances(pool,req.query))
        case 'spotState':
          return reply(await require('./_payments/spot').state(pool,user))
        case 'balance':
          return reply(await returns.balance(pool,user))
        case 'returnQueue':
        case 'myReturns':
          return reply(await returns.list(pool,admin?null:user,b))
        case 'statement':
          await requests.expire(pool)
          return reply(await returns.statement(pool,user,b))
        case 'history':
        case 'records':
          return reply(await requests.history(pool, admin ? null : user, b))
        case 'request':
        case 'inspect':
          return reply(await requests.detail(pool, parse(id, b.id), admin ? null : user))
        case 'audit':
          return reply(
            (
              await pool.query(
                'SELECT seq,at,actor,event,detail FROM ox_azn_events WHERE request IS NULL ORDER BY seq DESC LIMIT 100',
              )
            ).rows,
          )
        case 'image': {
          const logo = (await pool.query('SELECT png FROM ox_azn_logos WHERE id=$1', [parse(id, b.id)]))
            .rows[0]
          if (!logo) fail('missing', 404)
          res.setHeader('Content-Type', 'image/png')
          res.setHeader('Cache-Control', 'public, max-age=86400, immutable')
          return res.status(200).end(logo.png)
        }
        default:
          fail('invalid')
      }
    switch (action) {
      case 'spotQuote':
      case 'spotOrder':
      case 'spotCheck':
        return reply(await require('./_payments/spot').handle(pool,user,b))
      case 'bindSource': return reply(await returns.bindSource(b))
      case 'withdraw':
        return reply(await returns.submit(user,b))
      case 'cancelReturn':
      case 'returnDecision':
        return reply(await returns.move(admin?null:user,b))
      case 'depositLimits':
        await require('./_payments/catalog').limits(b)
        return reply(await catalog(pool,user,true))
      case 'recipientDraft':
        return reply(await require('./_payments/recipient').loadDraft(pool,b))
      case 'recipient': {
        const operation=await require('./_payments/recipient').save(b)
        return reply({...await catalog(pool,user,true),operation})
      }
      case 'wallet':
        await require('./_payments/wallets').saveWallet(b,require('./_payments/catalog').networks)
        return reply(await catalog(pool,user,true))
      case 'save':
      case 'reorder':
        await change(b)
        return reply(await catalog(pool, user, true))
      case 'favorite':
        return reply(await favorite(pool, user, b))
      case 'create':
        return reply(await requests.detail(pool, await requests.create(user, b), user))
      case 'update':
      case 'decide': {
        const input = parse(
          z.strictObject({
            action: z.literal(action),
            id,
            ...(admin && b.status==='approved' ? {reference:z.string().trim().max(66), source:z.string().trim().max(52)}:{}),
            ...(!admin && b.status==='pending'?{txid:z.string().max(66).optional()}:{}),
            status: z.enum(admin ? ['under_review', 'approved', 'rejected'] : ['pending', 'cancelled']),
          }),
          b,
        )
        await requests.move(pool, admin ? 'admin' : 'customer', input.id, input.status, admin ? null : user, input)
        return reply(await requests.detail(pool, input.id, admin ? null : user))
      }
      default:
        fail('invalid')
    }
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ error: 'duplicate' })
    if (!e.reason) console.error('payments: unavailable', String(e.code || e.name).slice(0, 32))
    return res.status(e.http || 503).json({ error: e.reason || 'service' })
  }
}
