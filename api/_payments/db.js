'use strict'
const { Pool } = require('pg')
const { readFileSync } = require('node:fs')
const { join } = require('node:path')
const { createHash } = require('node:crypto')
const hash = (value) => createHash('sha256').update(value).digest('hex')
const fail = (code, status = 400) => {
  throw Object.assign(new Error(code), { reason: code, http: status })
}
let pool, ready
function database() {
  if (!pool) {
    const url = new URL(process.env.DATABASE_URL_DATABASE_URL || process.env.DATABASE_URL)
    for (const p of ['sslmode', 'channel_binding', 'sslrootcert', 'sslcert', 'sslkey'])
      url.searchParams.delete(p)
    pool = new Pool({
      connectionString: url.href,
      ssl: { rejectUnauthorized: true },
      max: 4,
      connectionTimeoutMillis: 8000,
      idleTimeoutMillis: 10000,
      allowExitOnIdle: true,
    })
    pool.on('error', () => console.error('payments: database disconnected'))
  }
  return pool
}
async function transaction(run) {
  const client = await database().connect()
  try {
    await client.query('BEGIN')
    const result = await run(client)
    await client.query('COMMIT')
    return result
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}
async function migrate() {
  await transaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock(859024106)')
    await c.query(
      'CREATE TABLE IF NOT EXISTS ox_azn_migrations(name text PRIMARY KEY, applied timestamptz DEFAULT now())',
    )
    for (const name of ['001_manual.sql','002_wallet_directory.sql','003_credits.sql','004_returns.sql','005_currencies.sql','006_manual_funding.sql','007_deposit_limits.sql','008_broker.sql']) {
      if ((await c.query('SELECT 1 FROM ox_azn_migrations WHERE name=$1', [name])).rowCount) continue
      await c.query(readFileSync(join(process.cwd(), 'api/_payments/migrations', name), 'utf8'))
      await c.query('INSERT INTO ox_azn_migrations(name) VALUES($1)', [name])
    }
  })
}
async function connect() {
  if (!ready)
    ready = migrate().catch((e) => {
      ready = null
      throw e
    })
  await ready
  return database()
}
// Match the existing auth endpoint. A member session (even owner email) never grants admin rights.
async function identity(req, admin = false, optional = false) {
  const cookies = Object.fromEntries((req.headers.cookie || '').split(/; */).map((s) => s.split('=')))
  if (admin) {
    const owner = (process.env.OX_ADMIN_EMAIL || '').trim().toLowerCase(),
      token = cookies['__Host-oxadmin']
    const validOwner =
      owner.length <= 254 &&
      /^[a-z0-9_+.'%-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(owner) &&
      !owner.includes('..')
    if (process.env.VERCEL_ENV !== 'production' || !validOwner || !token) fail('denied', 401)
    const key = 'admin:' + hash(owner)
    if (
      !(
        await database().query(
          'SELECT 1 FROM ox_admin_access WHERE owner_key=$1 AND session_digest=$2 AND expires>now()',
          [key, hash(token)],
        )
      ).rowCount
    )
      fail('denied', 401)
    return { actor: 'admin' }
  }
  const token = cookies['__Host-oxsession']
  const member =
    token &&
    (
      await database().query(
        'SELECT u.id,u.member_no FROM ox_login_users u JOIN ox_login_sessions s ON u.id=s.uid WHERE s.digest=$1 AND s.expires>now()',
        [hash(token)],
      )
    ).rows[0]
  if (!member && !optional) fail('login', 401)
  return member || null
}
// Serialize both posting directions by reference. Under READ COMMITTED the lookup
// must run after the lock statement so it can see a just-committed decision.
async function checkBankReference(c,hash){
  await c.query('SELECT pg_advisory_xact_lock(17015, hashtext($1))',[hash])
  const used=await c.query(`SELECT 1 FROM ox_azn_requests WHERE bank_reference_hash=$1
    UNION ALL SELECT 1 FROM ox_azn_returns WHERE receipt_hash=$1 LIMIT 1`,[hash])
  if(used.rowCount)fail('duplicate',409)
}
module.exports = { checkBankReference, connect, database, migrate, transaction, identity, fail }
