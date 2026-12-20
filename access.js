;(()=>{
 const panel=document.querySelector('#access')
 if(!panel)return
 const lang=document.documentElement.lang.split('-')[0],index=({az:0,tr:1})[lang]??2
 const t=(a,b,c)=>[a,b,c][index]
 const q=s=>panel.querySelector(s)
 const [signIn,signUp]=panel.querySelectorAll('[role=tab]')
 const body=q('#accountPreview'), info=q('#previewInfo')
 const eye=q('#showSample'),fields=q('.sampleField'), passField=eye.parentElement
 const words={
 email:t('E-poçt ünvanını yoxlayın.','E-posta adresini kontrol edin.','Check your email address.'),
 weak:t('Şifrə 12–128 simvoldan ibarət olmalıdır.','Şifre 12–128 karakter olmalı.','Use 12–128 characters for your password.'),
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
 #access .providers{display:flex;justify-content:center;min-height:44px}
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
 main.type='submit';form.append(fields,codeField,passField,remember,status,main)
 providers.replaceChildren()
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
 const gotoTerminal=()=>location.assign(OX.url('terminal'))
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
  q('.accessTabs').hidden=account
  for(const tab of [signIn,signUp]){
   const selected=reg===(tab===signUp);tab.setAttribute('aria-selected',String(selected));tab.tabIndex=selected?0:-1
  }
  body.setAttribute('aria-labelledby',reg?signUp.id:signIn.id)
  info.querySelector('strong').textContent=account?'OXINVO':check()?t('E-poçtunuzu yoxlayın','E-postanızı kontrol edin','Check your email'):reset()?t('Şifrəni bərpa et','Şifre sıfırlama','Reset password'):signup?t('Hesab yaradın','Hesap oluşturun','Create your account'):t('Xoş gəlmisiniz','Hoş geldiniz','Welcome back')
  info.querySelector('p').textContent=account?user.email:check()?(reg?t('Yeni ünvan üçün kod 5 dəqiqə etibarlıdır. Hesabınız varsa, daxil olun.','Yeni adresinize gelen kod 5 dakika geçerli. Hesabınız varsa giriş yapın.','Your new account code is valid for 5 minutes. Already registered? Sign in.'):t('Hesab varsa, kod göndərildi. Kod 5 dəqiqə etibarlıdır.','Hesap varsa kod gönderildi. Kod 5 dakika geçerlidir.','If the account exists, we sent a code valid for 5 minutes.')):login?t('Virtual hesabınıza daxil olun.','Sanal hesabınıza giriş yapın.','Sign in to your virtual account.'):t('Təsdiq kodu üçün e-poçtunuzu yazın.','Doğrulama kodu için e-posta adresinizi girin.','Enter your email to receive a verification code.')
  fields.hidden=mailInput.disabled=account;mailInput.readOnly=check()
  passField.hidden=pass.disabled=!login&&!check()
  pass.autocomplete=login?'current-password':'new-password';pass.minLength=login?1:12
  pass.placeholder=login?'••••••••':t('Ən azı 12 simvol','En az 12 karakter','12 characters or more')
  codeField.hidden=code.disabled=!check();remember.hidden=!login
  main.textContent=account?start:login?loginText:check()?(reg?OX.t('ui.sign.up.339'):t('Şifrəni yenilə','Şifreyi yenile','Update password')):sendCode
  forgot.hidden=signup||mode==='reset';forgot.textContent=account?logout:forgotText
  remove.hidden=!account
  providers.hidden=q('.orLine').hidden=!login&&!signup
  line.hidden=account
  line.querySelector('span').textContent=check()||reset()?'':OX.t(reg?'ui.already.have.an.account':'ui.no.account.yet')
  swap.textContent=check()?t('E-poçtu dəyiş','E-postayı değiştir','Change email'):OX.t(login?'ui.sign.up.44':'ui.sign.in.29')
  tick();q('.accessBody').scrollTop=0
  if(focus)(account?main:check()?code:mailInput).focus({preventScroll:true})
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
  mailInput.readOnly=true
  try{
   const data=await api({action:'send',email:addr,purpose:reset()?'reset':'signup'})
   if(v!==version)return
   ticket=data.ticket;code.value='';until=Date.now()+60000;show(reset()?'change':'verify')
  }finally{mailInput.readOnly=check()}
 }
 form.onsubmit=e=>{
  e.preventDefault()
  if(mode==='account')return gotoTerminal()
  perform(async v=>{
   if(mode==='signup'||mode==='reset')return send(v)
   const result=await api({action:check()?'verify':'login',email:mailInput.value,password:pass.value,remember:mode==='login'&&remember.querySelector('input').checked,purpose:reset()?'reset':'signup',ticket,code:code.value})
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
   providers.replaceChildren()
   google.accounts.id.renderButton(providers,{type:'standard',theme:'filled_black',size:'large',shape:'pill',text:'continue_with',width:Math.max(200,Math.min(360,panel.clientWidth-80)),locale:lang})
   nonceTime=Date.now()
  }catch{gis=null;providers.textContent=words.google}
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
   for(const btn of document.querySelectorAll('[data-access]'))btn.textContent=btn.dataset.access==='register'?'Terminal':t('Hesabım','Hesabım','Account')
   if(panel.open)show('account')
  }
 }).catch(()=>{})
 window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
})()
