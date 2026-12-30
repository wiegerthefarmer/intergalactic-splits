// The two behind the counters. Gloop, a see-through blob, sits on the counter of the pro
// shop with half the stock afloat inside, and grows arms to polish a shoe. Webster, a
// fuzzy spider, runs the snack bar with all eight legs. Nobody can bowl as them: like
// the bowlers in creatures.js, each is a body that figure.js builds, and here is also
// what they do and say. `bare` ones have no clothes, arms or legs of a person, only
// what `body` and `live` give them.
import * as T from 'three'
import {blackLight,patterns,sculptor,vinyl} from './sculpt.js'
import {placeOf,sides,outward} from './limbs.js'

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

// ---- Gloop ----
const bowlingShoe=()=>prop(s=>{
 const foot=(y,k,z=0)=>[y,.062*k,.135*k,z,2.6];s.loft([foot(-.012,.98),foot(.0,1.06),foot(.016,1.06),foot(.02,1)],{color:'#f2e4cb'},{segs:24})
 s.orb(0,.02,.0,.06,.075,.13,{color:'#e2283f',gloss:.9,hard:true},{segs:20,to:PI/2});s.orb(0,.02,.068,.061,.058,.072,{color:'#1fc7bd',gloss:.9,hard:true},{segs:18,to:PI/2});s.orb(0,.03,-.07,.057,.1,.062,{color:'#fff1d6',gloss:.9,hard:true},{segs:18,to:PI/2})
 s.orb(0,.125,-.055,.036,.012,.046,{color:'#17131f'},{segs:14});for(let i=0;i<3;i++)s.tube([[-.03,.1-i*.012,.0+i*.026],[.03,.1-i*.012,.0+i*.026]],[.0065,.0065],{color:'#fffaf0'},{segs:5})
})
// A blob is a smooth union of round lumps and two arms, given as a distance that is
// negative inside. The graphics card walks each line of sight to where it goes in and on to
// where it comes out, so the arms melt into the body and thick goo hides more than thin.
const links=3,far=`
 uniform vec4 lumps[3],arms[${2*(links+1)}];uniform float clock;
 float join(float a,float b,float k){float h=max(0.,k-abs(a-b))/k;return min(a,b)-h*h*k*.25;}
 float body(vec3 p){
   vec3 q=(p-lumps[0].xyz)/vec3(1.,.42,.86);float a=atan(q.x,q.z);
   float wave=(.024*sin(a*5.+clock*.8)+.01*sin(a*8.-clock))*smoothstep(.1,.45,length(q.xz))*(1.-smoothstep(.1,.6,q.y));
   float d=(length(q)-lumps[0].w-wave)*.6;
   for(int i=1;i<3;i++){vec3 r=p-lumps[i].xyz;r.z/=.92;d=join(d,length(r)-lumps[i].w,.2);}
   return d;
 }
 float arm(vec3 p,int from){
   float d=9.;
   for(int i=from;i<from+${links};i++){vec4 a=arms[i],b=arms[i+1];vec3 u=b.xyz-a.xyz;float t=clamp(dot(p-a.xyz,u)/dot(u,u),0.,1.);d=join(d,length(p-a.xyz-u*t)-mix(a.w,b.w,t),.05);}
   return d;
 }
 float goo(vec3 p){return max(join(join(body(p),arm(p,0),.12),arm(p,${links+1}),.12),ground-p.y);}`
function jelly(ground){
 const lumps=range(3).map(()=>new T.Vector4()),arms=range(2*(links+1)).map(()=>new T.Vector4()),low=V(-1.15,ground,-.7),high=V(1.15,ground+1.35,1.05)
 const paint=new T.ShaderMaterial({transparent:true,side:T.BackSide,uniforms:{lumps:{value:lumps},arms:{value:arms},clock:{value:0},ground:{value:ground},low:{value:low},high:{value:high},blackLight},
   vertexShader:`varying vec3 at;varying vec3 eye;void main(){at=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform vec3 low,high;uniform float ground,blackLight;uniform mat4 modelMatrix,modelViewMatrix,projectionMatrix;varying vec3 at,eye;
     ${far}
     void main(){
       vec3 way=normalize(at-eye),a=(low-eye)/way,b=(high-eye)/way,first=min(a,b);float t=max(0.,max(first.x,max(first.y,first.z))),end=length(at-eye),d=1.,grain=length(fwidth(way)),best=1.,near=t;
       for(int i=0;i<40;i++){d=goo(eye+way*t);if(d/t<best){best=d/t;near=t;}if(d<.0015||t>end)break;t+=d;}
       // A line that only just misses still counts for a part, so that the outline is smooth.
       float cover=1.;if(d>.012||t>end){cover=1.-best/grain;if(cover<=0.)discard;t=near;}
       vec3 p=eye+way*t;vec2 e=vec2(1.,-1.)*.004;
       vec3 n=normalize(e.xyy*goo(p+e.xyy)+e.yyx*goo(p+e.yyx)+e.yxy*goo(p+e.yxy)+e.xxx*goo(p+e.xxx));
       // On through the goo.
       float deep=.02;for(int i=0;i<12;i++){float inside=-goo(p+way*deep);if(inside<.002)break;deep+=max(.012,inside);}
       float edge=pow(clamp(1.-abs(dot(n,way)),0.,1.),1.8),up=smoothstep(.1,1.05,p.y-ground);
       vec3 color=mix(vec3(.0,.5,.44),vec3(.08,.78,.24),up);
       color*=.62+.38*n.y+.35*smoothstep(.0,.5,deep)*.5;color+=mix(vec3(.1,.95,.75),vec3(.5,1.,.5),up)*edge*1.1;
       // Light from a window up to the left, a lamp to the right, and what comes through from behind.
       vec3 back=reflect(way,n);float shine=smoothstep(.94,.985,dot(back,normalize(vec3(-.5,.8,.75))))+.5*smoothstep(.965,.99,dot(back,normalize(vec3(.75,.55,.7))));
       color+=vec3(.9,1.,.96)*shine*.7+vec3(.1,.7,.4)*pow(max(0.,dot(way,normalize(vec3(.3,.5,-.8)))),3.)*.3;color*=1.+blackLight*.5;
       vec4 spot=projectionMatrix*modelViewMatrix*vec4(p,1.);gl_FragDepth=spot.z/spot.w*.5+.5;
       gl_FragColor=vec4(color,min(.97,.34+.46*(1.-exp(-deep*2.8))+.65*edge+.45*shine)*cover);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
     }`})
 const box=new T.BoxGeometry(high.x-low.x,high.y-low.y,high.z-low.z).translate((high.x+low.x)/2,(high.y+low.y)/2,(high.z+low.z)/2),skin=new T.Mesh(box,paint);skin.renderOrder=5
 // The same body for the mouth, which lies on it.
 const blend=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k*.25},n=V(),e=.012
 const body=(x,y,z)=>{let d=(hypot(x-lumps[0].x,(y-lumps[0].y)/.42,(z-lumps[0].z)/.86)-lumps[0].w)*.6;for(const l of lumps.slice(1))d=blend(d,hypot(x-l.x,y-l.y,(z-l.z)/.92)-l.w,.2);return d}
 const lay=(p,out)=>{
   for(let i=0;i<3;i++){const {x,y,z}=p,a=body(x+e,y-e,z-e),b=body(x-e,y-e,z+e),c=body(x-e,y+e,z-e),d=body(x+e,y+e,z+e);n.set(a-b-c+d,-a-b+c+d,-a+b-c+d).normalize();p.addScaledVector(n,-(a+b+c+d)/4)}
   return p.addScaledVector(n,out)
 }
 return {skin,lumps,arms,lay,clock:paint.uniforms.clock}
}
const Blob={bare:true,
 skin:'#5fe0a4',skull:[[-.3,.12,.12],[-.2,.26,.26],[0,.34,.34],[.2,.26,.26],[.3,.12,.12],[.33,.03,.03]],neck:[.13,.95,.06],thin:.86,bald:true,wrap:true,
 head({balls,c,shade}){const [x,y,z]=Blob.eye;balls(x,y,z,.125,false,{lid:{color:shade(c.skin,-.08),gloss:.9,hard:true}});return {rig:{eye:Blob.eye,w:.17,deep:.1,mouth:{y:-.15},brow:[x,y+.2,z],room:.05,bulge:0}}},
 eye:[.142,.05,.285],
 body(){},
 // It sways like a jelly, and leans over to whoever comes up.
 before(f){
   const {bone,own}=f;if(!own)return
   const t=f.still?0:own.clock,near=own.near,yaw=mix(.45*sin(t*.23),clamp(Math.atan2(own.at.x,own.at.z),-.8,.8),near),joy=f.part==='joy'?1:0
   bone.hips.position.set(f.rest.hips[0],f.rest.hips[1]+.018*sin(t*1.7)+.06*joy*sin(t*11),f.rest.hips[2]);bone.hips.rotation.set(0,0,0)
   bone.spine.rotation.set(.04*sin(t*.8)+.04*near,yaw*.2,.05*sin(t*.6));bone.chest.rotation.set(.03*sin(t*.8+1),yaw*.25,.05*sin(t*.6-.7));bone.neck.rotation.set(0,yaw*.2,0)
   bone.head.rotation.set(-.05*near,yaw*.35,.06*sin(t*.6-1.4))
 },
 live(f,{hip,headY,at,B}){
   const ground=hip+.1,soft=jelly(ground),bubble=new T.MeshPhongMaterial({color:0xeafff6,transparent:true,opacity:.6,depthWrite:false,shininess:120,specular:0xffffff}),top=headY-at.head[1],size=.36*B.head
   // Afloat inside: what it sells, what it lost, and bubbles.
   const ball=prop(s=>{s.orb(0,0,0,.13,.13,.13,{color:'#ff3f9a',gloss:1,hard:true},{segs:28});for(const [x,y] of [[-.03,.03],[.03,.035],[.0,-.025]])s.orb(x,y,(.13**2-x*x-y*y)**.5,.014,.014,.005,{color:'#1a0714'},{segs:12})}),
     pin=prop(s=>{const white={color:'#fffaf0',gloss:.8,hard:true};s.loft([[-.17,.03,.03],[-.165,.04,.04],[-.08,.062,.062],[-.02,.055,.055],[.06,.026,.026],[.1,.03,.03],[.13,.036,.036],[.16,.026,.026],[.17,.008,.008]],white,{segs:22});for(const y of [.05,.075])s.tube([[0,y,0],[0,y+.012,0]],[.031,.031],{color:'#e2283f',gloss:.6},{segs:16,blunt:false})}),
     lost=bowlingShoe(),shoe=bowlingShoe(),cloth=prop(s=>{s.sheet(8,24,(v,u)=>{const a=u*2*PI,r=.13*v;return [sin(a)*r,-.035*v*v+.016*v*sin(a*5),cos(a)*r]},{color:'#ffd23b',tone:'#fffaf0',pattern:patterns.felt},{wrap:true})})
   const inside=[[ball,-.15,.3,.04,1],[lost,.17,.27,.05,1.05],[pin,.03,.6,-.12,1]],air=new T.InstancedMesh(new T.IcosahedronGeometry(1,2),bubble,9),matrix=new T.Matrix4();air.renderOrder=3;air.frustumCulled=false
   shoe.scale.setScalar(1.35);for(const [m,,,,k] of inside)m.scale.setScalar(k)
   // The mouth lies on the skin, and opens to talk.
   const wide=16,deep=6,lips=new T.BufferGeometry(),dots=new Float32Array((wide+1)*(deep+1)*3),dye=[],faces=[],dark=new T.Color('#3a0b2e'),pink=new T.Color('#ff6f91'),shade=new T.Color()
   for(let i=0;i<=deep;i++)for(let j=0;j<=wide;j++){shade.copy(dark).lerp(pink,smooth(i/deep,.5,.72)*(1-smooth(abs(j/wide*2-1),.45,.75)));dye.push(shade.r,shade.g,shade.b);if(i<deep&&j<wide){const a=i*(wide+1)+j;faces.push(a,a+wide+1,a+1,a+1,a+wide+1,a+wide+2)}}
   lips.setAttribute('position',new T.BufferAttribute(dots,3).setUsage(T.DynamicDrawUsage));lips.setAttribute('color',new T.Float32BufferAttribute(dye,3));lips.setIndex(faces)
   const mouth=new T.Mesh(lips,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));mouth.frustumCulled=false
   const extras=[ball,lost,pin,shoe,cloth,air,mouth,soft.skin];f.base=ground;f.group.add(...extras)
   const eye=V(),goal=V(),hands=[V(),V()],elbow=V(),from=V(),middle=V(),aim=Q(),p=V();let open=.25
   f.step=dt=>{
     const own=guest(f,dt),t=f.still?0:own.clock,near=own.near,joy=f.part==='joy'?1:0
     placeOf(f,f.bone.head,spot,aim);middle.set(0,top,0).applyQuaternion(aim).add(spot)
     const {lumps,arms}=soft,breath=sin(t*1.7),hello=near*smooth(own.since,.1,.6)*(1-smooth(own.since,2.4,3.1))
     lumps[0].set(0,ground+.09,0,.55-.012*breath);lumps[1].set(middle.x*.4,ground+.37+.01*breath,middle.z*.4,.42-.006*breath);lumps[2].set(middle.x,middle.y,middle.z,size)
     // The left hand holds up a shoe and the right one rubs it, or waves.
     const rub=sin(t*2.6);hands[1].set(.36,ground+.36+.012*breath,.52)
     hands[0].set(mix(.1+.08*rub,-.66+.07*sin(own.clock*7),hello),ground+mix(.52+.012*cos(t*5.2),.98,hello),mix(.58,.3,hello))
     for(const [k,hand] of hands.entries()){
       const s=k?1:-1;from.set(lumps[1].x+s*.32,ground+.5,.1);elbow.lerpVectors(from,hand,.5);elbow.x+=s*mix(k?.34:.5,.2,k?0:hello);elbow.y-=mix(.12,.2,k?0:hello)
       for(let i=0;i<=links;i++){const q=i/links;p.copy(from).multiplyScalar((1-q)**2).addScaledVector(elbow,2*q*(1-q)).addScaledVector(hand,q*q);arms[k*(links+1)+i].set(p.x,p.y,p.z,[.14,.09,.078,.115][i])}
     }
     soft.clock.value=t
     shoe.position.copy(hands[1]).add(way.set(-.08,.07,.02));shoe.rotation.set(.35,-1.2+.1*sin(t*.7),.05)
     cloth.position.copy(hands[0]).add(way.set(0,mix(-.055,.02,hello),mix(.03,.1,hello)));cloth.rotation.set(mix(.5,1.5,hello),t*0,.15*rub)
     for(const [i,[m,x,y,z]] of inside.entries()){m.position.set(x+lumps[1].x+.03*sin(t*.5+i*2),ground+y+.035*sin(t*.7+i*1.7),z+.02*cos(t*.4+i));m.rotation.set(.35*sin(t*.31+i)+(i===2?.3:.1),i===1?.9+.5*sin(t*.2):.6*sin(t*.27+i*2),(i===2?.5:.15)+.25*sin(t*.37+i*3))}
     for(let i=0;i<air.count;i++){const q=(t*(.07+.013*(i%4))+i*.37)%1,k=(.012+.007*(i%3))*sin(q*PI)**.5;matrix.makeScale(k,k,k).setPosition(lerpX(q)+.2*sin(i*2.4)*(1-.3*q)+.015*sin(t*2+i),ground+.1+1.0*q,.2*cos(i*2.4)*(1-.3*q));air.setMatrixAt(i,matrix)}
     air.instanceMatrix.needsUpdate=true
     // Smiling, wide when it is glad, and chattering while it says hello.
     open=glide(open,max(joy,near*(own.since<2.6?.55+.45*sin(own.clock*13):.3),.12),dt,16)
     for(let i=0;i<=deep;i++)for(let j=0;j<=wide;j++){
       const u=j/wide*2-1,edge=max(0,1-u*u)**.5,y=-.15+.065*u*u-(.014+.11*open)*edge*(i/deep);p.set(u*.175,y,.36).multiplyScalar(B.head).applyQuaternion(aim).add(middle);soft.lay(p,.007).toArray(dots,(i*(wide+1)+j)*3)
     }
     lips.attributes.position.needsUpdate=true
     const busy=smooth(t%8,5,5.4)*(1-smooth(t%8,7.2,7.6));goal.set(1.6*sin(t*.31),ground+.7,3).lerp(shoe.position,busy);eye.copy(own.at);if(own.since>1.2&&own.since<2.3)eye.set(own.at.x,ground-1,own.at.z);goal.lerp(eye,near)
     for(const side of sides)glance(f,side,goal,.9)
     function lerpX(q){return mix(0,middle.x,q)}
   }
   return extras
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
export const staff={Blob,Spider}

// What they say: Gloop when you walk up, and Webster over each snack.
export const greetings=['Gloop: Need a hand? I grow my own.','Gloop: Size nine? In here somewhere!','Gloop: Everything in me is for sale!','Gloop: Only digested once. Like new.']
export const orders={
 'Strawberry shake':'Strawberry shake! Leg four shook it.',Popcorn:'Popcorn! Popped by a passing comet.','Blue slush':'Blue slush! Fresh from Neptune.',
 'Hot dog':'Hot dog! One light year long.',Donut:'Donut! The black hole is free.','Slice of pizza':'Pizza! Eight legs, zero drops.'
}
