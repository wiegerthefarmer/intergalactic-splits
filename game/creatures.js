// The stranger bowlers: what their heads, hands and tails are made of, and the
// parts of them that move by themselves. figure.js builds everybody and asks here
// for whatever sets one of these apart.
import * as T from 'three'
import {rounded,front,patterns,sculptor,vinyl} from './sculpt.js'
import {placeOf,sides,outward} from './limbs.js'
import {drift,swing,strip} from './cords.js'
import {hang,curl} from './poses.js'
import {breath} from './breath.js'
import {sheet} from './sheet.js'

const {sin,cos,PI,min,max,abs,hypot,sqrt}=Math,mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>max(a,min(b,v))
const smooth=(v,a,b)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)},wave=t=>.5-.5*cos(t*2*PI),range=n=>Array.from({length:n},(_,i)=>i)
// Up from a to b and down again from c to d.
const during=(t,a,b,c,d)=>smooth(t,a,b)*(1-smooth(t,c,d))
// Tails and tentacles share these joints.
export const cordMost=4,cordRows=7,cordName=k=>'cord'+k+'-'
export const joints=['fish','fin','finR','finL','sac','crank','wingR','wingL','foldR','foldL',...range(cordMost).flatMap(k=>range(cordRows).map(j=>cordName(k)+j)),...range(8).flatMap(i=>['a','b','c'].map(k=>'limb'+i+k))]

const ivory={color:'#f6ecd2',gloss:.5,hard:true},steel={color:'#c9cfdd',gloss:1,hard:true},loose=vinyl()
const V=()=>new T.Vector3(),spot=V(),way=V(),turn=new T.Quaternion(),flip=new T.Quaternion(),euler=new T.Euler()
const claws=(s,from,to,k)=>s.tube([from,to],[.0145*k,.003*k],ivory,{segs:7})
// Things that spin or swell by themselves glide toward a goal.
const glide=(from,to,dt,rate)=>dt>0?from+(to-from)*(1-Math.exp(-dt*rate)):to
// How long the bowler has felt the way they do.
function mood(f,dt){
 const own=f.own??={part:'',since:9,clock:0}
 own.clock+=dt;own.since+=dt
 if(own.part!==f.part||own.mode!==f.mode){if(own.part!==f.part)own.since=0;own.part=f.part;own.mode=f.mode}
 own.joy=glide(own.joy??0,f.part==='joy'?1:0,dt,7);own.sad=glide(own.sad??0,f.part==='miss'?1:0,dt,5)
 own.hope=glide(own.hope??0,f.part==='hope'||f.mode==='Clap'?1:0,dt,5);own.throwing=glide(own.throwing??0,f.mode==='throw'?1:0,dt,5)
 return own
}
// From the lips, and which way they face.
function lipsAt(f,out,dir){
 placeOf(f,f.bone.head,spot,turn);out.set(f.rest.mouth[0],f.rest.mouth[1]-.02,f.blowAt).applyQuaternion(turn).add(spot);dir.set(0,-.06,1).applyQuaternion(turn)
}
// A tail that sways, and lifts when the body leans over.
const tail=(f,cord,dt,by,own,{wag=.12,lift=.5,counter=0}={})=>{
 const lean=f.bone.chest.rotation.x+f.bone.spine.rotation.x,t=own.clock,fast=1+own.joy*1.6
 own.beat=(own.beat??0)+dt*(1.6+5*own.joy+1.2*own.hope)
 swing(f,cord,dt,by,(j,g,u)=>{
   g.x+=u*u*(counter+wag*(1+1.4*own.joy)*sin(own.beat-u*2.2)+.03*sin(t*.7));g.y+=u*u*(.05*sin(t*1.1*fast+1)+lift*max(0,lean-.12)+.16*own.joy)-u*.05*own.sad
 },{firm:46,slow:8,floor:.045})
}

// A soft pointed plate that stands `up` from a back and leans the way of `along`.
export const plate=(s,at,up,along,out,size,paint)=>{
 const go=(h,back)=>at.map((v,k)=>v+up[k]*(out+h*size)+along[k]*back*size)
 s.sheet(6,10,(v,u)=>{const a=u*2*PI,k=(1-v)**.8,p=go(1.35*v-.12,.62*k*cos(a)+.5*v*v);return [p[0]+.38*size*k*sin(a)*(1-abs(cos(a))*.35),p[1],p[2]]},paint,{wrap:true})
}
// Soft pads along the underside of a tentacle.
const pads=(s,weigh,path,radii,paint,under,n=9)=>{
 const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'centripetal'),d=V(),u=V();s.joint(weigh)
 for(let i=0;i<n;i++){
   const t=.3+.66*i/(n-1),p=curve.getPointAt(t),k=t*(radii.length-1),j=min(radii.length-2,Math.floor(k)),r=mix(radii[j],radii[j+1],k-j)
   curve.getTangentAt(t,d);u.set(...under).addScaledVector(d,-u.dot(d)).normalize();p.addScaledVector(u,r*.86)
   const e=euler.setFromQuaternion(turn.setFromUnitVectors(way.set(0,0,1),u));s.orb(p.x,p.y,p.z,r*.52,r*.52,r*.24,paint,{turn:[e.x,e.y,e.z],segs:8})
 }
}
const odd={
 // Two arms, two legs and four more tentacles to clap with.
 Octopus:{
   skull:[[-.31,.12,.12,.03],[-.29,.2,.19,.03],[-.2,.265,.25,.03],[-.05,.285,.28,0,2.1],[.08,.325,.32,-.03],[.24,.365,.365,-.08],[.4,.32,.32,-.12],[.53,.19,.19,-.14],[.585,.05,.05,-.15]],
   neck:[.13,.9,.034],thin:.96,wrap:true,pale:[.1,.3,'#fff3ea',.35],
   head({c,puppet,stud,shade}){
     puppet(false,shade(c.skin,-.35),{nose:false})
     const dots={color:shade(c.skin,-.2),pattern:patterns.felt}
     for(const [x,y,z,r] of [[-.5,.9,.55,.05],[-.75,.55,.45,.036],[.6,.75,.5,.044],[.3,1,.2,.055],[.8,.35,.1,.05],[-.85,.35,-.1,.055],[-.3,1,-.3,.05],[.5,.7,-.7,.06],[-.5,.45,-.8,.055],[.1,.4,-1,.05],[.85,.7,-.25,.035],[-.12,1,.42,.03]])stud([x,y,z],r,dots,{tall:.2,segs:14})
   },
   hand({s,c,shade,x,y,z,side,k,gloved,palm,fingers,tip,thumb}){
     // One long tentacle where the fingers would be, and a short one for a thumb.
     const pad={color:shade(c.skin,.55),pattern:patterns.felt},r=[.052,.047,.041,.034,.022,.01].map(v=>v*k),under=(px,py,q)=>s.orb(px-side*q*.86,py,z,q*.24,q*.5,q*.5,pad,{segs:8})
     s.joint(palm);s.tube([[x,y+.07*k,z],[x+side*.004*k,y-.035*k,z]],[r[0]*1.02,r[1]],c.hide,{segs:14})
     s.joint(fingers);s.tube([[x+side*.004*k,y-.03*k,z],[x+side*.008*k,y-.09*k,z]],[r[1],r[2]],c.hide,{segs:14});under(x+side*.005*k,y-.035*k,r[1]);under(x+side*.007*k,y-.075*k,r[2])
     s.joint(tip);s.tube([[x+side*.008*k,y-.086*k,z],[x+side*.004*k,y-.14*k,z],[x-side*.014*k,y-.19*k,z],[x-side*.05*k,y-.225*k,z]],[r[2],r[3],r[4],r[5]],c.hide,{segs:14,steps:10});under(x+side*.005*k,y-.112*k,r[3]);under(x-side*.003*k,y-.146*k,r[3]*.8)
     s.joint(thumb);s.tube([[x-side*.012*k,y+.012*k,z+.03*k],[x-side*.036*k,y-.03*k,z+.09*k],[x-side*.04*k,y-.075*k,z+.112*k]],[.03*k,.026*k,.012*k],c.hide,{segs:10})
     if(gloved){s.joint(palm);s.tube([[x,y+.085*k,z],[x,y+.045*k,z]],[r[0]*1.2,r[0]*1.2],{color:c.trim,gloss:.05,pattern:patterns.ribs},{blunt:false,segs:18})}
   },
   arm:.98,
   // One tentacle goes over the ball and the short one around its side.
   grasp({s,on,free,grip,n,glove,tips}){
     s.tube([on(.012,-.2,.02),on(.008,-.13,.04)],[.078,.074],glove,{blunt:false})
     const long=free?[on(.01,-.15,.03),on(0,-.05,.05),[.004,.06,.25],[.03,.16,.2],[.075,.235,.13],[.06,.28,.06]]:grip?[on(.01,-.15,.03),on(0,-.05,.04),on(-.012,.05,.036),on(-.02,.12,.03),[-.015,.198,.03],[-.05,.2,-.05]]:[on(.01,-.15,.03),on(0,-.06,.036),on(-.01,.02,.034),on(-.02,.09,.028),on(-.045,.145,.022),on(-.09,.155,.016)]
     s.tube(long,[.064*n,.058*n,.05*n,.04*n,.027*n,.01*n],tips,{steps:26,segs:16})
     const short=free?[on(-.02,-.13,.03),[-.09,-.09,.24],[-.135,-.03,.22],[-.13,.03,.19]]:[on(-.02,-.13,.03),on(-.08,-.1,.032),on(-.125,-.05,.026),on(-.15,.01,.016)]
     s.tube(short,[.042*n,.038*n,.028*n,.01*n],tips,{steps:14,segs:14})
   },
   pinch({s,on,flat,thick,rx,n,glove,tips}){
     const wrist=flat?[.2,-.03,.012]:[rx(0)+.044,-.03,.14]
     s.tube(flat?[wrist,[.1,.0,-thick-.02],[.0,.03,-thick-.034],[-.09,.055,-thick-.024],[-.14,.03,-thick*.2]]:[wrist,on(-10,-.01,.045),on(-65,.012,.042),on(-125,.03,.034),on(-185,.05,.026),on(-225,.066,.016)],flat?[.064,.056,.046,.032,.01]:[.064,.06,.052,.042,.028,.01],tips,{steps:28,segs:16})
     s.tube(flat?[[.15,-.01,.02],[.08,.03,thick+.026],[0,.045,thick+.032],[-.05,.03,thick+.014]]:[[wrist[0],.0,wrist[2]-.02],on(52,.04,.036),on(84,.062,.03),on(108,.05,.014)],[.04*n,.036*n,.026*n,.009*n],tips,{steps:14,segs:14})
     s.orb(...wrist,.07,.07,.07,glove);return {shape:s.build(),wrist:new T.Vector3(...wrist)}
   },
   body({cord,s,c,shade,W,mid,hip,tall,b}){
     const pad={color:shade(c.skin,.55),pattern:patterns.felt},far=1+.6*max(0,W-1)
     for(const x of [-1,1])for(const low of [0,1]){
       const y=low?hip+.1*tall:mid+.05*tall,path=(low?[[.13*W,0,-.1],[.27,-.04,-.23],[.4,-.14,-.25],[.51,-.22,-.17],[.59,-.22,-.06],[.62,-.13,.03],[.57,-.04,.06]]:[[.12*W,0,-.11],[.28,.03,-.25],[.42,.0,-.27],[.54,-.04,-.2],[.63,.02,-.1],[.65,.13,-.03],[.59,.22,.0]]).map(([px,py,pz])=>[x*px*far,y+py,pz-b*.2])
       const radii=[.058,.055,.05,.043,.035,.026,.013]
       pads(s,cord('spine',path,radii,c.hide),path,radii,pad,[-x*.35,-.6,.7])
     }
   },
   live(f){
     f.step=dt=>{
       const own=mood(f,dt),by=drift(f),t=own.clock,clap=max(own.joy,own.hope*.95)*(1-own.throwing),up=own.throwing
       own.claps=(own.claps??0)+dt*(own.joy>.5?2.2:1.8);const wide=max(0,f.waist-.24)
       placeOf(f,f.bone.chest,spot,turn);const root=spot.clone(),q=turn.clone(),goal=V()
       f.cords.forEach((c,i)=>{
         const s=i<2?-1:1,low=i%2,beat=wave(own.claps+low*.5),gap=.18*beat-.01-wide*.5
         swing(f,c,dt,by,(j,g,u)=>{
           g.x+=s*.02*sin(t*1.3+i*1.7+u*3)*u*3;g.y+=.035*sin(t*1.7+i*2.1-u*3)*u*2-own.sad*.34*u*u;g.z+=.03*sin(t*1.1+i+u*4)*u*2
           const y=low?-.27:-.03
           if(clap>.01){goal.set(s*([.12,.29,.33,.245,.135,.045,0][j]+gap*[0,0,.1,.25,.45,.7,1][j]+wide*[0,.8,1,.9,.6,.2,0][j]),y+[0,0,.02,.05,.08,.11,.13][j],[-.12,-.02,.13,.25,.335,.42,.52][j]+wide*[0,.2,.5,.8,1,1,1][j]).applyQuaternion(q).add(root);g.lerp(goal,clap)}
           if(up>.01){goal.set(s*[.12,.28,.42,.52,.57,.55,.46][j]*(low?1.05:.8),y+(low?.75:1)*[0,.1,.26,.42,.58,.71,.79][j]+.03*sin(t*4+i+u*3)*u,[-.12,-.24,-.3,-.32,-.3,-.26,-.22][j]).applyQuaternion(q).add(root);g.lerp(goal,up)}
         },{firm:mix(90,420,clap),slow:mix(12,26,clap)})
       })
     }
   }
 },
 // Tiny arms, a big tail and a roar.
 Dinosaur:{
   skull:[[-.34,.1,.12,.04],[-.31,.2,.2,.03],[-.2,.265,.27,0],[-.05,.285,.29,-.03],[.1,.29,.3,-.07],[.25,.24,.25,-.07],[.34,.14,.15,-.07],[.38,.04,.04,-.07]],
   neck:[.15,.9,.05],thin:.62,arm:.84,perch:hat=>hat==='Headphones'?null:hat==='Headband'?[.95,.078,-.005]:[1.1,.058,.012],short:.56,bow:.2,tosses:true,fist:.8,pale:[.1,.24,'#ffe9b8',.62],nails:claws,claws:true,wrap:true,
   head({s,c,puppet,stud,ridge,shade,face,f,covered}){
     puppet(false,shade(c.skin,-.4),{nose:false})
     // Teeth sit along the upper lip, and a few smaller ones along the lower.
     s.joint((x,y,z,p)=>face.flesh([p[0],face.line(p[0])+.01,p[2]]))
     for(const x of [.035,.085,.133,.176])for(const q of [-1,1]){const y=face.line(x),z=f(x,y+.035)-.02;s.tube([[q*x,y+.018,z],[q*x,y-.036,z+.004]],[.0165,.003],ivory,{segs:7,steps:2})}
     s.joint((x,y,z,p)=>face.flesh([p[0],face.line(p[0])-face.mouth.deep-.004,p[2]]))
     for(const x of [.06,.115])for(const q of [-1,1]){const y=face.line(x)-face.mouth.deep*sqrt(1-(x/face.mouth.w)**2),z=f(x,y-.03)-.024;s.tube([[q*x,y-.014,z],[q*x,y+.026,z+.003]],[.0135,.003],ivory,{segs:7,steps:2})}
     const crest={color:shade(c.skin,-.38),pattern:patterns.felt}
     for(const [y,z,r] of [...covered?[]:[[1,.62,.05],[1,.12,.066],[1,-.42,.074]],[.5,-1,.074],[-.2,-1,.066]])ridge([0,y,z],r,crest)
     for(const [x,y,z,r] of [[.7,.55,-.3,.05],[.8,.1,-.55,.045],[.55,.8,-.5,.035]])for(const q of [-1,1])stud([q*x,y,z],r,{...crest,color:shade(c.skin,-.18)},{tall:.18})
   },
   body({s,c,shade,cord,W,hip,b}){
     const z=-.06*W,path=[[0,hip+.03,z],[0,hip-.1,z-.24-b*.4],[0,hip*.66,z-.47],[0,hip*.44,z-.72],[0,hip*.33,z-.97],[0,hip*.36,z-1.2],[0,hip*.47,z-1.38]],radii=[.17*W,.165,.128,.095,.066,.042,.016]
     s.joint(cord('hips',path,radii,c.hide,{segs:22}))
     const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'centripetal'),crest={color:shade(c.skin,-.38),pattern:patterns.felt}
     for(let i=0;i<9;i++){const t=.2+i*.092,p=curve.getPointAt(t),d=curve.getTangentAt(t),r=mix(.165,.02,smooth(t,.1,1.05)),k=.066*(1-t*.62);plate(s,p.toArray(),[0,-d.z,d.y],[0,d.y,d.z],r*.94,k*1.25,crest)}
   },
   live(f){
     f.blowAt=.5*f.headSize
     f.step=dt=>{const own=mood(f,dt),by=drift(f);tail(f,f.cords[0],dt,by,own,{wag:.16,lift:.42,counter:f.mode==='throw'||f.mode==='Watch'?((f.feet.R?.z??0)-(f.feet.L?.z??0))*.42:0})}
   },
   // A roar to start with, from deep down.
   before(f,t,part){
     if(part!=='joy')return
     const k=during(t%6.6,.02,.22,.95,1.25);if(!k)return
     f.shout=max(f.shout,1.25*k);f.bone.head.rotation.x-=.3*k;f.bone.head.rotation.y+=.05*sin(t*31)*k;f.bone.chest.rotation.x-=.1*k
   }
 },
 Dragon:{
   skull:[[-.33,.1,.12,.04],[-.3,.2,.2,.03],[-.2,.27,.27,0],[-.05,.29,.28,-.03],[.1,.3,.3,-.05],[.25,.25,.25,-.05],[.33,.15,.16,-.05],[.37,.04,.04,-.05]],
   neck:[.13,.95,.056],perch:hat=>hat==='Headphones'?null:[1.05,.045,0],bow:.12,pale:[.1,.24,'#ffd98a',.6],nails:claws,claws:true,wrap:true,
   head({s,c,puppet,ridge,shade,face,f,covered}){
     puppet(false,c.trim,{nose:false})
     s.joint((x,y,z,p)=>face.flesh([p[0],face.line(p[0])+.01,p[2]]))
     for(const x of [.12])for(const q of [-1,1]){const y=face.line(x),z=f(x,y+.035)-.02;s.tube([[q*x,y+.018,z],[q*x,y-.055,z+.006]],[.0185,.003],ivory,{segs:8,steps:3})}
     s.joint((x,y,z,p)=>face.flesh([p[0],.3,p[2]]))
     for(const q of [-1,1]){
       // Horns curl back out of the way of a hat.
       s.tube([[q*.17,.27,-.13],[q*.23,.4,-.21],[q*.25,.51,-.33],[q*.21,.6,-.43]],[.055,.045,.03,.007],{...ivory,color:'#f0dfb4',hard:false,pattern:patterns.ribs},{steps:18,segs:14})
       // Ears like small fans.
       s.sheet(7,12,(v,u)=>{const a=mix(-.65,.95,u),r=.045+v*(.2+.03*cos(u*PI*6));return [q*(.262+r*.74*cos(a)),-.0+r*sin(a),-.07-r*.5*cos(a)-.02*sin(v*PI)]},{color:c.trim,pattern:patterns.felt})
       for(const u of [0,.333,.667,1]){const a=mix(-.65,.95,u);s.tube([.03,.13,.268].map(r=>[q*(.262+r*.74*cos(a)),r*sin(a),-.066-r*.5*cos(a)]),[.017,.013,.004],c.hide,{segs:7})}
     }
     const crest={color:c.trim,pattern:patterns.felt}
     for(const [y,z,r] of [...covered?[]:[[1,.55,.046],[1,.1,.06],[1,-.38,.066]],[.6,-1,.066],[-.05,-1,.058]])ridge([0,y,z],r,crest)
   },
   body({s,c,shade,cord,W,hip,b,at,id,shoulderY,tall,owners}){
     const z=-.07*W,path=[[0,hip+.02,z],[0,hip-.12,z-.2-b*.4],[0,hip*.62,z-.4],[0,hip*.4,z-.64],[0,hip*.34,z-.88],[0,hip*.5,z-1.07],[0,hip*.74,z-1.15]],radii=[.13*W,.12,.09,.066,.047,.034,.022]
     const weigh=cord('hips',path,radii,c.hide,{segs:18}),crest={color:c.trim,pattern:patterns.felt},[tx,ty,tz]=path[6]
     s.joint(weigh);s.sheet(8,10,(v,u)=>{const w=(u*2-1)*(v<.35?v/.35:sqrt(max(0,1-((v-.35)/.65)**1.4)))*.1;return [w,ty-.05+v*.24,tz+.015-v*.05]},crest)
     const curve=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(...p)),false,'centripetal')
     for(let i=0;i<8;i++){const t=.2+i*.088,p=curve.getPointAt(t),d=curve.getTangentAt(t),r=mix(.12,.026,smooth(t,.1,.95)),k=.052*(1-t*.5);plate(s,p.toArray(),[0,-d.z,d.y],[0,d.y,d.z],r*.94,k*1.35,crest)}
     // Wings: an arm from the shoulder blade to the wrist, three long fingers and skin between them.
     const wy=shoulderY-.1*tall,wz=-.135*W-b*.25-.05
     for(const [side,x] of [['R',-1],['L',1]]){
       const p=(a,e,d=0)=>[x*a,wy+e,wz-d],root=p(.07*W,0),elbow=p(.34,.29,.05),tips=[p(.78,.42,.1),p(.82,.06,.1),p(.62,-.22,.07),p(.34,-.3,.03)],inner=p(.09*W,-.2,-.01)
       at['wing'+side]=root;at['fold'+side]=elbow;owners['wing'+side]='chest';owners['fold'+side]='wing'+side
       const skin={color:c.trim,pattern:patterns.felt},held=(px)=>{const t=smooth(abs(px),.2,.34);return [[id['wing'+side],1-t],[id['fold'+side],t]]}
       s.joint(held)
       s.tube([root,p(.21,.2,.03),elbow],[.042,.034,.03],c.hide,{segs:10});for(const [i,q] of tips.entries())s.tube([elbow,elbow.map((v,k)=>mix(v,q[k],.5)+(k===1?.02:0)),q],[.026-.003*i,.016,.004],c.hide,{segs:8});s.tube([elbow,[elbow[0]+x*.02,elbow[1]+.08,elbow[2]]],[.018,.003],ivory,{segs:7})
       // Each piece of skin hangs a little between two fingers.
       const ends=[...tips,inner]
       for(let i=0;i<4;i++)s.sheet(8,8,(v,u)=>{const q=[0,1,2].map(k=>mix(ends[i][k],ends[i+1][k],u)),sag=1-.2*sin(u*PI),from=i<3?elbow:elbow.map((e,k)=>mix(e,root[k],u));return from.map((e,k)=>mix(e,q[k],v*sag)+(k===2?-.025*sin(u*PI)*v:0))},skin)
     }
   },
   live(f){
     const puffs=breath(),lips=V(),ahead=V(),by=V();f.group.add(puffs.points);f.blowAt=.47*f.headSize
     f.step=dt=>{
       const own=mood(f,dt),moved=drift(f),t=own.clock;tail(f,f.cords[0],dt,moved,own,{wag:.13,lift:.45})
       // The wings rest half shut behind the back, beat for joy and spread for a throw.
       own.flap=(own.flap??0)+dt*(own.joy>.3?2.7:.35)
       const beat=sin(own.flap*2*PI),open=max(own.joy,own.throwing*.8)
       for(const side of sides){const s=outward(side);f.bone['wing'+side].rotation.set(0,s*(mix(.62,.34,open)+beat*mix(.03,.42,own.joy)),s*(mix(.02,.14,open)-own.sad*.4+.1*beat*own.joy));f.bone['fold'+side].rotation.set(0,s*(mix(.3,.1,open)-.25*own.joy*cos(own.flap*2*PI)),s*mix(-.34,-.04,open)-s*own.sad*.3)}
       if(dt>0){
         lipsAt(f,lips,ahead);own.due=(own.due??0)-dt
         const fire=f.part==='joy'&&(own.since%6.6)<1.35&&own.since%6.6>.12,smoke=f.part==='miss'&&own.since<3.2
         if(fire)for(own.due=max(own.due,-.05);own.due<0;own.due+=.017){by.copy(ahead);by.y+=.3;by.normalize().multiplyScalar(2.5+Math.random()*.7);by.x+=(Math.random()-.5)*.4;by.y+=(Math.random()-.5)*.4;puffs.blow(lips,by,{life:.48+Math.random()*.22,from:.06,to:.4,fire:1})}
         else if(smoke&&own.due<0){for(const s of sides){const o=outward(s);spot.copy(ahead).cross(way.set(0,1,0)).multiplyScalar(-o*.085*f.headSize).add(lips);spot.y+=.13*f.headSize;by.copy(ahead).multiplyScalar(.42);by.x+=o*.34;by.y+=.26;puffs.blow(spot,by,{life:1.3+Math.random()*.5,from:.03,to:.21})};own.due=own.since%1<.45?.07:.26}
         puffs.step(dt,moved)
       }
     }
     return [puffs.points]
   },
   before(f,t,part){
     if(part==='joy'){const k=during(t%6.6,.04,.2,1.2,1.45);f.shout=max(f.shout,.8*k);f.bone.head.rotation.x-=.5*k;f.bone.chest.rotation.x-=.08*k;f.bone.head.rotation.y+=.35*sin(t*3.2)*k}
   }
 },
 // Nearly all mouth, with the eyes on top and a throat that fills with air.
 Frog:{
   skull:[[-.33,.12,.12,.02],[-.31,.26,.23,.02],[-.2,.385,.33,.01,2.2],[-.05,.405,.335,-.02,2.2],[.08,.37,.3,-.03],[.17,.26,.22,-.05],[.22,.1,.1,-.05],[.23,.03,.03,-.05]],
   neck:[.16,.9,.02],bald:true,wrap:true,brow:.05,perch:hat=>hat==='Headphones'?[1,.13,-.1]:hat==='Headband'?null:[.62,.16,-.16],pale:[-.06,.22,'#f6f3b8',.72],
   head({c,puppet,stud,shade}){
     puppet(false,'',{nose:false,frown:false})
     for(const [x,y,z,r] of [[.45,.7,-.6,.05],[.8,.25,-.45,.045],[.15,.75,-.75,.04],[.95,.1,.1,.035]])for(const q of [-1,1])stud([q*x+.05,y,z],r,{color:shade(c.skin,-.22),pattern:patterns.felt},{tall:.2})
   },
   body({s,c,shade,B,headY,at,id,owners}){
     const k=B.head;at.sac=[0,headY-.235*k,.1*k];owners.sac='head';s.joint(id.sac)
     s.orb(0,headY-.31*k,.17*k,.235*k,.15*k,.2*k,{color:shade('#f2f0b0',-.02),gloss:.2,pattern:patterns.felt},{segs:26})
   },
   live(f){
     f.step=dt=>{
       const own=mood(f,dt),t=own.clock,call=during(t%5.2,.2,.5,.75,.95)+during(t%5.2,1.15,1.45,1.7,1.95)
       // It croaks now and then, holds its breath for a throw and swells with joy.
       const full=max(call*.75*(1-own.sad),own.throwing*.85,own.hope*.9,own.joy*(.55+.5*wave(t*1.9)))
       own.full=glide(own.full??0,full,dt,14);const k=.42+.68*own.full;f.bone.sac.scale.set(k,k,k)
       // Hopping lifts the whole figure, whatever move it is doing.
       const beat=(own.since*1.55)%1,high=f.part==='joy'&&own.since<4.2?max(0,sin(PI*clamp(beat/.72)))*mix(.3,.16,smooth(own.since,1.2,3)):0
       f.mesh.position.y=high*smooth(own.since,.05,.2)
     }
   }
 },
 // A bowl on a stand. The fish inside does the looking and talking.
 Fishbowl:{
   skull:[[-.36,.15,.15],[-.34,.2,.2],[-.26,.3,.3],[-.12,.365,.365],[.02,.378,.378],[.14,.352,.352],[.24,.285,.285],[.29,.245,.245],[.31,.22,.22]],
   neck:[.13,1,.02],chin:-.36,mouth:[.34,.02],perch:hat=>hat==='Headphones'?null:[1,.085,0],bow:.3,tosses:true,bald:true,clear:true,
   hide:()=>({color:'#2c6f86',pattern:patterns.smooth,gloss:.2}),
   head({s,c,inner,id,core,shade}){
     // A stand, a rim and a floor of pebbles with a small pin on it.
     s.loft([[-.42,.2,.2],[-.4,.235,.235],[-.36,.235,.235],[-.335,.205,.205],[-.33,.12,.12]],{color:c.trim,gloss:.8,hard:true},{segs:36})
     s.tube(range(49).map(i=>{const a=i/48*2*PI;return [sin(a)*.243,.3,cos(a)*.243]}),[.019,.019],{color:'#e6fbff',gloss:1.2,hard:true},{segs:8,steps:64})
     const pebbles=['#ff6fb0','#ffd23b','#46d6c6','#f5efe0','#8a7bff','#ff9a4a']
     for(let i=0;i<64;i++){const a=i*2.4,r=.222*sqrt((i+.5)/64),k=.024+.008*sin(i*7.1);s.orb(sin(a)*r,-.305+.012*sin(i*5)+.055*(r/.222)**2,cos(a)*r,k,k*.8,k,{color:pebbles[i%6],gloss:.4},{segs:8})}
     s.loft([[-.29,.022,.022],[-.24,.034,.034],[-.2,.026,.026],[-.17,.015,.015],[-.145,.02,.02],[-.125,.013,.013]].map(q=>[q[0],q[1],q[2],-.17]),{color:'#fffaf0',gloss:.8,hard:true},{segs:14,swell:(a,y,v)=>{v[0]+=.09;return 0}});s.loft([[-.182,.0205,.0205],[-.17,.0165,.0165]].map(q=>[...q,-.17]),{color:'#e6202f',gloss:.6},{open:true,segs:14,swell:(a,y,v)=>{v[0]+=.09;return 0}})
     for(const [x,z,tall,lean] of [[-.15,-.12,.33,.05],[-.11,-.16,.25,-.05],[-.18,-.07,.2,.03]])s.sheet(12,2,(v,u)=>[x+lean*sin(v*5)+(u-.5)*.034*(1-v*.8),-.3+tall*v,z+.02*sin(v*7+x*20)],{color:'#3fae5a',gloss:.1})
     const rig=inner({...c.hide,color:c.skin,pattern:patterns.felt,glow:.12},.58,[0,-.01,.045])
     // Fins, in the fish's own size.
     const k=.58,at=(x,y,z)=>[x*k,-.01+y*k,.045+z*k],fan={color:shade(c.skin,.28),pattern:patterns.felt,glow:.12}
     s.joint(id.fish);s.sheet(8,8,(v,u)=>at(.012*sin(u*9),.24+v*(.17*sin(PI*min(1,u*.8+.2))**.7),.1-u*.42-v*.08),fan)
     s.joint(id.fin);for(const q of [-1,1])s.sheet(9,8,(v,u)=>at(.03*sin(u*8+q)*v,q*v*.31*(.5+.5*u),-.38-u*.17*(.5+.5*v)-.02*v*v),fan)
     for(const q of [-1,1]){s.joint(id[q<0?'finR':'finL']);s.sheet(7,8,(v,u)=>{const a=mix(-.75,.55,u),r=.03+v*(.145+.02*cos(u*18));return at(q*(.235+r*.8*cos(a)),-.06+r*sin(a),.02-r*.62*cos(a))},fan)}
     s.joint(core)
     return {rig,eyeY:.05}
   },
   nape({s,c,neck,seat,nz}){
     s.tube([[0,neck-.06,nz],[0,seat+.02,0]],[.105,.12],steel,{blunt:false,segs:22});s.tube([[0,neck-.02,nz],[0,neck+.01,nz]],[.15,.15],{color:c.trim,gloss:.8,hard:true},{blunt:false,segs:26})
   },
   body({at,owners,headY,B}){
     const k=B.head,p=(x,y,z)=>[x*.58*k,headY+(-.01+y*.58)*k,(.045+z*.58)*k]
     at.fish=p(0,0,0);at.fin=p(0,0,-.36);at.finR=p(-.24,-.06,.02);at.finL=p(.24,-.06,.02);for(const n of ['fin','finR','finL'])owners[n]='fish'
   },
   live(f,{headY,B,at}){return bowl(f,headY-at.head[1],B.head)}
 },
 // The face is the machine: eyes on the glass, a crank for a nose and a chute for a mouth.
 'Gumball machine':{
   skull:[[-.44,.2,.18],[-.42,.255,.23],[-.36,.262,.24,0,2.4],[-.2,.222,.21,0,2.4],[-.14,.23,.225],[-.05,.29,.29],[.08,.335,.335],[.2,.315,.315],[.3,.24,.24],[.36,.21,.21],[.42,.16,.16],[.455,.05,.05]],
   neck:[.1,1,.05],thin:.9,chin:-.43,mouth:[-.3,.24],bald:true,
   hide:skin=>({color:skin,gloss:.9,hard:true,pattern:patterns.smooth}),
   head({s,c,balls,id,core,on,shade,crown,covered,hatEdge}){
     const red={...c.hide,pattern:0},dark={color:shade(c.skin,-.45),gloss:.8,hard:true},black={color:'#0c0a12',gloss:.1},foot=[[-.44,.225,.2],[-.43,.262,.236],[-.395,.268,.243,0,2.5],[-.375,.25,.226,0,2.5],[-.2,.212,.2,0,2.5],[-.165,.235,.235],[-.145,.245,.245],[-.13,.225,.225],[-.128,.1,.1]],base=rounded(foot,5),f=(x,y)=>front(base,x,y)
     s.loft(base,red,{segs:48});s.tube(range(41).map(i=>{const a=i/40*2*PI;return [sin(a)*.246,-.147,cos(a)*.246]}),[.013,.013],steel,{segs:8,steps:56})
     // The lid, with a lock on top.
     s.loft([[.315,.235,.235],[.325,.25,.25],[.345,.25,.25],[.375,.21,.21],[.405,.15,.15],[.425,.08,.08]],red,{segs:44});s.tube(range(41).map(i=>{const a=i/40*2*PI;return [sin(a)*.25,.33,cos(a)*.25]}),[.011,.011],steel,{segs:8,steps:56})
     if(!covered)on('dangle',()=>{s.loft([[.415,.05,.05],[.44,.055,.055],[.455,.035,.035],[.47,.02,.02]],steel,{segs:20});s.orb(0,.49,0,.03,.03,.03,steel,{segs:14})})
     s.joint(core)
     // Wide awake eyes stuck to the front of the glass.
     const ex=.118,ey=.09,er=.098,ez=.275;balls(ex,ey,ez,er,false,{lid:{...red,color:shade(c.skin,-.12)}})
     for(const q of [-1,1])on(q<0?'browR':'browL',()=>s.tube([[-.07,-.004],[-.02,.02],[.04,.02],[.09,-.012]].map(([x,y])=>[q*(ex+x),ey+er+.045+y,ez+.055-abs(x)*.12]),[.016,.021,.021,.012],dark,{flat:.8,segs:9}))
     // The crank turns with every throw.
     const cy=-.21,cz=f(0,cy);s.orb(0,cy,cz+.004,.062,.062,.018,steel,{segs:24});s.joint(id.crank);s.tube([[0,cy,cz],[0,cy,cz+.05]],[.02,.02],steel,{segs:12});s.tube([[-.048,cy,cz+.052],[0,cy,cz+.056],[.048,cy,cz+.052]],[.016,.02,.016],{color:'#f4f6fb',gloss:1.2,hard:true},{segs:12,flat:.8})
     s.joint(core);for(const q of [-1,1])s.orb(q*.118,cy+.012,f(.118,cy)+.002,.007,.026,.006,black,{turn:[0,q*.5,0],segs:10})
     // The chute, with two lips that meet in corners that smile.
     const w=.158,top=-.292,deep=.088,far=x=>smooth(abs(x),.03,w),low=x=>top-deep*(1-far(x)),bend=(x,to)=>[[to,1-far(x)],[id[x<0?'cornerR':'cornerL'],far(x)]]
     const lip=(y,out,r)=>s.tube(range(23).map(i=>{const x=(i/11-1)*w;return [x,y(x),f(x,y(x))+out]}),[r*.8,r,r,r,r*.8],steel,{segs:9,steps:36})
     s.joint((x,y,z,p)=>{const [[,k],corner]=bend(p[0],core),t=clamp((top-p[1])/max(.004,top-low(p[0])));return [[core,k*(1-t)],[id.jaw,k*t],corner]})
     s.patch(base,-w,w,low,()=>top,black,{lift:.006,cols:22,rows:5})
     s.joint((x,y,z,p)=>bend(p[0],core));lip(()=>top,.012,.0145);s.joint((x,y,z,p)=>bend(p[0],id.jaw));lip(low,.014,.0135)
     s.joint(core)
     return {rig:{eye:[ex,ey,ez],w,deep,mouth:{y:top},brow:[ex,ey+er+.05,ez+.05],room:covered?.03:.09,bulge:ez+er+.012},flesh:p=>[[p[1]>top?core:id.jaw,1]],eyeX:ex,eyeY:ey,mouthY:top}
   },
   body({at,owners,headY,B}){at.crank=[0,headY-.21*B.head,.2*B.head];owners.crank='head'},
   live(f,{headY,B,at,detail}){return gumballs(f,headY-at.head[1],B.head,detail)}
 },
 // Bandages from head to toe. They come loose when it celebrates.
 Mummy:{
   skull:[[-.41,.1,.12,.06],[-.38,.18,.19,.06],[-.28,.25,.265,.05],[-.12,.29,.305,.03],[.05,.325,.325,0],[.2,.315,.315,-.01],[.31,.22,.23,-.01],[.38,.05,.05,-.01]],
   neck:[.105,.9,.05],bald:true,
   hide:skin=>({color:skin,pattern:patterns.wraps,gloss:0}),
   head({s,c,puppet,shade,face,f}){
     const {line,mouth:{w,deep},holes}=face,cloth={...c.hide,pattern:patterns.gauze},wrap=girth(face),low=x=>line(x)-deep*sqrt(max(0,1-(x/w)**2))
     puppet(false,shade(c.skin,-.28),{nose:false})
     // `y` and `tilt` place a band, and `gap` keeps it clear of the eyes.
     const band=(y,wide,tilt,phase,lift,tone,from=-PI,to=PI)=>s.sheet(5,64,(v,u)=>{
       const a=mix(from,to,u),c0=y+tilt*sin(a+phase)+.006*sin(a*3+y*40);let p=c0+(v-.5)*wide
       const x=wrap(a,p)*sin(a),front=cos(a)>0&&abs(x)<w*1.12,k=smooth(w*1.12-abs(x),0,.035)
       // Bands part around the lips, and those below them move with the jaw.
       if(front){const m=min(w,abs(x)),up=line(m)+.013,down=low(m)-.013;if(c0>(up+down)/2)p=max(p,mix(p,up,k));else p=min(p,mix(p,down,k))}
       const r=wrap(a,p)+lift*(1-(2*v-1)**6)-.004;return [r*sin(a),p,r*cos(a)+.0]
     },{...cloth,color:tone})
     s.joint((x,y,z,p)=>face.flesh(p))
     const tone=i=>shade(c.skin,[0,-.07,.12,-.12,.05,-.03][i%6])
     const rows=[[-.385,.075,.012,.5],[-.335,.08,-.02,1],[-.285,.075,.02,2],[-.235,.08,-.018,.4],[-.18,.08,.022,1.4],[-.125,.08,-.02,2.2],[-.072,.075,.012,.2],[.235,.085,.02,.8],[.285,.09,-.024,1.5],[.335,.08,.018,.3],[.365,.06,-.01,1]]
     rows.forEach(([y,wide,tilt,phase],i)=>band(y,wide,tilt,phase,.011+.005*(i%3),tone(i)))
     // Beside and behind the eyes only.
     for(const [i,[y,wide,tilt]] of [[-.02,.08,.01],[.035,.085,-.012],[.09,.085,.014],[.14,.085,-.01],[.19,.08,.012]].entries())band(y,wide,tilt,1,.012+.005*(i%2),tone(i+2),1.02+.05*sin(i*2),2*PI-1.02-.05*cos(i*3))
     // One strip has slipped over a brow.
     band(.215,.07,.075,-.5,.024,tone(4))
   },
   body({s,c,shade,id,at,bareArms,bareLegs,shoulderX,elbow,wrist,knee,ankle,legX,thickArm,B,W}){
     // Raised edges where the bandage goes around a limb.
     const turns=(x,from,to,r,n,joint)=>{s.joint(joint);for(let i=0;i<n;i++){const y=mix(from,to,(i+.5)/n),tilt=.014*(i%2?1:-1);s.sheet(3,20,(v,u)=>{const a=u*2*PI,k=r(y)+.007*(1-(2*v-1)**4);return [x+cos(a)*k,y+(v-.5)*abs(from-to)/n*.86+tilt*sin(a+i),sin(a)*k]},{...c.hide,pattern:patterns.gauze,color:shade(c.skin,[0,-.09,.1][i%3])},{wrap:true})}}
     for(const [side,x] of [['R',-1],['L',1]]){
       if(bareArms)turns(x*shoulderX,elbow+.02,wrist+.03,()=>thickArm*1.02,5,(px,y)=>{const t=smooth(y,elbow-.07,elbow+.07);return [[id['elbow'+side],1-t],[id['arm'+side],t]]})
       if(bareLegs)turns(x*legX,knee-.03,ankle+.2,()=>.069*min(1.12,B.arm),3,id['knee'+side])
     }
   },
   live(f,{c,shade,headY,B,at,wrist,shoulderX,hip,W,b,detail}){
     const k=B.head,make=(rows,wide,color)=>{const s=sculptor(24);s.sheet(rows,1,(v,u)=>[(u-.5)*wide,-v*.6,0],{color,pattern:patterns.gauze});return new T.Mesh(s.build(),loose)}
     // Where each loose end is tucked in, which way it leaves, how much shows and how much comes out.
     const ends=[['head',[.1*k,headY+.24*k-at.head[1],-.3*k],[.3,.2,-1],.2,1.05,.062],['head',[-.16*k,headY-.1*k-at.head[1],-.24*k],[-.5,0,-1],.13,.8,.055],
       ['wristR',[-.045,.01,-.03],[-.6,-.4,-.7],.1,.75,.045],['wristL',[.045,.01,-.03],[.6,-.4,-.7],.13,.85,.045],['hips',[.17*W,.06,-.15*W-b*.3],[.3,0,-1],.12,.9,.055]].slice(0,detail<.6?3:5)
     const strips=ends.map(([bone,spot,out,short,long,wide],i)=>{const rows=detail<.6?8:14,mesh=make(rows,wide,shade(c.skin,[0,-.08,.08,-.04,-.1][i]));f.group.add(mesh);return {short,long,now:short,...strip({mesh,bone,spot,out,rows,wide})}})
     f.solids.push(...strips.map(o=>o.mesh))
     f.step=dt=>{
       const own=mood(f,dt),by=drift(f);own.out=glide(own.out??0,f.part==='joy'?1:0,dt,own.part==='joy'?2.6:1.5)
       strips.forEach((o,i)=>o.step(f,dt,by,mix(o.short,o.long*(.9+.2*B.tall),own.out),own.clock+i*1.3,own.joy*1.25+.05,0))
     }
     return strips.map(o=>o.mesh)
   }
 },
 // Somebody, or something, under a bedsheet. It never touches the ball.
 Ghost:{
   // It does not tuck in at the chin, because the cloth falls straight from the widest part.
   skull:[[-.36,.358,.35,.012],[-.28,.356,.348,.012],[-.12,.352,.343,.008],[.05,.35,.34,0],[.2,.315,.31,-.005],[.31,.215,.215,-.01],[.375,.09,.09,-.01],[.39,.03,.03,-.01]],
   neck:[.12,.9,.03],bald:true,draped:true,mind:true,
   // Seen from under the sheet: an arm lifts the cloth, and the ball floats clear of it.
   // `slim` where it comes off a wrist.
   sleeve({s,look,c,along,slim}){
     const paint=linen(look,c);s.sheet(26,30,(v,u)=>{
       const t=mix(-.02,1.95,v),[x,y,z]=along(t),q=(u-.5)*2,r=(.098+.03*t)*(slim?mix(.7,1,smooth(t,-.02,.4)):1),fold=.018*sin(v*16+u*3)
       if(abs(q)<.4){const a=q/.4*PI/2;return [x+sin(a)*r,y+cos(a)*r,z]}
       const low=(abs(q)-.4)/.6;return [x+Math.sign(q)*(r+low*.05+fold*low),y-low*(.42+.1*sin(v*7+q)),z+.03*sin(v*21)*low]
     },paint);return s.build()
   },
   // The back of a raised hand under the cloth. Fingers and a thumb push it up, and
   // the sleeve hangs from the wrist.
   grasp({s,free,glove}){
     const wide=free?1.12:1,rows=rounded([[-.29,.07,.05],[-.22,.08,.056],[-.14,.1,.053],[-.07,.102,.048],[-.02,.098,.043],[.004,.095,.036],[.017,.091,.022],[.022,.087,.0001]],3).toReversed()
     const hump=(v,at,size)=>Math.exp(-(((v-at)/size)**2)/2)
     s.sheet(rows.length-1,80,(_,u,i)=>{
       const [y,w,d]=rows[i],a=u*2*PI,x=sin(a)*w*wide,up=smooth(y,-.13,0)
       const finger=[.05,.082,.076,.04].reduce((sum,tall,i)=>sum+tall*Math.exp(-(((x-(i-1.5)*.052*wide)/.0215)**4)),0)
       return [.004+x-.05*(free?1.3:1)*hump(y,-.085,.032)*smooth(-x,.03,.09),y+finger*up,.36+cos(a)*(d+finger*.16*up)]
     },glove,{wrap:true})
   },
   pinch({s,flat,glove}){
     const x=flat?.2:.3;s.orb(x,-.1,.02,.085,.085,.1,glove,{segs:22});s.sheet(8,24,(v,u)=>{const a=u*2*PI,r=.086+.04*v+.014*v*sin(a*7);return [x+.02*v+sin(a)*r,-.1-v*.34,.02+cos(a)*r]},glove,{wrap:true})
     return {shape:s.build(),wrist:new T.Vector3(x+.01,-.12,.05),glow:flat?[-.12,.02,0,.74]:[0,.05,0,.8]}
   },
   hide:skin=>({color:skin,pattern:0,gloss:0}),
   // It drifts instead of walking, and lifts its hands under the sheet while they are free.
   before(f,t){
     const {bone}=f,going=f.mode==='walk'
     if(!['idle','hold','walk','throw','pickup','Sit'].includes(f.mode)){
       // Upside down it would slip out of the sheet. It twirls where others flip, and nods where they bow.
       const over=bone.hips.rotation.x;bone.hips.rotation.y+=over*smooth(abs(over),.4,1.2)
       bone.hips.rotation.x=clamp(sin(over),-.4,.4);bone.chest.rotation.x=clamp(bone.chest.rotation.x,-.4,.4);bone.head.rotation.x=clamp(bone.head.rotation.x,-.35,.35)
     }
     if(f.mode!=='idle'&&f.mode!=='hold'&&!going)return
     bone.hips.position.set(0,f.rest.hips[1]+.03*sin(t*1.7),0);bone.hips.rotation.set(going&&!f.holding?.1:0,.05*sin(t*.8),.035*sin(t*1.1))
     if(going)bone.chest.rotation.set(f.holding?.03:.1,0,.03*sin(t*1.3))
     if(!f.holding)for(const side of sides){const q=side==='R'?0:1.3;hang(f,side,(going?.75:.98)+.08*sin(t*1.5+q),.3+.04*sin(t*1.1+q),.5);curl(f,side,.5)}
   },
   head({s,look,c,balls,id,core,patch,shade}){
     const ex=.128,ey=.045,er=.088,ez=.262,black={color:'#0b0812',gloss:0},edge={color:shade(c.skin,-.22),pattern:patterns.gauze}
     // Two holes, cut by hand.
     for(const q of [-1,1]){
       const at=(a,k)=>{const r=1+.05*sin(a*3+q)+.035*sin(a*7+q*2),x=q*ex*1.02+sin(a)*.106*r*k,y=ey-.005+cos(a)*.128*r*k;return [x,y]},side=q<0?'R':'L'
       const rings=rounded(odd.Ghost.skull,5),z=(x,y)=>front(rings,x,y)
       s.joint(core);s.sheet(6,40,(v,u)=>{const [x,y]=at(u*2*PI,v);return [x,y,z(x,y)+.007]},black)
       s.tube(range(41).map(i=>{const [x,y]=at(i/40*2*PI,1);return [x,y,z(x,y)+.006]}),[.0062,.0062],edge,{segs:6,steps:80})
     }
     balls(ex,ey,ez,er,false,{lid:{color:'#1b1524',gloss:.1}})
     return {rig:{eye:[ex,ey,ez],w:0,deep:.1,room:.1,bulge:ez+er+.01},eyeX:ex,eyeY:ey,mouthY:-.18}
   },
   nape(){},
   live(f,space){return haunt(f,space)}
 },
 // Only ever inside a bowl.
 Fish:{skull:[[-.28,.05,.05],[-.24,.14,.16],[-.1,.26,.32],[.05,.275,.34],[.2,.2,.24],[.3,.05,.05]],neck:[.1,1,0],bald:true,pale:[.02,.2,'#fff6e0',.75],
   head({c,puppet,shade}){puppet(false,shade(c.hide.color,-.3),{nose:false,lining:{color:'#7a2130'}})}
 }
}
export {odd}

// How far the skin is from the middle of the head, going around it.
const girths=new WeakMap()
function girth({clay}){
 if(girths.has(clay))return girths.get(clay)
 const n=96,m=96,far=new Float32Array(n*m),low=-.48,step=.01
 const list=clay.points.map(([x,y,z])=>[(Math.atan2(x,z)/PI+1)/2*n,(y-low)/step,hypot(x,z)])
 for(let i=0;i<clay.faces.length;i+=3){
   const [a,b,c]=[0,1,2].map(k=>list[clay.faces[i+k]].slice());for(const p of [b,c]){if(p[0]-a[0]>n/2)p[0]-=n;if(a[0]-p[0]>n/2)p[0]+=n}
   const area=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);if(abs(area)<1e-6)continue
   for(let y=max(0,Math.ceil(min(a[1],b[1],c[1])));y<=min(m-1,max(a[1],b[1],c[1]));y++)for(let x=Math.ceil(min(a[0],b[0],c[0]));x<=max(a[0],b[0],c[0]);x++){
     const u=((x-a[0])*(c[1]-a[1])-(c[0]-a[0])*(y-a[1]))/area,v=((b[0]-a[0])*(y-a[1])-(x-a[0])*(b[1]-a[1]))/area;if(u<-1e-5||v<-1e-5||u+v>1.00001)continue
     const k=y*n+((x%n)+n)%n;far[k]=max(far[k],a[2]+u*(b[2]-a[2])+v*(c[2]-a[2]))
   }
 }
 const at=(i,j)=>far[clamp(j,0,m-1)*n+((i%n)+n)%n],out=(a,y)=>{const u=(a/PI+1)/2*n,v=(y-low)/step,i=Math.floor(u),j=Math.floor(v),s=u-i,t=v-j;return (at(i,j)*(1-s)+at(i+1,j)*s)*(1-t)+(at(i,j+1)*(1-s)+at(i+1,j+1)*s)*t}
 girths.set(clay,out)
 return out
}

// Clear glass that catches the light around its edge.
const clear=(color,opacity,edge)=>{
 const m=new T.MeshPhongMaterial({color,transparent:true,opacity,depthWrite:false,shininess:120,specular:0xffffff})
 m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`float edge=1.-abs(dot(normalize(vViewPosition),normal));diffuseColor.a+=${edge.toFixed(2)}*pow(edge,2.5);\n#include <opaque_fragment>`)};m.customProgramCacheKey=()=>'clear'+edge
 return m
}
let glasses
const glassware=()=>{if(!glasses){glasses=blown();glasses.candy.faint=Object.assign(glasses.candy.clone(),{transparent:true,opacity:.4})}return glasses}
const blown=()=>({shell:clear(0xdff6ff,.07,.6),water:clear(0x6fd4f5,.13,.2),bubble:clear(0xf4fdff,.25,.7),drop:new T.IcosahedronGeometry(1,1),sweet:new T.IcosahedronGeometry(1,2),candy:new T.MeshPhongMaterial({color:0xffffff,shininess:90,specular:0x888888})})
const round=(rings,segs=44)=>new T.LatheGeometry(rings.map(([y,r])=>new T.Vector2(r,y)),segs)
const head=V(),gone=V(),pull=V(),moved=V()
// What the head feels: its own acceleration and gravity, seen from inside it.
function jolt(f,own,dt){
 f.bone.head.updateWorldMatrix(true,false);head.setFromMatrixPosition(f.bone.head.matrixWorld);f.bone.head.getWorldQuaternion(flip).invert()
 if(!own.was||!(dt>0)){own.was=head.clone();own.fast=V();return pull.set(0,-9.8,0).applyQuaternion(flip)}
 moved.subVectors(head,own.was);own.was.copy(head);const jump=moved.length()>.45
 moved.multiplyScalar(jump?0:1/dt);gone.copy(moved).sub(own.fast).multiplyScalar(jump?0:1/dt);own.fast.lerp(moved,.6)
 const l=gone.length();if(l>34)gone.multiplyScalar(34/l)
 return pull.set(-gone.x,-9.8-gone.y,-gone.z).applyQuaternion(flip)
}
function bowl(f,y,k){
 const {shell,water,bubble,drop}=glassware(),g=new T.Group();g.position.y=y;g.scale.setScalar(k);f.bone.head.add(g)
 const rings=rounded(odd.Fishbowl.skull.slice(0,-1),4).map(([y,r])=>[y,r]),level=.17
 const glass=new T.Mesh(round(rings),shell);glass.renderOrder=3
 // Water up to a surface that tips. Its last rows close over the top.
 const segs=32,rows=9,s=[],faces=[];for(let i=0;i<=rows+1;i++)for(let j=0;j<=segs;j++)s.push(0,0,0)
 for(let i=0;i<=rows;i++)for(let j=0;j<segs;j++){const a=i*(segs+1)+j,b=a+segs+1;faces.push(a,a+1,b,a+1,b+1,b)}
 const wet=new T.BufferGeometry();wet.setAttribute('position',new T.Float32BufferAttribute(s,3));wet.setAttribute('normal',new T.Float32BufferAttribute(s.map((_,i)=>i%3===1?1:0),3));wet.setIndex(faces);wet.boundingSphere=new T.Sphere(new T.Vector3(),.5)
 const pool=new T.Mesh(wet,water);pool.renderOrder=2
 const wide=h=>{let i=1;while(i<rings.length-1&&rings[i][0]<h)i++;const [a,b]=[rings[i-1],rings[i]];return mix(a[1],b[1],clamp((h-a[0])/(b[0]-a[0])))-.012}
 const air=new T.InstancedMesh(drop,bubble,9);air.renderOrder=2;air.frustumCulled=false;const matrix=new T.Matrix4()
 g.add(pool,air,glass)
 const tip={x:0,z:0,vx:0,vz:0}
 function fill(t){
   const p=wet.attributes.position,n=wet.attributes.normal,rough=.004*(1+min(4,8*hypot(tip.vx,tip.vz)))
   for(let j=0;j<=segs;j++){
     const a=j/segs*2*PI,sa=sin(a),ca=cos(a),top=level+(sa*tip.x+ca*tip.z)*.33+rough*sin(a*3+t*5)
     for(let i=0;i<=rows;i++){const h=mix(-.33,top,i/rows),r=wide(h);p.setXYZ(i*(segs+1)+j,sa*r,h,ca*r);n.setXYZ(i*(segs+1)+j,sa,i===rows?.5:(h*.8),ca)}
     const o=(rows+1)*(segs+1)+j;p.setXYZ(o,0,level,0);n.setXYZ(o,0,1,0)
   }
   p.needsUpdate=n.needsUpdate=true
 }
 f.step=dt=>{
   const own=mood(f,dt),t=own.clock,a=jolt(f,own,dt),{fish,fin,finR,finL}=f.bone
   for(let left=min(.05,dt);left>1e-5;left-=.0125){
     // The water leans away from every push, and rocks before it settles.
     const h=min(.0125,left);for(const [q,to] of [['x',-a.x/max(5,-a.y)],['z',-a.z/max(5,-a.y)]]){tip['v'+q]=(tip['v'+q]+(clamp(-to,-.42,.42)-tip[q])*95*h)*Math.exp(-2.6*h);tip[q]=clamp(tip[q]+tip['v'+q]*h,-.4,.4)}
   }
   // It keeps an eye on things, and swims laps when it is happy.
   own.lap=(own.lap??0)+dt*(own.joy>.4?1:0);const lap=own.joy*(own.lap*1.25%1),round=smooth(lap,.1,.75)*2*PI,look=.32*sin(t*.53)+.16*sin(t*1.31)
   fish.position.set(f.rest.fish[0]+k*(.035*sin(t*.7)-tip.x*.03+.045*sin(round)),f.rest.fish[1]+k*(.018*sin(t*1.5)-.05*own.sad+.03*own.joy*sin(t*7)),f.rest.fish[2]+k*(-tip.z*.03+.045*(cos(round)-1)))
   fish.quaternion.setFromEuler(euler.set(.06*sin(t*1.1)+.12*own.sad-tip.z*.22,look*(1-own.throwing)*(1-own.joy)+round,.07*sin(t*.9)+tip.x*.3,'YXZ'))
   const fast=own.joy*8+own.throwing*3;own.swish=(own.swish??0)+dt*(3.2+fast)
   fin.rotation.set(0,(.34+.03*fast)*sin(own.swish),0);for(const [b,s] of [[finR,-1],[finL,1]])b.rotation.set(0,s*(.25+.3*sin(own.swish*.8+.6)),s*.25*sin(own.swish*.8))
   for(let i=0;i<9;i++){const u=(t*(.22+.05*(i%3)+.25*own.joy*0)+i*.37)%1,on=i<3||own.joy>.3?1:0,r=.008+.006*(i%3)+.005*u;matrix.makeScale(r*on,r*on,r*on).setPosition(.05*sin(i*2.4+t*2)*.5+(i%2?.16:-.08)*cos(i),mix(-.24,level-.012,u),.1*cos(i*1.7)+.012*sin(t*3+i));air.setMatrixAt(i,matrix)}
   air.instanceMatrix.needsUpdate=true;fill(t)
 }
 return [glass,pool,air]
}
const flavours=['#ff3b4e','#ffd21f','#2f9bff','#36c46a','#ff8a1f','#ff7fc4','#f7f5ff','#9a5cff'],globe={y:.1,r:.297},ballR=.05
let settled
// Gumballs that fall and knock against each other inside the globe.
function tumble(p,q,n,a,dt){
 const inside=globe.r-ballR,twice=ballR*2;let most=0
 for(let i=0;i<n;i++){
   const o=i*3,ax=a.x*dt*dt,ay=a.y*dt*dt,az=a.z*dt*dt
   for(const [c,v] of [[0,ax],[1,ay],[2,az]]){const d=(p[o+c]-q[o+c])*.985;q[o+c]=p[o+c];p[o+c]+=d+v}
 }
 for(let pass=0;pass<4;pass++){
   for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
     const a=i*3,b=j*3,dx=p[b]-p[a],dy=p[b+1]-p[a+1];if(abs(dx)>twice||abs(dy)>twice)continue
     const dz=p[b+2]-p[a+2],d2=dx*dx+dy*dy+dz*dz;if(d2>=twice*twice||d2<1e-9)continue
     const d=sqrt(d2),k=(twice-d)/d*.5;p[a]-=dx*k;p[a+1]-=dy*k;p[a+2]-=dz*k;p[b]+=dx*k;p[b+1]+=dy*k;p[b+2]+=dz*k
   }
   for(let i=0;i<n;i++){
     const o=i*3,l=hypot(p[o],p[o+1],p[o+2]);if(l>inside){const k=inside/l;p[o]*=k;p[o+1]*=k;p[o+2]*=k}
     // The floor of the globe is the top of the machine.
     if(p[o+1]<-.225+ballR)p[o+1]=-.225+ballR
   }
 }
 for(let i=0;i<n*3;i++)most=max(most,abs(p[i]-q[i]))
 return most/dt
}
function gumballs(f,y,k,detail){
 const n=detail<.6?44:62,{shell,sweet,candy}=glassware(),g=new T.Group();g.position.y=y+globe.y*k;g.scale.setScalar(k);f.bone.head.add(g)
 if(!settled){
   settled=new Float32Array(62*3).map((_,i)=>[.16*sin((i-i%3)*1.7),-.1+(i-i%3)/3*.0058,.16*cos((i-i%3)*2.3)][i%3]);const old=settled.slice()
   for(let i=0;i<90;i++)tumble(settled,old,62,way.set(0,-9.8,0),1/60)
 }
 const p=settled.slice(0,n*3),q=p.slice(),balls=new T.InstancedMesh(detail<.6?glassware().drop:sweet,candy,n),glass=new T.Mesh(round(rounded([[-.235,.2],[-.2,.225],[-.1,.283],[0,globe.r+.012],[.1,.29],[.18,.25],[.235,.205]].map(([y,r])=>[y,r,r]),4).map(([y,r])=>[y,r])),shell),matrix=new T.Matrix4(),dye=new T.Color()
 glass.renderOrder=3;balls.frustumCulled=false;for(let i=0;i<n;i++)balls.setColorAt(i,dye.set(flavours[(i*5+(i>>3))%8]));g.add(balls,glass)
 const show=()=>{for(let i=0;i<n;i++)balls.setMatrixAt(i,matrix.makeScale(ballR,ballR,ballR).setPosition(p[i*3],p[i*3+1],p[i*3+2]));balls.instanceMatrix.needsUpdate=true}
 show();let calm=0
 f.step=dt=>{
   const own=mood(f,dt),a=jolt(f,own,dt)
   own.wound=(own.wound??0)+dt*(own.joy*9+(f.mode==='throw'?7:0));f.bone.crank.rotation.z=-own.wound
   if(!(dt>0))return
   // Nothing to do while the head hardly moves.
   if(calm>.4&&hypot(a.x,a.y+9.8,a.z)<2.2)return
   a.x+=own.joy*9*sin(own.clock*21);a.y+=own.joy*16*max(0,sin(own.clock*17))
   f.rattle=0;for(let left=min(.034,dt);left>1e-4;left-=.017)f.rattle=max(f.rattle,tumble(p,q,n,a.multiplyScalar(1/1),.0167))
   calm=f.rattle<.09?calm+dt:0;show()
 }
 return [balls,glass]
}

// The ghost's sheet, and the glow around whatever it is moving with its mind.
let halo
const aura=()=>halo??=new T.ShaderMaterial({uniforms:{clock:{value:0},tint:{value:new T.Color()},power:{value:1}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,side:T.DoubleSide,
 vertexShader:'attribute vec2 run;varying vec2 vRun;varying vec3 vN,vP;void main(){vRun=run;vec4 at=modelViewMatrix*vec4(position,1.);vP=at.xyz;vN=normalMatrix*normal;gl_Position=projectionMatrix*at;}',
 // Along a wisp `run.x` goes from 0 to 1. The shell around the ball has -1.
 fragmentShader:`uniform float clock,power;uniform vec3 tint;varying vec2 vRun;varying vec3 vN,vP;
  void main(){float k;if(vRun.x<0.){float e=1.-abs(dot(normalize(vN),normalize(vP)));k=pow(e,2.2)*.9*smoothstep(1.,.86,e);}
   else{float t=fract(vRun.x-clock*.7+vRun.y*.31);k=smoothstep(0.,.75,t)*(1.-smoothstep(.93,1.,t))*1.15;}
   gl_FragColor=vec4(mix(tint,vec3(1.),k*.35)*k*power,1.);
   #include <colorspace_fragment>
  }`})
let strands
function wisps(){
 const s=sculptor(24),shell=new T.SphereGeometry(.232,28,18);let run=[]
 for(let n=0;n<4;n++){const lean=euler.set(n*.9+.3,n*1.7,n*.6);turn.setFromEuler(lean);const path=range(33).map(i=>{const a=i/32*2*PI,p=way.set(cos(a)*(.262+.012*sin(a*3+n)),.02*sin(a*2+n),sin(a)*(.262+.012*cos(a*2))).applyQuaternion(turn);return p.toArray()});s.tube(path,[.0052,.0052],{color:'#fff'},{segs:5,steps:64,blunt:false})}
 const g=s.build(),count=g.attributes.position.count,each=count/4
 for(let i=0;i<count;i++)run.push((Math.floor(i%each/6))/(each/6),Math.floor(i/each))
 // Both in one shape.
 const all=new T.BufferGeometry(),join=(name,size,a,b)=>all.setAttribute(name,new T.Float32BufferAttribute([...a,...b],size)),extra=shell.attributes.position.count
 join('position',3,g.attributes.position.array,shell.attributes.position.array);join('normal',3,g.attributes.normal.array,shell.attributes.normal.array);join('run',2,run,new Array(extra*2).fill(-1));all.setIndex([...g.index.array,...Array.from(shell.index.array,i=>i+count)])
 return all
}
export function auraMesh(tint){
 const mat=aura().clone(),m=new T.Mesh(strands??=wisps(),mat);mat.uniforms.tint.value.set(tint);m.renderOrder=3
 m.onBeforeRender=()=>{mat.uniforms.clock.value=performance.now()/1000%1000;mat.uniformsNeedUpdate=true}
 return m
}
// The pattern of the shirt is the pattern of the sheet, in the shirt's colors.
export const linen=(look,c)=>{const plain=look.pattern==='Solid';return {color:c.skin,tone:plain?c.skin:c.main,gloss:0,pattern:plain?patterns.gauze:patterns[look.pattern]}}
export const ghostly=c=>new T.Color(c.trim).lerp(new T.Color('#7fffe6'),.35)
function haunt(f,{look,c,headY,B,at,hip,shade,detail}){
 const drop=headY-at.head[1],k=B.head,rings=rounded(odd.Ghost.skull,detail<.6?2:4).filter(r=>r[0]>-.17).toReversed().map(([y,w,d,z,p])=>[drop+y*k,w*k,d*k,z*k,p])
 const cloth=sheet(f,{rings:[[rings[0][0]+.002,.0001,.0001,rings[0][3],2],...rings],paint:linen(look,c),hem:.27,fine:detail>=.6});f.group.add(cloth.mesh);f.solids.push(cloth.mesh)
 const glow=auraMesh(ghostly(c));glow.visible=false;f.group.add(glow);f.lips=.36*k;let shown=0,size=1,mode='',last=null;const slip=V()
 f.step=dt=>{
   const own=mood(f,dt),by=drift(f);cloth.step(dt,by)
   // From one move to the next the ball drifts over instead of jumping.
   if(f.floats&&dt>0){
     if(!last)slip.set(0,0,0);else if(mode!==f.mode)slip.subVectors(last,f.floats)
     f.floats.add(slip.multiplyScalar(Math.exp(-7*dt)));(last??=V()).copy(f.floats)
   }else last=null
   mode=f.mode;if(f.floats)glow.position.copy(f.floats)
   const want=f.floats?f.glow:0;shown=glide(shown,min(1,want*4),dt,want?9:6);if(want)size=glide(size,want,dt,9);glow.visible=shown>.02;glow.material.uniforms.power.value=shown;glow.scale.setScalar(size*mix(1.5,1,shown));glow.rotation.set(own.clock*.5,own.clock*.9,0)
 }
 return [cloth.mesh,glow]
}
