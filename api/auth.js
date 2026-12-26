const {Pool}=require('pg')
const demo=require('./_demo')
const {OAuth2Client}=require('google-auth-library')
const {randomBytes,randomInt,scrypt,createHash,timingSafeEqual}=require('node:crypto')
const {promisify}=require('node:util')
const {readFileSync}=require('node:fs')
const derive=promisify(scrypt)
const google=new OAuth2Client()
const env=process.env
const random=()=>randomBytes(32).toString('hex')
const hash=x=>createHash('sha256').update(x).digest('hex')
const cookieName='__Host-oxsession'
const passwordKey=(password,salt)=>derive(password,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024})
const same=(x,y)=>timingSafeEqual(Buffer.from(hash(x)),Buffer.from(hash(y)))
const clean=s=>typeof s==='string'?s:''
const emailOf=x=>clean(x).trim().toLowerCase()
const valid=email=>email.length<=254 && /^[a-z0-9_+.'%-]{1,64}@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(email)&&!email.includes('..')
const fail=(code,status=400)=>{throw Object.assign(new Error('auth'),{reason:code,http:status})}
let pool,ready
const schema=`
CREATE TABLE IF NOT EXISTS ox_login_users(
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE,
 password_hash text, google_sub text UNIQUE, created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (password_hash IS NOT NULL OR google_sub IS NOT NULL));
ALTER TABLE ox_login_users ADD COLUMN IF NOT EXISTS first_name text NOT NULL DEFAULT '';
ALTER TABLE ox_login_users ADD COLUMN IF NOT EXISTS last_name text NOT NULL DEFAULT '';
ALTER TABLE ox_login_users ADD COLUMN IF NOT EXISTS usd_balance_cents bigint NOT NULL DEFAULT 0
 CHECK (usd_balance_cents BETWEEN 0 AND 9007199254740991);
CREATE SEQUENCE IF NOT EXISTS ox_member_number START WITH 10000001;
ALTER TABLE ox_login_users ADD COLUMN IF NOT EXISTS member_no bigint NOT NULL DEFAULT nextval('ox_member_number');
CREATE UNIQUE INDEX IF NOT EXISTS ox_unique_member_no ON ox_login_users(member_no);
ALTER TABLE ox_login_users ADD COLUMN IF NOT EXISTS username text;
CREATE UNIQUE INDEX IF NOT EXISTS ox_unique_handle ON ox_login_users(username);
CREATE TABLE IF NOT EXISTS ox_account_requests(
 uid uuid PRIMARY KEY REFERENCES ox_login_users(id) ON DELETE CASCADE,
 state text NOT NULL DEFAULT 'pending' CHECK (state IN ('pending','reviewed')),
 requested_at timestamptz NOT NULL DEFAULT now(), reviewed_at timestamptz);
CREATE TABLE IF NOT EXISTS ox_admin_access(
 owner_key text PRIMARY KEY, password_hash text NOT NULL, session_digest text, expires timestamptz);
CREATE TABLE IF NOT EXISTS ox_login_codes(
 email text PRIMARY KEY, purpose text NOT NULL, digest text NOT NULL, tries int NOT NULL DEFAULT 0,
 issued timestamptz NOT NULL DEFAULT now());
CREATE TABLE IF NOT EXISTS ox_login_sessions(
 digest text PRIMARY KEY, uid uuid NOT NULL REFERENCES ox_login_users(id) ON DELETE CASCADE,
 expires timestamptz NOT NULL);
CREATE INDEX IF NOT EXISTS ox_login_sessions_uid ON ox_login_sessions(uid);
CREATE TABLE IF NOT EXISTS ox_login_limits(
 k text PRIMARY KEY, n int NOT NULL, expires timestamptz NOT NULL);`
async function transaction(work){
 const c=await pool.connect()
 try{await c.query('BEGIN');const value=await work(c);await c.query('COMMIT');return value}
 catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}
}
async function init(){
 if(!pool){
  const url=new URL(env.DATABASE_URL_DATABASE_URL||env.DATABASE_URL)
  for(const p of ['sslmode','channel_binding','sslrootcert','sslcert','sslkey'])url.searchParams.delete(p)
  pool=new Pool({connectionString:url.href,ssl:{rejectUnauthorized:true},max:4,connectionTimeoutMillis:8000,idleTimeoutMillis:10000,allowExitOnIdle:true})
  pool.on('error',()=>console.error('auth: pool disconnected'))
 }
 if(!ready) ready=transaction(async c=>{
  await c.query("SELECT pg_advisory_xact_lock(859024105)")
  await c.query(schema)
  await c.query(demo.schema)
 }).catch(e=>{ready=null;throw e})
 await ready
}
async function limit(key,max,seconds){
 const r=await pool.query(`INSERT INTO ox_login_limits(k,n,expires) VALUES($1,1,now()+$2*interval '1 second')
 ON CONFLICT(k) DO UPDATE SET n=CASE WHEN ox_login_limits.expires<=now() THEN 1 ELSE ox_login_limits.n+1 END,
 expires=CASE WHEN ox_login_limits.expires<=now() THEN excluded.expires ELSE ox_login_limits.expires END RETURNING n`,[hash(key),seconds])
 if(r.rows[0].n>max)fail('rate',429)
}
const templates={
 az:['OXINVO qeydiyyat kodunuz','OXINVO şifrə bərpa kodunuz','Təsdiq kodunuz','OXINVO-da qeydiyyatı tamamlamaq üçün','Şifrənizi yeniləmək üçün','bu kodu daxil edin.','Kod 5 dəqiqə ərzində etibarlıdır.','Kodu heç kimlə paylaşmayın.','Bu kodu siz istəməmisinizsə,','məktubu nəzərə almayın.','Məxfilik siyasəti'],
 tr:['OXINVO kayıt kodunuz','OXINVO şifre sıfırlama kodunuz','Doğrulama kodunuz','OXINVO kaydınızı tamamlamak için','Şifrenizi yenilemek için','bu kodu girin.','Kod 5 dakika geçerlidir.','Kodu kimseyle paylaşmayın.','Bu kodu siz istemediyseniz','bu e-postayı dikkate almayın.','Gizlilik politikası'],
 en:['Your OXINVO registration code','Your OXINVO password reset code','Your verification code','To complete your OXINVO registration,','To reset your password,','enter this code.','This code expires in 5 minutes.','Never share this code.','If you did not request this code,','ignore this email.','Privacy policy']
}
async function send(email,code,lang,reset){
 const t=templates[lang],subject=reset==='admin'?'OXINVO · Admin şifrəsi':t[reset?1:0],lines=[t[2],t[reset?4:3],t[5],code,...t.slice(6,10),'© 2026 OXINVO',t[10]]
 if(reset==='admin')lines[1]='Admin panelinin şifrəsini təyin etmək üçün'
 let html=readFileSync(process.cwd()+'/mail/verify.html','utf8')
 html=html.replace('{{lang}}',lang).replaceAll('{{subject}}',subject).replace(/{{row(\d+)}}/g,(_,n)=>lines[n])
 const body={from:'OXINVO <noreply@oxinvo.com>',to:[email],subject,html,text:lines.slice(0,8).join('\n'),
 attachments:[{filename:'logo.png',content:readFileSync(process.cwd()+'/mail/logo.base64','utf8').trim(),content_id:'oxinvo-logo',content_type:'image/png'}]}
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(12000)})
 if(!r.ok){console.error('auth: mail provider',r.status);fail('delivery',502)}
}
async function start(email,purpose,lang,ip){
 const target=email
 if(purpose==='admin')email='admin:'+hash(target)
 await limit('sendip'+ip,12,3600)
 await limit('sendto'+email,6,3600)
 await limit('mail-total',85,86400)
 const ticket=random(),code=String(randomInt(1000000)).padStart(6,'0'),digest=hash(ticket+code)
 const r=await pool.query(`INSERT INTO ox_login_codes(email,purpose,digest) VALUES($1,$2,$3)
 ON CONFLICT(email) DO UPDATE SET digest=excluded.digest,purpose=excluded.purpose,issued=now(),tries=0
 WHERE ox_login_codes.issued<=now()-interval '60 seconds' RETURNING email`,[email,purpose,digest])
 if(!r.rowCount)fail('wait',429)
 const exists=(await pool.query('SELECT 1 FROM ox_login_users WHERE email=$1',[email])).rowCount
 if(purpose==='admin'||Boolean(exists)===(purpose==='reset')){
  try{await send(target,code,lang,purpose==='admin'?'admin':purpose==='reset')}
  catch(e){await pool.query('DELETE FROM ox_login_codes WHERE email=$1 AND digest=$2',[email,digest]);fail('delivery',502)}
 }
 return {ticket}
}
function namePart(x){
 return clean(x).normalize('NFC').trim().replace(/\s+/gu,' ')
}
function names(b){
 const pair=[namePart(b.firstName),namePart(b.lastName)]
 if(pair.some(x=>!/^\p{L}[\p{L}\p{M} .’'‐-]{0,59}$/u.test(x)))fail('names')
 return pair
}
// The public number is independent of the internal UUID. Keep existing IDs on account linking.
async function createMember(db,sql,args,google=false){
 for(let attempt=0;attempt<24;attempt++){
  const number=10000000+randomInt(1000000)
  try{
   const result=await db.query(sql,[...args,number])
   if(result.rowCount || google)return result
   // Email signup uses DO NOTHING so a collision cannot abort the signup transaction.
   if((await db.query('SELECT 1 FROM ox_login_users WHERE email=$1',[args[0]])).rowCount)return result
  }catch(error){
   if(!google || error.code!=='23505' || error.constraint!=='ox_unique_member_no')throw error
  }
 }
 fail('conflict',409)
}
async function finish(email,purpose,b){
 if(!/^\d{6}$/.test(clean(b.code))||!/^\w{64}$/.test(clean(b.ticket)))fail('badcode')
 const pair=purpose==='signup'?names(b):[]
 const pw=clean(b.password)
 if(Array.from(pw).length<8||pw.length>128||!pw.trim())fail('weak')
 const digest=hash(b.ticket+b.code)
 const hit=await pool.query(`UPDATE ox_login_codes SET tries=tries+1 WHERE email=$1 AND purpose=$2 AND tries<5
 AND issued>now()-interval '5 minutes' RETURNING digest`,[email,purpose])
 if(!hit.rowCount||!same(hit.rows[0].digest,digest))fail('badcode')
 const salt=random(),stored=salt+':'+(await passwordKey(pw,salt)).toString('hex')
 return transaction(async c=>{
  const used=await c.query("DELETE FROM ox_login_codes WHERE email=$1 AND purpose=$2 AND digest=$3 AND issued>now()-interval '5 minutes' RETURNING email",[email,purpose,digest])
  if(!used.rowCount)fail('badcode')
  const result=purpose==='reset'
   ?await c.query('UPDATE ox_login_users SET password_hash=$2 WHERE email=$1 RETURNING id',[email,stored])
   :await createMember(c,'INSERT INTO ox_login_users(email,password_hash,first_name,last_name,member_no) VALUES($1,$2,$3,$4,$5) ON CONFLICT DO NOTHING RETURNING id',[email,stored,...pair])
  const u=result.rows[0]
  if(!u)fail('badcode')
  if(purpose==='reset')await c.query('DELETE FROM ox_login_sessions WHERE uid=$1',[u.id])
  return u.id
 })
}
async function passwordLogin(email,pw){
 await limit('pwd'+email,10,900)
 if(!pw||pw.length>128)fail('login',401)
 const [salt,digest]=((await pool.query('SELECT password_hash FROM ox_login_users WHERE email=$1',[email])).rows[0]?.password_hash||random()+':').split(':')
 const candidate=(await passwordKey(pw,salt)).toString('hex')
 if(!digest||!same(candidate,digest))fail('login',401)
 return {email,stored:salt+':'+digest}
}
async function googleLogin(b,cookies){
 const client=env.GOOGLE_CLIENT_ID
 if(!client||!clean(b.credential)||b.credential.length>8192)fail('google')
 let p
 try{p=(await google.verifyIdToken({idToken:b.credential,audience:client})).getPayload()}catch{fail('google',401)}
 const email=emailOf(p.email)
 if(!p.sub||p.email_verified!==true||!valid(email)||!p.nonce||p.nonce!==cookies['__Host-oxnonce'])fail('google',401)
 const first=namePart(p.given_name||(!p.family_name?p.name:'')).slice(0,60)
 const last=namePart(p.family_name).slice(0,60)
 const u=await pool.query(`UPDATE ox_login_users SET
 first_name=CASE WHEN first_name='' THEN $2 ELSE first_name END,
 last_name=CASE WHEN last_name='' THEN $3 ELSE last_name END
 WHERE google_sub=$1 RETURNING id`,[p.sub,first,last])
 if(u.rowCount)return u.rows[0].id
 // Only Google-hosted verified addresses may link an existing password account.
 if(!email.endsWith('@gmail.com')&&!p.hd)fail('external',409)
 const created=await createMember(pool,`INSERT INTO ox_login_users(email,google_sub,first_name,last_name,member_no)
 VALUES($1,$2,$3,$4,$5) ON CONFLICT(email) DO UPDATE SET google_sub=excluded.google_sub,
 first_name=CASE WHEN ox_login_users.first_name='' THEN excluded.first_name ELSE ox_login_users.first_name END,
 last_name=CASE WHEN ox_login_users.last_name='' THEN excluded.last_name ELSE ox_login_users.last_name END
 WHERE ox_login_users.google_sub IS NULL OR ox_login_users.google_sub=excluded.google_sub RETURNING id`,[email,p.sub,first,last],true)
 if(!created.rowCount)fail('conflict',409)
 return created.rows[0].id
}
function isAdmin(user){
 const admin=emailOf(env.OX_ADMIN_EMAIL)
 return Boolean(user&&admin&&env.VERCEL_ENV==='production'&&user.email===admin)
}
async function current(session){
 const row=(await pool.query(`SELECT u.email,u.id,u.first_name AS "firstName",u.last_name AS "lastName",u.member_no AS "memberNo",u.username,u.usd_balance_cents AS "balanceUsdCents",r.state AS "requestState"
 FROM ox_login_users u JOIN ox_login_sessions s ON u.id=s.uid LEFT JOIN ox_account_requests r ON r.uid=u.id WHERE s.digest=$1 AND s.expires>now()`,[session])).rows[0]
 if(!row)return null
 row.balanceUsdCents=Number(row.balanceUsdCents)
 row.username ||= 'ox_'+row.memberNo
 row.admin=isAdmin(row)
 return row
}
async function dashboard(req){
 const search=clean(req.query.search).trim().slice(0,60).toLowerCase()
 const page=Math.max(0,Math.min(100000,parseInt(req.query.page,10)||0))
 const pending=req.query.pending==='1'
 const scope=['sessions','finance','requests'].includes(req.query.scope)?req.query.scope:''
 const stats=(await pool.query(`SELECT count(*) AS members,
 count(*) FILTER(WHERE usd_balance_cents>0) AS funded_count,
 coalesce(sum(usd_balance_cents),0)::text AS usd_total,
 (SELECT count(*) FROM ox_login_sessions WHERE expires>now()) AS sessions,
 (SELECT count(*) FROM ox_account_requests WHERE state='reviewed') AS reviewed,
 count(*) FILTER(WHERE google_sub IS NOT NULL AND password_hash IS NULL) AS "googleOnly",
 count(*) FILTER(WHERE google_sub IS NULL AND password_hash IS NOT NULL) AS "emailOnly",
 count(*) FILTER(WHERE google_sub IS NOT NULL AND password_hash IS NOT NULL) AS "both",
 count(*) FILTER(WHERE created_at>now()-interval '24 hours') AS recent,
 (SELECT count(*) FROM ox_account_requests WHERE state='pending') AS waiting,
 (SELECT count(DISTINCT uid) FROM ox_login_sessions WHERE expires>now()) AS active
 FROM ox_login_users`)).rows[0]
 const members=(await pool.query(`SELECT u.member_no AS number, COALESCE(d.available,0)::text AS "demoCents",COALESCE(d.enabled,false) AS "demoEnabled", u.first_name AS first, u.last_name AS last,
 COALESCE(u.username,'ox_'||u.member_no::text) AS username, u.created_at AS created, r.state,r.requested_at,r.reviewed_at,
 CASE WHEN $4='finance' THEN u.usd_balance_cents END AS balance,
 CASE WHEN $4='sessions' THEN active.n END AS sessions,
 CASE WHEN $4='sessions' THEN active.last_expiry END AS expires,
 u.google_sub IS NOT NULL AS google,u.password_hash IS NOT NULL AS password
 FROM ox_login_users u LEFT JOIN ox_demo_accounts d ON d.uid=u.id LEFT JOIN ox_account_requests r ON r.uid=u.id
 LEFT JOIN (SELECT uid, count(*) AS n, max(expires) AS last_expiry FROM ox_login_sessions
   WHERE expires>now() AND $4='sessions' GROUP BY uid) active ON active.uid=u.id
 WHERE ($4<>'sessions' OR active.n>0) AND ($4<>'requests' OR r.uid IS NOT NULL)
 AND (NOT $1::boolean OR r.state='pending') AND ($2='' OR strpos(lower(concat_ws(' ',u.member_no::text,u.first_name,u.last_name,COALESCE(u.username,'ox_'||u.member_no::text))),$2)>0)
 ORDER BY CASE WHEN $4='requests' THEN r.requested_at END DESC,
 CASE WHEN $4='finance' THEN u.usd_balance_cents END DESC,
 u.created_at DESC, u.member_no DESC LIMIT 21 OFFSET $3`,[pending,search,page*20,scope])).rows
 const daily=req.query.overview==='1'?(await pool.query(`
 WITH counts AS (
   SELECT (created_at AT TIME ZONE 'Asia/Baku')::date AS d, count(*)::int AS n
   FROM ox_login_users WHERE created_at>=now()-interval '61 days' GROUP BY 1
 ), days AS (
   SELECT (now() AT TIME ZONE 'Asia/Baku')::date - i AS d FROM generate_series(0,59) AS g(i)
 )
 SELECT to_char(days.d,'YYYY-MM-DD') AS day, coalesce(counts.n,0) AS n
 FROM days LEFT JOIN counts USING(d) ORDER BY days.d`)).rows:undefined
 return {stats,daily,services:{google:!!env.GOOGLE_CLIENT_ID,mail:!!env.RESEND_API_KEY},more:members.length>20,members:members.slice(0,20)}
}
module.exports=async(req,res)=>{
 res.setHeader('Cache-Control','private, no-store')
 res.setHeader('X-Content-Type-Options','nosniff')
 const reply=(obj,status=200)=>res.status(status).json(obj)
 const cookies=Object.fromEntries((req.headers.cookie||'').split(/; */).map(s=>s.split('=')))
 const old=hash(cookies[cookieName]||'')
 const owner=emailOf(env.OX_ADMIN_EMAIL)
 const enabled=valid(owner)&&env.VERCEL_ENV==='production'
 const adminKey='admin:'+hash(owner),adminCookie='__Host-oxadmin'
 const adminToken=hash(cookies[adminCookie]||'')
 const authorize=async()=>{
  if(!enabled||!cookies[adminCookie]||!(await pool.query('SELECT 1 FROM ox_admin_access WHERE owner_key=$1 AND session_digest=$2 AND expires>now()',[adminKey,adminToken])).rowCount)fail('denied',401)
 }
 const cookie=(name,value,ttl)=>name+'='+value+'; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age='+ttl
 try{
  if(req.method==='GET'){
   if(req.query.action==='google'){
    const nonce=random()
    res.setHeader('Set-Cookie',cookie('__Host-oxnonce',nonce,900))
    return reply({client:env.GOOGLE_CLIENT_ID||'',nonce})
   }
   await init()
   if(req.query.action==='admin'){
    await authorize()
    return reply(await dashboard(req))
   }
   const u=await current(old)
   return reply({user:u||null,mail:!!env.RESEND_API_KEY,google:!!env.GOOGLE_CLIENT_ID})
  }
  if(req.method!=='POST'||!['https://www.oxinvo.com','https://oxinvo.com'].includes(req.headers.origin)||req.headers['x-ox']!=='1'||!req.headers['content-type']?.startsWith('application/json'))return reply({error:'denied'},403)
  const b=req.body
  if(!b||JSON.stringify(b).length>12000)fail('invalid')
  await init()
  const ip=(req.headers['x-vercel-forwarded-for']||req.headers['x-real-ip']||'unknown').split(',')[0]
  if(b.action==='adminDemo'){
   await authorize()
   await limit('demo-admin:'+adminKey,100,60)
   return reply(await transaction(c=>demo.run(c,null,b,true)))
  }
  if(['demoSync','demoOpen','demoClose'].includes(b.action)){
   const member=await current(old)
   if(!member||member.id!==b.memberId)fail('denied',401)
   if(b.action!=='demoSync')await limit('demo-order:'+member.id,90,60)
   else await limit('demo-sync:'+member.id,150,60)
   return reply(await transaction(c=>demo.run(c,member.id,b)))
  }
  await limit('ip'+ip,50,600)
  if(randomInt(10)===0)await pool.query("DELETE FROM ox_login_limits WHERE expires<now();DELETE FROM ox_login_codes WHERE issued<now()-interval '5 minutes';DELETE FROM ox_login_sessions WHERE expires<now()")
  const {action,purpose}=b
  if(action==='adminLogout'){
   await pool.query('UPDATE ox_admin_access SET session_digest=NULL,expires=NULL WHERE owner_key=$1 AND session_digest=$2',[adminKey,adminToken])
   res.setHeader('Set-Cookie',cookie(adminCookie,'',0))
   return reply({ok:true})
  }
  if(['adminSend','adminSet','adminLogin'].includes(action)){
   if(!enabled)fail('service',503)
   if(b.username!=='admin')fail('login',401)
   if(action==='adminSend')return reply(await start(owner,'admin','az',ip))
   const pw=clean(b.password)
   if(action==='adminSet'){
    if(Array.from(pw.trim()).length<12||pw.length>128)fail('weak')
    if(!/^[0-9]{6}$/.test(clean(b.code))||!/^[a-f0-9]{64}$/.test(clean(b.ticket)))fail('badcode')
    const digest=hash(b.ticket+b.code)
    const hit=await pool.query("UPDATE ox_login_codes SET tries=tries+1 WHERE email=$1 AND purpose='admin' AND tries<5 AND issued>now()-interval '5 minutes' RETURNING digest",[adminKey])
    if(!hit.rowCount||!same(hit.rows[0].digest,digest))fail('badcode')
    const salt=random(),stored=salt+':'+(await passwordKey(pw,salt)).toString('hex')
    await transaction(async c=>{
     const used=await c.query("DELETE FROM ox_login_codes WHERE email=$1 AND purpose='admin' AND digest=$2 AND issued>now()-interval '5 minutes' RETURNING email",[adminKey,digest])
     if(!used.rowCount)fail('badcode')
     await c.query('INSERT INTO ox_admin_access(owner_key,password_hash) VALUES($1,$2) ON CONFLICT(owner_key) DO UPDATE SET password_hash=excluded.password_hash,session_digest=NULL,expires=NULL',[adminKey,stored])
    })
    return reply({ok:true})
   }
   await limit('adminLogin'+ip,6,900)
   await limit('adminAll',60,900)
   if(!pw||pw.length>128)fail('login',401)
   const stored=(await pool.query('SELECT password_hash FROM ox_admin_access WHERE owner_key=$1',[adminKey])).rows[0]?.password_hash
   const [salt,digest]=(stored||random()+':').split(':')
   const candidate=(await passwordKey(pw,salt)).toString('hex')
   if(!digest||!same(digest,candidate))fail('login',401)
   const token=random(),ttl=14400
   const ok=await pool.query("UPDATE ox_admin_access SET session_digest=$1,expires=now()+$2*interval '1 second' WHERE owner_key=$3 AND password_hash=$4 RETURNING owner_key",[hash(token),ttl,adminKey,stored])
   if(!ok.rowCount)fail('login',401)
   res.setHeader('Set-Cookie',cookie(adminCookie,token,ttl))
   return reply({ok:true})
  }
  if(action==='logout'||action==='delete'){
   if(action==='delete'){
    if(b.confirm!=='delete')fail('invalid')
    await pool.query('DELETE FROM ox_login_users WHERE id=(SELECT uid FROM ox_login_sessions WHERE digest=$1 AND expires>now())',[old])
   }else await pool.query('DELETE FROM ox_login_sessions WHERE digest=$1',[old])
   res.setHeader('Set-Cookie',cookie(cookieName,'',0))
   return reply({ok:true})
  }
  if(['profile','request','review'].includes(action)){
   if(action==='review'){
    await authorize()
    if(!/^\d{8,16}$/.test(clean(b.number)))fail('invalid')
    const r=await pool.query(`UPDATE ox_account_requests SET state='reviewed',reviewed_at=now()
     WHERE uid=(SELECT id FROM ox_login_users WHERE member_no=$1) AND state='pending' RETURNING uid`,[b.number])
    if(!r.rowCount)fail('invalid',409)
    return reply({ok:true})
   }
   const member=await current(old)
   if(!member)fail('login',401)
   if(action==='request'){
    if(!member.firstName||!member.lastName)fail('names')
    if(b.withdraw===true)await pool.query('DELETE FROM ox_account_requests WHERE uid=$1',[member.id])
    else await pool.query('INSERT INTO ox_account_requests(uid) VALUES($1) ON CONFLICT DO NOTHING',[member.id])
   }else{
    const pair=names(b)
    const username=clean(b.username??member.username).trim().toLowerCase().replace(/^@/,'')
    const auto=username==='ox_'+member.memberNo
    if(!auto&&(!/^[a-z][a-z0-9_]{2,23}$/.test(username)||/^(ox_|admin|support|moderator|oxinvo|official|system|root)/.test(username)))fail('handle')
    try{
     await pool.query('UPDATE ox_login_users SET first_name=$1,last_name=$2,username=$3 WHERE id=$4',[...pair,auto?null:username,member.id])
    }catch(e){if(e.code==='23505')fail('taken',409);throw e}
   }
   return reply({user:await current(old)})
  }
  const email=emailOf(b.email)
  if(action!=='google'&&!valid(email))fail('email')
  if(action==='send'||action==='verify'){
   if(!['signup','reset'].includes(purpose))fail('invalid')
   if(action==='send')return reply(await start(email,purpose,['az','tr'].includes(b.lang)?b.lang:'en',ip))
   const id=await finish(email,purpose,b)
   if(purpose==='reset')return reply({reset:true})
   return await login(id)
  }
  if(action==='google')return await login(await googleLogin(b,cookies))
  if(action!=='login')fail('invalid')
  const checked=await passwordLogin(email,clean(b.password))
  return await login(null,checked)
  async function login(id,checked){
   const token=random(),ttl=b.remember===true?2592000:86400
   await transaction(async c=>{
    if(checked)id=(await c.query('SELECT id FROM ox_login_users WHERE email=$1 AND password_hash=$2 FOR UPDATE',[checked.email,checked.stored])).rows[0]?.id
    if(!id)fail('login',401)
    await c.query('DELETE FROM ox_login_sessions WHERE digest=$1',[old])
    await c.query("INSERT INTO ox_login_sessions VALUES($1,$2,now()+$3*interval '1 second')",[hash(token),id,ttl])
   })
   res.setHeader('Set-Cookie',[cookie(cookieName,token,ttl),cookie('__Host-oxnonce','',0)])
   return reply({ok:true})
  }
 }catch(e){
  if(!e.reason)console.error('auth: unavailable',String(e.code||e.name).slice(0,32))
  return reply({error:e.reason||'service'},e.http||503)
 }
}
