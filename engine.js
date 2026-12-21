// A quote is a boundary sample at Unix second t. A candle includes both endpoints.
                                                                                   
                   
            
                
              
                  
              
                   
                    
              
                  
              
                        
                 
 
                         
                 
                  
               
            
               
            
                
                 
               
                 
                 
              
              
 
                          
               
              
             
                
              
              
 
                                                                                                         
                              
                                      
                                                             
 
                                
                    
                             
                               
 
                                     
                
                          
 
                            
                                 
       
                 
                  
               
                   
                    
              
                 
                 
               
             
                                                               
 
                              
               
                        
                    
                
                
               
                     
 
                                
                                                                         
 
const timeframes = [5, 10, 15, 30, 60, 300, 900, 1800, 3600, 14400, 86400]
const durations = [5, 10, 15, 20, 30, 45, 60, 120, 180, 300, 600, 900, 1200, 1800, 2700, 3600]
function clamp(x        , min        , max        ) {
  return Math.min(max, Math.max(min, x))
}
function bucket(t        , frame        ) {
  return Math.floor(t / frame) * frame
}
function randomUnit(x        ) {
  x = Math.imul(x ^ (x >>> 16), 0x7feb352d)
  x = Math.imul(x ^ (x >>> 15), 0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296
}
function catalog()               {
  const list               = []
  function add(
    category        ,
    symbol        ,
    name        ,
    base        ,
    precision        ,
    volatility        ,
    icon        ,
    id = symbol.replace('/', '-'),
  ) {
    const seed = [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) | 0, 831)
    list.push({
      id,
      symbol,
      name,
      category,
      base,
      precision,
      volatility,
      seed,
      keywords: [symbol, id, symbol.replace('/', ''), name, category].join(' '),
      icon,
      source: ['BTC-USD','ETH-USD','SOL-USD'].includes(id)?'Kraken':'synthetic-v2',
      session: '24/7',
    })
  }
  const fx                                   = {
    EUR: [1.087, 'eu'],
    USD: [1, 'us'],
    GBP: [1.27, 'gb'],
    JPY: [0.0067, 'jp'],
    AUD: [0.65, 'au'],
    NZD: [0.61, 'nz'],
    CAD: [0.737, 'ca'],
    CHF: [1.12, 'ch'],
    TRY: [0.025, 'tr'],
    AZN: [0.588, 'az'],
    BRL: [0.18, 'br'],
    INR: [0.012, 'in'],
    SEK: [0.098, 'se'],
    MXN: [0.05, 'mx'],
    NOK: [0.093, 'no'],
    SGD: [0.74, 'sg'],
    ZAR: [0.055, 'za'],
  }
  for (const pair of 'EURUSD GBPUSD USDJPY AUDUSD USDCAD USDCHF NZDUSD EURJPY EURGBP GBPJPY AUDJPY CADJPY CHFJPY EURCAD EURCHF EURAUD AUDCAD GBPCHF GBPAUD GBPCAD NZDJPY AUDNZD USDBRL USDINR USDTRY EURTRY USDAZN EURAZN USDSEK USDMXN USDNOK USDSGD USDZAR'.split(
    ' ',
  )) {
    const a = pair.slice(0, 3),
      b = pair.slice(3),
      base = fx[a][0] / fx[b][0]
    add(
      'fx',
      a + '/' + b,
      a + ' · ' + b,
      base,
      base > 100 ? 3 : base > 10 ? 4 : 5,
      0.00033 + (list.length % 6) * 0.00006,
      fx[a][1] + ' ' + fx[b][1],
    )
  }
  function group(cat        , spec        , vol        ) {
    for (const row of spec.split(',')) {
      const [sym, name, v] = row.split(':')
      const value = Number(v)
      add(
        cat,
        sym + (cat === 'crypto' ? '/USD' : ''),
        name,
        value,
        Math.max(2, 4 - Math.floor(Math.log10(value))),
        vol * (0.85 + (list.length % 5) / 10),
        sym,
      )
    }
  }
  group(
    'crypto',
    'BTC:Bitcoin:67418,ETH:Ethereum:3421,SOL:Solana:146,XRP:XRP:1.34,BNB:BNB:620,ADA:Cardano:0.54,DOGE:Dogecoin:0.13,AVAX:Avalanche:33,DOT:Polkadot:7.1,LINK:Chainlink:15.2,LTC:Litecoin:82,ATOM:Cosmos:8.4,UNI:Uniswap:9.5,NEAR:NEAR:5.2,XLM:Stellar:0.21,BCH:Bitcoin Cash:372,APT:Aptos:8.5,ARB:Arbitrum:0.92,OP:Optimism:2.2,FIL:Filecoin:4.7,ALGO:Algorand:0.23,SUI:Sui:2.5,ICP:Internet Computer:10,TRX:TRON:0.25',
    0.0018,
  )
  group(
    'equity',
    'AAPL:Apple:203,MSFT:Microsoft:420,NVDA:NVIDIA:137,TSLA:Tesla:245,META:Meta:505,AMZN:Amazon:183,GOOGL:Alphabet:176,AMD:AMD:165,NFLX:Netflix:715,DIS:Disney:94,INTC:Intel:31,IBM:IBM:174,ORCL:Oracle:140,ADBE:Adobe:501,UBER:Uber:71,CRM:Salesforce:245,JPM:JPMorgan:211,V:Visa:277,KO:Coca-Cola:65,NKE:Nike:85,COST:Costco:826,TGT:Target:155,WMT:Walmart:71,BA:Boeing:181',
    0.001,
  )
  group(
    'index',
    'US500:US 500:5250,US100:US 100:18750,US30:US 30:39500,UK100:UK 100:8220,DE40:DE 40:18100,FR40:FR 40:7730,JP225:JP 225:38850,EU50:EU 50:4910,HK50:HK 50:18020,AU200:AU 200:7720,ES35:ES 35:11150,IT40:IT 40:34090',
    0.00072,
  )
  group(
    'metal',
    'XAU/USD:XAU:2385,XAG/USD:XAG:29.4,XPT/USD:XPT:990,XPD/USD:XPD:952,WTI:WTI:77.5,BRENT:Brent:82.1,NG:NG:2.35,HG:HG:4.25,ZC:ZC:432,ZW:ZW:580,KC:KC:220,SB:SB:19',
    0.0012,
  )
  // Separate simulated feed, drawings and history from the ordinary V listing.
  add('otc', 'Visa OTC', 'Visa', 277, 2, 0.001, 'V', 'V-OTC')
  for (const [
    i,
    name,
  ] of 'Orbit Nova Vega Atlas Zenith Pulse Aero Lunar Helix Prism Flux Solar Cobalt Opal Aurora Delta'
    .split(' ')
    .entries()) {
    add(
      'otc',
      'OX-' + String(i + 1).padStart(2, '0'),
      name + ' OTC',
      100 + i * 57,
      3,
      0.001 + i * 0.00012,
      'OX',
    )
  }
  return list
}
class Instruments                                 {
  list = catalog()
  index = new Map(this.list.map((a) => [a.id, a]))
  favorite                         
  constructor(favorite                          = () => false) {
    this.favorite = favorite
  }
  get(id        ) {
    const a = this.index.get(id)
    if (!a) throw RangeError('instrument')
    return a
  }
}
// Multi-scale value noise at minute boundaries. Different lattice spacings avoid a shared cycle.
class SyntheticFeed                               {
  repo                      
  cache = new Map             ()
  constructor(repo                      ) {
    this.repo = repo
  }
          boundary(a            , m        ) {
    function layer(period        , salt        ) {
      const x = m / period,
        k = Math.floor(x),
        w = x - k,
        s = a.seed + salt
      return randomUnit(s + k) * (1 - w) + randomUnit(s + k + 1) * w - 0.5
    }
    const noise =
      1.3 * layer(1, 0) +
      2.4 * layer(4, 91372) +
      4.5 * layer(13, 16251) +
      8 * layer(43, 71103) +
      14 * layer(191, 47108) +
      23 * layer(1123, 77771) +
      32 * layer(18391, 1265)
    return Math.round(a.base * (1 + a.volatility * noise) * 10 ** a.precision)
  }
          minute(a            , m        , open = this.boundary(a, m)) {
    const close = this.boundary(a, m + 1),
      s = a.seed + m
    const size = a.base * a.volatility * 10 ** a.precision
    const high = Math.max(open, close) + Math.round(size * (0.04 + 0.65 * randomUnit(s + 90123) ** 2))
    const low = Math.min(open, close) - Math.round(size * (0.04 + 0.65 * randomUnit(s + 32012) ** 2))
    return { open, close, high, low }
  }
  // Both extremes are visited at integer seconds. Interpolation stays inside each leg.
  price(id        , t        ) {
    const a = this.repo.get(id),
      m = Math.floor(t / 60),
      x = Math.floor(t) - m * 60,
      s = a.seed + m
    const { open, close, high, low } = this.minute(a, m)
    const u = 6 + Math.floor(18 * randomUnit(s + 731)),
      v = 35 + Math.floor(19 * randomUnit(s + 732))
    const rising = close >= open !== randomUnit(s + 733) < 0.22
    const first = rising ? low : high,
      last = rising ? high : low
    const [from, to, f] =
      x <= u
        ? [open, first, x / u]
        : x <= v
          ? [first, last, (x - u) / (v - u)]
          : [last, close, (x - v) / (60 - v)]
    const w = f + Math.min(f, 1 - f) * 0.46 * (randomUnit(a.seed + Math.floor(t) + 999) - 0.5)
    return Math.round(from + (to - from) * w) / 10 ** a.precision
  }
  bar(id        , t        , frame        , now        )      {
    const start = bucket(t, frame),
      end = Math.min(start + frame, Math.floor(now))
    if (!timeframes.includes(frame) || start > end) throw RangeError('time')
    const key = id + ':' + frame + ':' + start,
      cached = this.cache.get(key)
    if (cached && end === start + frame) return cached
    const a = this.repo.get(id),
      scale = 10 ** a.precision
    const open = this.price(id, start)
    let close = open,
      high = open,
      low = open,
      i = start
    for (; i + 60 <= end; i += 60) {
      const b = this.minute(a, i / 60, Math.round(close * scale))
      close = b.close / scale
      high = Math.max(high, b.high / scale)
      low = Math.min(low, b.low / scale)
    }
    for (i++; i <= end; i++) {
      close = this.price(id, i)
      high = Math.max(high, close)
      low = Math.min(low, close)
    }
    const bar = { time: start, open, close, high, low }
    if (end === start + frame) {
      if (this.cache.size >= 12000) this.cache.delete(this.cache.keys().next().value )
      this.cache.set(key, bar)
    }
    return bar
  }
}
const cents = (x        ) => Math.round(x * 100)
function gain(p          , value        ) {
  const raw = (((p.side === 'up' ? 1 : -1) * (value - p.entry)) / p.entry) * 100 * p.amount
  return (Math.sign(raw) * Math.min(cents(p.amount), cents(Math.abs(raw)))) / 100 || 0
}
function levelPrice(p          , units        ) {
  return p.entry * (1 + ((p.side === 'up' ? 1 : -1) * units) / p.amount / 100)
}

const demoRates = new Map               ()
for (const category of new Set(catalog().map(a=>a.category))) {
 const group=catalog().filter(a=>a.category===category)
 group.forEach((a,i)=>demoRates.set(a.id,95-Math.floor(i*16/group.length)))
}
function demoRate(id       ){return demoRates.get(id) ?? 80}
function expiryResult(p         ,exit       ){
 if(p.rate===undefined)return gain(p,exit)
 if(exit===p.entry)return 0
 return (exit>p.entry)===(p.side==='up') ? Math.round(p.amount*p.rate)/100 : -p.amount
}
class PracticeEngine                             {
          checked = new Map                ()
  feed                    
  constructor(feed                    ) {
    this.feed = feed
  }
  available(book        ) {
    return (
      (1000000 +
        book.closed.reduce((n, p) => n + cents(p.pnl), 0) -
        book.open.reduce((n, p) => n + cents(p.amount), 0)) /
      100
    )
  }
  open(
    book        ,
    asset        ,
    side      ,
    amount        ,
    seconds        ,
    t        ,
    stop        ,
    take        ,
    id        ,
  ) {
    if (!Number.isInteger(amount) || amount < 1 || amount > 10000) throw RangeError('invalid')
    if (!Number.isInteger(seconds) || seconds < 5 || seconds > 3600 || !['up', 'down'].includes(side) || !Number.isSafeInteger(t))
      throw RangeError('invalid')
    if (amount > this.available(book)) throw RangeError('insufficient')
    if ([stop, take].some((n) => !Number.isFinite(n) || n < 0 || n > amount || (n > 0 && cents(n) < 1)))
      throw RangeError('badRisk')
    if ([...book.open, ...book.closed].some((p) => p.id === id)) throw Error('duplicate')
    const p = {
      id,
      asset,
      side,
      amount,
      seconds,
      rate: demoRate(asset),
      entry: this.feed.price(asset, t),
      started: t,
      expires: t + seconds,
      stop,
      take,
    }
    if(this.feed.live?.(asset)){
      const ms=Date.now()
      if(!this.feed.ready(asset,ms))throw Error('staleQuote')
      p.source='Kraken'
      p.session=this.feed.session
      p.entryMs=ms
      p.deadlineMs=ms+seconds*1000
      p.entry=this.feed.last(asset,ms)[1]
    }
    book.open.unshift(p)
    return p
  }
  settle(book        , now        , closeId         ) {
    const done           = []
    for (const key of this.checked.keys()) if (!book.open.some((p) => p.id === key)) this.checked.delete(key)
    for (const p of book.open) {
      if(p.source==='Kraken'){
        const ms=Date.now()
        const result=this.feed.result(p,ms,p.id===closeId,this.checked.get(p.id)??p.entryMs)
        if(!result){this.checked.set(p.id,ms);continue}
        this.checked.delete(p.id)
        done.push({...p,...result,note:'',tags:''})
        continue
      }
      const original=this.feed.live?.(p.asset)?(this.legacy??=new SyntheticFeed(this.feed.repo)):this.feed
      let ended = Math.min(p.expires, now)
      if (ended < p.started) continue
      let reason = ended === p.expires ? 'expired' : closeId === p.id ? 'manual' : ''
      if (p.stop || p.take) {
        for (let t = (this.checked.get(p.id) ?? p.started) + 1; t <= ended; t++) {
          const pnl = gain(p, original.price(p.asset, t))
          if ((p.stop && pnl <= -p.stop) || (p.take && pnl >= p.take)) {
            reason = pnl < 0 ? 'stop' : 'take'
            ended = t
            break
          }
        }
      }
      if (!reason) {
        if (p.stop || p.take) this.checked.set(p.id, ended)
        continue
      }
      this.checked.delete(p.id)
      const exit = original.price(p.asset, ended)
      done.push({ ...p, exit, ended, reason, pnl: reason==='expired' ? expiryResult(p,exit) : gain(p,exit), note: '', tags: '' })
    }
    if (done.length) {
      book.open = book.open.filter((p) => !done.some((d) => d.id === p.id))
      book.closed = [...done, ...book.closed].sort((a, b) => b.ended - a.ended)
    }
    return done
  }
}

                                                                  
const defaults                        = {
  EMA: { params: [20], color: '#e9ae60', enabled: false },
  SMA: { params: [50], color: '#72b8ff', enabled: false },
  RSI: { params: [14], color: '#b397ff', enabled: false },
  MACD: { params: [12, 26, 9], color: '#62bcfd', enabled: false },
  BB: { params: [20, 2], color: '#65b0ff', enabled: false },
  STOCH: { params: [14, 3], color: '#54e5cb', enabled: false },
  ATR: { params: [14], color: '#ffc17b', enabled: false },
}
function validStudy(key        , p          ) {
  return (
    defaults[key]?.params.length === p.length &&
    p.every((n, i) => Number.isInteger(n) && n >= 1 && n <= (key === 'BB' && i === 1 ? 10 : 150)) &&
    (key !== 'MACD' || p[0] < p[1])
  )
}
function average(values          , n        , alpha = 0) {
  let acc = 0,
    run = 0,
    prev = NaN
  return values.map((v, i) => {
    if (!Number.isFinite(v)) {
      run = acc = 0
      prev = NaN
      return NaN
    }
    run++
    acc += v
    if (run > n) acc -= values[i - n]
    if (run < n) return NaN
    prev = run === n || !alpha ? acc / n : prev + (v - prev) * alpha
    return prev
  })
}
function indicator(bars       , key        , p          )             {
  if (!validStudy(key, p)) throw RangeError('parameters')
  const [n, m, s] = p,
    c = bars.map((b) => b.close),
    ema = (a          , k        ) => average(a, k, 2 / (k + 1))
  if (key === 'EMA') return [ema(c, n)]
  if (key === 'SMA') return [average(c, n)]
  if (key === 'RSI') {
    const delta = c.map((v, i) => v - c[i - 1])
    const up = average(
        delta.map((x) => Math.max(x, 0)),
        n,
        1 / n,
      ),
      down = average(
        delta.map((x) => Math.max(-x, 0)),
        n,
        1 / n,
      )
    return [up.map((u, i) => (!down[i] && u === 0 ? 50 : (100 * u) / (u + down[i])))]
  }
  if (key === 'ATR')
    return [
      average(
        bars.map(({ high, low }, i) => (i ? Math.max(high, c[i - 1]) - Math.min(low, c[i - 1]) : high - low)),
        n,
        1 / n,
      ),
    ]
  if (key === 'MACD') {
    const slow = ema(c, m),
      line = ema(c, n).map((v, i) => v - slow[i]),
      signal = ema(line, s)
    return [line, signal, line.map((v, i) => v - signal[i])]
  }
  if (key === 'BB') {
    const mid = average(c, n),
      dist = mid.map(
        (x, i) => m * Math.sqrt(c.slice(i + 1 - n, i + 1).reduce((v, y) => v + (y - x) ** 2, 0) / n),
      )
    return [mid, mid.map((v, i) => v + dist[i]), mid.map((v, i) => v - dist[i])]
  }
  const k = c.map((v, i) => {
    if (i < n - 1) return NaN
    const range = bars.slice(i + 1 - n, i + 1),
      hi = Math.max(...range.map((b) => b.high)),
      lo = Math.min(...range.map((b) => b.low))
    return hi === lo ? 50 : (100 * (v - lo)) / (hi - lo)
  })
  return [k, average(k, m)]
}