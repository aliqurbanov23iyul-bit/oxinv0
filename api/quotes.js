'use strict'
// Fixed upstream endpoints. Daily FX and exchange data are for display only.
const cryptoAssets=new Set('BTC ETH SOL XRP BNB ADA DOGE AVAX DOT LINK LTC ATOM UNI NEAR XLM BCH APT ARB OP FIL ALGO SUI ICP TRX'.split(' '))
const cache=new Map()
async function cached(key,ttl,load){
 const now=Date.now(),prev=cache.get(key)
 if(prev&&prev.until>now)return prev.promise
 const promise=load()
 cache.set(key,{promise,until:now+ttl})
 try{return await promise}catch(e){cache.delete(key);throw e}
}
async function read(url){
 const r=await fetch(url,{signal:AbortSignal.timeout(8000)})
 if(!r.ok)throw Error('provider')
 return r.text()
}
const valid=x=>Number.isFinite(x)&&x>0
async function ecb(){
 const xml=await read('https://www.ecb.europa.eu/stats/eurofxref/eurofxref-hist-90d.xml')
 const points=[]
 for(const day of xml.matchAll(/<Cube\s+time=['"](\d{4}-\d\d-\d\d)['"]>([\s\S]*?)<\/Cube>/g)){
  const rates={EUR:1}
  for(const m of day[2].matchAll(/currency=['"]([A-Z]{3})['"]\s+rate=['"]([\d.]+)['"]/g))if(valid(+m[2]))rates[m[1]]=+m[2]
  if(rates.USD)points.push([day[1],rates])
 }
 if(!points.length)throw Error()
 return points.reverse()
}
async function cbar(){
 const today=Date.now()+14400000
 const days=await Promise.allSettled(Array.from({length:7},async (_,i)=>{
  const date=new Date(today-i*86400000).toISOString().slice(0,10).split('-').reverse().join('.')
  const xml=await read('https://www.cbar.az/currencies/'+date+'.xml')
  const day=xml.match(/ValCurs Date="([\d.]+)"/)[1].split('.').reverse().join('-')
  const rates={AZN:1}
  for(const m of xml.matchAll(/<Valute Code="([A-Z]{3})">\s*<Nominal>([\d.]+)[^<]*<\/Nominal>[\s\S]*?<Value>([\d.]+)<\/Value>/g)){
   const rate=+m[3]/+m[2]
   if(valid(rate))rates[m[1]]=rate
  }
  if(!rates.USD)throw Error()
  return [day,rates]
 }))
 const rows=[...new Map(days.filter(x=>x.status==='fulfilled').map(x=>x.value))].reverse()
 if(!rows.length)throw Error()
 return rows
}
async function candles(asset,interval){
 const raw=JSON.parse(await read('https://api.kraken.com/0/public/OHLC?pair='+asset+'USD&interval='+interval))
 if(raw.error?.length)throw Error()
 const rows=Object.values(raw.result).find(Array.isArray)
 const points=rows.slice(-120).map(r=>[r[0]*1000,...r.slice(1,5).map(Number)]).filter(x=>x.every(valid))
 if(points.length<2)throw Error()
 return {source:'Kraken',interval,points}
}
module.exports=async(req,res)=>{
 if(req.method!=='GET')return res.status(405).end()
 const {pair,interval='1'}=req.query
 if(pair==='balances'){
  try{
   const days=await cached('cbar',1800000,cbar)
   const [date,rates]=days.reduce((a,b)=>a[0]>b[0]?a:b)
   if(Date.now()-Date.parse(date)>7*86400000)throw Error()
   const currencies=Object.fromEntries(Object.entries(rates).filter(([code])=>!['XAU','XAG','XPT','XPD','SDR'].includes(code)))
   res.setHeader('Cache-Control','public, s-maxage=1800')
   return res.status(200).json({date,rates:currencies,source:'CBAR'})
  }catch{return res.status(503).json({error:'unavailable'})}
 }
 if(interval==='trades' && ['BTC-USD','ETH-USD','SOL-USD'].includes(pair)){
  try{
   const data=await cached('trades:'+pair,10000,async()=>{
    const raw=JSON.parse(await read('https://api.kraken.com/0/public/Trades?pair='+pair.replace('-','')))
    const rows=Object.values(raw.result).find(Array.isArray)
    const points=rows.map(r=>[Math.floor(+r[2]*1000),+r[0],+r[6]]).filter(r=>r.every(valid))
    if(!points.length)throw Error()
    return {source:'Kraken',interval,points}
   })
   res.setHeader('Cache-Control','public, s-maxage=10')
   return res.status(200).json(data)
  }catch{return res.status(503).json({error:'unavailable'})}
 }
 if(typeof pair!=='string'||!/^[A-Z]{3,5}-[A-Z]{3}$/.test(pair)||!['1','5','15','60'].includes(interval))return res.status(400).json({error:'pair'})
 const [a,b]=pair.split('-')
 try{
  if(cryptoAssets.has(a)&&b==='USD'){
   const response=await cached(pair+interval,15000,()=>candles(a,interval))
   res.setHeader('Cache-Control','public, s-maxage=15')
   return res.status(200).json(response)
  }
  const local=b==='AZN'||a==='AZN'||['XAU','XAG','XPT','XPD'].includes(a)
  const rows=await cached(local?'cbar':'ecb',1800000,local?cbar:ecb)
  const points=rows.filter(([,rates])=>rates[a]&&rates[b]).map(([day,rates])=>[Date.parse(day),local?rates[a]/rates[b]:rates[b]/rates[a]])
  if(!points.length)return res.status(404).json({error:'pair'})
  res.setHeader('Cache-Control','public, s-maxage=1800')
  return res.status(200).json({source:local?'CBAR':'ECB',interval:'1D',points})
 }catch{return res.status(503).json({error:'unavailable'})}
}
