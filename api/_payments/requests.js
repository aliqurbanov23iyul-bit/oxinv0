'use strict'
const { z } = require('zod')
const { fail, transaction, checkBankReference } = require('./db')
const { fields, parse, id } = require('./catalog')
const recipient = require('./recipient')
const funding=require('./funding')
const recipientHash = target => require('node:crypto').createHash('sha256').update(target.number+'|'+target.name).digest('hex')
function assigned(value,hash){
  return recipient.active(value).find(card=>recipientHash(card)===hash)
}
// Called after locking the member and handling retries. Only issued card requests move the cursor.
async function nextCard(c,uid,value){
  const cards=recipient.list(value)
  if(!cards.some(x=>x.enabled))return null
  const last=(await c.query(`SELECT recipient_hash FROM ox_azn_requests
    WHERE uid=$1 AND method IS NOT NULL AND snapshot->>'kind'='card'
    ORDER BY created DESC,id DESC LIMIT 1`,[uid])).rows[0]
  const previous=last?cards.findIndex(x=>recipientHash(x)===last.recipient_hash):-1
  for(let step=1;step<=cards.length;step++){
    const card=cards[(previous+step)%cards.length]
    if(card.enabled)return card
  }
}
const columns = 'id,member_no::text AS "publicId",snapshot AS method,cents,status,created,expires,changed'
const active = "('created')"
async function expire(pool, request = null) {
  await pool.query(
    `UPDATE ox_azn_requests SET status='expired',actor='system',changed=clock_timestamp()
  WHERE status IN ${active} AND expires<=clock_timestamp() AND ($1::uuid IS NULL OR id=$1)`,
    [request],
  )
}
async function create(member, b) {

  const input = parse(
    z.strictObject({
      action: z.literal('create'),
      method: z.union([id,z.enum(funding.networks)]),
      cents: z.int().min(1).max(100000000),
      key: id,
      revision: z.int().positive(),
    }),
    b,
  )
  return transaction(async (c) => {
    await c.query('SELECT pg_advisory_xact_lock($1::bigint)', [member.member_no])
    const crypto=funding.networks.includes(input.method)
    const cents=crypto?Math.floor((input.cents*17+5)/10):input.cents
    if(cents<1||cents>100000000)fail('minimum',422)
    const old = (
      await c.query('SELECT id,method,cents,snapshot FROM ox_azn_requests WHERE uid=$1 AND client_key=$2', [
        member.id,
        input.key,
      ])
    ).rows[0]
    if (old) {
      if ((crypto?old.snapshot.network!==input.method||old.snapshot.units!==input.cents:old.method!==input.method)||old.cents!==cents) fail('conflict', 409)
      return old.id
    }
    const cfg=(await c.query('SELECT receiving_card,usdt_minimum FROM ox_azn_config WHERE revision=$1 FOR SHARE',[input.revision])).rows[0]
    if(!cfg)fail('stale',409)
    let m,target
    if(crypto){
      if(input.cents*17<cfg.usdt_minimum*10)fail('minimum',422)
      const row=(await c.query("SELECT address FROM ox_wallet_directory WHERE asset='USDT' AND network=$1 AND visible AND accepting FOR SHARE",[input.method])).rows[0]
      if(!row||!funding.valid(input.method,row.address))fail('disabled',409)
      m={id:null,kind:'crypto',asset:'USDT',network:input.method,units:input.cents,address:row.address,rate:170,logo:'usdt',title:{az:'Tether',en:'Tether',tr:'Tether'}}
      target={number:row.address,name:input.method}
    }else{
      target=await nextCard(c,member.id,cfg.receiving_card)
      m=(await c.query('SELECT '+fields+' FROM ox_azn_methods WHERE id=$1 AND enabled FOR SHARE',[input.method])).rows[0]
      if(!target||!m||m.kind!=='card'||m.asset!=='AZN')fail('disabled',409)
      if(cents<m.minimum)fail('minimum',422)
    }
    const n = (
      await c.query(
        "SELECT count(*)::int n FROM ox_azn_requests WHERE uid=$1 AND created>now()-interval '1 minute'",
        [member.id],
      )
    ).rows[0].n
    if (n >= 12) fail('rate', 429)
    return (
      await c.query(
        'INSERT INTO ox_azn_requests(uid,member_no,method,snapshot,cents,client_key,recipient_hash,created,receiving_last4) VALUES($1,$2,$3,$4,$5,$6,$7,clock_timestamp(),$8) RETURNING id',
        [member.id, member.member_no, m.id, m, cents, input.key,recipientHash(target),crypto?null:target.number.slice(-4)],
      )
    ).rows[0].id
  })
}
const allowed = {
  customer: { pending: ['created'], cancelled: ['created'] },
  admin: {
    under_review: ['pending'],
    approved: ['pending', 'under_review'],
    rejected: ['pending', 'under_review'],
  },
  telegram: { approved: ['pending', 'under_review'], rejected: ['pending', 'under_review'] },
}
async function move(pool, actor, request, status, member = null, input = {}) {
  const from = allowed[actor]?.[status]
  if (!Array.isArray(from) || (actor === 'customer' && !member)) fail('denied', 403)
  await expire(pool, request)
  return transaction(async (c) => {
    const row=(await c.query('SELECT snapshot,payment_tx FROM ox_azn_requests WHERE id=$1 AND ($2::uuid IS NULL OR uid=$2) FOR UPDATE',[request,member?.id||null])).rows[0]
    if(!row)fail('missing',404)
    const crypto=row.snapshot.asset==='USDT'
    let reference=null,origin=null,txid=null
    if(status==='approved'){
      if(actor!=='admin')fail('denied',403)
      if(crypto && funding.tx(input.reference)!==row.payment_tx)fail('badTx',422)
      origin=funding.source(row.snapshot,input.source)
      reference=funding.receipt(row.snapshot,input.reference)
      await checkBankReference(c,reference)
    }
    if(status==='pending' && crypto){
      const active=await c.query("SELECT 1 FROM ox_wallet_directory WHERE visible AND accepting AND asset='USDT' AND network=$1 AND address=$2 FOR SHARE",[row.snapshot.network,row.snapshot.address])
      if(!active.rowCount)fail('disabled',409)
      txid=funding.tx(input.txid)
    }
    if (status === 'pending' && !crypto) {
      const cfg=(await c.query('SELECT receiving_card FROM ox_azn_config FOR SHARE')).rows[0]
      const m = (
        await c.query(
          `SELECT r.recipient_hash,m.enabled,(to_jsonb(m)-'position'-'recommended'-'minimum'=r.snapshot-'position'-'recommended'-'minimum') AS unchanged
    FROM ox_azn_requests r JOIN ox_azn_methods m ON m.id=r.method WHERE r.id=$1 AND r.uid=$2 FOR SHARE OF m`,
          [request, member.id],
        )
      ).rows[0]
      if (!m) fail('missing', 404)
      const target=assigned(cfg.receiving_card,m.recipient_hash)
      if (!target || !m.enabled || !m.unchanged) fail('disabled', 409)
    }
    // PostgreSQL rechecks this predicate after waiting on another decision.
    const result = await c.query(
      `UPDATE ox_azn_requests SET status=$2,actor=$3,bank_reference_hash=$6,verified_source=$7,payment_tx=COALESCE($8,payment_tx),changed=clock_timestamp()
   WHERE id=$1 AND status=ANY($4::text[]) AND (status<>'created' OR expires>clock_timestamp()) AND uid IS NOT NULL
   AND ($5::uuid IS NULL OR uid=$5) RETURNING id`,
      [request, status, actor, from, member?.id || null,reference,origin,txid],
    )
    if (!result.rowCount) fail('conflict', 409)
  })
}
async function detail(pool, request, member) {
  await expire(pool, request)
  const row = (
    await pool.query(
      `SELECT ${columns},recipient_hash,receiving_last4 AS "receivingLast4",
      CASE WHEN r.method IS NULL THEN EXISTS(SELECT 1 FROM ox_wallet_directory WHERE visible AND accepting AND asset='USDT' AND network=r.snapshot->>'network' AND address=r.snapshot->>'address')
      ELSE EXISTS(SELECT 1 FROM ox_azn_methods m WHERE m.id=r.method AND m.enabled AND to_jsonb(m)-'position'-'recommended'-'minimum'=r.snapshot-'position'-'recommended'-'minimum') END AS usable,payment_tx AS "txid",verified_source AS "origin",(SELECT COALESCE(sum(available),0)::text FROM ox_azn_available c WHERE c.uid=r.uid) AS "balanceAznCents",EXISTS(SELECT 1 FROM ox_azn_credits WHERE request=r.id) AS credited,(SELECT jsonb_agg(jsonb_build_object('status',event,'at',at,'actor',actor) ORDER BY seq)
  FROM ox_azn_events WHERE request=r.id) AS events FROM ox_azn_requests r WHERE id=$1 AND ($2::uuid IS NULL OR uid=$2)`,
      [request, member?.id || null],
    )
  ).rows[0]
  if (!row) fail('missing', 404)
  if (member && row.status==='created') {
    const target=row.method.asset==='USDT'?{number:row.method.address,name:row.method.network}:assigned((await pool.query('SELECT receiving_card FROM ox_azn_config')).rows[0].receiving_card,row.recipient_hash)
    if(row.usable && target && recipientHash(target)===row.recipient_hash){
      row.identifier=target.number
      if(row.method.asset==='USDT'){
        // Render the exact receiving address locally. No external QR service.
        row.qr=await require('qrcode').toDataURL(target.number,{margin:4,scale:6,errorCorrectionLevel:'M'})
      }
    }
  }
  delete row.usable
  if(member){delete row.receivingLast4; delete row.origin; delete row.method.address}
  delete row.recipient_hash
  return row
}
async function history(pool, member, query) {
  await expire(pool)
  const page = parse(z.coerce.number().int().min(0).max(100000), query.page || 0)
  const status = parse(
    z.enum(['', 'created', 'pending', 'under_review', 'approved', 'rejected', 'expired', 'cancelled']),
    query.status || '',
  )
  const q = parse(z.string().max(64), query.q || '')
    .trim()
    .toLowerCase()
  const rows = (
    await pool.query(
      `SELECT ${columns},EXISTS(SELECT 1 FROM ox_azn_credits WHERE request=r.id) AS credited FROM ox_azn_requests r
  WHERE ($1::uuid IS NULL OR uid=$1) AND ($2='' OR status=$2)
   AND ($3='' OR strpos(lower(concat_ws(' ',id::text,member_no::text,snapshot->>'title',snapshot->>'asset',snapshot->>'network')),$3)>0)
  ORDER BY created DESC,id DESC LIMIT 21 OFFSET $4`,
      [member?.id || null, status, q, 20 * page],
    )
  ).rows
  if(member)for(const row of rows)delete row.method.address
  return { more: rows.length > 20, items: rows.slice(0, 20) }
}
module.exports = { create, detail, move, history, expire }
