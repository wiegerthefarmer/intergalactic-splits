// Turns a look into a jointed 3D bowler that faces +z.
import * as T from 'three'
import {cobble,liftOf} from './footwear.js'
import {holes} from './skins.js'
import {sculptor,vinyl,rounded,ringAt,front,patterns,unpack,frontOf,finer} from './sculpt.js'
import {heads} from './sculpts.js'
import {tones,dyes,colorOf} from './looks.js'
import {standUp,coatOf} from './pelt.js'
import {hairdo} from './hair.js'
import {dressed,costumeOf} from './costumes.js'
import {crowning,regalia,hoods} from './regalia.js'
import {panels,angleOf} from './skirt.js'
import {trousers} from './trousers.js'
import {odd as strange,joints,cordName,cordRows,cordMost,plate,auraMesh,linen,ghostly} from './creatures.js'
import {staff} from './staff.js'

const odd={...strange,...staff}
const mix=T.MathUtils.lerp,smooth=T.MathUtils.smoothstep,clamp=T.MathUtils.clamp
const shade=(hex,by)=>{
 const c=new T.Color(hex)
 return '#'+(by<0?c.lerp(new T.Color('#180a26'),-by):c.lerp(new T.Color('#ffffff'),by)).getHexString()
}
const white='#fffaf0',ink='#17131f',gum='#7c1f33'
const names=['hips','chest','head','eyes','mouth','dangle','tail','armR','elbowR','armL','elbowL','legR','kneeR','ankleR','legL','kneeL','ankleL','rotor','spine','neck','clavR','clavL','wristR','wristL','toeR','toeL','fingersR','fingersL','tipsR','tipsL','thumbR','thumbL','jaw','cornerR','cornerL','lidR','lidL','lowR','lowL','lookR','lookL','browR','browL',...Array.from({length:panels},(_,k)=>'panel'+k),...joints]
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
 return look.kind==='Man'?{...B,head:B.head*1.14}:{...B,wide:B.wide*.93,arm:B.arm*.87,shoulder:B.shoulder*.9,head:B.head*1.12,tall:B.tall*.97}
}
// Head shapes as rings of height, half width, half depth, z offset and squareness.
const skulls={
 Man:[[-.4,.05,.05,.1],[-.385,.13,.1,.1,2.4],[-.32,.215,.2,.07,2.4],[-.19,.288,.285,.03,2.3],[-.03,.322,.32,.005,2.2],[.12,.335,.34,-.015],[.25,.285,.3,-.025],[.34,.17,.185,-.025],[.385,.05,.05,-.025]],
 Woman:[[-.4,.035,.04,.1],[-.385,.09,.085,.095,2.1],[-.32,.175,.185,.07,2.1],[-.19,.272,.28,.03,2.1],[-.03,.318,.318,.005,2.1],[.12,.33,.338,-.015],[.25,.285,.3,-.025],[.34,.17,.185,-.025],[.385,.05,.05,-.025]],
 Human:[[-.37,.05,.06,.05],[-.345,.15,.15,.05,2.1],[-.26,.262,.25,.03,2.2],[-.11,.336,.315,.01,2.3],[.05,.345,.335,0,2.3],[.2,.325,.32,-.01,2.2],[.32,.22,.22,-.01],[.385,.05,.05,-.01]],
 Cat:[[-.31,.06,.06,.03],[-.29,.2,.18,.03],[-.2,.345,.29,.02,2.2],[-.05,.415,.335,0,2.3],[.1,.39,.32,0,2.3],[.23,.29,.25],[.31,.08,.08]],
 Robot:[[-.125,.246,.256,.006,2.5],[-.11,.262,.273,.005,2.5],[-.02,.283,.292,0,2.45],[.1,.303,.305,-.003,2.4],[.22,.305,.302,-.008,2.35],[.315,.268,.265,-.012,2.25],[.37,.198,.197,-.015,2.2],[.393,.12,.12,-.015],[.398,.05,.05,-.015]],
 Alien:[[-.4,.03,.04,.06],[-.36,.1,.1,.05],[-.22,.2,.2,.03],[-.02,.36,.31,0,2.1],[.16,.43,.36,0,2.1],[.31,.35,.31,-.01],[.41,.16,.15,-.01],[.44,.03,.03,-.01]],
 Skeleton:[[-.35,.12,.12,.05,2.6],[-.32,.19,.19,.05,2.8],[-.2,.225,.24,.03,2.7],[-.12,.3,.29,.01,2.3],[.05,.35,.335,0,2.2],[.2,.335,.325,-.01],[.33,.21,.21,-.01],[.385,.05,.05,-.01]],
 Yeti:[[-.37,.12,.1,.02],[-.32,.27,.23,.02],[-.12,.4,.335,0,2.2],[.08,.39,.335,0,2.2],[.26,.29,.27,-.01],[.38,.13,.13,-.01],[.42,.03,.03]],
 Pumpkin:[[-.33,.1,.1],[-.31,.24,.22],[-.17,.4,.36,0,2.2],[.02,.435,.39,0,2.2],[.18,.38,.34,0,2.1],[.28,.23,.21],[.285,.08,.08]],
 Pin:[[-.42,.17,.17],[-.31,.165,.165],[-.17,.24,.235],[.0,.31,.3],[.17,.33,.32],[.32,.28,.275],[.44,.14,.14],[.475,.03,.03]],
 ...Object.fromEntries(Object.entries(odd).map(([kind,o])=>[kind,o.skull]))
}
const covering=['Cap','Beanie','Cowboy','Propeller',...hoods]

function colors(look){
 const skin=odd[look.kind]?.skin??colorOf(tones,look.tone),main=colorOf(dyes,look.main),trim=colorOf(dyes,look.trim),legs=colorOf(dyes,look.legs),dye=colorOf(dyes,look.dye),hem=look.hem&&look.hem!=='Match'?colorOf(dyes,look.hem):trim
 const hide={color:skin,gloss:0,pattern:look.kind==='Yeti'||look.kind==='Cat'?patterns.plush:look.kind==='Skeleton'||look.kind==='Pin'?patterns.smooth:patterns.felt}
 if(look.kind==='Robot')Object.assign(hide,{gloss:.85,hard:true,pattern:patterns.brushed})
 Object.assign(hide,odd[look.kind]?.hide?.(skin))
 return {skin,main,trim,legs,dye,hide,
   cloth:{color:main,tone:trim,gloss:.1,pattern:patterns[look.pattern]},
   plain:{color:main,gloss:.1},edge:{color:trim,gloss:.14},
   pants:{color:legs,gloss:.08,pattern:look.bottom==='Overalls'||look.bottom==='Jeans'?patterns.denim:0},seam:{color:hem,gloss:.14},
   hair:{color:dye,gloss:.2,pattern:patterns.strands},fuzz:{color:shade(dye,.05),gloss:.03,pattern:patterns.fur},
   dark:{color:ink,gloss:.5},white:{color:white,gloss:.5},glow:{color:trim,glow:1}}
}

// A puppet's sculpted head for a look. `f` is how far forward the face is at a point,
// counting the open mouth as part of it.
const sculpted=new Map()
function faceOf(look){
 const name=heads[look.kind]?look.kind:look.kind+' '+look.build,packed=heads[name]
 if(!packed)return null
 if(sculpted.has(name))return sculpted.get(name)
 const clay=unpack(packed,true),[y,w,curl,deep,near,far]=packed.mouth
 const core=id[look.kind==='Fish'?'fish':'head'],height=frontOf(clay),plate=x=>near-(near-far)*(x/(.8*w))**2
 const line=x=>y+curl*(x/w)**2
 const f=(x,py)=>Math.max(height(x,py),Math.abs(x)<w&&py<line(x)+.02&&py>y-deep-.02?plate(x):0)
 // How skin follows the jaw and the corners of the mouth. The jaw takes the
 // lower lip along whole, and less of the chin.
 const [hx,base,wide,high]=packed.holes??[],flesh=([px,py,pz])=>{
   const u=px/w,front=smooth(pz,-.02,.1),round=Math.max(0,1-u*u)**.5,top=line(px),low=top-deep*round,under=Math.max(0,low-py)
   const broad=mix(round,Math.exp(-.5*u*u),smooth(under,0,.13))
   const jaw=front*(py>=top?0:py>low?round*(top-py)/Math.max(.001,top-low):broad*mix(1,hx?0:.3,smooth(under,0,hx?.15:.2)))
   const near=pz<.08?0:1-smooth(Math.hypot(u,(py-y+deep/2)/(.09+deep/2)),1,1.7),corner=near*Math.min(1.2,u*u)*(1-.85*smooth(top-py,.03,.15))
   // Eyes that are holes change shape: the lid bones carry the top and the bottom.
   if(hx){
     const at=(py-base)/high,near=front*(1-smooth(Math.abs(Math.abs(px)-hx),wide*1.05,wide*1.9)),side=px<0?'R':'L',t=clamp(at,0,1)
     const lift=near*t*(1-smooth(at,1.1,2.2)),drop=near*(1-t)*smooth(at,-.55,0),k=1-lift-drop
     return [[core,k*(1-jaw-corner)],[id['corner'+side],k*corner],[id['low'+side],drop],at>0?[id['lid'+side],lift]:[id.jaw,k*jaw]]
   }
   return [[core,1-jaw-corner],[id.jaw,jaw],[id[px<0?'cornerR':'cornerL'],corner]]
 }
 // Where the underside of the head is, looking up at it.
 const below=frontOf({points:clay.points.map(([x,y,z])=>[x,z,-y]),faces:clay.faces}),low=-Math.max(...[-.1,-.05,0,.05,.1].map(z=>below(0,z)))
 const under=(x,z)=>{const d=below(x,z);return d>.05?-d:low}
 const face={clay,f,plate,line,flesh,under,low,mouth:{y,w,curl,deep,near},eye:packed.eye,nose:packed.nose,brow:packed.brow,holes:packed.holes}
 sculpted.set(name,face)
 return face
}
// Skin with a little life in it: flushed cheeks, shaded creases and a dark mouth.
function complexion({clay},skin,her,stubble,kind){
 const base=new T.Color(skin),flush=base.clone().lerp(new T.Color('#e8402f'),.55),deep=new T.Color(kind==='Pumpkin'?'#a8480c':'#4e0f1b'),warm=kind==='Pin'||kind==='Pumpkin'?.12:1,pale=odd[kind]?.pale,light=base.clone().lerp(new T.Color(pale?.[2]??'#fff'),pale?.[3]??0),c=new T.Color(),tint=.25+.75*smooth(base.getHSL({}).l,.05,.5)
 return i=>{
   const [,open,inside,blush]=clay.weights[i],dark=(1-open)*(kind==='Pumpkin'?.45:1)
   c.copy(base);if(pale)c.lerp(light,smooth(-clay.points[i][1],pale[0],pale[1])*smooth(clay.points[i][2],-.2,.05))
   c.lerp(flush,blush*(her?.5:.36)*tint*warm)
   if(stubble){const [x,y,z]=clay.points[i],edge=mix(-.2,-.06,smooth(Math.abs(x),.12,.28));c.lerp(stubble,.42*(1-smooth(y,edge-.05,edge+.03))*smooth(z,-.1,.03))}
   c.r*=1-dark*.32;c.g*=1-dark*.5;c.b*=1-dark*.48
   return c.lerp(deep,inside).toArray()
 }
}
function headOf(s,look,c,crown,hood){
 const kind=look.kind,core=id[kind==='Fish'?'fish':'head'],own=odd[kind],rings=rounded(skulls[kind],kind==='Robot'?3:5),face=faceOf(look)
 const locks=face?rounded(skulls[kind],9):rings
 const {hide,dark,white}=c,f=face?.f??((x,y)=>front(rings,x,y)),seg=36
 const on=(bone,fn)=>{s.joint(id[bone]);fn();s.joint(core)}
 const mood=look.mood,patch=(x0,x1,low,high,paint,more)=>s.patch(rings,x0,x1,low,high,paint,{...more,depth:face?.f})
 const covered=covering.includes(look.hat),perch=own?.perch?.(look.hat),hatEdge=kind==='Pin'?.27:face?.215:kind==='Robot'?.25:.17,brimAt=perch?perch[1]+hatEdge*perch[0]:hatEdge
 s.joint(core)
 // A layer over the scalp. Where the thickness is negative it sinks out of sight.
 const shell=(thick,paint,options)=>s.loft(options?.from?locks.filter(r=>r[0]>options.from):locks,paint,{segs:44,swell:thick,...options,...(face&&{segs:88})})
 const hollow=shade(c.skin,-.75),blush=new T.Color(c.skin).lerp(new T.Color('#ff3c5f'),.1+.2*new T.Color(c.skin).getHSL({}).l).getHexString()

 if(face){
   s.joint((x,y,z,p)=>face.flesh(p))
   s.clay(face.clay,{...hide,each:complexion(face,c.skin,kind==='Woman',look.beard==='Stubble'&&new T.Color(shade(c.dye,-.2)),kind)});s.joint(core)
 }

 // Faces.
 let eyeY=.03,eyeX=.142,mouthY=-.17
 // Two ball eyes side by side with felt lids. Everything is modelled wide awake,
 // and game/faces.js moves it.
 let rig=null,flesh=face?.flesh,beardOn=null
 const balls=(ex,ey,ez,er,her,{white={color:'#fbf8f0',gloss:.55,hard:true},pupil=[.3,.25],lid={...hide,color:shade(c.skin,-.16)},seat=()=>core}={})=>{
   const goofy=mood==='Goofy'
   rig={eye:[ex,ey,ez]}
   for(const side of [-1,1]){
     const at=[side*ex,ey,ez],across=-side*(goofy?.2:.12),up=-.04,own=n=>s.joint(id[n+(side<0?'R':'L')])
     // A cap on the eyeball around the way it looks.
     const cap=(r,size,paint,across,up)=>s.sheet(4,20,(v,u)=>{
       const a=size*v,b=u*Math.PI*2,q=[Math.sin(a)*Math.cos(b),Math.sin(a)*Math.sin(b),Math.cos(a)],y=q[1]*Math.cos(up)+q[2]*Math.sin(up),z=q[2]*Math.cos(up)-q[1]*Math.sin(up)
       return [at[0]+r*(q[0]*Math.cos(across)+z*Math.sin(across)),at[1]+r*y,at[2]+r*(z*Math.cos(across)-q[0]*Math.sin(across))]
     },paint)
     s.joint(seat(side));s.orb(...at,er,er,er,white,{segs:24})
     own('look');cap(er+.0016,pupil[+goofy],{color:'#100c10',gloss:.6,hard:true},across,up)
     cap(er+.003,.075,{color:'#ffffff',glow:.8},across-.1,up+.13)
     const rim=(t,e,r)=>[at[0]+r*Math.cos(t),at[1]+r*Math.sin(t)*Math.sin(e),at[2]+r*Math.sin(t)*Math.cos(e)]
     for(const [name,edge,back,r] of [['lid',.95,3.3,er+.011],['low',-1.35,-3.3,er+.007]]){
       own(name);s.sheet(8,18,(v,u)=>rim((edge>0?u:1-u)*Math.PI,mix(edge,back,v),r),lid)
       s.tube(Array.from({length:13},(_,i)=>rim(i/12*Math.PI,edge,r-.002)),[.0105,.0105],lid,{segs:6,steps:20})
     }
     own('lid')
     if(her)for(let i=0;i<3;i++){const t=side>0?.42+i*.3:Math.PI-.42-i*.3;s.tube([rim(t,.95,er+.012),rim(t,1.07,er+.045-i*.005)],[.0085,.0035],{color:shade(c.dye,-.5)},{segs:6})}
   }
   s.joint(core)
 }
 // Everything a sculpted head needs: eyes, brows, a nose and what is in the mouth.
 const puppet=(her,brows=c.dye,{eyes=true,nose=true,frown=eyes,lining={color:'#5a1220',pattern:patterns.felt},tongue=true}={})=>{
   const [ex,ey,ez,er]=face.eye,b=face.brow
   // Hats and headbands push the brows down onto the lids.
   const ceiling=covered||look.hat==='Headband'?brimAt-.04-b*.5:1
   eyeY=ey;eyeX=ex;mouthY=face.mouth.y
   if(eyes)balls(ex,ey,ez,er,her)
   if(frown)for(const side of [-1,1]){
     s.joint(id[side<0?'browR':'browL'])
     s.tube([[-.052,0],[-.015,.012],[.035,.012],[.085,-.012]].map(([q,rise])=>{const px=side*(ex+q*er/.09),y=Math.min(ceiling+rise*.6,ey+er+.05+rise),ball=(er+.014)**2-(px-side*ex)**2-(y-ey)**2;return [px,y,Math.max(f(px,y)+.004,ball>0?ez+Math.sqrt(ball):0)]}),[b*.7,b,b,b*.45],{...c.fuzz,pattern:patterns.plush,color:shade(brows,look.dye==='Silver'||look.dye==='Blonde'?-.25:-.08)},{flat:.7,segs:10})
   }
   s.joint(core)
   const browY=Math.min(ceiling,ey+er+.05);if(eyes)Object.assign(rig,{w:face.mouth.w,deep:face.mouth.deep,mouth:face.mouth,brow:[ex,browY,f(ex,browY)],room:covered||look.hat==='Headband'?.05:.11})
   const [ny,nx,nr,nz]=face.nose
   if(nose)s.orb(0,ny,f(0,ny)+nz*.42,nx,nr,nz,kind==='Cat'?{...hide,color:'#ff6d8e',pattern:patterns.felt}:{...hide,color:shade(c.skin,-.13)},{segs:20})
   const {w,deep}=face.mouth,back=x=>face.plate(x)-.024,low=x=>face.line(x)-deep*Math.max(0,1-(x/w)**2)**.5
   s.joint((x,y,z,p)=>face.flesh(p))
   s.sheet(6,22,(v,u)=>{const x=(u*2-1)*w*.98;return [x,mix(low(x)-.004,face.line(x)+.02,v),mix(f(x,low(x)-.03),back(x),.35+.65*v)-.1]},lining)
   s.joint(()=>[[id.jaw,.8],[core,.2]]);if(tongue)s.orb(0,low(0)+.03,f(0,low(0)-.035)-.066,w*.5,.04,.05,{color:'#e0606c',pattern:patterns.felt},{segs:16})
   s.joint(core)
   if(mood==='Goofy'&&tongue)for(const side of [-1,1])s.orb(side*.024,face.line(0)-.006,back(0)-.004,.023,.034,.012,{color:'#fbf8f0'},{segs:10})
 }
 if(adult(look)){
   const her=kind==='Woman'
   puppet(her)
   if(her)for(const side of [-1,1])s.orb(side*.335,-.125,.04,.024,.024,.024,{color:c.trim})
 }else if(kind==='Human'){
   puppet(['Long','Bob','Bun','Braids','Curls','Waves','Ponytail','Wolf cut','Pixie','Space buns','Box braids'].includes(look.hair))
   for(const side of [-1,1]){
     s.orb(side*.35,-.02,-.02,.045,.075,.058,hide,{turn:[0,side*-.35,side*-.12]})
     s.orb(side*.374,-.02,-.0,.02,.042,.033,{...hide,color:shade(c.skin,-.25)},{turn:[0,side*-.35,side*-.12]})
   }
 }else if(kind==='Cat'){
   puppet(false,shade(c.skin,-.45))
   for(const side of [-1,1]){
     const ear=[[side*.235,.2,-.01],[side*.285,.36,-.02],[side*.325,.47,-.03]]
     s.tube(ear,[.125,.08,.012],hide,{flat:.5});s.tube(ear.map(([x,y,z])=>[x*.985,y-.022,z+.045]),[.078,.05,.004],{color:'#ff9fb0'},{flat:.4})
     for(const lift of [-.035,.03])s.tube([[side*.15,-.05+lift*.4,f(.15,-.05)],[side*.3,-.045+lift,f(.28,-.05)+.09],[side*.47,-.08+lift*2,.24]],[.0055,.0035],white,{segs:5})
     for(let i=0;i<3;i++)s.tube([[side*.402,.05-i*.08,.1],[side*.36,.045-i*.076,.2]],[.016,.008],{color:shade(c.skin,-.45)},{flat:.5})
   }
   for(const x of [-.075,0,.075])s.tube([[x,.215,f(x,.215)],[x*1.05,.29,f(x,.285)-.004]],[.02,.01],{color:shade(c.skin,-.45)},{flat:.6})
 }else if(kind==='Robot'){
   // A steel mask over wires and works, with round holes for big white eyes, a full
   // set of teeth and a chin that swings on pistons.
   const metal=(by,more)=>({...hide,color:shade(c.skin,by),...more}),steel=metal(-.08),dull=metal(-.42,{pattern:0,gloss:1}),pale=metal(.25,{pattern:0,gloss:1}),seam=metal(-.72,{pattern:0,gloss:.3})
   const black={color:'#0c0d13',gloss:.1},enamel={color:'#f8f4ea',gloss:.6,hard:true},gum={color:'#e2573d',gloss:.5,hard:true}
   const rivet=(x,y,r=.0095,z=f(x,y))=>s.orb(x,y,z+.001,r,r,r*.7,dull,{segs:8})
   // The mask ends in a grin at the front and reaches down behind the jaw.
   const lip=a=>{const q=Math.abs(a);return .035*Math.sin(Math.min(q,Math.PI/2))**2*(1-smooth(q,1.45,1.9))-.15*smooth(q,1.6,2.3)}
   s.loft([[-.33,.13,.13,.02],[-.27,.18,.185,.02],[-.11,.212,.22,.015],[-.05,.19,.2,0]].map(q=>[...q,2.4]),black,{segs:36})
   const fine=rounded(skulls[kind],14);s.loft(rounded(skulls[kind],4),steel,{segs:56,swell:(a,y,v)=>{v[1]+=lip(a)*(1-smooth(y,-.125,.04));return 0}})
   s.tube(Array.from({length:41},(_,i)=>{const a=(i/40-.5)*3.1;return [.25*Math.sin(a),-.125+lip(a),.262*Math.cos(a)+.006]}),[.0085,.0085],dull,{segs:8,steps:60})
   // A ridge down the middle, seams and rivets.
   patch(-.028,.028,()=>-.119,()=>.36,metal(.06),{cols:4,rows:24,lift:.007})
   const line=(points,size=.0036)=>s.tube(points.map(([x,y])=>[x,y,f(x,y)+.001]),[size,size],seam,{segs:5,steps:points.length*3})
   for(const q of [-1,1]){
     line([.365,.3,.22,.13,.04,-.04,-.119].map(y=>[q*.0295,y]),.0045)
     line([[q*.112,.296],[q*.107,.33],[q*.097,.362]]);line([[q*.135,-.02],[q*.137,-.06],[q*.14,-.11]]);line([[q*.248,.105],[q*.275,.12],[q*.294,.128]])
     for(const [x,y] of [[.064,.335],[.185,.3],[.112,-.092],[.16,-.088],[.262,.2],[.262,.02],[.05,-.097],[.165,-.045]])rivet(q*x,y)
   }
   // Eyes in dark round holes with a raised rim.
   const ex=.131,ey=.108,er=.099,hole=.118,ez=f(ex,ey)-.034
   eyeX=ex;eyeY=ey;mouthY=-.225
   for(const q of [-1,1]){
     const at=(a,k)=>{const x=q*ex+Math.sin(a)*hole*k,y=ey+Math.cos(a)*hole*k;return [x,y,f(x,y)]}
     s.sheet(4,32,(v,u)=>{const [x,y,z]=at(u*Math.PI*2,v);return [x,y,z+.0045]},black)
     s.tube(Array.from({length:33},(_,i)=>{const [x,y,z]=at(i/32*Math.PI*2,1.03);return [x,y,z+.003]}),[.0125,.0125],metal(.1),{segs:8,steps:64})
   }
   balls(ex,ey,ez,er,false,{white:{color:'#fbf7ea',gloss:.7,hard:true},pupil:[.21,.17],lid:dull})
   // Brows are two bent bars of black iron.
   const browY=covered||['Headband','Crown'].includes(look.hat)?.218:.268,browZ=f(ex,browY)+.03
   const bar=(path,wide,thick)=>{
     const rows=[path[0],...path,path.at(-1)],size=[0,...wide,0],edge=[[-1,-1],[1,-1],[1,-1],[1,1],[1,1],[-1,1],[-1,1],[-1,-1]]
     s.sheet(rows.length-1,7,(_,u,i,j)=>{const [p,n]=[rows[Math.max(0,i-1)],rows[Math.min(rows.length-1,i+1)]],l=Math.hypot(n[0]-p[0],n[1]-p[1])||1,[a,b]=edge[j],k=size[i],[x,y,z]=rows[i];return [x-(n[1]-p[1])/l*a*k,y+(n[0]-p[0])/l*a*k,z+b*(k?thick:0)]},{color:'#131419',gloss:.16,hard:true})
   }
   for(const q of [-1,1])on(q<0?'browR':'browL',()=>{
     const at=(x,y,out=.026)=>[q*x,browY+y,f(x,browY+y*.5)+out]
     bar([at(ex-.098,-.036),at(ex+.05,.03)],[.021,.019],.013);bar([at(ex+.036,.034,.034),at(ex+.148,.004,.03)],[.018,.007],.01)
   })
   // Teeth in two rows. The ends of the rows follow the corners of the mouth.
   const bend=(x,to,most)=>{const k=most*smooth(Math.abs(x),.05,.22);return [[id[to],1-k],[id[x<0?'cornerR':'cornerL'],k]]}
   const arc=(a,rx=.226)=>[rx*Math.sin(a),lip(a),(rx+.012)*Math.cos(a)+.008]
   const row=(to,most,top,low,sizes)=>{
     const whole=sizes.reduce((n,v)=>n+v,0);let at=-whole/2
     for(const wide of sizes){
       const a=at+wide/2,[x,y,z]=arc(a),half=wide*.226*.485;at+=wide
       s.joint(()=>bend(x,to,most))
       s.loft([[0,.8,.7],[.12,.96,.95],[.5,1,1],[.88,.96,.9],[1,.78,.6]].map(([h,w,d])=>[mix(low,top,h)+y,half*w,.017*d,0,3.2]),enamel,{segs:14,swell:(_,h,v)=>{const [vx,vz]=[v[0],v[2]];v[0]=x+vx*Math.cos(a)+vz*Math.sin(a);v[2]=z-vx*Math.sin(a)+vz*Math.cos(a);return 0}})
     }
     s.joint((_x,_y,_z,p)=>bend(p[0],to,most))
   }
   const upper=[.2,.21,.22,.24,.29,.29,.24,.22,.21,.2],lower=[.2,.2,.21,.21,.22,.22,.21,.21,.2,.2]
   const gums=y=>s.tube(Array.from({length:25},(_,i)=>{const [x,h,z]=arc((i/24-.5)*2.5,.219);return [x,y+h,z]}),[.021,.021],gum,{segs:8,steps:44})
   row('head',.27,-.136,-.214,upper);gums(-.137)
   row('jaw',.3,-.218,-.284,lower);gums(-.288)
   // The chin, open at the back, and the arms it swings on.
   s.joint(id.jaw)
   const chin=(a,k,y)=>[k*.248*Math.sin(a),y,k*.266*Math.cos(a)+.006],profile=[[-.02,.9],[0,.94],[.004,.98],[-.01,1],[-.06,.995],[-.1,.96],[-.127,.88],[-.147,.7],[-.156,.4],[-.158,0]]
   s.sheet(profile.length-1,40,(_,u,i)=>{const a=(u-.5)*3,[h,k]=profile[i];return chin(a,k,-.29+h+lip(a)*(1-i/9))},steel)
   s.tube(Array.from({length:33},(_,i)=>{const a=(i/32-.5)*3;return chin(a,.985,-.288+lip(a))}),[.007,.007],dull,{segs:6,steps:48})
   s.tube([[-.292,.998],[-.35,.998],[-.394,.95],[-.42,.86]].map(([y,k])=>chin(.0,k,y)).map(([x,y,z])=>[x,y,z+.001]),[.0036,.0036],seam,{segs:5,steps:12})
   for(const q of [-1,1]){for(const a of [.17,.95]){const [x,y,z]=chin(q*a,1,-.365);s.orb(x,y,z,.0095,.0095,.0095,dull,{segs:8})}
     s.tube([[q*.24,-.335,.035],[q*.264,-.23,.0],[q*.286,-.05,-.055]],[.034,.024,.03],steel,{segs:10,flat:1.2})
     s.tube([[q*.279,-.1,.052],[q*.255,-.32,.075]],[.0085,.0085],pale,{segs:8})
   }
   beardOn=hair=>{if(['Full beard','Goatee','Stubble'].includes(look.beard)){
     // A wire-wool beard on the chin.
     const wide={'Full beard':1.3,Goatee:.45,Stubble:1.25}[look.beard],deep={'Full beard':.05,Goatee:.05,Stubble:.004}[look.beard]
     s.sheet(16,56,(v,u)=>{const a=(u-.5)*2*(wide+.12),h=-.012-.16*v,k=Math.min(1,.98+.02*Math.min(1,v*5))*(v<.55?1:Math.sqrt(1-((v-.55)/.47)**2)*.9+.1),edge=smooth(wide+.1-Math.abs(a),0,.16)*smooth(v,0,.12),t=deep*edge*(1+.22*Math.sin(a*21+v*3)*Math.sin(v*17))+(edge-.5)*.012,[x,y,z]=chin(a,k,-.29+h+lip(a)*(1-v));return [x+Math.sin(a)*t,y-t*1.1*smooth(v,.3,.9),z+Math.cos(a)*t]},look.beard==='Stubble'?{color:mixHex(c.skin,shade(c.dye,-.2),.45),gloss:.1,pattern:patterns.fur}:{...hair,pattern:patterns.fur})
   }}
   s.joint(core)
   for(const q of [-1,1]){
     s.tube([[q*.288,-.02,.045],[q*.277,-.145,.057]],[.0165,.0165],dull,{blunt:false,segs:10});s.orb(q*.288,-.015,.045,.02,.02,.02,dull,{segs:10})
     s.tube([[q*.27,-.05,-.055],[q*.32,-.05,-.055]],[.05,.043],dull,{blunt:false,segs:18});s.orb(q*.321,-.05,-.055,.012,.027,.027,c.glow,{segs:14})
     // A slot over each ear.
     const ear=(a,k,out=.002)=>{const y=.135+.078*k*Math.cos(a),z=-.045+.042*k*Math.sin(a),[,w,d,mid,p]=fine.reduce((m,r)=>Math.abs(r[0]-y)<Math.abs(m[0]-y)?r:m);return [q*(w*(1-Math.abs((z-mid)/d)**p)**(1/p)+out),y,z]}
     s.sheet(2,24,(v,u)=>ear(u*Math.PI*2,v),black);s.tube(Array.from({length:25},(_,i)=>ear(i/24*Math.PI*2,1,.001)),[.0095,.0095],metal(.1),{segs:7,steps:40})
   }
   Object.assign(rig,{shut:true,slant:.5,hinge:.3,deep:.035,alert:.3,brow:[ex,browY,browZ],room:covered?.03:.085,w:1,bulge:ez+er+.012,jaw:[0,-.05,-.055]})
   flesh=p=>p[1]>-.215?[[core,1]]:[[id.jaw,1]]
   // The lid is long gone, and the wiring shows. One wire still ends in a bulb.
   if(!covered&&look.hair==='None'){
     s.loft([[crown-.022,.155,.155],[crown+.004,.135,.135],[crown+.007,.1,.1]].map(q=>[...q,-.015]),black,{segs:28})
     s.tube(Array.from({length:29},(_,i)=>{const a=i/28*Math.PI*2;return [Math.sin(a)*.158,crown-.018,Math.cos(a)*.156-.015]}),[.0095,.0095],dull,{segs:7,steps:48})
     const paints=['#17181f','#17181f','#a3202c','#2546a8','#d08a2a','#17181f'].map(color=>({color,gloss:.45,hard:true})),copper={color:'#e8a25a',gloss:1,hard:true}
     on('dangle',()=>{
       for(let i=0;i<17;i++){
         const chance=k=>{const v=Math.sin((i+1)*(k+3)*12.9898)*43758.5453;return v-Math.floor(v)},a=i*2.4,out=.03+.095*Math.sqrt((i+.5)/17),x=Math.sin(a)*out,z=Math.cos(a)*out-.015,tall=.07+.13*chance(1),lean=.05+.1*chance(2),turn=a+(chance(3)-.5)*1.4,paint=paints[i%6]
         if(i%4===1){const b=a+1.1+chance(4);s.tube([[x,crown-.01,z],[x*1.5,crown+tall*.75,z*1.5],[(x+Math.sin(b)*.09)*.9,crown+tall*1.05,(z+Math.cos(b)*.09)*.9],[Math.sin(b)*.14,crown+tall*.6,Math.cos(b)*.13-.015],[Math.sin(b)*.105,crown-.01,Math.cos(b)*.1-.015]],[.0078,.0078],paint,{segs:6,steps:18});continue}
         const tip=[x+Math.sin(turn)*lean*1.5,crown+tall*(i%3?1:.72),z+Math.cos(turn)*lean*1.5]
         s.tube([[x,crown-.01,z],[x+Math.sin(a)*lean*.3,crown+tall*.55,z+Math.cos(a)*lean*.3],[x+Math.sin(turn)*lean,crown+tall*1.02,z+Math.cos(turn)*lean],tip],[.0078,.0068],paint,{segs:6,steps:12});s.orb(...tip,.0075,.0075,.0075,copper,{segs:6})
       }
       s.tube([[.02,crown-.01,0],[.035,crown+.09,.01],[-.005,crown+.16,0],[.015,crown+.215,.005]],[.0085,.0085],paints[0],{segs:7,steps:18})
       s.tube([[.013,crown+.205,.005],[.018,crown+.235,.005]],[.018,.018],dull,{blunt:false,segs:10});s.orb(.02,crown+.258,.005,.031,.034,.031,{color:'#ff3b5c',glow:.85})
     })
   }
 }else if(kind==='Alien'){
   puppet(false,shade(c.skin,-.4))
   if(!covered)on('dangle',()=>{for(const side of [-1,1]){
     s.tube([[side*.12,crown-.05,0],[side*.17,crown+.1,.02],[side*.24,crown+.19,.05]],[.026,.017,.014],hide)
     s.orb(side*.25,crown+.215,.055,.048,.048,.048,{color:shade(c.skin,.35),glow:.65})
   }})
   for(const [x,y,r] of [[-.29,.24,.03],[-.22,.31,.02],[.31,.21,.024]])s.orb(x,y,f(x,y)-.01,r,r,.012,{color:shade(c.skin,-.28)})
 }else if(kind==='Skeleton'){
   const socket={color:'#1a1020',gloss:.1},spark={color:shade(c.trim,.2),glow:1.2}
   // The skull opens between the two rows of teeth, and the corners lift or drop.
   const split=x=>-.2215+.9*Math.min(.17,Math.abs(x))**2
   flesh=([px,py,pz])=>{
     const a=Math.abs(px),fore=smooth(pz,-.04,.12),m=split(px)
     const k=.7*fore*smooth(a,.04,.165)*(1-smooth(a,.2,.27))*(1-smooth(Math.abs(py-m),.055,.12)),j=fore*smooth(m-py,-.004,mix(.012,.09,smooth(a,.15,.22)))
     return [[core,(1-k)*(1-j)],[id.jaw,(1-k)*j],[id[px<0?'cornerR':'cornerL'],k]]
   }
   s.joint((x,y,z,p)=>flesh(p))
   s.loft(rounded(skulls[kind],8),hide,{segs:52})
   patch(-.165,.165,x=>-.268+.9*x*x,x=>-.178+.9*x*x,socket,{cols:20,rows:12,lift:.007})
   for(let i=0;i<7;i++){const x=(i-3)*.043;for(const row of [0,1]){const k=.7*smooth(Math.abs(x),.04,.165);s.joint(()=>[[core,(1-k)*(1-row)],[id.jaw,(1-k)*row],[id[x<0?'cornerR':'cornerL'],k]]);s.orb(x,-.2-row*.043+.9*x*x,f(x,-.21)+.006,.0195,.022,.012,{color:'#fffdf2',gloss:.7},{segs:8})}}
   s.joint(core)
   for(const side of [-1,1]){
     const x=side*.137,R=side<0?'R':'L'
     // Sockets narrow and slant like eyelids would.
     s.joint((_,y,z,p)=>{const up=smooth(p[1],.02,.09),down=1-smooth(p[1],-.06,.02);return [[core,1-up-down],[id['lid'+R],up],[id['low'+R],down]]})
     patch(x-.095,x+.095,v=>.02-.098*(1-((v-x)/.0951)**2)**.5,v=>.02+.092*(1-((v-x)/.0951)**2)**.5,socket,{cols:20,rows:10})
     on('look'+R,()=>s.orb(x,-.004,f(x,0)+.004,.032,.034,.02,spark))
     patch(side<0?-.036:.004,side<0?-.004:.036,()=>-.125,x=>-.07-Math.abs(x)*.6,socket)
     s.orb(side*.262,-.1,f(.262,-.1)-.028,.07,.032,.04,hide,{turn:[0,side*.7,side*.2]})
   }
   rig={shut:true,slit:.15,slope:.12,eye:[.137,.0,f(.137,0)-.1],deep:.1,room:.1}
   s.tube([[.12,.31,f(.12,.31)],[.17,.25,f(.17,.25)+.003],[.15,.2,f(.15,.2)+.003],[.2,.15,f(.2,.15)+.003]],[.007,.004],socket,{segs:5})
 }else if(kind==='Yeti'){
   puppet(false,'#f4f8ff')
   // Two teeth poke up over the lip.
   on('jaw',()=>{for(const side of [-1,1]){const x=side*.12,y=face.line(x)-face.mouth.deep*.85;s.tube([[x,y-.012,f(x,y-.03)-.002],[x,y+.045,f(x,y-.03)+.006]],[.021,.004],{color:'#fbf8f0'})}})
   for(const side of [-1,1])s.tube([[side*.27,.21,0],[side*.42,.3,.01],[side*.46,.44,.05]],[.065,.047,.006],{color:'#f4e2b8',gloss:.5,pattern:patterns.ribs})
 }else if(kind==='Pumpkin'){
   const fire={color:'#ffcf3d',glow:1.1},{deep,w}=face.mouth,[hx,base,wide,high]=face.holes,thread={color:shade(c.skin,-.62)}
   puppet(false,'',{eyes:false,nose:false,lining:fire,tongue:false})
   eyeX=hx;eyeY=base+high*.45
   rig={eye:[hx,base+high*.4,f(hx,base-.03)-.04],slit:high,slope:.62,shear:.9,chin:.075,w:0,deep,room:.1}
   // Light behind the holes.
   s.joint((x,y,z,p)=>face.flesh(p))
   for(const [x0,x1,y0,y1] of [[hx-wide,hx+wide,base-.02,base+high+.01],[-hx-wide,-hx+wide,base-.02,base+high+.01],[-.05,.05,-.08,.0]])s.sheet(6,8,(v,u)=>{const x=mix(x0,x1,u),y=mix(y0,y1,v);return [x,y,.39*Math.sqrt(Math.max(.05,1-(x/.44)**2-((y+.02)/.325)**2))-.082]},fire)
   // Felt teeth, sewn to the lips.
   s.joint((x,y,z,p)=>face.flesh([p[0],p[1]>face.line(0)-deep*.45?face.line(p[0]):face.line(p[0])-deep*Math.max(0,1-(p[0]/w)**2)**.5-.001,p[2]]))
   const tooth=(x,y,to)=>s.loft([0,.12,.9,1].map((h,i)=>[mix(Math.min(y,to),Math.max(y,to),h),i%3?.034:.029,i%3?.016:.011,face.plate(x)-.012,5]),{...hide,color:mixHex(c.skin,'#ffd873',.4)},{segs:20,swell:(a,_,v)=>{v[0]+=x;return 0}})
   for(const x of [-.118,.105])tooth(x,face.line(x)+.02,face.line(x)-.042)
   tooth(-.012,face.line(0)-deep-.02,face.line(0)-deep+.042)
   // Running stitches down the seams between the segments.
   s.joint((x,y,z,p)=>face.flesh(p))
   for(const a of [-3,-1,1,3])for(let i=0;i<9;i++){
     const at=q=>{const y=mix(.25,-.24,(i+q)/9),x=Math.sin(a*Math.PI/10)*.4*Math.sqrt(Math.max(0,1-((y+.02)/.36)**2));return [x,y,f(x,y)+.002]},p=at(.2),q=at(.72)
     const clear=([x,y])=>Math.abs(x)<w+.02&&y<face.line(x)+.035&&y>face.line(x)-deep-.035||Math.abs(Math.abs(x)-hx)<wide+.03&&y>base-.035&&y<base+high+.04
     if(!clear(p)&&!clear(q)&&p[2]>.05)s.tube([p,q],[.0055,.0055],thread,{segs:5,steps:2})
   }
   s.joint(core)
   if(!covered){
     const felt={color:'#5f8a34',pattern:patterns.felt},vine={color:'#7fae45',pattern:patterns.felt}
     s.tube([[0,.22,0],[0,.27,0],[.012,.36,0],[.075,.44,.02]],[.095,.058,.05,.058],{...felt,color:'#55762c'})
     on('dangle',()=>{
       // A leaf, and a tendril that bobs.
       s.sheet(10,8,(v,u)=>{const k=u*2-1,r=.075*Math.sin(Math.PI*Math.min(1,v*1.04))**.7*(1+.16*Math.cos(v*22));return [-.03-.2*v+k*r*.25,.285+.06*Math.sin(v*2.6)-k*r*.75,.06+k*r*.6]},felt)
       s.tube([[-.03,.288,.066],[-.12,.348,.066],[-.21,.325,.066]],[.007,.004],vine,{segs:5})
       s.tube(Array.from({length:25},(_,i)=>{const t=i/24,a=t*Math.PI*5;return [.05+.13*t+.022*Math.sin(a),.29+.02*Math.sin(t*3)+.028*Math.cos(a),.09+.05*t]}),[.0085,.005],vine,{segs:6,steps:60})
     })
   }
 }else if(kind==='Pin'){
   puppet(false)
   for(const y of [-.35,-.295])s.loft([0,.012,.024,.034].map((h,i)=>{const r=f(0,y+h)+(i%3?.013:.004);return [y+h,r,r,0,2]}),{color:'#e6202f',gloss:.6},{open:true})
 }else if(own){
   // Something stuck to the skin, `way` from the middle of the head.
   const stud=(way,size,paint,{tall=.35,out=0,segs=12}={})=>{
     const l=Math.hypot(...way),[x,y,z]=way.map(v=>v/l);let best=-2,k=0
     face.clay.points.forEach(([a,b,d],i)=>{const q=(a*x+(b-.02)*y+d*z)/Math.hypot(a,b-.02,d);if(q>best){best=q;k=i}})
     const n=face.clay.normals[k],turn=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...n)))
     s.orb(...face.clay.points[k].map((v,i)=>v+n[i]*out),size,size,size*tall,paint,{turn:[turn.x,turn.y,turn.z],segs})
   }
   const ridge=(way,size,paint)=>{
     const l=Math.hypot(...way),[,y,z]=way.map(v=>v/l);let best=-2,k=0
     face.clay.points.forEach(([a,b,d],i)=>{const q=((b-.02)*y+d*z)/Math.hypot(a,b-.02,d);if(q>best){best=q;k=i}})
     const [,ny,nz]=face.clay.normals[k],n=Math.hypot(ny,nz);plate(s,[0,...face.clay.points[k].slice(1)],[0,ny/n,nz/n],[0,nz/n,-ny/n],0,size,paint)
   }
   // A fish has its own face, smaller than the bowl around it.
   const inner=(paint,size,at,wide)=>{
     const [y,k]=[s.base,s.scale];s.base=y+at[1]*k;s.scale=k*size;s.move(at[0]*k,s.base,at[2]*k,s.scale)
     const rig=headOf(s,{...look,kind:'Fish',hair:'None',beard:'None',hat:'None'},{...c,hide:paint},.3);s.base=y;s.scale=k;s.move(0,y,0,k);s.joint(core)
     return {...rig,size,at}
   }
   const made=own.head?.({s,look,c,f,face,rings,puppet,balls,patch,on,stud,ridge,inner,id,core,shade,mixHex,covered,crown,hatEdge,glasses:look.glasses})
   if(made){rig=made.rig??rig;flesh=made.flesh??flesh;eyeX=made.eyeX??eyeX;eyeY=made.eyeY??eyeY;mouthY=made.mouthY??mouthY}
 }
 // Hair grows from a hairline that dips at the sides and falls to the nape.
 // Below it the hair sinks out of sight, further where a sculpted face is slimmer.
 const sunk=y=>face?.holes?.17:face?mix(.14,.035,smooth(y,-.22,.04)):.03
 const line=(a,frontY,sideY,backY)=>{const k=Math.abs(a)/Math.PI;return k<.5?mix(frontY,sideY,smooth(k,.18,.4)):mix(sideY,backY,smooth(k,.5,.75))}
 const grow=(thick,frontY=.19,sideY=.02,backY=-.2,soft=.05)=>(a,y)=>{
   let t=typeof thick==='function'?thick(a,y):thick
   if(covered&&y>.1)t=Math.min(t,.02)
   const edge=y-line(a,frontY,sideY,backY)
   return edge<-.12?-sunk(y)-.02:mix(-sunk(y),t,smooth(edge,-.012,soft))
 }
 const hair=c.hair,style=own?.bald?'None':look.hair
 if(style==='Afro'){
   if(covered)for(const side of [-1,1])s.orb(side*.37,-.03,-.07,.17,.21,.24,c.fuzz,{segs:20})
   else shell(grow((a,y)=>.2+.05*smooth(y,-.2,.15)+.009*Math.sin(a*23+y*31)*Math.sin(y*47-a*13),.2,-.02,-.23,.07),c.fuzz,{segs:64})
 }
 if(style==='Mohawk'){
   shell(grow(face?.022:.006,.2,.04,-.2),{...c.fuzz,pattern:patterns.plush,color:shade(mixHex(c.dye,c.skin,.45),-.15)})
 }
 // Stubble on shaved sides, and the scalp between rows.
 if(['Fade','Textured fringe','Curly top','Undercut','Top knot','Cornrows','Locs','Box braids'].includes(style))shell(grow(face?.02:.006,style==='Cornrows'?.2:.17,.02,-.2),{...c.fuzz,pattern:patterns.plush,color:shade(mixHex(c.dye,c.skin,style==='Cornrows'?.55:style==='Locs'||style==='Box braids'?0:.3),-.12)})
 if(style==='Bun'){
   on('dangle',()=>{
     const y=covered?-.12:.4,z=covered?-.42:-.15
     s.tube(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI*2;return [Math.cos(a)*.105,y-.095+(covered?.05:0),z+Math.sin(a)*.105]}),[.026,.026],c.edge)
   })
 }
 if(style==='Ponytail'){
   on('dangle',()=>{const y=covered?-.05:.17;s.tube([[0,y+.012,-.36],[0,y+.034,-.41]],[.066,.066],c.edge,{blunt:false})})
 }
 if(style==='Short afro')shell(grow((a,y)=>covered&&y>.05?.02:.075+.02*smooth(y,-.1,.2)+.005*Math.sin(a*29+y*37)*Math.sin(y*53-a*17),.2,.0,-.2,.05),c.fuzz,{segs:64})

 hairdo(s,style,locks,{hair,dye:c.dye,shade,covered,on,sparse:s.detail<.6,hood})

 // Beards follow the jaw.
 if(flesh)s.joint((x,y,z,p)=>flesh(p))
 const beard=own?.bald?'None':look.beard,low=mouthY,wool=face?{...hair,pattern:look.beard==='Full beard'?patterns.fur:patterns.plush}:hair,tuft=face?{...wool,pattern:patterns.plush}:hair
 beardOn?.(hair)
 if(kind!=='Robot'&&(beard==='Full beard'||beard==='Goatee'||beard==='Stubble'&&!face)){
   const shadow=beard==='Stubble',full=shadow||beard==='Full beard'
   const pelt=face?(swell,paint)=>s.clay(finer(face.clay,p=>!(Math.abs(p[0])<face.mouth.w&&p[1]<face.line(p[0])+.012&&p[1]>face.line(p[0])-face.mouth.deep*Math.max(0,1-(p[0]/face.mouth.w)**2)**.5-.02)&&swell(Math.atan2(p[0],p[2]),p[1])>-.011,k=>face.clay.weights[k][2]>.05),paint,{swell}):shell
   pelt((a,y)=>{
     const k=Math.abs(a),reach=full?1.75:face?.2+.14*smooth(-y,.27,.36):.42,top=full?mix(low-(face?.05+face.mouth.deep:.045),.04,smooth(k,.3,1.25)):low-(face?.045+face.mouth.deep:.055)
     if(k>reach+.3||y>top+.06)return -.05
     if(shadow)return mix(.004,-.02,Math.max(smooth(y,top-.035,top+.02),smooth(k,reach-.15,reach+.15)))
     const t=(adult(look)?.6:1)*((full?.075:.05)+.014*Math.sin(a*19)*Math.sin(y*30)+(full?(face?.1*smooth(-y,.2,.4)*(1-smooth(k,.35,1.3)):.05*smooth(-y,.2,.36)):0))
     return mix(t,face?-.012:-.04,Math.max(smooth(y,top-.035,top+.02),smooth(k,reach-.15,reach+.15)))
   },shadow?{color:mixHex(c.skin,shade(c.dye,-.2),.32),gloss:.08,pattern:patterns.felt}:wool,{segs:72})
   if(full&&!shadow&&!face&&!adult(look))s.tube([[-.1,-.33,f(0,-.3)-.05],[0,-.44,f(0,-.3)-.06],[.1,-.33,f(0,-.3)-.05]],[.09,.12,.09],hair,{flat:.75})
 }
 if(!['None','Goatee','Stubble'].includes(beard)){
   const curl=beard==='Handlebar'
   for(const side of [-1,1]){
     const y=kind==='Robot'?-.085:low+.045
     s.tube([[side*.008,y+.018,f(0,y)+.02],[side*.075,y+.006,f(.075,y)+.02],[side*.145,y-.03,f(.145,y)+.012],...(curl?[[side*.205,y-.012,f(.2,y)+.014],[side*.205,y+.042,f(.2,y)+.02]]:[])],(curl?[.028,.036,.026,.015,.005]:[.03,.042,.012]).map(r=>r*(adult(look)?.66:1)),tuft)
   }
 }

 s.joint(core)

 // Glasses sit a little in front of the eyes.
 const wear=own?.clear?'None':look.glasses,frame={color:c.trim,gloss:.9,hard:true},gx=Math.max(eyeX+.004,.12),gy=eyeY+.002
 const bulge=face?.holes?.4:face?face.eye[2]+face.eye[3]+.012:rig.bulge??0
 const arms=()=>{for(const side of [-1,1])s.tube([[side*(gx+.095),gy+.02,Math.max(f(gx+.095,gy)+.045,bulge-.03)],[side*(rings[12][1]+.03),gy+.02,.14],[side*(rings[12][1]+.022),gy,-.05]],[.013,.011],frame,{segs:6})}
 if(wear==='Round'||wear==='Shades'||wear==='Stars'){
   for(const side of [-1,1]){
     const z=Math.max(f(gx,gy)+.05,bulge),yaw=side*(bulge?.12:.3)
     const at=(u,v)=>[side*gx+u*Math.cos(yaw),gy+v,z-u*Math.sin(yaw)]
     const outline=Array.from({length:wear==='Stars'?11:25},(_,i,)=>{
       const a=i/(wear==='Stars'?10:24)*Math.PI*2
       if(wear==='Stars'){const r=i%2?.075:.15;return at(Math.sin(a)*r,Math.cos(a)*r+.008)}
       if(wear==='Shades')return at(.112*Math.sign(Math.sin(a))*Math.abs(Math.sin(a))**.6,.078*Math.sign(Math.cos(a))*Math.abs(Math.cos(a))**.6-(Math.cos(a)<0?.012:0))
       return at(Math.sin(a)*.112,Math.cos(a)*.112)
     })
     if(wear!=='Round'){
       const mid=at(0,0),lens=wear==='Stars'?{color:shade(c.trim,.15),gloss:.7,glow:.3}:{color:'#130f1c',gloss:.55,hard:true}
       s.sheet(2,outline.length-1,(v,u,i,j)=>outline[j].map((o,k)=>mix(mid[k]+(k===2?.012:0),o,v)),lens)
     }
     outline.forEach((o,i)=>{if(i)s.tube([outline[i-1],o],[wear==='Round'?.0135:.0145,wear==='Round'?.0135:.0145],frame,{segs:6,steps:1})})
   }
   s.tube([[-.04,gy+.018,Math.max(f(0,gy)+.052,bulge)],[0,gy+.032,Math.max(f(0,gy)+.06,bulge+.008)],[.04,gy+.018,Math.max(f(0,gy)+.052,bulge)]],[.013,.013],frame,{segs:6});arms()
 }
 if(wear==='Visor'&&own?.wrap){
   // Straight across the front of eyes that stand out from the head.
   const w=eyeX+.16,z=bulge+.035,pane=(tall,out,paint)=>s.sheet(6,28,(v,u)=>{const x=(u-.5)*2*w,q=Math.abs(x/w);return [x,eyeY+(v-.5)*tall,z+out-.05*q*q-.2*q**7]},paint);pane(-.17,0,{color:'#120e1c',gloss:1.5});pane(-.085,.006,c.glow);arms()
 }else if(wear==='Visor'){
   const ringed=rounded(skulls[kind],8)
   s.loft(ringed.filter(r=>r[0]>eyeY-.075&&r[0]<eyeY+.085).map(([y,w,d,z,p])=>[y,w+.035,Math.max(d+.05,bulge+.02-z),z,p]),{color:'#120e1c',gloss:1.5},{open:true})
   s.loft(ringed.filter(r=>r[0]>eyeY-.035&&r[0]<eyeY+.045).map(([y,w,d,z,p])=>[y,w+.04,Math.max(d+.056,bulge+.026-z),z,p]),c.glow,{open:true})
 }
 if(wear==='Eyepatch'){
   const x=eyeX,flat=!bulge
   s.orb(x,eyeY,flat?f(x,eyeY)+.022:bulge-.075,.112,.118,flat?.04:.092,{color:'#17131f',gloss:.5},{turn:[0,flat?.26:0,0],segs:20});s.orb(x,eyeY+.005,flat?f(x,eyeY)+.056:bulge+.012,.034,.034,.012,{color:c.trim,glow:.5},{turn:[0,flat?.26:0,0]})
   // Eyes on top of the head have nothing to tie the strap around.
   const strap=rounded(skulls[kind],8).map(([y,w,d,z,p])=>[y,w+.01,d+.01,z,p]).filter(r=>r[0]>eyeY+.085&&r[0]<eyeY+.13);if(strap.length>1)s.loft(strap,{color:'#17131f'},{open:true})
 }

 // Hats take the shape of whatever head they are on. Some heads only have room for a small one.
 if(perch)s.move(0,s.base+perch[1]*s.scale,perch[2]*s.scale,s.scale*perch[0])
 const hat=look.hat,sink=face?.holes?.17:.05,brim=hats=>hats.filter(r=>r[0]>hatEdge-.09),dome=(extra,edge=hatEdge)=>(a,y)=>y<edge-.03?-sink:mix(-sink*.6,extra(a,y),smooth(y,edge-.03,edge+.015))
 const wide=ring=>rounded(skulls[kind],8).reduce((best,r)=>Math.abs(r[0]-ring)<Math.abs(best[0]-ring)?r:best)
 const band=(y,tall,out,paint)=>{const list=[];for(let i=0;i<=4;i++){const r=wide(y+tall*i/4);list.push([y+tall*i/4,r[1]+out,r[2]+out,r[3],r[4]])}s.loft(list,paint,{open:true,segs:40})}
 if(hat==='Cap'||hat==='Propeller'){
   s.loft(brim(rings),{...c.plain,tone:c.trim,gloss:.12},{segs:48,swell:dome((a,y)=>.05+.02*smooth(y,.2,.35))})
   if(hat==='Propeller')for(let i=0;i<4;i++){const a=i*Math.PI/2+Math.PI/4;shell((b,y)=>{const off=Math.abs(Math.atan2(Math.sin(b-a),Math.cos(b-a)));return off<.42&&y>hatEdge?.058+.02*smooth(y,.2,.35):-sink},c.edge,{segs:80,from:hatEdge-.09})}
   band(hatEdge-.02,.045,.052,c.edge)
   const r=wide(hatEdge)
   s.sheet(6,18,(v,u)=>{const a=(u-.5)*2.2,out=v*.27*Math.max(0,Math.cos(a*(face?1.4:1.25)))**.6;return [Math.sin(a)*(r[1]+.05+out*.35),hatEdge+.005-(face?out*(.1+.45*Math.sin(a)**2):(.07*Math.sin(a)**2+.05)*v),r[3]+Math.cos(a)*(r[2]+.045)+out]},c.edge)
   s.sheet(6,18,(v,u)=>{const a=(u-.5)*2.2,out=v*.265*Math.max(0,Math.cos(a*(face?1.4:1.25)))**.6;return [Math.sin(a)*(r[1]+.05+out*.35),hatEdge-.012-(face?out*(.1+.45*Math.sin(a)**2):(.07*Math.sin(a)**2+.05)*v),r[3]+Math.cos(a)*(r[2]+.045)+out]},{color:shade(c.trim,-.35)})
   if(hat==='Cap'){s.orb(0,crown+.066,0,.035,.02,.035,c.edge);s.orb(0,hatEdge+.13,front(rings,0,Math.min(crown-.08,hatEdge+.1))+.052,.068,.062,.02,{color:white},{turn:[-.45,0,0]});s.orb(0,hatEdge+.13,front(rings,0,Math.min(crown-.08,hatEdge+.1))+.066,.04,.036,.014,c.edge,{turn:[-.45,0,0]})}
   else{
     s.tube([[0,crown+.04,0],[0,crown+.16,0]],[.018,.014],{color:'#c9cfdd',gloss:1})
     on('rotor',()=>{for(const side of [-1,1])s.orb(side*.14,crown+.165,0,.14,.012,.045,side<0?{color:'#ff3f5f',gloss:.6}:{color:'#36c9ff',gloss:.6},{turn:[side*.35,0,0]});s.orb(0,crown+.172,0,.032,.028,.032,{color:'#ffd23b',gloss:.8})})
   }
 }
 if(hat==='Beanie'){
   shell(dome((a,y)=>.055+.05*smooth(y,.24,.38)),{...c.plain,pattern:patterns.ribs},{segs:52,from:hatEdge-.09})
   band(hatEdge-.045,.1,.066,{...c.edge,pattern:patterns.ribs})
   for(let i=0;i<14;i++){const y=1-2*(i+.5)/14,a=i*2.4,r=(1-y*y)**.5;s.orb(Math.sin(a)*r*.055,crown+.16+y*.05,Math.cos(a)*r*.055,.05,.05,.05,{...c.edge,pattern:patterns.fur},{segs:8})}
 }
 if(hat==='Headband'){const at=own?.brow??hatEdge;const out=style==='Afro'?.09:style==='None'?.022:['Long','Bob','Waves','Wolf cut','Locs','Box braids'].includes(style)?.108:['Crop','Side part','Pompadour','Mullet','Curtains','Pixie'].includes(style)?.082:.06;band(at-.015,.075,out,c.edge);band(at+.008,.02,out+.006,{color:white});for(const k of [-1,1])s.tube([[0,at+.02,-.38],[k*.08,at-.09,-.45],[k*.1,at-.23,-.44]],[.035,.045,.035],c.edge,{flat:.35})}
 if(hat==='Cowboy'){
   const r=[...wide(hatEdge)],square=false,felt={color:c.main,gloss:.1},y0=hatEdge-.005
   s.sheet(8,48,(v,u)=>{const a=u*Math.PI*2,x=Math.sin(a),z=Math.cos(a),out=(square?-.02:.01)+v*.27;return [x*(r[1]+out*1.05),y0+.17*v**1.6*Math.abs(x)**2.4-.05*v*v*Math.abs(z)**2,r[3]+z*(r[2]+out*.95)]},felt,{wrap:true})
   s.tube(Array.from({length:33},(_,i)=>{const a=i/32*Math.PI*2,x=Math.sin(a),z=Math.cos(a);return [x*(r[1]+.294),y0+.17*Math.abs(x)**2.4-.05*z*z,r[3]+z*(r[2]+.266)]}),[.013,.013],c.edge,{segs:6,steps:64})
   s.loft(rounded([[y0,r[1]+.03,r[2]+.03,r[3],r[4]],[y0+.13,r[1]*(square?1.06:.92),r[2]*(square?1.06:.95),0,square?5:2.2],[y0+.27,r[1]*.8,r[2]*.86,0,square?4:2.4],[y0+.35,r[1]*.55,r[2]*.7],[y0+.33,.04,.12]],5),felt,{segs:40,swell:(a,y)=>-.05*smooth(y,y0+.16,y0+.34)*Math.exp(-(((Math.abs(a)-.55)/.35)**2))})
   s.loft([0,.03,.06].map(k=>[y0+k,r[1]*(1-k*(square?0:.55))+.038,r[2]*(1-k*(square?0:.4))+.038,r[3],r[4]]),c.edge,{open:true,segs:40});s.orb(0,y0+.035,r[3]+r[2]+.045,.036,.036,.014,{color:'#ffd66b',gloss:1.4})
 }
 if(hat==='Crown'){
   const lift=style==='None'?0:.07,square=false,y=crown-(square?.01:.115)+lift*.5,r=square?.25:Math.max(.2,wide(own?crown-.1:Math.min(crown-.1,.28))[1]+.02),gold={color:'#ffc53d',gloss:1.5}
   s.sheet(3,60,(v,u)=>{const a=u*Math.PI*2,point=Math.abs(((u*6)%1)-.5)*2;return [Math.sin(a)*r*(1+v*.14),y+v*(.12+.13*point),Math.cos(a)*r*(1+v*.14)]},gold,{wrap:true})
   s.tube(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2;return [Math.sin(a)*r,y,Math.cos(a)*r]}),[.026,.026],gold,{segs:8,steps:48})
   for(let i=0;i<6;i++){const a=i/6*Math.PI*2;s.orb(Math.sin(a)*r*1.16,y+.262,Math.cos(a)*r*1.16,.03,.03,.03,gold,{segs:8});s.orb(Math.sin(a+.52)*r*1.05,y+.055,Math.cos(a+.52)*r*1.05,.03,.034,.03,i%2?{color:'#ff3568',gloss:1.5,glow:.4}:{color:'#36d6ff',gloss:1.5,glow:.4},{segs:8})}
 }
 crowning(hat,{s,on,id,crown,hatEdge,wide,band,dome,shell,brim,rings,front,sink,patterns})
 if(hat==='Headphones'){
   const r=wide(0),thick=['Long','Bob','Waves','Wolf cut','Locs','Box braids','Curtains'].includes(style),big=style==='Afro'?.19:style==='None'?.03:style==='Pompadour'?.2:.095,x=r[1]+(thick?.1:.05)
   s.tube([[-x-.01,0,0],[-x*.96,.24,0],[-x*.55,crown+big*.75,0],[0,crown+big+.02,0],[x*.55,crown+big*.75,0],[x*.96,.24,0],[x+.01,0,0]],[.03,.034,.034,.03],{color:c.main,gloss:.8},{steps:30})
   for(const side of [-1,1]){s.orb(side*(x-.015),-.02,0,.075,.13,.125,{color:'#221d2e'},{segs:18});s.orb(side*(x+.035),-.02,0,.05,.108,.104,{color:c.main,gloss:.9},{segs:18});s.tube(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [side*(x+.072),-.02+Math.cos(a)*.062,Math.sin(a)*.062]}),[.0125,.0125],c.glow,{segs:6})}
 }
 return rig
}
function mixHex(a,b,t){return '#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()}

const longSleeves=['Varsity','Hoodie','Tuxedo','Tracksuit','Space suit','Shirt','Sweater']
// Thickness of the bare forearm for each kind of bowler.
// Half the width of the neck, how deep it is for its width, and how much of it
// shows between the collar and the head.
const necks={Man:[.107,1,.062],Woman:[.09,1,.066],Human:[.14,.84,.036],Cat:[.14,.84,.032],Yeti:[.18,.8,.026],Alien:[.09,.95,.062],Skeleton:[.074,1,.085],Pumpkin:[.12,.9,.034],Pin:[.15,1,0],Robot:[.1,1,.1],...Object.fromEntries(Object.entries(odd).map(([kind,o])=>[kind,o.neck]))}
const thin={Skeleton:.58,Alien:.74,Robot:.9,Yeti:1.3,...Object.fromEntries(Object.entries(odd).map(([kind,o])=>[kind,o.thin??1]))}
const hosed=kind=>kind==='Robot'||kind==='Gumball machine'
function hand(s,c,look,x,y,z,side,k,gloved,[palm,fingers,tip,thumb]){
 const paint=look.top==='Space suit'&&!hosed(look.kind)?{color:white,gloss:.4}:gloved?{color:c.trim,gloss:.3}:c.hide,tips=gloved&&look.top!=='Space suit'?c.hide:paint
 const n=look.kind==='Skeleton'?.72:1,own=odd[look.kind]
 if(own?.hand&&look.top!=='Space suit'){own.hand({s,c,shade,x,y,z,side,k,gloved,palm,fingers,tip,thumb});return}
 s.joint(palm);s.orb(x,y,z,.05*k*n,.075*k,.078*k*n,paint,{segs:14})
 for(let i=0;i<4;i++){
   const fz=z+(.054-i*.036)*k,len=[.88,1,.96,.8][i]*k
   s.joint(fingers);s.tube([[x+side*.012*k,y-.035*k,fz],[x+side*.018*k,y-.085*len,fz]],[.0225*k*n,.0215*k*n],paint,{segs:8})
   s.joint(tip);s.tube([[x+side*.018*k,y-.088*len,fz],[x+side*.012*k,y-.138*len,fz+.002]],[.02*k*n,.0165*k*n],tips,{segs:8})
   if(own?.nails&&look.top!=='Space suit')own.nails(s,[x+side*.012*k,y-.146*len,fz+.002],[x-side*.006*k,y-.182*len,fz+.004],k)
 }
 s.joint(thumb);s.tube([[x-side*.02*k,y+.01,z+.055*k],[x-side*.045*k,y-.035*k,z+.104*k],[x-side*.042*k,y-.075*k,z+.112*k]],[.027*k*n,.023*k*n,.019*k*n],paint,{segs:8})
 if(own?.nails&&look.top!=='Space suit')own.nails(s,[x-side*.042*k,y-.084*k,z+.113*k],[x-side*.034*k,y-.112*k,z+.108*k],k)
 s.joint(palm)
 if(gloved){s.tube(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI*2;return [x+Math.cos(a)*.058*k,y+.066*k,z+Math.sin(a)*.062*k]}),[.016,.016],{color:white},{segs:6})}
}

const material=vinyl(),coat=standUp(vinyl())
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
 look=dressed(look)
 const s=sculptor(24,detail),c=colors(look),B=bodyOf(look),grown=adult(look),her=look.kind==='Woman',own=odd[look.kind],short=own?.short??1
 const W=B.wide,A=B.arm*(thin[look.kind]??1),tall=B.tall
 const metal=hosed(look.kind)&&look.top==='Space suit'
 const lift=own?.bare||own?.draped?0:liftOf(look.footwear),hip=B.leg+lift,neck=hip+.6*tall,shoulderY=neck-.165*tall,shoulderX=.268*W*B.shoulder+.012,upper=.3*tall*short,lower=.27*tall*short
 const elbow=shoulderY-upper,wrist=elbow-lower,legX=.125*W,knee=B.leg*.53+lift,ankle=.1+lift
 // How big the hands are.
 const palm=Math.max(.95,Math.min(1.3,B.arm*(look.kind==='Yeti'?1.18:1.06)))*(own?.fist??1)
 const crown=rounded(skulls[look.kind],5).at(-1)[0]
 const [slim,deep,shown]=necks[look.kind],round=faceOf(look),pinned=look.kind==='Pin'
 const nw=slim*(pinned?1:grown?{Strong:1.24,Stout:1.1,Tall:.96,Small:.92}[look.build]??1:.45+.55*W),nd=nw*deep,nz=grown?-.034:pinned?0:-.02
 // The head rests on the neck, whatever shape its underside is.
 const chin=own?.chin??round?.low??(look.kind==='Robot'?-.42:-.35),headY=pinned?neck+.4*B.head:neck+shown*(grown?1:Math.min(1,tall))-chin*B.head,seat=headY+chin*B.head
 // Joints in the rest pose, arms straight down.
 const at={hips:[0,hip,0],spine:[0,hip+.08*tall,0],chest:[0,hip+.26*tall,0],neck:[0,neck-.03,0],head:[0,neck+(grown?.12:.05),0],eyes:[0,headY+(faceOf(look)?.eye?.[1]??.03)*B.head,0],mouth:[0,headY+(faceOf(look)?.mouth.y??-.18)*B.head,.26*B.head],rotor:[0,headY+(crown+.165)*B.head,0],dangle:[0,headY+.05,-.05],tail:[0,hip-.02,-.16*W]}
 if(own?.mouth)at.mouth=[0,headY+own.mouth[0]*B.head,own.mouth[1]*B.head]
 for(const [side,x] of [['R',-1],['L',1]]){
   at['arm'+side]=[x*shoulderX,shoulderY,0];at['elbow'+side]=[x*shoulderX,elbow,0]
   at['clav'+side]=[x*.05*W,shoulderY-.01,0];at['wrist'+side]=[x*shoulderX,wrist,0]
   const hx=x*shoulderX,hy=wrist-.045
   at['fingers'+side]=[hx+x*.012*palm,hy-.035*palm,0];at['tips'+side]=[hx+x*.018*palm,hy-.085*palm,0];at['thumb'+side]=[hx-x*.02*palm,hy+.01,.055*palm]
   at['leg'+side]=[x*legX,hip-.05,0];at['knee'+side]=[x*legX,knee,0];at['ankle'+side]=[x*legX,ankle,0];at['toe'+side]=[x*legX,.03,.11]
 }
 const top=look.top,b=B.belly,mid=hip+.33*tall,tin=hosed(look.kind)
 // Torso under the clothes, then the clothes a little outside it.
 // Width of each ring from the hips up. Builds differ in outline, not only in size.
 const outline={Classic:[.96,.95,.9,1.02,1.08,1.08,1.05],Tall:[.95,.94,.88,1,1.08,1.06,1],Strong:[.93,.92,.9,1.12,1.16,1.12,1.5],Stout:[1.02,1.04,1.06,1.02,1.02,1.04,1.15],Small:[.97,.95,.9,.98,1.04,1.06,1.02]}
 const curves={Classic:[1.14,1.12,.83,.93,.99,1.02,1],Tall:[1.08,1.07,.82,.9,.97,1.02,.96],Strong:[1.1,1.08,.88,1,1.07,1.07,1.2],Stout:[1.16,1.16,1.02,1,.99,1.02,1.08],Small:[1.12,1.1,.84,.93,.98,1.02,1]}
 const shape=her?curves[look.build]:grown?outline[look.build]:0,bust=her?.022:0,pecs=grown&&!her?{Strong:.024,Classic:.01,Tall:.006}[look.build]??0:0
 const trunk=grow=>rounded([[hip-.1,.19*W+grow,.15*W+grow,0,2.3],[hip,.222*W+grow,.17*W+grow+b*.4,b*.3,2.3],[hip+.15*tall,.217*W+grow+b*.5,.172*W+grow+b*.75,b*.7,2.3],[hip+.33*tall,.238*W*mix(1,B.shoulder,.6)+grow+b*.12,.178*W+grow+b*.3,b*.2,2.4],[neck-.16*tall,.262*W*B.shoulder+grow,.162*W+grow,0,2.4],[neck-.08*tall,.248*W*B.shoulder+grow,.14*W+grow,0,2.2],[neck-.02*tall,.125*W,.1*W],[neck+.015,nw-.002+grow*.3,nd-.002+grow*.3,nz],[neck+.02,nw-.02,nd-.02,nz]].map(([y,w,d,z,p],i)=>shape&&i<7?[y,w*shape[i],d*(i===3||i===4?1+bust*4:her&&i<2?1.05:1),(z??0)+(i===3?bust*.8+pecs*.7:i===4?bust*.7+pecs:i===5&&grown?-.012:i===1&&grown?-.012:0),p]:[y,w,d,z,p]).map(([y,w,d,z,p],i)=>i===6?[y,Math.max(w,nw+.03)+grow,Math.max(d,nd+.022)+grow,nz*.7,p]:[y,w,d,z,p]),5)
 // The back curves over three joints, and each shoulder carries its side of the chest.
 const trail=y=>.5*smooth(hip-.05-y,0,.06)
 const bend=(x,y,z=0)=>{
   // In front and behind, the end of a long shirt follows the legs.
   if(y<hip-.05)return stride(x<0?'R':'L',trail(y)*smooth(Math.abs(z),.02*W,.14*W))(x,y)
   const low=smooth(y,hip-.03*tall,hip+.13*tall),high=smooth(y,hip+.17*tall,hip+.31*tall)
   const lift=.85*smooth(Math.abs(x),Math.max(.09*W,nw),Math.max(.25*W,nw+.1))*smooth(y,shoulderY-.17*tall,shoulderY-.01)
   return [[id.hips,1-low],[id.spine,low*(1-high)],[id.chest,low*high*(1-lift)],[x<0?id.clavR:id.clavL,low*high*lift]]
 }
 const throat=(x,y)=>{const t=smooth(y,neck-.05,neck+.01),u=smooth(y,neck,Math.max(neck+.03,seat));return [[id.chest,1-t],[id.neck,t*(1-u)],[id.head,t*u]]}
 // A point around the neck, `out` from the skin.
 const around=(a,out)=>[Math.sin(a)*(nw+out),nz+Math.cos(a)*(nd+out)]
 // The same for a collar, which also stays outside the shirt it lies on.
 const over=(a,y,out)=>{
   let i=1;while(i<shirt.length-1&&shirt[i][0]<y)i++
   const [p,q]=[shirt[i-1],shirt[i]],t=clamp((y-p[0])/(q[0]-p[0]),0,1),[w,d,z]=[1,2,3].map(k=>mix(p[k]??0,q[k]??0,t)),[x0,z0]=around(a,out),x1=Math.sin(a)*(w+.007),z1=z+Math.cos(a)*(d+.007)
   return y<neck+.015&&Math.hypot(x1,z1-nz)>Math.hypot(x0,z0-nz)?[x1,y,z1]:[x0,y,z0]
 }
 const trimmed=(steps,paint)=>s.sheet(steps.length-1,40,(_,u,i)=>over((u-.5)*Math.PI*2,...steps[i]),paint,{wrap:true})
 // The neck grows out of the shoulders and opens up to meet the head all the way round.
 const nape=()=>{
   if(pinned||own?.bare)return
   s.joint(throat)
   if(own?.nape)own.nape({s,c,shade,around,neck,seat,nw,nz})
   else if(hosed(look.kind)){
     s.tube([[0,neck-.07*tall,nz],[0,seat+.05,nz]],[nw*.86,nw*.86],hose);for(let i=0;i<3;i++){const y=mix(neck-.02,seat-.004,i/2);s.tube(Array.from({length:17},(_,k)=>{const a=k/16*Math.PI*2,[x,z]=around(a,0);return [x,y,z]}),[.0135,.0135],c.hide,{segs:6,steps:24,blunt:false})}
   }else if(look.kind==='Skeleton'){
     // A stack of bones, each with a spur at the back.
     s.tube([[0,neck-.08,nz],[0,seat+.06,nz]],[nw*.6,nw*.6],{...bare,color:shade(c.skin,-.4)})
     for(let y=neck-.03;y<seat+.02;y+=.034){s.orb(0,y,nz,nw,.0165,nw*.92,bare,{segs:18});s.orb(0,y-.004,nz-nw*.95,.018,.012,.03,bare,{segs:8})}
   }else{
     const k=B.head*(grown?.88:1),foot=neck-.06
     s.sheet(12,36,(v,u)=>{
       const a=(u-.5)*Math.PI*2,q=Math.min(1,v/.8),flare=1-.06*(1-smooth(q,0,.35))+(.17-.09*Math.cos(a))*smooth(q,.4,1)**1.6,x=Math.sin(a)*nw*flare,z=nz*(1-.45*q)+Math.cos(a)*nd*flare
       const top=headY+round.under(x/k,z/B.head)*B.head
       return [x,q<1?mix(foot,top,q):top+(v-.8)/.2*.05,z]
     },bare,{wrap:true})
   }
 }
 const thick=top==='Space suit'?.052:top==='Hoodie'||top==='Varsity'?.034:grown&&top!=='Sweater'?.016:.022
 // Under a skirt even a big leg starts slim, or it would hold the cloth up.
 const bulk=(thin[look.kind]??1)*Math.min(1.12,B.arm),thighs=look.bottom==='Skirt'?Math.min(1.12,bulk):bulk
 // On a robot, space pants are its own metal legs.
 const style=look.footwear&&look.footwear!=='Bowling shoes'?look.footwear:null,airy=['High heels','Sandals','Loafers','Slip-ons'].includes(style),boot=!!style&&/boots|skates|High-tops/.test(style),sockless=airy||boot
 const cut=look.bottom,skirt=cut==='Skirt'&&!own?.draped,bareLegs=cut==='Shorts'||skirt||tin&&cut==='Space pants',straight=!bareLegs&&cut!=='Jeans'&&cut!=='Flares'
 // The pants, from the waist down. A leg is given as points from the top down and how
 // wide it is along the way.
 const along=(path,radii)=>radii.map((r,i)=>{
   const y=mix(path[0][1],path.at(-1)[1],i/(radii.length-1)),k=Math.max(1,path.findIndex(p=>p[1]<=y+1e-6)),[a,b]=[path[k-1],path[k]],t=(y-a[1])/(b[1]-a[1])
   return [y,mix(a[0],b[0],t),r,mix(a[2],b[2],t)]
 }).reverse()
 const high=hip-.05,girth=(...list)=>list.map(r=>r*W)
 const leg=cut==='Shorts'?along([[legX,high,0],[legX,knee+.055,0]],[Math.max(.125*W,.112*W*bulk),Math.max(.122*W,.095*bulk)])
   :cut==='Flares'?along([[legX,high,0],[legX,knee,.006],[legX*1.05,knee*.55,0],[legX*1.1,.055+lift*.3,.012]],[.12*W,.086*W,.115,.175])
   :cut==='Jeans'?along([[legX,high,0],[legX,knee,.008],[legX,ankle,-.004]],grown?girth(.122,.116,.1,.082,.09,.082,.077):[.121*W,.092*W,.082*Math.max(.94,W*.95)])
   :along([[legX,high,0],[legX,knee,.006],[legX,ankle-.005,-.004]],grown?girth(.124,.12,.104,.088,.093,.086,.082):[.122*W,.1*W,.09*Math.max(1,W*.95)])
 // Pants are tucked into boots.
 const calves=leg.map(([y,,r])=>[y,r,r]);if(boot&&!bareLegs&&cut!=='Flares')leg.forEach((ring,i)=>{ring[2]*=mix(.68,1,smooth(ring[0],ankle,knee+.04))})
 const crotch=high-.08*W,bibbed=cut==='Overalls'&&!metal
 const pants=trousers({rings:trunk(metal?-.012:bibbed?thick+.014:.012),leg,top:hip+(bibbed?.15*tall:.07),seat:hip+.02,crotch,knee:knee+.05,gap:cut==='Shorts'?.004:.013})
 // Cloth over the hip joint goes with the leg below the fold of the groin and with
 // the body above it. In the middle both legs have the same share of it.
 const stride=(side,part=1)=>(x,y)=>{
   const out=Math.abs(x)-legX,fold=smooth(out*(out<0?.2:.55)-(y-high)*.83,-.03*W,.17*W),low=smooth(y,hip-.03*tall,hip+.13*tall),k=smooth(y,knee-.08,knee+.08)
   const own=Math.max(smooth(Math.abs(x),0,.1*W),smooth(crotch-y,0,.06)),t=part*fold*(1-smooth(y,hip-.04,hip+.02))*mix(.7,1,own)*(1-low),other=low?0:t*(.5-.5*own)
   return [[id['leg'+side],(t-other)*k],[id['knee'+side],(t-other)*(1-k)],[id.hips,(1-low)-t],low?[id.spine,low]:[id[side==='R'?'legL':'legR'],other]]
 }
 const hem=cut==='Overalls'?hip+.01:cut==='Skirt'?hip-.015:top==='Bowling shirt'||top==='Tuxedo'?hip-.12:hip-.045
 // Below the waist a shirt hangs over the pants, however wide they are. Overalls and
 // skirts go over the shirt.
 const shirt=trunk(thick).map(([y,w,d,z,p])=>{
   if(bibbed||skirt||y>hip+.05)return [y,w,d,z,p]
   const [side,front,back]=pants.room(y,p,high,.3-.2*trail(y)),out=.009+.02*trail(y),ahead=Math.max(z+d,front+out),behind=Math.min(z-d,back-out)
   return [y,Math.max(w,side+out),(ahead-behind)/2,(ahead+behind)/2,p]
 }),worn=[[hem,...ringAt(shirt,hem).slice(1)],...shirt.filter(r=>r[0]>hem+.004)]
 const bare=look.kind==='Skeleton'?{...c.hide}:c.hide

 // Legs.
 const kneeBend=(k,side)=>(x,y)=>{const t=smooth(y,knee-.08,knee+.08);return [[k,1-t],[id['leg'+side],t]]}
 // A robot's own body: a tin box with ringed hoses for arms and legs.
 const steel={color:shade(c.skin,-.42),gloss:1,hard:true},hose={color:'#23252f',gloss:.15}
 const rings=(x,from,to,r,n)=>{for(let i=0;i<n;i++){const y=mix(from,to,(i+.5)/n);s.tube(Array.from({length:13},(_,k)=>{const a=k/12*Math.PI*2;return [x+Math.cos(a)*r,y,Math.sin(a)*r]}),[.0135,.0135],c.hide,{segs:5,steps:14,blunt:false})}}
 const box=metal&&[[hip-.075,.16*W,.12*W],[hip-.06,.19*W+b*.4,.145*W+b*.5],[hip-.03,.2*W+b*.6,.155*W+b*.7],[mid,.232*W*mix(1,B.shoulder,.6)+b*.5,.172*W+b*.6],[neck-.12*tall,.25*W*B.shoulder,.175*W+b*.2],[neck-.085*tall,.245*W*B.shoulder,.17*W+b*.15],[neck-.06*tall,.215*W*B.shoulder,.14*W],[neck-.052*tall,.13*W,.11*W]].map(([y,w,d],i)=>[y,w,d,i>1&&i<5?b*.35:0,6])
 s.joint(bend);if(metal)s.loft([[hip-.14,.1*W,.1*W],[hip-.13,.15*W,.125*W],[hip-.06,.172*W,.135*W+b*.4]].map(r=>[...r,0,4]),steel)
 // A skirt has plain shorts underneath, and so do a robot's own legs.
 if(!skirt&&!(tin&&cut==='Space pants'))pants.sew(s,c.pants,stride)
 else if(!metal)s.loft(trunk(.012).filter(r=>r[0]<hip+.08),c.pants)
 for(const [side,x] of [['R',-1],['L',1]]){
   const lx=x*legX,shin=id['knee'+side],k=bulk
   s.joint(kneeBend(shin,side))
   if(bareLegs&&tin){
     s.tube([[lx,hip-.06,0],[lx,knee,.004],[lx,ankle,0]],[.07*W,.056,.05],hose,{steps:14});rings(lx,hip-.09,.13,.066,Math.round((hip-.2)/.058))
     s.tube([[lx,ankle+.05,0],[lx,ankle-.015,0]],[.06,.075],steel,{blunt:false,segs:16})
   }else if(bareLegs){
     // Legs start inside the shorts and bend with them, so the hips never show above them.
     if(!skirt)s.joint(stride(side))
     const y0=hip-.06,y1=Math.min(skirt?hip:crotch-.035,mix(hip,knee,.45)),wide=grown?[.105*W*k,.098*k,.078*k,.062*k,.077*k,.062*k,.046*k]:[.1*W*k,.074*k,.062*k]
     const at=q=>{const u=mix((y0-y1)/(y0-ankle-.02),1,q)*(wide.length-1),i=Math.min(wide.length-2,Math.floor(u));return mix(wide[i],wide[i+1],u-i)}
     s.tube([[lx,y1,.005],[lx,knee,.012],[lx,ankle+.02-(airy?.03:0),0]],wide.map((_,i)=>{const q=i/(wide.length-1);return at(q)*mix(thighs/k,1,smooth(q,0,(y1-knee)/(y1-ankle-.02)))}),bare,{blunt:false,steps:grown?14:10})
     if(!sockless)s.tube([[lx,.3*Math.min(1,hip/.8),0],[lx,.1,0]],[.077*Math.max(.8,k),.073*Math.max(.8,k)],{color:white,gloss:.05,pattern:patterns.ribs},{blunt:false})
     if(!sockless)for(const y of [.255,.215])s.tube([[lx,(y+.018)*Math.min(1,hip/.8),0],[lx,y*Math.min(1,hip/.8),0]],[.08*Math.max(.8,k),.08*Math.max(.8,k)],c.seam,{blunt:false})
   }
   if(cut==='Jeans'&&!boot)s.tube([[lx,ankle+.05,-.003],[lx,ankle-.002,-.004]],[.09*Math.max(.94,W*.95),.09*Math.max(.94,W*.95)],{...c.pants,color:shade(c.legs,.3)},{blunt:false})
   if(cut==='Track pants'||cut==='Suit pants'||cut==='Flares'){s.joint(stride(side));s.sheet(24,2,(v,u)=>{const y=mix(ankle,hip-.02,v);return [x*(pants.side(y)+(u===.5?.012:.002)),y,pants.middle(y)+x*(.5-u)*.05]},cut==='Track pants'?{color:c.seam.color,glow:1}:c.seam);s.joint(kneeBend(shin,side))}
   if(cut==='Space pants'&&!tin)for(const y of [knee+.09,knee-.07])pants.band(s,x,y,.044,.016,c.seam)
   // Rental shoes: a different color on each half.
   s.joint((x,y,z)=>{const t=smooth(z,.075,.145);return [[id['ankle'+side],1-t],[id['toe'+side],t]]})
   const o=lx+x*.012,big=look.kind==='Yeti'?1.2:her?.84:grown?.94:1,foot=(y,grow,z=0)=>[y,(.078+grow)*big,(.148+grow)*big,.052+z,2.7]
   if(style){
     const foot=()=>s.joint((x,y,z)=>{const t=smooth(z,.075,.145);return [[id['ankle'+side],1-t],[id['toe'+side],t]]}),calf=()=>s.joint((x,y,z)=>{const t=smooth(y,ankle-.03,ankle+.05);return [[id['ankle'+side],1-t],...kneeBend(shin,side)(x,y).map(([j,w])=>[j,w*t])]})
     // How wide the leg is at a height, with whatever it wears.
     const wide=y=>bareLegs?(tin?.06:grown?mix(.05,.08,smooth(y,ankle,knee*.75))*k:mix(.062,.072,smooth(y,ankle,knee))*k):cut==='Flares'?.06*W+.02:ringAt(calves,y)[1]-.004
     cobble(s,{style,side:x,o,k:big,c,dye:look.shoes&&look.shoes!=='Match'?colorOf(dyes,look.shoes):null,shade,shin:wide,knee,calf,foot,skin:tin?steel:bare,bare:bareLegs,under:cut==='Flares'})
     foot();continue
   }
   if(tin){
     // Dome feet, still in two colors like rental shoes.
     const own=look.shoes&&look.shoes!=='Match'?colorOf(dyes,look.shoes):c.plain.color===c.edge.color?shade(c.main,-.3):c.main
     const dome=(y,k)=>[y,.098*k,.158*k,.048,2.4]
     s.loft([dome(.002,.97),dome(.012,1.03),dome(.034,1.03),dome(.04,1)],steel,{segs:26,swell:(a,y,v)=>{v[0]+=o;return 0}})
     s.loft([dome(.036,1),dome(.06,.975),dome(.085,.86),dome(.108,.64),dome(.12,.4)],{color:own,gloss:.9,hard:true},{segs:26,swell:(a,y,v)=>{v[0]+=o;return 0}})
     s.sheet(5,16,(v,u)=>{const q=mix(.02,.97,v),k=(1-q*q)**.42*1.012,a=(u-.5)*1.75;return [o+Math.sin(a)*.098*k,.036+.086*q,.048+Math.cos(a)*.158*k+.003]},{color:c.trim,gloss:.9,hard:true})
     continue
   }
   s.loft([foot(.002,-.004),foot(.012,.009),foot(.036,.009),foot(.044,0)].map(r=>r),{color:'#f2e4cb'},{segs:22,swell:(a,y,v)=>{v[0]+=o;return 0}})
   const shoe=(paint,z,rz,h)=>s.orb(o,.05,z,.074*big,h*big,rz*big,paint,{segs:18,to:Math.PI/2})
   const picked=look.shoes&&look.shoes!=='Match'?{color:colorOf(dyes,look.shoes),gloss:.8}:null
   shoe(picked??(c.plain.color===c.edge.color?{color:shade(c.main,-.3),gloss:.7}:{color:c.main,gloss:.8}),.04,.145,.095);shoe({color:c.trim,gloss:.8},.125,.075,.071);shoe({color:c.trim,gloss:.8},-.04,.07,.11)
   for(let i=0;i<3;i++)s.tube([[o-.036,.127-i*.013,.045+i*.03],[o+.036,.127-i*.013,.045+i*.03]],[.0085,.0085],{color:white},{segs:5})
 }
 if(skirt){
   // Shorts underneath, and cloth that hangs in panels from the waist.
   const y0=hip+.06,y1=knee+.01,lean=.14*W,[,rx,rz,z0=0]=ringAtHeight(shirt,hem),tuck=.012+lean*(y0-hem)/(y0-y1),wx=rx-tuck,wz=rz-tuck
   for(const [side,x] of [['R',-1],['L',1]]){s.joint(kneeBend(id['knee'+side],side));s.tube([[x*legX,hip-.05,0],[x*legX,mix(hip,knee,.55),.008]],[Math.max(.122*W,.112*W*thighs),Math.max(.108*W,.1*W*thighs)],{...c.pants,color:shade(c.legs,-.12)},{blunt:false,steps:6})}
   for(let k=0;k<panels;k++)at['panel'+k]=[Math.sin(angleOf(k))*wx,y0,z0+Math.cos(angleOf(k))*wz]
   s.joint((x,y,z)=>{const t=smooth(y0-y,0,(y0-y1)*.2),a=(Math.atan2(x/wx,(z-z0)/wz)/(Math.PI*2)+1)%1*panels,k=Math.floor(a)%panels,u=a-Math.floor(a);return [[id.hips,1-t],[id['panel'+k],t*(1-u)],[id['panel'+(k+1)%panels],t*u]]})
   const ring=(a,v,out=0)=>{const fold=1+.07*v*Math.cos(a*12);return [Math.sin(a)*(wx+lean*v+out)*fold,mix(y0,y1,v),z0+Math.cos(a)*(wz+lean*v+out)*fold]}
   s.sheet(10,72,(v,u)=>ring((u-.5)*Math.PI*2,v),c.pants,{wrap:true})
   s.sheet(1,72,(v,u)=>ring((u-.5)*Math.PI*2,1-.075*(1-v),.004),c.seam,{wrap:true})
 }

 // Body and clothes.
 s.joint(bend)
 const cloth=c.cloth,patch=(...a)=>s.patch(shirt,...a),up=y=>()=>y
 if(metal){
   s.loft(box,c.hide,{segs:44})
   const plate=(x0,x1,low,high,paint,o)=>s.patch(box,x0,x1,low,high,paint,{...o,lift:o.lift+.011}),bw=.17*W,y0=mid-.13*tall,y1=mid+.115*tall,z=(x,y)=>front(box,x,y)+.011
   // The control panel: a dial, three lamps and a grille.
   plate(-bw,bw,()=>y0,()=>y1,{color:'#15171f'},{lift:.006,cols:12,rows:8});plate(-bw+.012,bw-.012,()=>y0+.012,()=>y1-.012,{color:c.main,gloss:.7,hard:true},{lift:.012,cols:12,rows:8})
   const dx=-.075*W,dy=mid+.035*tall,dr=.058*W,face=z(dx,dy)
   s.orb(dx,dy,face+.008,dr+.012,dr+.012,.018,steel,{segs:22});s.orb(dx,dy,face+.015,dr,dr,.016,{color:'#fff6e0',gloss:.6,hard:true},{segs:22})
   for(let i=0;i<5;i++){const a=(i-2)*.55;s.tube([.7,.88].map(k=>[dx+Math.sin(a)*dr*k,dy+Math.cos(a)*dr*k-.004,face+.031-.012*k*k]),[.0035,.0035],{color:ink},{segs:5,steps:2})}
   s.tube([[dx,dy-.012,face+.033],[dx+dr*.42,dy+dr*.5,face+.03]],[.0065,.002],{color:'#e2283f'},{segs:6,steps:2});s.orb(dx,dy-.012,face+.031,.01,.01,.007,{color:ink,gloss:.8,hard:true},{segs:8})
   for(const [i,color] of ['#ffd23b','#46e08a','#ff4d5e'].entries()){const x=(.03+i*.052)*W;s.orb(x,dy+.022,z(x,dy)+.012,.024*W,.024*W,.008,steel,{segs:12});s.orb(x,dy+.022,z(x,dy)+.016,.018*W,.018*W,.015,{color,glow:.75},{segs:12})}
   plate(.012*W,.152*W,()=>dy-.05,()=>dy-.022,{color:'#15171f'},{lift:.017,cols:8,rows:1});plate(.018*W,.11*W,()=>dy-.045,()=>dy-.027,c.glow,{lift:.021,cols:8,rows:1})
   for(let i=0;i<4;i++){const y=y0+.03+i*.02;plate(-bw+.035,bw-.035,()=>y,()=>y+.009,{color:'#15171f'},{lift:.017,cols:10,rows:1})}
   for(const q of [-1,1])for(const y of [y0-.024,y1+.03])s.orb(q*(bw-.004),y,front(box,bw,y),.011,.011,.009,steel,{segs:8})
   // A key in the back winds the robot up.
   s.joint(id.chest)
   const back=-(.172*W+b*.25),ky=mid+.06*tall
   s.tube([[0,ky,back+.02],[0,ky,back-.012]],[.045,.04],steel,{blunt:false,segs:14});s.tube([[0,ky,back],[0,ky,back-.11]],[.014,.014],c.edge,{segs:8})
   for(const q of [-1,1])s.tube(Array.from({length:21},(_,i)=>{const a=i/20*Math.PI*2;return [q*(.056-.048*Math.cos(a)),ky+.044*Math.sin(a),back-.12]}),[.0155,.0155],{color:c.trim,gloss:.9,hard:true},{segs:8,steps:30})
   s.joint(bend);s.tube([[0,neck-.075*tall,nz],[0,neck-.03*tall,nz]],[nw+.05,nw+.03],steel,{blunt:false,segs:22});nape()
 }else if(top==='Tank top'){
   // The skin under a tank top stops where only cloth can be seen.
   s.loft(trunk(.004).filter(r=>r[0]>hip+.16*tall),bare);nape();s.joint(bend)
   if(look.kind==='Skeleton')for(let i=0;i<2;i++)for(const x of [-1,1])s.tube([[x*.03,shoulderY-.005-i*.05,front(trunk(.004),.03,shoulderY-i*.05)],[x*.17,shoulderY+.02-i*.05,front(trunk(.004),.17,shoulderY-i*.05)]],[.016,.014],bare)
   // The cloth sinks into the skin at the arms and around the neck.
   const scoop=(a,y,v)=>{
     const k=Math.abs(Math.sin(a)),deep=Math.cos(a)>0?.2:.12
     const arms=smooth(k,.8,.92)*smooth(y,neck-.27*tall,neck-.2*tall),line=neck-mix(deep,.02,smooth(k,.34,.52))*tall,collar=smooth(y,line-.02,line+.02)
     const sink=1-.07*Math.max(arms,collar)/Math.max(.12,Math.hypot(v[0],v[2]));v[0]*=sink;v[2]*=sink
     return 0
   }
   s.loft(rounded(worn.filter((_,i)=>i%2===0||i===worn.length-1),4),cloth,{segs:112,hem,swell:scoop})
 }else{
   const cover=top==='Space suit'?{...cloth,gloss:.45}:cloth
   s.loft(worn,cover,{segs:40,hem})
   nape()
 }
 s.joint(bend)
 // Overalls hide the lower half of a shirt, with its pocket and buttons.
 const bib=cut==='Overalls'&&!metal,open=bib?mid+.03*tall:hem
 const placket=(paint,buttons)=>{patch(-.017,.017,up(open+.01),up(neck-.09*tall),paint,{lift:.004,cols:2,rows:14});for(let i=0;i<4;i++){const y=mix(open+.07,neck-.17*tall,i/3);s.orb(0,y,front(shirt,0,y)+.006,.0135,.0135,.007,buttons,{segs:8})}}
 const lapel=(paint,reach,wide,lift=.014)=>{for(const x of [-1,1])patch(x<0?-.13*W:.012,x<0?-.012:.13*W,v=>mix(neck-reach*tall,neck-.055*tall,clamp((Math.abs(v)-.012)/(.12*W),0,1)),v=>Math.min(neck-.045*tall,mix(neck-(reach-wide)*tall,neck-.02*tall,clamp((Math.abs(v)-.012)/(.09*W),0,1))),paint,{lift,cols:8})}
 const vee=(paint,reach,wide,rise=.035)=>patch(-wide,wide,v=>mix(neck-reach*tall,neck-(rise+.015)*tall,Math.abs(v)/wide),up(neck-rise*tall),paint,{lift:.007,cols:14,rows:20})
 const ringed=(y,h,out,paint)=>s.loft([0,.5,1].map(t=>{const r=ringAt(shirt,y+h*t);return [y+h*t,r[1]+out,r[2]+out,r[3],r[4]]}),paint,{open:true})
 if(top==='Bowling shirt'){
   vee(bare,.17,.075,-.022);placket(c.edge,{color:white,gloss:.9})
   lapel({color:c.trim,gloss:.16},.24,.1)
   ringed(hem,.028,.004,c.edge)
   s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*1.66+Math.PI;return over(a,neck+.032-.075*v,.014+.036*v)},c.edge)
 }
 const collar=(paint,open)=>s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*open+Math.PI;return over(a,neck+.036-.075*v,.009+.04*v)},paint)
 if(top==='T-shirt'||top==='Sweater'){
   const rib=top==='Sweater'?{...c.edge,pattern:patterns.ribs}:c.edge
   s.tube(Array.from({length:25},(_,i)=>{const a=i/24*Math.PI*2,[x,z]=around(a,.013);return [x,neck+.002-.014*Math.cos(a),z]}),[.021,.021],rib,{segs:8,steps:40})
   if(top==='Sweater')ringed(hem-.008,.05,.006,rib)
 }
 if(top==='Polo'){
   vee(bare,.13,.06,-.022);patch(-.02,.02,up(neck-.27*tall),up(neck-.1*tall),c.edge,{lift:.007,cols:2});for(let i=0;i<2;i++){const y=neck-(.16+i*.06)*tall;s.orb(0,y,front(shirt,0,y)+.01,.0095,.0095,.005,{color:white,gloss:.9},{segs:8})}
   lapel({...c.edge},.17,.08);collar(c.edge,1.7)
 }
 if(top==='Shirt'){
   vee(bare,.13,.055,-.022);placket({color:shade(c.main,-.12),gloss:.1},{color:white,gloss:.9});lapel(c.plain,.18,.085);collar(c.plain,1.75)
   patch(.075*W,.165*W,up(mid+.0),up(mid+.1*tall),{color:shade(c.main,-.12),gloss:.1},{lift:.009})
 }
 if(top==='Varsity'){
   placket({color:c.trim},{color:'#ffe9a8',gloss:1.4})
   for(const [y,h,paint] of [[hem-.01,.075,c.edge],[hem+.012,.016,{color:white}],[hem+.036,.016,{color:white}]])ringed(y,h,paint===c.edge?.008:.012,{...paint,pattern:patterns.ribs})
   trimmed([[neck-.045,.04],[neck-.028,.034],[neck-.01,.026],[neck+.008,.02],[neck+.024,.013]],{...c.edge,pattern:patterns.ribs})
 }
 if(top==='Hoodie'){
   if(!bib)patch(-.14*W,.14*W,v=>hem+.035,v=>hem+.16*tall-Math.max(0,Math.abs(v)-.08*W)*1.3,{color:shade(c.main,-.18),gloss:.05},{lift:.012})
   const hx=nw+.045,wx=Math.max(.18*W,nw+.075),fz=nz+nd;s.tube([[hx,neck-.02,fz],[wx,neck+.005,-.02],[hx,neck+.01,-.17],[0,neck-.02,-.215],[-hx,neck+.01,-.17],[-wx,neck+.005,-.02],[-hx,neck-.02,fz],[0,neck-.05,fz+.055],[hx,neck-.02,fz]],[.058,.066,.082,.09,.082,.066,.058,.05,.058],{color:c.main,gloss:.05},{steps:36})
   s.orb(0,neck-.09,-.2,.15,.15,.08,{color:shade(c.main,-.12),gloss:.05},{turn:[.25,0,0]})
   for(const x of [-1,1]){s.tube([[x*.05,neck-.08,.18*W],[x*.056,neck-.16,front(shirt,.056,neck-.16)+.012],[x*.052,neck-.25*tall,front(shirt,.05,neck-.25*tall)+.012]],[.009,.009],c.edge,{segs:6});s.orb(x*.052,neck-.26*tall,front(shirt,.05,neck-.26*tall)+.012,.014,.02,.014,c.glow)}
   ringed(hem-.01,.05,.004,{...c.edge,pattern:patterns.ribs})
 }
 // Overalls go over any shirt.
 if(bib){
   const denim=c.pants
   patch(-.135*W,.135*W,up(hip+.1*tall),up(mid+.055*tall),denim,{lift:.017,cols:12,rows:10});patch(-.07*W,.07*W,up(mid-.06*tall),up(mid+.02*tall),{color:shade(c.legs,-.2),pattern:patterns.denim},{lift:.022})
   for(const x of [-1,1]){
     for(const back of [false,true])s.sheet(12,2,(v,u)=>{const y=mix(mid+(back?-.12:.03)*tall,neck-.045*tall,v),px=x*mix(back?.02:.105,.125,back?v:1)*W+(u-.5)*.055,f=front(shirt,px,y),z=ringAtHeight(shirt,y)[3];return [px,y,back?2*z-f-.016:f+.018]},denim)
     s.orb(x*.108*W,mid+.03*tall,front(shirt,.108*W,mid+.03*tall)+.026,.024,.024,.01,{color:'#ffd66b',gloss:1.5})
   }
 }
 if(top==='Tuxedo'){
   vee({color:white,gloss:.3},.36,.105*W,-.024);lapel({color:c.trim,gloss:.9},.4,.16,.012)
   for(let i=0;i<2;i++)s.orb(0,neck-(.2+i*.07)*tall,front(shirt,0,neck-(.2+i*.07)*tall)+.008,.011,.011,.006,c.dark,{segs:8})
   if(!bib)for(let i=0;i<2;i++)s.orb(.0,hem+.09+i*.08,front(shirt,0,hem+.09+i*.08)+.008,.017,.017,.009,c.edge,{segs:8})
   const z=front(shirt,0,neck-.09)+.03
   for(const x of [-1,1])s.tube([[x*.012,neck-.052,z],[x*.05,neck-.045,z],[x*.092,neck-.045,z-.018]],[.016,.034,.046],c.edge,{flat:.55});s.orb(0,neck-.052,z+.008,.022,.026,.02,c.edge)
   s.sheet(3,24,(v,u)=>{const a=(u-.5)*Math.PI*1.72+Math.PI;return over(a,neck+.03-.075*v,.013+.03*v)},c.edge)
   patch(.09*W,.165*W,up(mid+.03),v=>mid+.075+.018*Math.sin(v*160),{color:white},{lift:.012})
 }
 if(top==='Tracksuit'){
   patch(-.011,.011,up(hem+.01),up(neck-.05*tall),{color:'#e9edf5',gloss:1.2},{lift:.006,cols:2,rows:14})
   trimmed([[neck-.05,.045],[neck-.03,.036],[neck-.01,.028],[neck+.01,.022],[neck+Math.min(.045,shown+.012),.015]],c.edge)
   ringed(mid-.015,.022,.006,c.glow);ringed(hem-.005,.04,.004,{...c.edge,pattern:patterns.ribs})
 }
 if(top==='Space suit'&&!metal){
   s.tube(Array.from({length:21},(_,i)=>{const a=i/20*Math.PI*2;return [Math.sin(a)*Math.max(.17,nw+.045),neck-(own?.clear?.045:0),nz*.5+Math.cos(a)*Math.max(.165,nd+.05)]}),[.05,.05],{color:'#dfe5f2',gloss:1.2},{steps:40})
   patch(-.12*W,.12*W,up(mid-.09*tall),up(mid+.07*tall),{color:'#e9edf5',gloss:.8},{lift:.022,cols:12})
   patch(-.095*W,.0,up(mid-.06*tall),up(mid+.04*tall),{color:'#0c1020',gloss:1},{lift:.028});patch(-.085*W,-.01,v=>mid-.02*tall+.018*Math.sin(v*150)-.006,v=>mid-.02*tall+.018*Math.sin(v*150)+.006,c.glow,{lift:.033,cols:24,rows:1})
   for(let i=0;i<3;i++)s.orb(.055*W,mid+(.03-i*.045)*tall,front(shirt,.055*W,mid)+.03,.016,.016,.012,{color:['#ff3b5c','#ffd23b','#46e08a'][i],glow:.8},{segs:8})
   ringed(hip+.04,.035,.008,c.edge)
   s.joint(id.chest)
   s.loft([[mid-.16*tall,.15*W,.07],[mid-.14*tall,.17*W,.09],[neck-.16*tall,.17*W,.09],[neck-.13*tall,.15*W,.07]].map(([y,w,d])=>[y,w,d,-.21*W-.03,4]),{color:'#e9edf5',gloss:.8})
 }

 // Running stitches around the hem and down the trouser seams.
 const sewn=hex=>({color:shade(hex,new T.Color(hex).getHSL({}).l>.6?-.32:.5)})
 if(!tin&&detail>=.8){
   if(top!=='Tank top'&&top!=='Tuxedo'&&top!=='Space suit')for(let i=0;i<26;i++){
     const y=hem+.052,[,w,d,z,p]=ringAt(shirt,y),at=q=>{const a=(i+q)/26*Math.PI*2,pow=v=>Math.sign(v)*Math.abs(v)**(2/p);return [(w+.007)*pow(Math.sin(a)),y,(z??0)+(d+.007)*pow(Math.cos(a))]}
     s.tube([at(.2),at(.75)],[.0048,.0048],sewn(c.main),{segs:4,steps:2})
   }
   if(straight&&cut!=='Space pants'||cut==='Jeans')for(const [side,x] of [['R',-1],['L',1]]){
     s.joint(stride(side))
     const at=q=>{const y=mix(high,.12,q);return [x*(pants.side(y)+.002),y,pants.middle(y)]}
     for(let i=1;i<15;i++)s.tube([at((i+.2)/16),at((i+.75)/16)],[.0048,.0048],sewn(c.legs),{segs:4,steps:2})
   }
   s.joint(bend)
 }

 // Arms, with the throwing hand in a glove.
 const long=longSleeves.includes(top)&&!tin,sleeve=top==='Varsity'?{color:c.trim,gloss:.4}:cloth
 if(!own?.draped)for(const [side,x] of [['R',-1],['L',1]]){
   const ax=x*shoulderX,arm=id['arm'+side],fore=id['elbow'+side]
   s.joint((px,y)=>{const t=smooth(y,elbow-.07,elbow+.07),u=smooth(y,wrist-.02,wrist+.05);return [[fore,(1-t)*u],[arm,t],[id['wrist'+side],(1-t)*(1-u)]]})
   const r=.064*A,puff=top==='Space suit'?.034:top==='Hoodie'?.02:.014
   if(look.kind==='Skeleton'&&!long){s.orb(ax,shoulderY,0,.06,.06,.06,bare);s.tube([[ax,shoulderY,0],[ax,elbow,0]],[.036,.028,.036],bare,{steps:8});s.orb(ax,elbow,0,.045,.045,.045,bare);for(const q of [-1,1])s.tube([[ax+q*.02,elbow,0],[ax+q*.018,wrist,0]],[.02,.014,.019],bare)}
   else if(tin){
     s.tube([[ax,shoulderY,0],[ax,elbow,0],[ax,wrist,0]],[.05*A/.9,.045*A/.9,.043*A/.9],hose,{steps:14});rings(ax,shoulderY-.06,wrist+.055,.056*A/.9,Math.round((shoulderY-wrist-.1)/.05))
     s.tube([[ax,wrist+.055,0],[ax,wrist-.004,0]],[.05*A/.9,.066*A/.9],steel,{blunt:false,segs:16})
     if(metal||top==='Tank top')s.orb(ax,shoulderY,0,.09*Math.max(.9,B.arm),.09*Math.max(.9,B.arm),.09*Math.max(.9,B.arm),{...c.hide,color:shade(c.skin,.12)},{segs:20})
   }else s.tube([[ax-(grown?x*.034:0),shoulderY-(top==='Tank top'?grown?.012:0:.07),0],[ax,elbow,0],[ax,wrist,0]],grown?B.arm>1.1?[r*1.2,r*1.26,r*1.18,r*.92,r*1.1,r*.9,r*.66]:[r*1.02,r*1.08,r*1.02,r*.84,r*.98,r*.8,r*.62]:B.arm>1.3?[r*1.35,r*1.4,r*.95,r*1.12,r*.8]:[r*1.12,r*1.02,r*.92,r*.94,r*.78],bare,{steps:14})
   const cap=Math.max(.088*Math.max(.9,B.arm),r*(B.arm>1.3?1.42:grown?B.arm>1.1?1.36:1.18:1.12)-.006),fat=Math.max(.86,A)*(B.arm>1.3?1.12:1)
   if(long){
     s.tube([[ax-x*(grown?.03:.012),shoulderY+(grown?-.004:.012),0],[ax,elbow,0],[ax,wrist+.045,0]],[cap+puff,.078*fat+puff,.068*fat+puff],sleeve,{steps:16,blunt:true})
     const cuff=.074*fat+puff
     s.tube([[ax,wrist+.06,0],[ax,wrist+.008,0]],[cuff,cuff*.94],top==='Varsity'?{...c.plain,pattern:patterns.ribs}:top==='Shirt'?{color:shade(c.main,-.12),gloss:.1}:{...c.edge,pattern:patterns.ribs},{blunt:false})
     if(top==='Varsity')s.tube([[ax,wrist+.042,0],[ax,wrist+.026,0]],[cuff+.004,cuff+.003],{color:white},{blunt:false})
     if(top==='Tracksuit')s.tube([[ax+x*(cap+puff-(grown?.031:.013)),shoulderY-.02,0],[ax+x*(.078*fat+puff),elbow,0],[ax+x*(cuff-.002),wrist+.06,0]],[.013,.013],c.glow,{flat:2.2})
     if(top==='Space suit')for(const y of [elbow+.05,elbow-.05])s.tube([[ax,y+.018,0],[ax,y-.018,0]],[.112*Math.max(.86,A)+.012,.112*Math.max(.86,A)+.012],c.edge,{blunt:false})
   }else if(top!=='Tank top'&&!metal){
     const end=elbow+.075*tall
     const inset=grown?.03:.014,drop=grown?-.004:.012
     s.tube([[ax-x*inset,shoulderY+drop,0],[ax+x*.006,end,0]],[cap+(grown?.008:.016),cap+(grown?.016:.026)],{...cloth},{blunt:false,steps:6});s.orb(ax-x*inset,shoulderY+drop,0,cap+(grown?.009:.017),cap*.72,cap+(grown?.009:.017),cloth,{segs:18,to:Math.PI/2})
     s.tube([[ax+x*.005,end+.032,0],[ax+x*.006,end-.004,0]],grown?[cap+.018,cap+.02]:[cap+.029,cap+.031],c.edge,{blunt:false})
   }else if(look.kind!=='Skeleton'&&!tin){
     // A studded wristband.
     s.tube([[ax,wrist+.09,0],[ax,wrist+.045,0]],[r*1.05,r*1.02],c.dark,{blunt:false});for(let i=0;i<6;i++){const a=i/6*Math.PI*2;s.tube([[ax+Math.cos(a)*r,wrist+.067,Math.sin(a)*r],[ax+Math.cos(a)*(r+.034),wrist+.067,Math.sin(a)*(r+.034)]],[.013,.002],{color:'#dfe5f2',gloss:1.5},{segs:6})}
   }
   s.joint(id['wrist'+side]);hand(s,c,look,ax,wrist-.045,0,x,palm,(side==='R')===(throws>0),['wrist','fingers','tips','thumb'].map(n=>id[n+side]))
 }
 if(look.kind==='Cat'){s.joint(id.tail);s.tube([[0,hip-.02,-.16*W-b*.3],[.03,hip-.12,-.36],[.12,hip+.02,-.5],[.1,hip+.24,-.5],[.02,hip+.32,-.42]],[.05,.052,.05,.05,.045],c.hide,{steps:28});s.orb(.02,hip+.33,-.415,.052,.06,.052,{color:shade(c.skin,.62)})}
 // Tails and tentacles are rows of joints.
 const cords=[],owners={}
 function cord(from,path,radii,paint,more){
   const k=cords.length,last=path.length-2,name=cordName(k),points=path.map(v=>new T.Vector3(...v)),leg=new T.Line3(),near=new T.Vector3(),at0=new T.Vector3()
   if(k>=cordMost||last>=cordRows)throw Error('Too many joints')
   for(let j=0;j<=last;j++){at[name+j]=path[j];owners[name+j]=j?name+(j-1):from}
   const weigh=(x,y,z)=>{
     let far=1e9,u=0;at0.set(x,y,z)
     for(let j=0;j<=last;j++){leg.set(points[j],points[j+1]);const t=leg.closestPointToPointParameter(at0,true),d=leg.at(t,near).distanceToSquared(at0);if(d<far){far=d;u=j+t}}
     const q=clamp(u-.5,0,last),i=Math.min(last,Math.floor(q));return [[id[name+i],1-(q-i)],[id[name+Math.min(last,i+1)],q-i]]
   }
   s.joint(weigh);s.tube(path,radii,paint,{steps:path.length*4,segs:16,...more})
   cords.push({name,from,path,root:at[from],long:points.slice(1).map((p,j)=>p.distanceTo(points[j])),ways:points.slice(1).map((p,j)=>p.clone().sub(points[j]).normalize())})
   return weigh
 }
 const space={s,look,c,B,W,tall,hip,neck,shoulderY,shoulderX,mid,b,headY,at,id,cord,owners,shade,detail,wrist,elbow,ankle,knee,legX,shirt,nw,hand:(x,y,side,joint)=>hand(s,c,look,x,y,0,side,palm,false,[joint,joint,joint,joint]),thickArm:.064*A,bareArms:!longSleeves.includes(top),bareLegs}
 // Some are no shape a person could dress in, so only their own body is left.
 if(own?.bare)s.empty()
 own?.body?.(space)
 // There is nothing under the sheet but the head that holds it up.
 if(own?.draped)s.empty()
 else regalia(look.hat,{...space,front,ringAt:ringAtHeight,patterns,nw,nz,nd,tin,grown,hem,smooth,mix})

 s.base=headY;s.scale=B.head;s.move(0,headY,0,B.head,grown?.88:1)
 const rig=headOf(s,look,c,crown,top==='Hoodie'&&grown?(neck+.035-headY)/B.head:undefined)
 // Joints of the face, in the figure's own space.
 const [ix,iy,iz]=rig?.at??[0,0,0],fit=B.head*(rig?.size??1),spot=([x,y,z])=>[ix*B.head+x*fit*(grown?.88:1),headY+iy*B.head+y*fit,iz*B.head+z*fit],still=rig?.size?at.fish=spot([0,0,0]):at.head
 for(const [side,x] of [['R',-1],['L',1]]){
   for(const n of ['lid','low','look'])at[n+side]=rig?spot([x*rig.eye[0],rig.eye[1],rig.eye[2]]):still
   at['brow'+side]=rig?.w?spot([x*rig.brow[0],rig.brow[1],rig.brow[2]]):still;at['corner'+side]=still
 }
 at.jaw=rig?.jaw?spot(rig.jaw):still
 if(own?.perch?.(look.hat)){const [k,y,z]=own.perch(look.hat);at.rotor=[0,headY+(y+(crown+.165)*k)*B.head,z*B.head]}

 const bones=names.filter(n=>at[n]).map(n=>{const o=new T.Bone();o.name=n;return o}),bone=Object.fromEntries(bones.map(o=>[o.name,o]))
 const parent={...Object.fromEntries(names.slice(names.indexOf('jaw')).map(n=>[n,n.startsWith('panel')?'hips':'head'])),spine:'hips',chest:'spine',neck:'chest',head:'neck',clavR:'chest',clavL:'chest',wristR:'elbowR',wristL:'elbowL',toeR:'ankleR',toeL:'ankleL',fingersR:'wristR',fingersL:'wristL',tipsR:'fingersR',tipsL:'fingersL',thumbR:'wristR',thumbL:'wristL',eyes:'head',mouth:'head',rotor:'head',dangle:'head',tail:'hips',armR:'clavR',armL:'clavL',elbowR:'armR',elbowL:'armL',legR:'hips',legL:'hips',kneeR:'legR',kneeL:'legL',ankleR:'kneeR',ankleL:'kneeL',...owners}
 if(rig?.size)for(const n of ['lid','low','look','brow','corner'].flatMap(n=>[n+'R',n+'L']).concat('jaw'))parent[n]='fish'
 const rest={}
 for(const {name:n} of bones){
   const from=parent[n]?at[parent[n]]:[0,0,0]
   rest[n]=at[n].map((v,i)=>v-from[i]);bone[n].position.set(...rest[n]);if(parent[n])bone[parent[n]].add(bone[n])
 }
 const mesh=new T.SkinnedMesh(s.build(),material)
 mesh.add(bone.hips);mesh.updateMatrixWorld(true)
 // The mesh knows joints by their place in `names`, so those this bowler lacks leave a gap.
 mesh.bind(new T.Skeleton(names.slice(0,names.findLastIndex(n=>bone[n])+1).map(n=>bone[n]??bone.hips)))
 mesh.boundingSphere=new T.Sphere(new T.Vector3(0,1.15,0),2)
 const pelt=detail>=.7?coatOf(mesh,coat,material):null
 const group=new T.Group();group.add(mesh);if(pelt){group.add(pelt);pelt.updateMatrixWorld(true);pelt.bind(mesh.skeleton,mesh.bindMatrix)}
 const labels=[]
 function label(text,options){
   const l=badge(text,shirt,options);l.position.set(...at.chest.map(v=>-v));bone.chest.add(l);labels.push(l)
 }
 const light=color=>new T.Color(color).getHSL({}).l>.55
 if(name&&!own?.draped&&!costumeOf(look)&&cut!=='Overalls'&&top!=='Space suit'&&top!=='Hoodie'){
   const paint=light(c.main)?ink:white
   label(name.toUpperCase(),{y:mid+.035*tall,wide:.35*W,tall:.13*tall,back:true,ink:top==='Varsity'||top==='Tracksuit'?c.trim:paint,halo:light(top==='Varsity'||top==='Tracksuit'?c.trim:paint)?'#1a0f28':'#fff6e4'})
   if(top==='Varsity')label(name[0].toUpperCase(),{y:mid+.03*tall,x:.115*W,wide:.13*W,tall:.13*W,ink:c.trim,halo:white})
 }
 const f={group,mesh,bone,rest,look,lift,cords,rig:rig&&{...rig,scale:fit},short,
   // More to draw besides the mesh: `solids` are painted like it.
   solids:[],step:null,before:own?.before,mind:!!own?.mind,bow:own?.bow??0,tosses:!!own?.tosses,
   skirt:skirt?{waist:Array.from({length:panels},(_,k)=>new T.Vector3(...rest['panel'+k])),long:Math.hypot(hip+.05-knee,.14*W),open:Math.atan2(.14*W,hip+.05-knee),thigh:Math.max(.122*W,.112*W*thighs)+.012}:null,
   height:headY+crown*B.head,headSize:B.head,reach:shoulderX,hip,headY,stance:legX,waist:.22*W+b,trunk:[.225*W+.45*b,.172*W+.72*b,.5*b],chestY:shoulderY,
   // Where a held ball sits against the palm, in the right wrist's space.
   grip:[ballSize+.05*palm-.012,-.045-.05*palm,.012],handSize:palm,
   // For the lanes in the background: all of the bowler in one faint paint.
   fade(paint,depth){
     mesh.material=paint;for(const m of extras)if(m.material.faint)m.material=m.material.faint
     for(const m of f.solids){m.material=paint;const under=new T.Mesh(m.geometry,depth);under.renderOrder=-1;under.frustumCulled=m.frustumCulled;m.add(under)}
   },
   dispose(){mesh.geometry.dispose();pelt?.geometry.dispose();mesh.skeleton.dispose();for(const l of labels){l.geometry.dispose();l.material.map.dispose();l.material.dispose()}for(const m of extras){m.geometry.dispose();m.dispose?.()}}}
 // What moves by itself.
 const extras=own?.live?.(f,space)??[]
 if(f.step)f.step(0)
 return f
}

// The hand the bowler sees while throwing, in three poses around a ball at the
// origin: "grip" has two fingers and the thumb in the holes, "cup" lies flat for
// the two-handed roll, and "free" has let go. The palm faces the ball from +z with
// the fingers pointing up. Every pose has the same vertices, so they can blend.
const ballSize=.185
const wristAt=new T.Vector3(.015,-.19,.215)
function gloved(pose,{own,n,glove,tips,under}){
 const s=sculptor(26),free=pose==='free',grip=pose==='grip'
 // A point above the ball, seen from the palm's side. Negative heights sink in.
 const on=(x,y,up)=>[x,y,Math.sqrt((ballSize+up)**2-x*x-y*y)]
 const between=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
 if(own?.grasp){own.grasp({s,on,free,grip,n,glove,tips,under});return s.build()}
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
   s.tube([mid,tip],[size,size*(grip&&(i===1||i===2)?.72:.88)],tips,{steps:5});if(own?.claws)claw(s,mid,tip,size*.8)
 })
 const root=on(-.052,-.115,.036),[mid,tip]=free?[[-.116,-.082,.222],[-.142,-.02,.206]]:grip?[on(-.098,-.062,.034),on(-.03,-.022,-.005)]:[on(-.112,-.078,.032),on(-.13,-.008,.024)]
 s.tube([root,between(root,mid,.5),mid],[.037*n,.032*n],glove,{steps:6})
 s.orb(...mid,.03*n,.03*n,.03*n,under)
 s.tube([mid,tip],[.027*n,.023*n],tips,{steps:5});if(own?.claws)claw(s,mid,tip,.018*n)
 return s.build()
}
// The same hand around a snack. It comes from the right with the fingers going
// round the far side and the thumb on the near side: the palm faces -x, the
// forefinger is on top and the eyes are at +z. `rx` and `rz` are half the width of
// what is in the fist, at a height `y`. Without them the snack is a flat thing in
// the plane z=0, `thick` to each side, pinched by its edge at x=0.
const fists=[
 {rx:y=>.087+.17*y,rz:y=>.087+.17*y},{rx:y=>.106+.155*y,rz:y=>.106+.155*y},{rx:y=>.087+.17*y,rz:y=>.087+.17*y},
 {rx:()=>.055,rz:()=>.09},{thick:.057},{thick:.03}]
function around(kind,{own,k,n,glove,tips,under}){
 const s=sculptor(26),{rx,rz,thick}=fists[kind],flat=!rx
 const on=(turn,y,up)=>{const a=turn*Math.PI/180;return [(rx(y)+up)*Math.cos(a),y,(rz(y)+up)*Math.sin(a)]}
 const digit=(points,size,last)=>{
   const [root,mid,tip]=points
   s.orb(...root,size+.006,size+.006,size+.006,glove)
   s.tube([root,mid],[size+.004,size+.003],glove,{steps:4})
   s.orb(...mid,size+.0055,size+.0055,size+.0055,under)
   s.tube([mid,tip],[size,size*last],tips,{steps:5});if(own?.claws)claw(s,mid,tip,size*.8)
 }
 if(own?.pinch)return own.pinch({s,on,flat,thick,rx,n,glove,tips})
 for(let i=0;i<4;i++){
   const y=.062-i*.041,size=(.0235-(i===3?.004:i*.0005))*n,far=[0,.012,.006,-.02][i]
   digit(flat?[[.055,y*.95,-thick-.02],[-.025-far,y,-thick-.026],[-.095-far,y*1.04,-thick-.018]]:[on(-30,y,.03),on(-76-far*300,y,.027),on(-126-far*500,y,.02)],size,.88)
 }
 const [root,mid,tip]=flat?[[.075,.03,thick*.4+.012],[.03,.034,thick+.036],[-.04,.03,thick+.02]]:[on(48,.03,.034),on(82,.052,.034),on(122,.056,.022)]
 const [px,pz]=flat?[.1,-.012]:[rx(0)+.036,.005],wrist=flat?[.2,-.03,.012]:[px+.008,-.03,.14]
 if(flat){s.orb(px,-.002,pz-thick*.4,.07,.085,.042,glove);s.orb(px+.045,-.012,pz,.06,.072,.05,glove)}
 else{s.orb(px,0,pz,.042,.086,.072,glove);s.orb(px+.004,-.014,pz+.062,.05,.073,.062,glove)}
 s.tube([[wrist[0]-(flat?.05:.004),wrist[1]+.01,wrist[2]-(flat?.005:.05)],wrist],[.062,.066],glove,{blunt:false})
 {const cuff=.071*Math.max(1,k);s.orb(...wrist,cuff,cuff,cuff,glove)}
 s.tube([root.map((v,i)=>v+([wrist[0],wrist[1],wrist[2]][i]-v)*.35),root,mid],[.036*n,.036*n,.031*n],glove,{steps:6})
 s.orb(...mid,.03*n,.03*n,.03*n,under)
 s.tube([mid,tip],[.027*n,.023*n],tips,{steps:5});if(own?.claws)claw(s,mid,tip,.018*n)
 return {shape:s.build(),wrist:new T.Vector3(...wrist)}
}
export function snackHand(look,kind,mat){
 const {sleeve,axis,...has}=forearmOf(look),{shape,wrist,glow}=around(kind,has),palm=new T.Mesh(shape,mat)
 if(glow){const light=auraMesh(has.light);light.position.set(...glow);light.scale.setScalar(glow[3]);palm.add(light)}
 return {hand:palm,sleeve:new T.Mesh(sleeve,mat),axis,wrist}
}
const claw=(s,mid,tip,size)=>{const l=Math.hypot(...tip.map((v,i)=>v-mid[i]));s.tube([tip,tip.map((v,i)=>v+(v-mid[i])/l*.05)],[size,.003],{color:'#f6ecd2',gloss:.5,hard:true},{segs:8,steps:3})}
// The forearm starts at the wrist and points along `axis`, so it turns by itself.
function forearmOf(look,slim){
 look=dressed(look)
 const s=sculptor(26),c=colors(look),own=odd[look.kind],k=own?.arm?own.arm:look.kind==='Skeleton'?.62:look.kind==='Yeti'?1.22:look.kind==='Woman'?.86:builds[look.build].arm>1.3?1.16:look.kind==='Alien'?.82:1
 const wrist=new T.Vector3(.155,-.132,.075),elbow=new T.Vector3(.316,-.54,.59)
 const along=(t,out=0)=>{const p=wrist.clone().lerp(elbow,t);p.x+=out;return p.toArray()}
 if(own?.draped){
   const sleeve=own.sleeve({s,look,c,along,slim});sleeve.translate(-wrist.x,-wrist.y,-wrist.z)
   const paint=linen(look,c);return {sleeve,axis:elbow.clone().sub(wrist).normalize(),own,k:1,n:1,glove:paint,tips:paint,under:paint,light:ghostly(c)}
 }
 const tin=hosed(look.kind),metal=tin&&look.top==='Space suit',suit=look.top==='Space suit'&&!tin,long=longSleeves.includes(look.top)&&!tin
 const glove=suit?{color:white,gloss:.4}:{color:c.trim,gloss:.3},under={color:shade(suit?white:c.trim,-.3),gloss:.2},tips=suit?glove:c.hide,mine=suit?null:own
 s.tube([along(-.02),along(.5),along(1.9)],[.058*k,.074*k,.09*k],tin?{color:'#23252f',gloss:.15}:c.hide,{steps:12})
 if(look.kind==='Skeleton'&&!long){s.tube([along(.1,.05),along(.6,.06),along(1.8,.06)],[.026,.022,.034],c.hide)}
 if(tin)for(let i=0;i<9;i++)s.tube([along(.33+i*.1),along(.355+i*.1),along(.38+i*.1)],[.078+i*.002,.09+i*.002,.078+i*.002],c.hide,{blunt:false})
 if(look.kind==='Cat'&&!long)for(let i=0;i<4;i++)s.tube([along(.4+i*.17),along(.45+i*.17)],[.077+i*.003,.078+i*.003],{color:shade(c.skin,-.45),pattern:patterns.plush},{blunt:false})
 if(long){
   const sleeve=look.top==='Varsity'?{color:c.trim,gloss:.4}:c.cloth,fat=suit?.022:0
   s.tube([along(.4),along(1),along(1.95)],[.1+fat,.112+fat,.125+fat],sleeve,{blunt:false,steps:12})
   s.tube([along(.27),along(.46)],[.096+fat*.5,.104+fat],look.top==='Varsity'?{...c.plain,pattern:patterns.ribs}:look.top==='Shirt'?{color:shade(c.main,-.12),gloss:.1}:{...c.edge,pattern:patterns.ribs},{blunt:false})
   if(look.top==='Varsity')s.tube([along(.34),along(.39)],[.102,.104],{color:white},{blunt:false})
   if(suit)for(const t of [.7,1])s.tube([along(t),along(t+.07)],[.137,.139],c.edge,{blunt:false})
   if(look.top==='Tracksuit')s.tube([along(.46,.1),along(1,.112),along(1.95,.125)],[.014,.014],c.glow)
 }else if(look.top!=='Tank top'&&!metal){
   s.tube([along(1.02),along(1.95)],[.135,.15],c.cloth,{blunt:false});s.tube([along(1),along(1.07)],[.14,.141],c.edge,{blunt:false})
 }else if(!tin)for(let i=0;i<8;i++){
   const band=new T.Vector3(...along(.52)),axis=elbow.clone().sub(wrist).normalize(),u=new T.Vector3(1,0,0).cross(axis).normalize(),v=axis.clone().cross(u),a=i/8*Math.PI*2
   if(!i)s.tube([along(.42),along(.62)],[.08*Math.max(k,.9),.083*Math.max(k,.9)],c.dark,{blunt:false})
   const out=u.multiplyScalar(Math.cos(a)).addScaledVector(v,Math.sin(a));s.tube([band.clone().addScaledVector(out,.07*k).toArray(),band.clone().addScaledVector(out,.07*k+.05).toArray()],[.015,.002],{color:'#dfe5f2',gloss:1.5},{segs:6})
 }
 // Glove cuff with a glowing strap.
 s.tube([along(.01),along(.25)],[.08,.09],glove,{blunt:false});s.tube([along(.13),along(.18)],[.091,.093],{color:shade(c.main,.1),glow:.75},{blunt:false});s.tube([along(.23),along(.27)],[.094,.095],under,{blunt:false})
 const n=look.kind==='Skeleton'?.74:Math.min(1.15,k),sleeve=s.build();sleeve.translate(-wrist.x,-wrist.y,-wrist.z)
 return {sleeve,axis:elbow.clone().sub(wrist).normalize(),own:mine,k,n,glove,tips,under}
}
export function forearm(look,mat){
 const {sleeve,axis,...has}=forearmOf(look,true)
 const poses=Object.fromEntries(['grip','cup','free'].map(name=>[name,gloved(name,has)]))
 const hand=new T.Mesh(poses.free.clone(),mat);hand.frustumCulled=false
 // What nobody touches glows instead.
 const light=has.light&&auraMesh(has.light);if(light)hand.add(light)
 let shown
 // Blend from the open hand to a pose holding the ball.
 function hold(name,amount){
   if(shown===name+amount)return
   shown=name+amount
   if(light){light.visible=amount>.01;light.material.uniforms.power.value=amount;light.scale.setScalar(1.35-.35*amount)}
   for(const part of ['position','normal']){
     const out=hand.geometry.attributes[part],a=poses.free.attributes[part].array,b=poses[name].attributes[part].array
     for(let i=0;i<a.length;i++)out.array[i]=a[i]+(b[i]-a[i])*amount
     out.needsUpdate=true
   }
 }
 return {hand,sleeve:new T.Mesh(sleeve,mat),axis,hold,light,wrist:light?new T.Vector3(.006,-.26,.35):wristAt}
}
// The knee that comes into view in a two-handed roll. Under a sheet there is none.
export function kneecap(look,mat){
 look=dressed(look)
 const s=sculptor(26),c=colors(look),bare=look.bottom==='Shorts'||look.bottom==='Skirt'
 if(!odd[look.kind]?.draped)s.orb(0,0,0,.204,.31,.37,bare?c.hide:c.pants,{segs:24})
 return new T.Mesh(s.build(),mat)
}
export const seeThrough=()=>vinyl({transparent:true})
export const palette=worn=>{const look=dressed(worn),c=colors(look);return {skin:c.skin,skinDark:shade(c.skin,-.35),skinLight:shade(c.skin,.3),sleeve:look.top==='Varsity'?c.trim:c.main,sleeveDark:shade(c.main,-.3),sleeveLight:shade(c.main,.35),trim:c.trim,pants:c.legs,pantsDark:shade(c.legs,-.35),pantsLight:shade(c.legs,.3),main:c.main,bareArms:!longSleeves.includes(look.top)||look.kind==='Robot',bareLegs:look.bottom==='Shorts'||look.bottom==='Skirt'}}
