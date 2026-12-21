'use strict'
const {fail}=require('./db')
const {createHash}=require('node:crypto')
const networks=['TRC20','BEP20','ERC20']
function valid(network,address){
 if(!networks.includes(network)||typeof address!=='string')return false
 if(network!=='TRC20')return /^0x[a-fA-F0-9]{40}$/.test(address)&&!/^0x0+$/i.test(address)
 if(!/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address))return false
 const alphabet='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz'
 let value=0n
 for(const x of address)value=value*58n+BigInt(alphabet.indexOf(x))
 const raw=Buffer.from(value.toString(16).padStart(50,'0'),'hex')
 const sha=b=>createHash('sha256').update(b).digest()
 return raw.length===25&&raw[0]===65&&sha(sha(raw.subarray(0,21))).subarray(0,4).equals(raw.subarray(21))
}
function tx(s){
 const v=String(s||'').trim().replace(/^0x/i,'').toLowerCase()
 if(!/^[a-f0-9]{64}$/.test(v)||/^0+$/.test(v))fail('badTx',422)
 return v
}
function source(m,s){
 const v=(s||'').trim()
 if(m.asset==='USDT'){
  if(!valid(m.network,v)||v.toLowerCase()===m.address.toLowerCase())fail('badSource',422)
  return m.network==='TRC20'?v:v.toLowerCase()
 }
 if(!/^[a-z0-9_-]{5,48}$/i.test(v)||/\d{12}/.test(v))fail('badSource',422)
 return v.toUpperCase()
}
function receipt(m,s){
 if(m.asset==='USDT')return createHash('sha256').update('USDT:'+tx(s)).digest('hex')
 if(!/^[A-Za-z0-9_-]{5,64}$/.test(s||''))fail('invalid',422)
 return createHash('sha256').update(s.toUpperCase()).digest('hex')
}
module.exports={networks,valid,tx,source,receipt}
