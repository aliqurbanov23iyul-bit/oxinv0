import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spotLab} from './spot-lab.mjs'
test('AZN spot orders',async t=>{
 const {l,broker,enable,api,post,fund,close}=await spotLab()
 t.after(close)
 const balance=async()=>Number((await api('balance')).data.cents)
 const state=async()=> (await api('spotState')).data
 const units=async()=>Number((await state()).holdings.BTC??0)
 const memberNo=(await state()).memberNo
 const quote=(side,amount)=>post('spotQuote',{asset:'BTC',side,amount,memberNo})
 const order=id=>post('spotOrder',{id})
 const check=id=>post('spotCheck',{id})
 const preview=async(amount,side='buy')=>{
   const r=await quote(side,amount)
   assert.equal(r.status,200,JSON.stringify(r.data))
   return r.data.id
 }
 const executions=()=>broker.calls.filter(c=>c.op==='execute').length
 await t.test('offline, authentication, strict inputs and unsupported markets',async()=>{
   assert.equal((await state()).enabled,false)
   assert.equal((await quote('buy',1000)).data.error,'spotOffline')
   assert.equal((await l.api('spotState','')).status,401)
   assert.equal((await l.post('spotOrder','',{id:crypto.randomUUID()})).status,401)
   enable()
   assert.equal((await post('spotQuote',{side:'buy',amount:100,asset:'BTC',memberNo:'0'})).status,401)
   assert.equal((await quote('buy',100)).data.error,'insufficient')
   assert.equal((await quote('sell',1)).data.error,'insufficient')
   for(const patch of [{amount:-1},{amount:1.5},{asset:'OX-01'},{side:'up'},{price:100},{currency:'USD'},{fee:0}])
     assert.equal((await post('spotQuote',{asset:'BTC',side:'buy',amount:1000,memberNo,...patch})).status,422)
   assert.equal(broker.calls.length,0)
 })
 const first=await fund(12000)
 await t.test('confirm once, reject cross-account use, preserve available balances',async()=>{
   const id=await preview(6000), other=await l.signup('other@example.invalid')
   assert.equal(await balance(),12000)
   assert.equal((await l.post('spotOrder',other.cookie,{id})).status,404)
   assert.equal((await post('spotOrder',{id,cents:20})).status,422)
   assert.equal((await check(id)).status,409)
   const both=await Promise.all([order(id),order(id)])
   assert.ok(both.some(r=>r.data.status==='filled'),JSON.stringify(both))
   assert.equal((await order(id)).data.status,'filled')
   assert.equal(executions(),1)
   assert.equal(await balance(),6000)
   assert.equal(await units(),60000)
   assert.equal((await l.api('spotState',other.cookie)).data.orders.length,0)
   assert.equal((await l.api('adminBalances',l.admin.cookie,{q:(await state()).memberNo})).data.available,'6000')
   assert.equal((await quote('sell',60001)).data.error,'insufficient')
 })
 await t.test('reservation, unknown result, invalid receipt and read-only recovery',async()=>{
   const id=await preview(2000)
   broker.mode='timeout'
   assert.equal((await order(id)).data.status,'pending')
   assert.equal(await balance(),4000)
   assert.equal((await api('balance')).data.reserved,'2000')
   assert.equal((await post('withdraw',{credit:first,cents:5000,key:crypto.randomUUID()})).status,409)
   assert.equal((await order(id)).data.status,'pending')
   assert.equal(executions(),2)
   broker.mode='mismatch'
   assert.equal((await check(id)).data.status,'pending')
   assert.equal(await units(),60000)
   broker.mode='rejected'
   assert.equal((await check(id)).data.status,'rejected')
   assert.equal(await balance(),6000)
   assert.equal((await api('balance')).data.reserved,'0')
   assert.equal(executions(),2)
 })
 await t.test('pending sale locks inventory, not cash; settlement is final',async()=>{
   const id=await preview(60000,'sell')
   broker.mode='pending'
   assert.equal((await order(id)).data.status,'pending')
   assert.equal(await units(),0)
   assert.equal(await balance(),6000)
   assert.equal((await quote('sell',1)).status,409)
   broker.mode='filled'
   await Promise.all([check(id),check(id)])
   assert.equal((await check(id)).data.status,'filled')
   assert.equal(await units(),0)
   assert.equal(await balance(),12000)
   assert.equal(executions(),3)
 })
 await t.test('withdrawal and order cannot both spend the same funds',async()=>{
   const id=await preview(10000)
   const [trade,cash]=await Promise.all([order(id),post('withdraw',{credit:first,cents:8000,key:crypto.randomUUID()})])
   assert.deepEqual([trade.status,cash.status].sort(),[200,409])
   if(cash.status===200) assert.equal((await post('cancelReturn',{id:cash.data.id,status:'cancelled'})).status,200)
   else assert.equal((await order(await preview(100000,'sell'))).data.status,'filled')
   assert.equal(await balance(),12000)
 })
 await t.test('expired quote never reaches execution',async()=>{
   broker.ttl=1400
   const id=await preview(1000), before=executions()
   await new Promise(resolve=>setTimeout(resolve,1550))
   assert.equal((await order(id)).data.error,'spotExpired')
   assert.equal(executions(),before)
   assert.equal(await balance(),12000)
   broker.ttl=30000
 })
 await t.test('sale restores separate funding sources, no multiplicative join',async()=>{
   await fund(8000,'TEST-2')
   assert.equal((await order(await preview(15000))).data.status,'filled')
   assert.equal(await balance(),5000)
   assert.equal((await order(await preview(150000,'sell'))).data.status,'filled')
   assert.equal(await balance(),20000)
   assert.deepEqual((await api('myReturns')).data.sources.map(s=>s.available).sort((a,b)=>a-b),[8000,12000])
   assert.equal(await units(),0)
 })
})
