'use strict'
const {PracticeEngine,Instruments,SyntheticFeed}=require('../engine')
const {randomUUID}=require('node:crypto')
const instruments=new Instruments()
const schema=`
CREATE TABLE IF NOT EXISTS ox_demo_accounts(
 uid uuid PRIMARY KEY REFERENCES ox_login_users(id) ON DELETE CASCADE,
 enabled boolean NOT NULL DEFAULT false,
 available bigint NOT NULL DEFAULT 0 CHECK(available BETWEEN 0 AND 9007199254740991),
 positions jsonb NOT NULL DEFAULT '{"open":[],"closed":[]}',
 revision bigint NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS ox_demo_events(
 uid uuid NOT NULL REFERENCES ox_demo_accounts(uid) ON DELETE CASCADE,
 event_id uuid NOT NULL, kind text NOT NULL, delta bigint NOT NULL,
 at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(uid,event_id));`

function invalid(code,status=400){throw Object.assign(Error(code),{reason:code,http:status})}
const uuid=id=>typeof id==='string'&&/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i.test(id)
async function run(c,uid,b,admin=false){
 const isRead=b.action==='demoSync'
 if(admin){
  if(!/^\d{1,18}$/.test(String(b.number)))invalid('invalid')
  const user=await c.query('SELECT id FROM ox_login_users WHERE member_no=$1',[b.number])
  if(!user.rowCount)invalid('missing',404)
  uid=user.rows[0].id
  await c.query('INSERT INTO ox_demo_accounts(uid) VALUES($1) ON CONFLICT DO NOTHING',[uid])
 }
 const row=(await c.query('SELECT * FROM ox_demo_accounts WHERE uid=$1 FOR UPDATE',[uid])).rows[0]
 if(!row){
  if(!isRead)invalid('demoDenied',403)
  return {enabled:false,availableCents:0,open:[],closed:[],revision:0}
 }
 const ledger=row.positions
 ledger.availableCents=Number(row.available)
 const engine=new PracticeEngine(new SyntheticFeed(instruments))
 const now=Math.floor(Date.now()/1000)
 const done=engine.settle(ledger,now,b.action==='demoClose'&&uuid(b.id)?b.id:undefined)
 for(const p of done)ledger.availableCents+=p.amount*100+Math.round(p.pnl*100)
 let changed=done.length>0,opened=null
 if(!isRead&&b.action!=='demoClose'){
  if(!uuid(b.requestId))invalid('invalid')
  const duplicate=await c.query('SELECT 1 FROM ox_demo_events WHERE uid=$1 AND event_id=$2',[uid,b.requestId])
  if(!duplicate.rowCount){
   const before=ledger.availableCents
   if(admin){
    if(b.mode==='add'){
     if(!Number.isSafeInteger(b.cents)||b.cents<100||b.cents>100000000)invalid('invalid')
     ledger.availableCents+=b.cents
     row.enabled=true
    }else if(b.mode==='pause'||b.mode==='resume'){
     row.enabled=b.mode==='resume'
    }else invalid('invalid')
   }else{
    if(b.action!=='demoOpen'||!row.enabled)invalid('demoDenied',403)
    if(ledger.open.length>=30)invalid('demoLimit')
    if(typeof b.asset!=='string'||!instruments.index.has(b.asset))invalid('invalid')
    const seconds=b.deadline==null?b.seconds:b.deadline-now
    if(b.deadline!=null&&!Number.isSafeInteger(b.deadline))invalid('invalid')
    try{
     const p=engine.open(ledger,b.asset,b.side,b.amount,seconds,now,b.stop,b.take,randomUUID())
     ledger.availableCents-=p.amount*100
     opened=p.id
    }catch(e){
     if(['insufficient','badRisk','invalid'].includes(e.message))invalid(e.message)
     throw e
    }
   }
   if(!Number.isSafeInteger(ledger.availableCents))invalid('invalid')
   await c.query('INSERT INTO ox_demo_events(uid,event_id,kind,delta) VALUES($1,$2,$3,$4)',
    [uid,b.requestId,admin?b.mode:'open',ledger.availableCents-before])
   changed=true
  }
 }
 if(changed){
  ledger.closed=ledger.closed.slice(0,250)
  row.revision=(await c.query(`UPDATE ox_demo_accounts SET enabled=$2,available=$3,positions=$4,revision=revision+1
   WHERE uid=$1 RETURNING revision`,[uid,row.enabled,ledger.availableCents,JSON.stringify({open:ledger.open,closed:ledger.closed})])).rows[0].revision
 }
 const summary={enabled:row.enabled,availableCents:ledger.availableCents,revision:Number(row.revision)}
 if(admin)return summary
 if(isRead&&b.revision===summary.revision)return {...summary,unchanged:true}
 return {...summary,opened,open:ledger.open,closed:ledger.closed}
}
module.exports={schema,run}
