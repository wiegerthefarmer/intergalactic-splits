// The celebrations. Each one on sale in the pro shop is a set of three routines
// that share a theme: the one in its picture, then two of its `encores`.
// A routine gets `t`, the seconds since it began, and lasts `span` of them.
import {sides,outward} from './limbs.js'
import {sin,cos,PI,mix,ease,snap,wave,squat,arm,hip,leg,curl,shout,hang} from './poses.js'

export const span=2.2
// 0 before a, 1 after b, and an arch from 0 up to 1 and back between them.
const from=(t,a,b)=>ease((t-a)/(b-a)),arch=(t,a,b)=>t<=a||t>=b?0:sin((t-a)/(b-a)*PI)
const other=side=>side==='R'?'L':'R'
// Off the floor by h, with the soles still level.
function hop(f,h,pitch=.5){
 f.bone.hips.position.y+=h
 for(const side of sides)if(f.feet[side])Object.assign(f.feet[side],{y:h,pitch:Math.min(1,h*8)*pitch})
}
const fists=f=>{for(const side of sides)curl(f,side,1.45)}
// How high the hips are over feet that trail behind straight or folded legs: the
// thighs `lean` forward, and the shins and toes turn back by `shin` and `toe`.
function above(f,lean,shin,toe){
 const thigh=-f.rest.kneeR[1],calf=-f.rest.ankleR[1]
 return thigh*cos(lean)-f.rest.legR[1]+Math.max(.1,calf*cos(shin)+Math.max(.1,.1*cos(toe)+.31*sin(Math.min(toe,PI))))
}
// Down on both knees, `lean` further back than upright, with the shins behind.
function kneel(f,k,lean=.3){
 if(k<.02)return
 const bend=lean+PI/2+.16,foot=1.3
 // A little high on the way, because the shins arrive after the hips.
 f.bone.hips.position.y=Math.min(f.bone.hips.position.y+.06*k,above(f,lean*k,(bend-lean)*k,(bend-lean)*k+foot*k*k)+.3*k*(1-k))
 for(const side of sides)leg(f,side,lean*k,.28*k,bend*k,foot*k*k)
}
// The moment of each move that makes its picture in the pro shop.
export const posing={Disco:.35,Robot:.8,'Air guitar':1.2,Flex:1.6,Spin:1.6,Shuffle:.35,'Power punch':.58,'Drum solo':.5,'Moon bounce':.4,Surf:1.3,Windmill:.6,'Victory march':.6}
// The first routine of each set comes in three variations, `v`.
const classics={
 'Power punch'(f,t,v){
   const beat=t*2.6,s=sin(beat*PI),rise=wave(beat)
   for(const side of sides)curl(f,side,1.4)
   squat(f,.2+.22*rise,.21)
   f.bone.chest.rotation.y=.42*s
   for(const side of ['R','L']){
     const hit=Math.max(0,side==='R'?s:-s)
     arm(f,side,.52+hit*[1.06,1.88,.84][v],.17+hit*(v===2?.76:0),1.94-1.8*hit)
   }
   f.bone.head.rotation.y=-.32*s
   shout(f,rise)
 },
 'Drum solo'(f,t,v){
   const beat=t*[3,4,2][v],s=sin(beat*PI)
   for(const side of sides)curl(f,side,1.2)
   squat(f,.24+.15*wave(beat),.15)
   for(const side of ['R','L']){
     const lift=v===2?wave(beat):.5+.5*(side==='R'?s:-s)
     arm(f,side,.65+lift*(v===2?1.48:.46),.25+(v===1?.42:0),.32+lift*.95)
   }
   f.bone.chest.rotation.set(.2,.28*s,0)
   f.bone.head.rotation.x=.3*wave(beat)
 },
 'Moon bounce'(f,t,v){
   const b=(t*1.25)%1,h=Math.max(0,1-((b-.5)/.32)**2)
   squat(f,.43*(1-ease(Math.min(b,1-b)/.18)),.1)
   f.bone.hips.position.y+=.27*h;f.steps=true
   for(const side of ['R','L']){
     const single=v===1&&side==='L'
     arm(f,side,.24+(single?0:2.5*h),.25+(v===2?1.32*h:0),.24)
     if(h>0)leg(f,side,single?.84*h:.18*h,v===2?.42*h:.1,.94*h)
   }
   shout(f,h)
 },
 Surf(f,t,v){
   const sway=sin(t*3.6),tilt=v===1?-sway:sway
   squat(f,.36+.17*sway,.26)
   f.bone.hips.position.x=.12*tilt
   f.bone.chest.rotation.set(v===2?.35:.09,.48*tilt,-.24*tilt)
   f.bone.head.rotation.y=-.58*tilt
   arm(f,'R',.18,1.4+.44*tilt,v===1?1.2:.18)
   arm(f,'L',.18,1.4-.44*tilt,v===2?1.2:.18)
 },
 Windmill(f,t,v){
   const a=t*5*(v===1?-1:1)
   squat(f,.17+.12*wave(t*1.6),.14)
   for(const side of ['R','L']){
     const b=a+(v!==2&&side==='L'?PI:0)
     arm(f,side,1.2+1.64*cos(b),.76+.55*sin(b),.25)
   }
   f.bone.chest.rotation.y=.34*sin(a)
   f.bone.head.rotation.z=.15*cos(a)
 },
 'Victory march'(f,t,v){
   const s=sin(t*PI*2.5),long=f.hip-.15
   squat(f,.12+.1*(1-Math.abs(s)),.03)
   for(const side of ['R','L']){
     const k=side==='R'?s:-s,lift=Math.max(0,k)
     Object.assign(f.feet[side],{y:long*(v===1?.3:.48)*lift,z:long*(v===1?.55:.3)*lift,pitch:v===1?-.2*lift:.45*lift})
     arm(f,side,v===2?2.32-.4*k:.6-k,.23,v===2?.28:1.02)
   }
   f.bone.hips.position.x=.05*s;f.bone.hips.rotation.z=.06*s
   f.bone.chest.rotation.set(-.06,.21*s,-.08*s)
   f.bone.head.rotation.x=-.08
 },
 Disco(f,t,v){
   const b=t*2,side=(Math.floor(b/4)+v)%2?-1:1,up=snap(b)%2,beat=wave(b/2)
   const hit=up<=1?up:2-up
   squat(f,.12+.2*beat,.13)
   f.bone.hips.position.x=.07*side*sin(b*PI);f.bone.hips.rotation.y=.25*side*sin(b*PI)
   const [a,o]=side>0?['R','L']:['L','R']
   arm(f,a,mix(.5,2.9,hit),mix(-.55,.52,hit),.12);if(v===2)arm(f,o,2.5-hit*2,.48,.2);else hip(f,o)
   f.bone.chest.rotation.z=side*mix(.12,-.16,hit);f.bone.head.rotation.set(mix(.25,-.22,hit),side*mix(.35,-.5,hit),0);shout(f,hit)
 },
 Robot(f,t,v){
   const b=t*2.4,s=snap(b+v,[.16,.32,.09][v]),i=Math.floor(s),k=s-i
   const pose=n=>[[1.57,.05,0,.05,1.57,.05,1.57,.35],[0,1.45,1.57,.6,0,1.45,0,-.35],[1.57,.05,1.57,-.2,.0,1.45,1.57,.0],[.1,1.45,0,.5,1.57,0,0,.5]][((n%4)+4)%4]
   const p=pose(i).map((v,j)=>mix(v,pose(i+1)[j],k)),shake=.012*sin(t*55)*(1-k)*(k<.02?1:0)
   squat(f,.1+.08*(i%2),.1)
   f.bone.armR.rotation.set(-p[0]-shake,0,-p[1]);f.bone.elbowR.rotation.set(-p[2],0,0)
   f.bone.armL.rotation.set(-p[4]+shake,0,p[5]);f.bone.elbowL.rotation.set(-p[6],0,0)
   f.bone.chest.rotation.y=p[7]*.9;f.bone.head.rotation.y=-p[7]*1.6;f.bone.head.rotation.z=p[3]*.25
 },
 'Air guitar'(f,t,v){
   const b=t*2.1,strum=sin(b*2*PI),lean=wave(b/4)
   squat(f,.34+.08*wave(b),.3)
   f.bone.chest.rotation.set(-.12-.22*lean,-.22,.1);f.bone.head.rotation.set(.12+.32*wave(b*1)-.25*lean,.12,.1*strum)
   arm(f,'R',.42+[.24,.42,.16][v]*strum,.16,1.25,.75);arm(f,'L',[.9,1.52,.52][v],.66+.08*sin(b*3),1.05+.13*sin(b*5),.1)
   f.bone.legR.rotation.y=.12*strum;shout(f,lean)
 },
 Flex(f,t,v){
   const b=t*1.15,s=snap(b+v,.3),i=Math.floor(s),k=s-i,pump=.09*Math.max(0,sin(t*9))
   const poses=[[.05,1.52,2.15,0],[.6,.5,1.35,.5],[.05,1.52,2.15,-.3]],p=poses[i%3].map((v,j)=>mix(v,poses[(i+1)%3][j],k))
   squat(f,.16+.05*wave(t*2),.2)
   for(const side of ['R','L']){
     // Upper arms out, forearms up, fists closed.
   for(const side of sides)curl(f,side,1.45)
     const o=side==='R'?-1:1,up=p[1]>1?1:p[1]/1.52
     f.bone['arm'+side].rotation.set(-p[0]-mix(.0,.0,up),0,o*p[1]);f.bone['elbow'+side].rotation.set(mix(-1.3,0,ease((p[1]-.5)/1)),0,o*mix(-.7,p[2]+pump,ease((p[1]-.5)/1)))
   }
   f.bone.chest.rotation.set(-.08,p[3]*.7,0);f.bone.head.rotation.set(-.05,p[3]*-1.1+.3*sin(t*2),0);f.bone.chest.scale.setScalar(1+pump*.3)
 },
 Spin(f,t,v){
   const b=(t/2.1)%1,turn=ease((b-.16)/.5),jump=Math.max(0,sin((b-.16)/.5*PI)),land=ease((b-.66)/.1)
   squat(f,b<.16?.5*ease(b/.16):.5*(1-ease((b-.16)/.08))+.3*land*(1-ease((b-.85)/.15)),.12+.1*land)
   if(b>.16&&b<.66)f.bone.hips.position.y+=.3*jump
   f.bone.hips.rotation.y=turn*PI*[4,-4,2][v]
   // The feet go round with the body.
   if(turn>0&&turn<1)for(const side of sides){const a=f.bone.hips.rotation.y,o=f.feet[side].x;Object.assign(f.feet[side],{x:o*cos(a),z:-o*sin(a),yaw:a,pitch:.7*jump,y:.3*jump})}
   const tuck=Math.min(1,jump*2)
   arm(f,'R',mix(.2,1.1,tuck),mix(.3,.2,tuck)+land*2.1,mix(.4,2,tuck)*(1-land)+.1);arm(f,'L',mix(.2,1.1,tuck),mix(.3,.2,tuck)+land*2.1,mix(.4,2,tuck)*(1-land)+.1)
   f.bone.head.rotation.x=-.2*land;shout(f,land);f.bone.dangle.rotation.x=.5*jump
 },
 Shuffle(f,t,v){
   const b=t*2.1,s=sin(b*PI),c=Math.abs(sin(b*PI))
   squat(f,.26-.16*c,.1);f.bone.hips.position.x=[.12,-.1,.07][v]*sin(b*PI/2)
   f.bone.hips.rotation.set(.05,.3*s,-.05*s)
   for(const side of sides){const up=Math.max(0,side==='R'?s:-s);Object.assign(f.feet[side],{y:.17*up,z:.2*up,x:f.feet[side].x+f.bone.hips.position.x*.8*up,pitch:.3*up})}
   arm(f,'R',(v===2?1.8:.75)-.75*s,.32,1.6);arm(f,'L',.75+.75*s,.32,1.6)
   f.bone.chest.rotation.set(.08,-.42*s,.05*s);f.bone.head.rotation.set(.1*c,.2*s,.12*s)
 }
}
const encores={
 Disco:[
  // The hand roll: forearms tumble around each other, down and back up.
  (f,t)=>{
    const a=t*2.7*2*PI,dip=arch(t,.15,1.75),end=from(t,1.65,1.85)
    squat(f,.14+.42*dip,.16);f.bone.hips.position.x=.06*sin(t*2*PI)*(1-end);f.bone.hips.rotation.y=.18*sin(t*PI)
    f.bone.chest.rotation.set(.08+.36*dip-.16*end,0,0);f.bone.head.rotation.set(-.2*dip-.1*end,.2*sin(t*4),0)
    for(const side of sides){
      const b=a+(side==='R'?0:PI);curl(f,side,mix(1.3,.1,end))
      arm(f,side,mix(.62+.3*sin(b),.1,end),mix(.05,1.75,end),mix(1.45+.32*cos(b),.1,end),-.85*(1-end))
    }
    shout(f,Math.max(.35*dip,end))
  },
  // Hitching a ride: the thumb goes over one shoulder, then over the other.
  (f,t)=>{
    const n=Math.floor(t/1.1),u=t-n*1.1,side=n%2?'L':'R',s=outward(side),jab=wave(u/.55)*from(u,0,.2)
    squat(f,.12+.14*wave(u/.55),.16);f.bone.hips.position.x=s*.09*from(u,0,.25);f.bone.hips.rotation.set(0,s*.12,s*-.07)
    f.bone['arm'+side].rotation.set(-.35+.45*jab,0,s*(.75+.45*jab));f.bone['elbow'+side].rotation.set(-.5*(1-jab),0,s*(1.35+.75*jab));curl(f,side,1.45,-.2);hip(f,other(side))
    f.feet[other(side)].pitch=.55*wave(u/.55)
    f.bone.chest.rotation.set(-.05,s*.28*jab,s*-.13);f.bone.head.rotation.set(0,s*(.1+.4*jab),s*-.16*jab);shout(f,.45*jab)
  }],
 Robot:[
  // The battery runs out, then it starts up again one notch at a time.
  (f,t)=>{
    const out=from(t,.12,.6),up=t<1.05?0:Math.min(1,snap((t-1.05)*4.4,.3)/4),low=out*(1-up),sway=.16*sin(t*6)*low,buzz=.014*sin(t*60)*(up>0&&up<1?1:0)
    squat(f,.1+.42*low,.1)
    f.bone.chest.rotation.set(.92*low+buzz,buzz,0);f.bone.head.rotation.set(.62*low,up>0&&up<1?.5*(Math.floor(up*4)%2?1:-1)*(1-up):0,0)
    for(const side of sides){
      arm(f,side,mix(.3,.95+sway,low),.06,mix(1.3,.12,low));curl(f,side,mix(.1,.5,low))
    }
    if(t<.2)f.bone.chest.rotation.y=.05*sin(t*70)
  },
  // Elbows up on strings, forearms ticking like a clock, a quarter turn at a time.
  (f,t)=>{
    const beat=t*2.73,i=Math.floor(beat),turn=[0,-.62,0,.62],tick=snap(beat*2,.4),swing=sin((tick+.5)*PI)
    squat(f,.12+.05*(i%2),.1);f.bone.hips.rotation.y=mix(turn[i%4],turn[(i+1)%4],ease((beat-i)/.25))
    for(const side of sides){
      const s=outward(side);f.bone['arm'+side].rotation.set(0,0,s*1.5);f.bone['elbow'+side].rotation.set(0,0,-s*1.5+.95*swing);curl(f,side,.1)
    }
    f.bone.head.rotation.set(0,0,.24*swing)
  }],
 'Air guitar':[
  // Great circles with the strumming arm, a stamp on each chord, then a split jump.
  (f,t)=>{
    const beat=Math.min(2,t/.72),a=beat*2*PI,hit=wave(beat+.5),jump=arch(t,1.5,2.02),k=Math.min(1,jump*3)
    squat(f,.3+.12*hit*(1-k),.3);f.bone.chest.rotation.set(-.14+.2*hit*(1-k),-.24,.12)
    arm(f,'L',.95,.72,1.05,-.1);curl(f,'L',.9)
    arm(f,'R',.35+a*(1-k)+k*2.7,.3,.15+.35*hit);curl(f,'R',1.2)
    f.bone.head.rotation.set(.32*hit-.3*jump,.12,0)
    if(k>0){f.bone.hips.position.y+=.36*jump+.1*k;leg(f,'R',1.15*k,.2,.3*k);leg(f,'L',-.75*k,.2,.7*k)}
    shout(f,Math.max(.3*hit,jump))
  },
  // Down on the knees and leaning right back for the solo.
  (f,t)=>{
    const k=from(t,.1,.42)*(1-from(t,1.84,2.14)),fast=sin(t*34),wail=arch(t,.5,1.95)
    squat(f,.2*(1-k),.15);kneel(f,k,.42)
    f.bone.hips.position.z+=.22*from(t,.15,.9)*k-.1*k;f.bone.hips.rotation.x=-.12*k
    f.bone.chest.rotation.set(-.3*k-.16*wail,-.2,.1*sin(t*5));f.bone.head.rotation.set(-.22*wail,.12*sin(t*3),.14*sin(t*5))
    arm(f,'R',.45+.1*fast,.22,1.35,-.75);arm(f,'L',1.05+.3*sin(t*4.3),.62+.1*sin(t*4.3),1.15+.1*fast,.1);curl(f,'L',.9+.3*fast);curl(f,'R',1.2)
    shout(f,.25+.75*wail)
  }],
 Flex:[
  // Hunched forward, fists together, everything tensed. Twice.
  (f,t)=>{
    const u=t%1.1,k=from(u,.12,.34),tense=k*(.5+.5*sin(t*52))*.03,open=1-k
    fists(f);squat(f,.16+.24*k,.24)
    f.bone.chest.rotation.set(-.14*open+.42*k,(t>1.1?-.2:.2)*k,tense);f.bone.chest.scale.setScalar(1+.035*k+tense)
    for(const side of sides)arm(f,side,mix(.1,.72,k)+tense,mix(1.35,.42,k),mix(.5,1.42,k),-.95*k)
    f.bone.head.rotation.set(-.1*open-.12*k,.16*sin(t*24)*k,0);shout(f,.95*k)
  },
  // Look at this one. And this one.
  (f,t)=>{
    const n=Math.floor(t/1.1),u=t-n*1.1,side=n%2?'L':'R',o=other(side),s=outward(side),k=from(u,0,.24),pump=.16*Math.max(0,sin(u*16))*k,kiss=arch(u,.62,1.05)
    fists(f);squat(f,.14+.05*pump,.2);f.bone.hips.position.x=s*-.05*k;f.bone.hips.rotation.y=s*-.18*k
    f.bone['arm'+side].rotation.set(-.12,0,s*mix(.3,1.5,k));f.bone['elbow'+side].rotation.set(0,0,s*mix(.3,2.1+pump,k))
    arm(f,o,1.45*k,-.2*k,.85*k,-.75*k);curl(f,o,.9);f.bone['fingers'+o].rotation.z*=.2
    f.bone.chest.rotation.set(0,s*.2*k,s*-.08*k);f.bone.head.rotation.set(.1*kiss,s*(.75*k+.25*kiss),s*-.22*kiss);shout(f,.3*k*(1-kiss))
  }],
 Spin:[
  // Two slow turns on one foot, the other tucked against the knee.
  (f,t)=>{
    const wind=arch(t,0,.42),k=from(t,.32,.52)*(1-from(t,1.62,1.82)),a=ease((t-.34)/1.36)*4*PI,end=from(t,1.68,1.86)
    squat(f,.16+.3*wind+.18*arch(t,1.64,2),.12);f.bone.hips.rotation.y=-.45*wind+a;f.bone.hips.position.y+=.07*k
    if(a>.01&&a<4*PI-.01){
      f.feet.R={x:mix(-f.stance,0,k),yaw:a,pitch:.65*k}
      leg(f,'L',1.05*k,.55*k,1.85*k,.7*k)
    }
    for(const side of sides){const up=side==='R'?1:.75;arm(f,side,mix(.25,.5,k)*(1-end),mix(.75+.5*wind,2.35*up,k)+end*.55,mix(.2,.55,k)*(1-end));curl(f,side,.12)}
    f.bone.head.rotation.set(-.16*k-.1*end,0,0);shout(f,Math.max(.3*k,end))
  },
  // A backflip.
  (f,t)=>{
    const load=arch(t,.05,.62),fly=Math.max(0,Math.min(1,(t-.5)/.78)),up=arch(t,.5,1.28),land=arch(t,1.24,1.62),end=from(t,1.45,1.7)
    const clear=Math.max(.5,f.height-2*f.hip+.2),tuck=ease((fly-.08)/.22)*(1-ease((fly-.68)/.24))
    squat(f,.1+.6*load*(1-Math.min(1,up*4))+.5*land,.12+.08*land)
    if(fly>0&&fly<1){
      f.quick=true;f.bone.hips.position.y+=clear*up**.8;f.bone.hips.rotation.x=-2*PI*ease(mix(fly,ease(fly),.3))
      for(const side of sides)leg(f,side,1.75*tuck+.1,.14,1.9*tuck+.1,.4)
    }
    f.bone.chest.rotation.x=.45*load*(fly>0?0:1)+.4*tuck+.2*land;f.bone.head.rotation.x=.25*tuck-.15*end
    for(const side of sides){arm(f,side,mix(mix(-.9*load,2.6,from(t,.42,.58)),1.1,tuck)*(1-end)+.1,.2+2.1*end,1.1*tuck+.1);curl(f,side,mix(1.2,.1,end))}
    shout(f,Math.max(.6*up,end))
  }],
 Shuffle:[
  // A moonwalk from one side to the other.
  (f,t)=>{
    const turn=from(t,0,.25),yaw=1.25*turn,dx=sin(yaw),dz=cos(yaw),step=t*1.9,n=Math.floor(step),u=ease(step-n),go=(.36-.72*Math.min(1,t/span))*turn
    squat(f,.22,.02);f.bone.hips.rotation.y=yaw;f.bone.hips.position.x=dx*go;f.bone.hips.position.z=dz*go
    for(const side of sides){
      const flat=(side==='R')===(n%2===0),off=.17*(flat?1-2*u:2*u-1)*turn,s=outward(side)*f.stance*.8
      f.feet[side]={x:dx*(go+off)+dz*s,z:dz*(go+off)-dx*s,yaw,pitch:flat?0:.85*(1-.5*Math.max(0,u-.75)*4)}
    }
    f.bone.chest.rotation.set(.16,0,0);f.bone.head.rotation.set(.1+.05*sin(t*12),-.45*turn,0)
    arm(f,'R',.35*sin(step*PI),.12,.5);arm(f,'L',mix(-.35*sin(step*PI),1.95,turn),.62*turn,1.75*turn+.3);curl(f,'L',.35);shout(f,.15)
  },
  // Kick steps: a heel out in front on every beat, arms swinging across.
  (f,t)=>{
    const beat=t*2.73,n=Math.floor(beat),u=beat-n,side=n%2?'L':'R',s=outward(side),k=Math.sin(Math.min(1,u)*PI)
    squat(f,.24-.16*k,.06);hop(f,.06*k,.2);f.bone.hips.position.x=-s*.09*k;f.bone.hips.rotation.set(-.1*k,s*.3*k,s*.1*k)
    leg(f,side,1.15*k,.62*k,.08+.5*(1-k),.1*k)
    f.bone.chest.rotation.set(-.12*k,s*.32*k,0);f.bone.head.rotation.set(.04,s*-.12*k,s*.1*k)
    for(const q of sides)arm(f,q,q===side?-.7*k:1.3*k,.25+(q===side?.75:.1)*k,.35);shout(f,.4*k)
  }],
 'Power punch':[
  // Coil up low, then a jumping uppercut. One for each fist.
  (f,t)=>{
    const n=Math.floor(t/1.1),u=t-n*1.1,side=n%2?'L':'R',o=other(side),s=outward(side),coil=from(u,0,.3)*(1-from(u,.36,.5)),up=from(u,.38,.52)*(1-from(u,.86,1.08)),fly=arch(u,.4,.88)
    fists(f);squat(f,.16+.6*coil,.16);hop(f,.34*fly,.9);if(fly>.05)leg(f,o,.75*fly,.12,1.5*fly)
    f.bone.hips.rotation.y=s*(-.3*coil+.25*up);f.bone.chest.rotation.set(.35*coil-.12*up,s*(-.45*coil+.35*up),s*-.1*up)
    arm(f,side,mix(-.35*coil+.3,2.95,up),.12,mix(1.5,.05,up));arm(f,o,.45+.2*coil,.2,1.7)
    f.bone.head.rotation.set(-.32*up+.1*coil,0,0);shout(f,Math.max(.25*coil,up))
  },
  // Yes! The fist comes down as the knee comes up.
  (f,t)=>{
    const u=t/.73,n=Math.floor(u),k=from(u-n,.28,.5)*(1-from(u-n,.84,1)),both=n===2,side=n===1?'L':'R'
    fists(f);squat(f,.12+.12*k,.14);f.bone.hips.rotation.y=both?0:outward(side)*.25*k
    for(const q of sides){
      const active=both||q===side
      if(active)arm(f,q,mix(2.35,.05,k),mix(.3,.28,k),mix(.55,2.05,k));else arm(f,q,.35,.3,1.4)
    }
    if(!both)leg(f,side,1.25*k,.16,1.5*k)
    f.bone.chest.rotation.set(.3*k-.06,both?0:outward(side)*-.2*k,0);f.bone.head.rotation.set(.12*k-.12*(1-k),0,0);shout(f,k)
  }],
 'Drum solo':[
  // Cymbals: wide swings out to either side, then both at once in the air.
  (f,t)=>{
    const beat=t/.36,n=Math.floor(beat),u=beat-n,last=t>1.44,fly=arch(t,1.5,1.95),k=last?from(t,1.5,1.62)*(1-from(t,2,2.2)):arch(u,-.25,1)
    fists(f);squat(f,.24-.1*k,.24);hop(f,.24*fly,.7)
    for(const side of sides){
      const on=last||(side==='R')===(n%2===0)?k:0
      arm(f,side,mix(1.05,.85,on),mix(-.05,1.45,on),mix(1.35,.25,on),-.4*(1-on))
      if(!last)f.feet[side].pitch=.5*(1-on)*wave(beat)
    }
    const s=last?0:n%2?1:-1
    f.bone.chest.rotation.set(-.08*k,s*.42*k,0);f.bone.head.rotation.set(.12-.3*fly,s*.45*k,s*-.12*k);shout(f,Math.max(.4*k,fly))
  },
  // Bongos between the knees, faster and faster.
  (f,t)=>{
    const beat=t*6+t*t*3.4,end=from(t,1.82,1.98),k=1-end
    squat(f,.2+.5*k,.34);f.bone.chest.rotation.set(.42*k-.1*end,.1*sin(t*7)*k,0)
    for(const side of sides){const tap=Math.max(0,sin(beat*2*PI+(side==='R'?0:PI)));arm(f,side,mix(.6+.34*tap,.2,end),mix(-.06,2.2,end),mix(.75+.3*tap,.1,end),-.3*k);curl(f,side,.15)}
    f.bone.head.rotation.set(-.12*k+.07*sin(beat*PI)-.12*end,.35*sin(t*5)*k,.22*sin(t*8)*k);shout(f,Math.max(.2,end))
  }],
 'Moon bounce':[
  // A star jump: tucked down small, then stretched out wide in the air.
  (f,t)=>{
    const u=t%1.1,low=arch(u,-.2,.36),fly=arch(u,.28,1),k=Math.min(1,fly*1.5)
    squat(f,.12+.72*low*(1-k),.12);f.bone.chest.rotation.x=.4*low*(1-k)-.08*k
    f.bone.hips.position.y+=.42*fly
    for(const side of sides){if(fly>.02)leg(f,side,.02,.72*k,.12*(1-k)+.02,.35*k);arm(f,side,mix(.7*low,.05,k),mix(.1,2.05,k),mix(1.5*low,.05,k));curl(f,side,.08)}
    f.bone.head.rotation.x=.2*low*(1-k)-.12*k;shout(f,k)
  },
  // No gravity: floats up, swims a stroke or two and comes back down.
  (f,t)=>{
    const k=from(t,.1,.6)*(1-from(t,1.72,2.15)),stroke=wave(t*1.35),pull=wave(t*1.35+.25)
    squat(f,.3*arch(t,0,.3)+.2*arch(t,1.95,2.2)+.05,.1);f.bone.hips.position.y+=k*(.62+.05*sin(t*4)+.35*Math.max(0,.8-f.hip))
    f.bone.hips.rotation.set(1.12*k,.12*sin(t*3)*k,.1*sin(t*2.2)*k)
    if(k>.02)for(const side of sides){
      leg(f,side,.75*pull*k,(.15+.5*pull)*k,1.25*pull*k,.7*k);arm(f,side,mix(.2,2.75-1.9*stroke,k),mix(.15,.15+1.15*sin(stroke*PI)+.3*stroke,k),.25+.7*pull*k)
      curl(f,side,.08)
    }
    f.bone.chest.rotation.x=-.32*k;f.bone.head.rotation.x=-.62*k;shout(f,.35*k)
  }],
 Surf:[
  // Flat on the board to paddle out, then up on both feet.
  (f,t)=>{
    const k=from(t,0,.36)*(1-from(t,1.12,1.44)),a=t*2.1*2*PI,flat=k>.02?k:0,sway=sin(t*6)*(1-k)
    squat(f,.44,.3);f.bone.hips.rotation.y=.55*(1-k)
    if(flat){f.bone.hips.position.y=Math.max(f.waist+.3,above(f,1.5*flat,1.5*flat,2.6*flat));f.bone.hips.position.z=-.3*flat;f.bone.hips.rotation.x=1.5*flat;for(const side of sides)leg(f,side,-.02,.08+.1*sin(t*20+(side==='R'?0:PI))*flat,.12*flat+.7*flat*(1-flat)*4,1.05*flat)}
    f.bone.chest.rotation.set(-.42*flat+.12*(1-k),0,.14*sin(a)*flat-.16*sway);f.bone.head.rotation.set(-.72*flat,-.4*(1-k),0)
    for(const side of sides){const b=a+(side==='R'?0:PI);const under=Math.max(0,cos(b));arm(f,side,mix(.2,1.35+1.25*sin(b)-.5*under,k),mix(1.42+outward(side)*.3*sway,.75+.35*cos(b),k),mix(.2,.35+.85*under,k));curl(f,side,.1)}
    shout(f,Math.max(.12,1-k))
  },
  // Tucked in low under the curl of the wave, one hand trailing in the water.
  (f,t)=>{
    const deep=from(t,0,.35)*(1-from(t,1.62,1.9)),out=from(t,1.66,1.92),wob=sin(t*9)*.05,yaw=.95
    squat(f,.3+.5*deep-.12*out,.34);f.bone.hips.rotation.y=yaw;for(const side of sides)f.feet[side].yaw=.62
    f.bone.chest.rotation.set(.38*deep-.1*out,-.35*deep,wob-.1*deep);f.bone.head.rotation.set(-.28*deep-.1*out,-.45,wob)
    arm(f,'R',mix(.25,.1,deep)+wob,mix(1.3,1.85,deep)+.9*out,mix(.2,.55,deep)*(1-out));arm(f,'L',mix(.6,1.05,deep)*(1-out),mix(1.1,.35,deep)+1.75*out,mix(.2,.35,deep)*(1-out))
    for(const side of sides)curl(f,side,.1);shout(f,Math.max(.2*deep,out))
  }],
 Windmill:[
  // A propeller: arms straight out and round and round, then a dizzy wobble.
  (f,t)=>{
    const a=ease(t/1.62)*4*PI,k=from(t,0,.2)*(1-from(t,1.55,1.8)),dizzy=arch(t,1.6,2.2),step=Math.abs(sin(a*1.5))*k
    squat(f,.14+.1*dizzy,.1);f.bone.hips.rotation.y=a
    for(const side of sides){const o=outward(side)*(f.stance+.03);f.feet[side]={x:o*cos(a),z:-o*sin(a),yaw:a,y:.07*Math.max(0,sin(a*1.5+(side==='R'?0:PI)))*k,pitch:.3*step}}
    f.bone.chest.rotation.set(0,0,.3*sin(t*7)*k+.12*sin(t*13)*dizzy)
    for(const side of sides){arm(f,side,.25*dizzy,1.52*k+.5*dizzy,.4*dizzy);curl(f,side,.08)}
    f.bone.head.rotation.set(.12*sin(t*15)*dizzy,0,.32*sin(t*12)*dizzy);shout(f,.5*k)
  },
  // Toe touches: feet wide, each hand down to the opposite foot.
  (f,t)=>{
    const u=t/.55,n=Math.floor(u),side=n%2?'L':'R',s=outward(side),k=from(u-n,.02,.34)*(1-from(u-n,.7,1))
    squat(f,.1,.44);f.bone.hips.rotation.x=.42*k;f.bone.chest.rotation.set(.62*k,-s*.72*k,0)
    hang(f,side,mix(0,.42,k),mix(1.5,-.42,k),.05);hang(f,other(side),mix(0,-.25,k),mix(1.5,2.6,k),.05)
    for(const q of sides)curl(f,q,.08)
    f.bone.head.rotation.set(-.12*k,s*.2*k,0);shout(f,.35*(1-k))
  }],
 'Victory march':[
  // The leader of the band: the baton pumps up and down over a proud strut.
  (f,t)=>{
    const s=sin(t*PI*2.75),pump=wave(t*2.75),turn=.5*sin(t*PI/1.1)
    squat(f,.08+.08*(1-Math.abs(s)),.02);f.bone.hips.rotation.y=turn;f.bone.hips.position.x=.04*s
    for(const side of sides){const k=Math.max(0,side==='R'?s:-s);Object.assign(f.feet[side],{y:.2*(f.hip-.15)*k,z:.12*k,pitch:.75*k,yaw:turn})}
    f.bone.chest.rotation.set(-.2,.08*s,-.05*s);f.bone.head.rotation.set(-.14,-turn*.5,.05*s)
    arm(f,'R',mix(1.1,2.75,pump),.5,mix(1.5,.15,pump));curl(f,'R',1.45);hip(f,'L');shout(f,.55)
  },
  // The trophy: picked up, kissed, and held high for everyone to see.
  (f,t)=>{
    const down=arch(t,0,.62),kiss=arch(t,.62,1.12),up=from(t,1.05,1.28),show=from(t,1.28,1.5)*sin((t-1.28)*7.2)
    squat(f,.1+.72*down-.06*up,.2);f.bone.chest.rotation.set(.62*down-.1*up,.4*show,0);f.bone.hips.rotation.y=.25*show
    for(const side of sides){
      arm(f,side,mix(mix(1.02,.55,down),2.62,up),mix(.06,.3,up),mix(mix(1.55,.25,down),.12,up),-.35*(1-up));curl(f,side,.75)
      if(up)f.feet[side].pitch=.4*up*(1-Math.abs(show))
    }
    f.bone.head.rotation.set(.3*kiss+.2*down-.2*up,0,0);shout(f,Math.max(.1,up))
  }]
}
export const dances=Object.fromEntries(Object.entries(classics).map(([move,classic])=>[move,[classic,...encores[move]]]))

// Every celebration starts on the next routine of its set, whoever does it. One that
// goes on for longer moves through all three.
const turns=new Map(),performances=new WeakMap()
export function part(f,move,t,pick){
 const set=dances[move]
 if(pick!==undefined)return set[pick](f,t,0)
 let p=performances.get(f)
 if(!p||p.move!==move||t<p.last-.05||t>p.last+.5){
   const turn=turns.get(move)??0;turns.set(move,turn+1)
   performances.set(f,p={move,began:t,turn})
 }
 p.last=t
 const n=p.turn+Math.floor((t-p.began)/span),i=n%set.length
 set[i](f,(t-p.began)%span,Math.floor(n/set.length)%3)
}
