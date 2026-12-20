;(()=>{
 const panel=document.querySelector('#access')
 const ready=()=>document.documentElement.classList.remove('auth-pending')
 if(!panel)return ready()
 const lang=document.documentElement.lang.split('-')[0],index=({az:0,tr:1})[lang]??2
 const t=(a,b,c)=>[a,b,c][index]
 const q=s=>panel.querySelector(s)
 const [signIn,signUp]=panel.querySelectorAll('[role=tab]')
 const body=q('#accountPreview'), info=q('#previewInfo')
 const eye=q('#showSample'),fields=q('.sampleField'), passField=eye.parentElement
 const words={
 names:t('Ad və soyadınızı hərflərlə yazın.','Ad ve soyadınızı harflerle yazın.','Enter your first and last name using letters.'),
 external:t('Bu ünvanla e-poçt formasından istifadə edin.','Bu adresle e-posta formunu kullanın.','Use the email form for this address.'),
 email:t('E-poçt ünvanını yoxlayın.','E-posta adresini kontrol edin.','Check your email address.'),
 weak:t('Şifrə 8–128 simvoldan ibarət olmalıdır.','Şifre 8–128 karakter olmalı.','Use 8–128 characters for your password.'),
 badcode:t('Kod səhvdir və ya vaxtı bitib.','Kod hatalı veya süresi dolmuş.','Invalid or expired code.'),
 login:t('E-poçt və ya şifrə yanlışdır.','E-posta veya şifre hatalı.','Incorrect email or password.'),
 wait:t('Yeni kod üçün 60 saniyə gözləyin.','Yeni kod için 60 saniye bekleyin.','Wait 60 seconds before requesting a new code.'),
 delivery:t('Kod göndərilmədi. Bir dəqiqə sonra yenidən sınayın.','Kod gönderilemedi. Bir dakika sonra tekrar deneyin.','Could not send code. Try again in a minute.'),
 conflict:t('Bu ünvanla hesab var. Şifrə ilə daxil olun.','Bu hesap mevcut. Şifrenizle giriş yapın.','An account already exists. Sign in with your password.'),
 rate:t('Cəhd limiti dolub. Daha sonra sınayın.','İstek sınırına ulaşıldı. Daha sonra deneyin.','Too many requests. Try again later.'),
 google:t('Google girişi alınmadı. Yenidən sınayın.','Google ile giriş başarısız. Tekrar deneyin.','Google sign-in failed. Try again.'),
 service:t('Bağlantı alınmadı. Yenidən sınayın.','Bağlanılamadı. Tekrar deneyin.','Connection failed. Please try again.')
 }
 const style=document.createElement('style')
 style.textContent=`
 #access [hidden]{display:none!important}
 #access input.oxIn{font:inherit;font-size:16px;line-height:24px;width:100%;padding:0;border:none;outline:none;box-shadow:none;color:white;background:transparent;letter-spacing:normal}
 #access .sampleField>div{min-width:0;flex:1}
 #access .sampleField:focus-within{border-color:#58ed89;box-shadow:0 0 0 3px #58ed8914}
 #access input.oxIn:-webkit-autofill{-webkit-text-fill-color:white;box-shadow:0 0 0 50px #1d201e inset}
 #access .accessMain:disabled,#access .forgot:disabled{opacity:.65;cursor:wait}
 #access .oxNames{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
 #access .oxNames label{display:flex;min-width:0;padding:10px 14px;cursor:text;gap:10px}
 #access .oxNames label:focus-within{color:var(--green)}
 #access .oxNames label svg{opacity:.88}
 @media(max-width:380px){#access .oxNames label svg{display:none}}
 #access .sampleField span{color:#b4bdb7}
 #access .sampleField:focus-within span{color:#6bf99d}
 #access .oxIn::placeholder{color:#8b978f;font-size:14px}
 #access .providers{display:flex;align-items:center;justify-content:center;gap:10px}
 #access .oxGoogle{display:flex;justify-content:center;align-items:center;min-height:40px;color-scheme:light;overflow:hidden;border-radius:22px;background:#fff;color:#222;transition:box-shadow .2s}
 #access .oxGoogle:hover,#access .oxGoogle:focus-within{box-shadow:0 0 0 3px #49df8d42}
 #access .providers button:disabled{height:40px;min-width:40px;padding:0 10px;gap:7px;background:#202421;border-radius:22px;border:1px solid #ffffff21;cursor:not-allowed;opacity:1;color:#bdc4bf;font-size:14px}
 #access .providers button svg{width:21px;height:21px}
 @media(max-width:376px){#access .providers button span{display:none}#access .providers button:disabled{padding:0;max-width:44px}}
 #access .orLine{margin:18px 0 12px}
 #access .previewInfo{margin:16px 0;padding:12px}
 #access .oxLegal{padding-bottom:8px}
 #access input.oxIn:read-only{color:#c5cec8}
 #access input#verifyCode{font-size:22px;color:#79f99f;font-weight:600}
 @media(max-height:820px){#access .oxLegal{margin-top:12px}#access .swapLine{margin-top:8px}#access .previewInfo{margin:12px 0;padding:10px}#access .accessMain{margin-top:8px}}
 
 #access .oxLegal{text-align:center;color:#a9b5ad;font-size:12px;line-height:1.7;margin-top:22px}
 #access .oxLegal a{text-decoration:underline;text-underline-offset:3px}
 #access .oxLegal a:hover{color:#65f891}
 #access .previewInfo p{overflow-wrap:anywhere}
 #access .accessStatus{margin:0 0 12px;color:#ffddb9}
 #access #verifyCode{letter-spacing:.25em;font-variant-numeric:tabular-nums}
 #access .oxRemove{margin:28px auto 0;color:#ffb4aa}
 `
 document.head.append(style)
 panel.setAttribute('aria-label',t('OXINVO hesabı','OXINVO hesabı','OXINVO account'))
 const form=document.createElement('form')
 form.method='post';form.action='/api/auth';form.autocomplete='on'
 body.prepend(form)
 const mailInput=document.createElement('input'), pass=document.createElement('input')
 for(const [field,input,type,id] of [[fields,mailInput,'email','oxEmail'],[passField,pass,'password','demoPass']]){
  const output=field.querySelector('output'),label=field.querySelector('span')
  input.id=id;input.type=type;input.className='oxIn';input.name=type;input.required=true
  input.autocomplete=type==='email'?'username':'current-password'
  input.setAttribute('aria-label',label.textContent)
  input.maxLength=type==='email'?254:128
  output.replaceWith(input);field.onclick=e=>{if(!e.target.closest('button'))input.focus()}
 }
 mailInput.placeholder='name@example.com';mailInput.autocapitalize='none';mailInput.spellcheck=false
 const codeField=document.createElement('label')
 codeField.className='sampleField'
 codeField.innerHTML='<div><span>'+t('Təsdiq kodu','Doğrulama kodu','Verification code')+'</span><input class="oxIn" type="text" id="verifyCode" name="code" placeholder="000000" autocomplete="one-time-code" inputmode="numeric" maxlength="6" pattern="[0-9]{6}" required></div>'
 const code=codeField.querySelector('input')
 code.oninput=()=>code.value=code.value.replace(/\D/g,'')
 const status=q('.accessStatus'),main=q('.accessMain'),remember=q('.remember'),forgot=q('.forgot'),providers=q('.providers'),swap=q('.swapTab'),line=q('.swapLine')
 const forgotText=forgot.textContent,loginText=main.textContent
 const nameRow=document.createElement('div')
 nameRow.className='oxNames'
 function nameInput(title,auto,name){
  const label=document.createElement('label'),span=document.createElement('span'),input=document.createElement('input')
  label.className='sampleField';span.textContent=title
  Object.assign(input,{name,autocomplete:auto,required:true,maxLength:60,className:'oxIn',placeholder:auto==='given-name'?t('Adınız','Adınız','Given name'):t('Soyadınız','Soyadınız','Family name'),autocapitalize:'words'})
  const wrap=document.createElement('div');wrap.append(span,input)
  label.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="7" r="4"/><path d="M4 21v-2a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v2"/></svg>'
  label.append(wrap);nameRow.append(label);return input
 }
 const first=nameInput(t('Ad','Ad','First name'),'given-name','firstName')
 const last=nameInput(t('Soyad','Soyad','Last name'),'family-name','lastName')
 main.type='submit';form.append(nameRow,fields,codeField,passField,remember,status,main)
 const fb=providers.querySelector('[data-provider=Facebook]'),fbIcon=fb.querySelector('svg')
 fb.disabled=true;fb.setAttribute('aria-label','Facebook');fb.replaceChildren(fbIcon)
 const fbLabel=document.createElement('span')
 fbLabel.textContent='Facebook';fb.append(fbLabel)
 const gslot=document.createElement('div')
 gslot.className='oxGoogle';gslot.textContent='Google'
 providers.replaceChildren(gslot,fb)
 const legal=document.createElement('p')
 legal.className='oxLegal'
 legal.innerHTML='<a target="_blank" rel="noopener" href="/privacy?lang='+lang+'">'+t('Məxfilik siyasəti','Gizlilik politikası','Privacy policy')+'</a> · <a target="_blank" rel="noopener" href="/terms?lang='+lang+'">'+t('İstifadə şərtləri','Kullanım koşulları','Terms of use')+'</a>'
 const remove=document.createElement('button')
 remove.type='button';remove.className='forgot oxRemove';remove.textContent=t('Hesabı sil','Hesabı sil','Delete account')
 body.append(remove,legal)
 let mode='login',ticket='',pending=false,until=0,user=null,gis=null,nonceTime=0,version=0,trigger,closing
 const resend=t('Kodu yenidən göndər','Kodu yeniden gönder','Resend code')
 const sendCode=t('Kod göndər','Kod gönder','Send code')
 const logout=t('Çıxış','Çıkış','Sign out')
 const start=t('Terminalı aç','Terminali aç','Open terminal')
 const gotoTerminal=()=>location.assign(new URLSearchParams(location.search).get('next')==='admin'?'/admin':OX.url('terminal'))
 const check=()=>mode==='verify'||mode==='change'
 const reset=()=>mode==='reset'||mode==='change'
 async function api(data,path=''){
  const r=await fetch('/api/auth'+path,data?{method:'POST',headers:{'Content-Type':'application/json','X-OX':'1'},body:JSON.stringify({...data,lang}),cache:'no-store'}:{cache:'no-store'})
  const j=await r.json()
  if(!r.ok)throw Error(j.error||'service')
  return j
 }
 function message(text){
  status.textContent=text
  if(text&&panel.open)status.scrollIntoView({block:'nearest'})
 }
 function busy(b){
  pending=b;main.disabled=b;forgot.disabled=b;remove.disabled=b;swap.disabled=b
  signIn.disabled=b;signUp.disabled=b
  providers.inert=b;form.setAttribute('aria-busy',b);tick()
 }
 function tick(){
  if(!check())return
  const n=Math.max(0,Math.ceil((until-Date.now())/1000))
  forgot.disabled=pending||n>0;forgot.textContent=resend+(n?' ('+n+')':'')
 }
 function reveal(on){
  pass.type=on?'text':'password';eye.setAttribute('aria-pressed',String(on));eye.setAttribute('aria-label',OX.t(on?'ui.hide.password':'ui.show.password'))
 }
 eye.onclick=()=>reveal(pass.type==='password')
 const show=(next,focus=true)=>{
  mode=next;message('');reveal(false)
  const account=mode==='account',login=mode==='login',signup=mode==='signup',reg=signup||mode==='verify'
  if(!check()){ticket='';pass.value='';code.value=''}
  panel.classList.toggle('register',reg)
  if(!reg){first.value='';last.value=''}
  q('.accessTabs').hidden=account
  for(const tab of [signIn,signUp]){
   const selected=reg===(tab===signUp);tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1
  }
  body.setAttribute('aria-labelledby',reg?signUp.id:signIn.id)
  info.querySelector('strong').textContent=account?([user.firstName,user.lastName].filter(Boolean).join(' ')||'OXINVO'):check()?t('E-poçtunuzu yoxlayın','E-postanızı kontrol edin','Check your email'):reset()?t('Şifrəni bərpa et','Şifre sıfırlama','Reset password'):signup?t('Hesab yaradın','Hesap oluşturun','Create your account'):t('Xoş gəlmisiniz','Hoş geldiniz','Welcome back')
  info.querySelector('p').textContent=account?user.email:check()?(reg?t('Yeni ünvan üçün kod 5 dəqiqə etibarlıdır. Hesabınız varsa, daxil olun.','Yeni adresinize gelen kod 5 dakika geçerli. Hesabınız varsa giriş yapın.','Your new account code is valid for 5 minutes. Already registered? Sign in.'):t('Hesab varsa, kod göndərildi. Kod 5 dəqiqə etibarlıdır.','Hesap varsa kod gönderildi. Kod 5 dakika geçerlidir.','If the account exists, we sent a code valid for 5 minutes.')):signup?t('Məlumatlarınızı yazın və ya Google ilə davam edin.','Bilgilerinizi girin veya Google ile devam edin.','Enter your details or continue with Google.'):login?t('Hesabınıza daxil olun.','Hesabınıza giriş yapın.','Sign in to your account.'):t('Təsdiq kodu üçün e-poçtunuzu yazın.','Doğrulama kodu için e-posta adresinizi girin.','Enter your email to receive a verification code.')
  fields.hidden=mailInput.disabled=account;mailInput.readOnly=check()
  nameRow.hidden=first.disabled=last.disabled=!signup
  passField.hidden=pass.disabled=!(login||signup||mode==='change')
  if(check()&&reg)info.querySelector('p').textContent=t('Kodu 5 dəqiqə ərzində daxil edin. Hesabınız varsa, daxil olun.','Kodu 5 dakika içinde girin. Hesabınız varsa giriş yapın.','Enter the code within 5 minutes. Already registered? Sign in.')
  if(mode==='change')passField.querySelector('span').textContent=t('Yeni şifrə','Yeni şifre','New password')
  else passField.querySelector('span').textContent=pass.getAttribute('aria-label')
  pass.autocomplete=login?'current-password':'new-password';pass.minLength=login?1:8
  pass.placeholder=login?'••••••••':t('Ən azı 8 simvol','En az 8 karakter','8 characters or more')
  codeField.hidden=code.disabled=!check();remember.hidden=!login
  main.textContent=account?start:login?loginText:check()?(reg?OX.t('ui.sign.up.339'):t('Şifrəni yenilə','Şifreyi yenile','Update password')):sendCode
  forgot.hidden=signup||mode==='reset';forgot.textContent=account?logout:forgotText
  remove.hidden=!account
  providers.hidden=q('.orLine').hidden=!login&&!signup
  line.hidden=account
  line.querySelector('span').textContent=check()||reset()?'':OX.t(reg?'ui.already.have.an.account':'ui.no.account.yet')
  swap.textContent=check()?t('E-poçtu dəyiş','E-postayı değiştir','Change email'):OX.t(login?'ui.sign.up.44':'ui.sign.in.29')
  tick();q('.accessBody').scrollTop=0
  if(focus)(account?main:check()?code:signup?first:mailInput).focus({preventScroll:true})
  if(panel.open&&(login||signup))googleButton()
 }
 async function perform(work){
  if(pending)return
  const v=version
  busy(true);message('')
  try{await work(v)}catch(e){if(v===version)message(words[e.message]||words.service)}
  finally{busy(false)}
 }
 async function send(v){
  const addr=mailInput.value.trim()
  mailInput.readOnly=first.readOnly=last.readOnly=pass.readOnly=true
  try{
   const data=await api({action:'send',email:addr,purpose:reset()?'reset':'signup'})
   if(v!==version)return
   ticket=data.ticket;code.value='';until=Date.now()+60000;show(reset()?'change':'verify')
  }finally{first.readOnly=last.readOnly=pass.readOnly=false;mailInput.readOnly=check()}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(mode==='account')return gotoTerminal()
  perform(async v=>{
   if(mode==='signup'){
    const invalid=[first,last].find(el=>!/^\p{L}[\p{L}\p{M} .’'‐-]{0,59}$/u.test(el.value.normalize('NFC').trim()))
    if(invalid){invalid.focus();return message(words.names)}
    if(!pass.value.trim()||Array.from(pass.value).length<8){pass.focus();return message(words.weak)}
   }
   if(mode==='signup'||mode==='reset')return send(v)
   const result=await api({action:check()?'verify':'login',email:mailInput.value,password:pass.value,firstName:first.value.trim(),lastName:last.value.trim(),remember:mode==='login'&&remember.querySelector('input').checked,purpose:reset()?'reset':'signup',ticket,code:code.value})
   if(result.reset){show('login');message(t('Şifrə yeniləndi. Daxil olun.','Şifre güncellendi. Giriş yapın.','Password updated. Sign in.'));pass.focus()}
   else gotoTerminal()
  })
 }
 function endSession(del){
  perform(async()=>{await api(del?{action:'delete',confirm:'delete'}:{action:'logout'});location.replace(OX.url('index'))})
 }
 remove.onclick=()=>{if(confirm(t('Hesabınız silinəcək. Davam edirsiniz?','Hesabınız silinecek. Devam edilsin mi?','Permanently delete your account?')))endSession(true)}
 forgot.onclick=()=>mode==='account'?endSession(false):check()?perform(send):show('reset')
 swap.onclick=()=>show(check()?(reset()?'reset':'signup'):mode==='login'?'signup':'login')
 async function googleButton(){
  if(Date.now()-nonceTime<840000&&providers.querySelector('iframe'))return
  if(providers.dataset.loading)return
  providers.dataset.loading='1'
  try{
   if(!gis)gis=new Promise((resolve,reject)=>{
    const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=resolve;s.onerror=reject;document.head.append(s)
   })
   const [cfg]=await Promise.all([api(null,'?action=google'),gis])
   if(!cfg.client)throw Error()
   google.accounts.id.initialize({client_id:cfg.client,nonce:cfg.nonce,auto_select:false,callback:r=>{
    if(!panel.open||providers.hidden)return
    perform(async()=>{await api({action:'google',credential:r.credential});gotoTerminal()})
   }})
   gslot.replaceChildren()
   const width=Math.min(234,Math.max(186,providers.clientWidth-(innerWidth<=376?56:136)))
   gslot.style.width=width+'px';gslot.style.height='40px'
   google.accounts.id.renderButton(gslot,{type:'standard',theme:'outline',size:'large',shape:'pill',width,text:'signin_with',locale:lang})
   nonceTime=Date.now()
  }catch{gis=null;gslot.textContent='—';if(!providers.hidden)message(words.google)}
  finally{delete providers.dataset.loading}
 }
 for(const btn of document.querySelectorAll('[data-access]')){
  btn.addEventListener('click',()=>{
   if(!menu.hidden)setMenu(false,false)
   if(user&&btn.dataset.access==='register')return gotoTerminal()
   clearTimeout(closing);panel.classList.remove('leaving');trigger=btn
   document.body.classList.add('lock');panel.showModal()
   show(user?'account':btn.dataset.access==='register'?'signup':'login',false)
   q('.accessBody').scrollTop=0
  })
 }
 function dismiss(){
  if(reduced.matches)return panel.close()
  panel.classList.add('leaving');closing=setTimeout(()=>panel.close(),230)
 }
 panel.oncancel=e=>{e.preventDefault();dismiss()}
 panel.onclick=e=>{if(e.target===panel&&e.clientX<panel.getBoundingClientRect().left)dismiss()}
 panel.onclose=()=>{
  version++;clearTimeout(closing);panel.classList.remove('leaving');document.body.classList.remove('lock')
  form.reset();pass.value='';code.value='';ticket='';trigger?.focus({preventScroll:true})
 }
 q('.accessClose').onclick=dismiss
 panel.onkeydown=e=>e.stopPropagation()
 for(const tab of [signIn,signUp]){
  tab.onclick=()=>show(tab===signIn?'login':'signup')
  tab.onkeydown=e=>{
   if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){
    e.preventDefault();const reg=e.key==='End'||e.key!=='Home'&&tab===signIn;show(reg?'signup':'login',false);(reg?signUp:signIn).focus()
   }
  }
 }
 setInterval(()=>{if(panel.open)tick()},1000)
 api().then(r=>{
  user=r.user
  if(user){
   for(const btn of document.querySelectorAll('header [data-access]')){
    if(btn.classList.contains('mobileRegister')){btn.remove();continue}
    const label=btn.dataset.access==='register'?'Terminal':t('Hesabım','Hesabım','Account')
    const sizes=btn.querySelectorAll('.fullLabel,.shortLabel')
    if(!sizes.length)btn.firstChild.textContent=label+' '
    for(const text of sizes){
     text.dataset.reserve=text.textContent
     text.textContent=label
    }
   }
   if(user.admin){
    const admin=document.createElement('a');admin.href='/admin';admin.textContent='Admin panel'
    legal.append(document.createElement('br'),admin)
   }
   if(panel.open)show('account')
  }
 }).catch(()=>{}).finally(()=>{
  ready()
  if(new URLSearchParams(location.search).get('account')==='login')document.querySelector('[data-access="login"]')?.click()
 })
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()



;(()=>{
 const pay=document.querySelector('.payDeck .google')
 if(!pay)return
 pay.tabIndex=0;pay.setAttribute('role','button');pay.setAttribute('aria-label','Google Pay')
 pay.style.cursor='pointer';pay.style.pointerEvents='auto'
 let timer
 const note=document.createElement('div')
 note.setAttribute('role','status')
 note.style.cssText='position:fixed;bottom:38px;left:50%;transform:translateX(-50%);padding:13px 20px;border:1px solid #366345;background:#132219;color:#c0ffd4;border-radius:16px;box-shadow:0 5px 30px #0007;z-index:10000;width:max-content;max-width:90vw'
 note.hidden=true;document.body.append(note)
 pay.onclick=()=>{note.hidden=false;note.textContent={az:'Tezliklə aktiv olacaq',tr:'Yakında aktif olacak'}[document.documentElement.lang]||'Coming soon';clearTimeout(timer);timer=setTimeout(()=>note.hidden=true,3000)}
 pay.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pay.click()}}
})()
