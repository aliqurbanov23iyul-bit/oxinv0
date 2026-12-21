import { chromium } from 'playwright-core'
import { lab } from './lab.mjs'
import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { PNG } from 'pngjs'
import jsQR from 'jsqr'
const executablePath =
  process.env.CHROMIUM_PATH || ['/usr/bin/chromium', '/usr/bin/google-chrome'].find((x) => existsSync(x))
const browser = await chromium.launch({ executablePath, args: ['--disable-dev-shm-usage', '--disable-gpu'] })
process.env.OX_RECEIVING_CARD='4242424242424242'; process.env.OX_RECEIVING_NAME='TEST RECIPIENT'; const l = await lab()
const folder = process.env.SHOTS === '1' ? 'docs/payments/screenshots' : '.qa/payments'
await mkdir('.qa', { recursive: true })
await mkdir(folder, { recursive: true })
const ctx = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  timezoneId: 'Asia/Baku',
  hasTouch: true,
  permissions: ['clipboard-read', 'clipboard-write'],
})
const errors = []
await ctx.route('**/*', (r) =>
  r.request().url().startsWith(l.base) || !r.request().url().startsWith('http') ? r.continue() : r.abort(),
)
await ctx.route('**/api/quotes?*',route=>route.fulfill({json:{trades:[],candles:[]}}))
const p = await ctx.newPage(),
  a = await ctx.newPage()
for (const page of [a, p]) {
  page.setDefaultTimeout(8500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('response', (r) => {
    if (r.status() >= 400 && r.url().startsWith(l.base) && !r.url().includes('/api/auth?action=admin'))
      errors.push([r.status(), r.url()])
  })
}
const size = (page, width, height = width <= 430 ? Math.round(width * 2.12) : width === 768 ? 1024 : 900) =>
  page.setViewportSize({ width, height })
const wait = (page, sel) => page.locator(sel).first().waitFor({ state: 'visible' })
const press = (page, sel) => page.locator(sel).first().click()
const tab = (name) => press(p, '[data-tab="' + name + '"]')
const op = (name) => press(p, '[data-op="' + name + '"]')
const count = async (n) =>
  p.waitForFunction((n) => document.querySelectorAll('[data-select]').length === n, n)
const pause = async (page) => {
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(350)
}
async function photo(page, name) {
  await page.mouse.move(1, 1)
  await pause(page)
  await page.screenshot({ path: folder + '/' + name + '.png', animations: 'disabled' })
}
async function fits(page, stage) {
  const issues = await page.evaluate(() => {
    const problems = []
    if (document.querySelector('dialog[open] #ox-pay')) {
      const mode = document.querySelector('#drawerTitle [data-environment="manual"]')
      const labels = { az: 'Əl ilə yoxlama', tr: 'Manuel kontrol', en: 'Manual review' }
      if (!mode || mode.textContent !== labels[document.documentElement.lang] || !mode.offsetWidth)
        problems.push('Missing manual review label')
    }
    for (const el of document.querySelectorAll(
      'html,dialog[open],dialog[open]:has(#ox-pay) .drawerHead,#ox-pay,.op-proof,.op-entry,.op-choices,.op-bar,.op-results,.op-foot,.op-money,.ox-chain,.ox-address,.ox-send,.ox-address code,.ox-digits,.ox-bank,.ox-ledger,.ox-row,.ox-receipt,.ox-out-grid,.return-form,.op-top,.op-heading,.pm-admin,.pm-panel,.pm-method,.pm-editor,.pm-record,.pm-transaction,.pm-tg,.pm-preview,.op-ref',
    )) {
      if (!el.clientWidth) continue
      if (el.scrollWidth > el.clientWidth + 1)
        problems.push([el.id || el.className || el.tagName, el.clientWidth, el.scrollWidth])
    }
    for (const img of document.querySelectorAll('.op-logo img,.op-qr img'))
      if (img.complete && !img.naturalWidth) problems.push(img.src.slice(0, 80))
    return problems
  })
  assert.deepEqual(
    issues,
    [],
    stage + ' ' + JSON.stringify(page.viewportSize()) + ' ' + JSON.stringify(issues),
  )
}
async function pay(page) {
  if (await page.locator('.deposit').isVisible()) await page.click('.deposit')
  else {
    await page.tap('#balance')
    await page.tap('#accounts [data-panel=deposit]')
  }
  await wait(page, '[data-select]')
}
const allWidths = [320, 344, 360, 375, 390, 412, 430, 640, 768, 820, 900, 1024, 1280, 1440]
async function sweep(page, title, widths = allWidths) {
  for (const width of widths) {
    await size(page, width)
    await page.evaluate(
      () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
    )
    await fits(page, title)
  }
  console.log('PASS', title, widths.length, 'widths')
}
async function requestDecision(status) {
  await a.goto(l.base + '/admin#/transactions')
  await press(a, '[data-request]')
  await wait(a, '.pm-record')
  if (status === 'approved') {
    await a.getByRole('button', { name: 'Yoxlamaya götür', exact: true }).click()
    await a.locator('.pm-record').waitFor({ state: 'hidden' })
    await wait(p, '.op-under_review')
    await photo(p, '07-review')
    await press(a, '[data-request]')
  }
  await wait(a, '.pm-record')
  if(status==='approved')await size(a,360)
  await a.getByRole('button', { name: status === 'approved' ? 'Təsdiqlə' : 'Rədd et', exact: true }).click()
  if (status === 'approved') {
    const source=a.locator('input[name=origin]'), receipt=a.locator('input[name=receipt]')
    const approve=a.locator('[data-confirm=approved]')
    const rrn='QA000012TEST'
    await source.fill('SOURCE-001')
    await receipt.fill('RRN '+rrn)
    assert.equal(await receipt.inputValue(),rrn)
    assert(await approve.isEnabled())
    await source.fill(rrn)
    assert(await approve.isDisabled())
    await source.fill('SOURCE-001')
    await receipt.fill('RRN: 001234567890')
    assert.equal(await receipt.inputValue(),'001234567890')
    await receipt.fill('RRN001234')
    assert.equal(await receipt.inputValue(),'RRN001234')
    await receipt.fill(rrn)
    assert(await receipt.evaluate(el=>el.getBoundingClientRect().bottom<=window.innerHeight))
    await fits(a,'mobile bank reference')
    await photo(a,'rrn-mobile')
    await size(a,1440)
    assert(await approve.isEnabled())
  }
  await press(a, '[data-confirm=' + status + ']')
  await wait(p, '.op-' + status)
  assert.equal(await p.locator('.op-steps li').count(), status === 'approved' ? 4 : 3)
}
try {
  console.log('Chromium', browser.version())
  await p.goto(l.base + '/az/terminal')
  await pay(p)
  await press(p, '[data-select]')
  await wait(p, '.op-login a')
  assert.equal(await p.locator('[data-op=create]').count(), 0)
  await press(p, '.op-login a')
  await p.fill('#oxEmail', l.customer.email)
  await p.fill('#demoPass', l.customer.password)
  await p.click('.accessMain')
  await p.waitForURL('**/az/terminal')
  await p.waitForFunction(() => !!oxMember)
  const cash = await p.locator('#cash').textContent()
  await a.goto(l.base + '/admin#/methods')
  await a.fill('#pw', l.admin.password)
  await a.click('#submitBtn')
  await wait(a, '.pm-method [data-edit]')
  assert.equal(await a.locator('[data-edit]').count(), 1)
  await a.click('.pm-deck [data-replace]')
  await a.fill('input[name=number]','4000000000000002')
  await a.fill('input[name=owner]','TEST RECIPIENT')
  await a.check('.wallet-dir form input[type=checkbox]')
  a.once("dialog",d=>d.accept())
  await a.click('.wallet-dir form button[type=submit]')
  await wait(a,'.pm-deck b.green')
  await a.click('[data-add-card]')
  await a.fill('.pm-deck [name=number]','123')
  await a.check('.pm-deck input[type=checkbox]')
  await a.click('.pm-deck button[type=submit]')
  await wait(a,'[data-draft="-1"]')
  assert.equal(await a.locator('.pm-deck [data-slot]').count(),1)
  assert.equal(await a.locator('.pm-admin [role=alert]').count(),0)
  await a.reload()
  await wait(a,'[data-draft="-1"]')
  await a.locator('[data-draft="-1"] button').first().click()
  await wait(a,'.pm-deck [name=number]')
  assert.equal(await a.inputValue('.pm-deck [name=number]'),'123')
  await a.fill('.pm-deck [name=number]','4242 4242–4242 4242')
  await a.check('.pm-deck input[type=checkbox]')
  await a.click('.pm-deck button[type=submit]')
  await wait(a,'.pm-deck [data-slot="1"]')
  await a.fill('.pm-limits input:first-of-type >> nth=0','1,25')
  await a.fill('[name=limit-usdt]','10')
  await a.click('.pm-limits button')
  await a.waitForFunction(()=>document.querySelector('.pm-limits input')?.value==='1.25')
  await photo(a,'admin-cards')
  await size(a,360)
  await fits(a,'admin mobile')
  await photo(a,'admin-cards-small')
  await a.locator('.pm-limits').scrollIntoViewIfNeeded()
  await photo(a,'limits-small')
  await size(a,1440)
  await a.locator('.wallet-option').filter({hasText:'ERC20'}).filter({hasText:'USDT'}).first().click()
  await a.fill('.wallet-form input[type=text],.wallet-form input:not([type])','0x'+'1'.repeat(40))
  await a.locator('.wallet-form input[type=checkbox]').first().check()
  await a.locator('.wallet-form input[type=checkbox]').last().check()
  await a.click('.wallet-form button[type=submit]')
  await wait(a,'.wallet-option b.green')
  console.log('PASS guest, existing email sign-in and admin login')
  await pay(p)
  await press(p,'[data-select]')
  assert.match(await p.innerText('#op-min'),/1.25 AZN/)
  await p.fill('#op-amount','1.24')
  assert(await p.locator('[data-op=create]').isDisabled())
  await p.fill('#op-amount','65')
  await photo(p,'new-entry')
  await press(p,'[data-op=create]')
  await wait(p,'[data-op=pending]')
  assert.doesNotMatch(await p.innerText('#ox-pay'),/TEST RECIPIENT/)
  assert.equal((await p.innerText('.ox-digits')).replace(/\s/g,''),'4000000000000002')
  await sweep(p,'deposit')
  await photo(p,'new-card')
  await size(p,360)
  await photo(p,'new-mobile')
  await size(p,1440)
  await press(p,'[data-op=copy]')
  await p.waitForFunction(async()=>await navigator.clipboard.readText()==='4000000000000002')
  await press(p,'[data-op=pending]')
  await wait(p,'.op-pending')
  await wait(p,'.op-pending .ox-pulse')
  await photo(p,'new-wait')
  await requestDecision('approved')
  await wait(p,'.op-approved .ox-ok')
  await photo(p,'new-done')
  assert.equal(await p.locator('#cash').textContent(),cash)
  await press(p,'[data-op=again]')
  await wait(p,'[data-select]')
  await press(p,'.op-nav [data-pay=history]')
  await wait(p,'.ox-row')
  await sweep(p,'history')
  await photo(p,'new-history')
  await press(p,'[data-kind=return]')
  await wait(p,'.ox-ledger .op-empty')
  await press(p,'[data-kind=deposit]')
  await wait(p,'.ox-row')
  await press(p,'.op-nav [data-pay=withdraw]')
  await wait(p,'.return-form')
  assert.equal(await p.innerText('#returnBalance'),'')
  assert.doesNotMatch(await p.innerText('#ox-return'),/50 AZN/)
  await p.fill('.return-form input','49.99')
  assert.match(await p.innerText('#returnBalance'),/50 AZN/)
  assert(await p.locator('.return-form [type=submit]').isDisabled())
  await p.fill('.return-form input','50')
  await sweep(p,'withdraw')
  await photo(p,'new-withdraw')
  await press(p,'.return-form [type=submit]')
  await wait(p,'[data-cancel-return]')
  await wait(p,'.ox-waiting .ox-pulse')
  await press(p,'[data-cancel-return]')
  await wait(p,'.op-cancelled')
  console.log('PASS request, minimum, reserve, cancel')
  for (const lang of ['az','en','tr']){
    await size(p,360)
    await p.goto(l.base+'/'+lang+'/terminal')
    await pay(p)
    assert.doesNotMatch(await p.innerText('.op-funds'),/50 AZN/)
    await fits(p,lang)
    await photo(p,lang+'-funding')
    await press(p,'[data-select]')
    assert.match(await p.innerText('#ox-pay'),/AZN/)
  }
  await press(p,'[data-op=back]')
  await press(p,'[data-select]')
  await press(p,'[data-op=create]')
  await wait(p,'.ox-bank')
  assert.equal((await p.innerText('.ox-digits')).replace(/\s/g,''),'4242424242424242')
  await press(p,'[data-op=cancelled]')
  await wait(p,'.op-cancelled')
  await press(p,'[data-op=again]')
  await press(p,'[data-usdt=ERC20]')
  assert.match(await p.innerText('#op-min'),/5.89 USDT/)
  await p.fill('#op-amount','5.88')
  assert(await p.locator('[data-op=create]').isDisabled())
  await p.fill('#op-amount','30')
  await press(p,'[data-op=create]')
  await wait(p,'#ox-txid')
  await fits(p,'USDT')
  await photo(p,'usdt')
  const expected='0x'+'1'.repeat(40)
  assert.equal(await p.textContent('.ox-address code'),expected)
  await press(p,'[data-op=copy]')
  await p.waitForFunction(async value=>await navigator.clipboard.readText()===value,expected)
  await press(p,'[data-op=qr]')
  await wait(p,'.op-qr img')
  const png=PNG.sync.read(Buffer.from((await p.getAttribute('.op-qr img','src')).split(',')[1],'base64'))
  assert.equal(jsQR(new Uint8ClampedArray(png.data),png.width,png.height)?.data,expected)
  await photo(p,'qr-mobile')
  await press(p,'[data-op=qr]')
  await sweep(p,'crypto')
  await wait(p,'.op-qr img')
  await photo(p,'qr-desktop')
  await size(p,360)
  await p.fill('#ox-txid','0'.repeat(64))
  assert(await p.locator('[data-op=pending]').isDisabled())
  await p.fill('#ox-txid','a'.repeat(64))
  await press(p,'[data-op=pending]')
  await wait(p,'.op-pending')
  console.log('PASS USDT')
  await a.reload()
  await wait(a,'[data-request]')
  await press(a,'[data-request]')
  await a.getByRole('button',{name:'Təsdiqlə',exact:true}).click()
  await a.fill('input[name=origin]','0x'+'2'.repeat(40))
  await a.fill('input[name=receipt]','a'.repeat(64))
  await press(a,'[data-confirm=approved]')
  await wait(p,'.op-approved')
  await press(p,'[data-op=again]')
  await press(p,'.op-nav [data-pay=withdraw]')
  await wait(p,'.return-form')
  await p.locator('.return-form select').selectOption({index:1})
  await p.fill('.return-form input','50')
  assert.match(await p.innerText('#returnBalance'),/29.411765 USDT/)
  await press(p,'.return-form [type=submit]')
  await wait(p,'[data-cancel-return]')
  await wait(p,'.ox-waiting .ox-pulse')
  await a.goto(l.base+'/admin#/withdrawals')
  await press(a,'.pm-return-row')
  await press(a,'.pm-record .primary')
  await a.locator('.pm-record').waitFor({state:'hidden'})
  await wait(a,'.pm-return-row .pm-review')
  await press(a,'.pm-return-row')
  await press(a,'.pm-record .primary')
  await a.fill('input[name=original]','0x'+'2'.repeat(40))
  await a.fill('.pm-record input:not([name])','b'.repeat(64))
  await press(a,'[data-confirm=paid]')
  await wait(a,'.pm-return-row .pm-paid')
  await wait(p,'.ox-paid .ox-ok')
  await photo(p,'paid-mobile')
  await press(p,'[data-reload]')
  await wait(p,'.return-item .op-paid')
  await press(p,'.op-nav [data-pay=history]')
  await wait(p,'.ox-row .op-paid')
  await press(p,'[data-payout]')
  await wait(p,'.ox-more')
  await fits(p,'mobile statement')
  await photo(p,'history-mobile')
  console.log('PASS verified source, USDT payout and status')

  assert.deepEqual(errors,[])
  console.log('PASS manual transfer, admin review, mobile AZ/TR/EN',errors.slice(0,4))
} catch(err){console.log(errors.slice(0,4));await photo(p,'fail');await photo(a,'admin-fail');throw err} finally {await browser.close(); await l.close()}
