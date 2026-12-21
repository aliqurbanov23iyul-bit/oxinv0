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
 if(!value)return process.env.OX_RECEIVING_NAME?.trim()?validate(process.env.OX_RECEIVING_CARD,process.env.OX_RECEIVING_NAME):null
 const buf=Buffer.from(value,'base64')
 const cipher=createDecipheriv('aes-256-gcm',key(),buf.subarray(0,12))
 cipher.setAuthTag(buf.subarray(12,28))
 return JSON.parse(Buffer.concat([cipher.update(buf.subarray(28)),cipher.final()]).toString('utf8'))
}
function validate(n='',s=''){
 const number=n.normalize('NFKC').replace(/[\s\p{Pd}\u200b-\u200f\u2060\ufeff]/gu,'')
    .replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15))
 const name=s.trim()
 if(!/^\d{16}$/.test(number)||/^(\d)\1+$/.test(number))return null
 const sum=[...number].reduce((r,x,i)=>r+(i%2?+x:x*2-(x>4?9:0)),0)
 return sum%10?null:{number,name}
}
const limit=4
function directory(value){
 const stored=read(value)
 // Older configurations hold a single encrypted card or use the environment fallback.
 return !stored?{cards:[]}:stored.cards?stored:{cards:[{...stored,enabled:true}]}
}
function list(value){return directory(value).cards}
function active(value){return list(value).filter(card=>card.enabled)}
const revision=z.int().positive(), slot=z.int().min(0).max(limit-1)
const common={action:z.literal('recipient'),revision}
const fields={number:z.string().max(96),name:z.string().max(90).optional().default('')}
const draftSlot=z.int().min(-1).max(limit-1)
const schema=z.union([
 z.strictObject({...common,op:z.literal('add'),...fields,allowDraft:z.boolean().optional()}),
 z.strictObject({...common,op:z.literal('replace'),slot,...fields,allowDraft:z.boolean().optional()}),
 z.strictObject({...common,op:z.literal('draft'),slot:draftSlot,...fields}),
 z.strictObject({...common,op:z.literal('discard'),slot:draftSlot}),
 z.strictObject({...common,op:z.enum(['pause','resume','remove','up','down']),slot}),
 z.strictObject({...common,enabled:z.boolean(),...fields}),
])
// Only an explicit admin edit may retrieve a saved draft. Never include it in the catalog or audit.
async function loadDraft(pool,body){
 const parsed=z.strictObject({action:z.literal('recipientDraft'),revision,slot:draftSlot}).safeParse(body)
 if(!parsed.success)fail('invalid',422)
 const {slot:i,revision:rev}=parsed.data
 const cfg=(await pool.query('SELECT receiving_card FROM ox_azn_config WHERE revision=$1',[rev])).rows[0]
 if(!cfg)fail('stale',409)
 const state=directory(cfg.receiving_card)
 const draft=i===-1?state.draft:state.cards[i]?.draft
 if(!draft)fail('missing',404)
 return {number:draft.number,name:draft.name}
}
async function save(body){
 const parsed=schema.safeParse(body)
 if(!parsed.success)fail('invalid',422)
 const b=parsed.data
 return transaction(async c=>{
  const cfg=(await c.query('SELECT receiving_card FROM ox_azn_config WHERE revision=$1 FOR UPDATE',[b.revision])).rows[0]
  if(!cfg)fail('stale',409)
  const state=directory(cfg.receiving_card)
  const {cards}=state
  if(!b.op && (cards.length>1||state.draft||cards[0]?.draft))fail('stale',409)
  let op=b.op || (b.enabled?(cards.length?'replace':'add'):'remove')
  const isNew=op==='add'||b.slot===-1
  const i=isNew?cards.length:(b.slot??0)
  if(!isNew&&!cards[i])fail('stale',409)
  const previous=cards[i]?.number.slice(-4)
  let target=cards[i],position=i
  if(op==='add'||op==='replace'){
   if(i>=limit)fail('cardLimit',422)
   const card=validate(b.number,b.name)
   const duplicate=card&&cards.some((v,k)=>k!==i&&v.number===card.number)
   if(!card||duplicate){
    if(!b.allowDraft)fail(duplicate?'sameCard':'badCard',duplicate?409:422)
    op='draft'
   }else{
    target=cards[i]={...card,enabled:cards[i]?.enabled??true}
    if(isNew)delete state.draft
   }
  }else if(op==='remove')cards.splice(i,1)
  else if(op==='pause'||op==='resume')target.enabled=op==='resume'
  else if(op==='up'||op==='down'){
   position=i+(op==='up'?-1:1)
   if(!cards[position])fail('invalid',422)
   cards[i]=cards[position]
   cards[position]=target
  }
  const privateEdit=op==='draft'||op==='discard'
  if(privateEdit){
   const holder=isNew?state:target
   if(op==='discard')delete holder.draft
   else{
    if(i>=limit)fail('cardLimit',422)
    if(!b.number.trim()&&!b.name.trim())fail('invalid',422)
    const card=validate(b.number,b.name)
    const reason=!card?'digits':cards.some((v,k)=>k!==i&&v.number===card.number)?'duplicate':'confirm'
    holder.draft={number:b.number,name:b.name,reason}
   }
  }
  await c.query('UPDATE ox_azn_config SET receiving_card=$1,revision=revision+1 WHERE revision=$2',[cards.length||state.draft?seal(state):'off',b.revision])
  const detail={revision:b.revision+1,op,position:position+1}
  if(!privateEdit)Object.assign(detail,{previous,enabled:op!=='remove'&&target.enabled,last4:target.number.slice(-4)})
  await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin','recipient.change',$1)",[detail])
  return op
 })
}
module.exports={save,list,active,limit,directory,loadDraft}
