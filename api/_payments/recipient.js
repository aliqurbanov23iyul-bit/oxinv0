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
async function save(body){
 const parsed=z.strictObject({action:z.literal('recipient'),revision:z.int().positive(),enabled:z.boolean(),number:z.string().max(32),name:z.string().max(90)}).safeParse(body)
 if(!parsed.success)fail('invalid',422)
 const {revision,enabled,number,name}=parsed.data
 const target=validate(number,name)
 if(enabled&&!target)fail('badCard',422)
 await transaction(async c=>{
  const result=await c.query('UPDATE ox_azn_config SET receiving_card=$1,revision=revision+1 WHERE revision=$2',[enabled?seal(target):'off',revision])
  if(!result.rowCount)fail('stale',409)
  await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin','recipient.change',$1)",[{revision:revision+1,enabled,last4:enabled?target.number.slice(-4):null}])
 })
}
module.exports={save,read}
