// Telekinesis, for a bowler who never touches the ball. It floats in front of one
// raised hand, circles the body in the approach and swoops down to the lane. Snacks
// come to the mouth the same way. All places are in the figure's own space.
import {Vector3,Quaternion} from 'three'
import {placeOf,sides,outward} from './limbs.js'
import {sin,cos,mix,ease,hang,curl} from './poses.js'

const main=hand=>hand>0?['R','L']:['L','R'],turn=new Quaternion(),spot=new Vector3(),way=new Vector3(),tip=new Vector3(),none=new Quaternion()
const lift=.95,arms=f=>[-f.rest.elbowR[1],-f.rest.wristR[1]]
// What floats, and how large the glow around it is.
const float=(f,x,y,z,size=1)=>{f.floats=(f.floating??=new Vector3()).set(x,y,z);f.glow=size}
// Where a ball waits: over the palm of a hand held out in front.
const home=(f,hand)=>{const [a,b]=arms(f);return [-hand*(f.reach+.15),f.chestY-a*cos(lift)+.46,a*sin(lift)+b*.95+.11]}
function reach(f,hand,t){
 const [a,b]=main(hand)
 hang(f,a,lift+.03*sin(t*1.7),.2,.62+.05*sin(t*2.1),-.1);curl(f,a,.15,.1)
 hang(f,b,.42+.04*sin(t*1.5+1),.2,.95,.1);curl(f,b,.4,.3);f.holding=true
}
export function hover(f,hand,t=0){
 const [x,y,z]=home(f,hand);reach(f,hand,t);float(f,x,y+.018*sin(t*2.3),z)
}
// A smooth line through `keys`, each a moment and a place. It starts at rest.
function along(keys,p){
 let i=1;while(i<keys.length-1&&keys[i][0]<p)i++
 const [a,b]=[keys[i-1],keys[i]],h=b[0]-a[0],u=(p-a[0])/h
 const slope=(k,c)=>k===0?0:k===keys.length-1?(keys[k][c]-keys[k-1][c])/(keys[k][0]-keys[k-1][0]):(keys[k+1][c]-keys[k-1][c])/(keys[k+1][0]-keys[k-1][0])
 return [1,2,3].map(c=>(1+2*u)*(1-u)**2*a[c]+u*(1-u)**2*h*slope(i-1,c)+u*u*(3-2*u)*b[c]+u*u*(u-1)*h*slope(i,c))
}
const boo=(f,after,t)=>{for(const side of sides){const w=side==='R'?0:1.4;hang(f,side,mix(.95,2.25,after)+.08*sin(t*9+w)*after,.32+.12*after,mix(.5,.72,after)+.1*sin(t*11+w)*after);curl(f,side,mix(.2,.7,after)+.25*sin(t*13+w)*after)}}
// Once around the bowler, then low past the side and away.
export function orbit(f,{p,after,recover,hand,t}){
 const [x,y,z]=home(f,hand),s=-hand,far=Math.max(.73,f.waist+.47),top=f.chestY
 // It keeps clear of the hands in front and of the hem beside the feet.
 const front=Math.max(.8,z+.2),[bx,by,bz]=along([[0,x,y,z],[.13,x*.95,y+.1,front-.02],[.29,-s*.3,top+.26,front+.1],[.43,-s*(far+.12),top+.16,.32],[.55,-s*far*.85,top+.02,-.5],[.65,-s*.1,top-.05,-far],[.76,s*far*.85,top*.76,-far*.7],[.88,s*(f.reach+.46),top*.4,.05],[1,s*(f.reach+.185),.34,1]],Math.min(1,p))
 float(f,bx,by+.018*sin(t*2.3)*(1-ease(p/.1)),bz,p<1?1:0)
 const [a,b]=main(hand),up=ease(p/.24),down=ease((p-.74)/.26),free=ease(after*1.15)*(1-recover)
 if(free>0)boo(f,free,t)
 else{
   hang(f,a,mix(mix(lift,1.3,up),.12,down),mix(.2,.34,up)*(1-.6*down),mix(mix(.62,.4,up),.25,down),-.1);curl(f,a,.15,.1)
   hang(f,b,mix(mix(.42,1.25,up),.9,down),mix(.2,.45,up),mix(.95,.45,up),.1);curl(f,b,.25,.2)
 }
 f.holding=p<1;f.quick=recover<.3
}
// Both hands lift it overhead, then bring it down between them.
export function overhead(f,{p,after,wind,t}){
 const k=f.headSize,top=f.headY+.42*k+.32,rise=ease(p/.42),up=Math.max(wind,rise)
 const y=mix(f.chestY+.05,top,up),z=mix(.88,.64,up)
 const [bx,by,bz]=p<.46?[0,mix(y,top+.05,rise),mix(z,.62,rise)]:along([[.3,0,top+.05,.62],[.46,0,top+.05,.62],[.66,0,top*.86,.96],[.84,0,f.chestY*.7,1.06],[1,0,.32,1]],p)
 float(f,bx+.012*sin(t*1.9)*(1-rise),by+.02*sin(t*2.3)*(1-rise),bz,p<1?1:0);(f.ballAt??=new Vector3()).copy(f.floats)
 const free=ease(after*1.15)
 if(free>0)boo(f,free,t)
 else{const down=ease((p-.5)/.45),high=Math.max(wind*.85,rise);for(const side of sides){hang(f,side,mix(mix(1.0,1.95,high),.6,down),mix(.12,.2,high),mix(.5,.3,high));curl(f,side,.15,.1)}}
 f.quick=true;f.holding=p<1
}
// The same trips through the bowler's own eyes, from the camera: x toward the bowling
// hand, y up and -z ahead. The hands wait low in the picture and move along with the ball
// as far as `conducts` says. `side` is 1 for the bowling hand and -1 for the other.
const trips={
 orbit:[[0,.06,-.27,-1.75],[.14,0,-.1,-1.8],[.32,-.85,.02,-1.5],[.46,-1.6,-.1,-.2],[.6,-.2,-.35,1.2],[.73,1.25,-.35,.1],[.85,.68,-.42,-1.35],[1,.25,-.9,-1.8]],
 overhead:[[0,0,-.27,-1.75],[.3,0,.2,-1.6],[.5,0,.75,-1.15],[.68,0,.2,-1.7],[.84,0,-.55,-1.9],[1,0,-.95,-1.8]]
},conducts={
 orbit:[[0,0,0,0],[.14,.02,.12,0],[.32,-.32,.17,0],[.46,-.45,.02,.1],[.6,-.15,-.14,.15],[.74,-.05,-.2,.1],[.88,0,-.12,0],[1,.04,.1,-.1]],
 overhead:[[0,0,0,0],[.3,0,.3,0],[.5,0,.42,.05],[.72,0,.1,-.1],[.86,0,-.2,-.1],[1,0,.1,-.1]]
}
export function throughEyes(p,granny,aspect){
 const way=granny?'overhead':'orbit',[x,y,z]=along(conducts[way],p),wide=Math.min(.42,aspect*.56)
 return {ball:along(trips[way],p),hand:side=>[(side+2*x)*wide,y-.68,z-1.32]}
}
// The ball drifts up out of the return while a hand beckons it over. `k` is from 0 to
// 1 and `from` is where the ball waits.
export function beckon(f,k,from,{hand,t}){
 const [x,y,z]=home(f,hand),held=ease((k-.22)/.68),high=.16*sin(Math.PI*held),out=ease(k/.3),[a,b]=main(hand)
 reach(f,hand,t)
 hang(f,a,mix(.2,mix(1.25,lift,held),out),.2,mix(.3,mix(.25,.62,held)+.22*sin(t*8)*out*(1-held),out),-.1);curl(f,a,mix(.2,.35+.3*sin(t*8)*(1-held),out),.1)
 float(f,mix(from.x,x,held),mix(from.y,y,held)+high,mix(from.z,z,held),ease((k-.08)/.2));f.holding=k>.1
}
// A snack floats too, and tips itself toward the mouth. `drink` stays level.
const nibble=new Quaternion()
export function treat(f,hand,t,k){
 const [x,y,z]=home(f,hand);reach(f,hand,t);float(f,x*.92,y-.1+.018*sin(t*2.3),z,.82*k);f.serve??=new Quaternion();f.serve.setFromAxisAngle(way.set(0,1,0),.25*sin(t*.9))
}
export function feed(f,place,up,drink,k){
 placeOf(f,f.bone.mouth,spot,turn);spot.add(way.set(0,0,f.lips-f.rest.mouth[2]).applyQuaternion(turn));tip.set(...place)
 if(drink)nibble.setFromAxisAngle(way.set(1,0,0),-.2)
 else nibble.setFromUnitVectors(tip.clone().normalize(),way.set(0,.25,-1).normalize())
 f.serve.slerp(nibble,up);spot.sub(tip.multiplyScalar(k).applyQuaternion(f.serve));f.floats.lerp(spot,up);f.glow*=1-.35*up
}
