'use strict'
const {z}=require('zod')
const {parse}=require('./catalog')

const querySchema=z.object({
  q:z.string().trim().max(80).default(''),
  page:z.coerce.number().int().min(0).max(100000).default(0),
  filter:z.enum(['all','funded','reserved']).default('all'),
  sort:z.enum(['azn','usd','reserved','new']).default('azn')
})

// Read exactly the same available amounts as the customer wallet. Aggregate each
// ledger before joining so other currencies cannot multiply AZN credits.
async function adminBalances(pool,query){
  const {q,page,filter,sort}=parse(querySchema,query)
  const term=q.replace(/^[@#]/,'').trim()
  const result=await pool.query(`
    WITH customers AS (
      SELECT id,member_no AS member,trim(concat_ws(' ',first_name,last_name)) AS name,
        coalesce(username,'ox_'||member_no::text) AS username,created_at,usd_balance_cents AS usd
      FROM ox_login_users
    ), matching AS (
      SELECT * FROM customers WHERE $1='' OR strpos(
        lower(translate(concat_ws(' ',member,name,username),'İƏĞÜŞÇÖ','iəğüşçö')),
        lower(translate($1,'İƏĞÜŞÇÖ','iəğüşçö')))>0
    ), azn AS (
      SELECT uid,sum(available) AS available,sum(reserved) AS reserved,
        sum(paid) AS paid,sum(funded) AS credited
      FROM ox_azn_available GROUP BY uid
    ), currencies AS (
      SELECT uid,jsonb_object_agg(currency,minor::text) AS others
      FROM ox_currency_balances WHERE minor>0 GROUP BY uid
    ), amounts AS (
      SELECT member,name,username,created_at,usd,coalesce(available,0) AS available,
        coalesce(reserved,0) AS reserved,coalesce(paid,0) AS paid,coalesce(credited,0) AS credited,
        coalesce(others,'{}'::jsonb) AS others
      FROM matching m LEFT JOIN azn a ON a.uid=m.id LEFT JOIN currencies c ON c.uid=m.id
    ), filtered AS (
      SELECT * FROM amounts WHERE $2='all' OR ($2='reserved' AND reserved>0)
        OR ($2='funded' AND (available>0 OR reserved>0 OR usd>0 OR others<>'{}'::jsonb))
    ), selected AS (
      SELECT * FROM filtered ORDER BY
        CASE WHEN $3='azn' THEN available WHEN $3='usd' THEN usd WHEN $3='reserved' THEN reserved END DESC,
        created_at DESC,member DESC LIMIT 20 OFFSET $4
    )
    SELECT count(*)::int AS total,coalesce(sum(available),0)::text AS available,
      coalesce(sum(reserved),0)::text AS reserved,coalesce(sum(usd),0)::text AS usd,
      statement_timestamp() AS updated,
      coalesce((SELECT jsonb_agg(jsonb_build_object(
        'member',member::text,'name',name,'username',username,'available',available::text,
        'reserved',reserved::text,'paid',paid::text,'credited',credited::text,'usd',usd::text,
        'others',others,'created',created_at)) FROM selected),'[]'::jsonb) AS items
    FROM filtered`,[term,filter,sort,page*20])
  return result.rows[0]
}
module.exports={adminBalances}
