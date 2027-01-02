// Keeps feet on the floor and hands where they belong. A pose turns the joints
// and names the feet it wants planted; the legs are then solved to reach them.
// Everything is measured in the figure's own space, facing +z.
import * as T from 'three'
import {drape} from './skirt.js'

const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1)
const none=new T.Quaternion(),ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export const sides=['R','L']
export const outward=side=>side==='R'?-1:1
// The heel and the ball of the foot, seen from the ankle.
// Some shoes lift it, by `f.lift`.
const ball=new T.Vector3(),heel=new T.Vector3()

const chain=[]
// Where a bone is and how it is turned, below the figure's group.
export function placeOf(f,bone,at,turn){
 chain.length=0
 for(let b=bone;b&&b!==f.mesh;b=b.parent)chain.push(b)
 at.set(0,0,0);turn.identity()
 for(let i=chain.length-1;i>=0;i--){at.add(tmp.copy(chain[i].position).applyQuaternion(turn));turn.multiply(chain[i].quaternion)}
}
const tmp=V(),from=V(),to=V(),bent=V(),base=Q(),spin=Q(),tilt=Q(),pose=Q(),knee=Q(),foot=Q(),turn=new T.Euler()
// Turn a two-part limb so its end reaches `goal`. `fold` is -1 for a knee and 1
// for an elbow. `twist` swings the middle joint around the line to the goal.
export function bend(f,parent,upper,lower,end,goal,fold,twist,outUpper,outLower){
 placeOf(f,parent,from,base)
 to.copy(f.bone[upper].position).applyQuaternion(base).add(from)
 to.subVectors(goal,to).applyQuaternion(base.invert())
 const a=-f.rest[lower][1],b=-f.rest[end][1],far=Math.max(Math.abs(a-b)+.02,Math.min((a+b)*.998,to.length()))
 const angle=Math.PI-Math.acos(Math.max(-1,Math.min(1,(a*a+b*b-far*far)/(2*a*b))))
 bent.set(0,-a-b*Math.cos(angle),fold*b*Math.sin(angle))
 to.normalize()
 // A leg swings sideways from the hip. An arm turns toward its goal, so the
 // elbow hangs below it.
 const knees=fold<0,side=knees?Math.atan2(to.x,-to.y):Math.atan2(to.x,to.z)
 const lie=knees?Math.atan2(-to.z,Math.hypot(to.x,to.y)):Math.atan2(-Math.hypot(to.x,to.z),-to.y)
 spin.setFromAxisAngle(X,lie-Math.atan2(-bent.z,-bent.y))
 outUpper.setFromAxisAngle(knees?Z:Y,side).multiply(spin)
 if(twist)outUpper.premultiply(tilt.setFromAxisAngle(to,twist))
 outLower.setFromAxisAngle(X,-fold*angle)
}
const solved={leg:Q(),knee:Q(),ankle:Q(),toe:Q()},goal=V()
// `spec` is {x,y,z,pitch,yaw}: where the flat foot would stand, how far the heel
// is up, and which way the toes point. `open` spreads the knees,
// in radians. A raised heel rolls over the ball of the foot.
function leg(f,side,spec){
 const {x,y=0,z=0,pitch=0,yaw=0,open=0}=spec,floor=.1+(f.lift??0);ball.set(0,.03-floor,.11);heel.set(0,-floor,-.09)
 const pivot=pitch>0?ball:heel
 foot.setFromEuler(turn.set(pitch,yaw,0,'YXZ'))
 goal.copy(pivot).applyAxisAngle(tmp.set(0,1,0),yaw).sub(to.copy(pivot).applyQuaternion(foot))
 goal.x+=x;goal.y+=floor+y;goal.z+=z
 // Keep the sweeping toe at its intended height. Shorten the horizontal
 // reach when a wide pelvis or short leg would otherwise pull it off the lane.
 if((f.mode==='throw'||f.mode==='Watch')&&pitch>0&&z<0){
   placeOf(f,f.bone['leg'+side],from,base)
   const reach=-(f.rest['knee'+side][1]+f.rest['ankle'+side][1])*.997
   const span=Math.sqrt(Math.max(0,reach**2-(goal.y-from.y)**2))
   const dx=goal.x-from.x,dz=goal.z-from.z,d=Math.hypot(dx,dz)
   if(d>span){goal.x=from.x+dx*span/d;goal.z=from.z+dz*span/d}
 }
 // The knee turns out with the foot, as far as the hips have not turned already.
 tmp.set(0,0,1).applyQuaternion(f.bone.hips.quaternion)
 const out=yaw-Math.atan2(tmp.x,tmp.z),apart=Math.atan2(Math.sin(out),Math.cos(out))
 bend(f,f.bone.hips,'leg'+side,'knee'+side,'ankle'+side,goal,-1,apart*.7-open*outward(side),solved.leg,solved.knee)
 pose.copy(f.bone.hips.quaternion).multiply(solved.leg).multiply(solved.knee)
 solved.ankle.copy(pose.invert()).multiply(foot)
 solved.toe.setFromAxisAngle(X,-Math.max(0,pitch))
}
function plant(f,side,amount,lift=0){
 const spec=f.feet[side]
 leg(f,side,lift?{...spec,y:(spec.y??0)+lift}:spec)
 for(const part of ['leg','knee','ankle','toe'])f.bone[part+side].quaternion.slerp(solved[part],amount)
}
// `f.hands` names where each wrist should be, and how firmly it is held there.
function hold(f,side){
 const spec=f.hands[side]
 bend(f,f.bone['clav'+side],'arm'+side,'elbow'+side,'wrist'+side,spec.at,1,(spec.twist??.12)*outward(side),knee,pose)
 const w=spec.weight??1
 f.bone['arm'+side].quaternion.slerp(knee,w);f.bone['elbow'+side].quaternion.slerp(pose,w)
}
export const grab=f=>{for(const side of sides)if(f.hands[side])hold(f,side)}
const whole=Q(),dir=V()
// Moves are written for a stiff back and shoulders. Share each turn among the
// joints that would really make it, ending with the same reach.
function share(first,second,part){
 whole.copy(second.quaternion);first.quaternion.slerpQuaternions(none,whole,part)
 second.quaternion.copy(first.quaternion).invert().multiply(whole)
}
export function settle(f){
 const {bone}=f
 share(bone.spine,bone.chest,.5);share(bone.neck,bone.head,.42)
 for(const side of sides){
   const arm=bone['arm'+side],clav=bone['clav'+side],s=outward(side)
   dir.set(0,-1,0).applyQuaternion(arm.quaternion)
   const up=ease((dir.y+.75)/1.75)
   clav.rotation.set(0,-s*.3*dir.z*(1-.4*up),s*(.5*up-.04))
   arm.quaternion.premultiply(knee.copy(clav.quaternion).invert())
 }
 for(const side of sides)if(f.feet[side])plant(f,side,1)
}

// How quickly each joint follows a new pose. The body leads and the ends of the
// limbs arrive last, so nothing starts or stops all at once.
const haste={hips:1.35,spine:1.25,chest:1.1,neck:1,head:.85,elbowR:.85,elbowL:.85,dangle:1.2,rotor:1.2,lidR:4,lidL:4,lowR:3,lowL:3,lookR:3,lookL:3}
const drag=Q()
// Glide toward each new pose, so that switching moves never jumps, with planted
// feet held still.
export function soften(f,dt,rate=13){
 const {bone}=f,fresh=!bone.hips.userData.q
 if(f.mode!==f.lastMode){f.hold=fresh?1:0;f.lastMode=f.mode}
 f.hold=Math.min(1,(f.hold??0)+dt*4.5)
 for(const [name,b] of Object.entries(bone)){
   const last=b.userData
   if(!last.q){last.q=b.quaternion.clone();last.p=b.position.clone();continue}
   const k=1-Math.exp(-dt*rate*(haste[name]??1)*(f.quick?3.2:1))
   if((name==='elbowR'||name==='elbowL')&&!f.quick&&!f.holding){
     // A loose hand trails behind the forearm.
     drag.copy(b.quaternion).invert().multiply(last.q)
     bone['wrist'+name.at(-1)].quaternion.slerp(drag,.45)
   }
   b.quaternion.copy(last.q.slerp(b.quaternion,k));b.position.copy(last.p.lerp(b.position,k))
 }
 // Hands on the ball stay on it, whatever the back is still doing.
 for(const side of sides)if(f.hands[side]){
   hold(f,side)
   for(const part of ['arm','elbow'])bone[part+side].userData.q.copy(bone[part+side].quaternion)
 }
 // Feet that stand still step around when the body turns on the spot.
 const heading=f.group.rotation.y,swung=heading-(f.heading??heading),speed=dt>0?Math.abs(Math.atan2(Math.sin(swung),Math.cos(swung)))/dt:0
 f.heading=heading;f.turning=(f.turning??0)+(Math.min(1,speed/2.5)-(f.turning??0))*Math.min(1,dt*12)
 for(const side of sides)if(f.feet[side]){
   const beat=Math.max(0,outward(side)*Math.sin(heading*4.5)),lift=f.steps?0:f.turning*.09*beat
   plant(f,side,ease(f.hold),lift)
   for(const part of ['leg','knee','ankle','toe'])bone[part+side].userData.q.copy(bone[part+side].quaternion)
 }
 if(f.skirt)drape(f,fresh?0:swung,dt,fresh)
 // Tails, tentacles and whatever else moves by itself.
 f.step?.(fresh?0:dt)
}
