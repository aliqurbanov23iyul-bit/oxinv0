import assert from 'node:assert/strict'
import {lab} from './lab.mjs'
export async function spotLab() {
  delete process.env.OX_SPOT_ENABLED
  process.env.OX_RECEIVING_CARD='4242424242424242'
  process.env.OX_RECEIVING_NAME='TEST'
  const l=await lab(), local=global.fetch, u=l.customer.cookie
  const api=(action,params={})=>l.api(action,u,params)
  const post=(action,params={})=>l.post(action,u,params)
  const broker={mode:'filled',calls:[],ttl:30000}
  function enable(){
    process.env.OX_SPOT_URL='https://broker.invalid/trades'
    process.env.OX_SPOT_TOKEN='local-stub'
    process.env.OX_SPOT_ENABLED='1'
  }
  global.fetch=async(url,opts)=>{
    if (!String(url).startsWith('https://broker.invalid/trades/')) return local(url,opts)
    assert.equal(opts.headers.Authorization,'Bearer local-stub')
    const p=JSON.parse(opts.body)
    const op=url.split('/').at(-1)
    assert.equal(opts.headers['Idempotency-Key'],op+'-'+p.orderId)
    broker.calls.push({op,p})
    if (op==='quote') return Response.json({...p,quoteId:crypto.randomUUID(),status:'quoted',
      fee:1,expiresMs:Date.now()+broker.ttl,cents:p.cents??Math.floor(p.units/10),units:p.units??p.cents*10})
    if (broker.mode==='timeout') throw Error('connection lost')
    if (broker.mode==='mismatch') return Response.json({...p,units:p.units+1,status:'filled',receipt:crypto.randomUUID()})
    return Response.json({...p,status:broker.mode,receipt:crypto.randomUUID()})
  }
  async function fund(cents,source='TEST-ORIGIN'){
    const cat=(await api('catalog')).data
    const r=await post('create',{method:cat.methods[0].id,cents,key:crypto.randomUUID(),revision:cat.revision})
    assert.equal(r.status,200)
    const id=r.data.id
    assert.equal((await post('update',{id,status:'pending'})).status,200)
    assert.equal((await l.post('decide',l.admin.cookie,{id,status:'approved',reference:crypto.randomUUID().replaceAll('-','').toUpperCase(),source})).status,200)
    return id
  }
  return {l,broker,enable,api,post,fund,close:async()=>{global.fetch=local;await l.close()}}
}
