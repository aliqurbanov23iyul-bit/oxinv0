'use strict'
// A duration is relative to each new entry. An end time is a fixed instant.
function clockText(epoch) {
  const d = new Date(epoch * 1000)
  return [d.getHours(), d.getMinutes(), d.getSeconds()].map(n => OX.pad(n)).join(':')
}
function nextDuration(step) {
  const base = pref.deadline ? pref.deadline - now() : pref.seconds
  return step > 0 ? durations.find(x => x > base) : durations.findLast(x => x < base)
}
function updateEstimate() {
  const val = amount.valueAsNumber
  $('#returnEstimate').textContent = Number.isInteger(val) && val > 0 && val <= 10000
    ? '+' + OX.num(val * demoRate(pref.symbol) / 100, 2) : '—'
}
function renderDuration() {
  $('#timeLabel').textContent = pref.deadline ? T('expiresAt') : U('duration')
  $('#duration').textContent = pref.deadline ? clockText(pref.deadline)
    : pref.seconds % 60 && pref.seconds > 60 ? timerText(pref.seconds) : frameLabel(pref.seconds)
  $('#duration').classList.toggle('absolute', !!pref.deadline)
  queueChart()
  updateEstimate()
  tickDuration()
}
function tickDuration() {
  const t = now()
  const late = !!pref.deadline && pref.deadline - t < 5
  $('#duration').classList.toggle('neg', late)
  if (late) $('#duration').textContent = T('timeOver')
  if (pref.deadline && !late) $('#duration').textContent=clockText(pref.deadline)
  if(pref.deadline){
    for(const button of all('[data-time]'))button.disabled=!nextDuration(+button.dataset.time)
  }
  for (const el of all('[data-direction]')) el.setAttribute('aria-disabled', String(late))
  if (panel === 'duration' && dialog.open) showTimePreview()
}
function timeTile(key,n,active) {
  return '<button type="button" data-choice="'+key+'" data-value="'+n+'" aria-pressed="'+active+'">'+frameLabel(n)+'</button>'
}
function framePage() {
  return '<div class="frameGrid">'+ timeframes.map(n=>timeTile('frame',n,n===pref.frame)).join('')+'</div>'+info(T('frameHelp'))
}
function durationPage() {
  return '<div class="timeModes">'+[U('duration'),T('expiresAt')].map((name,i)=>
    '<button data-clock-mode="'+i+'">'+icon(i?'clock':'history')+name+'</button>').join('')+'</div>'+
    '<form id="timerForm" novalidate><div class="timeDials">'+
    ['hoursUnit','minuteUnit','secondUnit'].map((key,i)=>
      '<label><span>'+T(key)+'</span>'+
      button('plus','+ '+T(key),'type="button" data-dial="'+i+'" data-dir="1"')+
      '<input aria-label="'+T(key)+'" type="text" inputmode="numeric" maxlength="2" autocomplete="off">'+
      button('minus','− '+T(key),'type="button" data-dial="'+i+'" data-dir="-1"')+'</label>'
    ).join('')+'</div><div id="timePreview"></div><button class="primary">'+T('timeApply')+'</button></form>'+
    '<div id="relativeTimes"><h3 class="sectionTitle">'+T('quickTimes')+'</h3><div class="frameGrid">'+
    durations.map(n=>timeTile('seconds',n,!pref.deadline && n===pref.seconds)).join('')+'</div></div>'+
    '<p class="timeBounds">'+T('timeBounds')+'</p>'
}
function setDials(values) {
  all('.timeDials input').forEach((field,i)=>field.value=OX.pad(values[i]))
}
function selectClockMode(absolute) {
  const t=now(), end=pref.deadline && pref.deadline>=t+5 ? pref.deadline : t+Math.max(60,pref.seconds)
  $('#timerForm').dataset.mode=absolute?'clock':'relative'
  $('#relativeTimes').hidden=absolute
  for (const btn of all('[data-clock-mode]')) btn.setAttribute('aria-pressed',!!+btn.dataset.clockMode===absolute)
  setDials(absolute ? clockText(end).split(':').map(Number) :
    [Math.floor(pref.seconds/3600), Math.floor(pref.seconds/60)%60, pref.seconds%60])
  showTimePreview()
}
function readDials(t) {
  const absolute=$('#timerForm').dataset.mode==='clock'
  const fields=all('.timeDials input')
  const [h,m,s]=fields.map(f=>Number(f.value))
  if (fields.some(f=>!/^\d{1,2}$/.test(f.value)) || m>59 || s>59 || h>(absolute?23:1))
    return {error:'invalidTime'}
  let delta=h*3600+m*60+s
  if(absolute){
    // Pick the next occurrence in the allowed hour, including local midnight.
    const date=new Date(t*1000)
    delta=(delta-date.getHours()*3600-date.getMinutes()*60-date.getSeconds()+86400)%86400
    if(clockText(t+delta)!==[h,m,s].map(v=>OX.pad(v)).join(':'))return {error:'invalidTime'}
  }
  if(delta<5 || delta>3600) return {error:'timeBounds'}
  return {absolute,delta,end:t+delta}
}
function showTimePreview() {
  if(!$('#timerForm'))return
  const result=readDials(now()), view=$('#timePreview')
  view.classList.toggle('neg',!!result.error)
  view.textContent=result.error ? T(result.error) :
    T('localClock')+' · '+clockText(result.end)+'  /  '+timerText(result.delta)
  $('#timerForm .primary').disabled=!!result.error
}
function setupDuration() {
  selectClockMode(!!pref.deadline)
  const form=$('#timerForm')
  form.oninput=showTimePreview
  for(const field of all('.timeDials input')){
    field.onfocus=()=>field.select()
    field.onblur=()=>{if(/^\d$/.test(field.value))field.value=OX.pad(+field.value)}
    field.onkeydown=e=>{
      if(['ArrowUp','ArrowDown'].includes(e.key)){
        e.preventDefault()
        field.parentNode.querySelector(e.key==='ArrowUp'?'[data-dir="1"]':'[data-dir="-1"]').click()
        field.focus()
      }
    }
  }
  form.onsubmit=e=>{
    e.preventDefault()
    e.stopPropagation()
    const r=readDials(now())
    if(r.error)return showTimePreview()
    pref.deadline=r.absolute?r.end:0
    if(!r.absolute)pref.seconds=r.delta
    scenario()
    previous()
  }
}
function stepDial(index,dir) {
  const field=all('.timeDials input')[index]
  const limit=index===0?($('#timerForm').dataset.mode==='clock'?24:2):60
  field.value=OX.pad(((Number(field.value)||0)+limit+dir)%limit)
  showTimePreview()
}

function doneCount(){
  return learningState().done
}
function refreshMissions(){
  const {done,level}=learningState()
  $('#missionCount').textContent=done+'/'+tasks.length
  $('.taskHead').setAttribute('aria-label',T('missions')+' '+done+'/'+tasks.length)
  $('.taskHead').classList.toggle('complete',done===tasks.length)
  $('.fundedNav').classList.toggle('ongoing',!!book.trial && trialStats(book).state==='active')
  for(const avatar of all('.avatar')) avatar.dataset.tier=level
}
function missionHero(compact=false){
  const {p,done,next,nextLabel}=learningState()
  const tag=compact?'button':'article'
  return `<${tag} class="deskHero questHero" ${compact?(next?'data-panel="tasks" data-resume="true"':'data-panel="status"'):''}>
    <img src="/assets/lab-journal-sm.webp" alt="">
    <small>${icon('tasks')}${T('missions')} · ${done}/6</small>
    <strong>${nextLabel}</strong>
    <div class="segments" aria-hidden="true">${tasks.map(k=>`<i class="${p[k]?'filled':next===k?'nextSlot':''}"></i>`).join('')}</div>
    <span>${compact?(next?T('missionOpen'):T('achievements')):T(ranks[rank(p)])}${compact?icon('right'):''}</span>
  </${tag}>`
}
function missionPage(){
  const {p,level,next}=learningState()
  return missionHero()+stages.map((title,i)=>{
    const done=tasks.slice(2*i,2*i+2).filter(k=>p[k]).length
    return `<section class="mission ${done===2?'earned':''}" ${i===level?'aria-current="step"':''}>
      <div class="stage"><b>${done===2?icon('check'):'0'+(i+1)}</b>${T(title)}<small>${done}/2</small></div>
      ${quizCard(i,p)}${taskLink(i,p)}</section>`
  }).join('')+link('award',T('levels'),'status',next?T('nextLevel')+' · '+T(ranks[level+1]):T('missionReady'))
}
function outcomeSummary(rows) {
  if(!rows.length) return null
  return {
    net: rows.reduce((total,p)=>total+cents(p.pnl),0)/100,
    best: rows.reduce((n,p)=>Math.max(n,p.pnl),-Infinity),
    positive: rows.filter(p=>p.pnl>0).length/rows.length*100,
  }
}
function practiceSnapshot(){
  const recent=book.closed[0], result=outcomeSummary(book.closed)
  if(!recent)return link('studies',T('practiceSummary'),'stats',book.open.length?T('active')+' · '+book.open.length:T('nothing'))
  return `<button class="practiceSnapshot" data-panel="stats"><span>${T('trialNet')}<b class="${tone(result.net)}">${sign(result.net)}</b></span>
    <span>${T('lastPractice')}<b>${repo.get(recent.asset).symbol} · ${sign(recent.pnl)}</b></span>${icon('right')}</button>`
}
function overviewPage(){
  return `<button class="compactPerson" data-panel="profile"><span class="avatar"></span><span style="min-width:0;overflow-wrap:anywhere">${esc(oxFull())}<small>${T(ranks[rank()])}${oxMember?" · @"+esc(oxMember.username):""}</small></span>${icon('right')}</button>`+
    missionHero(true)+practiceSnapshot()+trialHero(true)+
    block(T('practiceHub'),link('award',T('levels'),'status')+link('book',T('journal'),'trades')+link('bell',U('notifications'),'notifications'))+
    block(U('guides'),link('book',U('reading.charts'),OX.url('mumlar'))+link('layers',U('strategy.cards'),OX.url('stratejiler'))+link('grid',U('learning.catalogue'),OX.url('egitim')))+
    block(U('account'),link('wallet',U('payments'),'deposit')+link('settings',U('settings'),'settings')+link('palette',U('appearance.and.sounds'),'appearance'))
}

// Assessment metadata lives in the demo ledger and has no influence on market prices or settlement.
function trialStats(ledger) {
  const trial=ledger.trial
  const base=trial?.base ?? engine.available(ledger)
  const goal=Math.ceil(cents(base)*5/100)/100, limit=Math.ceil(cents(base)*3/100)/100
  const days=new Set()
  let net=0,state=trial?'active':'trialTitle'
  if(trial){
    const records=ledger.closed.filter(p=>p.trialId===trial.id).sort((a,b)=>a.ended-b.ended)
    for(const p of records){
      days.add(Math.floor(p.started/86400))
      net=Math.round((net+p.pnl)*100)/100
      if(net<=-limit){state='trialFailed';break}
      if(days.size>=3 && net>=goal){state='trialPassed';break}
    }
  }
  return {state,base,goal,limit,net,days:days.size}
}
function recordTrialEntry(p) {
  if(book.trial && trialStats(book).state==='active')p.trialId=book.trial.id
}
function trialHero(compact=false) {
  const tag=compact?'button':'article', s=trialStats(book)
  return '<'+tag+' class="deskHero trialHero" '+(compact?'data-panel="funded"':'')+'>'+
    '<img src="/assets/mentor-sm.webp" alt=""><small>'+icon('funded')+'Funded · '+T('simulation')+'</small>'+
    '<strong>'+T(s.state)+'</strong><span>'+(compact?book.trial?T('trialDay')+' · '+s.days+'/3':T('trialGoal')+' +5%':T('trialNote'))+'</span></'+tag+'>'
}
function fundedPage() {
  const s=trialStats(book), waiting=book.open.length>0||s.base<=0
  const meter=(key,v,max,unit,negative=false)=>'<div class="trialLine"><div>'+T(key)+'<b>'+OX.num(v,unit?2:0)+' / '+OX.num(max,unit?2:0)+'</b></div>'+
    '<progress class="'+(negative?'loss':'')+'" value="'+clamp(v,0,max)+'" max="'+Math.max(.01,max)+'"></progress></div>'
  return trialHero()+'<div class="trialData"><div class="trialTop"><span>'+T('trialBase')+'<b>'+OX.num(s.base,2)+'</b></span><span>'+T('trialNet')+'<b class="'+tone(s.net)+'">'+sign(s.net)+'</b></span></div>'+
    meter('trialGoal',Math.max(s.net,0),s.goal,true)+meter('trialCap',Math.max(-s.net,0),s.limit,true,true)+meter('trialDay',s.days,3,false)+'</div>'+
    '<div class="trialRules"><b>'+T('trialRules')+'</b><p>'+T('trialExplain')+'</p></div>'+
    (!book.trial?'<button class="primary" data-desk="trial" '+(waiting?'disabled':'')+'>'+T('newTrial')+'</button>'+(waiting?info(T('trialWait')):''):
      (s.state==='active'?'<button class="primary" data-desk="chart">'+T('goChart')+'</button>':link('history',T('history'),'trades'))+
      '<button class="reset" data-panel="endTrial">'+T(s.state==='active'?'trialStop':'trialRestart')+'</button>')+
    block(U('common.questions'),faq(T('trialEnd'),T('trialNext'))+faq(T('where'),oxNotice()))
}
function trialConfirmation(){
  return info(T('trialClear'))+'<button class="primary" data-desk="clearTrial">'+T('trialStop')+'</button><button class="reset" data-desk="cancelTrial">'+T('cancel')+'</button>'
}
function deskAction(d,b){
  if(d.clockMode!==undefined)selectClockMode(!!+d.clockMode)
  if(d.dial!==undefined)stepDial(+d.dial,+d.dir)
  if(d.desk==='full'){dialog.close();$('#full').click()}
  if(d.desk==='chart'){dialog.close();followPrice();plot.focus()}
  if(d.desk==='cancelTrial')previous()
  if(d.desk==='trial'||d.desk==='clearTrial'){
    const expected=book.trial?.id
    b.disabled=true
    transact(()=>{
      const base=engine.available(book)
      if(d.desk==='trial'){
        if(book.trial||base<=0||book.open.length){redrawPanel();return false}
        book.trial={base,id:crypto.randomUUID(),started:now()}
      }else if(book.trial?.id===expected)delete book.trial
      else {previous();return false}
      refreshMissions()
      if(dialog.open && panel==='endTrial')previous()
      else if(dialog.open && panel==='funded')redrawPanel()
      return true
    })
  }
}

