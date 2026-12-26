import { test } from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { lab } from './lab.mjs'

test('Only admin-issued practice credit can be used for an order', async t=>{
  const l=await lab()
  t.after(l.close)
  const {user}=(await l.auth(undefined,l.customer.cookie)).data
  const memberId=user.id, send=body=>l.auth(body,l.customer.cookie)
  const admin=body=>l.auth(body,l.admin.cookie)
  const grant=mode=>({action:'adminDemo',number:user.memberNo,mode,cents:10000,requestId:randomUUID()})
  const order=()=>({action:'demoOpen',memberId,asset:'BTC-USD',side:'up',seconds:300,amount:60,stop:0,take:0,requestId:randomUUID()})
  assert.equal((await l.auth(order())).status,401)
  assert.equal((await send(grant('add'))).status,401)
  assert.equal((await send(order())).status,403)
  assert.equal((await send({action:'demoSync',memberId})).data.availableCents,0)
  const credit=grant('add')
  for(let i=0;i<2;i++)assert.equal((await admin(credit)).data.availableCents,10000)
  const responses=await Promise.all([send(order()),send(order())])
  assert.deepEqual(responses.map(r=>r.status).sort(),[200,400])
  const placed=responses.find(r=>r.status===200).data
  assert.equal(placed.availableCents,4000)
  assert.equal(placed.open.length,1)
  assert.equal((await admin(grant('pause'))).data.enabled,false)
  assert.equal((await send({...order(),amount:1})).status,403)
  const close={action:'demoClose',id:placed.opened,memberId}
  const finished=(await send(close)).data
  assert.equal(finished.closed.length,1)
  assert.equal(finished.availableCents,10000+Math.round(finished.closed[0].pnl*100))
  assert.equal((await send(close)).data.availableCents,finished.availableCents)
  assert.equal((await admin(grant('resume'))).data.enabled,true)
})
