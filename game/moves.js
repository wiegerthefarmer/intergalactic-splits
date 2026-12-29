// Poses and dances. Each one turns the joints of a figure at time t in seconds.
// Bowlers face +z. A negative x turn swings an arm forward, and `out` raises it
// to the side. Moves turn the chest, head and arms as whole pieces, and
// `settle` spreads that over the back, neck and shoulders. Feet listed in
// `f.feet` stay where they are put while the body moves above them.
import {Vector3,Quaternion,Euler,Matrix4} from 'three'
import {settle,grab,placeOf,sides,outward} from './limbs.js'
import {express} from './faces.js'
export {soften} from './limbs.js'

const sin=Math.sin,cos=Math.cos,PI=Math.PI
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
// Snap to a pose and hold it, for sharp moves.
const snap=(t,hold=.35)=>{const i=Math.floor(t);return i+ease((t-i)/hold)}
const wave=t=>.5-.5*cos(t*2*PI)

export function rest(f){
 for(const [n,b] of Object.entries(f.bone)){b.position.set(...f.rest[n]);b.rotation.set(0,0,0);b.scale.set(1,1,1)}
 f.feet={R:null,L:null};f.hands={R:null,L:null};f.shout=0;f.quick=f.steps=f.holding=false
 for(const side of sides)curl(f,side,.26)
}
// Close the fingers, from 0 for flat to about 1.5 for a fist.
function curl(f,side,amount,thumb=amount*.6){
 const s=outward(side)
 f.bone['fingers'+side].rotation.z=f.bone['tips'+side].rotation.z=-s*amount
 f.bone['thumb'+side].rotation.set(0,s*thumb*.5,-s*thumb)
}
// Roll the forearm so the palm, which faces the body at 0, faces forward at 1.
function palm(f,side,amount){
 f.bone['elbow'+side].rotation.y=f.bone['wrist'+side].rotation.y=outward(side)*amount*PI/4
}
// Stand on both feet, `wide` further apart than the hips.
function stand(f,wide=0,turn=.12){
 for(const side of sides)f.feet[side]={x:outward(side)*(f.stance+wide),yaw:outward(side)*turn}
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
 f.feet[side]=null
}
// Bend both knees and lower the body to match, with the feet planted.
function squat(f,depth,out=0){
 const a=Math.min(1.1,depth),long=f.hip-.15
 f.bone.hips.position.y-=long*(1-cos(a)*cos(out))+.012
 stand(f,long*sin(out),.12+out*.7)
}
function life(f,t,seed=0,part=''){
 express(f,t,{seed,part,shout:f.shout})
 f.bone.dangle.rotation.x+=.05*sin(t*2.6+seed);f.bone.dangle.rotation.z+=.045*sin(t*2+seed)
 if(f.look.hat==='Propeller')f.bone.rotor.rotation.y=t*7
 f.bone.tail.rotation.set(.1*sin(t*1.7),.35*sin(t*2.3+seed),.2*sin(t*1.6))
}
const shout=(f,open)=>{f.shout=open}

// How each mood carries itself: sway of the hips, slump, swing of the arms, bounce.
const manners={Happy:[1,0,1.1,1.15],Cool:[1.5,.03,.9,.8],Fierce:[.7,.09,1.2,1],Goofy:[1.4,-.05,1.35,1.5],Sleepy:[.9,.17,.55,.6]}
const manner=f=>manners[f.look.mood]??manners.Happy
const turned=new Quaternion(),wanted=new Quaternion(),euler=new Euler(),spot=new Vector3(),aim=new Vector3()
// Hang an arm in the room rather than from the chest, whichever way the body leans.
function hang(f,side,swing,out=0,bend=0,twist=0){
 const s=outward(side)
 turned.copy(f.bone.hips.quaternion).multiply(f.bone.chest.quaternion).invert()
 wanted.setFromEuler(euler.set(-swing,twist*s,out*s,'XYZ'))
 f.bone['arm'+side].quaternion.copy(turned.multiply(wanted))
 f.bone['elbow'+side].rotation.set(-bend,0,0)
}
const main=hand=>hand>0?['R','L']:['L','R']
const palmTurn=new Quaternion(),shoulderAt=new Vector3(),shoulderTurn=new Quaternion()
// Where the ball sits against a hand, in the wrist's space.
const gripAt=(f,side,out)=>out.set(-outward(side)*f.grip[0],f.grip[1],f.grip[2])
// Put a hand on the side of a ball at `at`, reaching from its own shoulder.
function beside(f,side,at,{weight=1,apart=0,under=.02,twist=.12}={}){
 placeOf(f,f.bone['arm'+side],shoulderAt,shoulderTurn)
 aim.copy(at).sub(shoulderAt).normalize().multiplyScalar(-.1*f.handSize).add(at)
 aim.x+=outward(side)*(f.grip[0]+apart);aim.y-=under
 f.hands[side]={at:aim.clone(),weight,twist}
 curl(f,side,mix(.26,.3,weight),.35)
}
// The other hand comes across to the side of the ball.
function steady(f,hand,weight=1){
 const [a,b]=main(hand)
 placeOf(f,f.bone['wrist'+a],spot,palmTurn)
 spot.add(gripAt(f,a,aim).applyQuaternion(palmTurn))
 beside(f,b,spot,{weight});grab(f)
}
// The ball rides on the open palm in front of the shoulder.
function carry(f,hand,t=0){
 const [a]=main(hand)
 hang(f,a,.02+.015*sin(t*2.1),.06,1.42,-.3);palm(f,a,1);curl(f,a,.4,.5);f.holding=true
}

// How each snack is held. Distances are for a hand of size 1 and run from its
// middle: out of the palm, along the fingers, and toward the thumb. A cup stands
// in the fist with the thumb around the near side, a hot dog lies in the open
// hand, and a donut or a slice is pinched between the fingers and the thumb.
const cup={at:[.107,.04,.035],up:true,roll:.08,fingers:.72,tips:1.02,thumb:[.095,-.012,.012],bend:1.6}
const servings=[cup,{...cup,at:[.118,.043,.03],fingers:.63,tips:.95},cup,
 {at:[.085,.055,.005],roll:.85,fingers:.42,tips:1.05,thumb:[.08,.004,.03],bend:1.62},
 {at:[.052,.165,.012],roll:.62,fingers:.06,tips:.02,thumb:[.08,.085,-.016],bend:1.75},
 {at:[.03,.16,.004],roll:.8,fingers:.19,tips:.1,thumb:[.05,.09,-.014],bend:1.7}]
const thumbRest=new Vector3(),thumbTo=new Vector3(),basis=new Matrix4(),axes=[new Vector3(),new Vector3(),new Vector3()]
function carryFood(f,hand,i,t=0){
 const [a]=main(hand),s=outward(a),g=servings[i]
 hang(f,a,.12+.015*sin(t*2.1),.05,g.bend,g.twist??0);palm(f,a,g.roll);f.holding=true
 // The wrist keeps a drink level.
 if(g.up)f.bone['wrist'+a].rotation.x=g.bend+.12-PI/2
 f.bone['fingers'+a].rotation.z=-s*g.fingers;f.bone['tips'+a].rotation.z=-s*g.tips
 thumbRest.set(-s*.022,-.085,.057).normalize();thumbTo.set(-s*g.thumb[0],-g.thumb[1],g.thumb[2]).normalize()
 f.bone['thumb'+a].quaternion.setFromUnitVectors(thumbRest,thumbTo)
}
// Put a snack where the hand has hold of it.
export function heldFood(f,hand,i,food){
 const [a]=main(hand),s=outward(a),k=f.handSize,g=servings[i],wrist=f.bone['wrist'+a],[x,y,z]=axes
 if(g.up){x.set(1,0,0);y.set(0,0,1)}else{x.set(0,0,s);y.set(-s,0,0)}
 z.set(0,-1,0)
 wrist.localToWorld(food.position.set(-s*g.at[0]*k,-.045-g.at[1]*k,g.at[2]*k))
 wrist.getWorldQuaternion(food.quaternion).multiply(palmTurn.setFromRotationMatrix(basis.makeBasis(x,y,z)))
 food.scale.setScalar(k)
}

// How far the lips stand out from the middle of the head.
function lipsOf(f){
 const p=f.mesh.geometry.attributes.position,k=f.headSize,y=['hips','spine','chest','neck','head','mouth'].reduce((sum,n)=>sum+f.rest[n][1],0);let out=0
 for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i))<.07*k&&Math.abs(p.getY(i)-y)<.05*k)out=Math.max(out,p.getZ(i))
 return out
}
// Eating: `up` brings the snack from the chest to the mouth, bite first. `tips` is
// the place on each snack where that is.
export const tips=[[.052,.225,0],[0,.085,-.05],[.047,.235,0],[.15,.015,0],[-.08,.01,.08],[0,.01,.135]]
// Which way a snack without a cup points as it goes in: across, up and back.
const entry=[,,,[.55,.2,-.8],[.35,.4,-.9],[.4,1,-.6]]
const lips=new Vector3(),reach=new Vector3(),ahead=new Vector3(),hold=new Quaternion(),face=new Quaternion(),toward=new Quaternion(),frame=new Quaternion(),none=new Quaternion()
function toMouth(f,hand,i,up,left=1){
 if(!(up>0))return
 const [a]=main(hand),s=outward(a),k=f.handSize,g=servings[i],wrist=f.bone['wrist'+a],[x,y,z]=axes
 placeOf(f,wrist,spot,hold)
 placeOf(f,f.bone.mouth,lips,face);ahead.set(0,0,1).applyQuaternion(face);lips.addScaledVector(ahead,(f.lips??=lipsOf(f))-f.rest.mouth[2])
 if(entry[i])ahead.set(-s*entry[i][0],entry[i][1],entry[i][2]).normalize().applyQuaternion(face)
 if(g.up){x.set(1,0,0);y.set(0,0,1)}else{x.set(0,0,s);y.set(-s,0,0)}
 z.set(0,-1,0);frame.setFromRotationMatrix(basis.makeBasis(x,y,z))
 reach.set(...tips[i]);if(!g.up)reach.multiplyScalar(left)
 // A drink stays level. Anything else is turned until the bite faces the mouth.
 reach.applyQuaternion(frame).applyQuaternion(hold)
 if(g.up)hold.premultiply(toward.setFromAxisAngle(z.set(1,0,0),-(i===1?.5:.12)*up))
 else hold.premultiply(toward.setFromUnitVectors(z.copy(reach).normalize(),ahead).slerp(none,1-up))
 reach.set(...tips[i]);if(!g.up)reach.multiplyScalar(left)
 reach.applyQuaternion(frame).multiplyScalar(k)
 reach.x-=s*g.at[0]*k;reach.y-=.045+g.at[1]*k;reach.z+=g.at[2]*k
 f.hands[a]={at:lips.sub(reach.applyQuaternion(hold)).clone(),weight:up,twist:.35};grab(f)
 // The wrist makes up for whatever the arm did.
 placeOf(f,f.bone['elbow'+a],spot,frame);wrist.quaternion.copy(frame.invert().multiply(hold))
}
// Open wide for the bite, then chew.
const mouthful=(f,{up=0,chew=0},t)=>{if(up||chew)f.shout=Math.max(f.shout,ease((up-.5)*2)*.75,chew*(.3+.3*sin(t*17)))}

function idle(f,t,{seed=0,ball=false,food=-1,hand=1,eat}={}){
 const {bone}=f,[sway,slump]=manner(f)
 // The weight rests on one leg, then passes to the other.
 const w=sin(t*.62+seed*2.1),side=Math.sign(w)*ease(Math.abs(w)*1.7),breath=sin(t*1.9+seed)
 stand(f,.03,.2)
 const long=f.hip-.15
 bone.hips.position.x=.042*sway*side;bone.hips.position.y-=long*.012+.012+.01*(1-Math.abs(side))
 bone.hips.rotation.set(0,.07*side,.05*sway*side)
 const free=side>0?'R':'L'
 // The resting leg slackens and its heel comes up a little.
 Object.assign(f.feet[free],{pitch:.16*Math.abs(side),z:.05*Math.abs(side)})
 bone.chest.rotation.set(.02+slump+.022*breath,-.05*side,-.085*sway*side)
 bone.chest.scale.setScalar(1+.009*breath)
 bone.head.rotation.set(.02*sin(t*.9+seed)-slump*.6,.2*sin(t*.41+seed*2)+.07*sin(t*.93+seed),.045*side+.03*sin(t*.7+seed))
 if(ball){carry(f,hand,t);return}
 for(const s of sides)hang(f,s,.03*sin(t*1.3+seed+(s==='R'?0:1))+.02,.13+.02*breath,.24+.03*breath,.12)
 // Some people like a hand on the hip.
 if(seed%3===1)hip(f,hand>0?'L':'R')
 if(food>=0)carryFood(f,hand,food,t)
 if(eat){bone.head.rotation.x+=.16*eat.up;bone.head.rotation.y*=1-eat.up;bone.head.rotation.z*=1-eat.up;mouthful(f,eat,t)}
}
// Each routine has three phrases. Short celebrations advance on the next
// replay, while longer previews flow through all three in one performance.
const performances=new WeakMap()
function phrase(f,move,t){
 let p=performances.get(f)
 if(!p||p.move!==move||t<p.last-.05){
   p={move,last:t,index:p?.move===move?(p.index+1)%3:0}
   performances.set(f,p)
 }
 p.last=t
 return (p.index+Math.floor(t/1.48))%3
}
// The moment of each move that makes its picture in the pro shop.
export const posing={Disco:.35,Robot:.8,'Air guitar':1.2,Flex:1.6,Spin:1.6,Shuffle:.35,'Power punch':.58,'Drum solo':.5,'Moon bounce':.4,Surf:1.3,Windmill:.6,'Victory march':.6}
const dances={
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
const others={
 // Body english: the finish is held while the ball leaves, then the bowler
 // straightens up and leans to steer it.
 Watch(f,t,{lean=0,hand=1,granny=false}={}){
   const up=ease((t-.75)/.75),finish=Math.min(1,(f.finish??1)+t/followTime)
   if(up<1){
     if(granny)scoop(f,{p:1,finish})
     else bowl(f,{p:1,finish,gone:1,length:1,hand,t})
   }
   const held=up<1&&capture(f)
   if(up>0){
     rest(f)
     const k=ease((t-.9)/.6),side=k*lean,bob=.05*sin(t*9)
     squat(f,.2+bob*k,.12)
     f.bone.chest.rotation.set(.16,0,-.42*side);f.bone.head.rotation.set(-.1,0,-.2*side)
     f.bone.hips.position.x+=.1*side
     for(const [name,s] of [['R',-1],['L',1]])arm(f,name,.75,.3+.75*k*Math.max(0,s*side)+.1,1.1)
     shout(f,.25*k)
   }
   if(held)blend(f,held,up)
 },
 // A new turn: step up, wave, then settle with fists ready.
 Ready(f,t){
   const wave=ease(t/.3)*(1-ease((t-1.15)/.3)),set=ease((t-1.15)/.35),hop=Math.max(0,sin(Math.min(1,t/.42)*PI))
   squat(f,.1+.12*set,.1);f.bone.hips.position.y+=.07*hop;for(const side of sides){f.feet[side].y=.07*hop;f.feet[side].pitch=.4*hop}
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
 },
 Clap(f,t,{seed=0}={}){
   const b=t*2.2+seed*.3,c=wave(b)
   squat(f,.06+.12*wave(b),.1)
   for(const side of ['R','L'])arm(f,side,.95,mix(-.12,.4,c),1.15,-.3)
   f.bone.head.rotation.set(-.08+.06*c,.15*sin(t+seed),.08*sin(b*PI));shout(f,.6)
 },
 Cheer(f,t,{seed=0}={}){
   const b=t*2+seed*.37,c=Math.abs(sin(b*PI))
   if(c<.12)squat(f,.18*(1-c/.12),.1);f.bone.hips.position.y+=.11*c;if(c>=.12)for(const side of sides)leg(f,side,.25*c,.1,.45*c)
   for(const side of ['R','L'])arm(f,side,.15,2.35+.35*sin(b*PI*2+(side==='R'?1:0)),.3)
   f.bone.head.rotation.set(-.18,.15*sin(t*2+seed),0);shout(f,1)
 }
}
// How it shows on the face.
const feelings={Cheer:'joy',Clap:'joy',Gutter:'miss',Watch:'hope',Ready:'aim'}
export function act(f,move,t,options={}){
 // A dance can be asked for a moment after the frame it is first drawn in.
 t=Math.max(0,t)
 rest(f)
 const dance=dances[move]??others[move],holding=!dance&&options.ball
 f.mode=dance?move:holding?'hold':'idle'
 if(!dance)idle(f,t,options)
 else if(dances[move])dance(f,t,phrase(f,move,t))
 else dance(f,t,options)
 life(f,t,options.seed,dances[move]?'joy':feelings[move])
 settle(f)
 if(holding)steady(f,options.hand??1)
 if(options.eat&&options.food>=0)toMouth(f,options.hand??1,options.food,options.eat.up,options.eat.left)
}

// Walking. One cycle is a step with each foot.
// How far a bowler travels in a cycle. Faster means longer, up to a jog.
const hurry=(f,speed)=>ease((speed/Math.sqrt(f.hip)-1.7)/2.2)
export const cycleOf=(f,speed=1)=>(.4+1.15*(f.hip-.05))*(1+.45*hurry(f,speed))
// Both feet are level at phase .3, and again half a cycle later. `phase` follows
// the ground covered, so a foot on the floor stays on its spot.
function gait(f,phase,{length,run=0,lift=1}){
 const {hips}=f.bone,long=f.hip-.15,down=mix(.6,.44,run),half=Math.min(down*length/2,long*.8),[sway,,,bounce]=manner(f)
 f.steps=true
 for(const side of sides){
   const u=(((phase+(side==='R'?0:.5))%1)+1)%1,x=outward(side)*f.stance*.72
   if(u<down){
     const early=Math.max(0,1-u/.09),late=ease((u/down-.6)/.4)
     f.feet[side]={x,z:half*(1-2*u/down),pitch:(-.24*early+.62*late)*lift,yaw:outward(side)*.1}
   }else{
     const w=(u-down)/(1-down),k=ease(w)
     f.feet[side]={x,z:half*(2*k-1),y:(.055+long*mix(.09,.26,run))*sin(PI*w**.85)*lift,pitch:mix(.62+.35*sin(PI*Math.min(1,w*2)),-.24,ease(w*1.25))*lift,yaw:outward(side)*.1}
   }
 }
 // The hips dip as the feet part and ride over each standing leg.
 const low=long-Math.sqrt((.985*long)**2-(half*.8)**2)*(1-.3*run),turn=2*PI*phase,over=.5+.5*cos(2*(turn-.6*PI))
 hips.position.y-=mix(low,.006+.1*low+.03*run*long,run?mix(over,1-over,run):over)*mix(1,bounce,.25)
 hips.position.x=-.03*sway*cos(turn-.6*PI)*(1-run)
 hips.rotation.set(.03+.05*run,.13*cos(turn),-.035*sway*cos(turn-.6*PI))
 return cos(turn)
}
// `phase` counts cycles. The ball is held at the waist once it is picked up.
export function walk(f,{phase,length,speed=1,lift=1},t,{ball=false,food=-1,hand=1,seed=0,eat}={}){
 rest(f);f.mode='walk'
 const run=hurry(f,speed),{bone}=f,[,slump,swing]=manner(f)
 const c=gait(f,phase,{length:length??cycleOf(f,speed),run,lift})
 bone.chest.rotation.set(.05+slump*.7+.17*run,-.26*c,.02*sin(4*PI*phase))
 bone.head.rotation.set(-.04-slump*.4-.15*run,.13*c,0)
 for(const side of sides){
   const k=(side==='R'?-c:c)*swing
   hang(f,side,.06+k*mix(.42,.72,run),.1,mix(.28,1.25,run)+Math.max(0,k)*.35,.14)
 }
 if(ball)carry(f,hand,t)
 else if(food>=0)carryFood(f,hand,food,t)
 if(eat){bone.head.rotation.x+=.14*eat.up;mouthful(f,eat,t)}
 life(f,t,seed);settle(f)
 if(ball)steady(f,hand)
 if(eat&&food>=0)toMouth(f,hand,food,eat.up,eat.left)
}
// Fit a whole number of steps into a walk between two spots.
export function paces(f,far,done,speed=1){
 const halves=Math.max(1,Math.round(far/cycleOf(f,speed)*2))
 return {phase:.3+halves/2*done,length:far/(halves/2),speed,lift:ease(Math.min(done,1-done)*far*6)}
}

function capture(f){
 return {bones:Object.fromEntries(Object.entries(f.bone).map(([n,b])=>[n,[b.position.clone(),b.quaternion.clone()]])),feet:{R:{...f.feet.R},L:{...f.feet.L}}}
}
// Ease from a held pose to the one just set. A foot that has to move is lifted.
function blend(f,held,k){
 for(const [n,b] of Object.entries(f.bone)){const [p,q]=held.bones[n];b.position.lerpVectors(p,b.position,k);b.quaternion.slerpQuaternions(q,b.quaternion,k)}
 for(const side of sides){
   const a=held.feet[side],b=f.feet[side],far=Math.hypot(a.x-b.x,(a.z??0)-(b.z??0)),o={}
   for(const key of ['x','y','z','pitch','yaw'])o[key]=mix(a[key]??0,b[key]??0,k)
   o.y+=Math.min(.09,far*.2)*sin(PI*k);f.feet[side]=o
 }
}

// How long the arm takes to swing up after the ball has gone, and its path:
// it leaves at the speed of the swing and slows to a stop.
export const followTime=.6
const follows=u=>{u=Math.max(0,Math.min(1,u));return 1.4*(u-2*u*u+u**3)+u*u*(3-2*u)}
// The one-handed delivery. `p` runs from 0, ball held in front, to 1, letting go
// at the foul line. `finish` carries the arm up and through, and `recover` stands
// back up. `gone` is how much of the `length` of the approach is behind the bowler.
function bowl(f,{p,finish=0,recover=0,gone,length,hand=1,t=0}){
 const {bone}=f,[a,b]=main(hand),s=outward(a),long=f.hip-.15,late=ease((p-.62)/.38)
 // Four steps, the first with the foot on the ball side and the last a slide on
 // the other. A short run-up has room for three.
 const cycles=length>.9?1.8:1.3,done=Math.min(1,gone/length)
 gait(f,2.6-cycles*(1-done)+(hand>0?0:.5),{length:length/cycles,lift:(1-late)*ease(done*9)})
 const walkY=bone.hips.position.y,down=late*(1-recover)
 // The slide: front knee deep, the other leg swept behind and across.
 const front={x:s*.03,z:long*.3,yaw:0},trail={x:-s*(f.stance*.6+long*(.34+.08*finish)),z:-long*(.72+.05*finish),pitch:.85,yaw:-s*.5}
 for(const [side,goal] of [[b,front],[a,trail]]){
   const now=f.feet[side],o={},home={x:outward(side)*f.stance,yaw:outward(side)*.12}
   for(const key of ['x','y','z','pitch','yaw'])o[key]=mix(mix(now[key]??0,goal[key]??0,late),home[key]??0,recover)
   if(side===a)o.y+=.07*sin(PI*recover)+.05*sin(PI*late)
   f.feet[side]=o
 }
 bone.hips.position.y=mix(walkY,f.hip-long*(.33-.03*finish),late)
 bone.hips.position.y=mix(bone.hips.position.y,f.hip-.02,recover)
 bone.hips.position.x=mix(bone.hips.position.x,-s*.07,down)
 // Swing: out in front, down, back to shoulder height, then through the ball.
 const swing=p<.24?mix(.5,.78,ease(p/.24)):p<.7?mix(.78,-1.42,ease((p-.24)/.46)):mix(-1.42,.14,((p-.7)/.3)**2)
 const after=follows(finish)
 const back=ease((p-.3)/.35)*(1-ease((p-.72)/.28))
 const lean=mix(mix(.08,.3,back),.66-.16*after,late)*(1-recover)
 // The ball side opens in the backswing and squares up to the pins at release.
 bone.hips.rotation.set(.12*down,bone.hips.rotation.y*(1-late)-s*.1*back+s*.1*down*after,bone.hips.rotation.z*(1-late)-s*.05*down)
 bone.chest.rotation.set(lean,s*.34*back-s*.2*down*after,s*.27*down*(1-.15*after))
 bone.head.rotation.set(-lean*.8,-s*.24*back+s*.1*down*after,-s*.2*down)
 // The arm stays straight until the ball is gone, then finishes high above the shoulder.
 // Big heads need the arm to pass further out.
 const holds=1-ease(p/.22),room=ease((f.headSize-.7)/.25),short=ease((f.headSize/f.chestY-.8)/.4)
 hang(f,a,mix(mix(swing,mix(2.68,2.45-.4*short,room),after),.1,recover),mix(.03,mix(.1,.68+.5*short,room),after)*(1-recover)+.12*recover,mix(mix(mix(.04,1.35,holds),.38,after),.25,recover),-.2*holds-.3*ease((p-.9)/.1)*(1-recover))
 // The other arm goes out to the side and back for balance.
 const spread=ease((p-.2)/.35)*(1-recover)
 hang(f,b,mix(.45,-.42-.12*after,spread)*(1-recover),mix(.12,1.12,spread),mix(mix(1.2,.22,ease(p/.3)),.2,recover),0)
 // The palm stays behind the ball, opens as it rolls off, and turns in on the way up.
 palm(f,a,(1-.75*after)*(1-recover));curl(f,a,p<1?.42:mix(mix(.42,.05,ease(finish/.12)),.5,ease((finish-.2)/.6)),p<1?.5:.15)
 f.quick=recover<.3;f.holding=p<1
 return holds
}
export function deliver(f,{t,seed=0,hand=1,...throwing}){
 rest(f);f.mode='throw'
 const holds=bowl(f,{...throwing,hand,t})
 life(f,t,seed,'aim');settle(f)
 if(holds>0)steady(f,hand,holds)
}
// The two-handed roll. Feet stay planted wide while the ball swings back between
// the knees and out again, then the whole body rises after it. Both hands stay
// on the sides of the ball until it goes.
function scoop(f,{p,finish=0,wind=0,t=0}){
 const {bone}=f,long=f.hip-.15,k=ease(p/.35),after=follows(finish),low=mix(mix(.34,.86,k),.24,after)
 const wide=Math.max(.36-f.stance,long*.26)
 bone.hips.position.y-=long*(1-Math.cos(low)*Math.cos(Math.asin(Math.min(.8,wide/long))))+.012
 bone.hips.position.z=mix(-.06-.2*k,.02,after)*long
 for(const side of sides)f.feet[side]={x:outward(side)*(f.stance+wide),yaw:outward(side)*.5,pitch:.42*ease(after*1.2)*(1-ease((finish-.75)/.25)*.5)}
 bone.chest.rotation.x=mix(mix(.3,.86,k),-.1,after)
 bone.head.rotation.x=mix(-.15-.5*k,-.1,after)
 for(const side of sides)hang(f,side,mix(.4,2.2,after),.05,.2)
 // The ball hangs from the shoulders like a pendulum.
 const swing=p<.58?mix(.42-.45*wind+.03*sin(t*1.6),-.62,ease(p/.58)):mix(-.62,.4,((p-.58)/.42)**1.7)
 f.quick=true;f.holding=p<1
 return {angle:mix(swing,2.45,after),after}
}
function scoopHands(f,{angle,after}){
 placeOf(f,f.bone.armR,spot,palmTurn);const y=spot.y,z=spot.z
 placeOf(f,f.bone.armL,spot,palmTurn)
 const far=(-f.rest.elbowR[1]-f.rest.wristR[1])*.97+.07*f.handSize
 spot.set(0,Math.max(.2,(y+spot.y)/2-far*cos(angle)),(z+spot.z)/2+far*sin(angle))
 ;(f.ballAt??=new Vector3()).copy(spot)
 const big=.1*ease((f.headSize-.7)/.25)
 for(const side of sides){beside(f,side,f.ballAt,{apart:(.06+big)*after,twist:.3});if(after>0)curl(f,side,.3*(1-after)+.15)}
 grab(f)
}
// How much of the approach is covered at each moment of the throw.
export const covered=p=>ease(p)
// The arm keeps its own time once the ball has gone.
export function letGo(f,p,t){
 if(p<1){f.gone=null;return f.finish=0}
 f.gone??=t
 return f.finish=Math.min(1,(t-f.gone)/followTime)
}
export function underhand(f,{p,finish=0,wind=0,t,seed=0}){
 rest(f);f.mode='throw'
 const swing=scoop(f,{p,finish,wind,t})
 life(f,t,seed,'aim');settle(f);scoopHands(f,swing)
}
// TV cameras share the phone's release clock. At follow=.52 the ball
// leaves the hands and the existing simulation takes over.
export function approachPose(f,{follow,wind,granny,busy,hand,t,seed,length=1}){
 if(!granny&&!busy){act(f,'idle',t,{seed,hand,ball:true});return}
 const p=Math.sqrt(Math.min(1,follow/.52)),finish=letGo(f,p,t)
 if(granny)underhand(f,{p,finish,wind:busy?0:wind,t,seed})
 else deliver(f,{p,finish,gone:length*covered(p),length,t,seed,hand})
}
// Where the ball is while a hand, or both, has hold of it.
export function heldBall(f,hand,granny,out){
 if(granny&&f.ballAt)return f.group.localToWorld(out.copy(f.ballAt))
 const [a]=main(hand)
 return f.bone['wrist'+a].localToWorld(gripAt(f,a,out))
}
// How a held ball is turned, with the finger holes under the fingertips.
const holesAt=new Quaternion(),holesFace=new Vector3(),forward=new Vector3(0,0,1)
export function heldTurn(f,hand,out){
 const [a]=main(hand),s=outward(a)
 f.bone['wrist'+a].getWorldQuaternion(out)
 return out.multiply(holesAt.setFromUnitVectors(forward,holesFace.set(s*.72,-.68,.1).normalize()))
}
// Carries a ball that has just left the hand onto its path down the lane, so it
// neither jumps nor hangs in the air. Call `hold` with it in hand and `ease` after.
export function handoff(){
 const off=new Vector3();let since=null
 return {
   hold(ball,x,z=0){off.set(ball.x-x,ball.y-.185,ball.z-z);since=null},
   ease(ball,t){
     since??=t
     const age=t-since,k=1-ease(age/.35),drop=Math.max(.05,Math.sqrt(Math.max(0,off.y)/4.9))
     if(age>.4)return
     ball.x+=off.x*k;ball.z+=off.z*k;ball.y+=Math.max(0,off.y)*Math.max(0,1-(age/drop)**2)
   }
 }
}
// Picking a ball up with both hands. `k` runs from 0, standing in front of it, to
// 1, holding it ready to bowl. `from` is where it waits, in the room. Sets `out`
// to where the ball is.
const carried=new Vector3(),rack=new Vector3()
export const standOff=f=>Math.max(.56,.38+.62*(-f.rest.elbowR[1]-f.rest.wristR[1]))
export function pickUp(f,k,from,{hand=1,t=0,seed=0},out){
 const down=ease(k/.36)*(1-ease((k-.5)/.4)),held=ease((k-.45)/.45),grip=ease((k-.05)/.3),under=ease((k-.68)/.3)
 f.group.updateWorldMatrix(true,false)
 f.group.worldToLocal(rack.copy(from))
 // Where the ball will be once it is carried.
 rest(f);stand(f,.04);carry(f,hand);settle(f)
 const [a]=main(hand)
 placeOf(f,f.bone['wrist'+a],carried,palmTurn);carried.add(gripAt(f,a,aim).applyQuaternion(palmTurn))
 rest(f);f.mode='pickup'
 const drop=Math.max(0,f.chestY-rack.y-.35)
 squat(f,.12+.55*down*Math.min(1,drop/.5),.14);f.bone.hips.position.z-=.05*down
 f.bone.chest.rotation.x=.04+down*Math.min(.75,.25+.6*drop);f.bone.head.rotation.x=.18*down
 carry(f,hand,t)
 if(under<1)for(const side of sides){hang(f,side,.25,.12,.5);palm(f,side,side===a?under:0);curl(f,side,.3)}
 if(under>0){const {arm,elbow}={arm:f.bone['arm'+a],elbow:f.bone['elbow'+a]},qa=arm.quaternion.clone(),qe=elbow.quaternion.clone();carry(f,hand,t);arm.quaternion.slerpQuaternions(qa,arm.quaternion.clone(),under);elbow.quaternion.slerpQuaternions(qe,elbow.quaternion.clone(),under)}
 life(f,t,seed,'aim');settle(f);f.holding=k>.45
 spot.lerpVectors(rack,carried,held);spot.y+=.07*sin(PI*held)
 const at=spot.clone()
 for(const side of sides)beside(f,side,at,{weight:grip*(side===a?1-under:1),under:.05})
 grab(f)
 return f.group.localToWorld(out.copy(at))
}
