// The two behind the counters. Shelby, a snail with a bowling ball for a shell,
// minds the pro shop and keeps one eye on your face and the other on your shoes.
// Big Dipper, a bear with four arms and the night sky in its fur, runs the snack
// bar. Nobody can bowl as them: like the bowlers in creatures.js, each is a body
// that figure.js builds, and here is also what they do and say.
import * as T from 'three'
import {front,patterns,sculptor,vinyl} from './sculpt.js'
import {bend,placeOf,sides,outward} from './limbs.js'
import {drift,swing} from './cords.js'

const {sin,cos,PI,min,max,abs,hypot}=Math,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(b,v))
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},range=n=>Array.from({length:n},(_,i)=>i)
const glide=(from,to,dt,rate)=>dt>0?from+(to-from)*(1-Math.exp(-dt*rate)):to
const V=(...a)=>new T.Vector3(...a),Q=()=>new T.Quaternion(),spot=V(),way=V(),turn=Q(),flip=Q(),euler=new T.Euler(),basis=new T.Matrix4()
const loose=vinyl(),prop=make=>{const s=sculptor(24);make(s);const m=new T.Mesh(s.build(),loose);m.frustumCulled=false;return m}
const steel={color:'#c9cfdd',gloss:1,hard:true},paper={color:'#fffaf0',gloss:.05}

// Whoever `f.notice` points at, seen from the figure, and how close they are to the
// counter from 0 to 1. `since` counts from the moment they walked up.
function guest(f,dt){
 const own=f.own??={clock:0,near:0,since:99,at:V(0,1.6,3)}
 own.clock+=dt
 let here=false
 if(f.notice){own.at.copy(f.notice);f.group.worldToLocal(own.at);here=hypot(own.at.x,own.at.z)*f.group.scale.x<4.4&&own.at.z>.3}
 if(here&&!own.here)own.since=0
 own.here=here;own.since+=dt;own.near=glide(own.near,here?1:0,dt,4)
 return own
}
// Turn an eye to a point in the figure's space, a share `k` of the way.
function glance(f,side,at,k){
 const b=f.bone['look'+side];placeOf(f,b.parent,spot,turn);way.copy(b.position).applyQuaternion(turn).add(spot)
 way.subVectors(at,way).applyQuaternion(turn.invert())
 b.quaternion.slerp(flip.setFromEuler(euler.set(clamp(-Math.atan2(way.y,hypot(way.x,way.z)),-.6,.75),clamp(Math.atan2(way.x,way.z),-.85,.85),0,'YXZ')),k)
}
const place=(f,bone,mesh,at)=>{placeOf(f,f.bone[bone],spot,turn);mesh.position.copy(way.set(...at).applyQuaternion(turn)).add(spot)}
// An apron on the front of a shirt, from `low` to `high`, with a band around the neck.
const apron=({s,shirt,neck,nw},paint,half,low,high)=>{
 s.patch(shirt,-half,half,()=>low,x=>high-.35*max(0,abs(x)-half*.6),paint,{lift:.021,cols:16,rows:14})
 for(const x of [-1,1])s.tube([[x*half*.62,high-.02,front(shirt,half*.62,high-.02)+.026],[x*(nw+.045),neck-.03,front(shirt,nw+.04,neck-.05)*.6],[x*(nw+.03),neck+.012,-.03]],[.015,.015],paint,{segs:7,flat:1.5})
}

// ---- Shelby ----
const stalk=4,tipOf=side=>'cord'+(side==='R'?0:1)+'-'+(stalk-1)
// A bowling ball that grew: the coil winds out from the middle of one side.
function shell(s,at,size,tilt){
 const q=Q().setFromEuler(new T.Euler(...tilt)),put=(x,y,z)=>way.set(x*.84,y,z).multiplyScalar(size).applyQuaternion(q).add(spot.set(...at)).toArray()
 const rows=52,cols=72,groove=(v,u)=>{const r=v*6.4-u;return r-Math.floor(r)},wound=v=>1-smooth(v,.3,.4)
 const night=new T.Color('#3b1470'),plum=new T.Color('#b02fc4'),pink=new T.Color('#ff6fb5'),c=new T.Color()
 s.sheet(rows,cols,(v,u)=>{const b=v*PI,a=u*2*PI,r=1+.15*(sin(PI*groove(v,u))**.55-1)*wound(v)+.16*(1-smooth(v,0,.3));return put(cos(b)*r,sin(b)*cos(a)*r,sin(b)*sin(a)*r)},{color:'#7d2bb0',gloss:.35,hard:true,each:i=>{
   const v=Math.floor(i/(cols+1))/rows,u=i%(cols+1)/cols,g=groove(v,u),marble=.5+.5*sin(u*2*PI*2+v*9+1.4*sin(v*7+u*2*PI))
   c.copy(night).lerp(plum,marble).lerp(pink,.75*smooth(marble,.72,1));return c.lerp(pink,.45*wound(v)*smooth(sin(g*PI),.5,1)).lerp(night,.9*wound(v)*(1-smooth(min(g,1-g),.02,.17))).toArray()
 }},{wrap:true})
 // Drilled for two fingers and a thumb.
 for(const [b,a,r] of [[1.42,-.62,.1],[1.42,-.98,.1],[1.12,-.8,.12]]){
   const n=[cos(b),sin(b)*cos(a),sin(b)*sin(a)],e=new T.Euler().setFromQuaternion(q.clone().multiply(Q().setFromUnitVectors(V(0,0,1),V(...n).normalize())))
   s.orb(...put(...n),r*size,r*size,.012,{color:'#0d0714',gloss:.2},{turn:[e.x,e.y,e.z],segs:16})
 }
}
const Snail={
 skin:'#8fdcc0',skull:[[-.34,.1,.12,.03],[-.31,.2,.2,.03],[-.2,.285,.3,.03],[-.06,.285,.3,.01],[.08,.265,.27,-.01],[.2,.19,.2,-.01],[.26,.09,.1,-.01],[.28,.03,.03,-.01]],
 neck:[.13,.95,.06],thin:.86,bald:true,wrap:true,pale:[.0,.2,'#fdf3d2',.75],
 head({s,c,puppet,balls,stud,id,shade,face,f}){
   puppet(false,'',{eyes:false,nose:false,frown:false})
   const [ex,ey,ez]=Snail.eye;balls(ex,ey,ez,.112,false,{seat:q=>id[tipOf(q<0?'R':'L')],lid:{color:shade(c.skin,-.14),pattern:patterns.felt}})
   // Two short feelers under the nose, and freckles.
   for(const q of [-1,1])s.tube([[q*.17,.0,f(.17,0)-.03],[q*.23,.02,f(.2,0)+.05],[q*.27,.065,f(.2,0)+.1]],[.03,.024,.027],c.hide,{segs:10})
   for(const [x,y,z,r] of [[.6,.5,.35,.03],[.8,.2,.3,.022],[.5,.8,-.2,.035],[.9,.3,-.2,.03]])for(const q of [-1,1])stud([q*x,y,z],r,{color:shade(c.skin,-.24),pattern:patterns.felt},{tall:.2})
   return {rig:{eye:Snail.eye,w:face.mouth.w,deep:face.mouth.deep,mouth:face.mouth,brow:[ex,.2,ez],room:.05,bulge:0}}
 },
 eye:[.225,.57,.13],
 body(space){
   const {s,c,cord,headY,B,owners,shoulderY,shirt,neck,mid,hip,id,nw}=space,k=B.head,[ex,ey,ez]=Snail.eye
   for(const side of sides){
     const x=outward(side);cord('head',[[.125,.2,.05],[.145,.3,.055],[.17,.39,.075],[.2,.48,.105],[ex,ey,ez]].map(([a,b,d])=>[x*a*k,headY+b*k,d*k]),[.078,.06,.052,.05,.062].map(r=>r*k),c.hide,{segs:16})
     for(const n of ['lid','low','look'])owners[n+side]=tipOf(side)
   }
   s.joint(id.chest);shell(s,[.27,shoulderY+.18,-.36],.47,[.12,-.98,.1])
   s.joint(id.chest);apron(space,{color:'#8a4b26',gloss:.35,pattern:patterns.felt},.2,hip+.03,neck-.13)
   // A tape measure around the neck.
   const tape={color:'#ffd23b',gloss:.3}
   for(const q of [-1,1]){
     const at=(t,side=0)=>{const y=mix(neck-.02,q<0?mid-.04:mid+.05,t),x=q*(nw+.03+.02*t)+side*.024;return [x,y,front(shirt,x,y)+.034]}
     s.sheet(14,1,(v,u)=>at(v,(u-.5)*2),tape);for(let i=1;i<12;i++)s.tube([at(i/12,-1),at(i/12,i%2?-.1:.5)].map(([x,y,z])=>[x,y,z+.003]),[.0036,.0036],{color:'#17131f'},{segs:4,steps:1})
   }
   s.sheet(12,1,(v,u)=>{const a=mix(-1.25,1.25,v)+PI,r=nw+.045;return [sin(a)*r,neck+.02+(u-.5)*.045,cos(a)*r-.02]},tape)
   // A bow tie, because it is a shop.
   const z=front(shirt,0,neck-.06)+.045;for(const q of [-1,1])s.tube([[q*.01,neck-.045,z],[q*.05,neck-.04,z],[q*.088,neck-.04,z-.015]],[.014,.032,.042],{color:'#ff5a3c',gloss:.3},{flat:.55});s.orb(0,neck-.045,z+.006,.02,.024,.018,{color:'#ff5a3c',gloss:.3})
 },
 // One hand holds a shoe and the other polishes it, in no hurry at all.
 before(f){
   const own=f.own;if(!own||f.mode!=='idle')return
   const {bone}=f,hello=own.near*smooth(own.since,.1,.5)*(1-smooth(own.since,2.4,3)),t=own.clock,rub=f.still?0:sin(t*2.1),y=f.chestY
   bone.chest.rotation.x+=.1+.13*own.near;bone.head.rotation.x-=.1*own.near
   bone.head.rotation.y+=clamp(Math.atan2(own.at.x,own.at.z),-.7,.7)*.7*own.near;bone.head.rotation.z+=.09*hello*sin(t*3)
   f.hands.L={at:V(.13,y+.0,.38),twist:.5}
   f.hands.R={at:V(mix(-.1+.09*rub,-.46+.06*sin(t*7),hello),mix(y+.12+.012*cos(t*4.2),y+.42,hello),mix(.36,.26,hello)),twist:mix(.6,.1,hello)}
 },
 live(f){
   const shoe=prop(s=>{
     const wide=.062,foot=(y,k,z=0)=>[y,wide*k,.135*k,z,2.6];s.loft([foot(-.012,.98),foot(.0,1.06),foot(.016,1.06),foot(.02,1)],{color:'#f2e4cb'},{segs:24})
     s.orb(0,.02,.0,.06,.075,.13,{color:'#e2283f',gloss:.9,hard:true},{segs:20,to:PI/2});s.orb(0,.02,.068,.061,.058,.072,{color:'#1fc7bd',gloss:.9,hard:true},{segs:18,to:PI/2});s.orb(0,.03,-.07,.057,.1,.062,{color:'#fff1d6',gloss:.9,hard:true},{segs:18,to:PI/2})
     s.orb(0,.125,-.055,.036,.012,.046,{color:'#17131f'},{segs:14});for(let i=0;i<3;i++)s.tube([[-.03,.1-i*.012,.0+i*.026],[.03,.1-i*.012,.0+i*.026]],[.0065,.0065],{color:'#fffaf0'},{segs:5})
   }),cloth=prop(s=>{s.orb(0,0,0,.055,.026,.07,{color:'#fff1d6',pattern:patterns.felt},{segs:14});s.sheet(6,16,(v,u)=>{const a=u*2*PI,r=.045+.035*v;return [sin(a)*r,-.008-.035*v+.012*v*sin(a*5),cos(a)*r*1.2]},{color:'#ffd9a0',pattern:patterns.felt},{wrap:true})})
   f.group.add(shoe,cloth);const eye=V(),feet=V(),job=V(),far=V(),goal=V()
   f.step=dt=>{
     const own=guest(f,dt),by=drift(f),t=own.clock,joy=f.part==='joy'?1:0
     feet.set(own.at.x,.1,own.at.z);place(f,'wristL',shoe,[-.02,-.15,.05]);job.copy(shoe.position)
     shoe.position.y+=.05;shoe.rotation.set(.35,-1.15+.12*sin(t*.7),0);place(f,'wristR',cloth,[.03,-.13,.02])
     // Now and then both eyes agree. Most of the time each has its own business.
     const beat=t%9,both=smooth(beat,5.4,5.8)*(1-smooth(beat,7.6,8))
     for(const [i,side] of sides.entries()){
       const s=outward(side),mine=i?1:0,drop=mine?own.near*smooth(own.since,1.1,1.6)*(1-both):0
       eye.set(own.at.x,own.at.y,own.at.z).lerp(feet,drop)
       far.set(3*sin(t*.31+i*2.1),1.4+.5*sin(t*.23+i),3.5);if(mine)far.lerp(job,1-both)
       goal.copy(far).lerp(eye,own.near)
       swing(f,f.cords[i],dt,by,(j,g,u)=>{
         const w=u*u,up=.07*sin(t*1.3+i*2)+.06*own.near+.13*joy*(.5+.5*sin(t*9+i*PI))
         g.x+=w*(s*.03*sin(t*.9+i)+clamp(goal.x-g.x,-1,1)*.1+s*.07*drop);g.y+=w*(up-.17*drop);g.z+=w*(.05*sin(t*.8+i*1.4)+.1*own.near+.16*drop)
       },{firm:60,slow:9,floor:0})
       glance(f,side,goal,.92)
     }
   }
   return [shoe,cloth]
 }
}

// ---- Big Dipper ----
// The seven stars, from the handle to the lip of the ladle, across `1` each way.
const ladle=[[-1,.42],[-.56,.5],[-.24,.2],[.1,-.02],[.16,-.52],[.82,-.56],[.96,.06]],starry={color:'#fff3b0',glow:1.1}
const Bear={
 skin:'#4a4fc0',skull:[[-.37,.12,.14,.02],[-.33,.25,.24,.02],[-.18,.365,.33,.02,2.1],[0,.385,.335,-.02,2.1],[.16,.355,.31,-.03],[.29,.23,.22,-.03],[.36,.11,.12,-.03],[.385,.03,.03,-.03]],
 neck:[.17,.85,.03],thin:1.12,bald:true,wrap:true,pale:[-.02,.16,'#e4dcff',.8],hide:skin=>({color:skin,pattern:patterns.plush}),
 head({s,c,puppet,shade,on,f}){
   puppet(false,shade(c.skin,-.35))
   for(const [x,y,r] of [[-.27,.2,.034],[-.13,.265,.022],[.2,.27,.03],[.3,.17,.022],[.05,.235,.018],[-.33,.06,.02],[.345,.04,.028],[-.3,-.06,.026],[.31,-.1,.018]]){
     const at=(a,k)=>{const px=x+sin(a+x*3)*k*r,py=y+cos(a+x*3)*k*r;return [px,py,f(px,py)+.016]}
     s.sheet(1,8,(v,u,i,j)=>at(-u*2*PI,i?j%2?.3:1:0),starry)
   }
   // A paper hat between the ears, folded like a boat.
   on('dangle',()=>{
     // Long from side to side, with a point at either end and a fold along the top.
     const ring=(low,high,w0,w1,d0,d1,paint)=>s.sheet(3,44,(v,u)=>{const x=sin(u*2*PI),z=cos(u*2*PI);return [x*mix(w0,w1,v)+.01,mix(low,high,v)+.045*x*x*v-.05*x*x*(1-v)*(low<.33?1:.6),z*mix(d0,d1,v)*(1-.45*x*x)-.03]},paint,{wrap:true})
     ring(.33,.53,.19,.215,.15,.012,paper);ring(.325,.42,.2,.222,.165,.15,paper);ring(.35,.385,.206,.216,.168,.162,{color:'#ff2f8c',gloss:.2})
   })
 },
 body(space){
   const {s,c,at,id,owners,W,tall,neck,mid,hip,shoulderY,shoulderX,shirt,hand}=space
   // The second pair of arms, below the first. They hang straight, so they can reach.
   for(const side of sides){
     const x=outward(side)*(shoulderX-.015),y=shoulderY-.23*tall,elbow=y-.27,wrist=elbow-.26,[up,low,end]=['wing','fold','fin'].map(n=>n+side)
     at[up]=[x,y,0];at[low]=[x,elbow,0];at[end]=[x,wrist,0];owners[up]='chest';owners[low]=up;owners[end]=low
     s.joint((_,h)=>{const t=smooth(h,elbow-.07,elbow+.07);return [[id[low],1-t],[id[up],t]]})
     s.tube([[x*.9,y,0],[x,elbow,0],[x,wrist-.01,0]],[.096,.09,.08,.078,.066],c.hide,{steps:14})
     s.tube([[x*.8,y+.02,0],[x,elbow+.1,0]],[.118,.112],c.cloth,{blunt:true});s.tube([[x,elbow+.125,0],[x,elbow+.09,0]],[.117,.118],c.edge,{blunt:false})
     hand(x,wrist-.045,outward(side),id[end])
   }
   s.joint(id.chest);apron(space,paper,.215*W,hip+.02,neck-.1*tall)
   // Its own stars, on the apron.
   const put=([x,y])=>{const px=x*.155*W,py=mix(mid,neck,.36)+y*.1;return [px,py,front(shirt,px,py)+.03]}
   for(let i=0;i<6;i++)s.tube([put(ladle[i]),put(ladle[i+1])],[.0045,.0045],{color:'#8f8ff0'},{segs:5,steps:3});s.tube([put(ladle[6]),put(ladle[3])],[.0045,.0045],{color:'#8f8ff0'},{segs:5,steps:3})
   for(const q of ladle)s.orb(...put(q),.017,.017,.012,{color:'#ffb21f',glow:.5},{segs:10})
 },
 // The upper hands spin a pizza and shake a milkshake.
 before(f){
   const own=f.own;if(!own||f.mode!=='idle')return
   const {bone}=f,t=own.clock,y=f.chestY,x=f.reach,hello=own.near*smooth(own.since,.1,.5)*(1-smooth(own.since,2.2,2.8)),shake=f.still?0:(1-hello)*smooth(sin(t*.9),-.2,.2)
   bone.head.rotation.y+=clamp(Math.atan2(own.at.x,own.at.z),-.7,.7)*.75*own.near-.12*(1-own.near);bone.head.rotation.x-=.05*own.near
   bone.hips.rotation.z+=.03*sin(t*1.6)
   f.hands.R={at:V(-x-.27,y+.36+.09*(own.push??0),.2),twist:-.2}
   f.hands.L={at:V(x+mix(.17,.3,hello)+.05*hello*sin(t*8),y+mix(.2+.05*shake*sin(t*19),.42,hello),.27),twist:.1}
 },
 live(f){
   const dough=prop(s=>{
     const lump=a=>1+.035*sin(a*3)+.025*sin(a*5+1),disc=(r,y)=>(v,u)=>{const a=u*2*PI;return [sin(a)*r(v)*lump(a),y(v),cos(a)*r(v)*lump(a)]}
     s.sheet(8,40,disc(v=>.31*v,v=>-.028*v*v+.006),{color:'#f4d9a2',pattern:patterns.felt},{wrap:true});s.sheet(8,40,disc(v=>.31*(1-v),v=>-.028*(1-v)**2-.012),{color:'#ecca8a',pattern:patterns.felt},{wrap:true})
     s.tube(range(41).map(i=>{const a=i/40*2*PI,r=.31*lump(a);return [sin(a)*r,-.024,cos(a)*r]}),[.026,.026],{color:'#e8bd74',pattern:patterns.felt},{segs:8,steps:60})
   }),shaker=prop(s=>{s.loft([[-.12,.045,.045],[-.11,.05,.05],[.05,.066,.066],[.06,.07,.07],[.085,.07,.07],[.15,.045,.045],[.19,.04,.04],[.2,.03,.03]],steel,{segs:24});s.loft([[-.04,.0585,.0585],[.02,.065,.065]],{color:'#ff2f8c',gloss:.6},{open:true,segs:24})}),
    rag=prop(s=>s.sheet(8,10,(v,u)=>[(u-.5)*.26+.012*sin(v*9),.004+.005*sin(u*9+v*4),(v-.5)*.2+.01*sin(u*11)],{color:'#ff8ac0',tone:'#fffaf0',pattern:patterns.Checks}))
   f.group.add(dough,shaker,rag);const goal=V(),up=Q(),low=Q(),palms=V()
   f.step=dt=>{
     const own=guest(f,dt),t=own.clock,glad=f.part==='joy',y=f.chestY,x=f.reach
     // Thrown, spun and caught. A happy cook throws it higher.
     own.toss=(own.toss??0)+(f.still?0:dt/(own.high?1.5:1.15));if(own.toss>=1){own.toss%=1;own.high=glad||!own.high&&Math.floor(t*7)%4===0}
     const q=own.toss,air=clamp((q-.22)/.78),rise=own.high?.95:.45;own.push=q<.22?sin(q/.22*PI*.5):Math.exp(-9*air)-.5*smooth(air,.93,1);own.spin=(own.spin??0)+(f.still?0:dt*7)
     dough.position.set(-x-.3,y+.6+(f.still?0:.1*(own.push??0)*(1-smooth(air,0,.15))+rise*4*air*(1-air)),.22)
     dough.rotation.set(.24+.1*sin(own.spin*.5),own.spin,.1*cos(own.spin*.5),'XZY')
     place(f,'wristL',shaker,[-.04,-.1,.03]);shaker.quaternion.copy(turn).multiply(flip.setFromEuler(euler.set(1.45,0,.15)))
     // One of the lower hands wipes the counter, and the other leans on it.
     for(const side of sides){
       const s=outward(side),wipe=f.still?0:t*1.5
       if(side==='R')goal.set(-.27+.13*sin(wipe),f.bar+.012,.5+.045*cos(wipe*2));else goal.set(.36,f.bar,.46)
       bend(f,f.bone.chest,'wing'+side,'fold'+side,'fin'+side,goal,1,.9*s,up,low);f.bone['wing'+side].quaternion.copy(up);f.bone['fold'+side].quaternion.copy(low)
       // Flat on the counter, fingers ahead. The free ones drum on it.
       placeOf(f,f.bone['fold'+side],spot,turn);basis.makeBasis(palms.set(0,s,0),V(0,0,-1),V(-s,0,0))
       f.bone['fin'+side].quaternion.copy(turn.invert()).multiply(flip.setFromRotationMatrix(basis))
       if(side==='R')rag.position.set(goal.x,f.bar-.066,goal.z+.1)
     }
     const eyes=own.near>.02;if(eyes)for(const side of sides)glance(f,side,own.at,.8*own.near)
   }
   return [dough,shaker,rag]
 }
}
export const staff={Snail,Bear}

// What they say: Shelby when you walk up, and Big Dipper over each snack.
export const greetings=['Shelby: No rush. Ever.','Shelby: One eye on your shoes!','Shelby: I carry the best ball here.','Shelby: Size nine? Or is that a six?']
export const orders={
 'Strawberry shake':'Strawberry shake! Arm four made it.',Popcorn:'Popcorn! Popped by a passing comet.','Blue slush':'Blue slush! Fresh from Neptune.',
 'Hot dog':'Hot dog! One light year long.',Donut:'Donut! The black hole is free.','Slice of pizza':'Pizza! I tossed it myself.'
}
