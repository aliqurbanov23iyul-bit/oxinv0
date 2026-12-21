'use strict'
;(() => {
  const t = oxLabel
  const assets = ['BTC','ETH','SOL']
  const css = document.createElement('link')
  css.rel = 'stylesheet'
  css.href = '/spot.css?v=1'
  document.head.append(css)
  const panel = document.createElement('section')
  panel.id = 'spotTicket'
  const info = $('#walletView p')
  info.after(panel)
  const offline = t('Real alış və satış hazırda aktiv deyil.', 'Gerçek alım satım şu anda kapalı.', 'Live trading is currently unavailable.')
  const message = {
    spotOffline: offline,
    spotExpired: t('Qiymətin vaxtı bitdi. Yeni qiymət al.', 'Teklifin süresi doldu. Yeni fiyat al.', 'Quote expired. Get a new price.'),
    insufficient: t('Sərbəst balans kifayət etmir.', 'Kullanılabilir bakiye yetersiz.', 'Insufficient available balance.'),
    invalid: t('Məbləği yoxla.', 'Tutarı kontrol et.', 'Check the amount.'),
    login: t('Hesaba yenidən daxil ol.', 'Tekrar giriş yap.', 'Sign in again.'),
    spotPending: t('Əvvəlki sifariş yoxlanılır.', 'Önceki emir kontrol ediliyor.', 'Checking the previous order.'),
    pending: t('İcra təsdiqi gözlənilir. Sifarişi təkrarlama.', 'Onay bekleniyor. Emri tekrarlama.', 'Awaiting confirmation. Do not resubmit.'),
    rejected: t('Sifariş rədd edildi.', 'Emir reddedildi.', 'Order rejected.'),
    filled: t('Sifariş icra olundu.', 'Emir gerçekleşti.', 'Order filled.'),
    unavailable: t('Qiymət alınmadı. Yenidən yoxla.', 'Fiyat alınamadı. Tekrar dene.', 'Price unavailable. Try again.'),
    check: t('Statusu yenilə', 'Durumu yenile', 'Refresh status'),
    amount: t('Məbləğ', 'Tutar', 'Amount'), quantity: t('Miqdar','Miktar','Quantity'),
    buy: t('Al','Al','Buy'), sell: t('Sat','Sat','Sell'),
    review: t('Qiymət al','Fiyat al','Get price'),
    cancel: t('Geri', 'Geri', 'Back'),
    confirm: t('Təsdiqlə', 'Onayla', 'Confirm'),
    fee: t('Komissiya daxildir', 'Dahil olan ücret', 'Fee included'),
    debit: t('Ödəniləcək','Ödenecek','You pay'),
    credit: t('Alınacaq','Alınacak','You receive')
  }
  const azn = n => OX.num(n/100,2)+' ₼'
  function units(n) {
    const s = String(n ?? 0).padStart(9,'0')
    return (s.slice(0,-8)+'.'+s.slice(-8)).replace(/0+$/,'').replace(/\.$/,'')
  }
  function minor(text,scale) {
    const [a,b='',extra] = text.trim().replace(',','.').split('.')
    if (extra !== undefined || !/^\d+$/.test(a) || !/^\d*$/.test(b) || b.length>scale) return 0
    const n = Number(a + b.padEnd(scale,'0'))
    return Number.isSafeInteger(n) ? n : 0
  }
  let key = '', asset, side = 'buy', data, busy = false, offer, value = '', poll, timer, generation = 0
  let notice = '', uncertain, checkInFlight = false
  const byId = s => panel.querySelector('#spot'+s)
  async function api(action, fields) {
    const res = await fetch('/api/payments'+(fields ? '' : '?action='+action),{
      method: fields ? 'POST' : 'GET', cache:'no-store', signal:AbortSignal.timeout(15000),
      headers:{'X-OX':'1','Content-Type':'application/json'},
      body: fields ? JSON.stringify({action,...fields}) : undefined
    })
    const result = await res.json()
    if (!res.ok) throw Object.assign(Error(),{code:result.error})
    return result
  }
  const pending = () => data?.orders.find(o=>o.status==='pending')
  const line = (name,val) => '<span class="st-line"><span>'+name+'</span><b>'+val+'</b></span>'
  function draw() {
    clearInterval(timer)
    if (!key) return
    const buying = side==='buy'
    const active = pending()
    let html = ''
    if (!asset) {
      html = '<span class="st-note">'+t('Alış və satış üçün aktiv seç.', 'Alım satım için varlık seç.', 'Select a market to trade.')+'</span><section class="st-buttons">'+
        assets.map(id=>'<button data-spot-asset="'+id+'">'+id+'</button>').join('')+'</section>'
    } else if (!data) {
      html = notice ? '<button id="spotRefresh">'+message.check+'</button>' : '<span>…</span>'
    } else {
      html = line(t('Sərbəst','Kullanılabilir','Available'),units(data.holdings[asset])+' '+asset)
      if (offer) {
        html += '<strong>'+message[offer.side]+' · '+units(offer.units)+' '+asset+'</strong>'+
          line('1 '+asset+' ≈',azn((offer.cents+(buying?-offer.fee:offer.fee))*1e8/offer.units))+
          line(message.fee,azn(offer.fee))+line(buying?message.debit:message.credit,azn(offer.cents))+
          '<section class="st-buttons"><button id="spotCancel">'+message.cancel+'</button><button class="st-go" id="spotConfirm">'+message.confirm+' <span></span></button></section>'
      } else if (!active && !uncertain) {
        html += '<section class="st-buttons">'+['buy','sell'].map(k=>
          '<button aria-pressed="'+(side===k)+'" data-spot-side="'+k+'">'+message[k]+'</button>').join('')+
          '</section><label for="spotAmount">'+(buying?message.amount+' · AZN':message.quantity+' · '+asset)+'</label>'+
          '<input id="spotAmount" type="text" inputmode="decimal" autocomplete="off" maxlength="18" placeholder="'+(buying?'0.00':'0.00000000')+'">'+
          '<button class="st-go" id="spotReview" '+(data.enabled?'':'disabled')+'>'+message.review+'</button>'
        if (!data.enabled) html += '<span class="st-note">'+offline+'</span>'
      }
      if (active || uncertain) html += '<button id="spotRefresh">'+message.check+'</button>'
    }
    panel.innerHTML = html+'<span id="spotStatus" role="status"></span>'
    byId('Status').textContent = notice || (active || uncertain ? message.pending : '')
    if (byId('Amount')) byId('Amount').value = value
    if (data?.orders.length && !offer) {
      const list = document.createElement('details')
      list.innerHTML = '<summary>'+t('Son sifarişlər','Son emirler','Recent orders')+'</summary>'
      for (const o of data.orders) {
        const row = document.createElement('small')
        row.textContent = [new Date(o.submitted).toLocaleString(OX.format),message[o.side]+' '+units(o.units)+' '+o.asset,azn(o.cents),message[o.status],o.id].join(' · ')
        list.append(row)
      }
      panel.append(list)
    }
    if (busy) for (const el of panel.querySelectorAll('button,input')) el.disabled = true
    if (offer && !busy) {
      const tick = () => {
        const left = Math.ceil((offer.expiresMs-Date.now())/1000)
        if (left<=0) {offer=null;notice=message.spotExpired;draw();return}
        byId('Confirm').querySelector('span').textContent = '('+left+'s)'
      }
      timer=setInterval(tick,300)
      tick()
    }
  }
  async function load(check=false) {
    if (!key || checkInFlight || busy) return
    const run = generation
    clearTimeout(poll)
    checkInFlight = true
    const id = uncertain || pending()?.id
    try {
      if (check && id) {
        const o = await api('spotCheck',{id})
        if (run!==generation) return
        notice = message[o.status]
        uncertain = null
      }
      const state = await api('spotState')
      if (run!==generation) return
      if (state.memberNo !== String(oxMember.memberNo)) return location.reload()
      data = state
      if (check && id) refreshWallet()
    } catch (e) {
      if (run!==generation) return
      if (id && e.code==='conflict') {
        uncertain = null
        notice = message.spotExpired
      } else notice = id ? message.pending : message[e.code] || offline
    } finally {
      if (run===generation) {
        checkInFlight=false
        draw()
        if (pending() || uncertain) poll=setTimeout(()=>load(!document.hidden),8000)
      }
    }
  }
  async function submit(confirm) {
    if (!asset || busy || !data?.enabled || checkInFlight || pending() || uncertain) return
    const run = generation
    const amount = minor(value,side==='buy'?2:8)
    if (amount<1 || (side==='buy' && amount>100000000)) { notice=message.invalid;draw();return }
    if (confirm && (!offer || Date.now()>=offer.expiresMs)) { offer=null;notice=message.spotExpired;draw();return }
    busy=true
    notice='…'
    const id = offer?.id
    draw()
    try {
      const result = await (confirm ? api('spotOrder',{id}) : api('spotQuote',{asset,side,amount,memberNo:String(oxMember.memberNo)}))
      if (run!==generation) return
      if (confirm) {
        notice=message[result.status]
        value=''
        if (result.status==='pending') uncertain=id
      } else {
        offer=result
        notice=''
      }
    } catch (e) {
      if (run!==generation) return
      if (confirm && !['insufficient','spotExpired','spotPending','spotOffline','login','missing','invalid'].includes(e.code)) {
        uncertain=id
        notice=message.pending
      } else notice=message[e.code] || message.unavailable
    } finally {
      if (run===generation) {
        busy=false
        if (confirm) {offer=null;refreshWallet();load()}
        draw()
      } else if (confirm) {refreshWallet();load()}
    }
  }
  panel.addEventListener('input', e=>{ if (e.target===byId('Amount')) value=e.target.value })
  panel.addEventListener('click',e=>{
    const b=e.target.closest('button')
    if (!b || b.disabled || busy) return
    const d=b.dataset
    if (d.spotAsset) return switchAsset(d.spotAsset+'-USD')
    if (b===byId('Review')) return submit(false)
    if (b===byId('Confirm')) return submit(true)
    if (b===byId('Refresh')) {notice='';return load(true)}
    if (d.spotSide && d.spotSide!==side) {side=d.spotSide;value=''}
    offer=null
    notice=''
    draw()
  })
  function sync() {
    const show = walletMode==='real' && accountCode==='AZN' && oxMember
    const next = show ? oxMember.id+'|'+pref.symbol : ''
    const symbol = pref.symbol.split('-')[0]
    asset = assets.includes(symbol) && pref.symbol===symbol+'-USD' && feed.live(pref.symbol) ? symbol : null
    panel.hidden = !show
    if (show && asset) info.textContent = asset+'/USD · '+t('Hesablaşma AZN ilədir', 'Ödeme AZN ile', 'Settled in AZN')
    if (next===key) return
    clearTimeout(poll);clearInterval(timer)
    generation++
    key=next
    data=offer=uncertain=null
    busy=checkInFlight=false
    side='buy'
    value=notice=''
    panel.replaceChildren()
    if (key) {draw();load()}
  }
  // Restore status when a suspended tab returns, without changing a quote in review.
  document.addEventListener('visibilitychange',()=>{
    if (!document.hidden && key && !offer && !busy) load(true)
  })
  window.OxSpot = {sync}
  sync()
})()
