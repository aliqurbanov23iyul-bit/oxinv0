'use strict'
const {createCipheriv,randomBytes,hkdfSync}=require('node:crypto')
const {fail}=require('./db')
const {z}=require('zod')
const {parse}=require('./catalog')
const input=z.union([
 z.strictObject({action:z.literal('brokerKey'),remove:z.literal(true)}),
 z.strictObject({action:z.literal('brokerKey'),key:z.string().trim().regex(/^[!-~]{8,4096}$/)})
])
function seal(secret){
 const root=process.env.OX_CARD_STORAGE_KEY
 if(!/^[a-f0-9]{64}$/i.test(root||''))fail('storage',503)
 const key=hkdfSync('sha256',Buffer.from(root,'hex'),Buffer.alloc(32),'oxinvo/broker/v1',32)
 const iv=randomBytes(12)
 const cipher=createCipheriv('aes-256-gcm',key,iv)
 return Buffer.concat([iv,cipher.update(secret,'utf8'),cipher.final(),cipher.getAuthTag()])
}
async function status(pool){
 const result=await pool.query('SELECT updated FROM ox_broker_key WHERE singleton')
 // No live order adapter is installed. Stored credentials alone never authorize trading.
 return {configured:!!result.rowCount,updated:result.rows[0]?.updated||null,trading:false}
}
async function save(pool,body){
 const b=parse(input,body)
 if(b.remove)await pool.query('DELETE FROM ox_broker_key WHERE singleton')
 else await pool.query('INSERT INTO ox_broker_key(sealed) VALUES($1) ON CONFLICT(singleton) DO UPDATE SET sealed=excluded.sealed,updated=now()',[seal(b.key)])
 return status(pool)
}
module.exports={status,save}
