import test from 'node:test'
import assert from 'node:assert/strict'
import quotes from '../api/quotes.js'
async function quote(pair,interval){
 const res={setHeader(){},status(n){this.code=n;return this},json(obj){this.body=obj}}
 await quotes({method:'GET',query:{pair,interval}},res)
 return res
}
test('Official daily cross rates, candle data and missing prices',async t=>{
 const get=t.mock.method(globalThis,'fetch',async url=>{
  if(url.includes('ecb.europa.eu'))return new Response('<Cube time="2026-10-01"><Cube currency="USD" rate="1.25"/><Cube currency="JPY" rate="150"/></Cube>')
  if(url.includes('cbar.az'))return new Response('<ValCurs Date="01.10.2026"><Valute Code="USD"><Nominal>1</Nominal><Value>1.7</Value></Valute></ValCurs>')
  if(url.includes('BTCUSD'))return Response.json({result:{XXBTZUSD:[[100,1,3,1,2],[160,2,4,2,3]],last:160}})
  throw Error('unavailable')
 })
 t.mock.method(Date,'now',()=>Date.parse("2026-10-02T12:00:00Z"))
 const snapshot=await quote('balances')
 assert.deepEqual(snapshot.body,{date:'2026-10-01',rates:{AZN:1,USD:1.7},source:'CBAR'})
 assert.equal((await quote('USD-JPY')).body.points[0][1],120)
 assert.equal((await quote('EUR-USD')).body.points[0][1],1.25)
 assert.equal((await quote('USD-AZN')).body.points[0][1],1.7)
 assert.equal((await quote('EUR-AZN')).code,404)
 assert.deepEqual((await quote('BTC-USD')).body.points.at(-1),[160000,2,4,2,3])
 assert.equal((await quote('ETH-USD')).code,503)
 assert.equal((await quote('BTC-USD','2')).code,400)
 assert.equal((await quote('V-OTC')).code,400)
 assert.equal(get.mock.callCount(),10)
})
