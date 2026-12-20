import { build } from 'esbuild'
import { readFile, access } from 'node:fs/promises'
import { Script } from 'node:vm'
import assert from 'node:assert/strict'
await build({
  entryPoints: ['payments/admin.jsx'],
  outfile: 'payments/admin.js',
  bundle: false,
  format: 'esm',
  jsx: 'transform',
  target: 'es2022',
  charset: 'utf8',
})
for (const f of [
  'payments/shared.js',
  'payments/terminal.js',
  'panels.js',
  'api/payments.js',
])
  new Script(await readFile(f, 'utf8'), { filename: f })
for (const lang of ['az', 'tr', 'en']) {
  const page = await readFile(lang + '/terminal.html', 'utf8')
  for (const [, src] of page.matchAll(/(?:src|href)="\/(payments\/[^"?]+)/g)) await access(src)
  assert.ok(page.includes('/payments/terminal.js') && page.includes('/payments/shared.js'))
}
const { logos } = await import('../api/_payments/catalog.js').then((m) => m.default)
for (const logo of logos) await access('assets/pay-' + logo + '.svg')
console.log('Built payment admin. Verified terminal entries, JavaScript syntax and local payment logos.')
