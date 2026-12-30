// Pants in one piece, cut the way a tailor does it: each half runs from the middle
// of the front around the outside to the middle of the back. The halves meet along
// the rise, and below the crotch each one closes into a leg.
import {ringAt,rounded} from './sculpt.js'

const {PI,sin,cos,min,max,abs,sign}=Math,mix=(a,b,t)=>a+(b-a)*t,smooth=(x,a,b)=>{const t=max(0,min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
const power=(v,p)=>sign(v)*abs(v)**(2/p)

// `rings` is the body at the hips and `leg` one leg from the bottom up, as rings of
// [height, distance from the middle, radius, z]. The pants start at `top`, leave the
// shape of the body at `seat`, and part at `crotch`, with a `gap` between the thighs.
// Thighs are deepest there and round from `knee` down.
export function trousers({rings,leg,top,seat,crotch,knee,gap}){
 const legs=rounded(leg,4),bottom=legs[0][0],arch=.016,[,,deep]=ringAt(rings,seat)
 const limb=y=>{const [,x,r,z]=ringAt(legs,min(y,legs.at(-1)[0]));return [x,r,z]},[mid]=limb(crotch)
 // Points on one leg, on the left. `u` runs from the middle of the front around the
 // outside to the middle of the back, with a quarter of the points on each side of
 // the front of the thigh.
 function thigh(u,y,apart){
   // A thigh is deeper at the top and flat on the inside, so the front and the seat
   // run down into it.
   const [x,r,z]=limb(y),a=(u*2-.5)*PI,high=smooth(y,knee,crotch),p=sin(a)<0?mix(2,3,high):2,out=power(sin(a),p)
   return [x+(out<0?x-max(apart,x-r):r)*out,z+r*mix(1,max(1,min(1.3,.95*deep/r)),high)*power(cos(a),p)]
 }
 // The same points on the body, straight above.
 function hips(u,y){
   const [,w,d,z,p]=ringAt(rings,max(y,seat)),inner=u<.25||u>.75,from=Math.asin((mid/w)**(p/2))
   if(inner){const [x]=thigh(u,crotch,0);return [x,z+(u<.5?d:-d)*(1-(x/w)**p)**(1/p)]}
   const a=mix(from,PI-from,u*2-.5);return [w*power(sin(a),p),z+d*power(cos(a),p)]
 }
 // From 0 at the seat to 1 at the crotch. In the middle the cloth goes straight down
 // and then turns under the body.
 function half(u,v){
   const edge=1-smooth(min(u,1-u),.06,.25),q=v*PI/2
   const y=mix(seat,crotch,mix(v,sin(q),edge)),k=mix(v*v*(3-2*v),1-max(0,cos(q))**.6,edge),[x0,z0]=hips(u,y),[x1,z1]=thigh(u,y,0)
   return [u===0||u===1?0:mix(x0,x1,k),y,mix(z0,z1,k)]
 }
 const below=(u,y)=>{const s=min(1,(crotch-y)/arch),[x,z]=thigh(u,y,gap*(1-(1-s)**2)**.5);return [x,y,z]}
 return {
   // How far out the side seam is.
   side:y=>y>=seat?hips(.5,y)[0]:y<=crotch?below(.5,y)[0]:half(.5,(seat-y)/(seat-crotch))[0],
   middle:y=>limb(y)[2],
   // A band around one leg.
   band:(s,x,y,high,out,paint)=>s.sheet(3,24,(v,u,i)=>{const [a,b,c]=below(x>0?u:1-u,y+(i<2?-high:high)/2),[m,,w]=limb(y),k=i%3?out:-.01,l=Math.hypot(a-m,c-w)||1;return [x*(a+(a-m)/l*k),b,c+(c-w)/l*k]},paint,{wrap:true}),
   // How wide a shirt must be at some height to hang over them, and how far it must
   // reach to the front and the back. The legs turn at `hinge`, and the shirt leaves
   // room for them to swing by `swing`.
   room(y,p,hinge,swing){
     const v=max(0,min(1,(seat-y)/(seat-crotch))),at=u=>y>seat?hips(u,y)[1]:half(u,u===.25||u===.75?v:Math.asin(v)*2/PI)[2]
     const heights=[0,.25,.5,.75,1].map(t=>mix(min(y,seat),crotch-.04,t)),wide=y>seat?hips(.5,y)[0]:max(...heights.map(h=>this.side(h))),bulge=(1-(mid/wide)**p)**(-1/p)
     let ahead=at(.25),behind=at(.75)
     for(const h of heights)for(const turn of [swing/2,swing])for(const u of [.25,.75]){
       const z=h>crotch?half(u,(seat-h)/(seat-crotch))[2]:below(u,h)[2],down=hinge-h,out=abs(z)*cos(turn)+down*sin(turn)
       if(hinge-down*cos(turn)+abs(z)*sin(turn)<y-.02)continue
       if(u<.5)ahead=max(ahead,out);else behind=min(behind,-out)
     }
     return [wide,max(at(0),ahead*bulge),min(at(1),behind*bulge)]
   },
   sew(s,paint,joint,end=bottom){
     const few=s.detail<.6?.5:s.detail<1?.75:1,n=k=>max(2,Math.round(k*few)),steps=(from,to,k)=>Array.from({length:k},(_,i)=>mix(from,to,(i+1)/k))
     const rows=[[top,'tuck'],[top,'body'],...steps(top,seat,n(3)).map(y=>[y,'body']),...steps(0,1,n(9)).map(v=>[v,'half']),...[.12,.45,1].map(t=>[crotch-arch*t,'leg']),...steps(crotch-arch,end,n(Math.ceil((crotch-end)/.045))).map(y=>[y,'leg']),[end,'leg'],[end,'close']].reverse()
     const parted=i=>rows[i][1]!=='leg'&&rows[i][1]!=='close',wide=limb(crotch)[1]
     for(const [side,x] of [['R',-1],['L',1]]){
       s.joint(joint(side))
       s.sheet(rows.length-1,n(24),(_,t,i)=>{
         const [at,kind]=rows[i],u=x>0?t:1-t
         let v=kind==='half'?half(u,at):kind==='leg'||kind==='close'?below(u,at):(([a,b])=>[u===0||u===1?0:a,at,b])(hips(u,at))
         // The waistband turns in, and the bottoms are closed.
         if(kind==='tuck')v=[v[0]*.8,at-.01,v[2]*.8]
         if(kind==='close'){const [a,,b]=limb(at);v=[mix(a,v[0],.001),at,mix(b,v[2],.001)]}
         return [x*v[0],v[1],v[2]]
       },paint,{wrap:i=>!parted(i)||rows[i][1]==='half'&&rows[i][0]===1,fold:parted,weave:(_,t,v)=>[(t-.5)*2*PI*wide,v[1]]})
     }
   }
 }
}
