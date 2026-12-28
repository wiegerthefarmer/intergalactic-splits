// What the TV shows between shots: the bowler collects the ball from the
// return, or heads back to the bench when their turn is over.
import {Vector3} from 'three'
import {act,walk} from './moves.js'

export const errandTime=2.65
const smooth=(t,a,b)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
// Where the ball waits, and where the bowler stands to lift it.
const rest=[1.43,.63,4.29],stand=[.62,4.2]
const point=new Vector3()
// `kind` is Fetch after a shot, Arrive from the bench for a new turn, or Leave.
export function errand(f,kind,t,{x:from=0,seed,hand}){
 const {group}=f
 const go=(a,b,k,facing)=>{
   group.position.set(mix(a[0],b[0],k),0,mix(a[1],b[1],k))
   group.rotation.y=facing??Math.atan2(b[0]-a[0],b[1]-a[1])
 }
 const steps=(a,b,k)=>Math.sin(k*Math.hypot(b[0]-a[0],b[1]-a[1])/1.25*2*Math.PI)*.42*Math.min(1,k*8,(1-k)*8)
 const line=[from,.55]
 if(kind==='Leave'){
   const seat=[.3,6.2],k=smooth(t,.1,3)
   go(line,seat,k);walk(f,steps(line,seat,k),t,{seed,hand});return
 }
 const start=kind==='Arrive'?[.3,6.1]:line,there=smooth(t,0,1.15)
 const reach=smooth(t,1.1,1.45)*(1-smooth(t,1.55,1.95)),held=t>1.5
 if(there<1){go(start,stand,there);walk(f,steps(start,stand,there),t,{seed,hand});return}
 const turn=smooth(t,1.85,2.15),k=smooth(t,2,3.1),lane=[.2,1.6]
 // Face the return, then turn left to the lane.
 go(stand,lane,k,mix(Math.PI/2,Math.PI+.2,turn))
 if(held&&reach===0)walk(f,steps(stand,lane,k),t,{seed,hand,ball:true})
 else act(f,'Reach',t,{seed,hand,reach})
}
// The ball rolls up out of the return, then goes where the hand goes.
export function errandBall(f,kind,t,grip,out){
 out.set(rest[0],rest[1],mix(3.5,rest[2],smooth(t,.2,1)))
 return out.lerp(grip(point),smooth(t,1.45,1.9))
}
