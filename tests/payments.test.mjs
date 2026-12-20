import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
test('AZN transfer requests', async t=>{
 delete process.env.OX_RECEIVING_CARD
 const l=await lab();t.after(l.close)
 const {api,post,pool}=l,u=l.customer.cookie,a=l.admin.cookie
 const cat=()=>api('catalog',u).then(r=>r.data)
 assert.equal((await cat()).methods.length,0)
 process.env.OX_RECEIVING_CARD='4242424242424242'
 process.env.OX_RECEIVING_NAME='TEST RECIPIENT'
 const c=await cat()
 assert.equal(c.methods.length,1)
 const method=c.methods[0].id
 const create=(key=crypto.randomUUID(),cents=2500)=>post('create',u,{method,cents,key,revision:c.revision})
 const decide=(id,reference)=>post('decide',a,{id,status:'approved',reference})
 const pending=id=>post('update',u,{id,status:'pending'})
 const balance=async()=> (await pool.query('select id,usd_balance_cents from ox_login_users order by id')).rows
 const before=await balance()
 const key=crypto.randomUUID(),r=await create(key),id=r.data.id
 assert.equal(r.status,200)
 assert.equal(r.data.identifier,process.env.OX_RECEIVING_CARD)
 process.env.OX_RECEIVING_NAME='CHANGED'
 assert.equal((await api('request',u,{id})).data.identifier,undefined)
 process.env.OX_RECEIVING_NAME='TEST RECIPIENT'
 assert.equal((await create(key)).data.id,id)
 assert.equal((await create(undefined,499)).status,422)
 assert.equal((await api('manage',u)).status,401)
 assert.equal((await api('inspect',a,{id})).data.identifier,undefined)
 assert.equal((await pending(id)).status,200)
 assert.notEqual((await decide(id)).status,200)
 const both=await Promise.all([decide(id,'BANK001'),decide(id,'BANK002')])
 assert.deepEqual(both.map(x=>x.status).sort(),[200,409])
 const next=(await create()).data.id
 await pending(next)
 assert.equal((await decide(next,both[0].status===200?'bank001':'bank002')).status,409)
 assert.equal((await post('decide',a,{id:next,status:'rejected'})).status,200)
 assert.deepEqual(await balance(),before)
})
