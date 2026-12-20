// Software path for OXINVO's three metallic objects. The input is the same
// interleaved mesh as WebGL. Depth, rotation and lighting follow scenes.js.
function softwareSolid(vertices){
  const mesh=new Float32Array(vertices)
  const projected=new Float32Array(18)
  let image,depth,normals,material

  function smooth(t){
    if(t<=0)return 0
    if(t>=1)return 1
    return t*t*(3-2*t)
  }
  function strip(v,w){return 1-smooth(Math.abs(v)/w)}

  // Evaluate the environment and highlights only for the nearest surface.
  function shade(w,h,radius){
    const rgba=image.data
    for(let row=0,p=0;row<h;row++){
      const y=(h/2-row-.5)/radius
      for(let col=0;col<w;col++,p++){
        const d=depth[p]
        if(d===-Infinity)continue
        const invW=1+d*.165
        const px=(col+.5-w/2)/(radius*invW),py=y/invW,pz=d/invW
        let nx=normals[p*3],ny=normals[p*3+1],nz=normals[p*3+2]
        const unit=1/Math.sqrt(nx*nx+ny*ny+nz*nz||1)
        nx*=unit;ny*=unit;nz*=unit
        const vz=6-pz
        const view=1/Math.sqrt(px*px+py*py+vz*vz)
        const nv=(-nx*px-ny*py+nz*vz)*view
        const rx=2*nv*nx+px*view,ry=2*nv*ny+py*view,rz=2*nv*nz-vz*view
        const e=ry+.26*Math.sin(4*rx)+.14*px
        const key=.6*smooth((e-.13)/.69)+.91*strip(e+.39,.2)+.52*strip(e-.25,.05)
        const rim=strip(rx-.77,.35)
        let red=.028+.8*key+.09*rim,green=.048+.88*key+.54*rim,blue=.042+.84*key+.28*rim
        if(material[p]===4){
          const diffuse=.16+Math.max(0,(-.4*nx+.72*ny+.6*nz)/Math.sqrt(1.0384))*.65+green*.54
          red=.01*diffuse+red*.28
          green=.88*diffuse+green*.28
          blue=.43*diffuse+blue*.28
        }
        const edge=1-Math.abs(nv),f=edge*edge*edge
        const light=Math.max(0,(-.6*rx+.6*ry+.48*rz)/Math.sqrt(.9504))
        const l2=light*light,l4=l2*l2,l8=l4*l4,l16=l8*l8
        const spec=.73*l16*l16*l8
        const k=4*p
        rgba[k]=255*(red+.38*f+spec)
        rgba[k+1]=255*(green+.65*f+spec)
        rgba[k+2]=255*(blue+.5*f+spec)
        rgba[k+3]=255
      }
    }
  }

  // Smooth silhouettes only. Use the unmodified depth mask so coverage
  // does not spread from one pixel into the next or darken the background.
  function softenEdges(w,h){
    const rgba=image.data
    for(let row=1;row<h-1;row++){
      for(let p=row*w+1,end=p+w-2;p<end;p++){
        const filled=depth[p]!==-Infinity
        const count=Number(depth[p-1]!==-Infinity)+Number(depth[p+1]!==-Infinity)
          +Number(depth[p-w]!==-Infinity)+Number(depth[p+w]!==-Infinity)
        if(filled){
          if(count!==4)rgba[p*4+3]=127+32*count
        }else if(count){
          const next=depth[p-1]!==-Infinity?p-1:depth[p+1]!==-Infinity?p+1:depth[p-w]!==-Infinity?p-w:p+w
          const dst=p*4,src=next*4
          rgba[dst]=rgba[src];rgba[dst+1]=rgba[src+1];rgba[dst+2]=rgba[src+2]
          rgba[dst+3]=32*count
        }
      }
    }
  }

  // Pixel-centre barycentric coverage, with a depth buffer for interlocking
  // rings, the coin rims and both sides of the hollow percent symbol.
  function triangle(w,h,kind){
    const v=projected
    const x0=v[0],y0=v[1],x1=v[6],y1=v[7],x2=v[12],y2=v[13]
    const dx1=x1-x0,dy1=y1-y0,dx2=x2-x0,dy2=y2-y0
    const det=dx1*dy2-dy1*dx2
    if(Math.abs(det)<.00001)return
    const left=Math.max(0,Math.ceil(Math.min(x0,x1,x2)-.5))
    const right=Math.min(w-1,Math.floor(Math.max(x0,x1,x2)-.5))
    const top=Math.max(0,Math.ceil(Math.min(y0,y1,y2)-.5))
    const bottom=Math.min(h-1,Math.floor(Math.max(y0,y1,y2)-.5))
    if(right<left||bottom<top)return
    const du=dy2/det,dv=-dy1/det
    for(let row=top;row<=bottom;row++){
      let u=((left+.5-x0)*dy2-(row+.5-y0)*dx2)/det
      let t=((row+.5-y0)*dx1-(left+.5-x0)*dy1)/det
      for(let col=left,p=row*w+left;col<=right;col++,p++,u+=du,t+=dv){
        const a=1-u-t
        if(u<-.00001||t<-.00001||a<-.00001)continue
        const z=a*v[2]+u*v[8]+t*v[14]
        if(z<=depth[p])continue
        depth[p]=z;material[p]=kind
        normals[p*3]=a*v[3]+u*v[9]+t*v[15]
        normals[p*3+1]=a*v[4]+u*v[10]+t*v[16]
        normals[p*3+2]=a*v[5]+u*v[11]+t*v[17]
      }
    }
  }

  return (ctx,w,h,radius,x,y,z)=>{
    if(!image||image.width!==w||image.height!==h){
      image=ctx.createImageData(w,h)
      depth=new Float32Array(w*h)
      normals=new Float32Array(w*h*3)
      material=new Uint8Array(w*h)
    }
    depth.fill(-Infinity)
    image.data.fill(0)
    const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z)
    // Rz * Ry * Rx, as in the vertex shader.
    const a=cz*cy,b=cz*sy*sx-sz*cx,c=cz*sy*cx+sz*sx
    const d=sz*cy,e=sz*sy*sx+cz*cx,f=sz*sy*cx-cz*sx
    const g=-sy,j=cy*sx,k=cy*cx
    for(let start=0;start<mesh.length;start+=27){
      for(let i=start,m=0;m<18;i+=9,m+=6){
        const u=mesh[i],v=mesh[i+1],q=mesh[i+2]
        const nx=mesh[i+3],ny=mesh[i+4],nz=mesh[i+5]
        const pz=g*u+j*v+k*q,invW=1/(1-.165*pz)
        projected[m]=w/2+radius*invW*(a*u+b*v+c*q)
        projected[m+1]=h/2-radius*invW*(d*u+e*v+f*q)
        projected[m+2]=pz*invW
        projected[m+3]=(a*nx+b*ny+c*nz)*invW
        projected[m+4]=(d*nx+e*ny+f*nz)*invW
        projected[m+5]=(g*nx+j*ny+k*nz)*invW
      }
      triangle(w,h,mesh[start+6])
    }
    shade(w,h,radius)
    softenEdges(w,h)
    ctx.putImageData(image,0,0)
  }
}

// Use the same local script on a worker when available. Keep at most one
// frame in flight and one target pose, so scrolling cannot build up a queue.
const solidScript=typeof document==='object'?document.currentScript?.src:null
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  const surface=new OffscreenCanvas(1,1)
  const ctx=surface.getContext('2d',{willReadFrequently:true})
  let paint
  self.onmessage=({data})=>{
    if(data.mesh){paint=softwareSolid(data.mesh);return}
    const [w,h]=data.pose
    if(surface.width!==w||surface.height!==h){surface.width=w;surface.height=h}
    paint(ctx,...data.pose)
    const frame=surface.transferToImageBitmap()
    self.postMessage(frame,[frame])
  }
}

function solidPainter(ctx,makeMesh){
  if(!solidScript||typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||
     !OffscreenCanvas.prototype.transferToImageBitmap||location.protocol==='file:'){
    const draw=softwareSolid(makeMesh())
    return (...pose)=>{draw(ctx,...pose);if(ctx.canvas)ctx.canvas.dataset.rendered='2d'}
  }
  let worker,draw,busy=false,pending=null,latest=null
  function send(pose){
    busy=true
    worker.postMessage({pose})
  }
  function local(){
    worker?.terminate()
    worker=null
    draw=softwareSolid(makeMesh())
    if(latest){draw(ctx,...latest);ctx.canvas.dataset.rendered='2d'}
  }
  try{
    worker=new Worker(solidScript)
    worker.onerror=local
    worker.onmessage=({data:frame})=>{
      if(frame.width===ctx.canvas.width&&frame.height===ctx.canvas.height){
        ctx.clearRect(0,0,frame.width,frame.height)
        ctx.drawImage(frame,0,0)
        if(!ctx.canvas.dataset.rendered)ctx.canvas.dataset.rendered='2d'
      }
      frame.close()
      busy=false
      if(pending){send(pending);pending=null}
    }
    const mesh=new Float32Array(makeMesh())
    worker.postMessage({mesh},[mesh.buffer])
  }catch{local()}
  return (...pose)=>{
    latest=pose
    if(draw)draw(ctx,...pose)
    else if(busy)pending=pose
    else send(pose)
  }
}