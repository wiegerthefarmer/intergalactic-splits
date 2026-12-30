// Builds a character as one mesh: every shape goes into shared buffers with its
// own colors, finish and joints, so a whole bowler costs a single draw call.
import * as T from 'three'
import {fiberGlsl,fiberLight,fiberUniforms} from './pelt.js'

const tau=Math.PI*2
const power=(v,p)=>Math.sign(v)*Math.abs(v)**(2/p)
// Which way the strands run at every point, folded into two numbers. The second
// number of the weave runs along them.
function along(points,faces,weaves){
 const sum=points.map(()=>[0,0,0])
 for(let f=0;f<faces.length;f+=3){
   const [a,b,c]=[faces[f],faces[f+1],faces[f+2]],u1=weaves[b][0]-weaves[a][0],u2=weaves[c][0]-weaves[a][0],way=Math.sign(u1*(weaves[c][1]-weaves[a][1])-u2*(weaves[b][1]-weaves[a][1]))
   for(let k=0;k<3;k++){const d=((points[c][k]-points[a][k])*u1-(points[b][k]-points[a][k])*u2)*way;sum[a][k]+=d;sum[b][k]+=d;sum[c][k]+=d}
 }
 return sum.map(([x,y,z])=>{
   const l=Math.abs(x)+Math.abs(y)+Math.abs(z)||1;x/=l;y/=l
   return z<0?[(1-Math.abs(y))*(x<0?-1:1),(1-Math.abs(x))*(y<0?-1:1)]:[x,y]
 })
}
// Rings are [y, half width, half depth, z offset, squareness].
export function ringAt(rings,y){
 let i=1
 while(i<rings.length-1&&rings[i][0]<y)i++
 const a=rings[i-1],b=rings[i],t=T.MathUtils.clamp((y-a[0])/(b[0]-a[0]),0,1)
 return a.map((v,k)=>v+(b[k]-v)*t)
}
// Round off a coarse list of rings.
export function rounded(rings,steps=5){
 const list=rings.map(([y,w,d,z=0,p=2])=>[y,w,d,z,p]),out=[]
 for(let i=0;i<list.length-1;i++){
   const [a,b,c,d]=[list[Math.max(0,i-1)],list[i],list[i+1],list[Math.min(list.length-1,i+2)]]
   for(let s=0;s<steps;s++){
     const t=s/steps
     out.push(b.map((_,k)=>{
       const v=.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t*t+(3*b[k]-a[k]-3*c[k]+d[k])*t*t*t)
       return k===1||k===2?Math.max(.0001,v):v
     }))
   }
 }
 out.push(list.at(-1))
 return out
}
// Height of the front of a lofted shape above (x,y).
export function front(rings,x,y){
 const [,w,d,z,p]=ringAt(rings,y),q=Math.min(1,Math.abs(x)/w)
 return z+d*(1-q**p)**(1/p)
}
// `detail` below 1 thins the mesh for bowlers seen from afar.
export function sculptor(segments=24,detail=1){
 const cut=(n,least)=>detail<1?Math.max(Math.min(n,least),Math.round(n*detail)):n
 const position=[],normal=[],color=[],tone=[],finish=[],weave=[],skinIndex=[],skinWeight=[],index=[]
 const place=new T.Matrix4(),turn=new T.Matrix3(),p=new T.Vector3(),n=new T.Vector3()
 const cache=new Map()
 const linear=hex=>{
   if(!cache.has(hex))cache.set(hex,new T.Color(hex).toArray())
   return cache.get(hex)
 }
 let joints=()=>[[0,1]]
 // `paint` is {color, tone, gloss, glow, pattern}, or `each` for a color per point.
 // Everything is cloth and foam unless it is `hard`, like eyes and glasses.
 function add(points,normals,faces,weaves,paint){
   const base=position.length/3,c=linear(paint.color),t=linear(paint.tone??paint.color)
   const lies=Math.round(paint.pattern)===patterns.strands&&along(points,faces,weaves)
   turn.getNormalMatrix(place)
   points.forEach((at,i)=>{
     p.set(...at);const local=[p.x,p.y,p.z];p.applyMatrix4(place)
     n.set(...normals[i]).applyMatrix3(turn).normalize()
     position.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z)
     const own=paint.each?.(i);color.push(...own??c);if(lies)tone.push(paint.fray?.(i)??0,...lies[i]);else tone.push(...own??t);finish.push(paint.hard?paint.gloss??.5:Math.min(.1,(paint.gloss??.18)*.1),paint.glow??0,paint.pattern??0)
     weave.push(...weaves[i])
     const held=joints(p.x,p.y,p.z,local)
     for(let k=0;k<4;k++){skinIndex.push(held[k]?.[0]??0);skinWeight.push(held[k]?.[1]??0)}
   })
   for(const f of faces)index.push(base+f)
 }
 // A sheet of rows by columns. `wrap` joins the first and last columns, and `fold`
 // continues them on the other side of x=0. Both can depend on the row. `drape`
 // gives a point the light of another column in its row, with a share of how far that
 // one turns to the side. Without a share it only takes over the slope.
 function sheet(rows,cols,at,paint,{wrap=false,fold,drape,weave:cloth}={}){
   const points=[],faces=[],weaves=[],normals=[]
   for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
     const v=at(i/rows,j/cols,i,j);points.push(v);normals.push([0,0,0])
     weaves.push(cloth?cloth(i/rows,j/cols,v):[v[0],v[1]])
   }
   const id=(i,j)=>i*(cols+1)+j
   for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)faces.push(id(i,j),id(i,j+1),id(i+1,j),id(i,j+1),id(i+1,j+1),id(i+1,j))
   const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
   for(let f=0;f<faces.length;f+=3){
     const tri=[faces[f],faces[f+1],faces[f+2]]
     a.set(...points[tri[0]]);b.set(...points[tri[1]]).sub(a);c.set(...points[tri[2]]).sub(a);b.cross(c)
     for(const k of tri){normals[k][0]+=b.x;normals[k][1]+=b.y;normals[k][2]+=b.z}
   }
   const join=list=>{
     const sum=[0,1,2].map(k=>list.reduce((s,i)=>s+normals[i][k],0))
     for(const i of list)normals[i]=[...sum]
   }
   if(wrap)for(let i=0;i<=rows;i++)if(wrap===true||wrap(i))join([id(i,0),id(i,cols)])
   if(fold)for(let i=0;i<=rows;i++)if(fold(i))normals[id(i,0)][0]=normals[id(i,cols)][0]=0
   if(drape)for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
     const [from,share]=drape(i,j)??[];if(from===undefined)continue
     const n=normals[id(i,j)],[x,y,z]=normals[id(i,from)]
     if(share===undefined)n[1]=y*Math.hypot(n[0],n[2])/(Math.hypot(x,z)||1);else normals[id(i,j)]=[x*share,y,z]
   }
   // Rows pinched to a point share one normal.
   for(const i of [0,rows]){
     const row=Array.from({length:cols+1},(_,j)=>id(i,j)),[x,y,z]=points[row[0]]
     if(row.every(k=>Math.hypot(points[k][0]-x,points[k][1]-y,points[k][2]-z)<.004))join(row)
   }
   add(points,normals,faces,weaves,paint)
 }
 // Stacked superellipses, closed at both ends. `swell` pushes the surface out.
 function loft(rings,paint,{swell,open=false,segs=segments,hem=0}={}){
   rings=rings.map(([y,w,d,z=0,p=2])=>[y,w,d,z,p])
   if(detail<1&&rings.length>8)rings=rings.filter((_,i)=>i%2===0||i===rings.length-1)
   segs=cut(segs,14)
   const list=open?rings:[[rings[0][0],.0001,.0001,...rings[0].slice(3)],...rings,[rings.at(-1)[0],.0001,.0001,...rings.at(-1).slice(3)]]
   const width=Math.max(...rings.map(r=>(r[1]+r[2])/2))
   sheet(list.length-1,segs,(_,u,i)=>{
     const [y,w,d,z,p]=list[i],a=(u-.5)*tau
     let v=[w*power(Math.sin(a),p),y,z+d*power(Math.cos(a),p)]
     if(swell){
       const s=swell(a,y,v),r=Math.hypot(v[0],v[1]*.9,v[2])||1
       v=[v[0]*(1+s/r),v[1]+v[1]*.9*s/r,v[2]*(1+s/r)]
     }
     return v
   },paint,{wrap:true,weave:(_,u,v)=>[(u-.5)*tau*width,v[1]-hem]})
 }
 function orb(x,y,z,rx,ry,rz,paint,{turn:euler=[0,0,0],from=0,to=Math.PI,segs=Math.max(8,segments>>1)}={}){
   segs=cut(segs,7)
   const m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(...euler)),new T.Vector3(1,1,1))
   const rows=Math.max(5,Math.round(segs*.7)),points=[],normals=[],faces=[],weaves=[]
   for(let i=0;i<=rows;i++)for(let j=0;j<=segs;j++){
     const b=from+(to-from)*i/rows,a=j/segs*tau,v=[Math.sin(b)*Math.sin(a),Math.cos(b),Math.sin(b)*Math.cos(a)]
     points.push(new T.Vector3(v[0]*rx,v[1]*ry,v[2]*rz).applyMatrix4(m).toArray())
     normals.push(new T.Vector3(v[0]/rx,v[1]/ry,v[2]/rz).transformDirection(m).toArray())
     weaves.push([a*rx,v[1]*ry])
   }
   const w=segs+1
   for(let i=0;i<rows;i++)for(let j=0;j<segs;j++)faces.push(i*w+j,(i+1)*w+j,i*w+j+1,i*w+j+1,(i+1)*w+j,(i+1)*w+j+1)
   add(points,normals,faces,weaves,paint)
 }
 // A tube along a path. `radii` spreads along it, and `flat` squashes it in z.
 function tube(path,radii,paint,{steps=path.length>2?path.length*4:4,segs=Math.max(7,segments>>1),flat=1,blunt=true}={}){
   segs=cut(segs,5);steps=cut(steps,3)
   const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)),false,'centripetal')
   const size=curve.getLength(),centers=[],r=[],along=[]
   const radius=t=>{
     const s=t*(radii.length-1),i=Math.min(radii.length-2,Math.floor(s))
     return radii[i]+(radii[i+1]-radii[i])*(s-i)
   }
   const heading=t=>curve.getTangentAt(t)
   function end(t,sign){
     // Rounded ends.
     const c=curve.getPointAt(t),d=heading(t),q=radius(t)
     const caps=blunt?[[1,.04],[.8,.6],[.45,.89]]:[[0,.001]]
     for(const [out,w] of sign<0?caps:caps.toReversed()){centers.push(c.clone().addScaledVector(d,sign*out*q));r.push(q*w);along.push(t)}
   }
   end(0,-1)
   for(let i=0;i<=steps;i++){centers.push(curve.getPointAt(i/steps));r.push(radius(i/steps));along.push(i/steps)}
   end(1,1)
   // Carry one side vector along the path so the tube never twists.
   let side=new T.Vector3(1,0,0);const first=heading(0)
   if(Math.abs(first.x)>.9)side.set(0,0,1)
   const frames=along.map(t=>{
     const d=heading(t);side=side.clone().addScaledVector(d,-side.dot(d)).normalize()
     return [side,new T.Vector3().crossVectors(d,side)]
   })
   const wide=Math.max(...radii)
   sheet(centers.length-1,segs,(_,u,i)=>{
     const a=u*tau,[s,b]=frames[i]
     return centers[i].clone().addScaledVector(s,Math.cos(a)*r[i]).addScaledVector(b,Math.sin(a)*r[i]*flat).toArray()
   },paint,{wrap:true,weave:(t,u)=>[(u-.5)*tau*wide,size*(1-along[Math.round(t*(along.length-1))])]})
 }
 // A lock of hair along a path. It is `wide(t)` across, `deep` times that thick, and
 // its flat side faces away from the head.
 function lock(path,wide,deep,paint,{steps=8,segs=7,offset=0}={}){
   segs=cut(segs,4);steps=cut(steps,4)
   const curve=new T.CatmullRomCurve3(path.map(v=>new T.Vector3(...v)),false,'centripetal'),long=curve.getLength(),frames=[]
   for(let i=0;i<=steps;i++){
     const t=i/steps,at=curve.getPointAt(t),d=curve.getTangentAt(t),out=new T.Vector3(at.x,Math.max(0,at.y-.05),at.z)
     out.addScaledVector(d,-out.dot(d)).normalize();frames.push([at,new T.Vector3().crossVectors(d,out),out,wide(t)/2])
   }
   const across=wide(.5),worn={...paint,fray:i=>paint.ends?Math.max(0,(Math.floor(i/(segs+1))/steps-1+paint.ends)/paint.ends)*.95:0}
   sheet(steps,segs,(_,u,i)=>{const [at,side,out,w]=frames[i],a=u*tau;return at.clone().addScaledVector(side,Math.cos(a)*w).addScaledVector(out,Math.sin(a)*w*deep).toArray()},worn,{wrap:true,weave:(t,u)=>[Math.abs(u-.5)*2*across*1.2+offset,offset+long*(1-t)]})
 }
 // A thin shape laid on the front (or back) of a loft, between two curves.
 function patch(rings,x0,x1,low,high,paint,{lift=.006,cols=10,rows=4,back=false,depth}={}){
   const side=back?-1:1
   sheet(rows,cols,(v,u)=>{
     const x=x0+(x1-x0)*u,a=low(x),b=high(x),y=a+(b-a)*v
     const [,,,z]=ringAt(rings,y),f=depth?depth(x,y):front(rings,x,y)
     return [x,y,side>0?f+lift:2*z-f-lift]
   },paint)
 }
 function build(){
   const g=new T.BufferGeometry(),set=(name,list,size)=>g.setAttribute(name,new T.Float32BufferAttribute(list,size))
   set('position',position,3);set('normal',normal,3);set('color',color,3);set('tone',tone,3);set('finish',finish,3);set('weave',weave,2);set('skinWeight',skinWeight,4)
   g.setAttribute('skinIndex',new T.Uint16BufferAttribute(skinIndex,4))
   g.setIndex(index)
   return g
 }
 // A mesh sculpted in Blender, moved by `at` and mirrored by a scale of -1 in x.
 // `swell` lifts it along its normals, for things that grow on it.
 function clay({points,normals,faces},paint,{at=[0,0,0],size=[1,1,1],swell}={}){
   const flip=size[0]*size[1]*size[2]<0,list=points.map((p,j)=>{const up=swell?.(Math.atan2(p[0],p[2]),p[1])??0;return p.map((v,i)=>(v+normals[j][i]*up)*size[i]+at[i])})
   add(list,normals.map(n=>n.map((v,i)=>v/size[i])),flip?faces.toReversed():faces,list.map(p=>[p[0]+p[2],p[1]]),paint)
 }
 // Forget all of it, and start over with the same joints.
 const empty=()=>{for(const list of [position,normal,color,tone,finish,weave,skinIndex,skinWeight,index])list.length=0}
 return {detail,empty,lock,loft,orb,tube,patch,sheet,clay,build,
   joint(...list){joints=typeof list[0]==='function'?list[0]:()=>[[list[0],1]]},
   move(x=0,y=0,z=0,scale=1,wide=1){place.makeScale(scale*wide,scale,scale).setPosition(x,y,z)}}
}
export const patterns={Solid:0,Panels:1,Stripes:2,Aloha:3,Plaid:4,Flames:5,Leopard:6,Stars:7,Checks:8,strands:9,fur:10,ribs:11,denim:12,felt:13,brushed:14,plush:15,smooth:16,wraps:17,gauze:18}
const cloth=`
varying vec3 vTone,vFinish;varying vec2 vWeave;
float dice(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float fuzz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(dice(i),dice(i+vec2(1,0)),f.x),mix(dice(i+vec2(0,1)),dice(i+vec2(1,1)),f.x),f.y);}
// Distance to a five-pointed star.
float star(vec2 p,float r,float notch){
 const vec2 k=vec2(.809017,-.587785),l=vec2(-.809017,-.587785);
 p.x=abs(p.x);p-=2.*max(dot(k,p),0.)*k;p-=2.*max(dot(l,p),0.)*l;p.x=abs(p.x);p.y-=r;
 vec2 e=notch*vec2(.587785,.809017)-vec2(0,1);
 return length(p-e*clamp(dot(p,e)/dot(e,e),0.,r))*sign(p.y*e.x-p.x*e.y);
}
vec3 wear(vec3 a,vec3 b,int kind,vec2 p){
 float w=max(.0015,(fwidth(p.x)+fwidth(p.y))*.6);
 w=min(w,.02);
 #define IN(d) smoothstep(-w,w,d)
 vec3 cream=vec3(1.,.86,.66);
 if(kind==1){float d=abs(abs(p.x)-.15);a=mix(a,cream,IN(.066-d));return mix(a,b,IN(.053-d));}
 if(kind==2)return mix(a,b,IN(.028-abs(mod(p.y,.112)-.056)));
 if(kind==3){
   for(int k=0;k<2;k++){
     vec2 q=p/.155+float(k)*vec2(.5,.5),id=floor(q),f=(fract(q)-.5)*.155;
     float h=dice(id+float(k)*17.),t=atan(f.y,f.x)+h*6.3,r=length(f);
     if(k==0){float leaf=abs(sin(t*1.5))*.066;a=mix(a,a*.42+vec3(0.,.03,.02),IN(leaf-r)*.8);}
     else{a=mix(a,h>.45?b:cream,IN(.036+.018*cos(t*5.)-r));a=mix(a,vec3(1.,.6,.05),IN(.012-r));}
   }
   return a;
 }
 if(kind==4){
   vec2 m=mod(p,.15);float x=IN(.026-abs(m.x-.075)),y=IN(.026-abs(m.y-.075));
   a=mix(a,b,(x+y)*.46);
   vec2 l=abs(mod(p+.0,.15)-.012);return mix(a,cream,max(IN(.004-l.x),IN(.004-l.y))*.55);
 }
 if(kind==5){
   float lick=.13+.12*abs(sin(p.x*11.+.6))+.09*abs(sin(p.x*23.+2.))+.02*sin(p.y*40.);
   a=mix(a,b*.75,IN(lick-p.y));a=mix(a,b,IN(lick*.8-p.y));return mix(a,vec3(1.,.72,.12),IN(lick*.5-p.y));
 }
 if(kind==6){
   vec2 q=p/.072;q.x+=.5*mod(floor(q.y),2.);vec2 id=floor(q),f=fract(q)-.5;
   f+=(vec2(dice(id),dice(id+9.))-.5)*.3;float r=length(f)*.072,t=atan(f.y,f.x);
   r+=.004*sin(t*3.+dice(id+3.)*6.);
   a=mix(a,b,IN(.019-r));float ring=IN(.0075-abs(r-.0215))*step(-.55,sin(t*2.+dice(id+5.)*6.));
   return mix(a,vec3(.035,.02,.03),ring);
 }
 if(kind==7){
   vec2 q=p/.13;q.x+=.5*mod(floor(q.y),2.);vec2 f=(fract(q)-.5)*.13;
   return mix(a,b,IN(-star(f,.045,.45)));
 }
 if(kind==8){vec2 m=step(.075,mod(p,.15));return mix(a,b,abs(m.x-m.y));}
 if(kind==11)return a*(.8+.2*IN(.0085-abs(mod(p.x,.024)-.012)));
 if(kind==12)return a*(.92+.13*fuzz(p*170.));
 // Bone and lacquer, only a little worn.
 if(kind==16)return a*(.8+.2*fuzz(p*230.)+.16*fuzz(p*90.+40.));
 // Bandages: a coarse weave, on limbs in overlapping turns.
 if(kind==17||kind==18){
   float far=length(fwidth(p));a*=.86+.2*fuzz(p*46.)*fuzz(p*13.+7.)+.1*fuzz(p*vec2(420.,90.))*(1.-smoothstep(.002,.006,far))+.1*fuzz(p*vec2(90.,420.))*(1.-smoothstep(.002,.006,far));
   if(kind==17){float s=p.y/.043+.32*sin(p.x*11.),r=fract(s),n=floor(s);a*=.88+.2*dice(vec2(n,3.));a*=mix(.5,1.,smoothstep(0.,.2,r))*mix(.86,1.,smoothstep(1.,.86,r));}
   return a;
 }
 // Steel, brushed from side to side.
 if(kind==14){float far=length(fwidth(p));return a*(.9+.15*fuzz(vec2(p.x*2.5+3.,p.y*60.))+(.2*fuzz(vec2(p.x*9.,p.y*520.))-.1)*(1.-smoothstep(.0014,.0032,far))+(.14*fuzz(vec2(p.x*4.+7.,p.y*170.))-.07)*(1.-smoothstep(.0045,.0095,far)));}
 return a;
}`
// Felt and patterned cloth, glowing trim and light around the edges.
// Black light makes white and bright cloth glow. 1 when it is on.
export const blackLight={value:0}
export function vinyl(options={}){
 const mat=new T.MeshPhongMaterial({color:0xffffff,vertexColors:true,shininess:58,specular:0xffffff,side:T.DoubleSide,...options})
 mat.onBeforeCompile=s=>{
   s.uniforms.blackLight=blackLight;fiberUniforms(s)
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 tone,finish;attribute vec2 weave;varying vec3 vTone,vFinish,vRest,vUp,vLie;varying vec2 vWeave;\nvec3 strand(vec2 f){vec3 way=vec3(f,1.-abs(f.x)-abs(f.y));if(way.z<0.)way.xy=(1.-abs(way.yx))*vec2(way.x<0.?-1.:1.,way.y<0.?-1.:1.);return normalize(way);}')
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       vTone=tone;vFinish=finish;
       if(finish.z>8.5&&finish.z<9.5){vec3 way=strand(tone.yz);
         #ifdef USE_SKINNING
         way=(bindMatrixInverse*skinMatrix*bindMatrix*vec4(way,0.)).xyz;
         #endif
         vLie=normalMatrix*normalize(way);}
       vWeave=weave;vRest=position;vUp=normal;`)
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float blackLight;\n'+cloth+fiberGlsl)
     .replace('#include <lights_phong_pars_fragment>',fiberLight)
     .replace('#include <color_fragment>',`#include <color_fragment>
       int kind=int(vFinish.z+.5);vec3 restX=dFdx(vRest),restY=dFdy(vRest);vec2 weaveX=dFdx(vWeave),weaveY=dFdy(vWeave);
       if(kind==9)diffuseColor.rgb=tress(diffuseColor.rgb,vWeave,weaveX,weaveY,vTone.x);
       else if(kind==10||kind==13||kind==15)diffuseColor.rgb=nap(diffuseColor.rgb,restX,restY,kind==10?1.:kind==15?.6:0.);
       else{diffuseColor.rgb=wear(diffuseColor.rgb,vTone,kind,vWeave);if(vFinish.x<.2&&vFinish.y<.01)diffuseColor.rgb*=.88+.24*fuzz(vWeave*190.);}`)
     .replace('#include <specularmap_fragment>','float specularStrength=vFinish.x;')
     .replace('#include <normal_fragment_maps>',`vec3 seenX=dFdx(-vViewPosition),seenY=dFdy(-vViewPosition);
       if(sleek>.5)lie=normalize(vLie-normal*dot(vLie,normal)+vec3(0.,1e-6,0.));
       if(soft>0.)normal=dent(normal,seenX,seenY,rise,faceDirection);`)
     .replace('#include <emissivemap_fragment>',`float edge=pow(1.-min(1.,abs(dot(normal,normalize(vViewPosition)))),3.);
       totalEmissiveRadiance+=diffuseColor.rgb*vFinish.y+(diffuseColor.rgb*.5+.06)*edge*.55*(1.-sleek*.75);diffuseColor.rgb*=1.-vFinish.y*.8;
       float brightest=max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b));
       totalEmissiveRadiance+=blackLight*(diffuseColor.rgb*vec3(.75,.75,1.)+.12*brightest)*smoothstep(.25,.9,brightest)*.55;`)
 }
 return mat
}

// Sculpts are packed as positions, faces, normals and joint weights.
const opened=new WeakMap()
export function unpack(packed,half=false){
 if(opened.has(packed))return opened.get(packed)
 const bytes=Uint8Array.from(atob(packed.data),c=>c.charCodeAt()).buffer,{n,f,scale}=packed
 const p=new Int16Array(bytes,0,n*3),faces=[...new Uint16Array(bytes,n*6,f*3)],q=new Int8Array(bytes,n*6+f*6,n*3)
 const rows=(list,size,by)=>Array.from({length:n},(_,i)=>Array.from({length:size},(_,k)=>list[i*size+k]*by))
 const out={points:rows(p,3,scale),normals:rows(q,3,1/127),faces}
 if(packed.weights)out.weights=rows(new Uint8Array(bytes,n*9+f*6,n*4),4,1/255)
 // Half a head becomes a whole one, sharing the points down the middle.
 if(half){
   const twin=out.points.map((v,i)=>v[0]===0?i:n+i),used=new Map()
   out.points.forEach((v,i)=>{if(twin[i]===i)return;used.set(twin[i],out.points.length+used.size)})
   for(const i of [...used.keys()].map(k=>k-n)){out.points.push([-out.points[i][0],out.points[i][1],out.points[i][2]]);out.normals.push([-out.normals[i][0],out.normals[i][1],out.normals[i][2]]);out.weights.push(out.weights[i])}
   const other=i=>used.get(twin[i])??i
   for(let i=0,m=faces.length;i<m;i+=3)faces.push(other(faces[i]),other(faces[i+2]),other(faces[i+1]))
 }
 opened.set(packed,out)
 return out
}
// How far forward the front of a sculpt is at a point, like `front` for a loft.
export function frontOf({points,faces}){
 const size=96,low=-.48,step=.96/size,depth=new Float32Array(size*size).fill(-1)
 for(let i=0;i<faces.length;i+=3){
   const [a,b,c]=[0,1,2].map(k=>points[faces[i+k]]),area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
   if(area<=0)continue
   const range=k=>[Math.ceil((Math.min(a[k],b[k],c[k])-low)/step),Math.floor((Math.max(a[k],b[k],c[k])-low)/step)]
   const [x0,x1]=range(0),[y0,y1]=range(1)
   for(let iy=y0;iy<=y1;iy++)for(let ix=x0;ix<=x1;ix++){
     const x=low+ix*step,y=low+iy*step
     const u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/area,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/area
     if(u<-1e-6||v<-1e-6||u+v>1+1e-6)continue
     const z=a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]),k=iy*size+ix
     if(z>depth[k])depth[k]=z
   }
 }
 return (x,y)=>{
   const u=(x-low)/step,v=(y-low)/step,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j,at=(a,b)=>Math.max(0,depth[b*size+a]??0)
   return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t
 }
}
// Part of a sculpt with each triangle split in four, for a finer edge.
export function finer({points,normals,faces},keep,drop=()=>false){
 const out={points:[],normals:[],faces:[]},seen=new Map(),half=(a,b)=>a.map((v,i)=>(v+b[i])/2)
 const put=(a,b)=>{
   const key=a<b?a*65536+b:b*65536+a
   if(!seen.has(key)){seen.set(key,out.points.length);out.points.push(half(points[a],points[b]));const n=half(normals[a],normals[b]),l=Math.hypot(...n)||1;out.normals.push(n.map(v=>v/l))}
   return seen.get(key)
 }
 for(let i=0;i<faces.length;i+=3){
   const [a,b,c]=faces.slice(i,i+3)
   if(![a,b,c].some(k=>keep(points[k]))||[a,b,c].some(drop))continue
   const [A,B,C,p,q,r]=[put(a,a),put(b,b),put(c,c),put(a,b),put(b,c),put(c,a)]
   out.faces.push(A,p,r,p,B,q,r,q,C,p,q,r)
 }
 return out
}
