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
 const legs=rounded(leg,4),bottom=legs[0][0],arch=.016,[,,deep,ahead]=ringAt(rings,seat),lean=ahead/2
 const limb=y=>{const [,x,r,z]=ringAt(legs,min(y,legs.at(-1)[0]));return [x,r,z]},[mid]=limb(crotch)
 // How much deeper than wide a thigh is at the top, to meet the body.
 const stout=r=>max(1,min(1.3,.95*deep/r))
 // Points on one leg, on the left. `u` runs from the middle of the front around the
 // outside to the middle of the back, with a quarter of the points on each side of
 // the front of the thigh.
 function thigh(u,y,apart){
   // A thigh is deeper at the top. There it is flat in front, behind and on the inside,
   // so that two of them side by side close like one piece of cloth.
   const [x,r,z]=limb(y),a=(u*2-.5)*PI,high=smooth(y,knee,crotch),full=max(0,min(1,(y-knee)/(crotch-knee)))**2,p=sin(a)<0?2/mix(1,.16,high):2,far=(abs(sin(a))**p+abs(cos(a))**p)**(-1/p),out=sin(a)*far
   return [x+(out<0?x-max(apart,x-r):r)*out,mix(z,lean,full)+r*mix(1,stout(r),full)*cos(a)*far]
 }
 // The same points on the body, straight above.
 function hips(u,y){
   const [,w,d,z,p]=ringAt(rings,max(y,seat)),inner=u<.25||u>.75,from=Math.asin((mid/w)**(p/2))
   if(inner){const x=mid*4*min(u,1-u);return [x,z+(u<.5?d:-d)*(1-(x/w)**p)**(1/p)]}
   const a=mix(from,PI-from,u*2-.5);return [w*power(sin(a),p),z+d*power(cos(a),p)]
 }
 // From 0 at the seat to 1 at the crotch. Between the thighs the cloth hangs flat, as
 // far out as they are, down to a narrow edge where it turns under the body.
 const edge=.022,straight=.6
 // From the body into the thigh, which goes on at the slope that it starts with.
 const [,wide,flush]=limb(crotch),run=2*(seat-crotch)/(crotch-knee)
 const into=(from,to,t)=>mix(from,to,t*t*(3-2*t))+t*t*(1-t)*run*(lean-flush+sign(to)*wide*(stout(wide)-1))
 function half(u,v){
   const q=max(0,v-straight)/(1-straight)*PI/2,y=v<straight?mix(seat,crotch+edge,v/straight):crotch+edge*(1-sin(q)),t=(seat-y)/(seat-crotch),k=t*t*(3-2*t),[x0,z0]=hips(u,y),[x1,z1]=thigh(u,y,0)
   if(u>=.25&&u<=.75)return [mix(x0,x1,k),y,into(z0,z1,t)]
   const flat=into(z0,thigh(u<.5?.25:.75,y,0)[1],t),back=abs(flat-z1),turn=v===1?back:min(edge,back)*(1-cos(q))
   return [u===0||u===1?0:mix(x0,x1,k),y,flat+(u<.5?-turn:turn)]
 }
 // The row at some height.
 const row=y=>y>crotch+edge?(seat-y)/(seat-crotch-edge)*straight:straight+(1-straight)*Math.asin(min(1,1-(y-crotch)/edge))*2/PI
 const below=(u,y)=>{const s=min(1,(crotch-y)/arch),[x,z]=thigh(u,y,gap*(1-(1-s)**2)**.5);return [x,y,z]}
 return {
   // How far out the side seam is.
   side:y=>y>=seat?hips(.5,y)[0]:y<=crotch?below(.5,y)[0]:half(.5,row(y))[0],
   middle:y=>limb(y)[2],
   // A band around one leg.
   band:(s,x,y,high,out,paint)=>s.sheet(3,24,(v,u,i)=>{const [a,b,c]=below(x>0?u:1-u,y+(i<2?-high:high)/2),[m,,w]=limb(y),k=i%3?out:-.01,l=Math.hypot(a-m,c-w)||1;return [x*(a+(a-m)/l*k),b,c+(c-w)/l*k]},paint,{wrap:true}),
   // How wide a shirt must be at some height to hang over them, and how far it must
   // reach to the front and the back. The legs turn at `hinge`, and the shirt leaves
   // room for them to swing by `swing`.
   room(y,p,hinge,swing){
     const at=u=>y>seat?hips(u,y)[1]:half(u,row(max(y,crotch)))[2]
     const heights=[0,.25,.5,.75,1].map(t=>mix(min(y,seat),crotch-.04,t)),wide=y>seat?hips(.5,y)[0]:max(...heights.map(h=>this.side(h))),bulge=(1-(mid/wide)**p)**(-1/p)
     let front=at(.25),behind=at(.75)
     for(const h of heights)for(const turn of [swing/2,swing])for(const u of [.25,.75]){
       const z=h>crotch?half(u,row(h))[2]:below(u,h)[2],down=hinge-h,out=abs(z)*cos(turn)+down*sin(turn)
       if(hinge-down*cos(turn)+abs(z)*sin(turn)<y-.02)continue
       if(u<.5)front=max(front,out);else behind=min(behind,-out)
     }
     return [wide,max(at(0),front*bulge),min(at(1),behind*bulge)]
   },
   sew(s,paint,joint,end=bottom){
     const few=s.detail<.6?.5:s.detail<1?.75:1,n=k=>max(2,Math.round(k*few)),steps=(from,to,k)=>Array.from({length:k},(_,i)=>mix(from,to,(i+1)/k))
     const rows=[[top,'tuck'],[top,'body'],...steps(top,seat,n(3)).map(y=>[y,'body']),...steps(0,1,n(9)).map(v=>[v,'half']),...[.12,.45,1].map(t=>[crotch-arch*t,'leg']),...steps(crotch-arch,end,n(Math.ceil((crotch-end)/.045))).map(y=>[y,'leg']),[end,'leg'],[end,'close']].reverse()
     const parted=i=>rows[i][1]!=='leg'&&rows[i][1]!=='close'
     for(const [side,x] of [['R',-1],['L',1]]){
       s.joint(joint(side))
       const cols=n(24),grid=rows.map(([at,kind])=>Array.from({length:cols+1},(_,j)=>{
         const t=j/cols,u=x>0?t:1-t
         let v=kind==='half'?half(u,at):kind==='leg'||kind==='close'?below(u,at):(([a,b])=>[u===0||u===1?0:a,at,b])(hips(u,at))
         // The waistband turns in, and the bottoms are closed.
         if(kind==='tuck')v=[v[0]*.8,at-.01,v[2]*.8]
         if(kind==='close'){const [a,,b]=limb(at);v=[mix(a,v[0],.001),at,mix(b,v[2],.001)]}
         return [x*v[0],v[1],v[2]]
       }))
       // The weave is as wide as the cloth, counted from the side seam.
       const across=grid.map(row=>{const far=[0];for(let j=1;j<=cols;j++)far[j]=far[j-1]+Math.hypot(row[j][0]-row[j-1][0],row[j][2]-row[j-1][2]);return far.map(d=>d-far[cols/2|0])})
       // Where the cloth turns under the body it keeps the light of the front of the thigh,
       // so the turn doesn't show as a crease.
       const drape=(i,j)=>{const y=grid[i][0][1],from=Math.round(j<cols/2?cols/4:cols*.75);if((j<from)===(j<cols/2)&&y<seat&&y>crotch-arch*1.01)return y<crotch?[from]:[from,abs(grid[i][j][0])/mid]}
       s.sheet(rows.length-1,cols,(_,t,i,j)=>grid[i][j],paint,{wrap:i=>!parted(i)||rows[i][1]==='half'&&rows[i][0]===1,fold:parted,drape,weave:(v,t)=>{const i=Math.round(v*(rows.length-1)),j=Math.round(t*cols);return [across[i][j],grid[i][j][1]]}})
     }
   }
 }
}
