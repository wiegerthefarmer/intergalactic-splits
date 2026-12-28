// Turns a look into a jointed 3D bowler that faces +z.
import * as T from 'three'
import {holes} from './skins.js'
import {sculptor,vinyl,rounded,front,patterns,unpack,frontOf,finer} from './sculpt.js'
import {heads,palm as palmClay} from './sculpts.js'
import {tones,dyes,colorOf} from './looks.js'

const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp
const shade=(hex,by)=>{
 const c=new T.Color(hex)
 return '#'+(by<0?c.lerp(new T.Color('#180a26'),-by):c.lerp(new T.Color('#ffffff'),by)).getHexString()
}
const white='#fffaf0',ink='#17131f',gum='#7c1f33'
const names=['hips','chest','head','eyes','mouth','dangle','tail','armR','elbowR','armL','elbowL','legR','kneeR','ankleR','legL','kneeL','ankleL','rotor','spine','neck','clavR','clavL','wristR','wristL','toeR','toeL','fingersR','fingersL','tipsR','tipsL','thumbR','thumbL']
const id=Object.fromEntries(names.map((n,i)=>[n,i]))
const builds={
 Classic:{leg:.8,wide:1,belly:0,arm:1,head:1,tall:1,shoulder:1},
 Tall:{leg:1.02,wide:.87,belly:-.01,arm:.86,head:.93,tall:1.12,shoulder:.94},
 Stout:{leg:.66,wide:1.2,belly:.1,arm:1.12,head:1.04,tall:.96,shoulder:1.02},
 Small:{leg:.5,wide:.84,belly:.015,arm:.88,head:1.02,tall:.74,shoulder:.84},
 Strong:{leg:.74,wide:1.16,belly:0,arm:1.42,head:.93,tall:1.14,shoulder:1.3}
}
// Men and women have natural proportions: longer legs, smaller heads and a neck.
const adults={
 Classic:{leg:.98,wide:.95,belly:0,arm:.9,head:.66,tall:1,shoulder:1.04},
 Tall:{leg:1.1,wide:.93,belly:0,arm:.88,head:.66,tall:1.08,shoulder:1.04},
 Stout:{leg:.92,wide:1.14,belly:.075,arm:1.06,head:.68,tall:1,shoulder:.98},
 Small:{leg:.84,wide:.87,belly:0,arm:.82,head:.64,tall:.9,shoulder:1},
 Strong:{leg:.97,wide:1.06,belly:0,arm:1.2,head:.66,tall:1.05,shoulder:1.16}
}
const adult=look=>look.kind==='Man'||look.kind==='Woman'
function bodyOf(look){
 if(!adult(look))return builds[look.build]
 const B=adults[look.build]
 return look.kind==='Man'?B:{...B,wide:B.wide*.93,arm:B.arm*.87,shoulder:B.shoulder*.9,head:B.head*.97,tall:B.tall*.97}
}
// Head shapes as rings of height, half width, half depth, z offset and squareness.
const skulls={
 Man:[[-.4,.05,.05,.1],[-.385,.13,.1,.1,2.4],[-.32,.215,.2,.07,2.4],[-.19,.288,.285,.03,2.3],[-.03,.322,.32,.005,2.2],[.12,.335,.34,-.015],[.25,.285,.3,-.025],[.34,.17,.185,-.025],[.385,.05,.05,-.025]],
 Woman:[[-.4,.035,.04,.1],[-.385,.09,.085,.095,2.1],[-.32,.175,.185,.07,2.1],[-.19,.272,.28,.03,2.1],[-.03,.318,.318,.005,2.1],[.12,.33,.338,-.015],[.25,.285,.3,-.025],[.34,.17,.185,-.025],[.385,.05,.05,-.025]],
 Human:[[-.37,.05,.06,.05],[-.345,.15,.15,.05,2.1],[-.26,.262,.25,.03,2.2],[-.11,.336,.315,.01,2.3],[.05,.345,.335,0,2.3],[.2,.325,.32,-.01,2.2],[.32,.22,.22,-.01],[.385,.05,.05,-.01]],
 Cat:[[-.31,.06,.06,.03],[-.29,.2,.18,.03],[-.2,.345,.29,.02,2.2],[-.05,.415,.335,0,2.3],[.1,.39,.32,0,2.3],[.23,.29,.25],[.31,.08,.08]],
 Robot:[[-.33,.27,.24,0,5],[-.31,.31,.28,0,6],[0,.335,.3,0,6],[.28,.32,.285,0,6],[.33,.27,.24,0,5]],
 Alien:[[-.4,.03,.04,.06],[-.36,.1,.1,.05],[-.22,.2,.2,.03],[-.02,.36,.31,0,2.1],[.16,.43,.36,0,2.1],[.31,.35,.31,-.01],[.41,.16,.15,-.01],[.44,.03,.03,-.01]],
 Skeleton:[[-.35,.12,.12,.05,2.6],[-.32,.19,.19,.05,2.8],[-.2,.225,.24,.03,2.7],[-.12,.3,.29,.01,2.3],[.05,.35,.335,0,2.2],[.2,.335,.325,-.01],[.33,.21,.21,-.01],[.385,.05,.05,-.01]],
 Yeti:[[-.37,.12,.1,.02],[-.32,.27,.23,.02],[-.12,.4,.335,0,2.2],[.08,.39,.335,0,2.2],[.26,.29,.27,-.01],[.38,.13,.13,-.01],[.42,.03,.03]],
 Pumpkin:[[-.33,.1,.1],[-.31,.24,.22],[-.17,.4,.36,0,2.2],[.02,.435,.39,0,2.2],[.18,.38,.34,0,2.1],[.28,.23,.21],[.285,.08,.08]],
 Pin:[[-.42,.17,.17],[-.31,.165,.165],[-.17,.24,.235],[.0,.31,.3],[.17,.33,.32],[.32,.28,.275],[.44,.14,.14],[.475,.03,.03]]
}
const covering=['Cap','Beanie','Cowboy','Propeller']

function colors(look){
 const skin=colorOf(tones,look.tone),main=colorOf(dyes,look.main),trim=colorOf(dyes,look.trim),legs=colorOf(dyes,look.legs),dye=colorOf(dyes,look.dye)
 const person=adult(look),puppet=craft.style==='puppet'
 const hide={color:skin,gloss:person?puppet?0:.012:.22,pattern:person?patterns[puppet?'felt':'clay']:look.kind==='Yeti'||look.kind==='Cat'?patterns.fur:0}
 if(look.kind==='Robot')hide.gloss=1
 return {skin,main,trim,legs,dye,hide,
   cloth:{color:main,tone:trim,gloss:person?.03:.1,pattern:patterns[look.pattern]},
   plain:{color:main,gloss:.1},edge:{color:trim,gloss:.14},
   pants:{color:legs,gloss:.08,pattern:look.top==='Overalls'||look.bottom==='Jeans'?patterns.denim:0},
   hair:{color:dye,gloss:person?.014:.42,pattern:patterns.strands},fuzz:{color:shade(dye,.05),gloss:.03,pattern:patterns.fur},
   dark:{color:ink,gloss:.5},white:{color:white,gloss:.5},glow:{color:trim,glow:1}}
}

// What people are made of: clay, or the felt and foam of a puppet.
export const craft={style:'clay'}
// A sculpted head for a look. `f` is how far forward the face is at a point,
// counting the open mouth as part of it.
const sculpted=new Map()
function faceOf(look){
 const both=adult(look)&&heads[craft.style][look.kind+' '+look.build]
 if(!both)return null
 const smiling=look.mood==='Happy'||look.mood==='Goofy',key=craft.style+look.kind+look.build+look.mood
 if(sculpted.has(key))return sculpted.get(key)
 const packed=both[smiling?'smile':'rest'],whole=unpack(packed,true),puppet=craft.style==='puppet'
 const [y,w,curl,deep,near,far]=packed.mouth
 // A resting mouth curves with the mood. The pull fades out over the cheeks.
 const bend={Cool:[.018,.12],Fierce:[-.034,0],Sleepy:[-.004,0],Happy:[0,0],Goofy:[0,.08]}[look.mood]
 const reach=([px,py,pz])=>pz<.08?0:1-smooth(Math.hypot(px/w,(py-y+deep/2)/(.09+deep/2)),1,1.7)
 const pull=p=>{const u=clamp(p[0]/w,-1.3,1.3);return reach(p)*(bend[0]*u*u+bend[1]*u*w)}
 const clay={...whole,points:whole.points.map(p=>[p[0],p[1]+pull(p),p[2]])}
 const height=frontOf(clay),plate=x=>near-(near-far)*(x/(.8*w))**2
 const line=x=>y+curl*(x/w)**2+pull([x,y,1])
 const f=(x,py)=>Math.max(height(x,py),deep&&Math.abs(x)<w&&py<line(x)+.02&&py>y-deep-.02?plate(x):0)
 const seam=x=>{const py=line(x);return [x,py,Math.max(height(x,py),Math.min(height(x,py+.016),height(x,py-.016))-.008)]}
 const face={clay,f,seam,plate,reach,line,smiling,puppet,mouth:{y,w,curl,deep,near},eye:packed.eye,nose:packed.nose,brow:packed.brow}
 sculpted.set(key,face)
 return face
}
// Skin with a little life in it: flushed cheeks, shaded creases and a dark mouth.
function complexion({clay,puppet},skin,her,stubble){
 const base=new T.Color(skin),flush=base.clone().lerp(new T.Color('#e8402f'),.55),deep=new T.Color(puppet?'#4e0f1b':'#35080f'),c=new T.Color(),tint=.25+.75*smooth(base.getHSL({}).l,.05,.5)
 return i=>{
   const [,open,inside,blush]=clay.weights[i],dark=1-open
   c.copy(base).lerp(flush,blush*(her?.5:.36)*tint)
   if(stubble){const [x,y,z]=clay.points[i],edge=mix(-.2,-.06,smooth(Math.abs(x),.12,.28));c.lerp(stubble,.42*(1-smooth(y,edge-.05,edge+.03))*smooth(z,-.1,.03))}
   c.r*=1-dark*.32;c.g*=1-dark*.5;c.b*=1-dark*.48
   return c.lerp(deep,inside).toArray()
 }
}
function headOf(s,look,c,crown){
 const kind=look.kind,rings=rounded(skulls[kind],kind==='Robot'?3:5),face=faceOf(look)
 const locks=face?rounded(skulls[kind],9):rings
 const {hide,dark,white}=c,f=face?.f??((x,y)=>front(rings,x,y)),seg=36
 const on=(bone,fn)=>{s.joint(id[bone]);fn();s.joint(id.head)}
 const mood=look.mood,patch=(x0,x1,low,high,paint,more)=>s.patch(rings,x0,x1,low,high,paint,{...more,depth:face?.f})
 const covered=covering.includes(look.hat)
 s.joint(id.head)
 // A layer over the scalp. Where the thickness is negative it sinks out of sight.
 const shell=(thick,paint,options)=>s.loft(locks,paint,{segs:44,swell:thick,...options,...(face&&{segs:88})})
 const hollow=shade(c.skin,-.75),blush=new T.Color(c.skin).lerp(new T.Color('#ff3c5f'),.1+.2*new T.Color(c.skin).getHSL({}).l).getHexString()

 if(face){
   s.joint((x,y,z,p)=>{const k=face.reach(p);return [[id.head,1-k],[id.mouth,k]]})
   s.clay(face.clay,{...hide,each:complexion(face,c.skin,kind==='Woman',look.beard==='Stubble'&&new T.Color(shade(c.dye,-.2)))});s.joint(id.head)
 }
 else if(kind==='Yeti')s.loft(rings,hide,{segs:48,swell:(a,y)=>.016*Math.sin(a*13+y*9)*Math.sin(y*26+a*3)+(y<-.2?.022*Math.abs(Math.sin(a*7)):0)})
 else if(kind==='Pumpkin')s.loft(rings,{...hide,gloss:.3},{segs:60,swell:a=>-.034*(1-Math.abs(Math.sin(a*5)))**1.6})
 else s.loft(rings,hide,{segs:seg})

 // Faces.
 let eyeY=.03,eyeX=.142,brow=true,mouthY=-.17,size=1
 const eyeball=(iris='#2a1a22')=>on('eyes',()=>{
   for(const side of [-1,1]){
     const x=side*eyeX,z=f(x,eyeY)-.012,look=side*-.006
     const yaw=side*.26
     s.orb(x,eyeY,z,.083*size,.1*size,.04,white,{turn:[0,yaw,0],segs:18})
     s.orb(x+look+side*.004,eyeY-.006,z+.0245,.051*size,.066*size,.022,{color:iris,gloss:1},{turn:[0,yaw,0],segs:16})
     s.orb(x+look-.014,eyeY+.024,z+.0445,.0165*size,.0205*size,.007,{color:'#ffffff',glow:.8},{segs:8})
     // Lids set the mood.
     const drop={Happy:.0,Cool:.47,Fierce:.36,Goofy:side>0?.22:0,Sleepy:.62}[mood]
     if(drop)s.orb(x,eyeY,z,.089*size,.107*size,.054,{color:shade(c.skin,-.16),gloss:.2},{turn:[mix(-.55,.62,drop),yaw,mood==='Fierce'?side*.34:0],to:Math.PI/2,segs:18})
   }
 })
 const mouth=()=>on('mouth',()=>{
   const y=mouthY,lip={color:gum,gloss:.3}
   const grin=(w,deep,curl)=>{
     const top=x=>y+curl*(x/w)**2,low=x=>top(x)-deep*(1-(x/w)**2)**.5
     patch(-w,w,low,top,lip,{lift:.007,cols:18,rows:6})
     return [top,low]
   }
   if(mood==='Happy'){
     const [top,low]=grin(.135,.115,.042)
     patch(-.115,.115,x=>Math.max(low(x),top(x)-.036),top,white,{lift:.012,cols:14})
     patch(-.06,.06,x=>low(x)+.002,x=>low(x)+.036*(1-(x/.06)**2),{color:'#ff6f7d',gloss:.5},{lift:.012})
   }else if(mood==='Goofy'){
     const [top,low]=grin(.125,.08,.05)
     for(const side of [-1,1])patch(side<0?-.043:.003,side<0?-.003:.043,x=>top(x)-.056,x=>top(x)+.002,white,{lift:.015})
     s.tube([[.062,low(.062)+.03,f(.062,y)+.004],[.066,low(.062)-.015,f(.066,y-.05)+.03],[.066,low(.062)-.062,f(.066,y-.09)+.026]],[.026,.031,.028],{color:'#ff6f7d',gloss:.7},{flat:.5})
   }else if(mood==='Fierce'){
     const [top,low]=[x=>y-.008-.03*(x/.12)**2,x=>y-.066-.03*(x/.12)**2]
     patch(-.12,.12,low,top,lip,{lift:.007})
     for(let i=0;i<6;i++)patch(-.107+i*.036,-.074+i*.036,x=>low(x)+.009,x=>top(x)-.009,white,{lift:.012,cols:3})
   }else if(mood==='Cool')s.tube([-.075,-.02,.05,.105].map((x,i)=>[x,y+[-.018,-.026,-.008,.032][i],f(x,y)+.004]),[.011,.015,.013,.009],{color:shade(c.skin,-.62)})
   else s.orb(.0,y-.02,f(0,y)-.002,.03,.036,.014,lip)
 })
 const freckles=()=>{for(const side of [-1,1])s.orb(side*.215,-.105,f(side*.215,-.105)-.008,.052,.034,.012,{color:'#'+blush,gloss:.1},{turn:[0,side*.7,0]})}
 if(adult(look)){
   const her=kind==='Woman',{puppet}=face,[ex,ey,ez,er]=face.eye
   brow=false;eyeY=ey;eyeX=ex;mouthY=face.mouth.y
   const drop={Happy:.95,Cool:.38,Fierce:.42,Goofy:1.25,Sleepy:.02}[mood],roll={Happy:-.06,Cool:.06,Fierce:.42,Goofy:-.1,Sleepy:-.16}[mood]
   for(const side of [-1,1]){
     const at=[side*ex,ey,ez],goofy=mood==='Goofy'
     // A cap on the eyeball around the way it looks.
     const cap=(r,size,paint,across,up)=>s.sheet(6,24,(v,u)=>{
       const a=size*v,b=u*Math.PI*2,q=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)],y=q[1]*Math.cos(up)+q[2]*Math.sin(up),z=q[2]*Math.cos(up)-q[1]*Math.sin(up)
       return [at[0]+r*(q[0]*Math.cos(across)+z*Math.sin(across)),at[1]+r*y,at[2]+r*(z*Math.cos(across)-q[0]*Math.sin(across))]
     },paint)
     const across=-side*(goofy?.26:.12),up=goofy&&side>0?.12:-.04
     on('eyes',()=>{
       s.orb(...at,er,er,er,{color:'#fbf8f0',gloss:.55},{segs:26})
       cap(er+.0016,goofy?.24:.3,{color:'#100c10',gloss:.6},across,up)
       cap(er+.003,.075,{color:'#ffffff',glow:.8},across-.1,up+.13)
       // A lid of the same stuff as the face, with a rolled edge.
       const lid=(tilt,back,r,paint,edge)=>{
         const turn=side*roll,at2=(t,e,r)=>{const x=r*Math.cos(t),y=r*Math.sin(t)*Math.sin(e),z=r*Math.sin(t)*Math.cos(e);return [at[0]+x*Math.cos(turn)-y*Math.sin(turn),at[1]+x*Math.sin(turn)+y*Math.cos(turn),at[2]+z]}
         s.sheet(8,20,(v,u)=>at2(u*Math.PI,mix(tilt,back,v),r),paint)
         s.tube(Array.from({length:15},(_,i)=>at2(i/14*Math.PI,tilt,r-.002)),[edge,edge],paint,{segs:7,steps:28})
         return at2
       }
       const lidded={...hide,color:her&&!puppet?mixHex(shade(c.skin,-.1),c.trim,.3):shade(c.skin,puppet?-.16:-.06)}
       const at2=lid(drop,2.6,er+.011,lidded,.0105)
       if(!goofy&&!puppet)lid({Happy:-.62,Cool:-.5,Fierce:-.42,Sleepy:-.5}[mood],-1.9,er+.007,{...hide,color:shade(c.skin,-.06)},.008)
       if(her)for(let i=0;i<3;i++){const t=side>0?.42+i*.3:Math.PI-.42-i*.3,a=at2(t,drop,er+.012),b=at2(t,drop+.12,er+.045-i*.005);s.tube([a,b],[.0085,.0035],{color:shade(c.dye,-.5),gloss:.05},{segs:6})}
     })
     // Brows are strips of hair laid above the eyes.
     const lift={Happy:.05,Cool:.028,Fierce:.012,Goofy:side>0?.1:.05,Sleepy:.03}[mood],tilt={Happy:-.012,Cool:.004,Fierce:.05,Goofy:0,Sleepy:-.03}[mood],b=face.brow
     s.tube([[-.052,-tilt],[-.015,.012-tilt*.4],[.035,.012+tilt*.4],[.085,tilt-.012]].map(([q,rise])=>{const px=side*(ex+q*er/.09),y=ey+er+lift+rise;return [px,y,Math.max(f(px,y),puppet?0:ez+er*.35)+.004]}),[b*.7,b,b,b*.45],{...c.hair,color:shade(c.dye,look.dye==='Silver'||look.dye==='Blonde'?-.25:-.08)},{flat:.7,segs:10})
     if(her)s.orb(side*.352,-.125,.01,.024,.024,.024,{color:c.trim,gloss:.6})
   }
   if(puppet){const [ny,nz,r]=face.nose,q=.05+r*.4;s.orb(0,ny,Math.max(nz-.03,f(0,ny)+q*.4),q*1.12,q,q,{...hide,color:mixHex(shade(c.skin,-.2),c.skin,.35)},{segs:22})}
   const {y,w,deep}=face.mouth,back=x=>face.plate(x)-.024
   if(!deep)on('mouth',()=>s.tube([-1,-.75,-.5,-.25,0,.25,.5,.75,1].map(u=>face.seam(u*w*.97)),[.003,.006,.007,.0075,.0075,.0075,.007,.006,.003],{color:mixHex(shade(c.skin,-.6),'#35080f',.6),gloss:0},{segs:6}))
   else on('mouth',()=>{
     const low=x=>face.line(x)-deep*Math.max(0,1-(x/w)**2)**.5
     s.sheet(6,24,(v,u)=>{const x=(u*2-1)*w*.98;return [x,mix(low(x)-.004,face.line(x)+.02,v),mix(face.f(x,low(x)-.03),back(x),.35+.65*v)-(puppet?.1:.04)]},{color:puppet?'#5a1220':'#35080f',gloss:0,pattern:puppet?patterns.felt:0})
     if(!puppet)s.sheet(4,24,(v,u)=>{const x=(u*2-1)*w*.95;return [x,mix(Math.max(low(x),face.line(x)-.034),face.line(x)+.014,v),back(x)-.004*(1-v)]},{color:'#f6f0df',gloss:.25})
     if(!puppet&&mood==='Goofy')s.tube([[0,face.line(0)+.006,back(0)+.001],[0,face.line(0)-.036,back(0)-.001]],[.004,.004],{color:'#35080f'},{segs:5})
     if(face.smiling)s.orb(0,low(0)+(puppet?.03:.004),face.f(0,low(0)-.035)-(puppet?.066:.075),w*.5,puppet?.04:.024,.05,{color:'#e0606c',gloss:.12,pattern:puppet?patterns.felt:0},{segs:18})
   })
 }else if(kind==='Human'){
   eyeball(['#3b2415','#1f4a3a','#23406e'][look.dye.length%3]);mouth();freckles()
   const nose=mixHex(shade(c.skin,-.06),'#'+blush,.5)
   s.orb(0,-.065,f(0,-.065)+.012,.047,.042,.046,{color:nose,gloss:.3})
   for(const side of [-1,1]){
     s.orb(side*.35,-.02,-.02,.05,.082,.062,hide,{turn:[0,side*-.35,side*-.12]})
     s.orb(side*.376,-.02,.0,.022,.046,.036,{color:shade(c.skin,-.3)},{turn:[0,side*-.35,side*-.12]})
   }
 }else if(kind==='Cat'){
   eyeX=.17;eyeY=.02;eyeball('#1c1524');mouthY=-.155;mouth()
   for(const side of [-1,1]){
     s.orb(side*.062,-.1,f(.06,-.1)-.008,.078,.056,.042,{color:shade(c.skin,.62),gloss:.15})
     const ear=[[side*.235,.2,-.01],[side*.285,.36,-.02],[side*.325,.47,-.03]]
     s.tube(ear,[.125,.08,.012],hide,{flat:.5});s.tube(ear.map(([x,y,z])=>[x*.985,y-.022,z+.045]),[.078,.05,.004],{color:'#ff9fb0'},{flat:.4})
     for(const lift of [-.035,.03])s.tube([[side*.13,-.1+lift*.4,f(.13,-.1)+.02],[side*.3,-.095+lift,f(.3,-.1)+.09],[side*.47,-.13+lift*2,.2]],[.0055,.0035],white,{segs:5})
     for(let i=0;i<3;i++)s.tube([[side*.402,.05-i*.08,.1],[side*.36,.045-i*.076,.2]],[.016,.008],{color:shade(c.skin,-.45)},{flat:.5})
   }
   for(const x of [-.075,0,.075])s.tube([[x,.215,f(x,.215)],[x*1.05,.29,f(x,.285)-.004]],[.02,.01],{color:shade(c.skin,-.45)},{flat:.6})
   s.orb(0,-.062,f(0,-.06)+.024,.036,.025,.022,{color:'#ff6d8e',gloss:.9})
 }else if(kind==='Robot'){
   brow=false
   patch(-.262,.262,()=>-.215,()=>.215,{color:'#0c1020',gloss:1},{lift:.012,cols:20})
   const lamp={color:shade(c.trim,.28),glow:1.15}
   on('eyes',()=>{for(const side of [-1,1]){
     const x=side*.125
     const [low,top]={Happy:[u=>.0+.065*(1-u*u)**.5,u=>.0+.1*(1-u*u)**.5+.016],Cool:[()=>.018,()=>.07],Fierce:[()=>-.01,u=>.055+side*u*.052],Goofy:side>0?[u=>.04-.062*(1-u*u)**.5,u=>.04+.062*(1-u*u)**.5]:[()=>.018,()=>.052],Sleepy:[u=>.03-.034*(1-u*u)**.5,u=>.052-.034*(1-u*u)**.5]}[mood]
     patch(x-.062,x+.062,v=>low((v-x)/.0621),v=>top((v-x)/.0621),lamp,{lift:.018,cols:12})
   }})
   on('mouth',()=>{
     const bars=[.4,.75,1,.6,.9,.5,.3]
     bars.forEach((h,i)=>{const x=(i-3)*.034,bend=mood==='Fierce'?-.004*(i-3)**2:.005*(i-3)**2;patch(x-.012,x+.012,()=>-.125+bend-h*.032,()=>-.125+bend+h*.032,lamp,{lift:.018,cols:2})})
   })
   for(const side of [-1,1]){
     s.tube([[side*.31,0,0],[side*.375,0,0]],[.095,.08],c.edge,{blunt:false,segs:16});s.orb(side*.378,0,0,.035,.05,.05,c.glow)
     for(const y of [-.25,.25])s.orb(side*.262,y,.262,.017,.017,.012,{color:shade(c.skin,-.35),gloss:1},{segs:8})
   }
   if(!covered)on('dangle',()=>{s.tube([[0,crown,0],[0,crown+.13,0]],[.014,.012],{color:'#8b93a8',gloss:1});s.orb(0,crown+.17,0,.045,.045,.045,{color:'#ff3b5c',glow:.85})})
 }else if(kind==='Alien'){
   brow=false;mouthY=-.24
   on('eyes',()=>{for(const side of [-1,1]){
     const x=side*.175,z=f(x,.02)-.016,roll=side*(mood==='Fierce'?.75:.5)
     s.orb(x,.02,z,.108,mood==='Sleepy'||mood==='Cool'?.09:.15,.052,{color:'#0c0718',gloss:1.4},{turn:[0,side*.42,roll],segs:20})
     s.orb(x-.018,.075,z+.05,.02,.028,.008,{color:'#ffffff',glow:.9},{turn:[0,side*.42,roll]})
     s.orb(x+.026,-.03,z+.046,.01,.013,.006,{color:'#c8fff2',glow:.6})
   }})
   mouth()
   if(!covered)on('dangle',()=>{for(const side of [-1,1]){
     s.tube([[side*.12,crown-.05,0],[side*.17,crown+.1,.02],[side*.24,crown+.19,.05]],[.026,.017,.014],hide)
     s.orb(side*.25,crown+.215,.055,.048,.048,.048,{color:shade(c.skin,.35),glow:.65})
   }})
   for(const [x,y,r] of [[-.29,.24,.03],[-.22,.31,.02],[.31,.21,.024]])s.orb(x,y,f(x,y)-.01,r,r,.012,{color:shade(c.skin,-.28)})
 }else if(kind==='Skeleton'){
   brow=false
   const socket={color:'#1a1020',gloss:.1},spark={color:shade(c.trim,.2),glow:1.2}
   for(const side of [-1,1]){
     const x=side*.137,tilt=mood==='Fierce'?side*.045:0
     patch(x-.095,x+.095,v=>.02-.098*(1-((v-x)/.0951)**2)**.5,v=>.02+tilt*(v-x)/.095*side*side+(mood==='Sleepy'||mood==='Cool'?.03:.092)*(1-((v-x)/.0951)**2)**.5,socket,{cols:18,rows:8})
     on('eyes',()=>s.orb(x,-.004,f(x,0)+.002,.032,.034,.02,spark))
     patch(side<0?-.036:.004,side<0?-.004:.036,x=>-.125,x=>-.07-Math.abs(x)*.6,socket)
     s.orb(side*.262,-.1,f(.262,-.1)-.028,.07,.032,.04,hide,{turn:[0,side*.7,side*.2]})
   }
   on('mouth',()=>{
     patch(-.165,.165,x=>-.268+.9*x*x,x=>-.178+.9*x*x,socket,{cols:16})
     for(let i=0;i<7;i++){const x=(i-3)*.043;for(const row of [0,1])s.orb(x,-.2-row*.043+.9*x*x,f(x,-.21)+.006,.0195,.022,.012,{color:'#fffdf2',gloss:.7},{segs:8})}
   })
   s.tube([[.12,.31,f(.12,.31)],[.17,.25,f(.17,.25)+.003],[.15,.2,f(.15,.2)+.003],[.2,.15,f(.2,.15)+.003]],[.007,.004],socket,{segs:5})
 }else if(kind==='Yeti'){
   eyeX=.115;eyeY=.045;size=.86;mouthY=-.165
   const face={color:mixHex(c.skin,'#3b4a78',.68),gloss:.35}
   patch(-.235,.235,x=>-.05-.2*(1-(x/.236)**2)**.5,x=>.02+(.12-.05*Math.cos(x*26))*(1-(x/.236)**2)**.5,face,{lift:.02,cols:22,rows:10})
   s.move(0,s.base,.024,s.scale);eyeball('#1b2340');mouth()
   on('mouth',()=>{for(const side of [-1,1])s.tube([[side*.085,-.205,f(.085,-.2)+.012],[side*.09,-.135,f(.09,-.13)+.018]],[.02,.003],white)})
   s.orb(0,-.055,f(0,-.05)+.004,.044,.03,.03,{color:'#1d2747',gloss:.9});s.move(0,s.base,0,s.scale)
   for(const side of [-1,1])s.tube([[side*.27,.21,0],[side*.42,.3,.01],[side*.46,.44,.05]],[.065,.047,.006],{color:'#f4e2b8',gloss:.5,pattern:patterns.ribs})
 }else if(kind==='Pumpkin'){
   brow=false
   const fire={color:'#ffd34d',glow:1.15}
   on('eyes',()=>{for(const side of [-1,1]){
     const x=side*.16,k=v=>(v-x)*side/.09
     const cut={Happy:[()=>-.02,v=>.12-.13*Math.abs(k(v))],Goofy:side>0?[v=>.04-.08*(1-Math.min(1,k(v)**2))**.5,v=>.04+.08*(1-Math.min(1,k(v)**2))**.5]:[()=>-.01,()=>.035],Fierce:[v=>-.03+.03*k(v)**2,v=>.035+.06*k(v)],Cool:[()=>.0,()=>.055],Sleepy:[v=>.03-.045*(1-Math.min(1,k(v)**2))**.5,()=>.036]}[mood]
     patch(x-.09,x+.09,...cut,{color:'#5a2208'},{lift:.004,cols:14});patch(x-.074,x+.074,v=>cut[0](v)+.01,v=>Math.max(cut[0](v)+.01,cut[1](v)-.014),fire,{lift:.013,cols:14})
   }})
   on('mouth',()=>{
     const curve=mood==='Fierce'?-1.1:1.5,teeth=x=>.024*(Math.abs((x*13+20.5)%2-1)>.5),w=.225
     for(const [k,paint,lift] of [[0,{color:'#5a2208'},.004],[.012,fire,.014]])patch(-w+k,w-k,x=>-.2+curve*x*x-.045*(1-(x/w)**2)**.5+k,x=>Math.max(-.2+curve*x*x-.045*(1-(x/w)**2)**.5+k,-.165+curve*x*x-teeth(x)+.03*(1-(x/w)**2)-k),paint,{lift,cols:48})
     patch(-.028,.028,()=>-.085,x=>-.035-Math.abs(x)*1.7,fire,{lift:.012})
   })
   if(!covered)s.tube([[0,.24,0],[.012,.35,0],[.07,.43,.02]],[.062,.04,.045],{color:'#5c7a2c',pattern:patterns.ribs})
 }else if(kind==='Pin'){
   eyeX=.118;eyeY=.1;size=.88;mouthY=-.055;eyeball('#241c3a');mouth()
   for(const y of [-.335,-.27])s.loft(rings.filter(r=>r[0]>y-.002&&r[0]<y+.046).map(([a,w,d,z,p])=>[a,w+.004,d+.004,z,p]),{color:'#e6202f',gloss:.6},{open:true})
 }
 if(brow){
   const lift={Happy:.05,Cool:.012,Fierce:-.012,Goofy:.055,Sleepy:.035}[mood],tilt={Happy:-.012,Cool:.012,Fierce:.062,Goofy:0,Sleepy:-.034}[mood]
   const paint=kind==='Human'?{color:shade(c.dye,-.25),gloss:.3}:{color:shade(c.skin,-.62),gloss:.2}
   for(const side of [-1,1]){
     const odd=mood==='Goofy'&&side>0?.035:0,y=eyeY+.098*size+lift+odd
     s.tube([[-.064,-tilt*.6],[0,.018],[.068,tilt]].map(([x,up])=>{const px=side*(eyeX+x);return [px,y+up,f(px,Math.min(.33,y+up))+.008]}),[.021,.025,.011],paint,{flat:.7})
   }
 }

 // Hair grows from a hairline that dips at the sides and falls to the nape.
 // Below it the hair sinks out of sight, further where a sculpted face is slimmer.
 const sunk=y=>face?mix(.14,.035,smooth(y,-.22,.04)):.03
 const line=(a,frontY,sideY,backY)=>{const k=Math.abs(a)/Math.PI;return k<.5?mix(frontY,sideY,smooth(k,.18,.4)):mix(sideY,backY,smooth(k,.5,.75))}
 const grow=(thick,frontY=.19,sideY=.02,backY=-.2,soft=.05)=>(a,y)=>{
   let t=typeof thick==='function'?thick(a,y):thick
   if(covered&&y>.1)t=Math.min(t,.02)
   const edge=y-line(a,frontY,sideY,backY)
   return edge<-.12?-sunk(y)-.02:mix(-sunk(y),t,smooth(edge,-.012,soft))
 }
 const hair=c.hair,style=look.hair
 if(style==='Crop')shell(grow(.042,.205),hair)
 if(style==='Pompadour'){
   shell(grow((a,y)=>.038+(covered?0:.2*smooth(y,.16,.36)*Math.max(0,Math.cos(a*.75))**1.4),.215,.0,-.24),hair)
   if(!covered)for(let i=0;i<5;i++){const x=(i-2)*.082;s.tube([[x*1.15,.25,.31],[x*1.25,.4,.395],[x*1.15,.535,.27],[x,.53,.02],[x*.7,.4,-.2]],[.052,.085,.088,.075,.04],hair)}
   for(const side of [-1,1])s.tube([[side*.335,.08,.13],[side*.345,-.05,.125],[side*.33,-.13,.14]],[.03,.03,.014],hair,{flat:.7})
 }
 if(style==='Afro'){
   if(covered)for(const side of [-1,1])s.orb(side*.37,-.03,-.07,.17,.21,.24,c.fuzz,{segs:20})
   else shell(grow((a,y)=>.2+.05*smooth(y,-.2,.15)+.009*Math.sin(a*23+y*31)*Math.sin(y*47-a*13),.2,-.02,-.23,.07),c.fuzz,{segs:64})
 }
 if(style==='Mohawk'){
   shell(grow(.006,.2,.04,-.2),{...c.fuzz,color:shade(mixHex(c.dye,c.skin,.45),-.15)})
   if(!covered)for(let i=0;i<8;i++){
     const a=mix(-.62,1.95,i/7),r=.33,tall=.2+.13*Math.sin(i/7*Math.PI),y=Math.cos(a),z=-Math.sin(a)
     s.tube([[0,y*r+.02,z*r],[0,y*(r+tall*.55),z*(r+tall*.55)-.01],[0,y*(r+tall),z*(r+tall)-.05]],[.085,.066,.004],i%2?{...hair,color:shade(c.dye,.22)}:hair,{flat:1})
   }
 }
 if(style==='Bob'||style==='Long'){
   const drop=style==='Bob'?-.27:-.33
   shell((a,y)=>{
     const k=Math.abs(a)/Math.PI,fringe=.155+.05*Math.sin(a*2+.6),edge=k<.24?y-mix(fringe,drop,smooth(k,.17,.24)):y-drop
     let t=covered&&y>.1?.022:.06+(y<0?.05*smooth(-y,0,.25):0)
     return edge<-.1?-.05-(face?.14:0):mix(face?-.12:-.03,t,smooth(edge,-.01,.04))
   },hair,{segs:60})
   if(style==='Long')on('dangle',()=>{
     for(let i=0;i<7;i++){const a=(i-3)*.37,x=Math.sin(a),z=-Math.cos(a);s.tube([[x*.31,-.12,z*.3-.01],[x*.36,-.35,z*.33-.03],[x*.37,-.56,z*.29-.06],[x*.31,-.76+Math.abs(i-3)*.02,z*.28-.05]],[.1,.105,.085,.02],hair,{flat:.8})}
   })
 }
 if(style==='Bun'){
   shell(grow(.046,.225,.0,-.25),hair)
   on('dangle',()=>{
     const y=covered?-.12:.4,z=covered?-.42:-.15
     s.orb(0,y,z,.155,.145,.155,hair,{segs:20});s.tube(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI*2;return [Math.cos(a)*.105,y-.095+(covered?.05:0),z+Math.sin(a)*.105]}),[.026,.026],c.edge)
   })
   for(const side of [-1,1])s.tube([[side*.31,.1,.17],[side*.345,-.06,.15],[side*.325,-.19,.17]],[.02,.014,.004],hair)
 }
 if(style==='Braids'){
   shell(grow(.045,.21,.0,-.2),hair)
   on('dangle',()=>{for(const side of [-1,1]){
     for(let i=0;i<7;i++)s.orb(side*(.37+.035*Math.sin(i*.5)),-.11-i*.078,-.02+(i%2?.018:-.018),.07-i*.004,.055,.066-i*.004,hair,{turn:[i%2?.45:-.45,0,0]})
     s.orb(side*.385,-.655,-.02,.045,.03,.045,c.glow);s.tube([[side*.385,-.67,-.02],[side*.385,-.77,-.02]],[.05,.006],hair)
   }})
 }
 if(style==='Curls'){
   shell(grow(.05,.2,-.02,-.22),hair)
   for(let i=0;i<64;i++){
     const y=1-1.42*(i+.5)/64,a=i*2.39996,r=(1-y*y)**.5,x=Math.sin(a)*r,z=Math.cos(a)*r
     const py=y*.36+.02;if(py<line(a>Math.PI?((a+Math.PI)%(Math.PI*2))-Math.PI:a,.23,-.04,-.22)||covered&&py>.1)continue
     s.orb(x*.375,py*1.05,z*.36,.082,.078,.082,hair,{segs:9})
   }
 }
 if(style==='Spikes'){
   shell(grow(.035,.2,.02,-.2),hair)
   if(!covered)for(let i=0;i<30;i++){
     const y=1-.92*(i+.5)/30,a=i*2.39996,r=(1-y*y)**.5,v=[Math.sin(a)*r,y,Math.cos(a)*r]
     const py=y*.35;if(py<.1||v[2]>.55&&py<.21)continue
     s.tube([.3,.44,.575].map((q,k)=>[v[0]*q,py*q/.3*.95+k*.03,v[2]*q]),[.082,.05,.003],i%3?hair:{...hair,color:shade(c.dye,.3)},{segs:8})
   }
 }

 if(style==='Side part'){
   // Short at the sides, swept over from a part on the left.
   shell(grow((a,y)=>.022+(covered?0:smooth(y,.13,.3)*mix((.045+.05*smooth(Math.cos(a-.35),-.2,1))*mix(1,.35,smooth(Math.sin(a)*.34,.13,.17)),.06,smooth(y,.26,.35))),.215,.03,-.2),hair,{segs:60})
   if(!covered)for(let i=0;i<5;i++){const z=.27-i*.1,y=.27+i*.025;s.tube([[.15,y-.02,z*.86],[.02,y+.066,z],[-.15,y+.036,z*.96],[-.27,y-.075,z*.78]],[.022,.05,.056,.02],hair,{flat:.8})}
 }
 if(style==='Ponytail'){
   shell(grow(.036,.215,.03,-.2),hair)
   on('dangle',()=>{const y=covered?-.05:.17;s.tube([[0,y,-.35],[0,y+.05,-.46],[0,y-.16,-.55],[.01,y-.42,-.53],[.0,y-.66,-.47]],[.05,.085,.1,.085,.012],hair);s.tube([[0,y+.012,-.36],[0,y+.034,-.41]],[.066,.066],c.edge,{blunt:false})})
   for(const side of [-1,1])s.tube([[side*.29,.13,.15],[side*.335,-.02,.13],[side*.325,-.13,.13]],[.018,.013,.003],hair)
 }
 if(style==='Waves'){
   shell(grow((a,y)=>.05+.012*Math.sin(y*38+Math.abs(a)*2)+(covered?-.02:0),.225,-.02,-.33),hair,{segs:60})
   on('dangle',()=>{for(let i=0;i<11;i++){
     const a=(i-5)*.385,x=Math.sin(a),z=-Math.cos(a),r=i%2?1:1.05,bend=q=>.022*Math.sin(q*2.1+i*1.3)
     s.tube([.1,-.08,-.26,-.44,-.6,-.7].map((y,q)=>[x*(.325+.03*Math.min(q,2))*r+bend(q),y,z*(.3+.012*q)*r-.02+bend(q+1)]),[.05,.078,.085,.08,.06,.012],hair,{flat:.85})
   }})
 }
 if(style==='Short afro')shell(grow((a,y)=>covered&&y>.05?.02:.075+.02*smooth(y,-.1,.2)+.005*Math.sin(a*29+y*37)*Math.sin(y*53-a*17),.2,.0,-.2,.05),c.fuzz,{segs:64})

 // Beards follow the jaw.
 const beard=look.beard,low=mouthY
 if(beard==='Full beard'||beard==='Goatee'||beard==='Stubble'&&!face){
   const shadow=beard==='Stubble',full=shadow||beard==='Full beard'
   const pelt=face?(swell,paint)=>s.clay(finer(face.clay,p=>Math.abs(p[0])<.295&&swell(Math.atan2(p[0],p[2]),p[1])>-.03),paint,{swell}):shell
   pelt((a,y)=>{
     const k=Math.abs(a),reach=full?1.75:face?.2+.14*smooth(-y,.27,.36):.42,top=full?mix(low-(face?.05+(face.smiling?face.mouth.deep:0):.045),.04,smooth(k,.3,1.25)):low-(face?.045+(face.smiling?face.mouth.deep:0):.055)
     if(k>reach+.3||y>top+.06)return -.05
     if(shadow)return mix(.004,-.02,Math.max(smooth(y,top-.035,top+.02),smooth(k,reach-.15,reach+.15)))
     const t=(adult(look)?.6:1)*((full?.075:.05)+.014*Math.sin(a*19)*Math.sin(y*30)+(full?.05*smooth(-y,.2,.36):0))
     return mix(t,-.04,Math.max(smooth(y,top-.035,top+.02),smooth(k,reach-.15,reach+.15)))
   },shadow?{color:mixHex(c.skin,shade(c.dye,-.2),.32),gloss:.08,pattern:patterns.fur}:hair,{segs:72})
   if(full&&!shadow&&!adult(look))s.tube([[-.1,-.33,f(0,-.3)-.05],[0,-.44,f(0,-.3)-.06],[.1,-.33,f(0,-.3)-.05]],[.09,.12,.09],hair,{flat:.75})
 }
 if(!['None','Goatee','Stubble'].includes(beard)){
   const curl=beard==='Handlebar'
   for(const side of [-1,1]){
     const y=low+.045
     s.tube([[side*.008,y+.018,f(0,y)+.02],[side*.075,y+.006,f(.075,y)+.02],[side*.145,y-.03,f(.145,y)+.012],...(curl?[[side*.205,y-.012,f(.2,y)+.014],[side*.205,y+.042,f(.2,y)+.02]]:[])],(curl?[.028,.036,.026,.015,.005]:[.03,.042,.012]).map(r=>r*(adult(look)?.66:1)),hair)
   }
 }

 // Glasses sit a little in front of the eyes.
 const wear=look.glasses,frame={color:c.trim,gloss:.9},gx=Math.max(eyeX+.004,.12),gy=eyeY+.002
 const arms=()=>{for(const side of [-1,1])s.tube([[side*(gx+.095),gy+.02,f(gx+.095,gy)+.045],[side*(rings[12][1]+.03),gy+.02,.14],[side*(rings[12][1]+.022),gy,-.05]],[.013,.011],frame,{segs:6})}
 if(wear==='Round'||wear==='Shades'||wear==='Stars'){
   for(const side of [-1,1]){
     const z=f(gx,gy)+.05,yaw=side*.3
     const at=(u,v)=>[side*gx+u*Math.cos(yaw),gy+v,z-u*Math.sin(yaw)]
     const outline=Array.from({length:wear==='Stars'?11:25},(_,i,)=>{
       const a=i/(wear==='Stars'?10:24)*Math.PI*2
       if(wear==='Stars'){const r=i%2?.075:.15;return at(Math.sin(a)*r,Math.cos(a)*r+.008)}
       if(wear==='Shades')return at(.112*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6,.078*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6-(Math.cos(a)<0?.012:0))
       return at(Math.sin(a)*.112,Math.cos(a)*.112)
     })
     if(wear!=='Round'){
       const mid=at(0,0),lens=wear==='Stars'?{color:shade(c.trim,.15),gloss:.7,glow:.3}:{color:'#130f1c',gloss:.55}
       s.sheet(2,outline.length-1,(v,u,i,j)=>outline[j].map((o,k)=>mix(mid[k]+(k===2?.012:0),o,v)),lens)
     }
     outline.forEach((o,i)=>{if(i)s.tube([outline[i-1],o],[wear==='Round'?.0135:.0145,wear==='Round'?.0135:.0145],frame,{segs:6,steps:1})})
   }
   s.tube([[-.04,gy+.018,f(0,gy)+.052],[0,gy+.032,f(0,gy)+.06],[.04,gy+.018,f(0,gy)+.052]],[.013,.013],frame,{segs:6});arms()
 }
 if(wear==='Visor'){
   s.loft(rings.filter(r=>r[0]>eyeY-.075&&r[0]<eyeY+.085).map(([y,w,d,z,p])=>[y,w+.035,d+.05,z,p]),{color:'#120e1c',gloss:1.5},{open:true})
   s.loft(rings.filter(r=>r[0]>eyeY-.035&&r[0]<eyeY+.045).map(([y,w,d,z,p])=>[y,w+.04,d+.056,z,p]),c.glow,{open:true})
 }
 if(wear==='Eyepatch'){
   const x=eyeX
   s.orb(x,eyeY,f(x,eyeY)+.022,.1,.108,.04,{color:'#17131f',gloss:.5},{turn:[0,.26,0],segs:18});s.orb(x,eyeY+.005,f(x,eyeY)+.056,.034,.034,.012,{color:c.trim,glow:.5},{turn:[0,.26,0]})
   s.loft(rounded(skulls[kind],8).map(([y,w,d,z,p])=>[y,w+.01,d+.01,z,p]).filter(r=>r[0]>eyeY+.085&&r[0]<eyeY+.13),{color:'#17131f'},{open:true})
 }

 // Hats take the shape of whatever head they are on.
 const hat=look.hat,hatEdge=kind==='Pin'?.27:.17,dome=(extra,edge=hatEdge)=>(a,y)=>y<edge-.03?-.05:mix(-.03,extra(a,y),smooth(y,edge-.03,edge+.015))
 const wide=ring=>rounded(skulls[kind],8).reduce((best,r)=>Math.abs(r[0]-ring)<Math.abs(best[0]-ring)?r:best)
 const band=(y,tall,out,paint)=>{const list=[];for(let i=0;i<=4;i++){const r=wide(y+tall*i/4);list.push([y+tall*i/4,r[1]+out,r[2]+out,r[3],r[4]])}s.loft(list,paint,{open:true,segs:40})}
 if(hat==='Cap'||hat==='Propeller'){
   s.loft(rings,{...c.plain,tone:c.trim,gloss:.12},{segs:48,swell:dome((a,y)=>.05+.02*smooth(y,.2,.35))})
   if(hat==='Propeller')for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;shell((b,y)=>{const off=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));return off<.42&&y>hatEdge?.058+.02*smooth(y,.2,.35):-.05},c.edge,{segs:80})}
   band(hatEdge-.02,.045,.052,c.edge)
   const r=wide(hatEdge)
   s.sheet(6,18,(v,u)=>{const a=(u-.5)*2.2,out=v*.27*Math.cos(a*1.25)**.6;return [Math.sin(a)*(r[1]+.05+out*.35),hatEdge+.005-.07*(Math.sin(a)**2)*v-.05*v,r[3]+Math.cos(a)*(r[2]+.045)+out]},c.edge)
   s.sheet(6,18,(v,u)=>{const a=(u-.5)*2.2,out=v*.265*Math.cos(a*1.25)**.6;return [Math.sin(a)*(r[1]+.05+out*.35),hatEdge-.012-.07*(Math.sin(a)**2)*v-.05*v,r[3]+Math.cos(a)*(r[2]+.045)+out]},{color:shade(c.trim,-.35)})
   if(hat==='Cap'){s.orb(0,crown+.066,0,.035,.02,.035,c.edge);s.orb(0,hatEdge+.13,front(rings,0,Math.min(crown-.08,hatEdge+.1))+.052,.068,.062,.02,{color:white},{turn:[-.45,0,0]});s.orb(0,hatEdge+.13,front(rings,0,Math.min(crown-.08,hatEdge+.1))+.066,.04,.036,.014,c.edge,{turn:[-.45,0,0]})}
   else{
     s.tube([[0,crown+.04,0],[0,crown+.16,0]],[.018,.014],{color:'#c9cfdd',gloss:1})
     on('rotor',()=>{for(const side of [-1,1])s.orb(side*.14,crown+.165,0,.14,.012,.045,side<0?{color:'#ff3f5f',gloss:.6}:{color:'#36c9ff',gloss:.6},{turn:[side*.35,0,0]});s.orb(0,crown+.172,0,.032,.028,.032,{color:'#ffd23b',gloss:.8})})
   }
 }
 if(hat==='Beanie'){
   shell(dome((a,y)=>.055+.05*smooth(y,.24,.38)),{...c.plain,pattern:patterns.ribs},{segs:52})
   band(hatEdge-.045,.1,.066,{...c.edge,pattern:patterns.ribs})
   for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,a=i*2.4,r=(1-y*y)**.5;s.orb(Math.sin(a)*r*.055,crown+.16+y*.05,Math.cos(a)*r*.055,.05,.05,.05,{...c.edge,pattern:patterns.fur},{segs:8})}
 }
 if(hat==='Headband'){band(hatEdge-.015,.075,style==='Afro'?.09:style==='None'?.022:.06,c.edge);band(hatEdge+.008,.02,style==='Afro'?.096:style==='None'?.028:.066,{color:white});for(const k of [-1,1])s.tube([[0,hatEdge+.02,-.38],[k*.08,hatEdge-.09,-.45],[k*.1,hatEdge-.23,-.44]],[.035,.045,.035],c.edge,{flat:.35})}
 if(hat==='Cowboy'){
   const r=[...wide(hatEdge)],square=kind==='Robot',felt={color:c.main,gloss:.1},y0=hatEdge-.005
   s.sheet(8,48,(v,u)=>{const a=u*Math.PI*2,x=Math.sin(a),z=Math.cos(a),out=(square?-.02:.01)+v*.27;return [x*(r[1]+out*1.05),y0+.17*v**1.6*Math.abs(x)**2.4-.05*v*v*Math.abs(z)**2,r[3]+z*(r[2]+out*.95)]},felt,{wrap:true})
   s.tube(Array.from({length:33},(_,i)=>{const a=i/32*Math.PI*2,x=Math.sin(a),z=Math.cos(a);return [x*(r[1]+.294),y0+.17*Math.abs(x)**2.4-.05*z*z,r[3]+z*(r[2]+.266)]}),[.013,.013],c.edge,{segs:6,steps:64})
   s.loft(rounded([[y0,r[1]+.03,r[2]+.03,r[3],r[4]],[y0+.13,r[1]*(square?1.06:.92),r[2]*(square?1.06:.95),0,square?5:2.2],[y0+.27,r[1]*.8,r[2]*.86,0,square?4:2.4],[y0+.35,r[1]*.55,r[2]*.7],[y0+.33,.04,.12]],5),felt,{segs:40,swell:(a,y)=>-.05*smooth(y,y0+.16,y0+.34)*Math.exp(-(((Math.abs(a)-.55)/.35)**2))})
   s.loft([0,.03,.06].map(k=>[y0+k,r[1]*(1-k*(square?0:.55))+.038,r[2]*(1-k*(square?0:.4))+.038,r[3],r[4]]),c.edge,{open:true,segs:40});s.orb(0,y0+.035,r[3]+r[2]+.045,.036,.036,.014,{color:'#ffd66b',gloss:1.4})
 }
 if(hat==='Crown'){
   const lift=style==='None'?0:.07,y=crown-.115+lift*.5,r=Math.max(.2,wide(Math.min(crown-.1,.28))[1]+.02),gold={color:'#ffc53d',gloss:1.5}
   s.sheet(3,60,(v,u)=>{const a=u*Math.PI*2,point=Math.abs(((u*6)%1)-.5)*2;return [Math.sin(a)*r*(1+v*.14),y+v*(.12+.13*point),Math.cos(a)*r*(1+v*.14)]},gold,{wrap:true})
   s.tube(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return [Math.sin(a)*r,y,Math.cos(a)*r]}),[.026,.026],gold,{segs:8,steps:48})
   for(let i=0;i<6;i++){const a=i/6*Math.PI*2;s.orb(Math.sin(a)*r*1.16,y+.262,Math.cos(a)*r*1.16,.03,.03,.03,gold,{segs:8});s.orb(Math.sin(a+.52)*r*1.05,y+.055,Math.cos(a+.52)*r*1.05,.03,.034,.03,i%2?{color:'#ff3568',gloss:1.5,glow:.4}:{color:'#36d6ff',gloss:1.5,glow:.4},{segs:8})}
 }
 if(hat==='Headphones'){
   const r=wide(0),big=style==='Afro'?.19:style==='None'?.03:.085,x=r[1]+.05
   s.tube([[-x-.01,0,0],[-x*.96,.24,0],[-x*.55,crown+big*.75,0],[0,crown+big+.02,0],[x*.55,crown+big*.75,0],[x*.96,.24,0],[x+.01,0,0]],[.03,.034,.034,.03],{color:c.main,gloss:.8},{steps:30})
   for(const side of [-1,1]){s.orb(side*(r[1]+.035),-.02,0,.075,.13,.125,{color:'#221d2e'},{segs:18});s.orb(side*(r[1]+.085),-.02,0,.05,.108,.104,{color:c.main,gloss:.9},{segs:18});s.tube(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [side*(r[1]+.122),-.02+Math.cos(a)*.062,Math.sin(a)*.062]}),[.0125,.0125],c.glow,{segs:6})}
 }
}
function mixHex(a,b,t){return '#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()}

const longSleeves=['Varsity','Hoodie','Tuxedo','Tracksuit','Space suit','Shirt','Sweater']
// Thickness of the bare forearm for each kind of bowler.
const thin={Skeleton:.58,Alien:.74,Robot:.9,Yeti:1.3}
function hand(s,c,look,x,y,z,side,k,gloved,[palm,fingers,tip,thumb]){
 const paint=look.top==='Space suit'?{color:white,gloss:.4}:gloved?{color:c.trim,gloss:.3}:c.hide,tips=gloved&&look.top!=='Space suit'?c.hide:paint
 const n=look.kind==='Skeleton'?.72:1
 if(adult(look)){
   const clay=unpack(palmClay),order=[palm,fingers,tip,thumb],by=new Map()
   const size=[-side*k,k,k],at=[x,y+.045,z]
   clay.points.forEach((p,i)=>by.set(p.map((v,j)=>(v*size[j]+at[j]).toFixed(5)).join(),clay.weights[i]))
   s.joint((px,py,pz)=>by.get([px,py,pz].map(v=>v.toFixed(5)).join()).map((w,i)=>[order[i],w]))
   s.clay(clay,paint,{at,size});s.joint(palm)
   if(gloved)s.tube(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI*2;return [x+Math.cos(a)*.047*k,y+.06*k,z+Math.sin(a)*.043*k]}),[.012,.012],{color:white},{segs:6})
   return
 }
 s.joint(palm);s.orb(x,y,z,.05*k*n,.075*k,.078*k*n,paint,{segs:14})
 for(let i=0;i<4;i++){
   const fz=z+(.054-i*.036)*k,len=[.88,1,.96,.8][i]*k
   s.joint(fingers);s.tube([[x+side*.012*k,y-.035*k,fz],[x+side*.018*k,y-.085*len,fz]],[.0225*k*n,.0215*k*n],paint,{segs:8})
   s.joint(tip);s.tube([[x+side*.018*k,y-.088*len,fz],[x+side*.012*k,y-.138*len,fz+.002]],[.02*k*n,.0165*k*n],tips,{segs:8})
 }
 s.joint(thumb);s.tube([[x-side*.02*k,y+.01,z+.055*k],[x-side*.045*k,y-.035*k,z+.104*k],[x-side*.042*k,y-.075*k,z+.112*k]],[.027*k*n,.023*k*n,.019*k*n],paint,{segs:8})
 s.joint(palm)
 if(gloved){s.tube(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI*2;return [x+Math.cos(a)*.058*k,y+.066*k,z+Math.sin(a)*.062*k]}),[.016,.016],{color:white},{segs:6})}
}

const material=vinyl()
// Curved panel for the name on a shirt or the letter on a jacket.
function badge(text,rings,{y,wide,tall,back,ink:paint,halo,x=0}){
 const canvas=document.createElement('canvas');canvas.width=512;canvas.height=512*tall/wide
 const g=canvas.getContext('2d'),W=canvas.width,H=canvas.height
 g.textAlign='center';g.textBaseline='middle'
 let size=H*.86
 do{g.font=`italic 800 ${size}px race, sans-serif`;size*=.94}while(g.measureText(text).width>W*.86)
 g.lineJoin='round';g.lineWidth=H*.13;g.strokeStyle=halo;g.strokeText(text,W/2,H*.54);g.fillStyle=paint;g.fillText(text,W/2,H*.54)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const plane=new T.PlaneGeometry(wide,tall,14,2),at=plane.attributes.position
 for(let i=0;i<at.count;i++){
   const px=at.getX(i)+x,py=at.getY(i)+y,[,,,z]=ringAtHeight(rings,py),f=front(rings,px,py)
   at.setXYZ(i,back?-px:px,py,back?2*z-f-.012:f+.012)
 }
 plane.computeVertexNormals()
 return new T.Mesh(plane,new T.MeshPhongMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,shininess:10,polygonOffset:true,polygonOffsetFactor:-2}))
}
const ringAtHeight=(rings,y)=>rings.reduce((a,b)=>Math.abs(b[0]-y)<Math.abs(a[0]-y)?b:a)

export function figure(look,{name='',hand:throws=1,detail=1}={}){
 const s=sculptor(24,detail),c=colors(look),B=bodyOf(look),grown=adult(look),her=look.kind==='Woman'
 const W=B.wide,A=B.arm*(thin[look.kind]??1),tall=B.tall
 const hip=B.leg,neck=hip+.6*tall,shoulderY=neck-.165*tall,shoulderX=.268*W*B.shoulder+.012,upper=.3*tall,lower=.27*tall
 const elbow=shoulderY-upper,wrist=elbow-lower,legX=.125*W,knee=hip*.53,ankle=.1
 // How big the hands are.
 const palm=Math.max(.95,Math.min(1.3,B.arm*(look.kind==='Yeti'?1.18:1.06)))
 const crown=rounded(skulls[look.kind],5).at(-1)[0]
 const headY=neck+(grown?.485:.40-(look.kind==='Pin'?0:look.kind==='Pumpkin'||look.kind==='Cat'?.05:.0))*B.head
 // Joints in the rest pose, arms straight down.
 const at={hips:[0,hip,0],spine:[0,hip+.08*tall,0],chest:[0,hip+.26*tall,0],neck:[0,neck-.03,0],head:[0,neck+(grown?.12:.05),0],eyes:[0,headY+(grown?faceOf(look).eye[1]:.03)*B.head,0],mouth:[0,headY+(grown?faceOf(look).mouth.y:-.18)*B.head,.26*B.head],rotor:[0,headY+(crown+.165)*B.head,0],dangle:[0,headY+.05,-.05],tail:[0,hip-.02,-.16*W]}
 for(const [side,x] of [['R',-1],['L',1]]){
   at['arm'+side]=[x*shoulderX,shoulderY,0];at['elbow'+side]=[x*shoulderX,elbow,0]
   at['clav'+side]=[x*.05*W,shoulderY-.01,0];at['wrist'+side]=[x*shoulderX,wrist,0]
   const hx=x*shoulderX,hy=wrist-.045
   at['fingers'+side]=[hx+x*.012*palm,hy-.035*palm,0];at['tips'+side]=[hx+x*.018*palm,hy-.085*palm,0];at['thumb'+side]=[hx-x*.02*palm,hy+.01,.055*palm]
   at['leg'+side]=[x*legX,hip-.05,0];at['knee'+side]=[x*legX,knee,0];at['ankle'+side]=[x*legX,ankle,0];at['toe'+side]=[x*legX,.03,.11]
 }
 const top=look.top,b=B.belly
 // Torso under the clothes, then the clothes a little outside it.
 // Width of each ring from the hips up. Builds differ in outline, not only in size.
 const outline={Classic:[.96,.95,.9,1.02,1.08,1.08,1.05],Tall:[.95,.94,.88,1,1.08,1.06,1],Strong:[.93,.92,.9,1.12,1.16,1.12,1.5],Stout:[1.02,1.04,1.06,1.02,1.02,1.04,1.15],Small:[.97,.95,.9,.98,1.04,1.06,1.02]}
 const curves={Classic:[1.14,1.12,.83,.93,.99,1.02,1],Tall:[1.08,1.07,.82,.9,.97,1.02,.96],Strong:[1.1,1.08,.88,1,1.07,1.07,1.2],Stout:[1.16,1.16,1.02,1,.99,1.02,1.08],Small:[1.12,1.1,.84,.93,.98,1.02,1]}
 const shape=her?curves[look.build]:grown?outline[look.build]:0,bust=her?.022:0,pecs=grown&&!her?{Strong:.024,Classic:.01,Tall:.006}[look.build]??0:0
 const trunk=grow=>rounded([[hip-.1,.19*W+grow,.15*W+grow,0,2.3],[hip,.222*W+grow,.17*W+grow+b*.4,b*.3,2.3],[hip+.15*tall,.217*W+grow+b*.5,.172*W+grow+b*.75,b*.7,2.3],[hip+.33*tall,.238*W*mix(1,B.shoulder,.6)+grow+b*.12,.178*W+grow+b*.3,b*.2,2.4],[neck-.16*tall,.262*W*B.shoulder+grow,.162*W+grow,0,2.4],[neck-.08*tall,.248*W*B.shoulder+grow,.14*W+grow,0,2.2],[neck-.02*tall,.125*W+grow,.1*W+grow],[neck+.015,.08+grow*.4,.08+grow*.4]].map(([y,w,d,z,p],i)=>shape&&i<7?[y,w*shape[i],d*(i===3||i===4?1+bust*4:her&&i<2?1.05:1),(z??0)+(i===3?bust*.8+pecs*.7:i===4?bust*.7+pecs:i===5&&grown?-.012:i===1&&grown?-.012:0),p]:[y,w,d,z,p]),5)
 // The back curves over three joints, and each shoulder carries its side of the chest.
 const bend=(x,y)=>{
   const low=smooth(y,hip-.03*tall,hip+.13*tall),high=smooth(y,hip+.17*tall,hip+.31*tall)
   const lift=.85*smooth(Math.abs(x),.09*W,.25*W)*smooth(y,shoulderY-.17*tall,shoulderY-.01)
   return [[id.hips,1-low],[id.spine,low*(1-high)],[id.chest,low*high*(1-lift)],[x<0?id.clavR:id.clavL,low*high*lift]]
 }
 const throat=(x,y)=>{const t=smooth(y,neck-.05,neck+.01),u=smooth(y,neck+.03,neck+(grown?.13:.09));return [[id.chest,1-t],[id.neck,t*(1-u)],[id.head,t*u]]}
 const thick=top==='Space suit'?.052:top==='Hoodie'||top==='Varsity'?.034:grown&&top!=='Sweater'?.016:.022
 const shirt=trunk(thick),hem=top==='Bowling shirt'||top==='Tuxedo'?hip-.12:hip-.045,worn=shirt.filter(r=>r[0]>=hem)
 const bare=look.kind==='Skeleton'?{...c.hide}:c.hide

 // Legs.
 const kneeBend=(k,side)=>(x,y)=>{const t=smooth(y,knee-.08,knee+.08);return [[k,1-t],[id['leg'+side],t]]}
 s.joint(bend);s.loft(trunk(.012).filter(r=>r[0]<hip+.08),c.pants)
 const cut=look.bottom,skirt=cut==='Skirt',bareLegs=cut==='Shorts'||skirt
 for(const [side,x] of [['R',-1],['L',1]]){
   const lx=x*legX,leg=id['leg'+side],shin=id['knee'+side],k=(thin[look.kind]??1)*Math.min(1.12,B.arm)
   s.joint(kneeBend(shin,side))
   if(bareLegs){
     s.tube([[lx,hip-.06,0],[lx,knee,.012],[lx,.12,0]],grown?[.105*W*k,.098*k,.078*k,.062*k,.077*k,.062*k,.046*k]:[.1*W*k,.074*k,.062*k],bare,{steps:grown?18:12})
     s.tube([[lx,.3*Math.min(1,hip/.8),0],[lx,.1,0]],[.077*Math.max(.8,k),.073*Math.max(.8,k)],{color:white,gloss:.05,pattern:patterns.ribs},{blunt:false})
     for(const y of [.255,.215])s.tube([[lx,(y+.018)*Math.min(1,hip/.8),0],[lx,y*Math.min(1,hip/.8),0]],[.08*Math.max(.8,k),.08*Math.max(.8,k)],c.edge,{blunt:false})
   }
   if(cut==='Shorts')s.tube([[lx,hip-.05,0],[lx,knee+.055,0]],[Math.max(.125*W,.112*W*k),Math.max(.122*W,.095*k)],c.pants,{blunt:false,steps:6})
   if(cut==='Trousers')s.tube([[lx,hip-.05,0],[lx,knee,.006],[lx,.095,-.004]],grown?[.124*W,.12*W,.104*W,.088*W,.093*W,.086*W,.082*W]:[.122*W,.1*W,.09*Math.max(1,W*.95)],c.pants,{blunt:false,steps:grown?20:14})
   if(cut==='Jeans'){
     s.tube([[lx,hip-.05,0],[lx,knee,.008],[lx,.1,-.004]],grown?[.122*W,.116*W,.1*W,.082*W,.09*W,.082*W,.077*W]:[.121*W,.092*W,.082*Math.max(.94,W*.95)],c.pants,{blunt:false,steps:grown?20:14})
     s.tube([[lx,.15,-.003],[lx,.098,-.004]],[.09*Math.max(.94,W*.95),.09*Math.max(.94,W*.95)],{...c.pants,color:shade(c.legs,.3)},{blunt:false})
   }
   if(cut==='Flares')s.tube([[lx,hip-.05,0],[lx,knee,.006],[lx*1.05,knee*.55,0],[lx*1.1,.055,.012]],[.12*W,.086*W,.115,.175],c.pants,{blunt:false,steps:16})
   if(cut!=='Shorts'&&!skirt&&(top==='Tracksuit'||top==='Tuxedo'))s.tube([[lx+x*.118*W,hip-.08,0],[lx+x*.1*W,knee,.006],[lx+x*(cut==='Flares'?.165:.092*Math.max(1,W*.95)),.1,0]],[.013,.013],top==='Tracksuit'?c.glow:c.edge,{flat:2.2})
   if(top==='Space suit'&&!bareLegs)for(const y of [knee+.09,knee-.07])s.tube([[lx,y+.022,0],[lx,y-.022,0]],[.118*W,.118*W],c.edge,{blunt:false})
   // Rental shoes: a different color on each half.
   s.joint((x,y,z)=>{const t=smooth(z,.075,.145);return [[id['ankle'+side],1-t],[id['toe'+side],t]]})
   const o=lx+x*.012,big=look.kind==='Yeti'?1.2:her?.84:grown?.94:1,foot=(y,grow,z=0)=>[y,(.078+grow)*big,(.148+grow)*big,.052+z,2.7]
   s.loft([foot(.002,-.004),foot(.012,.009),foot(.036,.009),foot(.044,0)].map(r=>r),{color:'#f2e4cb'},{segs:22,swell:(a,y,v)=>{v[0]+=o;return 0}})
   const shoe=(paint,z,rz,h)=>s.orb(o,.05,z,.074*big,h*big,rz*big,paint,{segs:18,to:Math.PI/2})
   const picked=look.shoes&&look.shoes!=='Match'?{color:colorOf(dyes,look.shoes),gloss:.8}:null
   shoe(picked??(c.plain.color===c.edge.color?{color:shade(c.main,-.3),gloss:.7}:{color:c.main,gloss:.8}),.04,.145,.095);shoe({color:c.trim,gloss:.8},.125,.075,.071);shoe({color:c.trim,gloss:.8},-.04,.07,.11)
   for(let i=0;i<3;i++)s.tube([[o-.036,.127-i*.013,.045+i*.03],[o+.036,.127-i*.013,.045+i*.03]],[.0085,.0085],{color:white},{segs:5})
 }
 if(skirt){
   const y0=hip+.06,y1=knee+.03
   // The cloth goes with whichever thigh is under it, with some slack.
   s.joint((x,y,z)=>{const t=mix(.5,.8,smooth(z,-.1,.1))*smooth(-y,-hip-.02,.13-hip),u=smooth(x,-.07*W,.07*W);return [[id.hips,1-t],[id.legR,t*(1-u)],[id.legL,t*u]]})
   s.sheet(8,56,(v,u)=>{const a=(u-.5)*Math.PI*2,fold=1+.055*v*Math.cos(a*12),q=v**.7;return [Math.sin(a)*mix(.235*W+b*.4,.36*W+b*.3,q)*fold,mix(y0,y1,v),b*.3+Math.cos(a)*mix(.185*W+b*.5,.32*W+b*.4,q)*fold]},c.pants,{wrap:true})
   s.sheet(1,56,(v,u)=>{const a=(u-.5)*Math.PI*2,fold=1.012+.055*Math.cos(a*12);return [Math.sin(a)*(.36*W+b*.3)*fold,y1+v*.03,b*.3+Math.cos(a)*(.32*W+b*.4)*fold]},c.edge,{wrap:true})
 }

 // Body and clothes.
 s.joint(bend)
 const mid=hip+.33*tall,cloth=c.cloth,patch=(...a)=>s.patch(shirt,...a),up=y=>()=>y
 if(top==='Tank top'){
   s.loft(trunk(.004),bare)
   if(look.kind==='Skeleton')for(let i=0;i<2;i++)for(const x of [-1,1])s.tube([[x*.03,shoulderY-.005-i*.05,front(trunk(.004),.03,shoulderY-i*.05)],[x*.17,shoulderY+.02-i*.05,front(trunk(.004),.17,shoulderY-i*.05)]],[.016,.014],bare)
   // The cloth sinks into the skin at the arms and around the neck.
   const scoop=(a,y)=>{
     const k=Math.abs(Math.sin(a)),deep=Math.cos(a)>0?.2:.12
     const arms=smooth(k,.8,.92)*smooth(y,neck-.27*tall,neck-.2*tall),line=neck-mix(deep,.02,smooth(k,.34,.52))*tall,collar=smooth(y,line-.012,line+.012)
     return -.05*Math.max(arms,collar)
   }
   s.loft(rounded(worn.filter((_,i)=>i%2===0||i===worn.length-1),4),cloth,{segs:80,hem,swell:scoop})
 }else{
   const cover=top==='Overalls'?{color:c.main,tone:c.trim,gloss:.1,pattern:patterns[look.pattern]}:top==='Space suit'?{...cloth,gloss:.45}:cloth
   s.loft(worn,cover,{segs:40,hem})
   s.joint(throat);s.tube([[0,neck-.05,0],[0,neck+(grown?.13:.09),.01]],grown?her?[.082,.058,.06]:B.arm>1.1&&look.build==='Strong'?[.125,.1,.094]:[.1,.08,.078]:[.085,.082],look.kind==='Pin'?{color:'#e6202f',gloss:.6}:bare)
 }
 s.joint(bend)
 const placket=(paint,buttons)=>{patch(-.017,.017,up(hem+.01),up(neck-.09*tall),paint,{lift:.004,cols:2,rows:14});for(let i=0;i<4;i++){const y=mix(hem+.07,neck-.17*tall,i/3);s.orb(0,y,front(shirt,0,y)+.006,.0135,.0135,.007,buttons,{segs:8})}}
 const lapel=(paint,reach,wide,lift=.014)=>{for(const x of [-1,1])patch(x<0?-.13*W:.012,x<0?-.012:.13*W,v=>mix(neck-reach*tall,neck-.055*tall,clamp((Math.abs(v)-.012)/(.12*W),0,1)),v=>Math.min(neck-.045*tall,mix(neck-(reach-wide)*tall,neck-.02*tall,clamp((Math.abs(v)-.012)/(.09*W),0,1))),paint,{lift,cols:8})}
 const vee=(paint,reach,wide,rise=.035)=>patch(-wide,wide,v=>mix(neck-reach*tall,neck-(rise+.015)*tall,Math.abs(v)/wide),up(neck-rise*tall),paint,{lift:.005,cols:12,rows:8})
 const ringed=(y,h,out,paint)=>s.loft([0,.5,1].map(t=>{const r=ringAtHeight(shirt,y+h*t);return [y+h*t,r[1]+out,r[2]+out,r[3],r[4]]}),paint,{open:true})
 if(top==='Bowling shirt'){
   vee(bare,.17,.075);placket(c.edge,{color:white,gloss:.9})
   lapel({color:c.trim,gloss:.16},.24,.1)
   ringed(hem,.028,.004,c.edge)
   s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*1.25+Math.PI;return [Math.sin(a)*(.115+.035*v),neck+.035-.075*v,Math.cos(a)*(.115+.04*v)-.004]},c.edge)
 }
 const collar=(paint,open)=>s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*open+Math.PI;return [Math.sin(a)*(.1+.04*v),neck+.04-.075*v,Math.cos(a)*(.1+.04*v)-.002]},paint)
 if(top==='T-shirt'||top==='Sweater'){
   const rib=top==='Sweater'?{...c.edge,pattern:patterns.ribs}:c.edge
   s.tube(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return [Math.sin(a)*(.094*W+.009),neck+.001-.014*Math.cos(a),Math.cos(a)*(.082*W+.011)]}),[.021,.021],rib,{segs:8,steps:40})
   if(top==='Sweater')ringed(hem-.008,.05,.006,rib)
 }
 if(top==='Polo'){
   vee(bare,.13,.06,-.022);patch(-.02,.02,up(neck-.27*tall),up(neck-.1*tall),c.edge,{lift:.007,cols:2});for(let i=0;i<2;i++){const y=neck-(.16+i*.06)*tall;s.orb(0,y,front(shirt,0,y)+.01,.0095,.0095,.005,{color:white,gloss:.9},{segs:8})}
   lapel({...c.edge},.17,.08);collar(c.edge,1.35)
 }
 if(top==='Shirt'){
   vee(bare,.13,.055,-.022);placket({color:shade(c.main,-.12),gloss:.1},{color:white,gloss:.9});lapel(c.plain,.18,.085);collar(c.plain,1.35)
   patch(.075*W,.165*W,up(mid+.0),up(mid+.1*tall),{color:shade(c.main,-.12),gloss:.1},{lift:.009})
 }
 if(top==='Varsity'){
   placket({color:c.trim},{color:'#ffe9a8',gloss:1.4})
   for(const [y,h,paint] of [[hem-.01,.075,c.edge],[hem+.012,.016,{color:white}],[hem+.036,.016,{color:white}]])ringed(y,h,paint===c.edge?.008:.012,{...paint,pattern:patterns.ribs})
   s.loft([[neck-.055,.15*W,.13*W],[neck-.01,.118,.114],[neck+.025,.108,.106]],{...c.edge,pattern:patterns.ribs},{open:true})
 }
 if(top==='Hoodie'){
   patch(-.14*W,.14*W,v=>hem+.035,v=>hem+.16*tall-Math.max(0,Math.abs(v)-.08*W)*1.3,{color:shade(c.main,-.18),gloss:.05},{lift:.012})
   s.tube([[.13,neck-.02,.09],[.18*W,neck+.005,-.02],[.13,neck+.01,-.17],[0,neck-.02,-.215],[-.13,neck+.01,-.17],[-.18*W,neck+.005,-.02],[-.13,neck-.02,.09],[0,neck-.07,.145],[.13,neck-.02,.09]],[.058,.066,.082,.09,.082,.066,.058,.05,.058],{color:c.main,gloss:.05},{steps:36})
   s.orb(0,neck-.09,-.2,.15,.15,.08,{color:shade(c.main,-.12),gloss:.05},{turn:[.25,0,0]})
   for(const x of [-1,1]){s.tube([[x*.05,neck-.08,.18*W],[x*.056,neck-.16,front(shirt,.056,neck-.16)+.012],[x*.052,neck-.25*tall,front(shirt,.05,neck-.25*tall)+.012]],[.009,.009],c.edge,{segs:6});s.orb(x*.052,neck-.26*tall,front(shirt,.05,neck-.26*tall)+.012,.014,.02,.014,c.glow)}
   ringed(hem-.01,.05,.004,{...c.edge,pattern:patterns.ribs})
 }
 if(top==='Overalls'){
   const denim=c.pants
   s.loft(shirt.filter(r=>r[0]<hip+.15*tall).map(([y,w,d,z,p])=>[y,w+.01,d+.01,z,p]),denim)
   patch(-.135*W,.135*W,up(hip+.1*tall),up(mid+.055*tall),denim,{lift:.017,cols:12,rows:10});patch(-.07*W,.07*W,up(mid-.06*tall),up(mid+.02*tall),{color:shade(c.legs,-.2),pattern:patterns.denim},{lift:.022})
   for(const x of [-1,1]){
     for(const back of [false,true])s.sheet(12,2,(v,u)=>{const y=mix(mid+(back?-.12:.03)*tall,neck-.045*tall,v),px=x*mix(back?.02:.105,.125,back?v:1)*W+(u-.5)*.055,f=front(shirt,px,y),z=ringAtHeight(shirt,y)[3];return [px,y,back?2*z-f-.016:f+.018]},denim)
     s.orb(x*.108*W,mid+.03*tall,front(shirt,.108*W,mid+.03*tall)+.026,.024,.024,.01,{color:'#ffd66b',gloss:1.5})
   }
 }
 if(top==='Tuxedo'){
   vee({color:white,gloss:.3},.36,.105*W);lapel({color:c.trim,gloss:.9},.4,.16,.012)
   for(let i=0;i<2;i++)s.orb(0,neck-(.2+i*.07)*tall,front(shirt,0,neck-(.2+i*.07)*tall)+.008,.011,.011,.006,c.dark,{segs:8})
   for(let i=0;i<2;i++)s.orb(.0,hem+.09+i*.08,front(shirt,0,hem+.09+i*.08)+.008,.017,.017,.009,c.edge,{segs:8})
   const z=front(shirt,0,neck-.09)+.03
   for(const x of [-1,1])s.tube([[x*.012,neck-.052,z],[x*.05,neck-.045,z],[x*.092,neck-.045,z-.018]],[.016,.034,.046],c.edge,{flat:.55});s.orb(0,neck-.052,z+.008,.022,.026,.02,c.edge)
   s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*1.45+Math.PI;return [Math.sin(a)*(.108+.03*v),neck+.03-.075*v,Math.cos(a)*(.108+.03*v)]},c.edge)
   patch(.09*W,.165*W,up(mid+.03),v=>mid+.075+.018*Math.sin(v*160),{color:white},{lift:.012})
 }
 if(top==='Tracksuit'){
   patch(-.011,.011,up(hem+.01),up(neck-.05*tall),{color:'#e9edf5',gloss:1.2},{lift:.006,cols:2,rows:14})
   s.loft([[neck-.06,.155*W,.135*W],[neck,.12,.118],[neck+.06,.112,.112]],c.edge,{open:true})
   ringed(mid-.015,.022,.006,c.glow);ringed(hem-.005,.04,.004,{...c.edge,pattern:patterns.ribs})
 }
 if(top==='Space suit'){
   s.tube(Array.from({length:21},(_,i)=>{const a=i/20*Math.PI*2;return [Math.sin(a)*.17,neck+.0,Math.cos(a)*.165]}),[.05,.05],{color:'#dfe5f2',gloss:1.2},{steps:40})
   patch(-.12*W,.12*W,up(mid-.09*tall),up(mid+.07*tall),{color:'#e9edf5',gloss:.8},{lift:.022,cols:12})
   patch(-.095*W,.0,up(mid-.06*tall),up(mid+.04*tall),{color:'#0c1020',gloss:1},{lift:.028});patch(-.085*W,-.01,v=>mid-.02*tall+.018*Math.sin(v*150)-.006,v=>mid-.02*tall+.018*Math.sin(v*150)+.006,c.glow,{lift:.033,cols:24,rows:1})
   for(let i=0;i<3;i++)s.orb(.055*W,mid+(.03-i*.045)*tall,front(shirt,.055*W,mid)+.03,.016,.016,.012,{color:['#ff3b5c','#ffd23b','#46e08a'][i],glow:.8},{segs:8})
   ringed(hip+.04,.035,.008,c.edge)
   s.joint(id.chest)
   s.loft([[mid-.16*tall,.15*W,.07],[mid-.14*tall,.17*W,.09],[neck-.16*tall,.17*W,.09],[neck-.13*tall,.15*W,.07]].map(([y,w,d])=>[y,w,d,-.21*W-.03,4]),{color:'#e9edf5',gloss:.8})
 }

 // Arms, with the throwing hand in a glove.
 const long=longSleeves.includes(top),sleeve=top==='Varsity'?{color:c.trim,gloss:.4}:cloth
 for(const [side,x] of [['R',-1],['L',1]]){
   const ax=x*shoulderX,arm=id['arm'+side],fore=id['elbow'+side]
   s.joint((px,y)=>{const t=smooth(y,elbow-.07,elbow+.07),u=smooth(y,wrist-.02,wrist+.05);return [[fore,(1-t)*u],[arm,t],[id['wrist'+side],(1-t)*(1-u)]]})
   const r=.064*A,puff=top==='Space suit'?.034:top==='Hoodie'?.02:.014
   if(look.kind==='Skeleton'&&!long){s.orb(ax,shoulderY,0,.06,.06,.06,bare);s.tube([[ax,shoulderY,0],[ax,elbow,0]],[.036,.028,.036],bare,{steps:8});s.orb(ax,elbow,0,.045,.045,.045,bare);for(const q of [-1,1])s.tube([[ax+q*.02,elbow,0],[ax+q*.018,wrist,0]],[.02,.014,.019],bare)}
   else s.tube([[ax-(grown?x*.034:0),shoulderY-(grown?.012:0),0],[ax,elbow,0],[ax,wrist,0]],grown?B.arm>1.1?[r*1.2,r*1.26,r*1.18,r*.92,r*1.1,r*.9,r*.66]:[r*1.02,r*1.08,r*1.02,r*.84,r*.98,r*.8,r*.62]:B.arm>1.3?[r*1.35,r*1.4,r*.95,r*1.12,r*.8]:[r*1.12,r*1.02,r*.92,r*.94,r*.78],bare,{steps:14})
   if(look.kind==='Robot')for(let i=0;i<3;i++)s.tube([[ax,elbow-.06-i*.055,0],[ax,elbow-.085-i*.055,0]],[r*1.12,r*1.12],{color:shade(c.skin,-.35),gloss:1},{blunt:false})
   const cap=Math.max(.088*Math.max(.9,B.arm),r*(B.arm>1.3?1.42:grown?B.arm>1.1?1.36:1.18:1.12)-.006),fat=Math.max(.86,A)*(B.arm>1.3?1.12:1)
   if(long){
     s.tube([[ax-x*(grown?.03:.012),shoulderY+(grown?-.004:.012),0],[ax,elbow,0],[ax,wrist+.045,0]],[cap+puff,.078*fat+puff,.068*fat+puff],sleeve,{steps:16,blunt:true})
     const cuff=.074*fat+puff
     s.tube([[ax,wrist+.06,0],[ax,wrist+.008,0]],[cuff,cuff*.94],top==='Varsity'?{...c.plain,pattern:patterns.ribs}:top==='Shirt'?{color:shade(c.main,-.12),gloss:.1}:{...c.edge,pattern:patterns.ribs},{blunt:false})
     if(top==='Varsity')s.tube([[ax,wrist+.042,0],[ax,wrist+.026,0]],[cuff+.004,cuff+.003],{color:white},{blunt:false})
     if(top==='Tracksuit')s.tube([[ax+x*(cap+puff),shoulderY,0],[ax+x*(.08*Math.max(.86,A)+puff),elbow,0],[ax+x*(cuff-.004),wrist+.06,0]],[.013,.013],c.glow,{flat:2.2})
     if(top==='Space suit')for(const y of [elbow+.05,elbow-.05])s.tube([[ax,y+.018,0],[ax,y-.018,0]],[.112*Math.max(.86,A)+.012,.112*Math.max(.86,A)+.012],c.edge,{blunt:false})
   }else if(top!=='Tank top'){
     const end=elbow+.075*tall
     const inset=grown?.03:.014,drop=grown?-.004:.012
     s.tube([[ax-x*inset,shoulderY+drop,0],[ax+x*.006,end,0]],[cap+(grown?.008:.016),cap+(grown?.016:.026)],{...cloth},{blunt:false,steps:6});s.orb(ax-x*inset,shoulderY+drop,0,cap+(grown?.009:.017),cap*.72,cap+(grown?.009:.017),cloth,{segs:18,to:Math.PI/2})
     s.tube([[ax+x*.005,end+.032,0],[ax+x*.006,end-.004,0]],grown?[cap+.018,cap+.02]:[cap+.029,cap+.031],top==='Overalls'?c.plain:c.edge,{blunt:false})
   }else if(look.kind!=='Skeleton'){
     // A studded wristband.
     s.tube([[ax,wrist+.09,0],[ax,wrist+.045,0]],[r*1.05,r*1.02],c.dark,{blunt:false});for(let i=0;i<6;i++){const a=i/6*Math.PI*2;s.tube([[ax+Math.cos(a)*r,wrist+.067,Math.sin(a)*r],[ax+Math.cos(a)*(r+.034),wrist+.067,Math.sin(a)*(r+.034)]],[.013,.002],{color:'#dfe5f2',gloss:1.5},{segs:6})}
   }
   s.joint(id['wrist'+side]);hand(s,c,look,ax,wrist-.045,0,x,palm,(side==='R')===(throws>0),['wrist','fingers','tips','thumb'].map(n=>id[n+side]))
 }
 if(look.kind==='Cat'){s.joint(id.tail);s.tube([[0,hip-.02,-.16*W-b*.3],[.03,hip-.12,-.36],[.12,hip+.02,-.5],[.1,hip+.24,-.5],[.02,hip+.32,-.42]],[.05,.052,.05,.05,.045],c.hide,{steps:28});s.orb(.02,hip+.33,-.415,.052,.06,.052,{color:shade(c.skin,.62)})}

 s.base=headY;s.scale=B.head;s.move(0,headY,0,B.head,grown?.88:1)
 headOf(s,look,c,crown)

 const bones=names.map(n=>{const o=new T.Bone();o.name=n;return o}),bone=Object.fromEntries(bones.map(o=>[o.name,o]))
 const parent={spine:'hips',chest:'spine',neck:'chest',head:'neck',clavR:'chest',clavL:'chest',wristR:'elbowR',wristL:'elbowL',toeR:'ankleR',toeL:'ankleL',fingersR:'wristR',fingersL:'wristL',tipsR:'fingersR',tipsL:'fingersL',thumbR:'wristR',thumbL:'wristL',eyes:'head',mouth:'head',rotor:'head',dangle:'head',tail:'hips',armR:'clavR',armL:'clavL',elbowR:'armR',elbowL:'armL',legR:'hips',legL:'hips',kneeR:'legR',kneeL:'legL',ankleR:'kneeR',ankleL:'kneeL'}
 const rest={}
 for(const n of names){
   const from=parent[n]?at[parent[n]]:[0,0,0]
   rest[n]=at[n].map((v,i)=>v-from[i]);bone[n].position.set(...rest[n]);if(parent[n])bone[parent[n]].add(bone[n])
 }
 const mesh=new T.SkinnedMesh(s.build(),material)
 mesh.add(bone.hips);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones))
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.15,0),2)
 const group=new T.Group();group.add(mesh)
 const labels=[]
 function label(text,options){
   const l=badge(text,shirt,options);l.position.set(...at.chest.map(v=>-v));bone.chest.add(l);labels.push(l)
 }
 const light=color=>new T.Color(color).getHSL({}).l>.55
 if(name&&top!=='Overalls'&&top!=='Space suit'&&top!=='Hoodie'){
   const paint=light(c.main)?ink:white
   label(name.toUpperCase(),{y:mid+.035*tall,wide:.35*W,tall:.13*tall,back:true,ink:top==='Varsity'||top==='Tracksuit'?c.trim:paint,halo:light(top==='Varsity'||top==='Tracksuit'?c.trim:paint)?'#1a0f28':'#fff6e4'})
   if(top==='Varsity')label(name[0].toUpperCase(),{y:mid+.03*tall,x:.115*W,wide:.13*W,tall:.13*W,ink:c.trim,halo:white})
 }
 return {group,mesh,bone,rest,look,
   height:headY+crown*B.head,headSize:B.head,reach:shoulderX,hip,headY,stance:legX,waist:.22*W+b,chestY:shoulderY,
   // Where a held ball sits against the palm, in the right wrist's space.
   grip:[ballSize+.05*palm-.012,-.045-.05*palm,.012],handSize:palm,
   dispose(){mesh.geometry.dispose();mesh.skeleton.dispose();for(const l of labels){l.geometry.dispose();l.material.map.dispose();l.material.dispose()}}}
}

// The hand the bowler sees while throwing, in three poses around a ball at the
// origin: "grip" has two fingers and the thumb in the holes, "cup" lies flat for
// the two-handed roll, and "free" has let go. The palm faces the ball from +z with
// the fingers pointing up. Every pose has the same vertices, so they can blend.
const ballSize=.185
export const wristAt=new T.Vector3(.015,-.19,.215)
function gloved(pose,n,glove,tips,under){
 const s=sculptor(26),free=pose==='free',grip=pose==='grip'
 // A point above the ball, seen from the palm's side. Negative heights sink in.
 const on=(x,y,up)=>[x,y,Math.sqrt((ballSize+up)**2-x*x-y*y)]
 const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 s.orb(...on(0,-.085,.03),.083,.068,.04,glove,{turn:[.42,0,0]})
 s.orb(...on(.01,-.135,.042),.068,.066,.05,glove,{turn:[.7,0,0]})
 const [far,near]=holes
 // Pointer to little finger: knuckle, then the middle joint and tip in each pose.
 const fingers=[
  {root:[-.066,-.045],grip:[on(-.086,.024,.034),on(-.098,.088,.022)],flat:[[-.074,.036],[-.088,.105]],free:[[-.084,.035,.232],[-.104,.098,.2]]},
  {root:[-.024,-.03],grip:[on(-.038,.034,.046),on(far[0],far[1],-.03)],flat:[[-.03,.05],[-.036,.122]],free:[[-.032,.058,.235],[-.042,.128,.2]]},
  {root:[.02,-.032],grip:[on(.023,.038,.05),on(near[0],near[1],-.03)],flat:[[.02,.046],[.022,.118]],free:[[.02,.056,.236],[.022,.124,.202]]},
  {root:[.06,-.052],grip:[on(.077,.006,.034),on(.092,.058,.021)],flat:[[.066,.02],[.076,.08]],free:[[.072,.024,.23],[.084,.078,.2]]},
 ]
 fingers.forEach((f,i)=>{
   const size=(.0235-(i===3?.004:i*.0005))*n,root=on(...f.root,.036)
   const [mid,tip]=free?f.free:grip?f.grip:[on(...f.flat[0],.032),on(...f.flat[1],.021)]
   s.orb(...root,size+.006,size+.006,size+.006,glove)
   s.tube([root,mid],[size+.004,size+.003],glove,{steps:4})
   s.orb(...mid,size+.0055,size+.0055,size+.0055,under)
   s.tube([mid,tip],[size,size*(grip&&(i===1||i===2)?.72:.88)],tips,{steps:5})
 })
 const root=on(-.052,-.115,.036),[mid,tip]=free?[[-.116,-.082,.222],[-.142,-.02,.206]]:grip?[on(-.098,-.062,.034),on(-.03,-.022,-.005)]:[on(-.112,-.078,.032),on(-.13,-.008,.024)]
 s.tube([root,between(root,mid,.5),mid],[.037*n,.032*n],glove,{steps:6})
 s.orb(...mid,.03*n,.03*n,.03*n,under)
 s.tube([mid,tip],[.027*n,.023*n],tips,{steps:5})
 return s.build()
}
// The forearm starts at the wrist and points along `axis`, so it turns by itself.
export function forearm(look,mat){
 const s=sculptor(26),c=colors(look),k=look.kind==='Skeleton'?.62:look.kind==='Yeti'?1.22:look.kind==='Woman'?.86:builds[look.build].arm>1.3?1.16:look.kind==='Alien'?.82:1
 const wrist=new T.Vector3(.155,-.132,.075),elbow=new T.Vector3(.316,-.54,.59)
 const along=(t,out=0)=>{const p=wrist.clone().lerp(elbow,t);p.x+=out;return p.toArray()}
 const suit=look.top==='Space suit',long=longSleeves.includes(look.top)
 const glove=suit?{color:white,gloss:.4}:{color:c.trim,gloss:.3},under={color:shade(suit?white:c.trim,-.3),gloss:.2},tips=suit?glove:c.hide
 s.tube([along(-.02),along(.5),along(1.9)],[.058*k,.074*k,.09*k],c.hide,{steps:12})
 if(look.kind==='Skeleton'&&!long){s.tube([along(.1,.05),along(.6,.06),along(1.8,.06)],[.026,.022,.034],c.hide)}
 if(look.kind==='Robot'&&!long)for(let i=0;i<5;i++)s.tube([along(.34+i*.13),along(.38+i*.13)],[.088,.09],{color:shade(c.skin,-.35),gloss:1},{blunt:false})
 if(look.kind==='Cat'&&!long)for(let i=0;i<4;i++)s.tube([along(.4+i*.17),along(.45+i*.17)],[.077+i*.003,.078+i*.003],{color:shade(c.skin,-.45),pattern:patterns.fur},{blunt:false})
 if(long){
   const sleeve=look.top==='Varsity'?{color:c.trim,gloss:.4}:c.cloth,fat=suit?.022:0
   s.tube([along(.4),along(1),along(1.95)],[.1+fat,.112+fat,.125+fat],sleeve,{blunt:false,steps:12})
   s.tube([along(.27),along(.46)],[.096+fat*.5,.104+fat],look.top==='Varsity'?{...c.plain,pattern:patterns.ribs}:look.top==='Shirt'?{color:shade(c.main,-.12),gloss:.1}:{...c.edge,pattern:patterns.ribs},{blunt:false})
   if(look.top==='Varsity')s.tube([along(.34),along(.39)],[.102,.104],{color:white},{blunt:false})
   if(suit)for(const t of [.7,1])s.tube([along(t),along(t+.07)],[.137,.139],c.edge,{blunt:false})
   if(look.top==='Tracksuit')s.tube([along(.46,.1),along(1,.112),along(1.95,.125)],[.014,.014],c.glow)
 }else if(look.top!=='Tank top'){
   s.tube([along(1.02),along(1.95)],[.135,.15],c.cloth,{blunt:false});s.tube([along(1),along(1.07)],[.14,.141],look.top==='Overalls'?c.plain:c.edge,{blunt:false})
 }else for(let i=0;i<8;i++){
   const band=new T.Vector3(...along(.52)),axis=elbow.clone().sub(wrist).normalize(),u=new T.Vector3(1,0,0).cross(axis).normalize(),v=axis.clone().cross(u),a=i/8*Math.PI*2
   if(!i)s.tube([along(.42),along(.62)],[.08*Math.max(k,.9),.083*Math.max(k,.9)],c.dark,{blunt:false})
   const out=u.multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));s.tube([band.clone().addScaledVector(out,.07*k).toArray(),band.clone().addScaledVector(out,.07*k+.05).toArray()],[.015,.002],{color:'#dfe5f2',gloss:1.5},{segs:6})
 }
 // Glove cuff with a glowing strap.
 s.tube([along(.01),along(.25)],[.08,.09],glove,{blunt:false});s.tube([along(.13),along(.18)],[.091,.093],{color:shade(c.main,.1),glow:.75},{blunt:false});s.tube([along(.23),along(.27)],[.094,.095],under,{blunt:false})
 const n=look.kind==='Skeleton'?.74:Math.min(1.15,k)
 const poses=Object.fromEntries(['grip','cup','free'].map(name=>[name,gloved(name,n,glove,tips,under)]))
 const sleeve=s.build();sleeve.translate(-wrist.x,-wrist.y,-wrist.z)
 const hand=new T.Mesh(poses.free.clone(),mat);hand.frustumCulled=false
 let shown
 // Blend from the open hand to a pose holding the ball.
 function hold(name,amount){
   if(shown===name+amount)return
   shown=name+amount
   for(const part of ['position','normal']){
     const out=hand.geometry.attributes[part],a=poses.free.attributes[part].array,b=poses[name].attributes[part].array
     for(let i=0;i<a.length;i++)out.array[i]=a[i]+(b[i]-a[i])*amount
     out.needsUpdate=true
   }
 }
 return {hand,sleeve:new T.Mesh(sleeve,mat),axis:elbow.clone().sub(wrist).normalize(),hold}
}
// The knee that comes into view in a two-handed roll.
export function kneecap(look,mat){
 const s=sculptor(26),c=colors(look),bare=look.bottom==='Shorts'||look.bottom==='Skirt'
 s.orb(0,0,0,.204,.31,.37,bare?c.hide:c.pants,{segs:24})
 return new T.Mesh(s.build(),mat)
}
export const seeThrough=()=>vinyl({transparent:true})
export const palette=look=>{const c=colors(look);return {skin:c.skin,skinDark:shade(c.skin,-.35),skinLight:shade(c.skin,.3),sleeve:look.top==='Varsity'?c.trim:c.main,sleeveDark:shade(c.main,-.3),sleeveLight:shade(c.main,.35),trim:c.trim,pants:c.legs,pantsDark:shade(c.legs,-.35),pantsLight:shade(c.legs,.3),main:c.main,bareArms:!longSleeves.includes(look.top),bareLegs:look.bottom==='Shorts'||look.bottom==='Skirt'}}
