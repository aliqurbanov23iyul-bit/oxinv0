;(()=>{
 const one=s=>document.querySelector(s),many=s=>[...document.querySelectorAll(s)]
 const id=document.documentElement.dataset.pageId, course=one('.course'), stage=one('.guideHero')
 if(!stage&&!one('.offer'))return
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const l=(az,tr,en)=>({az,tr,en})[OX.format]
 const motion=(el,frames,duration=430,delay=0)=>{
   if(!el||calm.matches||document.hidden||el.getBoundingClientRect().top>innerHeight||el.getBoundingClientRect().bottom<0)return
   return el.animate(frames,{duration,delay,easing:'cubic-bezier(.2,.78,.28,1)',fill:'backwards'})
 }
 const flip=el=>motion(el,[{transform:'scaleY(.55)',opacity:.45},{transform:'none',opacity:1}],360)
 const press=(nodes,i)=>nodes.forEach((n,j)=>n.setAttribute('aria-pressed',i===j))
 const result=txt=>{one('.result').textContent=txt}
 const on=(action,fn)=>{const items=many(`[data-do="${action}"]`);items.forEach((el,i)=>el.onclick=()=>fn(i,el,items))}
 const normalize=s=>s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i')
 let stop=()=>{}
 const visibility=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   target.classList.toggle('inFrame',isIntersecting)
   if(!isIntersecting){
    for(const anim of target.getAnimations({subtree:true}))if(anim.effect?.getTiming().iterations!==Infinity)anim.finish()
    if(target===stage)stop()
   }
  }
 })
 many('.guideHero,.workshop,.offer,.chapters').forEach(el=>visibility.observe(el))
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
 calm.onchange=()=>{if(calm.matches){stop();for(const a of document.getAnimations())if(a.effect?.getTiming().iterations!==Infinity)a.cancel()}}
 if(id==='sss'){
  const filter=one('#faqFilter')
  filter.oninput=()=>{
   const q=normalize(filter.value.trim())
   for(const row of many('.faqGroup details'))row.hidden=!normalize(row.querySelector('summary').textContent+' '+row.querySelector('p').textContent).includes(q)
   many('.faqGroup').forEach((g,i)=>{g.hidden=!g.querySelector('details:not([hidden])');many('.faqs>nav a')[i].hidden=g.hidden})
   const n=many('.faqGroup details:not([hidden])').length
   one('#faqCount').textContent=OX.count(n,'question')
   one('#noMatches').hidden=!!n
   one('.faqs').classList.toggle('empty',!n)
  }
  function follow(){
   const el=document.getElementById(location.hash.slice(1))
   if(el?.matches('.faqGroup details')){
    filter.value='';filter.oninput();el.open=true
    el.scrollIntoView({behavior:'instant'});el.querySelector('summary').focus({preventScroll:true})
   }
  }
  one('#showAll').onclick=()=>{filter.value='';filter.oninput();filter.focus()}
  addEventListener('hashchange',follow);filter.oninput();follow()
 }
 many('[data-path]').forEach((a,i)=>a.onclick=()=>{
  press(many('[data-path]'),i)
  many('.paths nav').forEach((el,j)=>{el.hidden=i!==j;if(i===j)[...el.children].forEach((child,n)=>motion(child,[{translate:'-20px 0'},{translate:'0'}],380,n*70))})
 })
 if(!course)return
 let pending=false
 function update(){
  pending=false
  const y=course.getBoundingClientRect(),progress=Math.min(1,Math.max(0,-y.top/Math.max(1,y.height-innerHeight)))
  one('.progressTrack i').style.transform='scaleX('+progress+')'
  if(id==='mumlar'){
   const phase=calm.matches?2:Math.max(0,many('.chapters article').findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.58))
   one('.anatomy').dataset.phase=phase
   many('.chapters article').forEach((el,i)=>el.classList.toggle('current',i===phase))
  }
 }
 const schedule=()=>{if(!pending){pending=true;requestAnimationFrame(update)}}
 for(const evt of ['resize','scroll','pageshow'])addEventListener(evt,schedule,{passive:true})
 document.fonts.ready.then(schedule)
 const buttons=many('.choices button'),notes=many('.paper textarea')
 let render=()=>{}
 function select(i,focus=false){
  press(buttons,i)
  one('.explainStep').textContent=buttons[i].dataset.copy
  if(notes.length&&focus)notes[i].focus()
  render(i,buttons[i].dataset.num,focus)
 }
 buttons.forEach((el,i)=>el.onclick=()=>select(i,true))
 notes.forEach((el,i)=>el.onfocus=()=>select(i))
 if(notes.length)one('.clearNotes').onclick=()=>{notes.forEach(el=>el.value='');select(0,true)}
 many('.answers button').forEach((el,i)=>el.onclick=()=>{
  press(many('.answers button'),i)
  const correct=el.dataset.right==='true'
  one('.answers p').textContent=OX.t(correct?'ui.correct':'ui.try.again')+' '+one('.answers').dataset.reason
  course.classList.toggle('solved',correct)
 })
 if(id==='demo'){
  let state=0
  const label=one('[data-do=reserve]').firstChild.nodeValue
  on('reserve',(_,el)=>{
   state=(state+1)%3
   el.firstChild.nodeValue=[label,el.dataset.next,el.dataset.again][state]
   stage.dataset.state=state
   one('#balanceView').textContent=state===1?'9 900':'10 000'
   one('.demoSlip div:last-child b').textContent=state===1?'9,900':'10,000'
   flip(one('#balanceView'))
   motion(one('.demoSlip'),[{translate:'0 16%'},{translate:'0'}])
   result([l('Terminalın balansı sabit qalır.','Terminal bakiyesi sabit kalır.','The terminal balance stays fixed.'),l('9 900 + 100 = 10 000. Ayrılan pay 1%-dir.','9 900 + 100 = 10 000. Ayrılan pay %1.','9,900 + 100 = 10,000. The reserved amount is 1%.'),l('100 vahid geri qayıtdı. Qazanc yoxdur.','100 birim geri geldi. Kazanç yok.','100 units returned. No gain was made.')][state])
  })
  render=i=>one('.account').dataset.step=i
 }
 if(id==='emtia'){
  let item=1,weight=0
  function weigh(){
   const n=10**weight,unit=item===1?'kg':'g',a=[70,2.4,.85][item],d=[.5,.2,.03][item]
   one('#specimen').textContent=many('.sample span')[item].textContent
   many('[data-do=mass]').forEach((el,i)=>el.textContent=10**i+' '+unit)
   press(many('[data-do=mass]'),weight)
   many('.assay b').forEach((el,i)=>{el.textContent=([a,a+d,d][i]*n).toFixed(2);flip(el)})
   result(`${n} ${unit} × ${OX.num(d,2)} = ${OX.num(d*n,2)} · `+l('Şərti fərq çəkidən asılıdır.','Örnek fark ağırlığa bağlıdır.','The sample difference depends on weight.'))
  }
  on('pick',(i,el,els)=>{item=i;press(els,i);weigh()})
  on('mass',i=>{weight=i;weigh()})
  render=i=>{one('.comparison').dataset.weight=i}
 }
 if(id==='gunluk'){
  on('rewrite',(_,el)=>{
   el.ariaPressed=String(el.ariaPressed!=='true')
   const quote=one('.rewrite blockquote'), previous=quote.textContent
   quote.textContent=quote.dataset.revision
   quote.dataset.revision=previous
   const old=el.textContent;el.textContent=el.dataset.alt;el.dataset.alt=old
   one('.book').classList.toggle('edited',el.ariaPressed==='true')
   motion(one('.rewrite blockquote'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}],620)
  })
 }
const numTime=n=>[Math.floor(n/60),n%60].map(k=>String(k).padStart(2,'0')).join(':')
 const fold=(elements,i)=>{
  elements.forEach((el,j)=>el.hidden=j!==i)
  motion(elements[i],[{translate:'0 18px',clipPath:'inset(0 0 100%)'},{translate:'0',clipPath:'inset(0)'}])
 }
 if(id==='platform'){
  let idx=0
  render=i=>{
   idx=i
   if(calm.matches)for(const a of stage.getAnimations({subtree:true}))a.cancel()
   const [x,y,w,h]=[[75,0.6,11.7,6],[32,25,24,31],[82,26.4,17,12]][i]
   Object.assign(one('.product i').style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'})
   one('.zoomTool').style.backgroundPosition=['85.05% 0%','43% 40%','99.2% 29.9%'][i]
   one('.zoomTool').dataset.control=i
   flip(one('.zoomTool'))
  }
  on('tour',()=>select((idx+1)%3,true))
 }
 on('term',(i,el,els)=>{press(els,i);fold(many('.typeset article'),i)})
 if(id==='deneyim'){
  let phase=0
  const run=(branch=0)=>{
   const story=[
    [l('Əvvəl','Önce','Before'),l('Nəyi müqayisə edək?','Neyi karşılaştıralım?','What should we compare?'),l('Yalnız bir dəyişən seç.','Tek bir değişken seç.','Choose one variable.'),l('İnterval','Aralık','Interval'),l('Görünüş','Görünüm','View')],
    [l('Məşq zamanı','Alıştırma sırasında','During'),branch?'OHLC → C':'1 min → 5 min',branch?l('Sahə qrafikində yalnız bağlanışlar qalır. Minimumu necə yoxlayarsan?','Alan grafiğinde yalnızca kapanışlar kalır. En düşük değeri nasıl bulursun?','The area view keeps only closes. How will you find the low?'):l('Beş dəqiqə bir şamda birləşdi. Minimumun hansı dəqiqədə olduğunu necə taparsan?','Beş dakika tek mum oldu. En düşüğün hangi dakikada olduğunu nasıl bulursun?','Five minutes now form one candle. Which minute held the low?'),branch?l('Şama qayıt','Muma dön','Restore candles'):'1 min',l('Olduğu kimi saxla','Aynı kalsın','Keep this view')],
    [l('Məşqdən sonra','Alıştırmadan sonra','After'),branch?l('Bir detal çatmır','Bir ayrıntı eksik','A detail is missing'):l('İndi yoxla','Şimdi kontrol et','Check now'),branch?l('Hazırkı görünüş cavabı gizlədir. Bir dəqiqəlik şamlara qayıt.','Bu görünüm cevabı gizler. Bir dakikalık mumlara dön.','This view hides the answer. Return to one-minute candles.'):l('Bir dəqiqəlik şamların alt kölgələrini müqayisə et. Qeydini yeniləmədən əvvəl yaz.','Bir dakikalık mumların alt fitillerini karşılaştır. Yenilemeden önce not al.','Compare the lower wicks of one-minute candles. Take notes before refreshing.'),l('Yenidən başla','Baştan başla','Start over')]
   ][phase]
   one('.storySteps .folio').textContent=`0${phase+1} / 03 · ${story[0]}`
   one('.storySteps h2').textContent=story[1];result(story[2])
   many('[data-do=story]').forEach((el,i)=>{el.hidden=!story[i+3];el.textContent=story[i+3]||''})
   motion(one('.storySteps'),[{translate:'0 20px'},{translate:'0'}])
  }
  on('story',i=>{phase=(phase+1)%3;run(i);one('[data-do=story]').focus({preventScroll:true})});run()
 }
 if(id==='sure'){
  let duration=60
  function setClock(){
   const start=+one('#offset').value
   one('.rangeLabel output').textContent='12:'+numTime(start)
   one('.dial strong').textContent=numTime(duration)
   one('.dial i').style.rotate=duration*3+'deg'
   one('.twin strong').textContent='12:'+numTime(start+duration)
   result(l('Sabit vaxta qalan müddət','Sabit zamana kalan süre','Time until fixed close')+' · '+numTime(60-start)+'    /    Δ '+(start+duration-60)+' s')
  }
  on('duration',(i,el,els)=>{duration=[15,30,60,90][i];press(els,i);setClock();flip(one('.twin strong'))})
  one('#offset').oninput=setClock;setClock()
 }
 const svg=(inner,w=500,h=196)=>`<svg viewBox="0 0 ${w} ${h}" fill="none">${inner}</svg>`
 function bars(i){
  let rows=[[100,102,97,101],[101,102,98,99],[99,103,98,102],[102,104,100,101],[101,103,100,102]]
  if(id==='mumlar')rows=[[100,102,99,101],[101,103,100,102],[102,103,100,101],[101,105,100,104],[104,104,101,102]]
  if(id==='topluluk')rows=[101,104,101,104,101].map(h=>[100,h,99,100])
  if(id==='zaman'&&i===1||id==='mumlar'&&i!==2)rows=[[rows[0][0],Math.max(...rows.map(r=>r[1])),Math.min(...rows.map(r=>r[2])),rows.at(-1)[3]]]
  const y=v=>161-(v-97)*17,x=j=>rows.length===1?248:54+96*j
  const line=rows.map((r,j)=>x(j)+','+y(r[3])).join(' ')
  if(id==='araclar'&&i===1||id==='topluluk'&&i===0)return svg('<polygon fill="#65ffaf25" points="54,166 '+line+' 438,166"/><polyline stroke="#90ffc4" stroke-width="3" points="'+line+'"/>')
  return svg(rows.map(([o,h,lo,c],j)=>{
   const col=c>=o?'#81ffb0':'#ff94a3',w=rows.length===1?60:27
   return `<g><path stroke="${col}" stroke-width="3" d="M${x(j)} ${y(h)}V${y(lo)}"/><rect x="${x(j)-w/2}" y="${y(Math.max(o,c))}" width="${w}" height="${Math.max(3,Math.abs(o-c)*17)}" rx="3" fill="${col}" opacity="${id==='mumlar'&&i===1?.24:1}"/><text x="${x(j)}" y="187" fill="white" text-anchor="middle" font-size="16">${c}</text></g>`
  }).join(''))
 }
 if(one('.projection'))render=(i,value,active)=>{
  one('.projection').innerHTML=bars(i)
  if(id==='zaman'){
   one('#interval').value=i
   one('.foldControls strong').textContent=value
   stage.classList.toggle('bundled',!!i)
  }
  if(active)many('.projection g').forEach((g,j)=>motion(g,[{translate:(i&&id==='zaman'?0:(2-j)*95)+'px 0',scale:'.72 1'},{translate:'0',scale:'1'}],550))
 }
 if(id==='zaman')one('#interval').oninput=e=>select(+e.target.value,true)
 if(id==='mumlar'){
  const targets=[2,0,3,1],labels=[l('Açılış','Açılış','Open'),l('Maksimum','En yüksek','High'),l('Minimum','En düşük','Low'),l('Bağlanış','Kapanış','Close')]
  let index=0
  function ask(){result(index===4?l('4/4 · Hər dəyəri tapdın.','4/4 · Hepsini buldun.','4/4 · All four found.'):l('Tap','Bul','Find')+' · '+labels[index]+'   ('+index+'/4)')}
  ask()
  on('point',(i,el,els)=>{
   if(index===4){index=0;press(els,-1)}
   if(i===targets[index]){index++;el.ariaPressed='true';flip(el);ask()}
   else result(l('Bir daha bax','Tekrar bak','Look again')+' · '+labels[index])
  })
  on('separate',(_,el)=>{el.ariaPressed=String(one('.wax').classList.toggle('split'))})
 }
 if(id==='ornek'){
  let frame=0,timer
  const play=one('[data-do=play]')
  stop=()=>{clearInterval(timer);timer=null;play.innerHTML=icon('play');play.ariaLabel=l('Oxut','Oynat','Play')}
  render=(i,value)=>{
   frame=i
   const points=[[40,149],[250,32],[460,91]].slice(0,i+1)
   one('.plot').innerHTML=svg(`<polygon points="40,160 ${points.join(' ')} ${points.at(-1)[0]},160" fill="#65ffa525"/><polyline stroke="#70fda2" stroke-width="4" points="${points.join(' ')}"/>`+points.map(([x,y],j)=>`<circle cx="${x}" cy="${y}" r="7" fill="#9dffb8"/><text x="${x}" y="189" text-anchor="middle" fill="white">09:0${j}</text>`).join(''))
   one('#quote').textContent=value
   one('[data-do=prev]').disabled=!i;one('[data-do=next]').disabled=i===2
   motion(one('.plot svg'),[{clipPath:`inset(0 ${[100,90,48][i]}% 0 0)`},{clipPath:'inset(0)'}],620)
   if(i===2)stop()
  }
  on('prev',()=>{stop();select(Math.max(0,frame-1))});on('next',()=>{stop();select(Math.min(2,frame+1))})
  on('play',()=>{if(timer)return stop();if(frame===2)select(0);play.innerHTML=icon('pause');play.ariaLabel=l('Dayandır','Duraklat','Pause');timer=setInterval(()=>select(frame+1),1750)})
  buttons.forEach(el=>el.addEventListener('click',stop));stop()
 }
 if(id==='araclar'){
  const board=one('.drawing'),paper=one('.drawing svg'),undo=one('[data-do=undo]')
  let tool=0, start=null, cursor=[150,150]
  const limit=(n,max)=>Math.min(max-8,Math.max(8,Math.round(n)))
  const marks=()=>[...paper.querySelectorAll('g')]
  const count=()=>{
   undo.disabled=!marks().length&&!start
   result(l('Lövhədəki işarələr','Tahtadaki işaretler','Marks on board')+' · '+marks().length)
  }
  const dot=([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="white"/>`
  const cancel=()=>{start=null;one('.drawing .origin')?.remove();count()}
  on('draw',(i,el,els)=>{tool=i;press(els,i);cancel()})
  function aim(){
   one('.drawing .cursor')?.remove()
   if(!board.matches(':focus-visible'))return
   paper.insertAdjacentHTML('beforeend',`<path class="cursor" d="M-10 0H10M0 -10V10" transform="translate(${cursor.join(' ')})" fill="none" stroke="#91ffb4" stroke-width="3"/>`)
  }
  board.onfocus=aim
  board.onblur=()=>one('.drawing .cursor')?.remove()
  board.onkeydown=e=>{
   const delta={ArrowDown:[0,1],ArrowUp:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key]
   if(!delta)return
   e.preventDefault()
   cursor=cursor.map((v,i)=>limit(v+delta[i]*(e.shiftKey?1:10),i?240:600))
   aim();result(cursor.join(' · '))
  }
  board.onclick=e=>{
   const r=paper.getBoundingClientRect()
   if(e.detail)cursor=[limit((e.clientX-r.x)*600/r.width,600),limit((e.clientY-r.y)*240/r.height,240)]
   const [x,y]=cursor
   let glyph,measurement=''
   if(tool===2){
    const u=Math.min(x,490),v=Math.max(y,54)
    glyph=`<rect width="100" height="50" x="${u}" y="${v-46}" rx="5" fill="#b8f0c3"/><text x="${u+9}" y="${v-14}" fill="#143528"># ${marks().length+1}</text>`
   }else if(!start){
    start=cursor
    paper.insertAdjacentHTML('beforeend',dot(cursor).replace('<circle','<circle class="origin"'))
    undo.disabled=false
    result(l('İkinci nöqtəni seç.','İkinci noktayı seç.','Choose the second point.'))
    return
   }else{
    const [a,b]=start,d=Math.hypot(x-a,y-b)
    if(!d)return result(l('Başqa nöqtə seç.','Başka bir nokta seç.','Pick a different point.'))
    glyph=`<line x1="${a}" y1="${b}" x2="${x}" y2="${y}" stroke="${tool?'white':'#82ffac'}" stroke-width="3" stroke-dasharray="${tool?'6 5':'none'}"/>${dot(start)}${dot(cursor)}`
    if(tool){
     const distance=OX.num(d,1)
     glyph+=`<text x="${Math.max(46,Math.min(554,(x+a)/2))}" y="${Math.max(26,(b+y)/2-12)}" text-anchor="middle" fill="#82ffac">${d.toFixed(1)}</text>`
     measurement=distance+' '+l('lövhə vahidi','tahta birimi','board units')
    }
    cancel()
   }
   paper.insertAdjacentHTML('beforeend',`<g font-size="23">${glyph}</g>`);count()
   if(measurement)result(measurement)
   motion(paper.lastChild,[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}])
  }
  undo.onclick=()=>{if(start)cancel();else{marks().at(-1)?.remove();count()}}
 }
if(id==='takip'){
  let list=[0]
  const symbols=['OX-01','OX-02','OX-03'],values=[[102.4,2.4],[51.5,1.5],[98,-2]]
  const data=i=>`<b>${symbols[i]}</b><span>${OX.num(values[i][0],2)}</span><span>${values[i][1]>0?'+':''}${OX.num(values[i][1],2)}</span>`
  function show(){
   many('.symbols button').forEach((el,i)=>{el.ariaPressed=String(list.includes(i));el.firstChild.textContent=list.includes(i)?'★':'☆'})
   one('.pinned .folio span').textContent='0'+list.length
   one('.listing').innerHTML=list.map(i=>`<div>${data(i)}<button aria-label="${l('Sil','Kaldır','Remove')} ${symbols[i]}">×</button></div>`).join('')||l('Siyahı boşdur. Ulduzla əlavə et.','Liste boş. Yıldızla ekle.','Empty list. Add a star.')
   many('.listing button').forEach((el,i)=>el.onclick=()=>{const removed=list.splice(i,1)[0];show();many('.symbols button')[removed].focus({preventScroll:true});result('− '+symbols[removed])})
   one('[data-do=swap]').disabled=list.length<2;one('[data-do=clear]').disabled=!list.length
   many('.listing>div').forEach((el,i)=>motion(el,[{translate:'0 -12px'},{translate:'0'}],300,i*45))
  }
  show()
  on('star',i=>{if(list.includes(i))return result(symbols[i]+' · '+l('Artıq siyahıdadır','Zaten listede','Already listed'));list.push(i);show();result('+ '+symbols[i])})
  on('swap',()=>{list.push(list.shift());show();result(list.map(i=>symbols[i]).join(' → '))})
  on('clear',()=>{list=[];show();result(l('Siyahı təmizləndi.','Liste temizlendi.','List cleared.'))})
  render=i=>{one('.sorting').innerHTML=(i?[1,0]:[0,1]).map(n=>`<div>${symbols[n]}<b>${(i?['+2.4%','+3%']:['+2.40','+1.50'])[n]}</b></div>`).join('');flip(one('.sorting'))}
 }
 if(id==='alistirma'){
  const range=one('#percent')
  function recalc(){
   const n=+range.value,left=100-n,back=left*n/100
   one('.rangeLabel output').textContent=n+'%'
   one('.budgetDial').style.setProperty('--fraction',n+'%')
   one('.budgetDial strong').textContent=left;one('.budgetDial span').textContent='−'+n
   many('.formula>*').forEach((el,i)=>el.textContent=[100,'−'+n,left,'+'+back.toFixed(2),(left+back).toFixed(2)][i])
   result(`${OX.num(left,0)} × ${n}% = ${OX.num(back,2)}. `+l('Başlanğıca çatmayan məbləğ','Başlangıca kalan fark','Gap to start')+' · '+OX.num(n*n/100,2))
  }
  range.oninput=()=>{recalc();press(buttons,[5,10,20].indexOf(+range.value));one('.explainStep').textContent=buttons.find(b=>b.ariaPressed==='true')?.dataset.copy||one('.result').textContent}
  render=i=>{range.value=[5,10,20][i];recalc()}
 }
 if(id==='stratejiler'){
  let plan=0,sequence=0
  function chooseRule(){
   press(many('[data-do=rule]'),plan)
   const ok=sequence||plan
   result((ok?'✓ ':'× ')+(plan?(sequence?'102 − 100 = 2':'101 − 100 = 1'):sequence?'+1 → +1':'+2 → −1')+' · '+(ok?l('Şərt ödənir','Koşul sağlandı','Rule met'):l('İkinci addım geri gedir','İkinci adım geriliyor','The second step falls')))
   motion(one('.tree .result'),[{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0)'}])
  }
  render=i=>{sequence=i;chooseRule()}
  on('rule',i=>{plan=i;chooseRule()})
 }
 if(id==='seviyeler'){
  const y=n=>240-(n-93)*14
  function inspect(focus=1){
   const lower=+one('#line0').value,upper=+one('#line1').value,levels=[lower,upper]
   const pts=[100,102,98,96,99,104,103,106,104].map((v,j)=>[j*48+16,y(v)])
   const val=levels[focus],extreme=focus?106:96
   const kind=val===extreme?l('Toxundu','Dokundu','Touched'):(focus?val<106:val>96)?l('Keçdi','Geçti','Crossed'):l('Çatmadı','Ulaşmadı','Not reached')
   many('.rulers label output').forEach((el,i)=>el.textContent=levels[i])
   one('.diagram svg').innerHTML=[lower,100,upper].map((v,j)=>`<path d="M0 ${y(v)} H424" stroke="${['#ffa193','#84938c','#81ffad'][j]}" stroke-width="2" stroke-dasharray="7 6"/><text x="432" y="${y(v)+6}" fill="white" font-size="17">${v}</text>`).join('')+`<polyline points="${pts.join(' ')}" stroke="#fff" stroke-width="3"/>`
   const lens=one('.lens'),x=focus?352:160
   lens.style.left=x/4.8+'%';lens.style.top=y(extreme)/2.7+'%'
   lens.innerHTML=`<svg viewBox="${x-33} ${y(extreme)-33} 66 66" fill="none">${one('.diagram svg').innerHTML}</svg>`
   result(`${val} · ${kind} · `+l('Uç dəyər','Uç değer','Extreme')+' '+extreme+' / Δ '+Math.abs(100-val))
  }
  many('.rulers input').forEach((el,i)=>el.oninput=()=>inspect(i))
  render=i=>{if(i!==1)one('#line'+(i/2)).value=i?106:96;inspect(i?1:0)}
 }
 if(id==='piyasalar')render=i=>fold(many('.exhibit'),i)
 if(id==='doviz'){
  let idx=0
  render=(i,value)=>{
   idx=i
   if(calm.matches)for(const a of stage.getAnimations({subtree:true}))a.cancel()
   const [a,b]=i?['USD','EUR']:['EUR','USD']
   one('.receipt strong').textContent=a+' / '+b
   many('.receipt b').forEach((el,j)=>el.textContent=[a,b,value][j])
   one('.converted').textContent=`100 ${a} ≈ ${(100*(i?1/1.085:1.085)).toFixed(2)} ${b}`
   motion(one('.receipt'),[{clipPath:'inset(0 0 85%)',translate:'0 -28px'},{clipPath:'inset(0)',translate:'0'}],660)
  }
  on('reverse',()=>select(1-idx,true))
 }
 if(id==='kripto')render=(i,value)=>{
  one('.token strong').textContent=[1,.1,.01][i]+' BTC'
  one('.coinValue').textContent=value
  one('.token').dataset.split=i
  many('.hundred i').forEach((cell,j)=>cell.classList.toggle('filled',j<100/10**i))
  motion(one('.nodes i'),[{scale:'0 1'},{scale:'1'}])
 }
 if(id==='hisse'){
  const range=one('#shares')
  function show(){
   const n=+range.value,total=+range.max
   one('.annual output').textContent=OX.num(n)+' / '+OX.num(total)
   one('.ownership strong').textContent=(n*100/total)+'%'
   many('.hundred i').forEach((cell,j)=>cell.classList.toggle('filled',j<n*100/total))
  }
  range.oninput=show
  render=i=>{range.max=i?2000:1000;range.step=i?20:10;range.value=[10,20,100][i];show();flip(one('.ownership strong'))}
 }
 on('mark',(i,el,els)=>{
  press(els,i)
  result(i?'✓ '+l('Düzdür. Sintetik nümunədən gələcək qiyməti bilmək olmur.','Doğru. Sentetik örnek gelecekteki fiyatı göstermez.','Correct. Synthetic data cannot tell us the next price.'):l('Bu, müşahidədir. Proqnozu tap.','Bu bir gözlem. Tahmini bul.','That is an observation. Find the prediction.'))
 })
 if(id==='bakiye'){
  const range=one('#debit')
  const show=()=>{
   const v=30-range.value
   one('.ledgerTop span').textContent=range.value;one('.books label output').textContent=range.value
   many('.ledgerRows strong').forEach((el,i)=>el.textContent=i?Math.max(0,v):v)
   one('.zero i').style.left=(50+v*1.55)+'%'
   result(l('İki göstəricinin fərqi','İki gösterge arasındaki fark','Difference between readouts')+' · '+Math.max(0,-v))
  }
  range.oninput=show;show()
  render=(i,v,active)=>{if(active){range.value=42;show()}many('.ledgerRows>div').forEach((el,j)=>el.classList.toggle('highlight',i===j))}
 }
 if(id==='sigorta'){
  function reveal(i,el,els){
   els.forEach((node,j)=>node.ariaExpanded=String(i===j))
   result(el.querySelector('span').textContent)
   motion(el.querySelector('span'),[{clipPath:'inset(0 0 100%)'},{clipPath:'inset(0)'}])
  }
  const clauses=many('.clause')
  clauses.forEach((el,i)=>el.onfocus=()=>reveal(i,el,clauses))
  on('clause',reveal)
 }
if(id==='odemeler')render=i=>fold(many('.methodLinks a'),i)
 on('unpack',(_,el)=>{
  const opened=one('.walletArt').classList.toggle('openLayers')
  el.ariaPressed=String(opened)
  el.textContent=opened?l('Qatları bağla','Katmanları kapat','Close layers'):l('Qatları aç','Katmanları aç','Unpack layers')
  result(opened?l('Görünən ad, giriş icazəsi və məxfi məlumat ayrı qatdır. Burada yalnız ad görünür.','Görünen ad, erişim izni ve özel bilgi ayrı katmanlardır. Burada sadece ad görünür.','Label, permission and private data are separate layers. This page shows the label only.'):'')
 })
 on('secret',(i,el,els)=>{
  press(els,i)
  const card=id==='kartlar'
  one('.identify p').textContent=i?'✓ '+(card?l('Kodun göndərilməsini istəyən mesaj təhlükəlidir.','Kodu isteyen mesaj tehlikelidir.','A request to send your code is unsafe.'):l('Bərpa ifadəsi məxfidir. Onu heç kimə vermə.','Kurtarma ifadesi gizlidir. Kimseyle paylaşma.','The recovery phrase is private. Never share it.')):l('Bu seçim məxfi məlumat istəmir. Yenidən sına.','Bu seçenek gizli bilgi istemiyor. Tekrar dene.','This option does not request a secret. Try again.')
  flip(one('.identify p'))
 })
 if(id==='aglar'){
  const ends=[0,0]
  function route(){
   const ok=ends[0]===ends[1]
   const paths=many('.tracks path')
   paths.forEach((p,i)=>{p.style.opacity=ends[0]===i?1:.25})
   const p=paths[ends[0]],d=p.getTotalLength()
   motion(p,[{strokeDasharray:d+' '+d,strokeDashoffset:d},{strokeDasharray:d+' '+d,strokeDashoffset:0}],780)
   one('.metro').classList.toggle('mismatch',!ok)
   result(ok?l('Etiketlər uyğundur. Bu yalnız məşqdir.','Etiketler aynı. Bu yalnızca bir alıştırma.','Labels match. This is only a lesson.'):l('Diqqət! Şəbəkələr fərqlidir. Xəttin kəsişməsi keçid demək deyil.','Dikkat! Ağlar farklı. Çizgilerin kesişmesi aktarma anlamına gelmez.','Caution! Networks differ. Crossing lines do not indicate a transfer.'))
  }
  ends.forEach((_,j)=>on('end'+j,(i,el,els)=>{ends[j]=i;press(els,i);route()}))
  route()
 }
 if(id==='destek'){
  const rows=[
   ['Vaxt intervalı','Zaman aralığı','Timeframe'],['Müddət','Süre','Duration'],['İzləmə siyahısı','İzleme listesi','Watchlist'],
   ['Açılış','Açılış','Open'],['Bağlanış','Kapanış','Close'],['Balans','Bakiye','Balance']
  ]
  const langs=['az','tr','en'],start=langs.indexOf(OX.format)
  const table=one('.phraseTable')
  function translate(idx){
   const order=[idx,...[0,1,2].filter(n=>n!==idx)]
   table.innerHTML='<div>'+order.map(k=>`<button aria-pressed="${k===idx}">${langs[k].toUpperCase()} ⇄</button>`).join('')+'</div>'+rows.map((row,i)=>`<div data-row="${i}">${order.map(k=>`<span lang="${langs[k]}">${row[k]}</span>`).join('')}</div>`).join('')
   many('.phraseTable button').forEach((el,i)=>el.onclick=()=>{translate(order[i]);one('.phraseTable button').focus({preventScroll:true});motion(table,[{translate:'0 18px'},{translate:'0'}])})
   search()
  }
  function search(){
   const q=normalize(one('#terms').value.trim())
   many('[data-row]').forEach((row,i)=>row.hidden=!normalize(rows[i].join(' ')).includes(q))
   result(one('[data-row]:not([hidden])')?'':OX.t('ui.no.results.try.another.word'))
  }
  translate(start)
  one('#terms').oninput=search
  render=(i,v,active)=>{if(active){one('#terms').value=rows[i][2];search()}}
 }
 if(id==='topluluk'){
  const graph=render
  render=(i,v,active)=>{graph(i,v,active);stage.dataset.speaker=i;motion(one('#deney .explainStep'),[{translate:(i?16:-16)+'px 0'},{translate:'0'}])}
 }
 if(id==='hakkinda')render=i=>{fold(many('.tourPages a'),i);one('.manifest').dataset.slide=i}
 select(0)
 // Preserve language switches and never put free-form text in the URL.
 const url=new URL(location.href)
 for(const section of ['choices','answers']){
  const key='ox_'+section,i=url.searchParams.get(key)
  if(i===null)continue
  if(/^\d$/.test(i)){
   if(section==='choices'&&buttons[i])select(+i)
   else if(section==='answers')many('.answers button')[i]?.click()
  }
  url.searchParams.delete(key)
 }
 if(url.href!==location.href)history.replaceState(null,'',url)
})()