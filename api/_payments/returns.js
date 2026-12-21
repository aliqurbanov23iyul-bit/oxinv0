'use strict'
const { z } = require('zod')
const funding=require('./funding')
async function groups(c, uid){
 const rows=(await c.query(`SELECT a.request,a.available::int,a.credited_at,r.snapshot->>'asset' asset,r.snapshot->>'network' network,r.verified_source origin
 FROM ox_azn_available a JOIN ox_azn_requests r ON r.id=a.request
 WHERE a.uid=$1 AND a.available>0 ORDER BY a.credited_at,a.request`,[uid])).rows
 const found=new Map()
 for(const row of rows){
   const k=JSON.stringify([row.asset,row.network,row.origin||row.request])
   if(!found.has(k))found.set(k,{...row,available:0,parts:[]})
   const group=found.get(k)
   group.available+=row.available
   group.parts.push(row)
 }
 return [...found.values()]
}
const { transaction, fail, checkBankReference } = require('./db')
const { parse, id } = require('./catalog')

async function balance(pool,user){
 const {rows}=await pool.query(`SELECT COALESCE(sum(available),0)::text cents,
 (SELECT usd_balance_cents::text FROM ox_login_users WHERE id=$1) AS "usdCents",
 COALESCE((SELECT jsonb_object_agg(currency,minor::text) FROM ox_currency_balances WHERE uid=$1),'{}'::jsonb) AS balances,
 COALESCE(sum(reserved),0)::text reserved, COALESCE(sum(paid),0)::text paid
 FROM ox_azn_available WHERE uid=$1`,[user.id])
 return {currency:'AZN',memberNo:String(user.member_no),...rows[0]}
}
async function list(pool,user,query){
 const page=parse(z.coerce.number().int().min(0).max(100000),query.page||0)
 const status=parse(z.enum(['','pending','review','paid','cancelled','rejected']),query.status||'')
 const uid=user?.id||null
 const {rows}=await pool.query(`SELECT r.id,r.credit,r.status,r.cents,r.created,r.changed,c.cents AS funded,c.credited_at,d.snapshot->>'asset' asset,d.snapshot->>'network' network,
 CASE WHEN $1::uuid IS NULL THEN d.verified_source ELSE NULL END AS origin,
 (SELECT jsonb_agg(jsonb_build_object('id',p.credit,'cents',p.cents)) FROM ox_return_parts p WHERE p.payout=r.id) AS parts,u.member_no::text AS "memberNo"
 FROM ox_azn_returns r JOIN ox_azn_credits c ON c.request=r.credit JOIN ox_login_users u ON u.id=c.uid JOIN ox_azn_requests d ON d.id=c.request
 WHERE ($1::uuid IS NULL OR c.uid=$1) AND ($2='' OR r.status=$2)
 ORDER BY r.created DESC,r.id LIMIT 21 OFFSET $3`,[uid,status,page*20])
 const result={items:rows.slice(0,20),more:rows.length>20}
 if(user){
  result.balance=await balance(pool,user)
  result.sources=(await groups(pool,user.id)).map(({parts,origin,...v})=>({...v,masked:origin?'••••'+origin.slice(-4):'',count:parts.length}))
 }
 return result
}
async function statement(pool,user,query){
 const page=parse(z.coerce.number().int().min(0).max(100000),query.page||0)
 const kind=parse(z.enum(['all','deposit','return']),query.kind||'all')
 const {rows}=await pool.query(`SELECT * FROM (
   SELECT id,cents,created,status,snapshot-'address' AS method,'deposit' AS kind FROM ox_azn_requests WHERE uid=$1
   UNION ALL
   SELECT r.id,r.cents,r.created,r.status,jsonb_build_object('asset',d.snapshot->>'asset','network',d.snapshot->>'network') AS method,'return' AS kind
   FROM ox_azn_returns r JOIN ox_azn_credits c ON r.credit=c.request JOIN ox_azn_requests d ON d.id=c.request WHERE c.uid=$1
 ) entries WHERE ($3='all' OR kind=$3) ORDER BY created DESC,id DESC LIMIT 21 OFFSET $2`,[user.id,page*20,kind])
 return {items:rows.slice(0,20),more:rows.length>20}
}
async function submit(user,body){
 const b=parse(z.strictObject({action:z.literal('withdraw'),credit:id,key:id,cents:z.int().min(5000).max(100000000)}),body)
 return transaction(async c=>{
  await c.query('SELECT pg_advisory_xact_lock($1::bigint)',[user.member_no])
  const prior=(await c.query('SELECT r.id,r.cents FROM ox_azn_returns r JOIN ox_azn_credits c ON c.request=r.credit WHERE r.credit=$1 AND r.client_key=$2 AND c.uid=$3',[b.credit,b.key,user.id])).rows[0]
  if(prior){
   if(prior.cents!==b.cents)fail('conflict',409)
   return {id:prior.id}
  }
  const group=(await groups(c,user.id)).find(g=>g.request===b.credit)
  if(!group||group.available<b.cents)fail('insufficient',409)
  const out=(await c.query('INSERT INTO ox_azn_returns(credit,cents,client_key) VALUES($1,$2,$3) RETURNING id',[b.credit,b.cents,b.key])).rows[0]
  let remaining=b.cents
  for(const part of group.parts){
   const use=Math.min(remaining,part.available)
   await c.query('INSERT INTO ox_return_parts(payout,credit,cents) VALUES($1,$2,$3)',[out.id,part.request,use])
   remaining-=use
   if(!remaining)break
  }
  if(remaining)fail('conflict',409)
  return out
 })
}
async function move(user,body){
 const admin=!user,paid=admin&&body.status==='paid'
 const b=parse(z.strictObject({action:z.literal(admin?'returnDecision':'cancelReturn'),id,
 status:admin?z.enum(['review','paid','rejected']):z.literal('cancelled'),
 ...(paid?{reference:z.string().trim().max(66),source:z.string().trim().max(52)}:{})}),body)

 const from=paid?['review']:b.status==='rejected'?['pending','review']:['pending']
 return transaction(async c=>{
  let receipt=null
  if(paid){
    const m=(await c.query('SELECT d.snapshot,d.verified_source,d.id FROM ox_azn_returns r JOIN ox_azn_requests d ON d.id=r.credit WHERE r.id=$1',[b.id])).rows[0]
    if(!m)fail('missing',404)
    if(!m.verified_source||m.verified_source!==b.source)fail('badSource',422)
    receipt=funding.receipt(m.snapshot,b.reference)
    await checkBankReference(c,receipt)
  }
  const result=await c.query(`UPDATE ox_azn_returns r SET status=$1,receipt_hash=$2,changed=clock_timestamp()
  FROM ox_azn_credits c WHERE r.credit=c.request AND r.id=$3 AND r.status=ANY($4::text[]) AND ($5::uuid IS NULL OR c.uid=$5) RETURNING r.id`,
  [b.status,receipt,b.id,from,user?.id||null])
  if(!result.rowCount)fail('conflict',409)
  return result.rows[0]
 })
}
async function bindSource(body){
 const b=parse(z.strictObject({action:z.literal('bindSource'),id,source:z.string().trim().max(48)}),body)
 const source=funding.source({asset:'AZN'},b.source)
 return transaction(async c=>{
   const result=await c.query(`UPDATE ox_azn_requests r SET verified_source=$1
     FROM ox_azn_credits a WHERE a.request=r.id AND r.id=$2 AND r.verified_source IS NULL
     AND r.status='approved' AND r.snapshot->>'asset'='AZN' RETURNING r.id`,[source,b.id])
   if(!result.rowCount)fail('conflict',409)
   await c.query("INSERT INTO ox_azn_events(request,actor,event) VALUES($1,'admin','origin.verified')",[b.id])
   return result.rows[0]
 })
}
module.exports={list,balance,submit,move,statement,bindSource}
