// What the bowlers are covered in. Skin is fleece, fur and curls stand up from it,
// and hair is combed into strands. Two small pictures of fibers give the light
// something to catch, and thin coats of loose ends soften every outline.
import * as T from 'three'

const size=256
// The same fibers every time.
export function dealer(seed){return ()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}}
// A height for every point, as slopes (red and green), brightness (blue) and a
// number that differs between fibers (alpha). `steep` is the slope at full red.
function relief(height,shade,mark,steep){
 const data=new Uint8Array(size*size*4),at=(x,y)=>height[(y&size-1)*size+(x&size-1)]
 for(let y=0,i=0;y<size;y++)for(let x=0;x<size;x++,i++){
   data[i*4]=Math.max(0,Math.min(255,127.5+(at(x+1,y)-at(x-1,y))*steep))
   data[i*4+1]=Math.max(0,Math.min(255,127.5+(at(x,y+1)-at(x,y-1))*steep))
   data[i*4+2]=Math.max(0,Math.min(255,shade[i]*255));data[i*4+3]=mark[i]*255
 }
 const map=new T.DataTexture(data,size,size,T.RGBAFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true
 return map
}
// Short curled fibers pressed together, over soft lumps.
function fleece(){
 const roll=dealer(7),height=new Float32Array(size*size),shade=new Float32Array(size*size),mark=new Float32Array(size*size)
 const waves=Array.from({length:9},()=>[Math.round(roll()*10-5),Math.round(roll()*10-5),roll()*6.3])
 const lump=new Float32Array(size*size);let i=0
 for(let y=0;y<size;y++)for(let x=0;x<size;x++,i++){let v=0;for(const [a,b,c] of waves)v+=Math.cos((a*x+b*y)/size*Math.PI*2+c);lump[i]=v/9;height[i]=lump[i]*.5;shade[i]=.3}
 for(let n=0;n<5200;n++){
   let x=roll()*size,y=roll()*size,a=roll()*6.3;const curl=(roll()-.5)*.5,long=9+roll()*17,top=.25+roll()*.75,light=.55+roll()*.45,id=roll()
   for(let s=0;s<long;s+=.8){
     x+=Math.cos(a)*.8;y+=Math.sin(a)*.8;a+=curl+(roll()-.5)*.3
     const up=top*Math.sin((s+1)/(long+1)*Math.PI)**.6
     for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
       const k=((Math.round(y)+dy)&size-1)*size+((Math.round(x)+dx)&size-1),h=lump[k]*.5+up-(dx*dx+dy*dy)*.16
       if(h>height[k]){height[k]=h;shade[k]=Math.max(.2,Math.min(1,light*(.45+.55*up)+lump[k]*.35));mark[k]=id}
     }
   }
 }
 return relief(height,shade,mark,78)
}
// Long strands from top to bottom, gathered in locks.
function combed(){
 const roll=dealer(23),height=new Float32Array(size*size).fill(-1),shade=new Float32Array(size*size),mark=new Float32Array(size*size)
 const locks=Array.from({length:9},()=>[1+Math.floor(roll()*9),roll()*6.3]),lock=x=>locks.reduce((sum,[f,c])=>sum+Math.cos(x/size*f*Math.PI*2+c),0)/9
 for(let n=0;n<620;n++){
   const x0=roll()*size,sway=roll()*3.5,phase=roll()*6.3,wide=.8+roll()*1.3,top=.2+roll()*.8,light=.35+roll()*.65,id=roll(),from=roll()*size,long=size*(.45+roll()*.55)
   for(let s=0;s<long;s++){
     const y=Math.floor(from+s)&size-1,x=x0+sway*Math.sin(y/size*Math.PI*2+phase),end=Math.min(1,Math.min(s,long-s)/26)
     for(let q=Math.ceil(x-wide);q<=x+wide;q++){
       const d=(q-x)/wide,h=top*end+lock(x)*1.1-d*d*.7,k=y*size+(q&size-1)
       if(h>height[k]){height[k]=h;shade[k]=Math.max(.08,Math.min(1,light*(1-.35*d*d)*(.62+.38*top)+lock(x)*.3));mark[k]=id}
     }
   }
 }
 return relief(height,shade,mark,60)
}
let made
const fibers=()=>made??={pile:{value:fleece()},comb:{value:combed()}}

// `nap` and `tress` leave the slope across the screen in `rise`, the direction the
// strands lie in `lie`, and return the color.
export const fiberGlsl=`
uniform sampler2D pile,comb;varying vec3 vRest,vUp,vLie;
vec2 rise=vec2(0.);vec3 lie=vec3(0.);float soft=0.,sleek=0.,own=.5;
vec4 three(vec3 p,vec3 dx,vec3 dy,vec3 w){
 vec4 a=textureGrad(pile,p.zy,dx.zy,dy.zy),b=textureGrad(pile,p.xz,dx.xz,dy.xz),c=textureGrad(pile,p.xy,dx.xy,dy.xy);
 vec2 i=a.xy*2.-1.,j=b.xy*2.-1.,k=c.xy*2.-1.;
 return vec4(dot(i,dx.zy)*w.x+dot(j,dx.xz)*w.y+dot(k,dx.xy)*w.z,dot(i,dy.zy)*w.x+dot(j,dy.xz)*w.y+dot(k,dy.xy)*w.z,a.z*w.x+b.z*w.y+c.z*w.z,1.);
}
vec3 nap(vec3 color,vec3 dx,vec3 dy,float furry){
 vec3 w=pow(abs(vUp),vec3(4.));w/=w.x+w.y+w.z;
 float s=mix(7.5,3.6,furry);
 vec4 near=three(vRest*s,dx*s,dy*s,w),far=three(vRest.zxy*s*.31+.4,dx.zxy*s*.31,dy.zxy*s*.31,w.zxy);
 rise=(near.xy/s*1.35+far.xy/(s*.31)*.4)*mix(1.,1.5,furry);soft=1.;
 float light=near.z*.62+far.z*.38;
 return mix(color*color,color,.72+.28*light)*(.6+.72*light);
}
// Strands stop at different lengths, so a lock thins out toward its end.
vec3 tress(vec3 color,vec2 p,vec2 dx,vec2 dy,float worn){
 const vec2 s=vec2(9.,1.3),r=vec2(4.3,.6);
 vec4 near=textureGrad(comb,p*s,dx*s,dy*s),far=textureGrad(comb,p*r+.37,dx*r,dy*r);
 vec2 g=(near.xy*2.-1.)*vec2(1.,.2)*.8,h=(far.xy*2.-1.)*vec2(1.,.2)*.4;
 rise=vec2(dot(g,dx)+dot(h,dx),dot(g,dy)+dot(h,dy));own=near.w*.6+far.w*.4;if(worn>0.&&mix(near.w,far.w,.35)<worn)discard;soft=.6;sleek=1.;
 float light=near.z*.62+far.z*.38;
 return mix(color*color,color,.75+.35*light)*(.5+.95*light)*(gl_FrontFacing?1.:.42);
}
vec3 dent(vec3 n,vec3 px,vec3 py,vec2 h,float side){
 vec3 a=cross(py,n),b=cross(n,px);float det=dot(px,a)*side;
 return normalize(abs(det)*n-sign(det)*(h.x*a+h.y*b));
}
`
// Light on a strand is brightest across it, once white near the root and once in
// the color of the hair. Fleece lets some light around the edge of the shadow.
export const fiberLight=T.ShaderChunk.lights_phong_pars_fragment
 .replace('float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',`float facing=dot(geometryNormal,directLight.direction),dotNL=saturate((facing+soft*.3)/(1.+soft*.3));`)
 .replace('reflectedLight.directSpecular +=',`if(sleek>.5){
   vec3 h=normalize(directLight.direction+geometryViewDir);float off=(own-.5)*.5;
   float a=dot(normalize(lie+geometryNormal*(off-.12)),h),b=dot(normalize(lie+geometryNormal*(off+.2)),h);
   reflectedLight.directSpecular+=irradiance*material.diffuseColor*(.09*pow(max(0.,1.-a*a),22.)+.17*pow(max(0.,1.-b*b),5.));
 }else reflectedLight.directSpecular +=`)
export function fiberUniforms(shader){Object.assign(shader.uniforms,fibers())}

// Loose ends that stand up from the surface in thin coats. Each coat is the same
// skin a little further out, with holes between the fibers. The first few cover
// the whole height, so a bowler further away can wear fewer of them.
const coats=8,order=[1,.5,.25,.75,.125,.625,.375,.875].map(k=>k*.94+.06),reach={9:.014,10:.036,13:.0058,15:.017}
const standing=`
attribute float coat,room;varying float vCoat;
vec3 stand(vec3 p,vec3 n,vec3 way,int kind){
 float reach=kind==10?${reach[10]}:kind==9?${reach[9]}:kind==15?${reach[15]}:${reach[13]},k=coat;
 reach*=room;
 // Fur falls over a little and bunches into tufts.
 vec3 tuft=kind==10||kind==15?vec3(sin(p.y*61.+p.z*37.),sin(p.x*53.+p.z*41.)-1.1,sin(p.y*47.+p.x*59.))*.42*k:vec3(0.);
 // Hair keeps lying the way it is combed.
 return p+(n+tuft-way*1.5*k)*reach*k;
}
`
const holes=`
varying float vCoat;
float deal(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float fiber(int kind){
 if(kind==9){
   float u=vWeave.x/.0034,id=floor(u),v=vWeave.y/.12+deal(vec3(id,3.,1.))*7.,h=deal(vec3(id,floor(v),5.)),w=fwidth(u);
   float up=h*sin(3.14159*fract(v));
   return (1.-smoothstep(-.12,.0,vCoat-up))*(1.-smoothstep(.3-w*.5,.3+w*.5,abs(fract(u)-.5)))*step(.35,h)*(1.-smoothstep(.7,1.6,w));
 }
 float cell=kind==10?.0088:kind==15?.0074:.0052;vec3 q=vRest/cell,id=floor(q),f=fract(q)-.5;
 float h=deal(id),w=length(fwidth(q));vec3 at=vec3(h,deal(id+7.),deal(id+13.))-.5;
 float wide=.6*(1.-.78*vCoat*vCoat);
 return step(vCoat,.25+.75*h)*(1.-smoothstep(wide-w*.35,wide+w*.35,length(f-at*.45)));
}
`
// Adds the coats to a material made by `vinyl`.
export function standUp(mat){
 const before=mat.onBeforeCompile
 mat.onBeforeCompile=(s,r)=>{
   before.call(mat,s,r)
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+standing).replace('vRest=position;','vRest=position;vCoat=coat;transformed=stand(position,normal,finish.z>8.5&&finish.z<9.5?strand(tone.yz):vec3(0.),int(finish.z+.5));')
   s.fragmentShader=s.fragmentShader.replace('void main() {',holes+'void main() {')
     .replace('int kind=int(vFinish.z+.5);','int kind=int(vFinish.z+.5);float cover=fiber(kind);if(cover<.2)discard;diffuseColor.a=cover;')
     .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>')
     .replace('if(soft>0.)normal=','diffuseColor.rgb*=mix(.8,1.22,vCoat);if(soft>0.)normal=')
 }
 mat.customProgramCacheKey=()=>'standing'
 // The bloom takes a low alpha for a lamp, so what is behind keeps its own.
 mat.alphaToCoverage=true;mat.blending=T.CustomBlending;mat.blendSrc=T.OneFactor;mat.blendDst=T.ZeroFactor;mat.blendSrcAlpha=T.OneFactor;mat.blendDstAlpha=T.OneFactor
 return mat
}
const middle=new T.Vector3(),screen=new T.Vector2()
// The most coats anyone wears. A slow device turns it down.
export const fluff={most:coats}
// Finds cloth over a point. `faces` are the triangles of the cloth, three corners each.
// The answer is how far away the cloth lies from p along n, or Infinity when there is
// none within `far`. Cloth up to `back` under the point counts too.
const cell=.055
export function cover(at,faces){
 const least=[Infinity,Infinity,Infinity],most=[-Infinity,-Infinity,-Infinity]
 for(const v of faces)for(let q=0;q<3;q++){const p=at[v*3+q];if(p<least[q])least[q]=p;if(p>most[q])most[q]=p}
 const [ox,oy,oz]=least,[w,h,d]=most.map((v,q)=>Math.max(1,Math.floor((v-least[q])/cell)+1)),fit=(v,n)=>v<0?0:v>=n?n-1:Math.floor(v)
 // Every box of the grid has a chain of triangles.
 const first=new Int32Array(w*h*d).fill(-1),next=[],which=[],asked=new Int32Array(faces.length/3);let turn=0
 for(let i=0;i<faces.length;i+=3){
   const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3
   const x0=fit((Math.min(at[a],at[b],at[c])-ox)/cell,w),x1=fit((Math.max(at[a],at[b],at[c])-ox)/cell,w),y0=fit((Math.min(at[a+1],at[b+1],at[c+1])-oy)/cell,h),y1=fit((Math.max(at[a+1],at[b+1],at[c+1])-oy)/cell,h),z0=fit((Math.min(at[a+2],at[b+2],at[c+2])-oz)/cell,d),z1=fit((Math.max(at[a+2],at[b+2],at[c+2])-oz)/cell,d)
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++){const q=(x*h+y)*d+z;next.push(first[q]);first[q]=which.length;which.push(i)}
 }
 return (px,py,pz,nx,ny,nz,far,back=.012)=>{
   let near=far;turn++
   const ax=px-nx*back,ay=py-ny*back,az=pz-nz*back,bx=px+nx*far,by=py+ny*far,bz=pz+nz*far
   if(Math.max(ax,bx)<ox||Math.max(ay,by)<oy||Math.max(az,bz)<oz||Math.min(ax,bx)>most[0]||Math.min(ay,by)>most[1]||Math.min(az,bz)>most[2])return Infinity
   const x0=fit((Math.min(ax,bx)-ox)/cell,w),x1=fit((Math.max(ax,bx)-ox)/cell,w),y0=fit((Math.min(ay,by)-oy)/cell,h),y1=fit((Math.max(ay,by)-oy)/cell,h),z0=fit((Math.min(az,bz)-oz)/cell,d),z1=fit((Math.max(az,bz)-oz)/cell,d)
   for(let x=x0;x<=x1;x++)for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let k=first[(x*h+y)*d+z];k>=0;k=next[k]){
     const i=which[k];if(asked[i/3]===turn)continue
     asked[i/3]=turn
     // Where the line leaves through the outside of this triangle.
     const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3,ex=at[b]-at[a],ey=at[b+1]-at[a+1],ez=at[b+2]-at[a+2],fx=at[c]-at[a],fy=at[c+1]-at[a+1],fz=at[c+2]-at[a+2]
     const hx=ny*fz-nz*fy,hy=nz*fx-nx*fz,hz=nx*fy-ny*fx,det=ex*hx+ey*hy+ez*hz
     if(det>-1e-9)continue
     const sx=px-at[a],sy=py-at[a+1],sz=pz-at[a+2],u=(sx*hx+sy*hy+sz*hz)/det;if(u<0||u>1)continue
     const qx=sy*ez-sz*ey,qy=sz*ex-sx*ez,qz=sx*ey-sy*ex,v=(nx*qx+ny*qy+nz*qz)/det;if(v<0||u+v>1)continue
     const t=(fx*qx+fy*qy+fz*qz)/det;if(t>-back&&t<near)near=t
   }
   return near<far?near:Infinity
 }
}
// Skin of felt and plush. Fur that leans over in a move reaches a little further.
const skins=[13,15]
export const fibrous=kind=>!!reach[kind],spread=kind=>reach[kind]*1.7
// How much room the fibers have at every point: none under clothes, hats and hair,
// little right beside them, and all of it elsewhere.
export function roomOn({position,normal,finish},index){
 const at=position.array,out=normal.array,sort=finish.array,room=new Float32Array(position.count).fill(1),cloth=[],hair=[],fur=[]
 const deep=Array.from({length:32},(_,k)=>reach[k]?spread(k):0),bare=Array.from({length:32},(_,k)=>skins.includes(k))
 for(let i=0;i<index.length;i+=3){const k=sort[index[i]*3+2],list=!deep[k]?cloth:bare[k]?fur:hair;list.push(index[i],index[i+1],index[i+2])}
 const under=cover(at,cloth),combed=hair.length?cover(at,hair):null,seen=new Uint8Array(position.count)
 const hidden=(k,x,y,z,nx,ny,nz)=>under(x,y,z,nx,ny,nz,deep[k]+.025)<Infinity||combed!==null&&bare[k]&&combed(x,y,z,nx,ny,nz,deep[k]+.02)<Infinity
 for(const list of [fur,hair])for(let i=0;i<list.length;i+=3){
   const a=list[i]*3,b=list[i+1]*3,c=list[i+2]*3,k=sort[a+2]
   for(let q=0;q<3;q++){const v=list[i+q],p=v*3;if(!seen[v]){seen[v]=1;if(hidden(k,at[p],at[p+1],at[p+2],out[p],out[p+1],out[p+2]))room[v]=0}}
   // A narrow band can pass between the corners of a large triangle.
   if(Math.max(Math.abs(at[a]-at[b])+Math.abs(at[a+1]-at[b+1])+Math.abs(at[a+2]-at[b+2]),Math.abs(at[a]-at[c])+Math.abs(at[a+1]-at[c+1])+Math.abs(at[a+2]-at[c+2]))<.03||!(room[list[i]]||room[list[i+1]]||room[list[i+2]]))continue
   if(hidden(k,(at[a]+at[b]+at[c])/3,(at[a+1]+at[b+1]+at[c+1])/3,(at[a+2]+at[b+2]+at[c+2])/3,(out[a]+out[b]+out[c])/3,(out[a+1]+out[b+1]+out[c+1])/3,(out[a+2]+out[b+2]+out[c+2])/3))for(let q=0;q<3;q++){const v=list[i+q];if(room[v]>.3)room[v]=.3}
 }
 return room
}
// A coat for everything on `body` that has fibers. It shares the points and the joints.
export function coatOf(body,mat,bare){
 const from=body.geometry,kinds=from.attributes.finish,old=from.index.array,faces=[],room=roomOn(from.attributes,old)
 for(let i=0;i<old.length;i+=3)if(reach[kinds.getZ(old[i])]&&(room[old[i]]||room[old[i+1]]||room[old[i+2]]))faces.push(old[i],old[i+1],old[i+2])
 if(!faces.length)return null
 const g=new T.InstancedBufferGeometry()
 for(const [name,list] of Object.entries(from.attributes))g.setAttribute(name,list)
 g.setIndex(faces);g.setAttribute('room',new T.BufferAttribute(room,1));g.setAttribute('coat',new T.InstancedBufferAttribute(new Float32Array(order),1));g.instanceCount=0
 const mesh=new T.SkinnedMesh(g,mat);mesh.boundingSphere=body.boundingSphere
 mesh.onBeforeRender=(renderer,_,camera)=>{
   const target=renderer.getRenderTarget(),tall=target?target.height:renderer.getDrawingBufferSize(screen).y
   // Pixels for a length of 1 at the head.
   const pixels=tall*camera.projectionMatrix.elements[5]/2/Math.max(.2,middle.setFromMatrixPosition(body.matrixWorld).setY(camera.position.y).distanceTo(camera.position))
   g.instanceCount=body.material!==bare?0:Math.min(fluff.most,pixels<110?0:pixels<220?2:pixels<420?4:8)
 }
 return mesh
}
