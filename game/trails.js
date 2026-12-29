import * as T from 'three'

// Keep the swipe in screen space while the camera and ball move in world space.
export function gesture(canvas){
 const c=canvas.getContext('2d')
 let fade
 function clear(){
   fade?.cancel()
   c.clearRect(0,0,innerWidth,innerHeight)
 }
 function resize(){
   const d=Math.min(2,devicePixelRatio)
   canvas.width=innerWidth*d;canvas.height=innerHeight*d
   c.setTransform(d,0,0,d,0,0)
 }
 function paint({x,y,origin,points}){
   clear()
   const end=points.at(-1)
   const grad=c.createLinearGradient(0,y,0,y-end.y)
   grad.addColorStop(0,'#ff318633');grad.addColorStop(.44,'#dc46ff');grad.addColorStop(1,'#38fff2')
   c.lineCap=c.lineJoin='round'
   c.beginPath()
   for(const p of points)c.lineTo(x+origin+p.x,y-p.y)
   c.shadowBlur=14;c.shadowColor='#bc40ff'
   for(const [width,color] of [[17,'#8220ff50'],[8,grad],[2,'#fff']]){
     c.strokeStyle=color;c.lineWidth=width;c.stroke()
   }
   c.beginPath();c.arc(x+origin+end.x,y-end.y,11,0,Math.PI*2)
   c.strokeStyle='#4affef';c.stroke();c.shadowBlur=0
 }
 function release(){
   fade=canvas.animate([{opacity:1},{opacity:0}],{duration:380,fill:'forwards'})
 }
 return {clear,resize,paint,release}
}

// A textured ribbon on the wood follows the actual simulation, including banks.
const cyan=[[0,'#9822ff00'],[.35,'#8722ff99'],[.44,'#00ecff'],[.49,'white'],[.51,'white'],[.56,'#00ecff'],[.65,'#8722ff99'],[1,'#9822ff00']]
// The pro's own line in a lesson.
export const golden=[[0,'#ff9a0000'],[.3,'#ff8a0066'],[.42,'#ffb020'],[.5,'#fff0b8'],[.58,'#ffb020'],[.7,'#ff8a0066'],[1,'#ff9a0000']]
export function laneTrail(deck,distance,colors=cyan,high=.012){
 const surface=document.createElement('canvas')
 surface.width=128;surface.height=1
 const c=surface.getContext('2d'),g=c.createLinearGradient(0,0,128,0)
 for(const [p,color] of colors)g.addColorStop(p,color)
 c.fillStyle=g;c.fillRect(0,0,128,1)
 const texture=new T.CanvasTexture(surface)
 texture.colorSpace=T.SRGBColorSpace
 const geo=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(512*6),3)
 const uv=[],indices=[]
 for(let i=0;i<512;i++){
   const a=i*2
   uv.push(0,0,1,0)
   if(i)indices.push(a-2,a-1,a,a,a-1,a+1)
 }
 geo.setAttribute('position',verts);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices)
 const line=new T.Mesh(geo,new T.MeshBasicMaterial({map:texture,side:T.DoubleSide,transparent:true,depthWrite:false}))
 line.frustumCulled=false
 deck.add(line)
 return (points,opacity,cosmic)=>{
   const count=Math.min(512,points.length)
   line.visible=count>1&&opacity>0
   if(!line.visible)return
   line.material.opacity=opacity
   line.material.blending=cosmic?T.AdditiveBlending:T.NormalBlending
   for(let i=0;i<count;i++){
     const {x,z}=points[i],w=cosmic?.29:.115
     verts.setXYZ(i*2,x-w,high,-distance(z))
     verts.setXYZ(i*2+1,x+w,high,-distance(z))
   }
   verts.needsUpdate=true;geo.setDrawRange(0,(count-1)*6)
 }
}
