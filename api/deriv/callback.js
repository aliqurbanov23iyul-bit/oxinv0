'use strict'
const {database,identity}=require('../_payments/db')
const {randomBytes,createHash,hkdfSync,createCipheriv}=require('node:crypto')
const origin='https://www.oxinvo.com'
const client_id='35iAfy0kii5Bp4XmrqpCc'
const redirect_uri=origin+'/api/deriv/callback'
const random=()=>randomBytes(32).toString('base64url')
const hash=(s,enc='hex')=>createHash('sha256').update(s).digest(enc)
let init
async function ready(pool){
 if(!init)init=pool.query(`CREATE TABLE IF NOT EXISTS ox_deriv_sessions(
  session_id text PRIMARY KEY REFERENCES ox_login_sessions(digest) ON DELETE CASCADE,
  state_hash text, verifier text, lang text, deadline timestamptz,
  token bytea, valid_until timestamptz);
  REVOKE ALL ON ox_deriv_sessions FROM PUBLIC`).catch(e=>{init=null;throw e})
 await init
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 const post=req.method==='POST'
 let lang='az'
 function back(result){
  res.setHeader('Location',origin+'/'+lang+'/terminal?deriv='+result)
  return res.status(303).end()
 }
 try{
  if(!post&&req.method!=='GET')return res.status(405).end()
  if(post&&(req.headers.origin!==origin||req.headers['x-ox']!=='1'))return res.status(403).end()
  await identity(req)
  const sid=hash(Object.fromEntries(req.headers.cookie.split(/; */).map(s=>s.split('=')))['__Host-oxsession'])
  const pool=database()
  await ready(pool)
  if(post){
   const action=req.body?.action
   if(action==='disconnect'){
    await pool.query('DELETE FROM ox_deriv_sessions WHERE session_id=$1',[sid])
    return res.json({connected:false})
   }
   if(action==='status'){
    const result=await pool.query('SELECT 1 FROM ox_deriv_sessions WHERE session_id=$1 AND token IS NOT NULL AND valid_until>now()',[sid])
    return res.json({connected:!!result.rowCount})
   }
   if(action!=='start')return res.status(400).end()
   if(!/^[a-f0-9]{64}$/i.test(process.env.OX_CARD_STORAGE_KEY||''))throw Error()
   lang=['az','tr','en'].includes(req.body.lang)?req.body.lang:'az'
   const verifier=random(),state=random()
   await pool.query(`INSERT INTO ox_deriv_sessions(session_id,state_hash,verifier,lang,deadline)
    VALUES($1,$2,$3,$4,now()+interval '10 minutes')
    ON CONFLICT(session_id) DO UPDATE SET state_hash=excluded.state_hash,verifier=excluded.verifier,
    lang=excluded.lang,deadline=excluded.deadline`,[sid,hash(state),verifier,lang])
   const params=new URLSearchParams({client_id,redirect_uri,response_type:'code',scope:'trade',state,
    code_challenge_method:'S256',code_challenge:hash(verifier,'base64url')})
   return res.json({url:'https://auth.deriv.com/oauth2/auth?'+params})
  }
  const {state,code,error}=req.query
  if(typeof state!=='string'||state.length!==43)return back('failed')
  const digest=hash(state)
  const row=(await pool.query(`UPDATE ox_deriv_sessions SET deadline=NULL
   WHERE session_id=$1 AND state_hash=$2 AND deadline>now() RETURNING verifier,lang`,[sid,digest])).rows[0]
  if(!row)return back('failed')
  lang=row.lang
  if(error||typeof code!=='string'||!code||code.length>4096)return back('failed')
  const reply=await fetch('https://auth.deriv.com/oauth2/token',{method:'POST',redirect:'error',
   signal:AbortSignal.timeout(8000),body:new URLSearchParams({client_id,redirect_uri,
    grant_type:'authorization_code',code,code_verifier:row.verifier})})
  if(!reply.ok)return back('failed')
  const {access_token,expires_in,scope}=await reply.json()
  if(typeof access_token!=='string'||!access_token||!Number.isSafeInteger(expires_in)||expires_in<=0||
   (scope!=null&&scope!=='trade'))return back('failed')
  const key=hkdfSync('sha256',Buffer.from(process.env.OX_CARD_STORAGE_KEY,'hex'),Buffer.from(sid),'deriv/oauth/v1',32)
  const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key,iv)
  const sealed=Buffer.concat([iv,cipher.update(access_token),cipher.final(),cipher.getAuthTag()])
  const saved=await pool.query(`UPDATE ox_deriv_sessions SET token=$3,valid_until=now()+$4*interval '1 second',
   state_hash=NULL,verifier=NULL WHERE session_id=$1 AND state_hash=$2`,[sid,digest,sealed,expires_in])
  return back(saved.rowCount?'linked':'failed')
 }catch(e){
  if(!post)return back('failed')
  return res.status(e.http===401?401:503).json({error:'unavailable'})
 }
}
