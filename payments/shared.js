// Shared presentation and API vocabulary. The terminal passes its existing oxLabel selector.
;(() => {
  const messages = {
    'origin.verified':'İlkin hesab təsdiqləndi|Kaynak hesap doğrulandı|Source verified',
    storage: 'Kart saxlama açarı hazır deyil.|Kart saklama anahtarı hazır değil.|Card storage key unavailable.',
    badCard: 'Kart nömrəsini və adı yoxlayın.|Kart numarasını ve adı kontrol edin.|Check the receiving card and name.',
    badSource: 'İlkin hesabı yoxlayın.|Kaynak hesabı kontrol edin.|Check the original funding account.',
    badTx: 'Əməliyyat heşini və şəbəkəni yoxlayın.|İşlem kimliğini ve ağı kontrol edin.|Check the transaction hash and network.',
    minOut: 'Minimum çıxarış hər ilkin hesab üçün 50 AZN-dir.|Her kaynak hesap için minimum çekim 50 AZN.|Minimum withdrawal is 50 AZN per original account.',
    fixedRate:'1 USDT = 1,70 AZN|1 USDT = 1,70 AZN|1 USDT = 1.70 AZN',
    fundLabel:'Depozit|Para yatır|Deposit',
    selfOnly:'Yalnız özünüzə məxsus, geri ödəniş ala bilən şəxsi cüzdandan istifadə edin. Birja hesabından göndərməyin. Şəbəkəni yoxlayın.|Yalnızca size ait, iade alabilen kişisel cüzdanı kullanın. Borsadan göndermeyin. Ağı kontrol edin.|Only use your own wallet that can receive a return. Do not send from an exchange. Check the network.',
    allActivity:'Hamısı|Tümü|All',
    waiting:'Ödəniş gözlənilir|Ödeme bekleniyor|Awaiting payment',
    checking:'Ödəniş yoxlanılır|Ödeme kontrol ediliyor|Checking payment',
    complete:'Ödəniş təsdiqləndi|Ödeme onaylandı|Payment approved',
    timeLeft:'Qalan vaxt|Kalan süre|Time left',
    outDone:'Çıxarış tamamlandı|Çekim tamamlandı|Withdrawal paid',
    outPending:'Çıxarış gözləyir|Çekim bekleniyor|Withdrawal pending',
    returnMethod:'İlkin hesab|Kaynak hesap|Original account',
    recent:'Son əməliyyatlar|Son işlemler|Recent activity',
    bankLabel:'Kart nömrəsi|Kart numarası|Card number',
    title: 'Ödənişlər|Ödemeler|Payments',
    withdraw: 'Çıxarış|Çekim|Withdraw',
    available: 'Mövcud balans|Kullanılabilir bakiye|Available',
    reserved: 'Ayrılıb|Ayrılan|Reserved',
    paid: 'Ödənilib|Ödendi|Paid',
    review: 'Yoxlanılır|İnceleniyor|In review',
    sourceCredit: 'Təsdiqlənmiş köçürmə|Onaylanan transfer|Confirmed transfer',
    returnInfo: 'Vəsait yalnız ödənişin gəldiyi hesaba qaytarılır. Sorğudakı məbləğ yoxlama üçün ayrılır.|Para yalnızca ödemenin geldiği hesaba iade edilir. Tutar inceleme için ayrılır.|Funds can only return to the original account. The requested amount is reserved during review.',
    returnSend: 'Çıxarış sorğusu yarat|Çekim talebi oluştur|Request withdrawal',
    returnList: 'Çıxarışlar|Çekimler|Withdrawals',
    insufficient: 'Mövcud məbləği yoxlayın.|Kullanılabilir tutarı kontrol edin.|Check the available amount.',
    noCredit: 'Çıxarış üçün əlçatan AZN məbləği yoxdur.|Çekim için kullanılabilir AZN yok.|No AZN is available to withdraw.',
    returnNone: 'Hələ çıxarış sorğusu yoxdur.|Henüz çekim talebi yok.|No withdrawals yet.',
    remaining: 'Sorğudan sonra|Talep sonrası|After request',
    returnReview: 'Yoxlamaya götür|İncelemeye al|Start review',
    returnPaid: 'Bank ödənişini qeyd et|Banka ödemesini kaydet|Record bank payout',
    returnRef: 'Bank çıxarışındakı ödəniş ID-si|Banka dekontundaki işlem numarası|Outgoing bank reference',
    returnWarning: 'Əvvəlcə ilkin ödənişi və göndərəni tutuşdurun. Bu panel bank köçürməsi etmir. Yalnız bankda tamamlanmış ödənişi qeyd edin.|İlk ödemeyi ve göndereni kontrol edin. Panel para göndermez. Yalnızca bankada tamamlanmış ödemeyi kaydedin.|Verify the original transfer and sender. This panel does not send money. Record only a completed bank payout.',
    returnReject: 'Rədd et və məbləği sərbəst burax|Reddet ve tutarı serbest bırak|Reject and release funds',
    refreshList: 'Yenilə|Yenile|Refresh',
    pick: 'Ödəniş üsulunu seçin|Ödeme yöntemi seçin|Choose a payment method',
    offline:'Köçürmələr hazırda bağlıdır.|Transferler şu an kapalı.|Transfers are currently unavailable.',
    mode: 'Əl ilə yoxlama|Manuel kontrol|Manual review',
    recommended: 'Tövsiyə olunanlar|Önerilenler|Recommended',
    card: 'Bank kartları|Banka kartları|Bank Cards',
    crypto: 'Kriptovalyutalar|Kripto paralar|Cryptocurrencies',
    wallet: 'Elektron pul kisələri|Elektronik cüzdanlar|Electronic Wallets',
    all: 'Bütün üsullar|Tüm yöntemler|All Methods',
    saved: 'Seçilmişlər|Favoriler|Favorites',
    star: 'Seçilmişlərə əlavə et|Favorilere ekle|Add to favorites',
    unstar: 'Seçilmişlərdən çıxar|Favorilerden çıkar|Remove from favorites',
    search: 'Üsul və ya şəbəkə axtar|Yöntem veya ağ ara|Search methods or networks',
    history: 'Tarixçə|Geçmiş|History',
    other: 'Digər əməliyyatlar|Diğer işlemler|Other operations',
    details: 'Ödəniş məlumatları|Ödeme bilgileri|Payment details',
    min: 'Minimum|Minimum|Minimum',
    amount: 'Məbləğ|Tutar|Amount',
    asset: 'Aktiv|Varlık|Asset',
    network: 'Şəbəkə|Ağ|Network',
    next: 'Davam et|Devam et|Continue',
    prev: 'Geri|Geri|Back',
    confirm: 'Köçürməni etdim|Transferi yaptım|I completed the transfer',
    confirmTitle: 'Bank tətbiqindən köçürün|Banka uygulamasından gönderin|Transfer using your banking app',
    sameNet:'Yalnız bu şəbəkə ilə göndərin|Yalnızca bu ağı kullanın|Send only on this network',
    cryptoAddress:'Qəbul ünvanı|Alıcı adresi|Deposit address',
    copyAddress:'Ünvanı kopyala|Adresi kopyala|Copy address',
    hashTitle:'Köçürmədən sonra TXID-ni daxil edin|Transferden sonra TXID girin|Enter the TXID after sending',
    sendAmount:'Göndəriləcək məbləğ|Gönderilecek tutar|Amount to send',
    oneTime:'Hər sorğuda kart dəyişə bilər. Yalnız burada göstərilən nömrəyə köçürün.|Kart her talepte değişebilir. Yalnızca burada gösterilen numaraya gönderin.|The card may change for each request. Use only the number shown here.',
    cardOnly: 'Bank tətbiqində alıcının adını yoxlayın.|Banka uygulamasında alıcının adını kontrol edin.|Check the recipient’s name in your banking app.',
    qr: 'Ünvanın QR kodu|Adresin QR kodu|Address QR code',
    identifier: 'Alıcının kartı|Alıcı kartı|Recipient card',
    copy: 'Kopyala|Kopyala|Copy',
    copied: 'Kopyalandı|Kopyalandı|Copied',
    copyFail: 'Mətni seçib kopyalayın.|Metni seçip kopyalayın.|Select the text to copy.',
    processing: 'Sorğu emal olunur…|İstek işleniyor…|Processing request…',
    cancel: 'Sorğunu ləğv et|İsteği iptal et|Cancel request',
    created: 'Yaradılıb|Oluşturuldu|Created',
    pending: 'Gözləyir|Beklemede|Pending',
    under_review: 'Yoxlanılır|İnceleniyor|Under Review',
    approved: 'Təsdiqləndi|Onaylandı|Approved',
    rejected: 'Rədd edildi|Reddedildi|Rejected',
    expired: 'Vaxtı bitdi|Süresi doldu|Expired',
    cancelled: 'Ləğv edildi|İptal edildi|Cancelled',
    timeline: 'Sorğunun gedişi|İstek süreci|Request timeline',
    wait: 'Nəticəni tarixçədən izləyə bilərsiniz.|Sonucu geçmişten takip edebilirsiniz.|Track the result in History.',
    balanceNote: 'Adminin təsdiqindən sonra məbləğ AZN balansına əlavə olunur.|Yönetici onayından sonra tutar AZN bakiyesine eklenir.|The amount is credited in AZN after admin approval.',
    credited: 'AZN balansına əlavə edildi.|AZN bakiyesine eklendi.|Credited to your AZN balance.',
    receipt: 'Əvvəlki təsdiq · AZN balansına yazılış yoxdur.|Önceki onay · AZN bakiyesine eklenmedi.|Prior approval · No AZN credit recorded.',
    closed: 'Köçürmə etmisinizsə, bank çıxarışını və sorğu kodunu saxlayın.|Transfer yaptıysanız banka dekontunu ve istek kodunu saklayın.|If you transferred funds, keep the bank receipt and request ID.',
    again: 'Yeni sorğu|Yeni istek|New request',
    empty: 'Uyğun üsul tapılmadı|Eşleşen yöntem bulunamadı|No matching methods',
    noStars:
      'Üsulun yanındakı ulduzu seçin.|Yöntemin yanındaki yıldıza dokunun.|Select the star beside a method to save it.',
    noHistory: 'Hələ sorğu yoxdur.|Henüz istek yok.|No requests yet.',
    service:
      'Bağlantı alınmadı. Yenidən cəhd edin.|Bağlantı kurulamadı. Tekrar deneyin.|Could not connect. Try again.',
    retry: 'Yenidən sına|Tekrar dene|Retry',
    login: 'Davam etmək üçün hesabınıza daxil olun.|Devam etmek için giriş yapın.|Sign in to continue.',
    signIn: 'Daxil ol|Giriş yap|Sign in',
    stale:
      'Kataloq dəyişib. Siyahını yeniləyin.|Katalog değişti. Listeyi yenileyin.|Catalog changed. Refresh the list.',
    disabled:
      'Üsul dəyişib və ya deaktiv edilib.|Yöntem değişti veya devre dışı.|Method changed or unavailable.',
    conflict: 'Sorğunun vəziyyəti dəyişib.|İstek durumu değişti.|Request status changed.',
    minimum: 'Minimum məbləği yoxlayın.|Minimum tutarı kontrol edin.|Check the minimum amount.',
    rate: 'Bir dəqiqə sonra sınayın.|Bir dakika sonra deneyin.|Try again in a minute.',
    invalid: 'Məlumatları yoxlayın.|Bilgileri kontrol edin.|Check the details.',
    code: 'Sorğu ID-si|İstek kimliği|Request ID',
    expires: 'Bitmə vaxtı|Son geçerlilik|Expires',
    back: 'Üsullara qayıt|Yöntemlere dön|Back to methods',
    fee: 'Komissiya|Komisyon|Fee',
    more: 'Növbəti|Sonraki|Next',
    loading: 'Yüklənir…|Yükleniyor…|Loading…',
    walletOnly: 'Pul kisəsindən vəsait çıxılmır.|Cüzdandan para çekilmez.|No funds will leave your wallet.',
    cardFee: 'Bank köçürməsi|Banka transferi|Bank transfer',
    allResults: 'Bütün nəticələr|Tüm sonuçlar|All results',
    close: 'Bağla|Kapat|Close',
    sort: 'Sıralama|Sıralama|Sort',
    standard: 'Standart sıra|Varsayılan sıra|Default order',
    low: 'Ən aşağı minimum|En düşük minimum|Lowest minimum',
  }
  const words = (choose) =>
    Object.fromEntries(Object.entries(messages).map(([k, v]) => [k, choose(...v.split('|'))]))
  const source = (key) =>
    key.startsWith('data:image/png;base64,')
      ? key
      : key.includes('-')
        ? '/api/payments?action=image&id=' + encodeURIComponent(key)
        : '/assets/pay-' + key + '.svg'
  const networkIcon = { TRC20: 'trx', BEP20: 'bnb', ERC20: 'eth', Solana: 'sol', Ethereum: 'eth', TON: 'ton' }
  const networkName = { TRC20: 'TRON', BEP20: 'BNB Smart Chain', ERC20: 'Ethereum' }
  const text = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    )
  const money = (c) => (c / 100).toFixed(2).replace(/\.00$/, '') + ' AZN'
  const tokenMin = aznCents => (Math.ceil(aznCents*10/17)/100).toFixed(2)
  const cents = (v) => (/^\d{1,7}([.,]\d{1,2})?$/.test(v) ? Math.round(Number(v.replace(',', '.')) * 100) : 0)
  function logo(m) {
    const network = networkIcon[m.network]
    return `<span class="op-logo"><img class="op-${text(m.logo.length < 10 ? m.logo : 'custom')}" src="${text(source(m.logo))}" alt="">${network && network !== m.logo ? `<img class="op-badge op-${network}" src="${source(network)}" alt="">` : ''}</span>`
  }
  function artwork(m, w, lang, record) {
    const title = text(m.title[lang])
    if (m.kind === 'card') return `<div class="op-art">${logo(m)}<strong>${text(title)}</strong><span>AZN</span></div>`
    return `<div class="op-art">${logo(m)}<strong>${title}</strong><span>${text(m.kind === 'crypto' ? m.asset + ' · ' + m.network : w.wallet)}</span></div>`
  }
  function receivingCard(number, w) {
    const groups=number.replace(/\s/g,'').match(/.{1,4}/g)||[]
    return `<div class="ox-bank">
       <svg class="ox-silk" viewBox="0 0 440 270" preserveAspectRatio="none" aria-hidden="true">
       ${Array.from({length:41},(_,i)=>`<path d="M ${-85+i*4} 290 C ${220+i*2} ${230-i*5} ${280+i*4} ${345-i*6} ${350+i*4} -32" />`).join('')}
       </svg>
       <div class="ox-brand"><img src="/assets/wordmark.webp" alt="OXINVO"><b>AZN</b></div>
       <div class="ox-hardware" aria-hidden="true"><svg viewBox="0 0 48 36"><rect x="1" y="1" width="46" height="34" rx="7" /><path d="M1 12H15L20 6H28L33 12H47M1 24H15L20 30H28L33 24H47M15 12V24M33 12V24M24 1V6M24 30V35M1 18H15M33 18H47"/></svg>
       <svg viewBox="0 0 24 24"><path d="M4 9q2 3 0 6m4-9q4 6 0 12m4-14q6 8 0 16m4-18q8 10 0 20"/></svg></div>
       <div class="ox-cardfoot"><span>${w.bankLabel}</span>
       <button type="button" data-op="copy"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" height="13" width="13" rx="3"/><path d="M15 5V4q0-2-3-2H5q-3 0-3 3v7q0 3 3 3"/></svg><span aria-live="polite">${w.copy}</span></button></div>
       <div class="ox-digits" dir="ltr">${groups.map(v=>`<span>${text(v)}</span>`).join(' ')}</div>
    </div>`
  }
  function confirmation(m, w, lang, r) {
    if(m.asset==='USDT' && r.identifier) {
      const address=r.identifier, half=Math.ceil(address.length/2)
      const image=r.qr?.startsWith('data:image/png;base64,')?r.qr:null
      return `<div class="ox-chain">
        <section class="ox-address">
          <div class="ox-chain-head">${logo(m)}<div><strong>USDT</strong><small>Tether</small></div>
            <div class="ox-network"><strong>${text(m.network)}</strong><small>${text(networkName[m.network])}</small></div></div>
          <div class="ox-net-note">${w.sameNet} · <b>${text(m.network)}</b></div>
          ${image?`<div class="op-qr" id="ox-address-qr"><img src="${text(image)}" alt="${w.qr}"></div>`:''}
          <span>${w.cryptoAddress}</span>
          <code dir="ltr"><span><b>${text(address.slice(0,6))}</b>${text(address.slice(6,half))}</span><span>${text(address.slice(half,-6))}<b>${text(address.slice(-6))}</b></span></code>
          <div class="ox-addr-actions"><button data-op="copy" data-label="${w.copyAddress}"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5V4q0-2-3-2H5q-3 0-3 3v7q0 3 3 3"/></svg><span aria-live="polite">${w.copyAddress}</span></button>
          ${image?`<button data-op="qr" aria-controls="ox-address-qr" aria-label="${w.qr}" aria-expanded="false"><svg viewBox="0 0 24 24"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM21 13v4m-7 4h4m3-2v3"/></svg> QR</button>`:''}</div>
        </section>
        <section class="ox-send"><div class="ox-usdt-total"><small>${w.sendAmount}</small><strong>${(m.units/100).toFixed(2)} USDT</strong><span>≈ ${money(r.cents)}</span></div>
         <p>${w.selfOnly}</p>
         <label class="ox-hash">${w.hashTitle}<input id="ox-txid" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" required aria-describedby="ox-tx-help" placeholder="TXID"><small id="ox-tx-help" aria-live="polite"></small></label>
         <div class="op-ctas"><button class="op-main" data-op="pending" disabled>${w.confirm}</button><button class="op-link" data-op="cancelled">${w.cancel}</button></div>
        </section></div>`
    }
    if(m.kind !== 'card' || m.asset !== 'AZN' || !r.identifier) return `<p role="status">${w.offline}</p>`
    return `<div class="op-proof ox-confirm"><section>${receivingCard(r.identifier,w)}</section>
      <section><div class="op-name">${logo(m)}<div><strong>${text(m.title[lang])}</strong><small>${text(m.description[lang])}</small></div></div>
      <div class="op-total"><small>${w.amount}</small><strong>${money(r.cents)}</strong></div>
      <p class="ox-verify">${w.oneTime} ${w.cardOnly}</p>
      <div class="op-ctas"><button class="op-main" data-op="pending">${w.confirm}</button><button class="op-link" data-op="cancelled">${w.cancel}</button></div></section></div>`
  }
  async function api(action, params = {}, post = false) {
    const response = await fetch(
      '/api/payments' + (post ? '' : '?' + new URLSearchParams({ action, ...params })),
      {
        method: post ? 'POST' : 'GET',
        cache: 'no-store',
        credentials: 'same-origin',
        signal: AbortSignal.timeout(18000),
        ...(post
          ? {
              headers: { 'Content-Type': 'application/json', 'X-OX': '1' },
              body: JSON.stringify({ action, ...params }),
            }
          : {}),
      },
    )
    const data = await response.json()
    if (!response.ok) throw Object.assign(Error(data.error), { code: data.error, status: response.status })
    return data
  }
  window.OXPay = {
    words,
    source,
    networkIcon,
    networkName,
    text,
    money,
    cents,
    tokenMin,
    logo,
    artwork,
    confirmation,
    api,
    post: (action, data) => api(action, data, true),
  }
})()
