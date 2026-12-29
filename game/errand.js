// What happens between shots, for the TV and for anyone looking around: the bowler
// collects the ball from the return, or heads back to the bench when their turn is over.
import {Vector3} from 'three'
import {act,walk,paces,pickUp,standOff,heldBall,feelingOf} from './moves.js'
import {contact,rollIn,places,resting,hoodZ} from './house.js'

// How long each walk to the return takes. Rise starts from the bench itself, for
// people who can see the whole room, where the TV cuts to someone already on the way.
const arrival={Fetch:1.35,Arrive:1,Rise:2.3}
export const errandTime=kind=>2.3+arrival[kind]
// How long someone stays on the lane with their joy or their grief before they leave.
export const lingers=felt=>feelingOf(felt?.how)?1.1:.1
// When the ball comes out of the hood, and when it knocks into the others.
const rolls=.2
export const knocks=rolls+contact
const smooth=(t,a,b)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)}
const mix=(a,b,t)=>a+(b-a)*t
// Where the ball waits.
const rest=[1.43,resting,hoodZ+places[0]],waiting=new Vector3(...rest),point=new Vector3()
// `kind` is Fetch after a shot, Arrive or Rise from the bench for a new turn, or
// Leave. `felt` is how the last throw went: what it is, the move and for how long.
export function errand(f,kind,t,{x:from=0,seed,hand,felt,from:seat}){
 const {group}=f,stand=[rest[0]-standOff(f),rest[2]]
 const go=(a,b,k,facing)=>{
   group.position.set(mix(a[0],b[0],k),0,mix(a[1],b[1],k))
   group.rotation.y=facing??Math.atan2(b[0]-a[0],b[1]-a[1])
 }
 const steps=(a,b,k,seconds)=>{const far=Math.hypot(b[0]-a[0],b[1]-a[1]);return paces(f,far,k,far/seconds*1.2)}
 const line=[from,.55]
 const feel=feelingOf(felt?.how)
 if(kind==='Leave'){
   const wait=lingers(felt),seat=[.3,6.2],k=smooth(t,wait,wait+3.3),way=Math.atan2(seat[0]-line[0],seat[1]-line[1])
   if(t<wait){group.position.set(line[0],0,line[1]);group.rotation.y=mix(Math.PI,way,smooth(t,0,.55));act(f,felt.move,felt.t,{seed,hand})}
   else{go(line,seat,k);walk(f,steps(line,seat,k,3.3),t,{seed,hand,feel})}
   return
 }
 const start=kind==='Rise'?seat:kind==='Fetch'?line:[.3,6.1],arrive=arrival[kind],there=smooth(t,0,arrive)
 f.lifting=null
 if(there<1){
   // Turn to face the return over the last step.
   const way=Math.atan2(stand[0]-start[0],stand[1]-start[1]),face=Math.PI/2,turn=smooth(there,.8,1)
   if(kind==='Rise'){
     // Around whoever is looking, on the side of the return.
     const by=[1.6-start[0]*.25,6.4],p=[0,1].map(i=>mix(start[i],by[i],there)),q=[0,1].map(i=>mix(by[i],stand[i],there)),ahead=Math.atan2(q[0]-p[0],q[1]-p[1])
     go(p,q,there,ahead+Math.atan2(Math.sin(face-ahead),Math.cos(face-ahead))*turn)
   }else go(start,stand,there,way+Math.atan2(Math.sin(face-way),Math.cos(face-way))*turn)
   walk(f,steps(start,stand,there,arrive),t,{seed,hand,feel:kind==='Fetch'?feel:''});return
 }
 const lifted=(t-arrive)/1.05,turn=smooth(t,arrive+.9,arrive+1.35),k=smooth(t,arrive+1.05,arrive+2.5),lane=[.2,2.5]
 // Face the return, then turn left to the lane.
 go(stand,lane,k,mix(Math.PI/2,Math.atan2(lane[0]-stand[0],lane[1]-stand[1])+2*Math.PI,turn))
 if(lifted<1)f.lifting=pickUp(f,lifted,waiting,{hand,t,seed},f.lifted??=new Vector3())
 else if(k>0)walk(f,steps(stand,lane,k,1.45),t,{seed,hand,ball:true})
 else act(f,'idle',t,{seed,hand,ball:true})
}
// The ball rolls up out of the return, then goes where the hands go.
export function errandBall(f,kind,t,hand,out){
 const arrive=arrival[kind]
 if(t<arrive)return out.set(rest[0],rest[1],hoodZ+rollIn(t-rolls))
 heldBall(f,hand,false,out)
 return f.lifting?out.lerp(point.copy(f.lifting),1-smooth((t-arrive)/1.05,.85,1)):out
}
