// A skirt is a ring of panels hanging from the waist. Each one swings out just as
// far as the legs push it, together with its neighbors, so it lies over both
// thighs like cloth and never parts between them.
import * as T from 'three'

const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export const panels=12
export const angleOf=k=>k/panels*Math.PI*2
const down=V(),axis=V(),turn=Q(),hip=V(),knee=V(),ankle=V(),points=Array.from({length:14},V)
const goal=new Float64Array(panels),push=new Float64Array(panels)

// `f.skirt` is {waist: the top of each panel, long, thigh: how thick a leg is,
// open: how far it leans out at rest}. `swung` is how far the bowler just turned.
export function drape(f,swung,dt,fresh){
 const {bone,skirt}=f,{waist,long,thigh,open}=skirt,wide=waist[0].length()*Math.PI/panels
 // Turning on the spot opens it out, and it settles when the turn stops.
 const now=bone.hips.quaternion,last=skirt.facing??=now.clone(),turned=2*Math.atan2(now.y,now.w)-2*Math.atan2(last.y,last.w);last.copy(now)
 const speed=dt>0&&!fresh?Math.abs(Math.atan2(Math.sin(turned),Math.cos(turned))+Math.atan2(Math.sin(swung),Math.cos(swung)))/dt:0
 const k=skirt.flare=(skirt.flare??0)+(ease((speed-2)/9)-(skirt.flare??0))*Math.min(1,dt*(speed>2?9:5))
 // Points down the middle of both legs, as the hips see them.
 let n=0
 for(const side of ['R','L']){
   hip.copy(bone['leg'+side].position);turn.copy(bone['leg'+side].quaternion)
   knee.copy(bone['knee'+side].position).applyQuaternion(turn).add(hip);turn.multiply(bone['knee'+side].quaternion)
   ankle.copy(bone['ankle'+side].position).applyQuaternion(turn).add(knee)
   for(const t of [.2,.4,.6,.8,1])points[n++].lerpVectors(hip,knee,t)
   for(const t of [.25,.5])points[n++].lerpVectors(knee,ankle,t)
 }
 down.set(0,-1,0).applyQuaternion(turn.copy(now).invert())
 for(let i=0;i<panels;i++){
   const a=angleOf(i),x=Math.sin(a),z=Math.cos(a),at=waist[i];push[i]=0
   for(const p of points){
     const dx=p.x-at.x,dz=p.z-at.z,low=at.y-p.y,out=dx*x+dz*z,beside=Math.max(0,Math.abs(dx*z-dz*x)-wide),far=Math.hypot(out,low)
     if(beside>=thigh||far>long+.04||low<0&&out<0)continue
     push[i]=Math.max(push[i],Math.min(1.5,Math.atan2(out,low)+Math.asin(Math.min(1,Math.sqrt(thigh*thigh-beside*beside)/far))))
   }
   goal[i]=Math.max(push[i],open+Math.atan2(down.x*x+down.z*z,-down.y),.02)+.62*k
 }
 // Cloth between two raised panels is held up by both, and falls away beside them.
 for(const list of [goal,push])for(let pass=0;pass<4;pass++)for(let i=0;i<panels;i++){
   const l=list[(i+panels-1)%panels],r=list[(i+1)%panels];list[i]=Math.max(list[i],Math.min(l,r)-.03,Math.max(l,r)-.75)
 }
 const swing=skirt.swing??=Array.from({length:panels},()=>({at:0,speed:0})),step=Math.min(.05,dt)/2
 for(let i=0;i<panels;i++){
   const s=swing[i],a=angleOf(i)
   if(fresh||!dt)s.at=goal[i],s.speed=0
   else for(let j=0;j<2;j++){s.speed+=(150*(goal[i]-s.at)-15*s.speed)*step;s.at+=s.speed*step}
   if(s.at<push[i]){s.at=push[i];s.speed=Math.max(0,s.speed)}
   bone['panel'+i].quaternion.setFromAxisAngle(axis.set(-Math.cos(a),0,Math.sin(a)),s.at-open)
 }
}
