// Poses and dances. Each one turns the joints of a figure at time t in seconds.
// Bowlers face +z. A negative x turn swings an arm forward, and `out` raises it
// to the side.
const sin=Math.sin,cos=Math.cos,PI=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Snap to a pose and hold it, for sharp moves.
const snap=(t,hold=.35)=>{const i=Math.floor(t);return i+ease((t-i)/hold)}
const wave=t=>.5-.5*cos(t*2*PI)

export function rest(f){
 for(const [n,b] of Object.entries(f.bone)){b.position.set(...f.rest[n]);b.rotation.set(0,0,0);b.scale.set(1,1,1)}
}
function arm(f,side,swing=0,out=0,bend=0,twist=0){
 const s=side==='R'?-1:1
 f.bone['arm'+side].rotation.set(-swing,twist*s,out*s)
 f.bone['elbow'+side].rotation.set(-bend,0,0)
}
// A hand resting on the hip, elbow out.
function hip(f,side){
 const s=side==='R'?-1:1
 f.bone['arm'+side].rotation.set(.3,0,.72*s)
 f.bone['elbow'+side].rotation.set(-.35,0,-1.75*s)
}
function leg(f,side,swing=0,out=0,bend=0,foot=swing-bend){
 const s=side==='R'?-1:1
 f.bone['leg'+side].rotation.set(-swing,0,out*s)
 f.bone['knee'+side].rotation.x=bend
 f.bone['ankle'+side].rotation.set(foot,0,-out*s)
}
// Bend both knees and lower the body to match.
function squat(f,depth,out=0){
 const a=Math.min(1.1,depth),half=f.hip*.5
 f.bone.hips.position.y-=2*half*(1-cos(a))
 for(const side of ['R','L'])leg(f,side,a,out,2*a,0)
 for(const side of ['R','L'])f.bone['ankle'+side].rotation.x=-a
}
function life(f,t,seed=0){
 const k=(t+seed*1.7)%3.7
 if(k<.13)f.bone.eyes.scale.y=Math.max(.06,Math.abs(k-.065)/.065)
 f.bone.dangle.rotation.x+=.05*sin(t*2.6+seed);f.bone.dangle.rotation.z+=.045*sin(t*2+seed)
 if(f.look.hat==='Propeller')f.bone.dangle.rotation.set(0,t*7,0)
 f.bone.tail.rotation.set(.1*sin(t*1.7),.35*sin(t*2.3+seed),.2*sin(t*1.6))
}
const shout=(f,open)=>f.bone.mouth.scale.set(1+.1*open,1+.45*open,1)

function idle(f,t,{seed=0,ball=false,hand=1}={}){
 const {bone}=f,sway=sin(t*1.1+seed)
 bone.hips.position.x=.022*sway;bone.hips.rotation.z=-.025*sway
 bone.legR.rotation.z=bone.legL.rotation.z=.025*sway
 bone.legR.rotation.z-=.07;bone.legL.rotation.z+=.07
 bone.chest.rotation.x=.018*sin(t*2.1+seed);bone.chest.scale.setScalar(1+.008*sin(t*2.1+seed))
 bone.head.rotation.set(.03*sin(t*.9+seed),.16*sin(t*.47+seed*2),.05*sin(t*.7+seed))
 const main=hand>0?'R':'L',free=hand>0?'L':'R'
 if(ball)arm(f,main,.1,.2,1.5+.03*sway)
 else arm(f,main,.05*sin(t*1.3+seed),.17,.22)
 // The other hand rests on the hip.
 hip(f,free)
}
const dances={
 Disco(f,t){
   const b=t*2,side=Math.floor(b/4)%2?-1:1,up=snap(b)%2,beat=wave(b/2)
   const hit=up<=1?up:2-up
   squat(f,.12+.2*beat,.13)
   f.bone.hips.position.x=.07*side*sin(b*PI);f.bone.hips.rotation.y=.25*side*sin(b*PI)
   const [a,o]=side>0?['R','L']:['L','R']
   arm(f,a,mix(.5,2.9,hit),mix(-.55,.52,hit),.12);hip(f,o)
   f.bone.chest.rotation.z=side*mix(.12,-.16,hit);f.bone.head.rotation.set(mix(.25,-.22,hit),side*mix(.35,-.5,hit),0);shout(f,hit)
 },
 Robot(f,t){
   const b=t*2.4,s=snap(b,.16),i=Math.floor(s),k=s-i
   const pose=n=>[[1.57,.05,0,.05,1.57,.05,1.57,.35],[0,1.45,1.57,.6,0,1.45,0,-.35],[1.57,.05,1.57,-.2,.0,1.45,1.57,.0],[.1,1.45,0,.5,1.57,0,0,.5]][((n%4)+4)%4]
   const p=pose(i).map((v,j)=>mix(v,pose(i+1)[j],k)),shake=.012*sin(t*55)*(1-k)*(k<.02?1:0)
   squat(f,.1+.08*(i%2),.1)
   f.bone.armR.rotation.set(-p[0]-shake,0,-p[1]);f.bone.elbowR.rotation.set(-p[2],0,0)
   f.bone.armL.rotation.set(-p[4]+shake,0,p[5]);f.bone.elbowL.rotation.set(-p[6],0,0)
   f.bone.chest.rotation.y=p[7]*.9;f.bone.head.rotation.y=-p[7]*1.6;f.bone.head.rotation.z=p[3]*.25
 },
 'Air guitar'(f,t){
   const b=t*2.1,strum=sin(b*2*PI),lean=wave(b/4)
   squat(f,.34+.08*wave(b),.3)
   f.bone.chest.rotation.set(-.12-.22*lean,-.22,.1);f.bone.head.rotation.set(.12+.32*wave(b*1)-.25*lean,.12,.1*strum)
   arm(f,'R',.42+.24*strum,.16,1.25,.75);arm(f,'L',.9,.66+.08*sin(b*3),1.05+.13*sin(b*5),.1)
   f.bone.legR.rotation.y=.12*strum;shout(f,lean)
 },
 Flex(f,t){
   const b=t*1.15,s=snap(b,.3),i=Math.floor(s),k=s-i,pump=.09*Math.max(0,sin(t*9))
   const poses=[[.05,1.52,2.15,0],[.6,.5,1.35,.5],[.05,1.52,2.15,-.3]],p=poses[i%3].map((v,j)=>mix(v,poses[(i+1)%3][j],k))
   squat(f,.16+.05*wave(t*2),.2)
   for(const side of ['R','L']){
     // Upper arms out, forearms up.
     const o=side==='R'?-1:1,up=p[1]>1?1:p[1]/1.52
     f.bone['arm'+side].rotation.set(-p[0]-mix(.0,.0,up),0,o*p[1]);f.bone['elbow'+side].rotation.set(mix(-1.3,0,ease((p[1]-.5)/1)),0,o*mix(-.7,p[2]+pump,ease((p[1]-.5)/1)))
   }
   f.bone.chest.rotation.set(-.08,p[3]*.7,0);f.bone.head.rotation.set(-.05,p[3]*-1.1+.3*sin(t*2),0);f.bone.chest.scale.setScalar(1+pump*.3)
 },
 Spin(f,t){
   const b=(t/2.1)%1,turn=ease((b-.16)/.5),jump=Math.max(0,sin((b-.16)/.5*PI)),land=ease((b-.66)/.1)
   squat(f,b<.16?.5*ease(b/.16):.5*(1-ease((b-.16)/.08))+.3*land*(1-ease((b-.85)/.15)),.12+.1*land)
   if(b>.16&&b<.66)f.bone.hips.position.y+=.3*jump
   f.bone.hips.rotation.y=turn*PI*4
   const tuck=Math.min(1,jump*2)
   arm(f,'R',mix(.2,1.1,tuck),mix(.3,.2,tuck)+land*2.1,mix(.4,2,tuck)*(1-land)+.1);arm(f,'L',mix(.2,1.1,tuck),mix(.3,.2,tuck)+land*2.1,mix(.4,2,tuck)*(1-land)+.1)
   f.bone.head.rotation.x=-.2*land;shout(f,land);f.bone.dangle.rotation.x=.5*jump
 },
 Shuffle(f,t){
   const b=t*2.1,s=sin(b*PI),c=Math.abs(sin(b*PI))
   f.bone.hips.position.x=.2*sin(b*PI/2);f.bone.hips.position.y+=.055*c
   f.bone.hips.rotation.set(.05,.3*s,-.05*s)
   leg(f,'R',Math.max(0,s)*.75,.1,Math.max(0,s)*1.15);leg(f,'L',Math.max(0,-s)*.75,.1,Math.max(0,-s)*1.15)
   arm(f,'R',.75-.75*s,.32,1.6);arm(f,'L',.75+.75*s,.32,1.6)
   f.bone.chest.rotation.set(.08,-.42*s,.05*s);f.bone.head.rotation.set(.1*c,.2*s,.12*s)
 }
}
const others={
 // Bend down to the ball return with both hands. `reach` runs from 0 to 1.
 Reach(f,t,{reach=1}={}){
   squat(f,.32*reach,.12)
   f.bone.chest.rotation.x=.62*reach;f.bone.head.rotation.x=.05*reach
   for(const side of ['R','L'])arm(f,side,mix(.55,.95,reach),.02,mix(1.2,.15,reach))
 },
 // Body english: leaning to steer a ball that has already gone.
 Watch(f,t,{lean=0}={}){
   const k=ease(t/.5),side=k*lean,bob=.05*sin(t*9)
   squat(f,.2*k+bob*k,.12)
   f.bone.chest.rotation.set(.16*k,0,-.42*side);f.bone.head.rotation.set(-.1*k,0,-.2*side)
   f.bone.hips.position.x+=.1*side
   for(const [name,s] of [['R',-1],['L',1]])arm(f,name,.75*k,.3+.75*k*Math.max(0,s*side)+.1*k,1.1*k)
   shout(f,.25*k)
 },
 // A new turn: step up, wave, then settle with fists ready.
 Ready(f,t){
   const wave=ease(t/.3)*(1-ease((t-1.15)/.3)),set=ease((t-1.15)/.35),hop=Math.max(0,sin(Math.min(1,t/.42)*PI))
   squat(f,.1+.12*set,.1);f.bone.hips.position.y+=.09*hop
   arm(f,'R',mix(.1,.35,wave)+.75*set,.15+2.35*wave+.12*set,.25+.35*wave+1.45*set+.28*wave*sin(t*15))
   if(set<.5)hip(f,'L');else arm(f,'L',.85*set,.27,1.7*set)
   f.bone.chest.rotation.set(.04*set,.12*wave,0);f.bone.head.rotation.set(-.06*wave+.06*set,.08*sin(t*2),-.12*wave);shout(f,.5*wave)
 },
 // On the bench behind the approach, hands on knees and feet swinging.
 Sit(f,t,{seed=0}={}){
   f.bone.hips.position.y=.79
   for(const side of ['R','L']){leg(f,side,1.45,.12,1.4+.12*sin(t*2.2+seed+(side==='R'?0:2)),0);arm(f,side,.62,.1,.45)}
   f.bone.chest.rotation.x=.1+.02*sin(t*1.9+seed);f.bone.head.rotation.set(-.08,.3*sin(t*.5+seed*2),.06*sin(t*.8+seed))
 },
 // Shoulders drop, then a hand covers the eyes.
 Gutter(f,t){
   const a=ease(t/.5),b=ease((t-.65)/.4)
   squat(f,.16*a,.06);f.bone.chest.rotation.x=.34*a;f.bone.head.rotation.set(.38*a,.16*b*sin(t*4.2),0)
   arm(f,'L',.42*a,.05,.12);arm(f,'R',mix(.4*a,1.75,b),mix(.05,-.18,b),mix(.12,1.95,b),.12*b)
   f.bone.eyes.scale.y=1-.8*a;f.bone.mouth.scale.set(1-.35*a,1-.5*a,1)
 },
 Clap(f,t,{seed=0}={}){
   const b=t*2.2+seed*.3,c=wave(b)
   squat(f,.06+.12*wave(b),.1)
   for(const side of ['R','L'])arm(f,side,.95,mix(-.12,.4,c),1.15,-.3)
   f.bone.head.rotation.set(-.08+.06*c,.15*sin(t+seed),.08*sin(b*PI));shout(f,.6)
 },
 Cheer(f,t,{seed=0}={}){
   const b=t*2+seed*.37,c=Math.abs(sin(b*PI))
   f.bone.hips.position.y+=.11*c;leg(f,'R',.25*c,.1,.45*c);leg(f,'L',.25*c,.1,.45*c)
   for(const side of ['R','L'])arm(f,side,.15,2.35+.35*sin(b*PI*2+(side==='R'?1:0)),.3)
   f.bone.head.rotation.set(-.18,.15*sin(t*2+seed),0);shout(f,1)
 }
}
export function act(f,move,t,options={}){
 rest(f)
 const dance=dances[move]??others[move]
 if(!dance)idle(f,t,options)
 else dance(f,t,options)
 life(f,t,options.seed)
}
// A plain walk, with the ball held at the hip once it is picked up.
export function walk(f,stride,t,{ball=false,hand=1,seed}={}){
 if(!ball){deliver(f,{stride,crouch:0,back:0,through:0,recover:0,t,seed,hand});return}
 act(f,'idle',t,{ball,hand,seed})
 for(const [side,s] of [['R',1],['L',-1]]){const a=s*stride*1.3;leg(f,side,a,.03,Math.max(0,-a)*.9+.1)}
}
// The walk, slide and swing of a throw, for bowlers on other lanes.
export function deliver(f,{stride,crouch,back,through,recover,t,seed,hand=1}){
 rest(f)
 const {bone}=f
 squat(f,.62*crouch)
 if(crouch<.02)for(const [side,s] of [['R',1],['L',-1]]){const a=s*stride*1.3;leg(f,side,a,.03,Math.max(0,-a)*.9+.1)}
 else{leg(f,'L',.95*crouch-stride,.02,1.25*crouch);leg(f,'R',-.62*crouch+stride,.18*crouch,.55*crouch,-.5*crouch);bone.legR.rotation.y=.4*crouch}
 bone.chest.rotation.set(.5*crouch+.05,.12*stride,.0);bone.head.rotation.set(-.42*crouch,0,0)
 // Backswing, then through to a high finish.
 const swing=-stride*.7-1.25*back+3.3*through-2.05*recover
 arm(f,hand>0?'R':'L',swing,.12,.16+.5*Math.max(0,through-recover))
 arm(f,hand>0?'L':'R',stride*.7+.25*crouch,.16+1.05*crouch,.35)
 life(f,t,seed)
}
// TV cameras share the phone's release clock. At follow=.52 the ball
// leaves the hands and the existing simulation takes over.
export function approachPose(f,{follow,wind,granny,busy,hand,t,seed}){
 const p=Math.sqrt(Math.min(1,follow/.52)),finish=ease((follow-.52)/.42)
 if(!granny){
   if(!busy)act(f,'idle',t,{seed,hand,ball:true})
   else deliver(f,{stride:.3*sin(p*2*PI),crouch:ease((p-.35)/.65),back:wind,through:ease((p-.66)/.6)+.36*finish,recover:0,t,seed,hand})
   return
 }
 // Plant both feet, rock the ball between the knees and follow through.
 rest(f)
 const dip=.45+.42*p-.3*finish,spread=.45
 squat(f,dip,spread)
 f.bone.hips.position.y-=f.hip*cos(dip)*(1-cos(spread))
 f.bone.chest.rotation.x=.55+.44*p-.5*finish
 f.bone.head.rotation.x=-f.bone.chest.rotation.x*.8
 for(const side of ['R','L']){
   const outward=side==='R'?-1:1
   f.bone['leg'+side].position.x+=.09*outward
   arm(f,side,.77-.94*wind+.23*p+1.05*finish,-(f.reach-.13)/.63,.2)
 }
 life(f,t,seed)
}
export function heldBall(f,hand,granny,out){
 const elbow=f.bone[hand>0?'elbowR':'elbowL']
 out.set(...f.grip)
 if(granny)out.y+=.13
 elbow.localToWorld(out)
 if(granny)out.x=f.group.position.x
 return out
}
// Glide toward each new pose, so that switching moves never jumps.
export function soften(f,dt,rate=13){
 const k=1-Math.exp(-dt*rate)
 for(const b of Object.values(f.bone)){
   const last=b.userData
   if(last.q){b.quaternion.copy(last.q.slerp(b.quaternion,k));b.position.copy(last.p.lerp(b.position,k))}
   else{last.q=b.quaternion.clone();last.p=b.position.clone()}
 }
}
