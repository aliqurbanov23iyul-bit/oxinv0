// Isolated test process. Only loopback PostgreSQL and stub transports, no application backdoors.
import { createRequire } from 'node:module'
import { createServer } from 'node:http'
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import EmbeddedPostgres from 'embedded-postgres'
import assert from 'node:assert/strict'
const require = createRequire(import.meta.url)
const secret = () => randomBytes(24).toString('hex')
const domain = 'https://oxinvo.com'
export async function lab() {
  const temp = await mkdtemp(join(tmpdir(), 'ox-sb-'))
  const port = await freePort(),
    password = secret()
  const pg = new EmbeddedPostgres({
    databaseDir: join(temp, 'db'),
    user: 'sandbox_test',
    password,
    port,
    authMethod: 'scram-sha-256',
    persistent: false,
    autoRehydrateSymlinks: true,
    initdbFlags: ['--locale=C', '--encoding=UTF8'],
    postgresFlags: ['-h', '127.0.0.1', '-c', 'unix_socket_directories='],
    onLog: () => {},
  })
  await pg.initialise()
  await pg.start()
  const db = require('pg'),
    Pool = db.Pool,
    pools = [],
    closed = []
  db.Pool = class extends Pool {
    constructor() {
      super({
        user: 'sandbox_test',
        password,
        host: '127.0.0.1',
        port,
        database: 'postgres',
        ssl: false,
        max: 8,
      })
      pools.push(this)
      // Pool.end() can resolve before idle sockets close. Wait for each client before stopping Postgres.
      this.on('connect', (client) => closed.push(new Promise((resolve) => client.once('end', resolve))))
    }
  }
  process.env.OX_CARD_STORAGE_KEY=randomBytes(32).toString('hex')
  const owner = 'owner@example.invalid'
  Object.assign(process.env, {
    VERCEL_ENV: 'production',
    OX_ADMIN_EMAIL: owner,
    DATABASE_URL_DATABASE_URL: 'postgres://localhost/postgres',
    OX_TELEGRAM_TOKEN: secret(),
    OX_TELEGRAM_ADMIN_ID: '12345678',
    OX_TELEGRAM_WEBHOOK_SECRET: secret(),
    RESEND_API_KEY: secret(),
    GOOGLE_CLIENT_ID: secret(),
  })
  const google = require('google-auth-library')
  let googleProfile
  google.OAuth2Client.prototype.verifyIdToken = async ({ audience }) => {
    assert.equal(audience, process.env.GOOGLE_CLIENT_ID)
    return { getPayload: () => googleProfile }
  }
  const originalFetch = global.fetch,
    mail = [],
    messages = []
  const state = { failDelivery: false }
  global.fetch = async (url, opts) => {
    if (String(url).startsWith('http://127.0.0.1:')) return originalFetch(url, opts)
    const data = JSON.parse(opts.body)
    if (url === 'https://api.resend.com/emails') {
      mail.push(data)
      return Response.json({ ok: true })
    }
    if (url.startsWith('https://api.telegram.org/bot' + process.env.OX_TELEGRAM_TOKEN + '/')) {
      if (state.failDelivery) return Response.json({ ok: false }, { status: 503 })
      messages.push({ api: url.split('/').pop(), data })
      return Response.json({ ok: true, result: { message_id: messages.length } })
    }
    throw Error('Unexpected external request')
  }
  const endpoints = {
    '/api/auth': require('../api/auth.js'),
    '/api/payments': require('../api/payments.js'),
    '/api/deriv/callback': require('../api/deriv/callback.js'),
  }
  const pool = new db.Pool()
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost'),
        name = url.pathname,
        api = endpoints[name]
      if (Object.hasOwn(endpoints, name)) {
        const chunks = []
        for await (const chunk of req) chunks.push(chunk)
        req.body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : null
        req.query = Object.fromEntries(url.searchParams)
        if (req.headers.origin === base) req.headers.origin = name==='/api/deriv/callback'?'https://www.oxinvo.com':domain
        res.status = (code) => {
          res.statusCode = code
          return res
        }
        res.json = (o) => {
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(o))
        }
        return await api(req, res)
      }
      const path =
        name === '/'
          ? '/index.html'
          : name.endsWith('/')
            ? name + 'index.html'
            : name.includes('.')
              ? name
              : name + '.html'
      const type = {
        html: 'text/html; charset=utf-8',
        js: 'text/javascript',
        css: 'text/css',
        svg: 'image/svg+xml',
        png: 'image/png',
        webp: 'image/webp',
        woff2: 'font/woff2',
        ico: 'image/x-icon',
      }[path.split('.').at(-1)]
      if (!type || !/^\/(?:az\/|en\/|tr\/|payments\/|assets\/|admin-v1\/(?:icons\/)?)?[\w.-]+$/.test(path))
        throw Error()
      const file = await readFile('.' + path)
      res.writeHead(200, { 'Content-Type': type }).end(file)
    } catch {
      res.writeHead(404).end()
    }
  })
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = 'http://127.0.0.1:' + server.address().port
  async function request(path, { body, cookie = '', headers = {} } = {}) {
    const r = await originalFetch(base + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Cookie: cookie,
        Origin: domain,
        'X-OX': '1',
        'Content-Type': 'application/json',
        ...headers,
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    const data = r.headers.get('content-type')?.includes('image/')
      ? Buffer.from(await r.arrayBuffer())
      : await r.json()
    return { data, status: r.status, cookie: r.headers.getSetCookie()[0]?.split(';')[0] }
  }
  const auth = (body, cookie) => request('/api/auth', { body, cookie })
  const api = (action, cookie, params = {}, post = false) =>
    request('/api/payments' + (post ? '' : '?' + new URLSearchParams({ action, ...params })), {
      body: post ? { action, ...params } : undefined,
      cookie,
    })
  const post = (action, cookie, params) => api(action, cookie, params, true)
  async function signup(email, admin = false) {
    const pw = secret(),
      username = 'admin',
      purpose = 'signup'
    const start = await auth(admin ? { action: 'adminSend', username } : { action: 'send', email, purpose })
    assert.equal(start.status, 200, JSON.stringify(start.data))
    const code = mail.at(-1).text.split('\n')[3]
    const r = await auth({
      action: admin ? 'adminSet' : 'verify',
      username,
      email,
      purpose,
      firstName: 'Test',
      lastName: 'Sandbox',
      ticket: start.data.ticket,
      code,
      password: pw,
    })
    assert.equal(r.status, 200, JSON.stringify(r.data))
    const session = admin ? await auth({ action: 'adminLogin', username, password: pw }) : r
    assert.equal(session.status, 200)
    return { cookie: session.cookie, password: pw, email }
  }
  async function close() {
    server.close()
    server.closeAllConnections()
    await Promise.all(pools.map((p) => p.end()))
    await Promise.all(closed)
    await pg.stop()
    await rm(temp, { recursive: true, force: true })
    db.Pool = Pool
    global.fetch = originalFetch
  }
  try {
    const customer = await signup('test@example.invalid'),
      admin = await signup(owner, true)
    return {
      base,
      api,
      post,
      request,
      auth,
      signup,
      customer,
      admin,
      pool,
      mail,
      messages,
      state,
      close,
      google: (p) => {
        googleProfile = p
      },
    }
  } catch (e) {
    await close()
    throw e
  }
}
async function freePort() {
  const s = createServer()
  s.listen(0, '127.0.0.1')
  await once(s, 'listening')
  const port = s.address().port
  s.close()
  await once(s, 'close')
  return port
}
