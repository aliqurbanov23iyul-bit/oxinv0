'use strict'
const ranks = ['rank0', 'rank1', 'rank2', 'rank3']
const tasks = ['quiz1', 'study', 'quiz2', 'practice', 'quiz3', 'note']
const progress = () => read('progress', {})
function rank(p = progress()) {
  let level = 0
  while (level < 3 && p[tasks[level * 2]] && p[tasks[level * 2 + 1]]) level++
  return level
}
function milestones(k) {
  const p = progress()
  if (!p[k]) {
    const old = rank(p)
    p[k] = now()
    save('progress', p)
    refreshMissions()
    if (rank(p) > old && panel === 'status') notify(T(ranks[rank(p)]))
  }
}
// The order of the tasks matters. Later milestones may be earned early.
const stages = ['questA', 'questB', 'questC']
const optionsByStage = [['body','wick'], ['hold','double'], ['depends','independent']]
const solutions = ['wick','hold','independent']
function learningState(p = progress()) {
  const level = rank(p)
  const pair = tasks.slice(level*2, level*2+2)
  const next = tasks.find(key => !p[key])
  const earned = keys => keys.filter(key => p[key]).length
  return { p, level, next, done: earned(tasks), step: level === 3 ? 2 : earned(pair),
    nextLabel: next ? T(next.startsWith('quiz') ? stages[level] : next+'Done') : T('missionReady') }
}
function emblem(n) {
  const shape = [
    [[32,3],[59,19],[59,47],[32,62],[5,47],[5,19]],
    [[32,2],[61,29],[32,62],[3,29]],
    [[15,5],[49,5],[62,31],[49,58],[15,58],[2,31]],
    [[32,1],[45,13],[61,18],[56,46],[32,62],[8,46],[3,18],[19,13]]
  ][n]
  const points = shape.join(' ')
  const facets = shape.map(([x,y],i) =>
    `<path fill="${i%3===0?'#fff':'#051613'}" opacity="${[.4,.14,.53,.27,.12,.38,.2,.4][i]}" d="M32 32L${x} ${y} ${shape[(i+1)%shape.length]}Z"/>`).join('')
  return `<svg class="gem tier${n}" viewBox="0 0 64 64" aria-hidden="true" fill="var(--metal)">
    <polygon points="${points}"/>${facets}
    <polygon points="${points}" transform="translate(32 32) scale(.74) translate(-32 -32)" fill="#071b19" fill-opacity=".84" stroke="currentColor" stroke-width="1.5"/>
    ${Array.from({length:n+1},(_,i)=>`<path d="M23 ${36+n*3-i*6}l9-6 9 6" fill="none" stroke="var(--metal)" stroke-linejoin="round" stroke-linecap="round" stroke-width="3"/>`).join('')}
  </svg>`
}
function statusCard(n = rank(), detail = false) {
  const {p,level,step} = learningState()
  if (detail) {
    const count=tasks.slice(0,2*n).filter(k=>p[k]).length
    return `<article class="level tier${n} ${level===n?'current':''}" ${level===n?'aria-current="step"':''}>
      ${emblem(n)}<div><small>0${n+1} · ${level===n?T('currentLevel'):n<level?T('unlocked'):T('levels')}</small>
      <strong>${T(ranks[n])}</strong></div><b>${n?count+' / '+2*n:icon('check')}</b></article>`
  }
  return `<button class="level levelOverview tier${n}" data-panel="status">
    <span class="levelName">${emblem(n)}<strong>${T(ranks[n])}</strong>${icon('right')}</span>
    <progress value="${step}" max="2" aria-label="${T('nextLevel')}"></progress>
    <span class="levelCaption">${n===3?T('missionReady'):T('nextLevel')+' · '+T(ranks[n+1])}<b>${n===3?icon('check'):step+' / 2'}</b></span>
  </button>`
}
function quizCard(i,p) {
  const k=tasks[2*i]
  return `<div class="summary"><b>${T(k)}</b><div class="filters">
    ${optionsByStage[i].map(a=>`<button data-quiz="${k}" data-answer="${a}" ${p[k]?'disabled':''}
      aria-pressed="${!!p[k] && solutions[i]===a}">${p[k] && solutions[i]===a?icon('check'):''}${T(a)}</button>`).join('')}
    </div><small role="status" tabindex="-1">${p[k]?T('correct'):''}</small></div>`
}
function taskLink(i,p) {
  const action = tasks[2*i+1]
  const dest = ['data-panel="studies"','data-desk="chart"','data-panel="trades"'][i]
  return `<button class="row taskLink ${p[action]?'earned':''}" ${dest}>${icon(p[action]?'check':['studies','candle','book'][i])}
    <span>${T(action+'Done')}${p[action]?'<small>'+T('taskComplete')+'</small>':i===2&&!book.closed.length?'<small>'+T('taskNote')+'</small>':''}</span>${icon('right')}</button>`
}
function levelPage() {
  const {p,level} = learningState()
  return `<div class="rankTrail">${ranks.map((r,i)=>`<span class="tier${i} ${i<=level?'reached':''}" ${i===level?'aria-current="step"':''}>${emblem(i)}${T(r)}</span>`).join('')}</div>`+
    info(T('statusInfo')) + link('tasks',T('missions'),'tasks',doneCount()+' / 6') +
    ranks.map((name,i)=>`<section class="rankBlock ${level===i?'current':''}">${statusCard(i,true)}
      ${i?quizCard(i-1,p)+taskLink(i-1,p):''}</section>`).join('') +
    block(T('achievements'),tasks.filter(k=>p[k]).map(k=>
      `<div class="row">${icon('check')}<span>${T(k.startsWith('quiz')?k:k+'Done')}<small>${stamp(p[k])}</small></span></div>`
    ).join('') || info(T('noData'))) +
    block(U('common.questions'),faq(U('will.my.level.change'),T('statusInfo'))+faq(T('where'),oxNotice()))
}
function profileCard() {
  return `<div class="who tier${rank()}">
    <button class="avatar" aria-label="${T('editPhoto')}" data-panel="avatar"></button>
    <div style="min-width:0;overflow-wrap:anywhere"><h3 dir="auto">${esc(oxFull())}</h3>
    ${oxMember?`<small style="display:block;color:var(--muted);margin-bottom:10px" dir="ltr"><b style="color:var(--accent)">@${esc(oxMember.username)}</b><br>${esc(oxMember.email)}</small>
    <button class="inline" data-action="copy" aria-label="${T('copy')}">ID · ${oxNumber()} ${icon('copy')}</button>
    ${panel==='profile'?`<button class="inline" style="margin:5px" data-panel="personal">${U('personal.details')} ${icon('right')}</button>`:''}`:`<a class="inline" href="${OX.url('index')}?account=login">${oxLabel('Daxil ol','Giriş yap','Sign in')}</a>`}
    </div></div>`
}
function profilePage() {
  const {done}=learningState()
  return profileCard()+
    (oxMember?.admin?link('settings','Admin panel','/admin'):'')+
    link('wallet',U('real.account'),'realAccount',oxLabel('Müraciət · USD','Başvuru · USD','Application · USD'))+statusCard()+
    `<button class="statTitle" data-panel="stats">${T('stats')}${icon('right')}</button>`+
    statsGrid([
      [T('openCount'),book.open.length],
      [T('closedCount'),book.closed.length],
      [T('freeBalance'),displayBalance(engine.available(book))],
      [U('last.duration'),book.closed.length?timerText(book.closed[0].ended-book.closed[0].started):'—'],
    ],['swap','history','wallet','clock'])+
    `<div class="profileShortcuts">
      <button data-panel="tasks">${icon('tasks')}${T('missions')}<small>${done}/6</small></button>
      <button data-panel="funded">${icon('funded')}Funded${icon('right')}</button></div>`+
    link('book',T('journal'),'trades')+
    block(U('account'),link('person',T('avatar'),'avatar')+link('wallet',U('payments'),'deposit')+
      link('settings',U('settings'),'settings')+link('palette',U('appearance.and.sounds'),'appearance'))+
    block(T('supportTitle'),link('bell',U('notifications'),'notifications')+link('help',U('help.centre'),'help'))+info(oxNotice())
}
const avatarSet = ['', 'initial', 'award', 'layers', 'candle']
const portraits = {
  jade: '#235a4b url(/assets/desk-portraits.webp) 2% 4% / 221% auto',
  ivory: '#594e47 url(/assets/desk-portraits.webp) 98% 4% / 221% auto',
  slate: '#344655 url(/assets/desk-portraits.webp) 2% 94% / 221% auto',
  silk: '#394e41 url(/assets/desk-portraits.webp) 98% 94% / 221% auto',
  reader: '#314641 url(/assets/reader-sm.webp) 52% 0% / 151% auto',
  mentor: '#16453c url(/assets/mentor-sm.webp) 52% 0% / 160% auto',
  learner: '#314436 url(/assets/lab-demo-sm.webp) 50% 0% / 142% auto',
  writer: '#303c40 url(/assets/lab-journal-sm.webp) 56% 0% / 145% auto',
}
// The preview is temporary. Other preferences may be saved while it is open.
let savedAvatar = pref.avatar
function restoreAvatar() {
  pref.avatar=savedAvatar
  renderAvatar()
}
function commitAvatar() {
  const before=savedAvatar
  savedAvatar=pref.avatar
  if (!(oxMember?save('avatar.'+oxMember.id,savedAvatar):persist())) {
    savedAvatar=before
    return
  }
  previous()
  renderAvatar()
  notify(T('photoSaved'))
}
function renderAvatar() {
  for (const n of all('.avatar')) {
    const key=n.closest('#details') && panel==='avatar'?pref.avatar:savedAvatar
    n.innerHTML=''
    n.dataset.tier=rank()
    n.style.removeProperty('background')
    if (/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(key))
      n.style.background='center / cover url('+key+')'
    else if(Object.hasOwn(portraits,key)) n.style.background=portraits[key]
    else if (key && avatarSet.includes(key)) {
      n.style.background=['','#315a59','#685735','#403d63','#21533f'][avatarSet.indexOf(key)]
      n.innerHTML=key==='initial'?oxInitials():icon(key)
    }
    if(key==='initial')n.style.background='linear-gradient(135deg,#275f49,#103829)'
    n.style.fontWeight='670'
    n.style.fontSize=key==='initial'?(n.closest('.who,.photoShow')?'25px':'13px'):''
    if(n.dataset.panel==='avatar') n.insertAdjacentHTML('beforeend','<span class="editBadge">'+icon('camera')+'</span>')
  }
}
function avatarPage() {
  const tile=(key,i,bg='')=>`<button data-avatar="${key}" style="${bg?'background:'+bg:''}" aria-label="${T('avatar')} ${i+1}" aria-pressed="${key===pref.avatar}">
    ${!bg&&key?key==='initial'?oxInitials():icon(key):''}<span class="pickBadge">${icon('check')}</span></button>`
  return `<div class="photoShow tier${rank()}"><span class="avatar"></span><small>${T('avatarPreview')}</small></div>
    <h3 class="sectionTitle">${T('chooseLook')}</h3>
    <div class="portraits">${Object.entries(portraits).map(([key,bg],i)=>tile(key,5+i,bg)).join('')}</div>
    <h3 class="sectionTitle">${T('avatarStyles')}</h3>
    <div class="avatars">${avatarSet.map((key,i)=>tile(key,i)).join('')}</div>
    <label class="upload">${icon('camera')}${T('upload')}<input type="file" id="photo" aria-label="${T('upload')}" accept="image/png,image/jpeg,image/webp"></label>
    <small id="imageNote" role="status">${T('photoRule')}</small>
    <div id="cropArea" hidden><canvas width="320" height="320" id="crop"></canvas>${info(T('crop'))}
    ${['zoom','horizontal','vertical'].map((k,i)=>`<label class="row"><span>${T(k)}</span><input id="crop${i}" type="range" min="${i?-100:100}" max="${i?100:350}" value="${i?0:100}"></label>`).join('')}
    </div>
    <button class="reset" data-avatar="">${T('defaultPhoto')}</button>
    <p class="photoPrivacy">${icon('lock')}${T('localPhoto')}</p>
    <div class="photoActions"><button data-action="cancelAvatar">${T('cancel')}</button>
      <button class="primary" id="cropSave" ${pref.avatar===savedAvatar?'disabled':''}>${T('save')}</button></div>`
}
function setupCrop() {
  const input = $('#photo'),
    c = $('#crop'),
    box = $('#cropArea'),
    note = $('#imageNote')
  $('#cropSave').onclick = () => {
    if (!box.hidden) pref.avatar = c.toDataURL('image/jpeg', 0.9)
    commitAvatar()
  }
  let selection=0
  input.onchange = async () => {
    const request=++selection
    note.classList.remove('neg')
    note.textContent=T('photoRule')
    $('#cropSave').disabled=pref.avatar===savedAvatar
    const file = input.files[0]
    if(!file)return
    releasePhoto()
    $('.photoShow').hidden=false
    box.hidden = true
    try {
      if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024)
        throw Error()
      input.value=''
      const img = await createImageBitmap(file)
      if (selection!==request || !box.isConnected || !dialog.open || panel!=='avatar') {img.close();return}
      if (img.width * img.height > 20e6 || !box.isConnected) {
        img.close()
        throw Error()
      }
      releasePhoto()
      photoBitmap = img
      box.hidden = false
      $('#cropSave').disabled=false
      $('.photoShow').hidden=true
      all('.portraits button,.avatars button').forEach(b=>b.setAttribute('aria-pressed',false))
      note.textContent = ''
      const [z, x, y] = [0, 1, 2].map((i) => $('#crop' + i))
      z.value = 100
      x.value = y.value = 0
      function paint() {
        const scale = ((320 / Math.min(img.width, img.height)) * z.value) / 100,
          w = img.width * scale,
          h = img.height * scale
        const context = c.getContext('2d')
        context.fillStyle = '#182a28'
        context.fillRect(0, 0, 320, 320)
        context.drawImage(
          img,
          ((320 - w) * (1 - x.value / 100)) / 2,
          ((320 - h) * (1 - y.value / 100)) / 2,
          w,
          h,
        )
      }
      box.oninput = paint
      paint()
      c.onpointerdown = (e) => {
        c.setPointerCapture(e.pointerId)
        const a = e.clientX,
          b = e.clientY,
          X = +x.value,
          Y = +y.value
        c.onpointermove = (m) => {
          x.value = X + ((m.clientX - a) * 200) / c.clientWidth
          y.value = Y + ((m.clientY - b) * 200) / c.clientHeight
          paint()
        }
      }
      c.onlostpointercapture = () => (c.onpointermove = null)
      box.scrollIntoView({block:'start'})
      z.focus({preventScroll:true})
    } catch {
      note.textContent = T('fileError')
      note.classList.add('neg')
    }
  }
}
let photoBitmap
function releasePhoto() {
  photoBitmap?.close()
  photoBitmap = null
}
async function profileAction(d, b) {
  if (d.quiz) {
    if (solutions[tasks.indexOf(d.quiz)/2]===d.answer) {
      milestones(d.quiz)
      redrawPanel()
      const summary=body.querySelector('[data-quiz="'+d.quiz+'"]')?.closest('.summary')
      summary?.querySelector('[role=status]').focus({preventScroll:true})
      summary?.scrollIntoView({block:'nearest'})
    } else b.closest('.summary').querySelector('small').textContent = T('try')
  }
  if (d.avatar != null) {
    pref.avatar = d.avatar
    redrawPanel()
    const chosen=body.querySelector('[data-avatar="'+d.avatar+'"]')
    chosen?.focus({preventScroll:true})
    $('.photoShow')?.scrollIntoView({block:'nearest'})
  }
  if (d.action === 'cancelAvatar') previous()
  if (d.action === 'copy') {
    try {
      await navigator.clipboard.writeText(oxNumber())
      b.textContent = T('copied')
    } catch {
      const range = document.createRange()
      range.selectNodeContents(b)
      getSelection().removeAllRanges()
      getSelection().addRange(range)
    }
  }
}
function notificationRows(alertsOnly = false) {
  return (
    read('notifications', [])
      .filter((r) => !alertsOnly || r.code === 'alert')
      .map(
        (r) =>
          `<div class="row">${icon(r.code === 'alert' ? 'bell' : 'history')}<span>${repo.get(r.asset).symbol} · ${r.code === 'alert' ? price(r.value, r.asset) : sign(r.value)}<small>${r.code === 'alert' ? T('alert') : reasonLabel(r.code)} · ${stamp(r.time)}</small></span></div>`,
      )
      .join('') || info(T('noData'))
  )
}

function oxPersonal(){
 if(!oxMember)return ''
 const label=(txt,k,auto)=>`<label style="display:block;font-size:13px;color:var(--muted);margin:0 0 14px">${txt}
 <input name="${k}" required maxlength="60" autocomplete="${auto}" value="${esc(oxMember[k]||'')}" style="display:block;box-sizing:border-box;width:100%;font-size:16px;border-radius:11px;padding:12px;color:inherit;background:var(--tile);border:1px solid #80808044;margin-top:6px"></label>`
 return `<form id="oxPersonal" style="margin:18px 0">
 ${label(oxLabel('İstifadəçi adı','Kullanıcı adı','Username'),'username','username')}
 <small style="display:block;margin:-6px 0 16px;line-height:1.45">${oxLabel('3–24 simvol. Latın hərfi ilə başlayın.','3–24 karakter. Latin harfiyle başlayın.','3–24 characters. Start with a letter.')} a–z, 0–9, _</small>
 ${label(oxLabel('Ad','Ad','First name'),'firstName','given-name')}
 ${label(oxLabel('Soyad','Soyad','Last name'),'lastName','family-name')}
 <button class="primary" style="width:100%;justify-content:center" type="submit">${T('save')}</button>
 <small role="status"></small></form>`
}
async function oxSave(form,v){
 const button=form.querySelector('button')
 button.disabled=true
 try{
  const r=await fetch('/api/auth',{method:'POST',headers:{'Content-Type':'application/json','X-OX':'1'},body:JSON.stringify({action:'profile',firstName:v.firstName,lastName:v.lastName,username:v.username})})
  if(!r.ok)throw Error((await r.json()).error||String(r.status))
  oxMember=(await r.json()).user
  renderAvatar()
  if(panel==='personal'||panel==='profile')redrawPanel()
  notify(oxLabel('Yadda saxlanıldı','Kaydedildi','Saved'))
 }catch(e){
  form.querySelector('[role=status]').textContent=e.message==='taken'?oxLabel('Bu ad artıq istifadə olunur.','Bu ad kullanımda.','Username already taken.'):e.message==='handle'?oxLabel('Başqa istifadəçi adı seçin.','Başka kullanıcı adı seçin.','Choose another username.'):e.message==='names'?oxLabel('Ad və soyadı yoxlayın.','Ad ve soyadı kontrol edin.','Check your name.'):oxLabel('Yadda saxlanmadı. Yenidən daxil olun.','Kaydedilemedi. Tekrar giriş yapın.','Could not save. Please sign in again.')
 }finally{button.disabled=false}
}

