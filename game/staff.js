// The two behind the counters. Shelby, a snail with a bowling ball for a shell, sits
// on the counter of the pro shop and keeps one eye on your face and the other on your
// shoes. Webster, a fuzzy spider, runs the snack bar with all eight legs. Nobody can
// bowl as them: like the bowlers in creatures.js, each is a body that figure.js
// builds, and here is also what they do and say. `bare` ones have no clothes, arms or
// legs of a person, only what `body` gives them.
import * as T from 'three'
import {patterns,sculptor,vinyl} from './sculpt.js'
import {placeOf,sides,outward} from './limbs.js'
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
 if(f.notice){own.at.copy(f.notice);f.group.worldToLocal(own.at);here=hypot(own.at.x,own.at.z)*f.group.scale.x<4.4&&own.at.z>-.8}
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
// A soft body along `path`, as thick as `wide` and `deep` there. `each` colours it from
// how far along (0 to 1) and how far around (0 is the front, or the top where it lies flat).
function trunk(s,path,wide,deep,paint,each,rows=44,cols=40){
 const line=new T.CatmullRomCurve3(path.map(p=>V(...p)),false,'centripetal'),d=V(),p=V(),n=V(),k=path.length-1
 const size=(list,v)=>{const q=v*k,i=min(k-1,Math.floor(q));return mix(list[i],list[i+1],smooth(q-i,0,1))}
 s.sheet(rows,cols,(v,u)=>{
   line.getPoint(v,p);line.getTangent(v,d);n.set(0,d.z,-d.y).normalize();if(n.y<0&&abs(d.y)<.3)n.negate()
   const a=u*2*PI;return [p.x+sin(a)*size(wide,v),p.y+n.y*cos(a)*size(deep,v),p.z+n.z*cos(a)*size(deep,v)]
 },{...paint,each:i=>each(Math.floor(i/(cols+1))/rows,i%(cols+1)/cols)},{wrap:true})
}

// ---- Shelby ----
const stalk=4,tipOf=side=>'cord'+(side==='R'?0:1)+'-'+(stalk-1)
// A bowling ball that grew: the coil winds out from the middle of one side.
function shell(s,at,size,tilt){
 const q=Q().setFromEuler(new T.Euler(...tilt)),put=(x,y,z)=>way.set(x*.84,y,z).multiplyScalar(size).applyQuaternion(q).add(spot.set(...at)).toArray()
 const rows=52,cols=72,groove=(v,u)=>{const r=v*6.4-u;return r-Math.floor(r)},wound=v=>1-smooth(v,.38,.47)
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
const Snail={bare:true,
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
   const {s,c,cord,headY,B,owners,neck,hip,at,id,shade}=space,k=B.head,[ex,ey,ez]=Snail.eye,g=hip-.12
   for(const side of sides){
     const x=outward(side);cord('head',[[.125,.2,.05],[.145,.3,.055],[.17,.39,.075],[.2,.48,.105],[ex,ey,ez]].map(([a,b,d])=>[x*a*k,headY+b*k,d*k]),[.078,.06,.052,.05,.062].map(r=>r*k),c.hide,{segs:16})
     for(const n of ['lid','low','look'])owners[n+side]=tipOf(side)
   }
   // The foot stays put, and the front of the body rises from it to the head.
   const rise=[at.hips[1]+.02,at.spine[1]+.05,at.chest[1]+.05,at.neck[1],neck+.09],names=['hips','spine','chest','neck','head']
   s.joint((x,y,z)=>{
     if(z<-.32)return [[id.hips,1]]
     let i=0;while(i<4&&y>rise[i+1])i++
     const q=i>3?0:smooth(y,rise[i],rise[i+1]);return i>3?[[id.head,1]]:[[id[names[i]],1-q],[id[names[i+1]],q]]
   })
   const skin=new T.Color(c.skin),cream=new T.Color('#fdf3d2'),moss=new T.Color(shade(c.skin,-.32)),paint=new T.Color(),felt={color:c.skin,pattern:patterns.felt}
   trunk(s,[[0,g+.03,-1.02],[0,g+.07,-.8],[0,g+.13,-.5],[0,g+.17,-.2],[0,g+.26,.03],[0,g+.45,.085],[0,mix(g+.45,neck,.55),.05],[0,neck+.0,.005],[0,neck+.12,0]],
     [.015,.1,.2,.25,.26,.23,.2,.18,.16],[.012,.06,.12,.17,.2,.2,.185,.17,.15],felt,(v,u)=>{
       // Paler down the front, with moss-green spots in rows along the back.
       const up=v>.45,belly=up?smooth(cos(u*2*PI),.45,.9)*smooth(v,.45,.58):0,spot=sin(v*58+2*sin(u*12))*sin(u*2*PI*7+Math.floor(v*18.5)*1.3)
       return paint.copy(skin).lerp(moss,.75*smooth(spot,.45,.7)*(1-belly)).lerp(cream,.8*belly).toArray()
     },60,44)
   // The hem of the foot, in soft waves.
   s.joint(id.hips)
   const edge=(a,r)=>{const z=cos(a),x=sin(a),w=z>0?.275:.275*(1-.8*smooth(-z,.35,1)),wave=1+.035*sin(a*17);return [x*w*r*wave,(z>0?.36*z:.98*z)*r*wave-.04]}
   s.sheet(10,96,(v,u)=>{const a=u*2*PI,e=v*PI*.5,[x,z]=edge(a,.62+.38*sin(e));return [x,g+.012+.075*cos(e)+.012*sin(a*17)*sin(e),z]},{color:shade(c.skin,.35),pattern:patterns.felt},{wrap:true})
   s.sheet(2,96,(v,u)=>{const [x,z]=edge(u*2*PI,1-v*.95);return [x,g+.002,z]},{color:'#fdf3d2',gloss:.6},{wrap:true})
   s.joint([[id.hips,.8],[id.spine,.2]]);shell(s,[0,g+.61,-.5],.5,[-.12,0,.1])
 },
 // A snail glides along, and leans over to whoever comes up.
 before(f){
   const {bone,own}=f;if(!own)return
   const t=f.still?0:own.clock,near=own.near,yaw=mix(.5+.35*sin(t*.23),clamp(Math.atan2(own.at.x,own.at.z),-1.3,1.3),near),hello=near*smooth(own.since,.1,.6)*(1-smooth(own.since,2.4,3.2)),joy=f.part==='joy'?1:0
   bone.hips.position.set(f.rest.hips[0],f.rest.hips[1],f.rest.hips[2]+.07*sin(t*.35));bone.hips.rotation.set(0,0,0)
   const nod=.05*sin(t*.9)+.08*near,lean=.05*sin(t*.55)
   bone.spine.rotation.set(nod*.6,yaw*.2,lean);bone.chest.rotation.set(nod,yaw*.25,-lean*.6);bone.neck.rotation.set(-nod*.8,yaw*.2,0)
   bone.head.rotation.set(-.08*near-.05*sin(t*.9)-.12*joy,yaw*.35,.13*hello*sin(own.clock*3)+.04*sin(t*.5))
 },
 live(f,{hip}){
   const ground=hip-.12,shoe=prop(s=>{
     const foot=(y,k,z=0)=>[y,.062*k,.135*k,z,2.6];s.loft([foot(-.012,.98),foot(.0,1.06),foot(.016,1.06),foot(.02,1)],{color:'#f2e4cb'},{segs:24})
     s.orb(0,.02,.0,.06,.075,.13,{color:'#e2283f',gloss:.9,hard:true},{segs:20,to:PI/2});s.orb(0,.02,.068,.061,.058,.072,{color:'#1fc7bd',gloss:.9,hard:true},{segs:18,to:PI/2});s.orb(0,.03,-.07,.057,.1,.062,{color:'#fff1d6',gloss:.9,hard:true},{segs:18,to:PI/2})
     s.orb(0,.125,-.055,.036,.012,.046,{color:'#17131f'},{segs:14});for(let i=0;i<3;i++)s.tube([[-.03,.1-i*.012,.0+i*.026],[.03,.1-i*.012,.0+i*.026]],[.0065,.0065],{color:'#fffaf0'},{segs:5})
   })
   shoe.scale.setScalar(1.7);shoe.position.set(.5,ground+.02,.12);shoe.rotation.y=1.5
   f.base=ground;f.group.add(shoe);const eye=V(),feet=V(),job=V(),far=V(),goal=V()
   f.step=dt=>{
     const own=guest(f,dt),by=drift(f),t=own.clock,joy=f.part==='joy'?1:0
     feet.set(own.at.x,ground-1,own.at.z);job.copy(shoe.position)
     // Now and then both eyes agree. Most of the time each has its own business.
     const beat=t%9,both=smooth(beat,5.4,5.8)*(1-smooth(beat,7.6,8))
     for(const [i,side] of sides.entries()){
       const s=outward(side),mine=i?1:0,drop=mine?own.near*smooth(own.since,1.1,1.6)*(1-both):0
       eye.copy(own.at).lerp(feet,drop)
       far.set(2.4+2.4*sin(t*.31+i*2.1),ground+.9+.5*sin(t*.23+i),3.5);if(mine)far.lerp(job,1-both)
       goal.copy(far).lerp(eye,own.near)
       swing(f,f.cords[i],dt,by,(j,g,u)=>{
         const w=u*u,up=.07*sin(t*1.3+i*2)+.06*own.near+.13*joy*(.5+.5*sin(t*9+i*PI))
         g.x+=w*(s*.03*sin(t*.9+i)+clamp(goal.x-g.x,-1,1)*.1+s*.07*drop);g.y+=w*(up-.17*drop);g.z+=w*(.05*sin(t*.8+i*1.4)+.1*own.near+.16*drop)
       },{firm:60,slow:9,floor:0})
       glance(f,side,goal,.92)
     }
   }
   return [shoe]
 }
}

// ---- Webster ----
// Eight legs of three parts each, two by two from the front, right before left. The first
// four work. The others stand on the floor, with their knees up beside the body.
const parts=['a','b','c'],limb=(i,k)=>'limb'+i+parts[k],lengths=i=>i<4?[.54,.52,.24]:[.78,1.1,.26]
const Spider={bare:true,
 skin:'#5b35a8',skull:[[-.33,.14,.14,.02],[-.28,.26,.23,.02],[-.14,.365,.32,.02,2.1],[.02,.385,.335,-.02,2.1],[.16,.355,.31,-.03],[.27,.26,.24,-.03],[.34,.14,.15,-.03],[.37,.03,.03,-.03]],
 neck:[.17,.85,.03],thin:1.1,bald:true,wrap:true,pale:[.02,.18,'#ffc48a',.85],hide:skin=>({color:skin,pattern:patterns.plush}),
 head({s,c,puppet,shade,on,f}){
   puppet(false,'',{nose:false,frown:false})
   // Two big eyes, and six more that are only beads.
   for(const q of [-1,1])for(const [x,y,r] of [[.3,.12,.05],[.225,.245,.038],[.085,.285,.034]]){
     const z=f(x,y);s.orb(q*x,y,z+r*.15,r,r,r,{color:'#120a1c',gloss:1.4,hard:true},{segs:16});s.orb(q*x+r*.3,y+r*.42,z+r*.95,r*.24,r*.24,r*.16,{color:'#ffffff',glow:.8},{segs:8})
   }
   // Two short feelers beside the mouth, and a tooth at each corner of it.
   for(const q of [-1,1])s.tube([[q*.225,-.2,f(.225,-.2)-.04],[q*.255,-.225,f(.22,-.2)+.05],[q*.235,-.285,f(.2,-.2)+.1]],[.05,.05,.042],{color:'#ffb03a',pattern:patterns.plush},{segs:12})
   // A paper hat between the ears, folded like a boat.
   on('dangle',()=>{
     // Long from side to side, with a point at either end and a fold along the top.
     const ring=(low,high,w0,w1,d0,d1,paint)=>s.sheet(3,44,(v,u)=>{const x=sin(u*2*PI),z=cos(u*2*PI);return [x*mix(w0,w1,v)+.01,mix(low,high,v)+.045*x*x*v-.05*x*x*(1-v)*(low<.33?1:.6),z*mix(d0,d1,v)*(1-.45*x*x)-.03]},paint,{wrap:true})
     ring(.33,.53,.19,.215,.15,.012,paper);ring(.325,.42,.2,.222,.165,.15,paper);ring(.35,.385,.206,.216,.168,.162,{color:'#ff2f8c',gloss:.2})
   })
 },
 body(space){
   const {s,c,at,id,owners,shoulderY,shade,neck}=space,y0=shoulderY-.1
   const skin=new T.Color(c.skin),sun=new T.Color('#ffb03a'),rose=new T.Color('#ff5fa8'),paint=new T.Color()
   // The middle, which every leg grows from, and a waist to the big round end.
   s.joint((x,y)=>{const q=smooth(y,neck-.12,neck+.08);return [[id.chest,1-q],[id.head,q]]})
   s.orb(0,y0+.03,-.06,.3,.25,.31,c.hide,{segs:32});s.tube([[0,y0+.1,-.03],[0,neck+.12,0]],[.24,.2],c.hide,{segs:28})
   at.sac=[0,y0+.02,-.3];owners.sac='chest';s.joint(id.sac)
   s.tube([[0,y0+.02,-.25],[0,y0+.06,-.48]],[.12,.13],c.hide,{segs:20})
   const rows=64,cols=64;s.sheet(rows,cols,(v,u)=>{const a=v*PI,b=u*2*PI,w=1+.12*cos(a);return [.43*sin(a)*sin(b)*w,y0+.2+.4*sin(a)*cos(b)*w+.1*(1-cos(a))*.5,-.36-.43*(1-cos(a))]},{...c.hide,each:i=>{
     const v=Math.floor(i/(cols+1))/rows,u=i%(cols+1)/cols,ring=smooth(sin(v*PI*7+.5*cos(u*2*PI*6)),.35,.6)*smooth(v,.12,.2)*(1-smooth(v,.8,.86)),top=smooth(cos(u*2*PI),-.3,.1)
     return paint.copy(skin).lerp(sun,ring*top*(Math.floor(v*3.5+.4)%2?0:1)).lerp(rose,ring*top*(Math.floor(v*3.5+.4)%2?1:0)).toArray()
   }},{wrap:true})
   for(let i=0;i<8;i++){
     const [thigh,shin,foot]=lengths(i),pair=i>>1,x=i%2?1:-1,turn=[.75,.15,-.35,-.85][pair],px=x*.24*cos(turn),pz=-.06+.27*sin(turn),py=y0+(pair?0:.04),ys=[py,py-thigh,py-thigh-shin],end=ys[2]-foot,J=parts.map((_,k)=>id[limb(i,k)])
     parts.forEach((_,k)=>{at[limb(i,k)]=[px,ys[k],pz];owners[limb(i,k)]=k?limb(i,k-1):'chest'})
     s.joint((_,h)=>{const p=smooth(h,ys[1]-.05,ys[1]+.05),q=smooth(h,ys[2]-.04,ys[2]+.04);return [[J[0],p],[J[1],(1-p)*q],[J[2],1-q]]})
     // Striped, as if in socks.
     const top=ys[0]+.03,low=end+.03,bands=[[ys[1]+.06,ys[1]-.04,sun],[mix(ys[1],ys[2],.55)+.05,mix(ys[1],ys[2],.55)-.05,rose],[ys[2]-.01,ys[2]-.09,sun]]
     trunk(s,range(5).map(q=>[px,mix(top,low,q/4),pz]),[.08,.084,.07,.062,.042],[.08,.084,.07,.062,.042],c.hide,v=>{
       const h=mix(top,low,v);paint.copy(skin);for(const [a,b,tint] of bands)if(h<a&&h>b)paint.copy(tint);return paint.toArray()
     },60,14)
     s.orb(px,end+.045,pz,.056,.045,.056,{color:shade(c.skin,-.35),pattern:patterns.felt},{segs:14})
   }
 },
 // The body bobs between the legs, a little sideways so that the round end shows.
 before(f){
   const {bone,own}=f;if(!own)return
   const t=f.still?0:own.clock,near=own.near,joy=f.part==='joy'?1:0,yaw=clamp(Math.atan2(own.at.x,own.at.z),-.8,.8)*near,side=-.42
   bone.hips.position.set(f.rest.hips[0]+.03*sin(t*.8),f.rest.hips[1]+.022*sin(t*1.7)+.07*joy*abs(sin(t*7)),f.rest.hips[2]);bone.hips.rotation.set(0,side,.03*sin(t*.8))
   bone.spine.rotation.set(0,0,0);bone.chest.rotation.set(.03+.05*near,0,0)
   bone.neck.rotation.set(0,(yaw-side)*.4,0);bone.head.rotation.set(.03*sin(t*1.1)-.06*near,(yaw-side)*.6,.05*sin(t*.7)+.1*near*(1-smooth(own.since,1.6,2.4))*sin(own.clock*4))
 },
 live(f){
   const dough=prop(s=>{
     const lump=a=>1+.035*sin(a*3)+.025*sin(a*5+1),disc=(r,y)=>(v,u)=>{const a=u*2*PI;return [sin(a)*r(v)*lump(a),y(v),cos(a)*r(v)*lump(a)]}
     s.sheet(8,40,disc(v=>.31*v,v=>-.028*v*v+.006),{color:'#f4d9a2',pattern:patterns.felt},{wrap:true});s.sheet(8,40,disc(v=>.31*(1-v),v=>-.028*(1-v)**2-.012),{color:'#ecca8a',pattern:patterns.felt},{wrap:true})
     s.tube(range(41).map(i=>{const a=i/40*2*PI,r=.31*lump(a);return [sin(a)*r,-.024,cos(a)*r]}),[.026,.026],{color:'#e8bd74',pattern:patterns.felt},{segs:8,steps:60})
   }),shaker=prop(s=>{s.loft([[-.12,.045,.045],[-.11,.05,.05],[.05,.066,.066],[.06,.07,.07],[.085,.07,.07],[.15,.045,.045],[.19,.04,.04],[.2,.03,.03]],steel,{segs:24});s.loft([[-.04,.0585,.0585],[.02,.065,.065]],{color:'#ff2f8c',gloss:.6},{open:true,segs:24})}),
    rag=prop(s=>s.sheet(8,10,(v,u)=>[(u-.5)*.26+.012*sin(v*9),.004+.005*sin(u*9+v*4),(v-.5)*.2+.01*sin(u*11)],{color:'#ff8ac0',tone:'#fffaf0',pattern:patterns.Checks}))
   f.group.add(dough,shaker,rag)
   const hip=V(),knee=V(),ankle=V(),tip=V(),toe=V(),line=V(),up=V(),X=V(),Y=V(),Z=V(),world=Q(),before=Q(),body=Q(),centre=V(),steps=range(8).map(()=>V())
   // Point a part of a leg from one place to another.
   const aim=(name,from,to,out)=>{
     Y.subVectors(from,to).normalize();X.crossVectors(Y,out).normalize();Z.crossVectors(X,Y);world.setFromRotationMatrix(basis.makeBasis(X,Y,Z))
     f.bone[name].quaternion.copy(before.invert()).multiply(world);before.copy(world)
   }
   // Put the end of leg `i` at `tip`, which it meets along `toe`, with the knee up and out.
   function reach(i,lift=1){
     const [a,b,c]=lengths(i),s=i%2?1:-1
     hip.copy(f.bone[limb(i,0)].position).applyQuaternion(body).add(centre);ankle.copy(tip).addScaledVector(toe.normalize(),-c)
     line.subVectors(ankle,hip);const far=clamp(line.length(),.08,(a+b)*.995);line.normalize();ankle.copy(hip).addScaledVector(line,far)
     up.set(s*.75,lift,-.12*(i>>1)).addScaledVector(line,-up.dot(line)).normalize()
     const along=(a*a-b*b+far*far)/(2*far);knee.copy(hip).addScaledVector(line,along).addScaledVector(up,Math.sqrt(max(0,a*a-along*along)))
     before.copy(body);aim(limb(i,0),hip,knee,up);aim(limb(i,1),knee,ankle,up);aim(limb(i,2),ankle,V().copy(ankle).add(toe),up);tip.copy(ankle).addScaledVector(toe,c)
   }
   f.step=dt=>{
     const own=guest(f,dt),t=f.still?0:own.clock,glad=f.part==='joy',y=f.chestY,near=own.near,hello=near*smooth(own.since,.1,.5)*(1-smooth(own.since,2.2,2.8))
     placeOf(f,f.bone.chest,centre,body);f.bone.sac.rotation.set(.12+.05*sin(t*1.7+.6)+(glad?.12*sin(t*14):0),.08*sin(t*.9),0);placeOf(f,f.bone.chest,centre,body)
     // Thrown, spun and caught. A happy cook throws it higher.
     own.toss=(own.toss??0)+(f.still?0:dt/(own.high?1.5:1.15));if(own.toss>=1){own.toss%=1;own.high=glad||!own.high&&Math.floor(t*7)%4===0}
     const q=own.toss,air=clamp((q-.22)/.78),rise=own.high?.95:.45;own.push=q<.22?sin(q/.22*PI*.5):Math.exp(-9*air)-.5*smooth(air,.93,1);own.spin=(own.spin??0)+(f.still?0:dt*7)
     const push=f.still?0:own.push
     tip.set(-.68,y+.38+.09*push,.3);toe.set(-.12,1,.1);reach(0,.1);const low=y+.4+(f.still?0:.09*own.push*(1-smooth(air,0,.15))+rise*4*air*(1-air))
     dough.position.set(-.7,low+.02,.31);dough.rotation.set(.24+.1*sin(own.spin*.5),own.spin,.1*cos(own.spin*.5),'XZY')
     // Shake, stop to wave, and shake again.
     const shake=f.still?0:(1-hello)*smooth(sin(t*.9),-.2,.2)
     tip.set(.72+.07*hello*sin(own.clock*8),y+mix(.2+.05*shake*sin(t*19),.42,hello),.42);toe.set(.05,.8,.5);reach(1,.1)
     shaker.position.copy(tip).addScaledVector(toe,.02);shaker.position.y+=.1;shaker.rotation.set(.15,0,-.2+.12*shake*sin(t*19))
     // One wipes the counter, and one drums on it.
     const wipe=t*1.5;tip.set(-.42+.13*sin(wipe),f.bar+.012,.55+.045*cos(wipe*2));toe.set(-.1,-1,.25);reach(2);rag.position.set(tip.x,f.bar+.002,tip.z+.02)
     tip.set(.52,f.bar+.005+.05*max(0,sin(t*9))*smooth(sin(t*.7),.5,.7),.55);toe.set(.1,-1,.25);reach(3)
     // The rest stand. Now and then one of them takes a step on the spot.
     for(let i=4;i<8;i++){
       const s=i%2?1:-1,back=i>5,beat=(t*.55+[0,2,3,1][i-4])%4,lift=f.still||beat>.5?0:sin(beat*2*PI)
       tip.copy(steps[i].set(s*(back?.95:1.12),.005+.12*lift,back?-.72:-.02));toe.set(s*.12,-1,0);reach(i)
     }
     if(near>.02)for(const side of sides)glance(f,side,own.at,.8*near)
   }
   return [dough,shaker,rag]
 }
}
export const staff={Snail,Spider}

// What they say: Shelby when you walk up, and Webster over each snack.
export const greetings=['Shelby: No rush. Ever.','Shelby: One eye on your shoes!','Shelby: I carry the best ball here.','Shelby: Size nine? Or is that a six?']
export const orders={
 'Strawberry shake':'Strawberry shake! Leg four shook it.',Popcorn:'Popcorn! Popped by a passing comet.','Blue slush':'Blue slush! Fresh from Neptune.',
 'Hot dog':'Hot dog! One light year long.',Donut:'Donut! The black hole is free.','Slice of pizza':'Pizza! Eight legs, zero drops.'
}
