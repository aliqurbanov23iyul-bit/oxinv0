// The hero line is decorative. Its shape is generated locally without price data.
function drawFlow(canvas){
  const ctx=canvas.getContext('2d')
  if(!ctx)return ()=>{}
  const pattern=Array.from({length:224},(_,i)=>Math.sin(i*.52)*.017+Math.cos(i*.235)*.031+Math.sin(i*1.146)*.018+Math.sin(i*7.97)*.009+Math.cos(i*4.41)*.019)
  return (time,progress)=>{
    const density=Math.min(devicePixelRatio,1.5)
    const w=Math.round(canvas.clientWidth*density),h=Math.round(canvas.clientHeight*density)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.clearRect(0,0,w,h)
    const area=ctx.createLinearGradient(0,h*.2,0,h*.82)
    area.addColorStop(0,'#27ec8335');area.addColorStop(.6,'#1ff47810');area.addColorStop(1,'#12ff6700')
    const gradient=ctx.createLinearGradient(0,0,w,0)
    ;['#2afa7533','#4ffb8bba','#0dcd6a45','#1df48477','#74ffa5','#1ee57e44'].forEach((c,i)=>gradient.addColorStop(i*.2,c))
    const path=new Path2D(),n=w<750?68:108
    const offset=(time*1.85+progress*27)%pattern.length
    const coords=[]
    for(let i=-2;i<=n+2;i++){
      const x=(i-offset%1)/n,j=(i+Math.floor(offset)+pattern.length)%pattern.length
      const y=.65-.346*x+.058*Math.sin(x*13+time*.3)+pattern[j]*(w<750?.55:1)-progress*.18
      coords.push([x*w,y*h])
      path.lineTo(x*w,y*h)
    }
    ctx.lineJoin='round';ctx.lineWidth=1.9*density;ctx.strokeStyle=gradient;ctx.stroke(path)
    const under=new Path2D(path)
    under.lineTo(w,h);under.lineTo(0,h);under.closePath()
    ctx.fillStyle=area;ctx.fill(under)
    const location=(.822+.062*Math.sin(time*.62))*n+2+offset%1
    const index=Math.floor(location)
    const [x,y]=coords[index].map((v,i)=>v+(location-index)*(coords[index+1][i]-v))
    ctx.beginPath();ctx.arc(x,y,9*density,0,7);ctx.fillStyle='#41ff9350';ctx.fill()
    ctx.beginPath();ctx.arc(x,y,4*density,0,7);ctx.fillStyle='#91ffb3';ctx.fill()
  }
}

// Sample the Natural Earth land mask once. Reproject only the visible hemisphere.
function createGlobe(canvas){
  const ctx=canvas.getContext('2d'),mask=new Image()
  if(!ctx)return ()=>{}
  const points=[]
  mask.onload=()=>{
    const map=document.createElement('canvas')
    map.width=720;map.height=360
    const c=map.getContext('2d')
    c.drawImage(mask,0,0,map.width,map.height)
    const data=c.getImageData(0,0,720,360).data
    for(let y=1;y<360;y+=3){
      const lat=(180-y)*Math.PI/360,r=Math.cos(lat)
      for(let x=0;x<720;x+=3.2/r){
        if(data[(y*720+Math.floor(x))*4+3]<80)continue
        const lon=(x-360)*Math.PI/360
        points.push([Math.sin(lon)*r,Math.sin(lat),Math.cos(lon)*r])
      }
    }
    invalidate()
  }
  mask.onerror=()=>{canvas.hidden=true}
  mask.src='/assets/land.svg'
  return angle=>{
    const w=Math.min(1800,Math.round(canvas.clientWidth*1.35)),r=w/2
    if(canvas.width!==w){canvas.width=w;canvas.height=w}
    ctx.clearRect(0,0,w,w)
    const c=Math.cos(angle),s=Math.sin(angle)
    ctx.fillStyle='#74ffbb'
    for(const [x,y,z] of points){
      const depth=c*z-s*x
      if(depth<0||y<-.46)continue
      const d=r*(.0035+depth*.0014)
      ctx.globalAlpha=.27+.51*depth
      ctx.fillRect(r*(1+x*c+z*s),r*(1-y),d,d)
    }
    ctx.globalAlpha=.34;ctx.strokeStyle='#90ffcd';ctx.lineWidth=1
    for(let i=0;i<4;i++){
      ctx.beginPath();ctx.ellipse(r,r,r*.999,r*(.19+i*.18),-.14,0,7);ctx.stroke()
    }
    ctx.globalAlpha=1
  }
}
function installMotion(){
  const bars=[75,55,27,46,36,29,18,26,9,-8,-17]
  $('.chartBars').innerHTML=bars.map(y=>'<i style="--shift:'+y/.54+'%"></i>').join('')
  const columns=all('.chartBars i')
  const heroLine=drawFlow($('#flow'))
  all('.chips a').forEach((a,i)=>a.style.setProperty('--delay',(.44+.055*i)+'s'))
  const names=['piyasalar','layers','clock','trend','platform','kesif','ozellikler','odemeler','trend','bank','egitim','layers']
  $('.tiles').innerHTML=names.map((name,i)=>'<i style="--delay:-'+(i*1.32%5)+'s">'+icon(name)+'</i>').join('')
  $('.expertGraph').innerHTML=spark(141,36,'#41f87b',true)
  $('.avatars').innerHTML=[0,3,1,4,5,6,7,8].map((i,k)=>'<i style="--face:'+i%3*50+'% '+Math.floor(i/3)*50+'%;--delay:-'+k*.47+'s"></i>').join('')
  const statement=$('.statement')
  statement.innerHTML=statement.textContent.split(' ').map(w=>'<span>'+w+'</span>').join(' ')
  const words=all('.statement span'),photos=all('.avatars i')
  const deck=$('.payDeck'),payments=all('.payDeck li'),community=$('.community'),planet=$('.planet')
  const panels=all('.panel,.features article')
  let coins,percent,globe,prevGlobe=-1
  payments.forEach((el,i)=>el.style.setProperty('--delay',-i*.48+'s'))
  return (t,h,motion,heroRect)=>{
    let loop=false
    const progress=r=>motion?clamp((h-r.top)/(h+r.height)):.5
    // Measure geometry together, before changing transforms or text styles.
    const sr=statement.getBoundingClientRect()
    const bounds=panels.map(el=>el.getBoundingClientRect())
    const d=deck.getBoundingClientRect(),r=community.getBoundingClientRect()
    if(heroRect.bottom>0){
      const p=motion?clamp(-heroRect.top/heroRect.height):0
      portrait.style.transform='translate('+(innerWidth<=740?-51:-47)+'%,'+p*19+'%) scale('+(1+p*.21)+')'
      columns.forEach((bar,i)=>{
        bar.style.transform='translateY('+((bars[i]-p*(11+9*(i%3))+1.6*Math.sin(i+t*.83))/.54)+'%) skewY(-16deg)'
      })
      heroLine(t,p)
      loop=true
    }
    if(sr.bottom>0&&sr.top<h)words.forEach((word,i)=>{
      const delta=(progress(sr)-.12)*1.54-i/words.length
      word.style.color=!motion||delta>.13?'white':delta>0?'#7df78c':'#777c78'
    })
    const coinCanvas=$('#coins'),percentCanvas=$('#percent')
    for(let i=0;i<panels.length;i++){
      const el=panels[i],r=bounds[i]
      if(r.top>h||r.bottom<0)continue
      const p=progress(r)
      el.style.setProperty('--turn',((p-.5)*22).toFixed(2))
      el.style.setProperty('--lift',((.5-p)*23).toFixed(2))
      el.style.translate='0 '+(Math.pow(clamp(1-p*3),2)*(el.offsetLeft>innerWidth*.4?105:56))+'px'
      if(el.contains(coinCanvas)){
        coins??=scene(coinCanvas,'coins')
        coins(.12+.14*Math.cos(t),.37*Math.sin(t*.72)+(p-.5)*1.45,.08+(p-.5)*.65,.82+.08*Math.sin(p*3.14))
        loop=true
      }
      if(el.contains(percentCanvas)){
        percent??=scene(percentCanvas,'percent')
        percent(-.06+.24*Math.cos(t*.76),.42*Math.sin(t*.94)+p*1.7-.85,.28-p*.59,.91)
        loop=true
      }
    }
    if(d.top<h&&d.bottom>0){
      const p=progress(d)
      payments.forEach((el,i)=>{
        const tilt=innerWidth<741?12:35
        el.style.setProperty('--angle',tilt+Math.cos(p*4+i*.22)*tilt*.54)
        el.style.setProperty('--offset',(1-clamp(p*3.1-i*.08))*38)
      })
    }
    if(r.top<h&&r.bottom>0){
      const p=progress(r)
      planet.style.transform='rotate(-14deg) translateY('+((.5-p)*8)+'%)'
      photos.forEach((el,i)=>el.style.transform='translateY('+Math.pow(clamp(1-p*2.5+i*.04),2)*120+'%)')
      globe??=createGlobe($('#globe'))
      if(!motion||Math.abs(t-prevGlobe)>.054){globe(-1.4+p*1.8+t*.036);prevGlobe=t}
      loop=true
    }
    return loop
  }
}