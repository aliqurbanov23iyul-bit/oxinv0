/* The pages are pre-rendered. Interactions here never send or persist student input. */
;(()=>{
 const one=s=>document.querySelector(s),many=s=>[...document.querySelectorAll(s)]
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 const course=one('.course'),filter=one('#faqFilter'),product=one('.product'),anatomy=one('.anatomy')
 const artwork=many('.heroVisual,.spotlights>a,.workshop,.reading,.offer')
 const visibility=new IntersectionObserver(entries=>{
   for(const {target,isIntersecting} of entries){
     target.classList.toggle('inFrame',isIntersecting)
     if(isIntersecting)target.classList.add('seen')
   }
 })
 artwork.forEach(el=>visibility.observe(el))
 if(filter)filter.oninput=()=>{
   const normalize=s=>s.toLocaleLowerCase(OX.format).normalize('NFD').replace(/\p{M}/gu,'').replaceAll('ı','i')
   for(const row of many('.faqGroup details'))row.hidden=!normalize(row.textContent).includes(normalize(filter.value.trim()))
   for(const section of many('.faqGroup'))section.hidden=!section.querySelector('details:not([hidden])')
   const n=many('.faqGroup details:not([hidden])').length
   one('#faqCount').textContent=n?OX.count(n,'question'):OX.t('ui.no.results.try.another.word')
 }
 let pending=false
 function update(){
   pending=false
   if(course){
     const y=course.getBoundingClientRect()
     const progress=Math.min(1,Math.max(0,-y.top/Math.max(1,y.height-innerHeight)))
     one('.progressTrack i').style.transform='scaleX('+progress+')'
   }
   if(product){
     const box=product.getBoundingClientRect()
     if(box.bottom>0&&box.top<innerHeight)product.style.setProperty('--spin',calm.matches?0:Math.max(-1,Math.min(1,(innerHeight*.45-box.top-box.height/2)/box.height)))
   }
   if(anatomy){
     const chapters=many('.chapters article')
     const phase=calm.matches?2:Math.max(0,chapters.findLastIndex(el=>el.getBoundingClientRect().top<innerHeight*.58))
     anatomy.dataset.phase=phase
     chapters.forEach((el,i)=>el.classList.toggle('current',i===phase))
   }
 }
 function schedule(){if(!pending){pending=true;requestAnimationFrame(update)}}
 if(course||product){
   for(const evt of ['resize','scroll','pageshow'])addEventListener(evt,schedule,{passive:true})
   calm.addEventListener('change',schedule)
   document.fonts.ready.then(schedule)
 }
 if(!course)return
 const id=course.dataset.page
 const green='#65ffaf',rose='#ff8598'
 const svg=body=>'<svg viewBox="0 0 340 184" fill="none">'+body+'</svg>'
 const text=(x,y,label,ink='white')=>`<text x="${x}" y="${y}" fill="${ink}" text-anchor="middle">${label}</text>`
 const path=(points,color=green)=>`<polyline pathLength="1" stroke="${color}" stroke-linejoin="round" stroke-width="3" points="${points}"/>`
 function bars(i){
   let rows=[[100,102,97,101],[101,102,98,99],[99,103,98,102],[102,104,100,101],[101,103,100,102]]
   if(id==='mumlar')rows=[[100,102,99,101],[101,103,100,102],[102,103,100,101],[101,105,100,104],[104,104,101,102]]
   if(id==='topluluk')rows=[[100,101,99,100],[100,104,99,100],[100,101,99,100],[100,104,99,100],[100,101,99,100]]
   if(id==='zaman'&&i===1||id==='mumlar'&&i!==2)rows=[[rows[0][0],Math.max(...rows.map(r=>r[1])),Math.min(...rows.map(r=>r[2])),rows.at(-1)[3]]]
   const y=v=>151-(v-97)*17
   const x=j=>rows.length===1?154:42+62*j
   const line=rows.map((r,j)=>x(j)+','+y(r[3])).join(' ')
   if(id==='araclar'&&i===1||id==='topluluk'&&i===0)return svg('<polygon fill="#65ffaf20" points="42,155 '+line+' 290,155"/>'+path(line)+text(169,178,'Close'))
   return svg(rows.map(([o,h,l,c],j)=>{
     const col=c>=o?green:rose,w=rows.length===1?54:24
     return `<g class="barBody" style="--n:${j}"><path d="M${x(j)} ${y(h)}V${y(l)}" stroke="${col}" stroke-width="3" opacity="${id==='mumlar'&&i===0?.16:1}"/><rect x="${x(j)-w/2}" y="${y(Math.max(o,c))}" width="${w}" height="${Math.max(2,Math.abs(y(o)-y(c)))}" fill="${col}" rx="3"/>${rows.length===1?text(224,y(h)+6,h)+text(224,y(l)+6,l)+text(91,y(o)+5,o)+text(91,y(c)+5,c):text(x(j),179,'09:0'+j)}</g>`
   }).join(''))
 }
 function plot(values,min,max){
   const pts=values.map((v,j)=>[30+280*j/Math.max(1,values.length-1),144-103*(v-min)/(max-min)])
   return svg(path(pts.join(' '))+pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="${green}"/>`+text(x,y-15,values[i])).join(''))
 }
 function project(i){
   if(['araclar','zaman','mumlar','topluluk'].includes(id))return bars(i)
   if(id==='ornek'){
     const a=[100,103,101.5].slice(0,i+1)
     const pts=a.map((v,j)=>[32+j*137,146-35*(v-100)])
     return svg('<polygon fill="#60ff9d18" points="32,150 '+pts.join(' ')+' '+pts.at(-1)[0]+',150"/>'+path(pts.join(' '))+pts.map(([x,y],j)=>text(x,176,'09:0'+j)+text(x,y-13,a[j])+`<circle cx="${x}" cy="${y}" r="5" fill="white"/>`).join(''))
   }
   if(id==='alistirma'){const n=[5,10,20][i];return plot([100,100-n,100-n*n/100],80,100)}
   if(id==='stratejiler')return plot(i?[100,101,102]:[100,102,101],100,102)
   if(id==='kavramlar')return plot(i?[100,103,98,100]:[100,100],98,103)
   if(id==='bakiye')return plot([30,i?0:-12],-12,30)
   if(id==='sure')return plot([100,100.4,99.8].slice(0,i+1),99.8,100.4)
   if(id==='seviyeler')return svg([96,100,106].map((v,j)=>`<g opacity="${i===j?1:.43}"><path stroke="${[rose,'white',green][j]}" stroke-width="2" stroke-dasharray="6 4" d="M8 ${161-(v-96)*14}H211"/>${text(273,166-(v-96)*14,['Stop Loss','Entry','Take Profit'][j])}</g>`).join(''))
   if(id==='hisse')return svg(Array.from({length:100},(_,j)=>`<rect width="14" height="14" rx="2" x="${82+j%10*18}" y="${3+Math.floor(j/10)*18}" fill="${j<(i===2?5:1)?green:'#43574f'}"/>`).join(''))
   const lines={
    doviz:['1 EUR = 1.0850 USD','1 USD ≈ 0.9217 EUR'],kripto:['1 × 64,000','0.1 × 64,000','0.01 × 64,000'],
    emtia:['1 kg · Δ 0.20','10 kg · Δ 2.00','100 kg · Δ 20.00'],piyasalar:['Currency pair','Fraction','Shares','Weight'],
    takip:['OX-02   +1.50','OX-01   +2.4%'],platform:['Demo account','Synthetic chart','Duration'],demo:['Demo account','Duration','Ready to open'],
    destek:['Timeframe','Duration','Watchlist'],deneyim:['Local practice','Preview only','Session history'],
    risk:['Synthetic data','No execution','Sample only'],hakkinda:['Markets','Education','Demo terminal'],
    sigorta:['Provider','Coverage','Effective date'],odemeler:['Wallet','Network','Card'],cuzdan:['Google Pay','Binance Pay'],aglar:['Tether','Tether'],kartlar:['No records','No records','No records']
   }
   const comparison={
     takip:[[['OX-01',2.4,80],['OX-02',1.5,50]],[['OX-02','3%',100],['OX-01','2.4%',80]]],
     emtia:[1,10,100].map(n=>[['A · '+n+' kg',(2.4*n).toFixed(2),n*12/13],['B · '+n+' kg',(2.6*n).toFixed(2),n]]),
     kripto:[1,.1,.01].map(n=>[['BTC',n,n*100],['Sample units',(64000*n).toLocaleString('en-US'),n*100]]),
     doviz:[[['EUR','1.0000',92.17],['USD','1.0850',100]],[['USD','1.0000',100],['EUR','0.9217',92.17]]]
   }[id]
   if(comparison)return '<div class="abacus">'+comparison[i].map(([name,val,w])=>'<div>'+name+'<b>'+val+'</b><span><i style="--measure:'+w+'%"></i></span></div>').join('')+'</div>'
   if(['demo','platform'].includes(id))return '<div class="actionSample">'+lines[id][i]+svg(path('0,134 43,97 75,136 121,72 169,104 202,59 249,88 280,34 325,65'))+'</div>'
   return '<div class="readingLine">'+lines[id][i]+'</div><div class="stepMeter">'+many('.choices button').map((_,j)=>'<i class="'+(j===i?'on':'')+'"></i>').join('')+'</div>'
 }
 const buttons=many('.choices button'),notes=many('.paper textarea')
 function select(i,focus=false){
   buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
   one('.explainStep').textContent=buttons[i].dataset.copy
   if(notes.length){if(focus)notes[i].focus();return}
   one('.display strong').textContent=buttons[i].dataset.num
   one('.projection').innerHTML=project(i)
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i,true))
 select(0)
 notes.forEach((el,i)=>el.onfocus=()=>select(i))
 if(notes.length)one('.clearNotes').onclick=()=>{notes.forEach(el=>el.value='');select(0,true)}
 many('.answers button').forEach(b=>b.onclick=()=>{
   many('.answers button').forEach(a=>a.setAttribute('aria-pressed',a===b))
   const correct=b.dataset.right==='true'
   one('.answers p').textContent=(correct?(OX.t('ui.correct')+" "):(OX.t('ui.try.again')+" "))+one('.answers').dataset.reason
   course.classList.toggle('solved',correct)
 })
})()
// Transfer only the selected option numbers, never free-form journal notes.
;(()=>{
 if(!document.querySelector('.course'))return
 const url=new URL(location.href)
 let changed=false
 for(const section of ['choices','answers']){
  const key='ox_'+section
  if(!url.searchParams.has(key))continue
  const i=url.searchParams.get(key)
  if(/^\d$/.test(i))document.querySelectorAll('.course .'+section+' button')[Number(i)]?.click()
  url.searchParams.delete(key)
  changed=true
 }
 if(changed)history.replaceState(null,'',url)
})()