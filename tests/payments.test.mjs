import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
test('AZN transfer requests', async t=>{
 delete process.env.OX_RECEIVING_CARD
 const l=await lab();t.after(l.close)
 const {api,post,pool}=l,u=l.customer.cookie,a=l.admin.cookie
 await t.test('Deriv login session, state, PKCE and disconnect',async()=>{
  const handler=(await import('../api/deriv/callback.js')).default
  const call=async(action,query={},cookie=u)=>{
   const res={status(n){this.n=n;return this},setHeader(k,v){this[k]=v},json(x){this.data=x},end(){}}
   await handler({method:action?'POST':'GET',headers:{cookie,origin:'https://www.oxinvo.com','x-ox':'1'},body:{action,lang:'en'},query},res)
   return res
  }
  assert.equal((await call('start',{},a)).n,401)
  const params=new URL((await call('start')).data.url).searchParams
  assert.equal(params.get('scope'),'trade')
  const q={state:params.get('state'),code:'fake-code'}
  assert.match((await call(null,q,a)).Location,/failed/)
  assert.match((await call(null,{...q,state:'x'.repeat(43)})).Location,/failed/)
  const original=global.fetch
  let calls=0
  try{
   global.fetch=async(url,{body})=>{
    calls++
    const {createHash}=await import('node:crypto')
    assert.equal(createHash('sha256').update(body.get('code_verifier')).digest('base64url'),params.get('code_challenge'))
    return Response.json({access_token:'dummy',expires_in:600,scope:'trade'})
   }
   assert.match((await call(null,q)).Location,/en\/terminal\?deriv=linked/)
   assert.match((await call(null,q)).Location,/failed/)
   assert.equal(calls,1)
   assert.deepEqual((await call('status')).data,{connected:true})
   await call('disconnect')
   assert.deepEqual((await call('status')).data,{connected:false})
  }finally{global.fetch=original}
 })
 await t.test('Admin broker storage never activates real trading',async()=>{
   const key='example-only-123'
   assert.equal((await api('brokerStatus',u)).status,401)
   assert.equal((await post('brokerKey',u,{key})).status,401)
   assert.equal((await post('brokerKey',a,{key,trading:true})).status,422)
   const saved=await post('brokerKey',a,{key})
   assert.equal(saved.data.configured,true)
   assert.equal(saved.data.trading,false)
   assert.ok(!JSON.stringify(saved.data).includes(key))
   assert.ok(!(await pool.query('SELECT sealed FROM ox_broker_key')).rows[0].sealed.includes(key))
   assert.equal((await post('brokerKey',a,{remove:true})).data.configured,false)
 })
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
 const decide=(id,reference)=>post('decide',a,{id,status:'approved',reference,source:'BANK-ORIGIN-1'})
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
 const directory=(params={})=>api('adminBalances',a,params)
 const listed=async()=> (await directory({q:snapshot.memberNo})).data.items[0]
 await t.test('Only admin sessions can view customer balances',async()=>{
   for(const cookie of ['',u])assert.equal((await api('adminBalances',cookie)).status,401)
   assert.equal((await directory({sort:'invalid'})).status,422)
   assert.equal((await directory({page:-1})).status,422)
   const row=await listed()
   assert.equal(row.available,snapshot.cents)
   assert.deepEqual(row.others,snapshot.balances)
   assert.equal(row.usd,snapshot.usdCents)
   assert.equal(row.member,snapshot.memberNo)
   assert.deepEqual(Object.keys(row).sort(),['available','created','credited','member','name','others','paid','reserved','usd','username'])
   assert.equal((await directory({filter:'funded',q:'@'+row.username})).data.total,1)
   assert.equal((await directory({q:'nonexisting-person'})).data.total,0)
 })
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
 assert.equal((await listed()).available,'0')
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
   const extra=(await create(crypto.randomUUID(),10000)).data.id;await pending(extra);assert.equal((await decide(extra,"BANKEXTRA")).status,200)
   const body={credit:id,key:crypto.randomUUID(),cents:7500}
   const submit=()=>post('withdraw',u,{...body,key:crypto.randomUUID()})
   const results=await Promise.all([submit(),submit()])
   assert.deepEqual(results.map(x=>x.status).sort(),[200,409])
   const pendingReturn=results.find(x=>x.status===200).data
   assert.equal(await azn(),5000)
   const held=(await directory({filter:'reserved'})).data
   assert.equal(held.total,1)
   assert.equal(held.available,'5000')
   assert.equal(held.reserved,'7500')
   assert.equal(held.items[0].credited,'12500')
   assert.equal((await post('cancelReturn',u,{id:pendingReturn.id,status:'cancelled'})).status,200)
   assert.equal(await azn(),12500)
   assert.equal((await listed()).reserved,'0')
   const ret=(await post('withdraw',u,body)).data
   assert.equal((await post('withdraw',u,body)).data.id,ret.id)
   const move=(status,reference)=>post('returnDecision',a,{id:ret.id,status,...(reference?{reference,source:'BANK-ORIGIN-1'}:{})})
   assert.equal((await api('returnQueue',u)).status,401)
   assert.equal((await move('paid','RETURN01')).status,409)
   assert.equal((await move('review')).status,200)
   assert.equal((await move('paid','RETURN01')).status,200)
   assert.equal((await move('paid','RETURN02')).status,409)
   assert.equal((await listed()).paid,'7500')
   assert.equal((await listed()).available,'5000')
   assert.equal((await listed()).reserved,'0')
   const reused=(await create()).data.id
   await pending(reused)
   assert.equal((await decide(reused,'return01')).status,409)
   assert.equal(await azn(),5000)
   assert.equal((await api('statement',u)).data.items.find(r=>r.id===ret.id).status,'paid')
   const another=(await post('withdraw',u,{credit:extra,key:crypto.randomUUID(),cents:5000})).data
   assert.equal((await post('returnDecision',a,{id:another.id,status:'review'})).status,200)
   const race=await Promise.all([
     decide(reused,'RACE100'),
     post('returnDecision',a,{id:another.id,status:'paid',reference:'race100',source:'BANK-ORIGIN-1'})
   ])
   assert.deepEqual(race.map(x=>x.status).sort(),[200,409])
   assert.equal(race.find(x=>x.status===409).data.error,'duplicate')
   assert.deepEqual(await balance(),before)
 })
 await t.test('Receiving card rotation, manual USDT, minimum and origin protection',async t=>{
 delete process.env.OX_RECEIVING_CARD
 const cat=async()=> (await api('catalog',u)).data
 const rev=async()=> (await cat()).revision
 const card={enabled:true,number:'4242424242424242',name:'TEST',revision:await rev()}
 assert.equal((await post('recipient',u,card)).status,401)
 assert.equal((await post('recipient',a,{...card,number:'4242424242424243'})).status,422)
 const ready=await post('recipient',a,card)
 assert.equal(ready.status,200)
 assert.equal(ready.data.last4,'4242')
 assert(!JSON.stringify(ready.data).includes(card.number))
 assert(!JSON.stringify(await cat()).includes(card.number))
 assert(!(await pool.query('SELECT receiving_card FROM ox_azn_config')).rows[0].receiving_card.includes(card.number))
 const create=async(method,cents)=>post('create',u,{method,cents,revision:await rev(),key:crypto.randomUUID()})
 const old=(await create(ready.data.methods[0].id,5000)).data
 assert.equal(old.identifier,card.number)
 assert.equal(Object.hasOwn(old,'recipient'),false)
 assert.equal(JSON.stringify(old).includes(card.name),false)
 const onlyDeposits=await api('statement',u,{kind:'deposit'})
 assert(onlyDeposits.data.items.length && onlyDeposits.data.items.every(x=>x.kind==='deposit'))
 const onlyReturns=await api('statement',u,{kind:'return'})
 assert(onlyReturns.data.items.length && onlyReturns.data.items.every(x=>x.kind==='return'))
 assert.equal((await api('statement',u,{kind:'invalid'})).status,422)
 assert(!JSON.stringify(await api('audit',a)).includes(card.number))
 assert.equal((await post('recipient',a,card)).status,409)
 await post('recipient',a,{...card,number:'4000000000000002',revision:await rev()})
 assert.equal((await api('request',u,{id:old.id})).data.identifier,undefined)
 assert.equal((await pending(old.id)).status,409)
 assert.equal((await create(ready.data.methods[0].id,5000)).data.identifier,'4000000000000002')
 await post('recipient',a,{enabled:false,name:'',number:'',revision:await rev()})
 assert.equal((await cat()).configured,false)
 const baseline=await azn()
 const wallet={asset:'USDT',network:'ERC20',visible:true,accepting:true,memo:'',address:'0x'+'1'.repeat(40),revision:await rev()}
 assert.equal((await create('ERC20',3000)).status,409)
 assert.equal((await post('wallet',a,wallet)).status,200)
 assert.deepEqual((await cat()).usdt,['ERC20'])
 const r=(await create('ERC20',3000)).data
 assert.equal(r.identifier,wallet.address)
 assert.equal(r.cents,5100)
 const txid='a'.repeat(64),source='0x'+'2'.repeat(40)
 const send=(id,txid)=>post('update',u,{id,status:'pending',txid})
 const approve=(id,reference,source)=>post('decide',a,{id,status:'approved',reference,source})
 assert.equal((await send(r.id,'bad')).status,422)
 assert.equal((await send(r.id,txid)).status,200)
 assert.equal((await approve(r.id,'b'.repeat(64),source)).status,422)
 assert.equal((await approve(r.id,txid,wallet.address)).status,422)
 assert.equal((await approve(r.id,'0x'+txid,source)).status,200)
 const repeat=(await create('ERC20',3000)).data
 await send(repeat.id,txid)
 assert.equal((await approve(repeat.id,txid,source)).status,409)
 assert.equal((await api('balance',u)).data.cents,String(baseline+5100))
 assert.equal((await listed()).available,String(baseline+5100))
 const payout=(cents,other={})=>post('withdraw',u,{key:crypto.randomUUID(),credit:r.id,cents,...other})
 assert.equal((await payout(4999)).status,422)
 assert.equal((await payout(5000,{address:source})).status,422)
 const out=(await payout(5000)).data
 assert.equal((await api('balance',u)).data.cents,String(baseline+100))
 assert.equal((await post('returnDecision',a,{id:out.id,status:'review'})).status,200)
 const paid=(source,reference)=>post('returnDecision',a,{id:out.id,status:'paid',source,reference})
 assert.equal((await paid(wallet.address,'e'.repeat(64))).status,422)
 assert.equal((await paid(source,txid)).status,409)
 assert.equal((await paid(source,'e'.repeat(64))).status,200)
 assert.equal((await api('balance',u)).data.cents,String(baseline+100))
})
 await t.test('Four cards, per-customer assignment, retries, limits and pauses',async()=>{
   const customer=(await l.signup('rotation@example.invalid')).cookie
   const customer2=(await l.signup('separate@example.invalid')).cookie
   const numbers=['4242424242424242','4000000000000002','5555555555554444','4111111111111111']
   const manage=async()=> (await api('manage',a)).data
   const method=initialCatalog.methods[0].id
   const edit=async(op,fields)=>post('recipient',a,{revision:(await manage()).revision,op,...fields})
   const add=number=>edit('add',{number,name:'ROTATION OWNER'})
   assert.equal((await add(numbers[0])).status,200)
   assert.equal((await add(numbers[0])).status,409)
   for(const number of numbers.slice(1))assert.equal((await add(number)).status,200)
   assert.equal((await add(numbers[1])).status,422)
   const directory=await manage()
   assert.equal(directory.cards.length,4)
   assert.equal((await cat()).cards,undefined)
   for(const data of [directory,await cat(),(await api('audit',a)).data]){
     assert(!JSON.stringify(data).includes('ROTATION OWNER'))
     for(const number of numbers)assert(!JSON.stringify(data).includes(number))
   }
   const limits=async(minimum,usdtMinimum,actor=a)=>post('depositLimits',actor,{revision:(await manage()).revision,methods:[{id:method,minimum}],usdtMinimum})
   assert.equal((await limits(125,1000,customer)).status,401)
   assert.equal((await limits(0,1000)).status,422)
   assert.equal((await limits(125,1000)).status,200)
   const issue=async(cookie=customer,cents=125,key=crypto.randomUUID(),id=method)=>post('create',cookie,{key,method:id,cents,revision:(await cat()).revision})
   assert.equal((await issue(customer,124)).status,422)
   const key=crypto.randomUUID()
   const first=(await issue(customer,125,key)).data
   assert.equal(first.identifier,numbers[0])
   assert.equal((await issue(customer,125,key)).data.id,first.id)
   assert.equal((await issue(customer2)).data.identifier,numbers[0])
   assert.equal((await issue(customer,588,undefined,'ERC20')).status,422)
   const cryptoReq=(await issue(customer,589,undefined,'ERC20')).data
   assert(cryptoReq.qr.startsWith('data:image/png;base64,'))
   const pair=await Promise.all([issue(),issue()])
   assert.deepEqual(pair.map(r=>r.data.identifier).sort(),numbers.slice(1,3).sort())
   assert.equal((await issue()).data.identifier,numbers[3])
   assert.equal((await issue()).data.identifier,numbers[0])
   assert.equal((await api('request',customer,{id:first.id})).data.identifier,numbers[0])
   assert.equal((await api('inspect',a,{id:first.id})).data.receivingLast4,'4242')
   assert.equal((await edit('pause',{slot:1})).status,200)
   assert.equal((await issue()).data.identifier,numbers[2])
   const paused=pair.find(x=>x.data.identifier===numbers[1]).data
   assert.equal((await api('request',customer,{id:paused.id})).data.identifier,undefined)
   const send=id=>post('update',customer,{id,status:'pending'})
   assert.equal((await send(paused.id)).status,409)
   assert.equal((await limits(2500,2500)).status,200)
   assert.equal((await issue(customer,2499)).status,422)
   assert.equal((await send(first.id)).status,200)
   assert.equal((await decide(first.id,'LOWAMOUNT')).status,200)
   assert.equal((await api('balance',customer)).data.cents,'125')
   assert.equal((await post('withdraw',customer,{credit:first.id,cents:125,key:crypto.randomUUID()})).status,422)
   assert.equal((await edit('resume',{slot:1})).status,200)
   assert.equal((await edit('up',{slot:1})).data.cards[0].last4,'0002')
   assert.equal((await edit('remove',{slot:0})).data.cards.length,3)
 })
 await t.test('Private card drafts never replace the receiving card',async()=>{
   const manage=async()=> (await api('manage',a)).data
   const rev=async()=> (await manage()).revision
   const edit=async params=>post('recipient',a,{...params,revision:await rev()})
   const open=async (slot,who=a)=>post('recipientDraft',who,{slot,revision:await rev()})
   const initial=await manage()
   const fields={number:'bad-card-example',name:'TEST DRAFT OWNER'}
   const result=await edit({op:'replace',slot:0,allowDraft:true,...fields})
   assert.equal(result.status,200)
   assert.equal(result.data.operation,'draft')
   assert.equal(result.data.cards[0].draft,'digits')
   assert.equal(result.data.cards[0].last4,initial.cards[0].last4)
   assert.equal(result.data.cards[0].enabled,initial.cards[0].enabled)
   assert.equal((await open(0,u)).status,401)
   assert.deepEqual((await open(0)).data,fields)
   assert.equal((await open(-1)).status,404)
   for(const data of [result.data,await manage(),await cat(),(await api('audit',a)).data,(await pool.query('SELECT receiving_card FROM ox_azn_config')).rows]){
     assert(!JSON.stringify(data).includes(fields.number))
     assert(!JSON.stringify(data).includes(fields.name))
   }
   assert.equal((await edit({op:'discard',slot:0})).status,200)
   assert.equal((await open(0)).status,404)
   const fresh=await edit({op:'add',allowDraft:true,number:'4000000000000003'})
   assert.equal(fresh.data.operation,'draft')
   assert.equal(fresh.data.cards.length,initial.cards.length)
   assert.equal((await cat()).draft,undefined)
   const ok=await edit({op:'add',allowDraft:true,number:'４０００ 0000–0000 0002'})
   assert.equal(ok.data.operation,'add')
   assert.equal(ok.data.cards.at(-1).last4,'0002')
   assert.equal(ok.data.draft,undefined)
   assert.equal((await open(-1)).status,404)
 })
 await t.test('Admin balance totals include all pages and preserve currency precision',async()=>{
   await pool.query(`INSERT INTO ox_login_users(email,google_sub,first_name,username,usd_balance_cents)
      SELECT 'wallet-'||i||'@example.invalid','wallet-'||i,'ŞƏBNƏM','wallet_'||i,
        CASE WHEN i=22 THEN 9007199254740991::bigint ELSE i END
      FROM generate_series(1,22) i`)
   const first=(await directory({q:'şəbnəm',sort:'usd'})).data
   const second=(await directory({q:'@wallet_',sort:'usd',page:1})).data
   assert.equal(first.total,22)
   assert.equal(first.items.length,20)
   assert.equal(second.items.length,2)
   assert.equal(first.items[0].usd,'9007199254740991')
   assert.equal(first.usd,'9007199254741222')
   assert.equal(first.usd,second.usd)
   assert.equal(new Set([...first.items,...second.items].map(m=>m.member)).size,22)
 })
})
