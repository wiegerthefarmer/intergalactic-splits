// The parts that poses are made of. A negative x turn swings an arm forward, and
// `out` raises it to the side. Feet listed in `f.feet` stay where they are put
// while the body moves above them.
import {Quaternion,Euler} from 'three'
import {sides,outward} from './limbs.js'

export const sin=Math.sin,cos=Math.cos,PI=Math.PI
export const mix=(a,b,t)=>a+(b-a)*t
export const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Snap to a pose and hold it, for sharp moves.
export const snap=(t,hold=.35)=>{const i=Math.floor(t);return i+ease((t-i)/hold)}
export const wave=t=>.5-.5*cos(t*2*PI)

export function rest(f){
 for(const [n,b] of Object.entries(f.bone)){b.position.set(...f.rest[n]);b.rotation.set(0,0,0);b.scale.set(1,1,1)}
 f.feet={R:null,L:null};f.hands={R:null,L:null};f.shout=f.clutch=0;f.quick=f.steps=f.holding=false;f.floats=f.bite=null;f.glow=0
 for(const side of sides)curl(f,side,.26)
}
// Close the fingers, from 0 for flat to about 1.5 for a fist.
export function curl(f,side,amount,thumb=amount*.6){
 const s=outward(side)
 f.bone['fingers'+side].rotation.z=f.bone['tips'+side].rotation.z=-s*amount
 f.bone['thumb'+side].rotation.set(0,s*thumb*.5,-s*thumb)
}
// Roll the forearm so the palm, which faces the body at 0, faces forward at 1.
export function palm(f,side,amount){
 f.bone['elbow'+side].rotation.y=f.bone['wrist'+side].rotation.y=outward(side)*amount*PI/4
}
// Stand on both feet, `wide` further apart than the hips.
export function stand(f,wide=0,turn=.12){
 for(const side of sides)f.feet[side]={x:outward(side)*(f.stance+wide),yaw:outward(side)*turn}
}
export function arm(f,side,swing=0,out=0,bend=0,twist=0){
 const s=side==='R'?-1:1
 f.bone['arm'+side].rotation.set(-swing,twist*s,out*s)
 f.bone['elbow'+side].rotation.set(-bend,0,0)
}
// A hand resting on the hip, elbow out.
export function hip(f,side){
 const s=side==='R'?-1:1
 f.bone['arm'+side].rotation.set(.3,0,.72*s)
 f.bone['elbow'+side].rotation.set(-.35,0,-1.75*s)
}
export function leg(f,side,swing=0,out=0,bend=0,foot=swing-bend){
 const s=side==='R'?-1:1
 f.bone['leg'+side].rotation.set(-swing,0,out*s)
 f.bone['knee'+side].rotation.x=bend
 f.bone['ankle'+side].rotation.set(foot,0,-out*s)
 f.feet[side]=null
}
// Bend both knees and lower the body to match, with the feet planted.
export function squat(f,depth,out=0){
 const a=Math.min(1.1,depth),long=f.hip-.15
 f.bone.hips.position.y-=long*(1-cos(a)*cos(out))+.012
 stand(f,long*sin(out),.12+out*.7)
}
export const shout=(f,open)=>{f.shout=open}
const turned=new Quaternion(),wanted=new Quaternion(),euler=new Euler()
// Hang an arm in the room rather than from the chest, whichever way the body leans.
export function hang(f,side,swing,out=0,bend=0,twist=0){
 const s=outward(side)
 turned.copy(f.bone.hips.quaternion).multiply(f.bone.chest.quaternion).invert()
 wanted.setFromEuler(euler.set(-swing,twist*s,out*s,'XYZ'))
 f.bone['arm'+side].quaternion.copy(turned.multiply(wanted))
 f.bone['elbow'+side].rotation.set(-bend,0,0)
}
