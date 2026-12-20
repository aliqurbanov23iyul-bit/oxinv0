// Fixed English display layer. Never pass the site locale to these drawings. The values do not come from a market data feed.
const instruments = [
  ['EUR/USD','€','#285ce7','1.0842'],['Bitcoin','₿','#ff961b','64,281.50'],
  ['Gold','Au','#c99332','2,364.10'],['Pound','£','#8552db','1.2654']
]
function samples(seed,count){
  let v=.3, points=[]
  for(let i=0;i<count;i++){
    seed=seed*16807%2147483647
    v+=.54/count+.13*(seed/2147483647-.5)+.034*Math.cos(i*.5)
    points.push(v)
  }
  const lo=Math.min(...points),hi=Math.max(...points)
  return points.map(n=>(n-lo)/(hi-lo))
}
function ringMesh(){
  const data=[]
  function shape(kind,fn,n,m){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])
        data.push(...fn((i+a)*Math.PI*2/n,(j+b)*Math.PI*2/m),kind,0,0)
  }
  for(let k=0;k<2;k++){
    shape(3+k,(u,v)=>{
      const c=Math.cos(u),s=Math.sin(u),cv=Math.cos(v),sv=Math.sin(v),r=.57+.17*cv
      return k?[r*c+.36,.17*sv,r*s,c*cv,sv,s*cv]:[r*c-.36,r*s,.17*sv,c*cv,s*cv,sv]
    },100,40)
  }
  for(const [x,y,z,r] of [[.76,.68,-.32,.18],[-.66,-.74,.35,.105],[.4,-.8,.12,.23]]){
    shape(4,(u,v)=>{
      const i=Math.cos(u)*Math.sin(v/2),j=Math.sin(u)*Math.sin(v/2),k=Math.cos(v/2)
      return [x+r*i,y+r*j,z+r*k,i,j,k]
    },32,20)
  }
  return data
}

// Lathed, bevelled solids. Each profile runs from the front face to the back.
function emblemMesh(kind){
  const data=[]
  function solid(profile,material,pose){
    const sample=(i,j)=>{
      const [r,z,angle]=profile[i],t=j*Math.PI/48
      const c=Math.cos(t),s=Math.sin(t)
      const rotate=(x,y,z,offset)=>{
        const [a,b,dx,dy,dz]=pose
        const u=y*Math.cos(a)-z*Math.sin(a),v=y*Math.sin(a)+z*Math.cos(a)
        return [x*Math.cos(b)-u*Math.sin(b)+dx*offset,x*Math.sin(b)+u*Math.cos(b)+dy*offset,v+dz*offset]
      }
      return [...rotate(c*r,s*r,z,1),...rotate(c*Math.cos(angle),s*Math.cos(angle),Math.sin(angle),0),material,0,0]
    }
    for(let i=0;i<profile.length-1;i++)for(let j=0;j<96;j++){
      const a=sample(i,j),b=sample(i,j+1),c=sample(i+1,j),d=sample(i+1,j+1)
      data.push(...a,...b,...c,...c,...b,...d)
    }
  }
  const edge=[[0,.089,1.57],[.48,.089,1.57],[.5,.081,.9],[.52,.118,1.2],[.56,.12,1.57],[.59,.11,.72],[.6,.085,0],[.6,-.085,0],[.59,-.11,-.72],[.56,-.12,-1.57],[0,-.12,-1.57]]
  if(kind==='coins'){
    for(let i=0;i<3;i++)solid(edge,3,[-1.32,.09*i,i*.066-.06,-.83+.25*i,0])
    solid(edge,3,[-.55,-.48,-.05,.44,0])
    // Raised face detailing.
    solid([[0,.09,1.57],[.25,.09,1.57],[.28,.145,.9],[.32,.145,1.57],[.35,.09,.55]],4,[-.55,-.48,-.05,.44,0])
  }else{
    const ring=[[.136,.08,3.14],[.15,.12,2.25],[.18,.135,1.7],[.29,.135,1.46],[.34,.11,.65],[.35,.07,0],[.35,-.07,0],[.33,-.12,-.66],[.29,-.135,-1.57],[.16,-.135,-1.57],[.136,-.08,-3.14],[.136,.08,-3.14]]
    for(const i of [-1,1])solid(ring,4,[0,0,i*.49,-i*.45,0])
    solid([[0,.925,1.57],[.074,.92,1.2],[.115,.89,.66],[.132,.83,0],[.132,-.83,0],[.115,-.89,-.66],[.074,-.92,-1.2],[0,-.925,-1.57]],4,[Math.PI/2,-.58,0,0,0])
  }
  return data
}
const vertexShader=`
attribute vec3 p,n,info;
uniform vec3 rotation;
uniform vec2 scale;
varying vec3 normal,pos,meta;
void main(){
  vec3 c=cos(rotation),s=sin(rotation);
  mat3 model=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.)*
    mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y)*
    mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
  normal=model*n; pos=model*p; meta=info;
  gl_Position=vec4(pos.xy*scale,-pos.z*.35,1.-pos.z*.165);
}`
const fragmentShader=`
precision highp float;
varying vec3 normal,pos,meta;
float strip(float v,float w){return 1.-smoothstep(0.,w,abs(v));}
void main(){
  vec3 N=normalize(normal),V=normalize(vec3(0.,0.,6.)-pos),R=reflect(-V,N);
  float f=pow(1.-abs(dot(N,V)),3.);
  vec3 color;
  {
    float e=R.y+.26*sin(4.*R.x)+.14*pos.x;
    vec3 env=vec3(.028,.048,.042)+vec3(.8,.88,.84)*(.6*smoothstep(.13,.82,e)+.91*strip(e+.39,.2)+.52*strip(e-.25,.05));
    env+=vec3(.09,.54,.28)*strip(R.x-.77,.35);
    if(meta.x<3.5)color=env;
    else color=vec3(.01,.88,.43)*(.16+max(0.,dot(N,normalize(vec3(-.4,.72,.6))))*.65+env.g*.54)+env*.28;
    color+=vec3(.38,.65,.5)*f+vec3(.73)*pow(max(0.,dot(R,normalize(vec3(-.6,.6,.48)))),40.);
  }
  gl_FragColor=vec4(color,1.);
}`
function scene(canvas,sculpture=true){
  const geometry=()=>typeof sculpture==='string'?emblemMesh(sculpture):ringMesh()
  let rasterize
  let gl,rotation,scale,program,count
  // A WebGL canvas cannot acquire a 2D context. Keep its attributes when switching.
  function fallback(){
    if(gl){
      const replacement=canvas.cloneNode(false)
      canvas.replaceWith(replacement)
      canvas=replacement
    }
    gl=null
    canvas.dataset.renderer='2d'
    delete canvas.dataset.rendered
  }
  function init(){
    if(!gl)return
    program=gl.createProgram()
    for(const [type,source] of [[gl.VERTEX_SHADER,vertexShader],[gl.FRAGMENT_SHADER,fragmentShader]]){
      const shader=gl.createShader(type)
      gl.shaderSource(shader,source);gl.compileShader(shader)
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
      gl.attachShader(program,shader);gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
    gl.useProgram(program)
    rotation=gl.getUniformLocation(program,'rotation')
    scale=gl.getUniformLocation(program,'scale')
    gl.enable(gl.DEPTH_TEST)
    const vertices=new Float32Array(geometry())
    count=vertices.length/9
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW)
    ;['p','n','info'].forEach((name,i)=>{
      const attr=gl.getAttribLocation(program,name)
      gl.enableVertexAttribArray(attr);gl.vertexAttribPointer(attr,3,gl.FLOAT,false,36,i*12)
    })
  }
  try{
    gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true})
    if(gl){
      init()
      canvas.dataset.renderer='webgl'
      canvas.addEventListener('webglcontextlost',()=>{
        if(gl){fallback();invalidate()}
      },{once:true})
    }else fallback()
  }catch{fallback()}
  return function draw(x,y,z,zoom){
    let density=Math.min(devicePixelRatio+0.5,innerWidth<740?2:1.75)
    if(!gl){
      // Bound software frame memory and pixel work independently of device DPR.
      const limit=sculpture===true?440000:240000
      density=Math.min(density,Math.sqrt(limit/(canvas.clientWidth*canvas.clientHeight)))
    }
    const w=Math.round(canvas.clientWidth*density),h=Math.round(canvas.clientHeight*density)
    if(!w||!h)return
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const radius=Math.min(h,w)*.5*zoom
    if(!gl){
      const c=canvas.getContext('2d')
      if(!c)return
      rasterize??=solidPainter(c,geometry)
      rasterize(w,h,radius,x,y,z)
      return
    }
    try{
      gl.viewport(0,0,w,h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      gl.uniform3f(rotation,x,y,z)
      gl.uniform2f(scale,2*radius/w,2*radius/h)
      gl.drawArrays(gl.TRIANGLES,0,count)
      if(!gl.isContextLost()&&!canvas.dataset.rendered)canvas.dataset.rendered='webgl'
    }catch{fallback();draw(x,y,z,zoom)}
  }
}