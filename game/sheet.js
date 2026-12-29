// The bedsheet over a ghost. Threads run from the crown to the hem. Each one is
// pulled tight over whatever holds it up, which is the head, the shoulders, raised
// arms or a knee, and hangs straight down from the last of them.
import * as T from 'three'
import {sculptor,vinyl} from './sculpt.js'
import {placeOf,sides} from './limbs.js'

const {sin,cos,PI,abs,max,min,hypot,sign}=Math,V=()=>new T.Vector3(),mix=(a,b,t)=>a+(b-a)*t,smooth=(v,a,b)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const cloth=vinyl(),power=(v,p)=>sign(v)*abs(v)**(2/p)
const at=V(),turn=new T.Quaternion(),p=V(),q=V(),face=V(),limb=V(),limbTurn=new T.Quaternion(),neck=V()
// `rings` is the head from the crown down to where the cloth leaves it, in the
// head bone's own space. `hem` is how high the sheet ends.
export function sheet(f,{rings,paint,hem,fine}){
 const around=fine?72:32,top=rings.length-1,down=fine?22:12,rows=top+down,wide=around+1
 const s=sculptor(24);s.sheet(rows,around,(v,u,i)=>[sin((u-.5)*2*PI)*(.1+v),-v*2,cos((u-.5)*2*PI)*(.1+v)],paint,{wrap:true,weave:(v,u)=>[(u-.5)*2.6,2.1*(1-v)]})
 // The rows run down, so the front is on the other side.
 const g=s.build();g.index.array.reverse();const mesh=new T.Mesh(g,cloth);g.boundingSphere=new T.Sphere(new T.Vector3(0,1.1,0),2.4)
 const {position,normal}=g.attributes,pos=position.array,nor=normal.array,goal=new Float32Array(down*around*3),speed=new Float32Array(down*around*3),long=new Float32Array(around)
 const head=Array.from({length:around},V),props=Array.from({length:14},()=>({p:V(),r:0}))
 // What the sheet lies on.
 function hold(){
   let n=0;const put=(r,x=0,y=0,z=0)=>{props[n].r=r;props[n++].p.set(x,y,z).applyQuaternion(limbTurn).add(limb)}
   for(const side of sides){
     placeOf(f,f.bone['arm'+side],limb,limbTurn);put(.1)
     const elbow=f.rest['elbow'+side][1],wrist=f.rest['wrist'+side][1];put(.085,0,elbow*.55)
     placeOf(f,f.bone['elbow'+side],limb,limbTurn);put(.08);put(.075,0,wrist*.6);put(.075,0,wrist-.07)
     placeOf(f,f.bone['knee'+side],limb,limbTurn);put(.13)
   }
   placeOf(f,f.bone.chest,limb,limbTurn);put(f.waist*.86,0,.08)
   placeOf(f,f.bone.hips,limb,limbTurn);put(f.waist+.03)
 }
 const line=new Float32Array(40),found=new Float32Array(props.length*2)
 // The thread at angle `a` from (r,y) outward: corners as distance and height.
 function pull(a,r,y){
   const sa=sin(a),ca=cos(a);let many=0
   for(const o of props){
     const dx=o.p.x-neck.x,dz=o.p.z-neck.z,out=dx*sa+dz*ca,off=max(0,abs(dx*ca-dz*sa)-o.r*.45),reach=out+o.r-off*.42,high=o.p.y+o.r*.72-off*off*1.5-off*.3
     if(reach>r+.004&&high>.12){found[many*2]=reach;found[many*2+1]=high;many++}
   }
   line[0]=r;line[1]=y;let n=1
   for(;n<18;n++){
     const x=line[n*2-2],h=line[n*2-1];let best=-1e9,k=-1
     for(let i=0;i<many;i++){const run=found[i*2]-x;if(run<.004)continue;const rise=min(.35,(found[i*2+1]-h)/run);if(rise>best){best=rise;k=i}}
     if(k<0)break
     line[n*2]=found[k*2];line[n*2+1]=min(h+.35*(found[k*2]-x),found[k*2+1])
   }
   return n
 }
 let ready=false
 function shape(){
   placeOf(f,f.bone.head,at,turn);neck.set(0,rings[0][0],0).applyQuaternion(turn).add(at)
   rings.forEach(([y,w,d,z,k],i)=>{
     for(let j=0;j<=around;j++){
       const a=(j/around-.5)*2*PI;p.set(w*power(sin(a),k),y,z+d*power(cos(a),k)).applyQuaternion(turn).add(at)
       const o=(i*wide+j)*3;pos[o]=p.x;pos[o+1]=p.y;pos[o+2]=p.z;if(i===top&&j<around)head[j].copy(p)
     }
   })
   // The sheet hangs from the middle of the head.
   neck.set(0,0,0);for(const h of head)neck.addScaledVector(h,1/around)
   hold()
   for(let j=0;j<around;j++){
     const h=head[j],a=Math.atan2(h.x-neck.x,h.z-neck.z),n=pull(a,hypot(h.x-neck.x,h.z-neck.z),h.y),sa=sin(a),ca=cos(a)
     if(!ready){let far=0;for(let i=1;i<n;i++)far+=hypot(line[i*2]-line[i*2-2],line[i*2+1]-line[i*2-1]);long[j]=far+line[n*2-1]-hem-.012*cos(a*7+1)}
     const fold=.55*cos(a*9+.5)+.4*cos(a*14+2)+.45*cos(a*5+1.2)
     let i=1,gone=0
     for(let k=1;k<=down;k++){
       const want=long[j]*k/down
       let r,y
       for(;;){
         if(i>=n){r=line[n*2-2];y=line[n*2-1]-(want-gone);break}
         const l=hypot(line[i*2]-line[i*2-2],line[i*2+1]-line[i*2-1])
         if(want-gone<=l){const t=(want-gone)/l;r=mix(line[i*2-2],line[i*2],t);y=mix(line[i*2-1],line[i*2+1],t);break}
         gone+=l;i++
       }
       const loose=smooth(k/down,.22,1);r+=(.012+.042*loose)*fold*smooth(k/down,.1,.4)+.075*loose
       const o=((k-1)*around+j)*3;goal[o]=neck.x+sa*r;goal[o+1]=max(.02,y);goal[o+2]=neck.z+ca*r
     }
   }
   // Round off the corners, along the threads and across them.
   for(let pass=0;pass<2;pass++)for(let k=0;k<down;k++)for(let j=0;j<around;j++)for(let c=0;c<3;c++){
     const o=(k*around+j)*3+c,up=k?goal[o-around*3]:head[j].getComponent(c),low=k<down-1?goal[o+around*3]:2*goal[o]-up,l=goal[(k*around+(j+around-1)%around)*3+c],r=goal[(k*around+(j+1)%around)*3+c]
     goal[o]=goal[o]*.5+(up+low)*.13+(l+r)*.12
   }
 }
 function step(dt,by){
   shape()
   const fresh=!ready||!(dt>0);ready=true
   for(let k=0;k<down;k++){
     const t=(k+1)/down,firm=mix(420,64,t**.6),slow=mix(30,8.5,t),lag=.7*t
     for(let j=0;j<around;j++){
       const o=(k*around+j)*3,at=((k+1+top)*wide+j)*3
       if(fresh){for(let c=0;c<3;c++){pos[at+c]=goal[o+c];speed[o+c]=0}continue}
       p.set(pos[at],pos[at+1],pos[at+2]);q.copy(p).applyMatrix4(by);p.lerp(q,lag)
       for(let left=min(.05,dt);left>1e-5;left-=.0125){
         const h=min(.0125,left),keep=Math.exp(-slow*h)
         speed[o]=(speed[o]+(goal[o]-p.x)*firm*h)*keep;speed[o+1]=(speed[o+1]+(goal[o+1]-p.y)*firm*h)*keep;speed[o+2]=(speed[o+2]+(goal[o+2]-p.z)*firm*h)*keep
         p.x+=speed[o]*h;p.y+=speed[o+1]*h;p.z+=speed[o+2]*h
       }
       // A quick turn may twist the sheet, but not wring it out.
       const far=hypot(p.x-neck.x,p.z-neck.z),least=.82*hypot(goal[o]-neck.x,goal[o+2]-neck.z);if(far<least&&far>1e-4){p.x=neck.x+(p.x-neck.x)*least/far;p.z=neck.z+(p.z-neck.z)*least/far}
       pos[at]=p.x;pos[at+1]=max(.015,p.y);pos[at+2]=p.z
     }
   }
   for(let i=top+1;i<=rows;i++)for(let c=0;c<3;c++)pos[(i*wide+around)*3+c]=pos[i*wide*3+c]
   for(let i=0;i<=rows;i++)for(let j=0;j<=around;j++){
     const u=(max(0,i-1)*wide+j)*3,d=(min(rows,i+1)*wide+j)*3,l=(i*wide+(j?j-1:around-1))*3,r=(i*wide+(j<around?j+1:1))*3,o=(i*wide+j)*3
     p.set(pos[d]-pos[u],pos[d+1]-pos[u+1],pos[d+2]-pos[u+2]);q.set(pos[r]-pos[l],pos[r+1]-pos[l+1],pos[r+2]-pos[l+2])
     face.crossVectors(p,q);if(face.lengthSq()<1e-12)face.set(0,1,0).applyQuaternion(turn);face.normalize()
     nor[o]=face.x;nor[o+1]=face.y;nor[o+2]=face.z
   }
   position.needsUpdate=normal.needsUpdate=true
 }
 return {mesh,step}
}
