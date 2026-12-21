import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
test('AZN transfer requests', async t=>{
 delete process.env.OX_RECEIVING_CARD
 const l=await lab();t.after(l.close)
 const {api,post,pool}=l,u=l.customer.cookie,a=l.admin.cookie
 const cat=()=>api('catalog',u).then(r=>r.data)
 const initialCatalog=await cat()
 assert.equal(initialCatalog.configured,false)
 assert.equal(initialCatalog.methods.length,1)
 assert.equal((await post('create',u,{method:initialCatalog.methods[0].id,cents:500,key:crypto.randomUUID(),revision:initialCatalog.revision})).status,409)
 await t.test('wallet directory permissions, filtering and optimistic edits', async()=>{
   const initial=(await api('manage',a)).data
   assert.equal(initial.wallets.length,18)
   const body={asset:'USDT',network:'TRC20',address:'T'+'a'.repeat(33),memo:'',visible:true,revision:initial.revision}
   assert.equal((await post('wallet',u,body)).status,401)
   assert.equal((await post('wallet',a,{...body,address:'wrong'})).status,422)
   assert.equal((await post('wallet',a,{...body,network:'BEP20'})).status,422)
   assert.equal((await post('wallet',a,{...body,privateKey:'rejected'})).status,422)
   const result=await post('wallet',a,body)
   assert.equal(result.status,200)
   assert.equal(result.data.wallets.find(x=>x.network==='TRC20').address,body.address)
   assert.equal((await post('wallet',a,body)).status,409)
   const visible=await cat()
   assert.equal(visible.methods.length,1)
   assert.deepEqual(visible.wallets,[{asset:'USDT',network:'TRC20',logo:'usdt',masked:'Taaaaa…aaaa'}])
   assert.equal((await post('wallet',a,{...body,revision:visible.revision,visible:false})).status,200)
   assert.deepEqual((await cat()).wallets,[])
   assert.ok(!JSON.stringify((await api('audit',a)).data).includes(body.address))
 })
 process.env.OX_RECEIVING_CARD='4242424242424242'
 process.env.OX_RECEIVING_NAME='TEST RECIPIENT'
 await t.test('wallet network and account isolation',async()=>{
   const rev=(await api('manage',a)).data.revision
   const wallet={asset:'USDT',address:'T'+'a'.repeat(33),network:'ERC20',visible:true,revision:rev,memo:''}
   assert.equal((await post('wallet',a,wallet)).status,422)
   const fake={method:initialCatalog.methods[0].id,cents:1000,key:crypto.randomUUID(),revision:rev}
   assert.equal((await post('create',u,{...fake,network:'TRC20',txid:'test'})).status,422)
   const id=(await pool.query("UPDATE ox_azn_methods SET asset='USD' WHERE id=$1 RETURNING id",[fake.method])).rows[0].id
   try{
     assert.equal((await post('create',u,fake)).status,409)
   }finally{await pool.query("UPDATE ox_azn_methods SET asset='AZN' WHERE id=$1",[id])}
   assert.equal((await api('balance',u)).data.cents,'0')
 })
 const c=await cat()
 assert.equal(c.methods.length,1)
 const method=c.methods[0].id
 const create=(key=crypto.randomUUID(),cents=2500)=>post('create',u,{method,cents,key,revision:c.revision})
 const decide=(id,reference)=>post('decide',a,{id,status:'approved',reference})
 const pending=id=>post('update',u,{id,status:'pending'})
 const balance=async()=> (await pool.query('select id,usd_balance_cents from ox_login_users order by id')).rows
 const azn=async()=>Number((await api('balance',u)).data.cents)
 assert.equal(await azn(),0)
 assert.equal((await api('balance','')).status,401)
 await pool.query("INSERT INTO ox_currency_balances(uid,currency,minor) SELECT id,'EUR',1234 FROM ox_login_users WHERE email='test@example.invalid'")
 const snapshot=(await api('balance',u)).data
 assert.deepEqual(snapshot.balances,{EUR:'1234'})
 assert.equal(snapshot.usdCents,'0')
 assert.equal(snapshot.cents,'0')
 assert.match(snapshot.memberNo,/^\d{8}$/)
 const before=await balance()
 const key=crypto.randomUUID(),r=await create(key),id=r.data.id
 assert.equal(r.status,200)
 assert.equal(r.data.identifier,process.env.OX_RECEIVING_CARD)
 process.env.OX_RECEIVING_NAME='CHANGED'
 assert.equal((await pending(id)).status,409)
 assert.equal(await azn(),0)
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
 assert.equal(await azn(),2500)
 assert.equal((await api('inspect',a,{id})).data.balanceAznCents,'2500')
 assert.equal((await api('history',u)).data.items.find(item=>item.id===id).credited,true)
 assert.equal((await api('request',u,{id})).data.credited,true)
 assert.equal((await api('request',u,{id:next})).data.credited,false)
 assert.deepEqual(await balance(),before)
 await t.test('AZN return reservations and manual settlement',async()=>{
   const body={credit:id,key:crypto.randomUUID(),cents:1500}
   const submit=()=>post('withdraw',u,{...body,key:crypto.randomUUID()})
   const results=await Promise.all([submit(),submit()])
   assert.deepEqual(results.map(x=>x.status).sort(),[200,409])
   const pending=results.find(x=>x.status===200).data
   assert.equal(await azn(),1000)
   assert.equal((await post('cancelReturn',u,{id:pending.id,status:'cancelled'})).status,200)
   assert.equal(await azn(),2500)
   const ret=(await post('withdraw',u,body)).data
   assert.equal((await post('withdraw',u,body)).data.id,ret.id)
   const move=(status,reference)=>post('returnDecision',a,{id:ret.id,status,...(reference?{reference}:{})})
   assert.equal((await api('returnQueue',u)).status,401)
   assert.equal((await move('paid','RETURN01')).status,409)
   assert.equal((await move('review')).status,200)
   assert.equal((await move('paid','RETURN01')).status,200)
   assert.equal((await move('paid','RETURN02')).status,409)
   const reused=(await create()).data.id
   await pending(reused)
   assert.equal((await decide(reused,'return01')).status,409)
   assert.equal(await azn(),1000)
   assert.equal((await api('statement',u)).data.items.find(r=>r.id===ret.id).status,'paid')
   const another=(await post('withdraw',u,{credit:id,key:crypto.randomUUID(),cents:500})).data
   assert.equal((await post('returnDecision',a,{id:another.id,status:'review'})).status,200)
   const race=await Promise.all([
     decide(reused,'RACE100'),
     post('returnDecision',a,{id:another.id,status:'paid',reference:'race100'})
   ])
   assert.deepEqual(race.map(x=>x.status).sort(),[200,409])
   assert.equal(race.find(x=>x.status===409).data.error,'duplicate')
   assert.deepEqual(await balance(),before)
 })
})
