'use strict'
const {z}=require('zod')
const {transaction,fail}=require('./db')
const funding=require('./funding')
const patterns={
  evm:/^0x[0-9a-fA-F]{40}$/,
  tron:/^T[1-9A-HJ-NP-Za-km-z]{33}$/,
  sol:/^[1-9A-HJ-NP-Za-km-z]{32,44}$/,
  ton:/^(EQ|UQ)[A-Za-z0-9_-]{46}$/,
  btc:/^(?:[13][1-9A-HJ-NP-Za-km-z]{25,34}|bc1[qp][023456789acdefghjklmnpqrstuvwxyz]{38,58})$/,
  ltc:/^(?:[LM3][1-9A-HJ-NP-Za-km-z]{25,34}|ltc1[qp][023456789acdefghjklmnpqrstuvwxyz]{38,58})$/,
  doge:/^D[1-9A-HJ-NP-Za-km-z]{33}$/,
  xrp:/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/
}
const formats={TRC20:'tron',BEP20:'evm',ERC20:'evm',Base:'evm',Solana:'sol',TON:'ton',Bitcoin:'btc',Ethereum:'evm',Litecoin:'ltc',TRON:'tron',Dogecoin:'doge','XRP Ledger':'xrp'}
function options(networks){
 return Object.entries(networks).flatMap(([asset,nets])=>nets.map(network=>({asset,network,logo:asset.toLowerCase(),format:formats[network]})))
}
function validate(body,networks){
 const input=z.strictObject({action:z.literal('wallet'),revision:z.int().positive(),asset:z.string(),network:z.string(),address:z.string().trim().max(100),memo:z.string().trim().max(48),visible:z.boolean()}).safeParse(body)
 if(!input.success)fail('invalid',422)
 const m=input.data
 const opt=options(networks).find(x=>x.asset===m.asset&&x.network===m.network)
 if(!opt)fail('invalid',422)
 if(!m.address){
   if(m.visible||m.memo)fail('addressError',422)
   return m
 }
 if(!patterns[opt.format]?.test(m.address)||/^0x0{40}$/i.test(m.address)||/^(.)\1+$/.test(m.address))fail('addressError',422)
 if(m.memo && !(opt.format==='xrp' && /^\d{1,10}$/.test(m.memo) && Number(m.memo)<=4294967295 || opt.format==='ton' && /^[\w.-]+$/.test(m.memo)))fail('memoError',422)
 return m
}
function present(rows,networks,admin){
 return options(networks).flatMap(opt=>{
   const m=rows.find(x=>x.asset===opt.asset&&x.network===opt.network)
   if(admin)return [{...opt,address:m?.address||'',memo:m?.memo||'',visible:!!m?.visible, accepting:!!m?.accepting}]
   if(!m?.visible)return []
   return [{asset:opt.asset,network:opt.network,logo:opt.logo,...(m.accepting ? {accepting:true}:{}),masked:m.address.slice(0,6)+'…'+m.address.slice(-4)}]
 })
}
async function saveWallet(body,networks){
 const {accepting=false,...input}=body
 const m=validate(input,networks)
 if(typeof accepting!=='boolean'||accepting&&(!m.visible||m.asset!=='USDT'||!funding.valid(m.network,m.address)))fail('addressError',422)
 await transaction(async c=>{
   const rev=await c.query('UPDATE ox_azn_config SET revision=revision+1 WHERE revision=$1 RETURNING revision',[m.revision])
   if(!rev.rowCount)fail('stale',409)
   if(!m.address)await c.query('DELETE FROM ox_wallet_directory WHERE asset=$1 AND network=$2',[m.asset,m.network])
   else await c.query('INSERT INTO ox_wallet_directory(asset,network,address,memo,visible,accepting) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT(asset,network) DO UPDATE SET address=excluded.address,memo=excluded.memo,accepting=excluded.accepting,visible=excluded.visible,updated_at=now()',[m.asset,m.network,m.address,m.memo,m.visible,accepting])
   await c.query("INSERT INTO ox_azn_events(actor,event,detail) VALUES('admin','wallet.directory',$1)",[{asset:m.asset,network:m.network,visible:m.visible,accepting,removed:!m.address,revision:m.revision+1}])
 })
}
module.exports={validate,present,saveWallet}
