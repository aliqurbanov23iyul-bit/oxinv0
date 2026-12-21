import { b as React, I as Search, az as Refresh, Z as Next, _ as Back } from '../admin-v1/vendor-6f7zx9Bj.js'
const { useState, useEffect, useRef } = React
const copy = {
  deck:'Qəbul kartları|Alıcı kartları|Receiving cards',
  removeCard:'Sil|Sil|Remove',
  limitTitle:'Minimum depozit|Minimum yatırma|Minimum deposit',
  limitError:'Müsbət məbləğ yazın. Vergüldən sonra ən çox iki rəqəm ola bilər.|En fazla iki ondalık basamaklı pozitif bir tutar girin.|Enter a positive amount with up to two decimal places.',
  sameCard:'Bu kart artıq siyahıdadır.|Bu kart zaten listede.|This card is already listed.',
  cardLimit:'Ən çox 4 kart əlavə edə bilərsiniz.|En fazla 4 kart ekleyebilirsiniz.|You can add up to 4 cards.',
  methods: 'Ödəniş üsulları|Ödeme yöntemleri|Payment methods',
  records: 'Sorğular|İstekler|Requests',
  audit: 'Dəyişikliklər|Değişiklikler|Change log',
  add: 'Üsul əlavə et|Yöntem ekle|Add method',
  edit: 'Redaktə et|Düzenle|Edit',
  preview: 'Önizləmə|Önizleme|Preview',
  manage: 'Kataloq|Katalog|Catalog',
  visible: 'Aktiv|Etkin|Enabled',
  hidden: 'Deaktiv|Devre dışı|Disabled',
  on: 'Göstər|Göster|Show',
  titleLabel: 'Başlıq|Başlık|Title',
  desc: 'Təsvir|Açıklama|Description',
  kind: 'Kateqoriya|Kategori|Category',
  upload: 'Loqo yüklə|Logo yükle|Upload logo',
  codeLabel: 'Qısa kod|Kısa kod|Short code',
  addressError: 'Ünvanın formatını və şəbəkəni yoxlayın.|Adres biçimini ve ağı kontrol edin.|Check address format and network.',
  memoError: 'Memo və ya tag yanlışdır.|Memo veya tag geçersiz.|Invalid memo or tag.',
  save: 'Yadda saxla|Kaydet|Save',
  draftCard:'Qaralama|Taslak|Draft',
  draftSaved:'Qaralama saxlanıldı. Müştərilərə göstərilmir.|Taslak kaydedildi. Müşterilere gösterilmez.|Draft saved. Hidden from customers.',
  savedOk: 'Saxlanıldı|Kaydedildi|Saved',
  recommendedFlag: 'Tövsiyə et|Öner|Recommend',
  up: 'Yuxarı|Yukarı|Move up',
  down: 'Aşağı|Aşağı|Move down',
  image: 'PNG, JPEG, WebP · 2 MB',
  duplicate: 'Bu bank əməliyyatı artıq istifadə edilib.|Bu işlem zaten kullanıldı.|Bank transaction already used.',
  order: 'Sıra|Sıra|Order',
  active: 'aktiv üsul|etkin yöntem|enabled',
  featured: 'tövsiyə|önerilen|recommended',
  translate: 'Tərcümələr|Çeviriler|Translations',
  translateNote:
    'Boş tərcümələr üçün yazılmış mətn istifadə olunur.|Boş çeviriler girilen metni kullanır.|Empty translations inherit the provided text.',
  refresh: 'Yenilə|Yenile|Refresh',
  allStatus: 'Bütün statuslar|Tüm durumlar|All statuses',
  member: 'İstifadəçi ID-si|Kullanıcı kimliği|User ID',
  query: 'Sorğu, istifadəçi ID-si və ya üsul|İstek, kullanıcı veya yöntem|Request, user ID or method',
  review: 'Yoxlamaya götür|İncelemeye al|Start review',
  approve: 'Təsdiqlə|Onayla|Approve',
  reject: 'Rədd et|Reddet|Reject',
  decision:
    'Bank çıxarışındakı məbləği və göndərəni tutuşdurun. Təsdiq AZN balansını artırır və qərar yekundur.|Dekonttaki tutarı ve göndereni doğrulayın. Onay AZN bakiyesini artırır ve karar kesindir.|Match the sender and amount against your statement. Approval credits the AZN balance and is final.',
  settings: 'Sorğu bildirişləri|İstek bildirimleri|Request notifications',
  config: 'Serverdə konfiqurasiya edilib|Sunucuda yapılandırıldı|Configured on server',
  setup:
    'Serverdə bot tokeni, admin ID-si və webhook sirrini təyin edin.|Sunucuda bot belirtecini, yönetici kimliğini ve webhook sırrını ayarlayın.|Set the bot token, administrator ID and webhook secret on the server.',
  privacy:
    'Bildirişlər yalnız icazəli administratorun şəxsi çatına göndərilir.|Bildirimler yalnızca yetkili yöneticinin özel sohbetine gönderilir.|Notifications go only to the authorized administrator’s private chat.',
  log: 'Göndəriş tarixçəsi|Teslimat geçmişi|Delivery history',
  queue: 'Növbəti göndərişi sına|Sıradakini tekrar dene|Retry next delivery',
  sent: 'Göndərildi|Gönderildi|Sent',
  failed: 'Uğursuz|Başarısız|Failed',
  queued: 'Növbədə|Sırada|Queued',
  sending: 'Göndərilir|Gönderiliyor|Sending',
  skipped: 'Buraxıldı|Atlandı|Skipped',
  updated: 'Kataloq yeniləndi|Katalog güncellendi|Catalog updated',
  emptyLog: 'Hələ qeyd yoxdur.|Henüz kayıt yok.|No events yet.',
  telegram: 'Telegram',
  admin: 'Admin',
  customer: 'Müştəri|Müşteri|Customer',
  system: 'Sistem|Sistem|System',
  count: 'Cəhd|Deneme|Attempt',
  decisionTitle: 'Qərarı təsdiqləyin|Kararı onaylayın|Confirm decision',
  applied: 'Qərar qeydə alındı|Karar kaydedildi|Decision recorded',
  reorderHint:
    'Sıralamaq üçün filtri təmizləyin.|Sıralamak için filtreyi temizleyin.|Clear filters to reorder.',
  safe: 'Təsdiq → AZN balansı|Onay → AZN bakiyesi|Approval → AZN balance',
}
const langs = ['az', 'tr', 'en']
const statusNames = ['created', 'pending', 'under_review', 'approved', 'rejected', 'expired', 'cancelled']
function Logo({ m }) {
  const badge = OXPay.networkIcon[m.network]
  return (
    <span className="op-logo">
      <img alt="" src={OXPay.source(m.logo)} className={'op-' + (m.logo.length < 10 ? m.logo : 'custom')} />
      {badge && badge !== m.logo && (
        <img alt="" className={'op-badge op-' + badge} src={OXPay.source(badge)} />
      )}
    </span>
  )
}
function Switch({ checked, onClick, label, disabled }) {
  return (
    <button
      className="pm-switch"
      type="button"
      role="switch"
      aria-label={label}
      aria-checked={checked}
      disabled={disabled}
      onClick={onClick}
    >
      <i />
    </button>
  )
}
function Status({ name, w }) {
  return <span className={'pm-status pm-' + name}>{w[name]}</span>
}
function date(s, lang) {
  return new Date(s).toLocaleString(lang, { dateStyle: 'short', timeStyle: 'short' })
}
const blanks = () => ({ az: '', tr: '', en: '' })
const fillIn = (o) =>
  Object.fromEntries(
    langs.map((k) => [
      k,
      o[k].trim() ||
        Object.values(o)
          .find((s) => s.trim())
          ?.trim() ||
        '',
    ]),
  )
const draft = (m) => ({ ...m, title: fillIn(m.title), description: fillIn(m.description) })
function Preview({ m, lang, w }) {
  const qr = {identifier:"•••• •••• •••• ••••"}
  return (
    <div className="pm-preview op-scope">
      <div>
        {w.mode} · {w.confirmTitle}
      </div>
      <div
        inert={true}
        dangerouslySetInnerHTML={{
          __html: OXPay.confirmation(m, w, lang, { ...qr, cents: Math.max(m.minimum, 2500) }),
        }}
      />
    </div>
  )
}
function Editor({ initial, w, lang, save, data, preview, busy }) {
  const [m, set] = useState(initial),
    [locale, L] = useState(lang),
    [note, N] = useState(''),
    [amount, A] = useState(String(m.minimum / 100)),
    [uploading, B] = useState(false)
  const update = (changes) => set((old) => ({ ...old, ...changes }))
  const changeKind = (kind) =>
    update({
      kind,
      asset: kind === 'crypto' ? 'USDT' : "AZN",
      network: kind === 'crypto' ? 'TRC20' : '',
      logo: { card: 'card', wallet: 'google', crypto: 'usdt' }[kind],
    })
  async function upload(file) {
    if (!file) return
    B(true)
    N('')
    try {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 2097152) throw Error()
      const bitmap = await createImageBitmap(file)
      const canvas = document.createElement('canvas')
      canvas.width = canvas.height = 144
      const factor = 144 / Math.max(bitmap.width, bitmap.height),
        width = bitmap.width * factor,
        height = bitmap.height * factor
      canvas.getContext('2d').drawImage(bitmap, (144 - width) / 2, (144 - height) / 2, width, height)
      bitmap.close()
      update({ logo: canvas.toDataURL('image/png') })
    } catch {
      N(w.image)
    } finally {
      B(false)
    }
  }
  function prepared() {
    const current = draft({ ...m, minimum: OXPay.cents(amount) })
    if (
      !current.title.az ||
      !current.description.az ||
      !/^[A-Z0-9_-]{1,20}$/.test(current.asset)
    ) {
      N(w.invalid+' · '+(!current.title.az?w.titleLabel:!current.description.az?w.desc:w.codeLabel))
      return
    }
    if(current.minimum<1||current.minimum>100000000){
      N(w.limitError)
      return
    }
    N('')
    return current
  }
  return (
    <form
      className="pm-editor"
      onSubmit={(e) => {
        e.preventDefault()
        const item = prepared()
        if (item) save(item)
      }}
    >
      <div className="pm-flex">
        <Logo m={m} />
        <label>
          {w.kind}
          <select aria-label={w.kind} value={m.kind} onChange={(e) => changeKind(e.target.value)}>
            {['card'].map((k) => (
              <option value={k} key={k}>
                {w[k]}
              </option>
            ))}
          </select>
        </label>
        <label>
          {w.min} · AZN
          <input
            aria-label={w.min}
            inputMode="decimal"
            value={amount}
            onChange={(e) => A(e.target.value)}
            maxLength="10"
          />
        </label>
      </div>
      {m.kind === 'crypto' ? (
        <div className="pm-flex">
          <label>
            {w.asset}
            <select
              aria-label={w.asset}
              value={m.asset}
              onChange={(e) => {
                const asset = e.target.value
                update({ asset, network: data.networks[asset][0], logo: asset.toLowerCase() })
              }}
            >
              {Object.keys(data.networks).map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
          <label>
            {w.network}
            <select
              aria-label={w.network}
              value={m.network}
              onChange={(e) => update({ network: e.target.value })}
            >
              {data.networks[m.asset].map((k) => (
                <option key={k}>{k}</option>
              ))}
            </select>
          </label>
        </div>
      ) : (
        <label>
          {w.codeLabel}
          <input
            aria-label={w.codeLabel}
            value={m.asset}
            readOnly
            maxLength="20"
          />
        </label>
      )}
      <div className="pm-flex">
        <strong>{w.translate}</strong>
        <div className="pm-chips">
          {langs.map((k) => (
            <button type="button" key={k} aria-pressed={k === locale} onClick={() => L(k)}>
              {k.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      <label>
        {w.titleLabel} · {locale.toUpperCase()}
        <input
          name="title"
          maxLength="48"
          value={m.title[locale]}
          onChange={(e) => update({ title: { ...m.title, [locale]: e.target.value } })}
        />
      </label>
      <label>
        {w.desc}
        <textarea
          name="description"
          maxLength="150"
          rows="2"
          value={m.description[locale]}
          onChange={(e) => update({ description: { ...m.description, [locale]: e.target.value } })}
        />
      </label>
      <small>{w.translateNote}</small>
      <div className="pm-icons">
        {data.logos.map((key) => (
          <button
            type="button"
            aria-label={key}
            title={key}
            key={key}
            aria-pressed={m.logo === key}
            onClick={() => update({ logo: key })}
          >
            <Logo m={{ logo: key }} />
          </button>
        ))}
      </div>
      <div className="pm-flex">
        <label className="outline pm-upload">
          {w.upload}
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => upload(e.target.files[0])}
          />
        </label>
        <small>{w.image}</small>
      </div>
      <div className="pm-flex">
        <span>{w.visible}</span>
        <Switch label={w.visible} checked={m.enabled} onClick={() => update({ enabled: !m.enabled })} />
        <span>{w.recommendedFlag}</span>
        <Switch
          label={w.recommendedFlag}
          checked={m.recommended}
          onClick={() => update({ recommended: !m.recommended })}
        />
      </div>
      {note && <p role="alert">{note}</p>}
      <div className="pm-flex pm-bottom">
        <button
          type="button"
          className="outline"
          disabled={busy || uploading}
          onClick={() => {
            const item = prepared()
            if (item) preview(item)
          }}
        >
          {w.preview}
        </button>
        <button className="primary" type="submit" disabled={busy || uploading}>
          {w.save}
        </button>
      </div>
    </form>
  )
}
// Accept a copied bank field label without changing a reference that itself starts with RRN.
function bankReference(value) {
  const match=value.trim().match(/^RRN(?:\s*[:：]\s*|\s+)([a-z0-9_-]{5,64})$/i)
  return match ? match[1] : value
}
function Record({ r, w, lang, decide, busy }) {
  const [answer, set] = useState(''), [ref,R]=useState(''),[origin,S]=useState('')
  const coin=r.method.asset==='USDT'
  const t=(az,tr,en)=>({az,tr,en})[lang]
  const bankPanel=useRef(null)
  useEffect(()=>{
    if(answer==='approved'&&!coin)bankPanel.current?.scrollIntoView({block:'nearest'})
  },[answer,coin])
  const sourceId=origin.trim(), receiptId=ref.trim()
  const bankSourceOk=/^[a-z0-9_-]{5,48}$/i.test(sourceId)&&!/[0-9]{12}/.test(sourceId)
  const sameBankId=!!receiptId&&receiptId.toUpperCase()===sourceId.toUpperCase()
  const bankRefOk=/^[a-z0-9_-]{5,64}$/i.test(receiptId)&&!sameBankId
  const validProof=coin?!!sourceId&&/^(0x)?[0-9a-f]{64}$/i.test(receiptId):bankSourceOk&&bankRefOk
  const wrongSource=!!sourceId&&!bankSourceOk
  const wrongRef=!!receiptId&&!bankRefOk
  return (
    <div className="pm-record">
      <div className="pm-flex">
        <Logo m={r.method} />
        <div>
          <strong>{r.method.title[lang]}</strong>
          <small>
            {r.method.asset} {r.method.network}
          </small>
        </div>
        <Status name={r.status} w={w} />{r.credited && <small>{w.credited}</small>}
      </div>
      <h2>{OXPay.money(r.cents)}</h2>
      <small>{w.code}</small>
      <code>{r.id}</code>
      {r.receivingLast4&&<strong>{w.deck} · •••• {r.receivingLast4}</strong>}
      {coin && <div className="stack"><strong>{(r.method.units/100).toFixed(2)} USDT · {r.method.network}</strong><small>{w.fixedRate} · {t('Qəbul ünvanı','Alıcı adresi','Receiving address')}</small><code>{r.method.address}</code><small>TXID</small><code>{r.txid}</code></div>}
      {r.origin&&<code>{r.origin}</code>}
      {r.credited&&!r.origin&&!coin&&<div className="stack">
        <label>{t('Əvvəlki depozit üçün bank qeydlərindən ilkin hesab kodunu yoxlayın','Banka kayıtlarından eski yatırımı ve kaynak hesap kodunu doğrulayın','Verify the original account ID in bank records for this earlier deposit')}
        <input autoComplete="off" maxLength={48} value={origin} onChange={e=>S(e.target.value)}/></label>
        <button disabled={busy||!origin.trim()} className="primary" onClick={()=>decide('bind',null,origin.trim())}>{t('İlkin hesabı təsdiqlə','Kaynak hesabı doğrula','Confirm original account')}</button>
      </div>}
      <small>{w.member}</small>
      <strong>{r.publicId}</strong>
      {r.balanceAznCents!=null && <small>{lang==='az'?'AZN balansı':lang==='tr'?'AZN bakiyesi':'AZN balance'} · {OXPay.money(Number(r.balanceAznCents))}</small>}
      <div className="pm-trace">
        {r.events.map((e) => (
          <div key={e.status}>
            <Status name={e.status} w={w} />
            <small>
              {w[e.actor]} · {date(e.at, lang)}
            </small>
          </div>
        ))}
      </div>
      {['pending', 'under_review'].includes(r.status) && (
        <>
          <p>{coin?t('Şəbəkəni, USDT tokenini, məbləği, alıcını, göndərəni və yekun təsdiqi ayrıca yoxlayın. Birja və ortaq ünvanları təsdiqləməyin.','Ağı, USDT tokenini, tutarı, alıcıyı, göndereni ve kesinleşmeyi doğrulayın. Ortak adresleri onaylamayın.','Independently verify network, token, amount, destination, sender ownership and finality. Do not approve pooled or exchange addresses.'):w.decision}</p>
          {answer ? (
            <div className="pm-flex" ref={bankPanel}>
              {answer==='approved' && (coin ? <>
                <label>{t('Təsdiqlənmiş göndərən ünvanı','Doğrulanan gönderen adresi','Verified source wallet')}
                  <input name="origin" value={origin} onChange={e=>S(e.target.value)} autoComplete="off" maxLength={52}/></label>
                <label>TXID<input autoComplete="off" name="receipt" maxLength={66} value={ref} onChange={e=>R(e.target.value)}/></label>
              </> : <div className="pm-bank-proof">
                <label>{t('Göndərən hesabın sabit ID-si','Gönderen hesabın sabit kimliği','Stable sender account ID')}
                  <input name="origin" autoComplete="off" spellCheck={false} autoCapitalize="off" value={origin} onChange={e=>S(e.target.value)}
                    aria-invalid={wrongSource} aria-describedby="pm-source-help"/>
                </label>
                <small id="pm-source-help" aria-live="polite">{wrongSource?
                  t('5–48 simvol istifadə edin. Ardıcıl 12 rəqəm, kart nömrəsi və RRN qəbul edilmir.','5–48 karakter girin. Art arda 12 rakam, kart numarası ve RRN kabul edilmez.','Use 5–48 characters. Avoid 12 consecutive digits, card numbers and the RRN.'):
                  t('Bank qeydlərində eyni hesab üçün dəyişməyən kodu yazın. Kart nömrəsini və RRN-i bura yazmayın.','Banka kayıtlarında aynı hesap için değişmeyen kodu girin. Buraya kart numarası veya RRN yazmayın.','Use the identifier that stays the same for this account in bank records. Keep card numbers and the RRN out of this field.')}</small>
                <label>{t('Köçürmənin istinad nömrəsi (RRN)','Transfer referans numarası (RRN)','Transfer reference (RRN)')}
                  <input name="receipt" value={ref} onChange={e=>R(bankReference(e.target.value))} autoComplete="off" spellCheck={false} autoCapitalize="off"
                    aria-invalid={wrongRef} aria-describedby="pm-rrn-help"/>
                </label>
                <small id="pm-rrn-help" aria-live="polite">{sameBankId?
                  t('Hesab ID-si və köçürmənin RRN-i fərqli olmalıdır.','Hesap kimliği ile transfer RRN değeri farklı olmalı.','Account ID and transfer RRN must be different.'):
                  wrongRef?t('5–64 simvol yazın. Latın hərfləri, rəqəmlər, tire və alt xətt qəbul olunur.','5–64 karakter girin. Latin harfleri, rakamlar, tire ve alt çizgi kullanılabilir.','Use 5–64 letters A–Z, digits, hyphens or underscores.'):
                  t('Bank çıxarışında bu köçürmənin RRN kodunu olduğu kimi köçürün. Prefiks əlavə etməyin.','Banka ekstresindeki bu transfere ait RRN kodunu aynen kopyalayın. Ön ek eklemeyin.','Copy the RRN for this transfer from your bank statement. Do not add a prefix.')}</small>
              </div>)}
              <button className="outline" onClick={() => set('')}>
                {w.prev}
              </button>
              <button
                className="primary"
                data-confirm={answer}
                disabled={busy || (answer==='approved' && !validProof)}
                onClick={() => decide(answer,receiptId,sourceId)}
              >
                {w.decisionTitle} · {w[answer]}
              </button>
            </div>
          ) : (
            <div className="pm-flex">
              {r.status === 'pending' && (
                <button className="outline" disabled={busy} onClick={() => decide('under_review')}>
                  {w.review}
                </button>
              )}
              <button className="outline danger" onClick={() => set('rejected')}>
                {w.reject}
              </button>
              <button className="primary" onClick={() => set('approved')}>
                {w.approve}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
// Keep ledger values as integer strings, including totals larger than a JS safe integer.
function walletAmount(value,code,en){
  const digits=code==='JPY'||code==='KRW'?0:code==='KWD'?3:2
  const raw=String(value).padStart(digits+1,'0')
  const major=digits?raw.slice(0,-digits):raw
  const grouped=major.replace(/\B(?=(\d{3})+(?!\d))/g,en?',':'\u202f')
  return grouped+(digits?(en?'.':',')+raw.slice(-digits):'')+' '+code
}

function CustomerBalances({en,go}){
  const t=(az,eng)=>en?eng:az
  const [query,setQuery]=useState(()=>new URLSearchParams(location.hash.split('?')[1]||'').get('user')?.slice(0,80)||'')
  const [page,setPage]=useState(0),[filter,setFilter]=useState('all'),[sort,setSort]=useState('azn')
  const [open,setOpen]=useState(null),[refresh,update]=useState(0)
  const [data,setData]=useState(null),[error,setError]=useState(false),[busy,setBusy]=useState(true)
  const locale=en?'en-GB':'az-AZ'
  const azn=v=>walletAmount(v,'AZN',en)
  const usd=v=>walletAmount(v,'USD',en)
  const moneyLabels=[t('Mövcud balans','Available'),t('Çıxarış üçün ayrılıb','Reserved for withdrawal'),t('USD balansı','USD balance')]
  const filters=[['all',t('Hamısı','All')],['funded',t('Balansı olanlar','With funds')],['reserved',t('Çıxarış gözləyənlər','Pending withdrawals')]]
  const search=t('Ad, istifadəçi adı və ya ID','Name, username or ID')
  const reload=()=>update(v=>v+1)
  function reset(){
    setPage(0)
    setOpen(null)
    setData(null)
  }
  useEffect(()=>{
    let stopped=false,loading=false
    async function read(){
      if(loading||stopped)return
      loading=true
      setBusy(true)
      try{
        const result=await OXPay.api('adminBalances',{q:query.trim(),page,sort,filter})
        if(stopped)return
        if(page&&page*20>=result.total){
          setPage(Math.max(0,Math.ceil(result.total/20)-1))
          return
        }
        setData(result)
        setError(false)
      }catch(err){
        if(stopped)return
        setData(null)
        if(err.status===401||err.status===403)return location.reload()
        setError(true)
      }finally{
        loading=false
        if(!stopped)setBusy(false)
      }
    }
    const initial=setTimeout(read,query?250:0)
    const tick=setInterval(()=>{if(!document.hidden)read()},30000)
    const resume=()=>{if(!document.hidden)read()}
    document.addEventListener('visibilitychange',resume)
    return ()=>{
      stopped=true
      clearTimeout(initial)
      clearInterval(tick)
      document.removeEventListener('visibilitychange',resume)
    }
  },[query,filter,page,sort,refresh])
  const pages=Math.ceil((data?.total||0)/20)
  return <div className="pm-admin cb-view">
    <div className="pm-bar">
      <div className="cb-stamp"><i/>{t('Real hesablar','Real accounts')}
       {data&&<span> · {t('Yeniləndi','Updated')} {new Date(data.updated).toLocaleTimeString(locale,{timeZone:'Asia/Baku',hour12:false})}</span>}
      </div>
      <button className="outline" onClick={reload} disabled={busy}><Refresh/>{t('Yenilə','Refresh')}</button>
    </div>
    <div className="cb-totals">
      {moneyLabels.map((label,i)=><div key={i} className="panel">
        <div><span>{['₼','↗','$'][i]}</span>{label}</div>
        <strong>{data?[azn(data.available),azn(data.reserved),usd(data.usd)][i]:'—'}</strong>
      </div>)}
    </div>
    <section className="panel cb-panel" aria-busy={busy}>
      <div className="cb-tools">
        <div className="pm-bar"><h2>{t('Müştərilər','Customers')} {data&&<small>{data.total}</small>}</h2>
          <small>{t('Cəmlər seçilmiş filtrə və axtarışa uyğundur.','Totals reflect your search and filters.')}</small>
        </div>
        <div className="cb-search">
          <label><Search/><input type="search" aria-label={search} value={query} placeholder={search} maxLength={80} onChange={e=>{reset();setQuery(e.target.value)}}/></label>
          <select value={sort} aria-label={t('Sıralama','Sort')} onChange={e=>{reset();setSort(e.target.value)}}>
            <option value="azn">{t('Mövcud AZN','Available AZN')} ↓</option>
            <option value="usd">USD ↓</option>
            <option value="reserved">{t('Ayrılmış AZN','Reserved AZN')} ↓</option>
            <option value="new">{t('Ən yeni hesablar','Newest accounts')}</option>
          </select>
        </div>
        <div className="cb-filters">{filters.map(([key,label])=><button key={key} aria-pressed={filter===key} onClick={()=>{if(filter!==key){reset();setFilter(key)}}}>{label}</button>)}</div>
      </div>
      {error?<div role="alert" className="pm-alert">{t('Balanslar yüklənmədi.','Could not load balances.')}<button className="outline" onClick={reload}>{t('Yenidən cəhd et','Retry')}</button></div>
       :!data?<div className="cb-empty" role="status">{t('Yüklənir…','Loading…')}</div>
       :!data.items.length?<div className="cb-empty">{t('Müştəri tapılmadı','No customers found')}{(query||filter!=='all')&&<button className="outline" onClick={()=>{reset();setQuery('');setFilter('all')}}>{t('Hamısını göstər','Show all')}</button>}</div>
       :<>
        <div className="cb-line cb-head"><span>{t('Müştəri','Customer')}</span>{moneyLabels.map(label=><span key={label}>{label}</span>)}</div>
        {data.items.map(m=>{
          const expanded=open===m.member
          const name=m.name||m.username
          return <div className="cb-account" key={m.member}>
            <button className="cb-line cb-row" data-balance={m.member} aria-expanded={expanded} onClick={()=>setOpen(expanded?null:m.member)}>
              <span className="cb-identity"><b>{name.slice(0,1).toLocaleUpperCase(locale)}</b><span><strong>{name}</strong><small>#{m.member}{m.name?' · @'+m.username:''}</small></span></span>
              {[azn(m.available),azn(m.reserved),usd(m.usd)].map((v,i)=><span key={i} className={'cb-amount cb-'+i}><small>{moneyLabels[i]}</small>{v}</span>)}
              <Next/>
            </button>
            {expanded&&<div className="cb-details">
              <div><small>{t('Təsdiqlənmiş depozitlər','Approved deposits')}</small>{azn(m.credited)}</div>
              <div><small>{t('Ödənilmiş çıxarışlar','Paid withdrawals')}</small>{azn(m.paid)}</div>
              {Object.entries(m.others).map(([code,v])=><div key={code}><small>{code}</small>{walletAmount(v,code,en)}</div>)}
              <div><small>{t('Qeydiyyat','Registered')}</small>{new Date(m.created).toLocaleDateString(locale,{timeZone:'Asia/Baku'})}</div>
              <button className="outline" onClick={()=>go('profiles?user='+m.member)}>{t('Profilə bax','View profile')} <Next/></button>
            </div>}
          </div>
        })}
        {pages>1&&<div className="pm-bar cb-pages">
          <button className="outline" disabled={!page||busy} onClick={()=>{setData(null);setOpen(null);setPage(page-1)}}><Back/>{t('Əvvəlki','Previous')}</button>
          <span>{page+1} / {pages}</span>
          <button className="outline" disabled={page+1>=pages||busy} onClick={()=>{setData(null);setOpen(null);setPage(page+1)}}>{t('Növbəti','Next')}<Next/></button>
        </div>}
      </>}
    </section>
  </div>
}

function Broker({en}){
 const t=(a,b)=>en?b:a
 const [state,S]=useState(null),[busy,B]=useState(true),[error,E]=useState(false)
 const field=useRef(null)
 async function run(body){
  B(true);E(false)
  try{S(await (body?OXPay.post('brokerKey',body):OXPay.api('brokerStatus')))}
  catch{E(true)}
  finally{B(false)}
 }
 useEffect(()=>{run()},[])
 function submit(e){
  e.preventDefault()
  if(state.configured&&!confirm(t('Açar dəyişdirilsin?','Replace key?')))return
  const key=field.current.value.trim()
  field.current.value=''
  run({key})
 }
 return <div className="pm-admin"><form className="panel" style={{maxWidth:620,padding:22,display:'grid',gap:18}} onSubmit={submit}>
 <div className="pm-bar"><h2>Broker API</h2><strong style={{color:'#e6a849'}}>{t('Real ticarət bağlıdır','Live trading off')}</strong></div>
 <p>{t('Broker inteqrasiyası hazır deyil. Açar yalnız şifrəli saxlanılır. Əmrlər göndərilmir.','Broker integration is pending. The key is stored encrypted. Orders are disabled.')}</p>
 {state&&<><strong role="status">{state.configured?t('Açar saxlanılıb · yoxlanmayıb','Key saved · unverified')+' · '+new Date(state.updated).toLocaleString(en?'en-GB':'az-AZ',{timeZone:'Asia/Baku'}):t('Açar əlavə edilməyib','No key saved')}</strong>
 <label>API {t('açarı','key')}<input ref={field} style={{width:'100%',marginTop:8,padding:12,borderRadius:10,background:'var(--tile)',color:'inherit',border:'1px solid var(--line)'}} type="password" autoComplete="new-password" required minLength={8} maxLength={4096} disabled={busy} placeholder={t('Yalnız öz broker açarınız','Your own broker key only')}/></label>
 <div className="pm-bar"><button disabled={busy} className="primary">{t('Yadda saxla','Save')}</button>
 {state.configured&&<button type="button" disabled={busy} className="outline" onClick={()=>{if(confirm(t('Açar silinsin?','Delete key?'))){field.current.value='';run({remove:true})}}}>{t('Açarı sil','Delete key')}</button>}</div></>}
 {busy&&<span>…</span>}
 {error&&<div role="alert">{t('Əməliyyat alınmadı.','Request failed.')} <button type="button" className="outline" onClick={()=>run()}>{t('Yenilə','Refresh')}</button></div>}
 </form></div>
}

export function PaymentAdmin(props){
  if(props.id==='broker')return <Broker {...props}/>
  if(props.id==='balances')return <CustomerBalances {...props}/>
  return props.id==='withdrawals'?<ReturnAdmin {...props}/>:<PaymentCatalog {...props}/>}
function PaymentCatalog({ id, en, go, Dialog }) {
  const pageType = {
    methods: 'manage',
    transactions: 'records',
    deposits: 'records',
    telegram: 'telegram',
    finance: 'manage',
  }[id]
  const [lang, L] = useState(en ? 'en' : 'az'),
    [view, V] = useState(pageType),
    [data, D] = useState(null),
    [err, E] = useState(''),
    [busy, B] = useState(false),
    [version, R] = useState(0)
  const [q, Q] = useState(''),
    [filter, F] = useState(id === 'deposits' ? 'pending' : ''),
    [page, P] = useState(0)
  const [editor, M] = useState(null),
    [preview, H] = useState(null),
    [record, T] = useState(null),
    [notice, N] = useState('')
  const rev = useRef(0)
  const pick = (...a) => a[langs.indexOf(lang)] || a[0]
  const w = {
    ...OXPay.words(pick),
    ...Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, pick(...v.split('|'))])),
  }
  const reload = () => R((x) => x + 1)
  const reset = () => {
    E('')
    Q('')
    F('')
    P(0)
    D(null)
  }
  const warn = (e) => {
    if ([401, 403].includes(e.status)) return location.reload()
    E(w[e.code] || w.service)
  }
  useEffect(() => {
    L(en ? 'en' : 'az')
  }, [en])
  useEffect(() => {
    if (!notice) return
    const timer = setTimeout(() => N(''), 2500)
    return () => clearTimeout(timer)
  }, [notice])
  useEffect(() => {
    const n = ++rev.current
    async function read() {
      try {
        const value = await OXPay.api(view, view === 'records' ? { page, status: filter, q } : {})
        if (n === rev.current) {
          D(value)
          E('')
        }
      } catch (e) {
        if (n === rev.current) warn(e)
      }
    }
    const timer = setTimeout(read, view === 'records' && q ? 250 : 0)
    const interval =
      view === 'records'
        ? setInterval(() => {
            if (!document.hidden && !document.querySelector('dialog[open]')) read()
          }, 6500)
        : null
    return () => {
      rev.current++
      clearTimeout(timer)
      clearInterval(interval)
    }
  }, [view, version, page, view === 'records' ? q : '', view === 'records' ? filter : ''])
  async function run(action, payload) {
    if (busy) return
    B(true)
    E('')
    try {
      const result = await OXPay.post(action, payload)
      if (action === 'decide'||action==='bindSource') {
        T(null)
        reload()
        N(w.applied)
      } else {
        D(result)
        N(action==='recipient'&&result.operation==='draft'?w.draftSaved:w.savedOk)
        M(null)
      }
    } catch (e) {
      warn(e)
    } finally {
      B(false)
    }
  }
  function save(m) {
    const item = { ...m }
    delete item.position
    return run('save', { revision: data.revision, method: item })
  }
  function shift(index, by) {
    const ids = data.methods.map((m) => m.id)
    ids.splice(index + by, 0, ids.splice(index, 1)[0])
    run('reorder', { revision: data.revision, ids })
  }
  async function inspect(key) {
    try {
      E('')
      T(await OXPay.api('inspect', { id: key }))
    } catch (e) {
      warn(e)
    }
  }
  const list = data?.methods || []
  const rows = list.filter(
    (m) =>
      (!filter || m.kind === filter) &&
      [m.title[lang], m.asset, m.network].join(' ').toLowerCase().includes(q.trim().toLowerCase()),
  )
  const noticeBox = err && (
    <div role="alert" className="pm-alert">
      {err}{' '}
      <button
        className="outline"
        onClick={() => {
          M(null)
          H(null)
          T(null)
          reload()
        }}
      >
        {w.refresh}
      </button>
    </div>
  )
  return (
    <div className="pm-admin" lang={lang}>
      <div className="pm-bar">
        <div className="pm-chips">
          {['manage', 'records', 'audit'].map((k) => (
            <button
              key={k}
              aria-pressed={k === view}
              disabled={busy}
              onClick={() => {
                if (view === k) return
                reset()
                V(k)
              }}
            >
              {w[k]}
            </button>
          ))}
        </div>
        <div className="pm-flex">
          <select value={lang} aria-label="AZ / TR / EN" onChange={(e) => L(e.target.value)}>
            {langs.map((k) => (
              <option key={k} value={k}>
                {k.toUpperCase()}
              </option>
            ))}
          </select>
          <button className="outline" aria-label={w.refresh} onClick={reload} disabled={busy}>
            <Refresh />
          </button>
          {view === 'manage' && (
            <button
              className="primary"
              disabled={!data || busy}
              onClick={() =>
                M({
                  kind: 'card',
                  asset: 'AZN',
                  network: '',
                  enabled: false,
                  recommended: false,
                  minimum: data.methods.find(m=>m.kind==='card')?.minimum ?? 500,
                  logo: 'card',
                  title: blanks(),
                  description: blanks(),
                })
              }
            >
              ＋ {w.add}
            </button>
          )}
        </div>
      </div>
      <div className="pm-summary">
        <span>{view==="manage"?w.card:w.mode}</span>
        {view==='manage' && data ? (data.configured ? data.cards.filter(c=>c.enabled).length+' / '+data.cardLimit+' · '+w.visible : w.offline) : w.safe}
        {view === 'manage' && data && (
          <small>
            {list.filter((m) => m.enabled).length} / {list.length} {w.active}　·　
            {list.filter((m) => m.recommended && m.enabled).length} {w.featured}
          </small>
        )}
      </div>
      {!editor && !record && !preview && noticeBox}
      {notice && (
        <div role="status" className="pm-flash">
          {notice}
        </div>
      )}
      {!data && !err && <div className="panel pad">{w.loading}</div>}
      {view==='manage' && data && <ReceivingCard key={data.revision} {...{data,pick,busy,run,w}}/>}
      {view==='manage' && data && <DepositLimits key={'min'+data.revision} {...{lang,data,pick,busy,run,w}}/>}
      {view==='manage' && data?.wallets && <WalletDirectory {...{data,pick,busy,run,w}}/>}
      {['manage', 'records'].includes(view) && (
        <div className="panel pm-panel">
          <div className="pm-bar pm-tools">
            <label className="pm-search">
              <Search />
              <input
                type="search"
                aria-label={w.search}
                value={q}
                maxLength={64}
                placeholder={view === 'records' ? w.query : w.search}
                onChange={(e) => {
                  Q(e.target.value)
                  P(0)
                }}
              />
            </label>
            <select
              value={filter}
              aria-label={view === 'records' ? w.allStatus : w.kind}
              onChange={(e) => {
                F(e.target.value)
                P(0)
              }}
            >
              <option value="">{view === 'records' ? w.allStatus : w.all}</option>
              {(view === 'records' ? statusNames : ['card']).map((k) => (
                <option key={k} value={k}>
                  {w[k]}
                </option>
              ))}
            </select>
          </div>
          {view === 'manage' && data && (
            <>
              {(filter || q) && <small className="pm-tip">{w.reorderHint}</small>}
              <div className="pm-method pm-header">
                <span>{w.order}</span>
                <span>{w.methods}</span>
                <span>{w.kind}</span>
                <span>{w.min}</span>
                <span>{w.recommendedFlag}</span>
                <span>{w.visible}</span>
                <span />
              </div>
              {!rows.length && <div className="pad">{w.empty}</div>}
              {rows.map((m, i) => (
                <div className={'pm-method' + (m.enabled ? '' : ' pm-off')} key={m.id}>
                  <div className="pm-order">
                    <span>{m.position}</span>
                    <div>
                      <button
                        aria-label={w.up}
                        onClick={() => shift(i, -1)}
                        disabled={busy || !!q || !!filter || i === 0}
                      >
                        ⌃
                      </button>
                      <button
                        aria-label={w.down}
                        onClick={() => shift(i, 1)}
                        disabled={busy || !!q || !!filter || i === rows.length - 1}
                      >
                        ⌄
                      </button>
                    </div>
                  </div>
                  <button className="pm-title" onClick={() => M(m)}>
                    <Logo m={m} />
                    <span>
                      <strong>{m.title[lang]}</strong>
                      <small>
                        {m.asset} {m.network && ' · ' + m.network}
                      </small>
                    </span>
                  </button>
                  <span className="pm-kind">{w[m.kind]}</span>
                  <strong className="pm-min">{OXPay.money(m.minimum)}</strong>
                  <button
                    className="pm-star"
                    aria-label={w.recommendedFlag}
                    aria-pressed={m.recommended}
                    disabled={busy}
                    onClick={() => save({ ...m, recommended: !m.recommended })}
                  >
                    {m.recommended ? '★' : '☆'}
                  </button>
                  <Switch
                    label={w.visible + ' · ' + m.title[lang]}
                    checked={m.enabled}
                    disabled={busy}
                    onClick={() => save({ ...m, enabled: !m.enabled })}
                  />
                  <div className="pm-actions">
                    <button onClick={() => H(m)}>{w.preview}</button>
                    <button data-edit={m.id} onClick={() => M(m)}>
                      {w.edit}
                    </button>
                  </div>
                </div>
              ))}
            </>
          )}
          {view === 'records' && data && (
            <>
              {!data.items.length && <div className="pad">{w.noHistory}</div>}
              {data.items.map((r) => (
                <button
                  key={r.id}
                  className="pm-transaction"
                  data-request={r.id}
                  onClick={() => inspect(r.id)}
                >
                  <Logo m={r.method} />
                  <span>
                    <strong>
                      {r.method.title[lang]} {r.method.network}
                    </strong>
                    <small>
                      #{r.id.slice(0, 8)} · {date(r.created, lang)}
                    </small>
                  </span>
                  <span>ID {r.publicId}</span>
                  <strong>{OXPay.money(r.cents)}</strong>
                  <Status name={r.status} w={w} />{r.credited && <small>{w.credited}</small>}
                  <Next />
                </button>
              ))}
              <div className="pm-flex pm-pages">
                <button className="outline" disabled={!page} onClick={() => P(page - 1)}>
                  <Back />
                  {w.prev}
                </button>
                {page + 1}
                <button className="outline" disabled={!data.more} onClick={() => P(page + 1)}>
                  {w.more}
                  <Next />
                </button>
              </div>
            </>
          )}
        </div>
      )}
      {view === 'audit' && data && (
        <div className="panel pad">
          {!data.length && w.emptyLog}
          {data.map((row) => (
            <div className="pm-log" key={row.seq}>
              <div>
                {row.event==='recipient.change'&&['draft','discard'].includes(row.detail.op)?w.draftCard+' · '+(row.detail.op==='discard'?w.removeCard:w.savedOk)
                  : row.event==='recipient.change' ? w.deck+' · '+(row.detail.op||'')+' · •••• '+(row.detail.last4||'—')
                  : row.event==='catalog.limits'? w.limitTitle+' · USDT '+OXPay.money(row.detail.usdtMinimum)+' '+row.detail.methods.map(m=>OXPay.money(m.minimum)).join(' / ')
                  : row.event === 'telegram.settings'
                  ? 'Telegram · ' + w[row.detail.enabled ? 'visible' : 'hidden']
                  : row.event === 'catalog.reorder'
                    ? w.order
                    : row.detail.title?.[lang] + ' · ' + w[row.detail.enabled ? 'visible' : 'hidden']}
                <small>
                  {row.detail.id || ''} {row.detail.revision ? ' v' + row.detail.revision : ''}
                </small>
              </div>
              <small>
                {date(row.at, lang)} · {w[row.actor]}
              </small>
            </div>
          ))}
        </div>
      )}

      {editor && (
        <Dialog
          title={editor.id ? w.edit : w.add}
          close={() => {
            if (!busy) {
              M(null)
              E('')
            }
          }}
        >
          {noticeBox}
          <Editor initial={editor} {...{ w, lang, save, data, busy }} preview={H} />
        </Dialog>
      )}
      {preview && (
        <Dialog title={w.preview} wide close={() => H(null)}>
          <Preview m={preview} {...{ lang, w }} />
        </Dialog>
      )}
      {record && (
        <Dialog
          title={w.timeline}
          close={() => {
            if (!busy) {
              T(null)
              E('')
            }
          }}
        >
          {noticeBox}
          <Record
            key={record.id}
            r={record}
            {...{ w, lang, busy }}
            decide={(status,reference,source) => status==='bind'?run('bindSource',{id:record.id,source}):run('decide', { id: record.id, status, ...(status==='approved'?{reference,source}:{}) })}
          />
        </Dialog>
      )}
    </div>
  )
}

function DepositLimits({lang,data,pick:t,busy,run,w}){
 const cards=data.methods.filter(m=>m.kind==='card'&&m.asset==='AZN')
 const fields=[...cards.map(m=>({key:m.id,label:m.title[lang]||m.title.az,amount:m.minimum})),
   {key:'usdt',label:t('USDT · bütün şəbəkələr','USDT · tüm ağlar','USDT · all networks'),amount:data.usdtMinimum}]
 const [values,V]=useState(()=>Object.fromEntries(fields.map(f=>[f.key,String(f.amount/100)])))
 const changed=fields.filter(f=>OXPay.cents(values[f.key])!==f.amount)
 const invalid=changed.some(f=>OXPay.cents(values[f.key])<1||OXPay.cents(values[f.key])>(f.key==='usdt'?99999999:100000000))
 const submit=e=>{
  e.preventDefault()
  if(busy||invalid||!changed.length)return
  run('depositLimits',{revision:data.revision,usdtMinimum:OXPay.cents(values.usdt),
    methods:changed.filter(f=>f.key!=='usdt').map(f=>({id:f.key,minimum:OXPay.cents(values[f.key])}))})
 }
 return <form className="panel pad stack pm-limits" onSubmit={submit}>
   <div className="pm-bar"><h2>{w.limitTitle}</h2><small>{t('Yalnız yeni sorğulara tətbiq olunur','Yalnızca yeni taleplere uygulanır','Applies to new requests only')}</small></div>
   <div className="pm-limit-grid">{fields.map(f=><label key={f.key}>{f.label}
    <span><input name={'limit-'+f.key} inputMode="decimal" maxLength={10} required value={values[f.key]} onChange={e=>V({...values,[f.key]:e.target.value})}/>AZN</span>
   </label>)}</div>
   <div className="pm-flex">{invalid?<span role="alert" className="pm-alert">{w.limitError}</span>:<small>{w.fixedRate} · {w.min} {OXPay.tokenMin(OXPay.cents(values.usdt))} USDT</small>}
    <button className="primary" disabled={busy||!changed.length||invalid}>{w.save}</button></div>
 </form>
}

function ReceivingCard({data,pick:t,busy,run,w}){
 const cards=data.cards
 const [editing,set]=useState(cards.length||data.draft?null:-1)
 const [draft,fill]=useState(null)
 const [loading,load]=useState(false)
 const [notice,note]=useState('')
 const [filled,mark]=useState(false)
 async function editDraft(slot){
   if(loading||busy)return
   load(true)
   note('')
   try{
     const value=await OXPay.post('recipientDraft',{revision:data.revision,slot})
     fill(value)
     mark(true)
     confirm(false)
     set(slot)
   }catch(e){note(w[e.code]||w.service)}
   finally{load(false)}
 }
 function draftRow(reason,slot){
   const msg=reason==='digits'?w.badCard:reason==='duplicate'?w.sameCard:t('Aktivləşdirmək üçün təsdiqləyin.','Etkinleştirmek için onaylayın.','Confirm to activate.')
   return <div className="pm-draft" data-draft={slot}>
    <div><strong>{w.draftCard} · {slot===-1?add:'•••• '+cards[slot].last4}</strong><small>{msg}</small></div>
    <div className="pm-flex">
     <button className="outline" disabled={busy||loading} onClick={()=>editDraft(slot)}>{w.edit}</button>
     <button className="outline" disabled={busy||loading} onClick={()=>{if(window.confirm(t('Qaralama silinsin?','Taslak silinsin mi?','Delete this draft?')))change('discard',slot)}}>{w.removeCard}</button>
    </div>
   </div>
 }
 const [check,confirm]=useState(false)
 const replace=t('Kartı dəyiş','Kartı değiştir','Replace card')
 const add=t('Kart əlavə et','Kart ekle','Add card')
 const warn=t('Bu kartla açılmış, hələ ödənilməmiş sorğular dayandırılacaq. Davam edilsin?','Bu kart için henüz ödenmemiş talepler durdurulacak. Devam edilsin mi?','Unpaid requests using this card will be blocked. Continue?')
 function save(e){
  e.preventDefault()
  if(busy||!filled||(check&&editing>=0&&!window.confirm(warn)))return
  const values=new FormData(e.currentTarget)
  const operation=!check?{op:'draft',slot:editing}:editing===-1?{op:'add',allowDraft:true}:{op:'replace',slot:editing,allowDraft:true}
  run('recipient',{...operation,revision:data.revision,number:values.get('number'),name:values.get('owner')})
 }
 function changed(e){
   const {number,owner}=e.currentTarget.elements
   mark(!!(number.value.trim()||owner.value.trim()))
   if(e.target.name)confirm(false)
 }
 function change(op,slot){
  if(busy)return
  if((op==='pause'||op==='remove')&&!window.confirm('•••• '+cards[slot].last4+' · '+(op==='remove'?w.removeCard+'? ':'')+warn))return
  run('recipient',{op,slot,revision:data.revision})
 }
 return <section className="panel pad stack wallet-dir pm-deck">
  <div className="pm-bar"><h2>{w.deck} · {cards.length}/{data.cardLimit}</h2>
   {editing===null&&!data.draft&&cards.length<data.cardLimit&&<button className="primary" disabled={busy||loading} data-add-card onClick={()=>set(-1)}>＋ {add}</button>}</div>
  <p>{t('Hər müştəriyə yeni depozit sorğusunda növbəti aktiv kart göstərilir. Son kartdan sonra sıra yenidən başlayır.','Her müşteriye yeni yatırma talebinde sıradaki etkin kart gösterilir. Son karttan sonra sıra başa döner.','Each customer gets the next active card on a new deposit request. The list repeats after the last card.')}</p>
  {notice&&<small role="status">{notice}</small>}
  {editing===null&&data.draft&&draftRow(data.draft,-1)}
  {editing===null?cards.map((card,i)=><div key={i} className="pm-card-row" data-slot={i}>
    <div className="pm-card-chip"><span>{i+1}</span><strong>•••• {card.last4}</strong><b className={card.enabled?'green':''}>{card.enabled?w.visible:w.hidden}</b></div>
    <div className="pm-flex">
     {cards.length>1&&<><button className="outline" aria-label={w.up} disabled={busy||!i} onClick={()=>change('up',i)}>↑</button>
     <button className="outline" aria-label={w.down} disabled={busy||i===cards.length-1} onClick={()=>change('down',i)}>↓</button></>}
     {!card.draft&&<button className="outline" data-replace disabled={busy||loading} onClick={()=>set(i)}>{replace}</button>}
     <button className="outline" disabled={busy} onClick={()=>change(card.enabled?'pause':'resume',i)}>{card.enabled?t('Dayandır','Durdur','Pause'):t('Aktiv et','Etkinleştir','Resume')}</button>
     <button className="outline" disabled={busy} onClick={()=>change('remove',i)}>{w.removeCard}</button>
    </div>
    {card.draft&&draftRow(card.draft,i)}
  </div>):<form autoComplete="off" className="stack wallet-form" onChange={changed} onSubmit={save}>
    <strong>{editing===-1?add:replace+' · •••• '+cards[editing].last4}</strong>
    <label>{w.bankLabel}<input name="number" type="password" defaultValue={draft?.number||''} inputMode="numeric" autoComplete="new-password" maxLength={96} placeholder="•••• •••• •••• ••••"/></label>
    <small>{t('Yalnız kart nömrəsini yazın. CVV, PIN və son istifadə tarixini daxil etməyin.','Yalnızca kart numarasını girin. CVV, PIN veya son kullanma tarihi girmeyin.','Enter only the card number. Omit CVV, PIN and expiry date.')}</small>
    <label>{t('Alıcının adı (istəyə bağlı)','Alıcı adı (isteğe bağlı)','Recipient name (optional)')}<input name="owner" defaultValue={draft?.name||''} autoComplete="off" maxLength={90}/></label>
    <label className="row"><input type="checkbox" checked={check} onChange={e=>confirm(e.target.checked)}/>{t('Kart nömrəsini yoxladım və depozitlər üçün istifadəsini təsdiq edirəm.','Kart numarasını kontrol ettim ve yatırımlar için kullanımını onaylıyorum.','I checked the card number and approve its use for deposits.')}</label>
    <small>{t('Natamam və ya səhv nömrələr yalnız qaralama kimi saxlanılır.','Eksik veya hatalı numaralar yalnızca taslak olarak kaydedilir.','Incomplete or incorrect numbers are saved as drafts only.')}</small>
    <div className="pm-flex"><button type="submit" disabled={!filled||busy} className="primary">{check?w.save:t('Qaralama saxla','Taslağı kaydet','Save draft')}</button><button type="button" className="outline" disabled={busy} onClick={()=>{set(null);fill(null);mark(false);confirm(false)}}>{w.close}</button></div>
  </form>}
 </section>
}

function WalletDirectory({data,pick:t,busy,run,w}) {
 const [q,Q]=useState(''),[item,I]=useState(null)
 useEffect(()=>{I(null)},[data.revision])
 const rows=data.wallets.filter(m=>(m.asset+' '+m.network+' '+(OXPay.networkName[m.network]||'')).toLowerCase().includes(q.trim().toLowerCase()))
 const address=t('Açıq qəbul ünvanı','Açık alıcı adresi','Public receiving address')
 const shown=t('Görünür','Görünür','Visible')
 const edit=m=>{I({...m})}
 const submit=e=>{
   e.preventDefault()
   const {asset,network,address,memo,visible}=item
   run('wallet',{revision:data.revision,asset,network,address:address.trim(),memo:memo.trim(),visible,accepting:!!item.accepting})
 }
 return <section className="panel pad stack wallet-dir">
 <div className="pm-bar"><h2>{w.crypto}</h2><span>{shown} · {data.wallets.filter(m=>m.visible).length} / {data.wallets.length}</span></div>
 <p>{w.fixedRate} · {t('USDT üçün şəbəkəni seçin və ünvanı yoxladıqdan sonra qəbulu aktiv edin.','USDT ağını seçin, adresi doğrulayıp alımı açın.','Select a USDT network, verify its address and enable deposits.')}</p>
 <input type="search" value={q} onChange={e=>Q(e.target.value)} placeholder={w.search} aria-label={w.search}/>
 {item&&<form className="wallet-form stack" onSubmit={submit}>
 <div className="pm-bar"><strong>{item.asset} · {item.network}</strong><button disabled={busy} type="button" className="outline" onClick={()=>I(null)}>{w.close}</button></div>
 <label>{address}<input autoFocus required autoComplete="off" spellCheck="false" maxLength={100} value={item.address} onChange={e=>I({...item,address:e.target.value,visible:false,accepting:false})}/></label>
 <small>{t('Yalnız açıq ünvan daxil edin. Şəxsi açar və bərpa sözlərini yazmayın.','Yalnızca açık adres girin. Özel anahtar veya kurtarma kelimeleri girmeyin.','Enter a public address only. Never paste private keys or recovery phrases.')}</small>
 {['xrp','ton'].includes(item.format)&&<label>{item.format==='xrp'?'Destination tag':'Memo'}<input autoComplete="off" value={item.memo} maxLength={48} onChange={e=>I({...item,memo:e.target.value,visible:false})}/></label>}
 <label className="row"><input type="checkbox" checked={item.visible} disabled={!item.address.trim()} onChange={e=>I({...item,visible:e.target.checked,accepting:false})}/>{t('İstifadəçi panelində göstər','Kullanıcı panelinde göster','Show in user panel')}</label>
 {item.asset==='USDT'&&['TRC20','BEP20','ERC20'].includes(item.network)&&<label className="row"><input type="checkbox" checked={!!item.accepting} disabled={!item.visible} onChange={e=>I({...item,accepting:e.target.checked})}/>{t('Ünvanı və şəbəkəni yoxladım. USDT qəbulunu aktiv et.','Adresi ve ağı doğruladım. USDT alımını aç.','I verified the address and network. Enable USDT deposits.')}</label>}
 <button disabled={busy} className="primary" type="submit">{w.save}</button>
 </form>}
 <div className="wallet-options">{rows.map(m=><button className="wallet-option" key={m.asset+m.network} type="button" disabled={busy} aria-pressed={item?.asset===m.asset&&item.network===m.network} onClick={e=>{edit(m);e.currentTarget.closest('.wallet-dir').scrollIntoView({block:'start'})}}>
 <img width="32" height="32" src={OXPay.source(m.logo)} alt=""/><span><strong>{m.asset} · {m.network}</strong><small>{m.address?m.address.slice(0,6)+'…'+m.address.slice(-4):t('Ünvan əlavə et','Adres ekle','Add address')}</small></span>
 {m.visible?<b className="green">{m.accepting?t('Aktiv','Aktif','Active'):shown}</b>:<Next/>}</button>)}</div>
 {!rows.length&&<p>{w.empty}</p>}
 </section>
}

function ReturnAdmin({en,Dialog}){
 const [lang,L]=useState(en?'en':'az'), [status,F]=useState(''), [page,P]=useState(0)
 const [data,D]=useState(null), [error,E]=useState(''), [rev,R]=useState(0)
 const [proof,verify]=useState(''), [current,C]=useState(null), [busy,B]=useState(false), [reference,H]=useState(''), [decision,A]=useState('')
 const w=OXPay.words((az,tr,eng)=>({az,tr,en:eng})[lang])
 const t=(az,tr,eng)=>({az,tr,en:eng})[lang]
 const states=['pending','review','paid','rejected','cancelled']
 useEffect(()=>L(en?'en':'az'),[en])
 useEffect(()=>{
  let stopped=false
  D(null);E('')
  OXPay.api('returnQueue',{page,status}).then(v=>{if(!stopped)D(v)}).catch(e=>{
   if(stopped)return
   if(e.status===401||e.status===403)return location.reload()
   E(e.code||'service')
  })
  return ()=>{stopped=true}
 },[status,page,rev])
 const close=()=>{if(!busy){C(null);A('');E('');H('');verify('')}}
 const reload=()=>R(n=>n+1)
 async function move(next){
  if(busy)return
  B(true);E('')
  try{
   await OXPay.post('returnDecision',{id:current.id,status:next,...(next==='paid'?{reference:reference.trim(),source:proof.trim()}:{})})
   close();P(0);reload()
  }catch(e){E(e.code||'service')}
  finally{B(false)}
 }
 const failure=error&&<div role="alert" className="pm-alert">{error==='duplicate'?t('Əməliyyat ID-si artıq istifadə edilib','İşlem numarası kullanıldı','Reference already used'):w[error]||w.service}</div>
 return <div className="pm-admin stack" lang={lang}>
 <div className="pm-bar"><div className="pm-chips">{['',...states].map(s=><button key={s} aria-pressed={s===status} onClick={()=>{P(0);F(s)}}>{s?w[s]:t('Hamısı','Tümü','All')}</button>)}</div>
 <div className="pm-flex"><select aria-label="AZ / TR / EN" value={lang} onChange={e=>L(e.target.value)}>{langs.map(l=><option key={l} value={l}>{l.toUpperCase()}</option>)}</select><button className="outline" aria-label={w.refreshList} onClick={reload}><Refresh/></button></div></div>
 <section className="panel stack pad"><h2>{w.withdraw} · AZN</h2>
 {!current&&failure}
 {!data&&!error&&<p role="status">{w.loading}</p>}
 {data&&!data.items.length&&<p>{w.returnNone}</p>}
 {data?.items.map(r=><button key={r.id} className="pm-return-row" onClick={()=>C(r)}>
 <span><strong>{OXPay.money(r.cents)} · {r.network||w.card}</strong><small> ID {r.memberNo}</small></span>
 <span>{date(r.created,lang)}<small> #{r.id.slice(0,8)}</small></span><Status w={w} name={r.status}/><Next/></button>)}
 {(page>0||data?.more)&&<div className="between"><button className="outline" disabled={!page} onClick={()=>P(page-1)}>{w.prev}</button>{page+1}<button className="outline" disabled={!data?.more} onClick={()=>P(page+1)}>{w.more}</button></div>}
 </section>
 {current&&<Dialog close={close} title={w.withdraw+' · '+OXPay.money(current.cents)}>
 <div className="pm-admin pm-record stack">
 <div className="between"><b>ID {current.memberNo}</b><Status w={w} name={current.status}/></div>
 <small>{w.code} · {date(current.created,lang)}</small><code>{current.id}</code>
 <strong>{current.network||w.card} {current.asset==='USDT' && ' · '+(current.cents/170).toFixed(6)+' USDT'}</strong>
 <small>{t('Yalnız ilkin hesaba','Sadece kaynak hesaba','Original account only')}</small>
 <code>{current.origin||'—'}</code>
 {current.parts.map(part=><div key={part.id}><small>{w.sourceCredit} · {OXPay.money(part.cents)}</small><code>{part.id}</code></div>)}
 {failure}
 {!current.origin && ['pending','review'].includes(current.status)&&<p>{t('Əvvəlcə əməliyyat tarixçəsində ilkin depozitin hesab kodunu təsdiqləyin.','Önce işlem geçmişinde kaynak hesabı doğrulayın.','Verify the source ID on the original deposit in transaction history first.')}</p>}
 {['pending','review'].includes(current.status)&&<>
 <p>{current.asset==='USDT'?t('Əvvəlcə ilkin ünvanı və şəbəkəni tutuşdurun. Yalnız yekunlaşmış köçürməni qeyd edin.','Kaynak adresi ve ağı doğrulayın. Yalnızca kesinleşmiş ödemeyi kaydedin.','Check the original wallet and network. Record only a finalized transfer.'):w.returnWarning}</p>
 {decision==='paid'&&<label>{t('Ödənişin getdiyi ilkin hesabı təsdiqləyin','Kaynak hesabı doğrulayın','Confirm original destination ID or address')}<input name="original" autoComplete="off" value={proof} onChange={e=>verify(e.target.value)}/></label>}
 {decision==='paid'&&<label>{current.asset==='USDT'?'TXID':w.returnRef}<input value={reference} onChange={e=>H(e.target.value)} autoComplete="off" maxLength={66}/></label>}
 {decision?<div className="pm-flex"><button className="outline" disabled={busy} onClick={()=>A('')}>{w.prev}</button>
 <button className="primary" data-confirm={decision} disabled={busy||decision==='paid'&&(!current.origin||proof.trim()!==current.origin||!(current.asset==='USDT'?/^(0x)?[0-9a-f]{64}$/i:/^[A-Za-z0-9_-]{5,64}$/).test(reference.trim()))} onClick={()=>move(decision)}>{decision==='paid'?w.paid:w.returnReject}</button></div>:
 <><button className="primary" disabled={busy||!current.origin} onClick={()=>current.status==='pending'?move('review'):A('paid')}>{current.status==='pending'?w.returnReview:w.paid}</button>
 <button className="outline" disabled={busy} onClick={()=>A('rejected')}>{w.returnReject}</button></>}
 </>}
 </div></Dialog>}
 </div>
}
