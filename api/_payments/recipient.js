'use strict'
const {randomBytes,createCipheriv,createDecipheriv}=require('node:crypto')
const {transaction,fail}=require('./db')
const {z}=require('zod')
function key(){
 const s=process.env.OX_CARD_STORAGE_KEY
 if(!/^[0-9a-f]{64}$/i.test(s||''))fail('storage',503)
 return Buffer.from(s,'hex')
}
function seal(card){
 const iv=randomBytes(12), cipher=createCipheriv('aes-256-gcm',key(),iv)
 const value=Buffer.concat([cipher.update(JSON.stringify(card),'utf8'),cipher.final()])
 return Buffer.concat([iv,cipher.getAuthTag(),value]).toString('base64')
}
function read(value){
 if(value==='off')return null
 if(!value)return validate(process.env.OX_RECEIVING_CARD,process.env.OX_RECEIVING_NAME)
 const buf=Buffer.from(value,'base64')
 const cipher=createDecipheriv('aes-256-gcm',key(),buf.subarray(0,12))
 cipher.setAuthTag(buf.subarray(12,28))
 return JSON.parse(Buffer.concat([cipher.update(buf.subarray(28)),cipher.final()]).toString('utf8'))
}
function validate(n='',s=''){
 const number=n.replace(/[ -]/g,''),name=s.trim()
 if(!/^\d{16}$/.test(number)||/^(\d)\1+$/.test(number)||!name||name.length>90||/[<>\p{Cc}]/u.test(name))return null
 const sum=[...number].reduce((r,x,i)=>r+(i%2?+x:x*2-(x>4?9:0)),0)
 return sum%10?null:{number,name}
}
const limit=4
function list(value){
 const stored=read(value)
 // Older configurations hold a single encrypted card or use the environment fallback.
 return !stored?[]:stored.cards || [{...stored,enabled:true}]
}
function active(value){return list(value).filter(card=>card.enabled)}
const revision=z.int().positive(), slot=z.int().min(0).max(limit-1)
const common={action:z.literal('recipient'),revision}
const fields={number:z.string().max(32),name:z.string().max(90)}
const schema=z.union([
 z.strictObject({...common,op:z.literal('add'),...fields}),
 z.strictObject({...common,op:z.literal('replace'),slot,...fields}),
 z.strictObject({...common,op:z.enum(['pause','resume','remove','up','down']),slot}),
 z.strictObject({...common,enabled:z.boolean(),...fields}),
])
async function save(body){
 const parsed=schema.safeParse(body)
 if(!parsed.success)fail('invalid',422)
 const b=parsed.data
 await transaction(async c=>{
  const cfg=(await c.query('SELECT receiving_card FROM ox_azn_config WHERE revision=$1 FOR UPDATE',[b.revision])).rows[0]
  if(!cfg)fail('stale',409)
  const cards=list(cfg.receiving_card)
  // An older admin page cannot accidentally overwrite the whole directory.
  if(!b.op && cards.length>1)fail('stale',409)
  const op=b.op || (b.enabled?(cards.length?'replace':'add'):'remove')
  const i=op==='add'?cards.length:(b.slot??0)
  if(op!=='add'&&!cards[i])fail('stale',409)
  const previous=cards[i]?.number.slice(-4)
  let target=cards[i],position=i
  if(op==='add'||op==='replace'){
   if(i>=limit)fail('cardLimit',422)
   const card=validate(b.number,b.name)
   if(!card)fail('badCard',422)
   if(cards.some((v,k)=>k!==i&&v.number===card.number))fail('sameCard',409)
   target=cards[i]={...card,enabled:cards[i]?.enabled??true}
  }else if(op==='remove')cards.splice(i,1)
  else if(op==='pause'||op==='resume')target.enabled=op==='resume'
  else{
   position=i+(op==='up'?-1:1)
   if(!cards[position])fail('invalid',422)
   cards[i]=cards[position]
   cards[position]=target
  }
  await c.query('UPDATE ox_azn_config SET receiving_card=$1,revision=revision+1 WHERE revision=$2',[cards.length?seal({cards}):'off',b.revision])
  await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin','recipient.change',$1)",
    [{revision:b.revision+1,op,previous,position:position+1,enabled:op!=='remove'&&target.enabled,last4:target.number.slice(-4)}])
 })
}
module.exports={save,list,active,limit}
