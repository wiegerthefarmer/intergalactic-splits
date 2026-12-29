import * as T from 'three'
import {skins,small,lay,outline} from './skins.js'

// The plain painted material of a ball, for anywhere but the player's own hands.
const coats=[]
export function coat(id){
 if(!coats[id]){
   const map=new T.CanvasTexture(small(id));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
   coats[id]=new T.MeshPhongMaterial({map,shininess:skins[id].shine,specular:skins[id].gloss??0xb2a4ce})
 }
 return coats[id]
}

// Keep the normal painted material for the centre. A second shell lets
// the lane show through the rim, even on devices without transmission.
const shells=new WeakMap(),hearts=new WeakMap(),shapes=new Map(),storms=new Map(),linings=new Map()
export const clock={value:0}
// A mesh of the shape inside the resin. The corners where little light gets in are
// darker. `carve` works until a given moment and says whether it is done.
// Simple shapes are a ball pulled into place, which keeps the texture sharp.
function pulled(skin,detail){
 const g=new T.SphereGeometry(1,3*detail,2*detail),at=g.attributes.position,facing=g.attributes.normal,color=new Float32Array(at.count*3)
 let i=0
 return {g,carve(until){
   for(;i<at.count;i++){
     if(i%16===0&&performance.now()>until)return false
     const [x,y,z]=[at.getX(i),at.getY(i),at.getZ(i)],r=outline(skin.solid,x,y,z),{n,open}=lay(skin.solid,x*r,y*r,z*r)
     at.setXYZ(i,x*r,y*r,z*r);facing.setXYZ(i,...n);color.fill(skin.glow?1:open,i*3,i*3+3)
   }
   g.setAttribute('color',new T.BufferAttribute(color,3));g.computeBoundingSphere()
   return true
 }}
}
// Shapes with gaps are cut out of a grid instead: a corner in every cell that the
// surface passes through, and a tile across every edge that it crosses. These carry
// their colors in the corners.
function cut(skin,detail){
 const g=new T.BufferGeometry(),n=detail,m=n+1,size=1.92/n,start=-.96,far=new Float32Array(m**3).fill(1),corner=new Int32Array(n**3).fill(-1)
 const at=[],facing=[],color=[],index=[],white=new T.Color(),block=6,all=Math.ceil(n/block)
 function* work(){
   // Whole blocks without any surface in them are skipped.
   for(let c=0;c<all;c++)for(let b=0;b<all;b++)for(let a=0;a<all;a++){
     const mid=[a,b,c].map(q=>start+(q+.5)*block*size),d=skin.solid(...mid)
     if(Math.abs(d)<block*size*1.15)for(let k=c*block;k<=Math.min(n,(c+1)*block);k++){for(let j=b*block;j<=Math.min(n,(b+1)*block);j++)for(let i=a*block;i<=Math.min(n,(a+1)*block);i++)far[i+m*(j+m*k)]=skin.solid(start+i*size,start+j*size,start+k*size);yield}
     else if(d<0)for(let k=c*block+1;k<(c+1)*block;k++)for(let j=b*block+1;j<(b+1)*block;j++)far.fill(-1,a*block+1+m*(j+m*k),(a+1)*block+m*(j+m*k))
   }
   const step=[1,m,m*m]
   for(let k=0;k<n;k++){for(let j=0;j<n;j++)for(let i=0;i<n;i++){
     const o=i+m*(j+m*k),sum=[0,0,0];let hits=0
     for(let e=0;e<3;e++)for(let q=0;q<4;q++){
       const f=(e+1)%3,h=(e+2)%3,from=o+(q&1)*step[f]+(q>>1)*step[h],a=far[from],b=far[from+step[e]]
       if(a<0===b<0)continue
       sum[e]+=a/(a-b);sum[f]+=q&1;sum[h]+=q>>1;hits++
     }
     if(!hits)continue
     const p=[i,j,k].map((q,e)=>start+(q+sum[e]/hits)*size),l=Math.hypot(...p)||1,{n:way,open}=lay(skin.solid,...p)
     white.setRGB(...skin.paint(...p.map(q=>q/l),...p).map(q=>q/255),T.SRGBColorSpace)
     corner[i+n*(j+n*k)]=at.length/3;at.push(...p);facing.push(...way);color.push(white.r*open,white.g*open,white.b*open)
   }yield}
   const cell=[1,n,n*n]
   for(let k=1;k<n;k++){for(let j=1;j<n;j++)for(let i=1;i<n;i++){
     const o=i+m*(j+m*k),c=i+n*(j+n*k)
     for(let e=0;e<3;e++){
       const inside=far[o]<0;if(inside===far[o+step[e]]<0)continue
       const f=cell[(e+1)%3],h=cell[(e+2)%3],q=[corner[c-f-h],corner[c-h],corner[c],corner[c-f]]
       if(Math.min(...q)<0)continue
       index.push(...(inside?[q[0],q[1],q[2],q[0],q[2],q[3]]:[q[0],q[2],q[1],q[0],q[3],q[2]]))
     }
   }yield}
   g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('normal',new T.Float32BufferAttribute(facing,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeBoundingSphere()
 }
 const job=work()
 return {g,carve(until){while(performance.now()<until)if(job.next().done)return true;return false}}
}
export const sculpture=(skin,detail)=>(skin.gaps?cut:pulled)(skin,detail)
export function insides(skin){
 if(!shapes.has(skin.name)){const {g,carve}=sculpture(skin,skin.gaps?60:28);carve(Infinity);shapes.set(skin.name,g)}
 return shapes.get(skin.name)
}
// Lightning as flat ribbons that always face the camera. One draw call.
export function storm(skin){
 if(!storms.has(skin.name)){
   const at=[],to=[],info=[],index=[]
   skin.bolts().forEach((run,k)=>run.forEach(({p,t,size},i)=>{
     const a=run[Math.max(0,i-1)].p,b=run[Math.min(run.length-1,i+1)].p
     for(const s of [-1,1]){at.push(...p);to.push(b[0]-a[0],b[1]-a[1],b[2]-a[2]);info.push(s,t,size,k)}
     if(i){const c=at.length/3-4;index.push(c,c+1,c+2,c+1,c+3,c+2)}
   }))
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('to',new T.Float32BufferAttribute(to,3));g.setAttribute('info',new T.Float32BufferAttribute(info,4));g.setIndex(index)
   storms.set(skin.name,[g,new T.ShaderMaterial({uniforms:{clock},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
     vertexShader:`attribute vec3 to;attribute vec4 info;uniform float clock;varying vec4 vInfo;
       void main(){
         vInfo=info;float t=info.y,k=info.w;
         vec3 p=position+.05*t*(1.-t*.6)*vec3(sin(clock*2.3+k+t*7.),sin(clock*1.9+k*2.+t*6.),sin(clock*2.7+k*3.+t*8.));
         p*=min(1.,.968/max(length(p),.001));
         mat4 place=modelViewMatrix;
         #ifdef USE_INSTANCING
         place=place*instanceMatrix;
         #endif
         vec4 at=place*vec4(p,1.);float scale=length(place[0].xyz);
         vec3 across=cross((place*vec4(to,0.)).xyz,at.xyz);
         at.xyz+=across/max(length(across),1e-6)*info.x*.062*info.z*scale;gl_Position=projectionMatrix*at;
       }`,
     fragmentShader:`uniform float clock;varying vec4 vInfo;
       void main(){
         float s=abs(vInfo.x),t=vInfo.y,beat=.72+.28*sin(clock*(3.+mod(vInfo.w,5.))+vInfo.w*1.7);
         vec3 haze=mix(vec3(.16,.09,1.),vec3(1.,.08,.42),smoothstep(.3,1.,t)),core=mix(vec3(.75,.66,1.),vec3(1.,.5,.8),t);
         gl_FragColor=vec4((haze*pow(max(0.,1.-s),2.2)*.55+core*smoothstep(.24,.0,s)*.95)*beat,1.);
         #include <colorspace_fragment>
       }`})])
 }
 const m=new T.Mesh(...storms.get(skin.name));m.name='resin-storm';m.renderOrder=1;m.raycast=()=>{}
 return m
}
// The far side of dark glass.
export function lining(skin){
 if(!linings.has(skin.back))linings.set(skin.back,new T.MeshBasicMaterial({color:skin.back,side:T.BackSide}))
 return linings.get(skin.back)
}
export function dressBall(mesh,id,paint){
 const skin=skins[id],glass=skin?.glass
 let core=mesh.children.find(c=>c.name==='resin-core')
 if(core)core.visible=!!glass
 // Finger holes would cut through a face.
 if(mesh.parent?.name==='ball')mesh.parent.children[1].visible=!skin?.plain
 if(!glass){mesh.material=paint;return}
 if(!core){
   core=new T.Mesh(mesh.geometry,paint)
   core.name='resin-core'
   mesh.add(core)
 }
 if(core.userData.id!==id){
   core.userData.id=id;core.clear()
   core.geometry=skin.solid?insides(skin):mesh.geometry
   // Shapes come in the size of a ball of radius 1.
   core.scale.setScalar(skin.solid?mesh.geometry.parameters.radius:skin.core??.69)
   if(skin.back){const wall=new T.Mesh(wallShape,lining(skin));wall.name='resin-wall';wall.raycast=()=>{};wall.userData.moves=true;core.add(wall)}
   if(skin.bolts)core.add(storm(skin))
 }
 if(skin.solid&&!hearts.has(paint))hearts.set(paint,skin.glow?new T.MeshBasicMaterial({map:paint.map}):new T.MeshPhongMaterial({map:skin.gaps?null:paint.map,vertexColors:true,shininess:30,specular:0x333333}))
 core.material=skin.solid?hearts.get(paint):paint
 if(skin.bolts)clock.value=performance.now()/1000%1000
 if(!shells.has(paint)){
   const shell=new T.MeshPhongMaterial({color:glass,transparent:true,opacity:skin.solid?.14:.29,
     depthWrite:false,shininess:105,specular:0xffffff})
   shell.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       float edge=1.0-abs(dot(normalize(vViewPosition),normal));
       diffuseColor.a+=0.61*pow(edge,2.0);
       #include <opaque_fragment>`)
   }
   shells.set(paint,shell)
 }
 mesh.material=shells.get(paint)
}
const wallShape=new T.SphereGeometry(.97,40,26)
