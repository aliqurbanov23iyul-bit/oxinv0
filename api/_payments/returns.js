'use strict'
const { z } = require('zod')
const { createHash } = require('node:crypto')
const { transaction, fail } = require('./db')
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
 const {rows}=await pool.query(`SELECT r.id,r.credit,r.status,r.cents,r.created,r.changed,c.cents AS funded,c.credited_at,u.member_no::text AS "memberNo"
 FROM ox_azn_returns r JOIN ox_azn_credits c ON c.request=r.credit JOIN ox_login_users u ON u.id=c.uid
 WHERE ($1::uuid IS NULL OR c.uid=$1) AND ($2='' OR r.status=$2)
 ORDER BY r.created DESC,r.id LIMIT 21 OFFSET $3`,[uid,status,page*20])
 const result={items:rows.slice(0,20),more:rows.length>20}
 if(user){
  result.balance=await balance(pool,user)
  result.sources=(await pool.query('SELECT request,available,credited_at FROM ox_azn_available WHERE uid=$1 AND available>0 ORDER BY credited_at',[uid])).rows
 }
 return result
}
async function statement(pool,user,query){
 const page=parse(z.coerce.number().int().min(0).max(100000),query.page||0)
 const {rows}=await pool.query(`SELECT * FROM (
   SELECT id,cents,created,status,snapshot AS method,'deposit' AS kind FROM ox_azn_requests WHERE uid=$1
   UNION ALL
   SELECT r.id,r.cents,r.created,r.status,NULL AS method,'return' AS kind
   FROM ox_azn_returns r JOIN ox_azn_credits c ON r.credit=c.request WHERE c.uid=$1
 ) entries ORDER BY created DESC,id DESC LIMIT 21 OFFSET $2`,[user.id,page*20])
 return {items:rows.slice(0,20),more:rows.length>20}
}
async function submit(user,body){
 const b=parse(z.strictObject({action:z.literal('withdraw'),credit:id,key:id,cents:z.int().positive().max(100000000)}),body)
 return transaction(async c=>{
  // Serialize requests against this credit; the next statement sees prior commits.
  if(!(await c.query('SELECT 1 FROM ox_azn_credits WHERE request=$1 AND uid=$2 FOR UPDATE',[b.credit,user.id])).rowCount)fail('missing',404)
  const prior=(await c.query('SELECT id,cents FROM ox_azn_returns WHERE credit=$1 AND client_key=$2',[b.credit,b.key])).rows[0]
  if(prior){
   if(prior.cents!==b.cents)fail('conflict',409)
   return {id:prior.id}
  }
  const row=(await c.query('SELECT available FROM ox_azn_available WHERE request=$1',[b.credit])).rows[0]
  if(!row||Number(row.available)<b.cents)fail('insufficient',409)
  return (await c.query('INSERT INTO ox_azn_returns(credit,cents,client_key) VALUES($1,$2,$3) RETURNING id',[b.credit,b.cents,b.key])).rows[0]
 })
}
async function move(user,body){
 const admin=!user,paid=admin&&body.status==='paid'
 const b=parse(z.strictObject({action:z.literal(admin?'returnDecision':'cancelReturn'),id,
 status:admin?z.enum(['review','paid','rejected']):z.literal('cancelled'),
 ...(paid?{reference:z.string().trim().toUpperCase().regex(/^[A-Z0-9_-]{5,64}$/)}:{})}),body)
 const receipt=paid?createHash('sha256').update(b.reference).digest('hex'):null
 const from=paid?['review']:b.status==='rejected'?['pending','review']:['pending']
 return transaction(async c=>{
  if(receipt&&(await c.query('SELECT 1 FROM ox_azn_credits WHERE bank_reference_hash=$1',[receipt])).rowCount)fail('duplicate',409)
  const result=await c.query(`UPDATE ox_azn_returns r SET status=$1,receipt_hash=$2,changed=clock_timestamp()
  FROM ox_azn_credits c WHERE r.credit=c.request AND r.id=$3 AND r.status=ANY($4::text[]) AND ($5::uuid IS NULL OR c.uid=$5) RETURNING r.id`,
  [b.status,receipt,b.id,from,user?.id||null])
  if(!result.rowCount)fail('conflict',409)
  return result.rows[0]
 })
}
module.exports={list,balance,submit,move,statement}
