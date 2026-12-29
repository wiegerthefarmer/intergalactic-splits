// Parts of a bowler that trail after the rest: tails and tentacles, which are rows
// of joints, and loose strips of cloth. Everything is measured in the figure's own
// space, facing +z.
import * as T from 'three'
import {placeOf} from './limbs.js'

const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
const at=V(),turn=Q(),to=V(),way=V(),bent=Q(),last=Q(),own=Q(),one=V(1,1,1)
// How the whole bowler moved since the last call, for things that lag behind. A jump
// across the room does not count.
export function drift(f){
 const g=f.group,now=(f.stood??={old:new T.Matrix4(),now:new T.Matrix4(),by:new T.Matrix4(),fresh:true})
 g.updateWorldMatrix(true,false)
 now.by.copy(g.matrixWorld).invert().multiply(now.old)
 const e=now.by.elements,still=now.fresh||Math.hypot(e[12],e[13],e[14])>.45
 if(still)now.by.identity()
 now.old.copy(g.matrixWorld);now.fresh=false
 return now.by
}
// A cord starts at `path[0]` on the bone `from`. `goal(j,out)` moves point j from where
// it would be if the cord were stiff to where it wants to be.
export function swing(f,cord,dt,by,goal,{firm=70,slow=11,floor=.03}={}){
 const {path,from}=cord,n=path.length,fresh=!cord.points||!(dt>0)
 cord.points??=path.map(V);cord.speed??=path.map(V);cord.goals??=path.map(V)
 placeOf(f,f.bone[from],at,turn)
 for(let j=0;j<n;j++){
   const g=cord.goals[j].set(path[j][0]-cord.root[0],path[j][1]-cord.root[1],path[j][2]-cord.root[2]).applyQuaternion(turn).add(at)
   if(j)goal?.(j,g,j/(n-1));if(j&&floor&&g.y<floor)g.y=floor
   const p=cord.points[j],v=cord.speed[j]
   if(!j||fresh){p.copy(g);v.set(0,0,0);continue}
   // Part of the way the bowler moved is left behind.
   p.lerp(to.copy(p).applyMatrix4(by),.75*j/n)
   for(let left=Math.min(.05,dt);left>0;left-=.0125){
     const h=Math.min(.0125,left),k=firm*(1.6-j/n)
     v.addScaledVector(to.subVectors(g,p),k*h).multiplyScalar(Math.exp(-slow*h));p.addScaledVector(v,h)
   }
 }
 // Nothing stretches.
 for(let j=1;j<n;j++){
   const p=cord.points[j],q=cord.points[j-1];to.subVectors(p,q);const l=to.length()||1
   p.copy(q).addScaledVector(to,cord.long[j-1]/l)
   if(floor&&p.y<floor)p.y=floor
 }
 lay(f,cord)
}
// Turn the joints so the cord passes through its points, without twisting it.
function lay(f,cord){
 last.copy(turn)
 for(let j=0;j<cord.path.length-1;j++){
   const b=f.bone[cord.name+j]
   to.subVectors(cord.points[j+1],cord.points[j]).normalize()
   way.copy(cord.ways[j]).applyQuaternion(last)
   own.copy(last);last.premultiply(bent.setFromUnitVectors(way,to))
   b.quaternion.copy(own.invert()).multiply(last)
 }
}
// A strip of cloth that hangs from a bone and flutters. `mesh` is a sheet of
// `rows` by 1, and `long` can change while it hangs.
export function strip({mesh,bone,spot,out,rows,wide}){
 const points=Array.from({length:rows+1},V),before=points.map(V),side=V(),dir=V(),face=V(),a=V(),b=V()
 let fresh=true
 const {position,normal}=mesh.geometry.attributes;mesh.frustumCulled=false
 return {mesh,step(f,dt,by,long,t,wind=0,curl=0){
   placeOf(f,f.bone[bone],at,turn);a.set(...spot).applyQuaternion(turn).add(at);dir.set(...out).applyQuaternion(turn).normalize()
   const seg=long/rows
   if(fresh||!(dt>0)){points.forEach((p,i)=>{p.copy(a).addScaledVector(dir,Math.min(i,1.5)*seg*.6);p.y-=Math.max(0,i-1)*seg;before[i].copy(p)});fresh=!(dt>0)}
   else{
     const h=Math.min(.034,dt)
     for(let i=1;i<=rows;i++){
       const p=points[i],q=before[i];p.lerp(to.copy(p).applyMatrix4(by),.8);q.lerp(to.copy(q).applyMatrix4(by),.8)
       to.subVectors(p,q).multiplyScalar(Math.exp(-3.4*h));q.copy(p);p.add(to);p.y-=9*h*h
       const w=wind*h*h*(i/rows);p.x+=w*(9*Math.sin(t*5.3+i*.8+spot[0]*9)+5*dir.x);p.y+=w*(8+7*Math.sin(t*4.1+i*.6));p.z+=w*(8*Math.cos(t*4.7+i*.7+spot[1]*7)+5*dir.z)
     }
     for(let k=0;k<6;k++){
       points[0].copy(a);points[1].lerp(to.copy(a).addScaledVector(dir,seg),.5)
       for(let i=1;i<=rows;i++){
         const p=points[i],q=points[i-1];to.subVectors(p,q);const l=to.length()||1,over=(l-seg)/l*.5
         p.addScaledVector(to,-over);if(i>1)q.addScaledVector(to,over)
         // Stay out of the body and off the floor.
         const r=Math.hypot(p.x,p.z),least=p.y>.95*f.hip&&p.y<f.chestY?f.waist*1.02:0
         if(r<least&&r>.001){p.x*=least/r;p.z*=least/r}
         if(p.y<.02)p.y=.02
       }
     }
   }
   side.set(-dir.z,0,dir.x).normalize();if(Math.abs(dir.y)>.9)side.set(1,0,0).applyQuaternion(turn)
   for(let i=0;i<=rows;i++){
     const p=points[i],q=points[Math.min(rows,i+1)],o=points[Math.max(0,i-1)]
     b.subVectors(q,o).normalize();side.addScaledVector(b,-side.dot(b)).normalize();face.crossVectors(side,b)
     const w=wide/2*(1-.25*(i/rows)**3)
     for(const [k,s] of [[0,-1],[1,1]]){position.setXYZ(i*2+k,p.x+side.x*s*w,p.y+side.y*s*w,p.z+side.z*s*w);normal.setXYZ(i*2+k,face.x,face.y,face.z)}
   }
   position.needsUpdate=normal.needsUpdate=true
 }}
}
