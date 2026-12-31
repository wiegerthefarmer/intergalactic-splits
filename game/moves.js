// Poses and dances. Each one turns the joints of a figure at time t in seconds.
// Bowlers face +z. A negative x turn swings an arm forward, and `out` raises it
// to the side. Moves turn the chest, head and arms as whole pieces, and
// `settle` spreads that over the back, neck and shoulders. Feet listed in
// `f.feet` stay where they are put while the body moves above them.
import {Vector3,Quaternion,Matrix4,Euler} from 'three'
import {settle,grab,placeOf,sides,outward} from './limbs.js'
import {express} from './faces.js'
import {sin,cos,PI,mix,ease,wave,rest,curl,palm,stand,arm,hip,leg,squat,shout,hang} from './poses.js'
import {followPose,accent,slide} from './finish.js'
import {dances,part} from './dances.js'
import {hover,orbit,overhead,beckon,treat,feed} from './mind.js'
export {rest} from './poses.js'
export {posing,span} from './dances.js'
export {soften} from './limbs.js'

function life(f,t,seed=0,part=''){
 f.part=part;f.clock=t;f.before?.(f,t,part)
 express(f,t,{seed,part,shout:f.shout})
 f.bone.dangle.rotation.x+=.05*sin(t*2.6+seed);f.bone.dangle.rotation.z+=.045*sin(t*2+seed)
 if(f.look.hat==='Propeller')f.bone.rotor.rotation.y=t*7
 f.bone.tail.rotation.set(.1*sin(t*1.7),.35*sin(t*2.3+seed),.2*sin(t*1.6))
}

// How each mood carries itself: sway of the hips, slump, swing of the arms, bounce.
const manners={Happy:[1,0,1.1,1.15],Cool:[1.5,.03,.9,.8],Fierce:[.7,.09,1.2,1],Goofy:[1.4,-.05,1.35,1.5],Sleepy:[.9,.17,.55,.6]}
const manner=f=>manners[f.look.mood]??manners.Happy
const spot=new Vector3(),aim=new Vector3()
const main=hand=>hand>0?['R','L']:['L','R']
const palmTurn=new Quaternion(),shoulderAt=new Vector3(),shoulderTurn=new Quaternion()
// Where the ball sits against a hand, in the wrist's space.
const gripAt=(f,side,out)=>out.set(-outward(side)*f.grip[0],f.grip[1],f.grip[2])
// Put a hand on the side of a ball at `at`, reaching from its own shoulder.
// `way` points from the ball to the hand, for a hand that is not on its own side.
function beside(f,side,at,{weight=1,apart=0,under=.02,twist=.12,way}={}){
 placeOf(f,f.bone['arm'+side],shoulderAt,shoulderTurn)
 aim.copy(at).sub(shoulderAt).normalize().multiplyScalar(-.1*f.handSize).add(at)
 if(way)aim.addScaledVector(way.normalize(),f.grip[0]);else aim.x+=outward(side)*f.grip[0]
 aim.x+=outward(side)*apart
 aim.y-=under
 f.hands[side]={at:aim.clone(),weight,twist}
 curl(f,side,mix(.26,.3,weight),.35)
}
// The other hand comes across to the side of the ball.
function steady(f,hand,weight=1){
 if(f.mind)return
 const [a,b]=main(hand)
 placeOf(f,f.bone['wrist'+a],spot,palmTurn)
 spot.add(gripAt(f,a,aim).applyQuaternion(palmTurn))
 beside(f,b,spot,{weight});grab(f)
}
// The ball rides on the open palm in front of the shoulder.
function carry(f,hand,t=0){
 if(f.mind)return hover(f,hand,t)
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
 if(f.mind)return treat(f,hand,t,f.handSize)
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
 if(f.mind){f.group.localToWorld(food.position.copy(f.floats));f.group.getWorldQuaternion(food.quaternion).multiply(f.serve);food.scale.setScalar(f.handSize);return}
 const [a]=main(hand),s=outward(a),k=f.handSize,g=servings[i],wrist=f.bone['wrist'+a],[x,y,z]=axes
 if(g.up){x.set(1,0,0);y.set(0,0,1)}else{x.set(0,0,s);y.set(-s,0,0)}
 z.set(0,-1,0)
 wrist.localToWorld(food.position.set(-s*g.at[0]*k,-.045-g.at[1]*k,g.at[2]*k))
 wrist.getWorldQuaternion(food.quaternion).multiply(palmTurn.setFromRotationMatrix(basis.makeBasis(x,y,z)))
 food.scale.setScalar(k)
 if(f.bite)toss(f,food,k)
}
// Arms too short to reach the mouth throw the snack the rest of the way and catch it again.
function toss(f,food,k){
 const {at,up}=f.bite;f.bone.mouth.localToWorld(lips.set(0,0,f.lips-f.rest.mouth[2]))
 lips.sub(reach.set(...at).multiplyScalar(k).applyQuaternion(food.quaternion).add(food.position));const far=lips.length()
 if(far>.04)food.position.addScaledVector(lips,up).y+=.5*far*sin(PI*up)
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
// Where the bite is once some of it is gone.
const biteOf=(i,left)=>tips[i].map(v=>servings[i].up?v:v*left)
function toMouth(f,hand,i,up,left=1){
 if(!(up>0))return
 if(f.tosses)f.bite={at:biteOf(i,left),up}
 if(f.mind)return feed(f,biteOf(i,left),up,servings[i].up,f.handSize)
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
 if(eat){bone.head.rotation.x+=(.16+f.bow)*eat.up;bone.chest.rotation.x+=f.bow*.6*eat.up;bone.head.rotation.y*=1-eat.up;bone.head.rotation.z*=1-eat.up;mouthful(f,eat,t)}
}
const others={
 // Body english: the finish is held while the ball leaves, then the bowler
 // straightens up and leans to steer it.
 Watch(f,t,{lean=0,hand=1,granny=false,two=false}={}){
   const up=ease((t-.75)/.75),finish=Math.min(1,(f.finish??1)+t/followTime)
   if(up<1){
     if(granny)scoop(f,{p:1,finish})
     else bowl(f,{p:1,finish,gone:1,length:1,hand,two,t})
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
 // On the bench behind the approach, hands on knees and feet swinging. Whoever
 // sits there claps for a good throw and winces at a bad one. `felt` is how long ago.
 Sit(f,t,{seed=0,feel='',felt=0}={}){
   const since=felt-.12*(seed%3),k=feel?ease(since/.3)*(1-ease((since-2.6)/.6)):0,glad=feel==='joy'?k:0,sad=feel==='miss'?k:0,beat=wave(t*2.3+seed*.4),{chest,head}=f.bone
   f.bone.hips.position.y=.79+.02*glad*beat
   for(const side of ['R','L']){leg(f,side,1.45,.12,1.4+(.12+.1*glad)*sin(t*(2.2+5*glad)+seed+(side==='R'?0:2)),0);arm(f,side,mix(.62,1,glad),mix(.1,mix(-.12,.4,beat),glad),mix(.45,1.15,glad),-.3*glad)}
   chest.rotation.x=.1+.02*sin(t*1.9+seed)+.16*sad;head.rotation.set(-.08+.05*glad*beat+.2*sad,mix(.3*sin(t*.5+seed*2),.22*sin(since*7),sad),.06*sin(t*.8+seed))
   if(sad&&seed%2)f.clutch=.8*sad;shout(f,.6*glad)
 },
 // Shoulders drop, then a hand covers the eyes.
 Gutter(f,t){
   const a=ease(t/.5),b=ease((t-.65)/.4)
   squat(f,.16*a,.06);f.bone.chest.rotation.x=.34*a;f.bone.head.rotation.set(.38*a,.16*b*sin(t*4.2),0)
   arm(f,'L',.42*a,.05,.12);arm(f,'R',mix(.4*a,1.75,b),mix(.05,-.18,b),mix(.12,1.95,b),.12*b)
 },
 // The pins that should have gone down did not. The fierce stamp and shake their
 // fists, the cool and the sleepy wave it away, and the rest hold their heads.
 Miss(f,t){
   const {chest,head,hips}=f.bone,mood=f.look.mood
   if(mood==='Fierce'){
     const up=ease(t/.28),hit=ease((t-.32)/.13),shake=hit*(1-ease((t-1.5)/.7)),foot=up*(1-hit)
     squat(f,.07+.13*hit*(1-.5*ease((t-.6)/.5)),.1);Object.assign(f.feet.R,{y:.2*foot,z:.1*foot,pitch:.35*foot});hips.position.y-=.02*shake*Math.abs(sin(t*13))
     chest.rotation.set(mix(-.1*up,.24,hit),.05*sin(t*13)*shake,0);head.rotation.set(mix(-.08*up,.1,hit),.24*sin(t*8.5)*shake,0)
     for(const side of sides){arm(f,side,mix(1.15*up,.35+.14*sin(t*26+(side==='R'?0:1.6))*shake,hit),mix(.35,.24,hit),mix(1.9*up,.95,hit));curl(f,side,1.35)}
     shout(f,.55*shake)
   }else if(mood==='Cool'||mood==='Sleepy'){
     const up=ease(t/.4),off=ease((t-.75)/.3),down=ease((t-1.35)/.5)
     squat(f,.05+.05*off,.05);chest.rotation.set(.04+.14*down,.2*up*(1-off)-.12*off,0);head.rotation.set(.12+.14*down,-.16*up+.2*sin(t*6)*(1-down)*up,.08*up)
     arm(f,'R',mix(1.25*up,.55,off)*(1-.7*down),mix(.12,.75,off)*(1-.7*down)+.08,mix(1.75*up,.35,off)*(1-.6*down)+.1);curl(f,'R',mix(.5,.05,off));hip(f,'L')
   }else{
     const on=ease(t/.38),off=ease((t-1.55)/.5)
     f.clutch=on*(1-off)
     squat(f,.06+.08*on,.06);chest.rotation.set(mix(-.14*on,.2,off),.06*sin(t*2.2)*on,0);head.rotation.set(mix(-.16*on,.24,off),.2*sin(t*5)*on*(1-off),0)
     for(const side of sides)arm(f,side,mix(1.5*on,.1,off),.5*on*(1-off)+.08,1.9*on*(1-off)+.15)
   }
 },
 // Nearly all of them: a fist pulled down, a hop and a nod.
 Good(f,t){
   const up=ease(t/.26),pull=ease((t-.3)/.16),again=ease((t-1.05)/.2)*(1-ease((t-1.2)/.16)),k=pull*(1-.55*again),done=ease((t-2)/.5),hop=Math.max(0,sin(Math.min(1,Math.max(0,(t-.02)/.42))*PI))
   squat(f,.06+.16*k*(1-done),.12);f.bone.hips.position.y+=.09*hop;for(const side of sides){f.feet[side].y=.09*hop;f.feet[side].pitch=.4*hop}
   arm(f,'R',mix(1.7*up,.5,k)*(1-.7*done),mix(.25,.3,k),mix(1.5*up,2,k)*(1-.7*done)+.15);curl(f,'R',1.35)
   arm(f,'L',.25*k,.3,.9*k+.2);curl(f,'L',1.1*k+.2)
   f.bone.chest.rotation.set(.12*k-.08*up*(1-k),.18*k*(1-done),0);f.bone.head.rotation.set(-.1+.13*k+.06*sin(t*7)*pull*(1-done),.05*sin(t*2),-.05*k);shout(f,.75*k*(1-done))
 },
 Clap(f,t,{seed=0}={}){
   const b=t*2.2+seed*.3,c=wave(b)
   squat(f,.06+.12*wave(b),.1)
   for(const side of ['R','L'])arm(f,side,.95,mix(-.12,.4,c),1.15,-.3)
   f.bone.head.rotation.set(-.08+.06*c,.15*sin(t+seed),.08*sin(b*PI));shout(f,.6)
 },
 // One slow clap after another, with a nod that means the opposite.
 Applaud(f,t){
   const p=(t%.75)/.75,open=p<.4?ease(p/.4):1-ease((p-.4)/.16),shut=1-open
   squat(f,.05,.09);for(const side of sides)arm(f,side,1,mix(-.13,.62,open),1.1,-.3)
   f.bone.chest.rotation.set(-.05,.05*sin(t*1.3),0);f.bone.head.rotation.set(.02+.13*shut,.1*sin(t*.9),.12)
 },
 // Wind up and throw something at whoever is on the lane.
 Toss(f,t){
   const up=ease(t/.35),go=ease((t-.45)/.14),done=ease((t-1.5)/.5),rest=1-.8*done
   squat(f,.07+.1*go*(1-done),.15)
   arm(f,'R',mix(2.75*up,1.2,go)*rest,mix(.3,.08,go),mix(1.75*up,.12,go)*(1-done)+.12);curl(f,'R',mix(1.2,.1,go))
   arm(f,'L',mix(.95*up,.1,go),.3,.5)
   f.bone.chest.rotation.set(mix(-.16*up,.24,go)*(1-done),mix(-.35*up,.3,go)*(1-done),0);f.bone.head.rotation.set(-.04,mix(.3*up,-.2,go)*(1-done),0);shout(f,.8*go*(1-done))
 },
 Cheer(f,t,{seed=0}={}){
   const b=t*2+seed*.37,c=Math.abs(sin(b*PI))
   if(c<.12)squat(f,.18*(1-c/.12),.1);f.bone.hips.position.y+=.11*c;if(c>=.12)for(const side of sides)leg(f,side,.25*c,.1,.45*c)
   for(const side of ['R','L'])arm(f,side,.15,2.35+.35*sin(b*PI*2+(side==='R'?1:0)),.3)
   f.bone.head.rotation.set(-.18,.15*sin(t*2+seed),0);shout(f,1)
 }
}
// Both hands to the sides of the head, however big it is.
function despair(f,weight){
 placeOf(f,f.bone.head,spot,palmTurn)
 for(const side of sides){
   aim.set(outward(side)*(.4*f.headSize+.03),.16*f.headSize,.02).applyQuaternion(palmTurn).add(spot)
   f.hands[side]={at:aim.clone(),weight,twist:.5};curl(f,side,.12)
 }
 grab(f)
}
// How a throw went: every pin that stood gone, nearly all, too few or none at all.
export function reaction({n,up,full=up,gutter=false}){
 return n&&n===up?'Win':gutter||!n?'Gutter':up<full||n<full*.5?'Miss':n>=full*.8?'Good':''
}
export const feelingOf=how=>({Win:'joy',Good:'joy',Miss:'miss',Gutter:'miss'})[how]??''
// How it shows on the face.
const feelings={Cheer:'joy',Clap:'joy',Toss:'joy',Good:'joy',Gutter:'miss',Miss:'miss',Watch:'hope',Ready:'aim'}
export function act(f,move,t,options={}){
 // A dance can be asked for a moment after the frame it is first drawn in.
 t=Math.max(0,t)
 rest(f)
 const dance=dances[move]??others[move],holding=!dance&&options.ball
 f.mode=dance?move:holding?'hold':'idle'
 if(!dance)idle(f,t,options)
 else if(dances[move])part(f,move,t,options.part)
 else dance(f,t,options)
 life(f,t,options.seed,dances[move]?'joy':feelings[move]||options.feel)
 settle(f)
 if(f.clutch)despair(f,f.clutch)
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
// `feel` walks off a good throw with a spring and a bad one with the head down.
export function walk(f,{phase,length,speed=1,lift=1},t,{ball=false,food=-1,hand=1,seed=0,eat,feel=''}={}){
 rest(f);f.mode='walk'
 const run=hurry(f,speed),{bone}=f,[,lean,arms]=manner(f),sad=feel==='miss',slump=lean+(sad?.2:0),swing=arms*(sad?.45:feel?1.3:1)
 const c=gait(f,phase,{length:length??cycleOf(f,speed),run,lift})
 bone.chest.rotation.set(.05+slump*.7+.17*run,-.26*c,.02*sin(4*PI*phase))
 bone.head.rotation.set(-.04-lean*.4-.15*run+(sad?.22:feel?-.07:0),.13*c*(sad?.4:1)+(sad?.1*sin(t*5):0),0)
 if(feel&&!sad)bone.hips.position.y+=.025*wave(phase*2)
 for(const side of sides){
   const k=(side==='R'?-c:c)*swing
   hang(f,side,.06+k*mix(.42,.72,run),.1,mix(.28,1.25,run)+Math.max(0,k)*.35,.14)
 }
 if(ball)carry(f,hand,t)
 else if(food>=0)carryFood(f,hand,food,t)
 if(eat){bone.head.rotation.x+=(.14+f.bow)*eat.up;bone.chest.rotation.x+=f.bow*.6*eat.up;mouthful(f,eat,t)}
 life(f,t,seed,feel);settle(f)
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
   for(const key of ['x','y','z','pitch','yaw','open'])o[key]=mix(a[key]??0,b[key]??0,k)
   o.y+=Math.min(.09,far*.2)*sin(PI*k);f.feet[side]=o
 }
}

// How long the arm takes to swing up after the ball has gone, and its path:
// it leaves at the speed of the swing and slows to a stop.
export const followTime=.6
// The one-handed delivery. `p` runs from 0, ball held in front, to 1, letting go
// at the foul line. `finish` carries the arm up and through, and `recover` stands
// back up. `gone` is how much of the `length` of the approach is behind the bowler.
// With `two` hands the body bends further over the ball and turns further away from the
// pins, because the other hand has to come along. See `cradle`.
function bowl(f,{p,finish=0,recover=0,gone,length,hand=1,two=false,t=0}){
 // Tiny arms are made up for by getting down lower.
 const {bone}=f,[a,b]=main(hand),s=outward(a),long=f.hip-.15,late=ease((p-.62)/.38),stub=1-f.short
 // Four steps, the first with the foot on the ball side and the last a slide on
 // the other. A short run-up has room for three.
 const cycles=length>.9?1.8:1.3,done=Math.min(1,gone/length)
 gait(f,2.6-cycles*(1-done)+(hand>0?0:.5),{length:length/cycles,lift:(1-late)*ease(done*9)})
 const walkY=bone.hips.position.y,down=late*(1-recover)
 // The slide: front knee deep, the other leg swept behind and across.
 const {front,trail,sink,lean:forwardLean}=slide(f,s,finish)
 for(const [side,goal] of [[b,front],[a,trail]]){
   const now=f.feet[side],o={},home={x:outward(side)*f.stance,yaw:outward(side)*.12}
   // Uncross the trailing foot before stepping off the slide.
   const reset=side===a?ease(recover/.8):ease((recover-.4)/.6)
   for(const key of ['x','y','z','pitch','yaw'])o[key]=mix(mix(now[key]??0,goal[key]??0,late),home[key]??0,reset)
   o.y+=.075*sin(PI*reset)+(side===a?.05*sin(PI*late):0)
   f.feet[side]=o
 }
 bone.hips.position.y=mix(walkY,f.hip-long*(.33+.27*stub+sink),late)
 bone.hips.position.y=mix(bone.hips.position.y,f.hip-.02,recover)
 bone.hips.position.x=mix(bone.hips.position.x,-s*.07,down)
 // Swing: out in front, down, back to shoulder height, then through the ball.
 const swing=p<.24?mix(.5,.78,ease(p/.24)):p<.7?mix(.78,-1.42,ease((p-.24)/.46)):mix(-1.42,.14,((p-.7)/.3)**2)
 const pose=followPose(f,finish,recover),{after}=pose
 const back=ease((p-.3)/.35)*(1-ease((p-.72)/.28))
 const lean=mix(mix(two?.16:.08,two?.62:.3,back),(two?.84:.66)+.6*stub+forwardLean-(two?.3:.16)*after,late)*(1-recover)
 // The ball side opens in the backswing and squares up to the pins at release.
 bone.hips.rotation.set(.12*down,bone.hips.rotation.y*(1-late)-s*(two?.24:.1)*back+s*.1*down*after,bone.hips.rotation.z*(1-late)-s*.05*down)
 bone.chest.rotation.set(lean,s*(two?.85:.34)*back-s*.2*down*after,s*(two?.2*back+.38*down:.27*down)*(1-.15*after))
 bone.head.rotation.set(-lean*.8,-s*(two?.7:.24)*back+s*.1*down*after,-s*.2*down)
 // The arm stays straight until the ball is gone, then finishes high above the shoulder.
 // Big heads need the arm to pass further out.
 const holds=1-ease(p/.22),room=ease((f.headSize-.7)/.25),short=ease((f.headSize/f.chestY-.8)/.4)
 hang(f,a,mix(mix(swing,mix(2.68,2.45-.4*short,room),after),.1,recover),mix(.03,mix(f.look.build==='Small'?.36:.1,.68+.5*short,room),after)*(1-recover)+.12*recover,mix(mix(mix(.04,1.35,holds),.38,after),.25,recover),-.2*holds+(-.3+.45*after)*ease((p-.9)/.1)*(1-recover))
 // The other arm goes out to the side and back for balance.
 const spread=ease((p-.2)/.35)*(1-recover)
 hang(f,b,mix(.45,-.42-.12*after,spread)*(1-recover),mix(.12,1.12,spread),mix(mix(1.2,.22,ease(p/.3)),.2,recover),0)
 // The palm stays behind the ball, opens as it rolls off, and turns in on the way up.
 palm(f,a,(1-.75*after)*(1-recover));curl(f,a,p<1?.42:mix(mix(.42,.05,ease(finish/.12)),.5,ease((finish-.2)/.6)),p<1?.5:.15)
 // Two hands leave the ball together. The bowling arm folds as it comes up past the ear
 // and the other one opens to the side.
 if(two&&!f.mind){
   const up=after*(1-recover)
   hang(f,a,mix(.15,2.5,up),mix(.05,.5+.3*short,up),mix(.15,1.25,up)+.1*recover,.38*up)
   hang(f,b,mix(.5,.25,up)*(1-recover),mix(.15,1.2,up),mix(.35,.5,up),0)
 }
 f.quick=recover<.3;f.holding=p<1
 if(f.mind)orbit(f,{p,after,recover,hand,t})
 if(finish>0&&recover<1)accent(f,pose,a)
 return holds
}
export function deliver(f,{t,seed=0,hand=1,two=false,...throwing}){
 rest(f);f.mode='throw'
 const holds=bowl(f,{...throwing,hand,two,t})
 life(f,t,seed,'aim');settle(f)
 if(two){if(!f.mind)cradle(f,throwing.p,throwing.finish??0,hand)}
 else if(holds>0)steady(f,hand,holds)
}
// Both hands on the ball for the whole swing: from the chest down to the hip, back as far
// as the other arm can follow around the front, and forward past the ankle. The bowling
// hand is behind the ball and the other one ahead of it, until both let go at the line.
const behind=new Vector3(),before=new Vector3()
// Keeps a ball at `at` out of the shirt, however round the bowler is.
function around(f,at,weight){
 placeOf(f,f.bone.hips,shoulderAt,palmTurn);placeOf(f,f.bone.neck,aim,palmTurn)
 weight*=ease((at.y-shoulderAt.y+.3)/.25)
 shoulderAt.lerp(aim,Math.max(0,Math.min(1,(at.y-shoulderAt.y)/(aim.y-shoulderAt.y))))
 placeOf(f,f.bone.spine,aim,palmTurn);aim.set(0,0,1).applyQuaternion(palmTurn)
 const turn=Math.atan2(aim.x,aim.z),[wide,deep,front]=f.trunk,x=at.x-shoulderAt.x,z=at.z-shoulderAt.z,c=cos(turn),s=sin(turn)
 const u=c*x-s*z,v=s*x+c*z-front,k=Math.hypot(u/(wide+.18),v/(deep+.18))
 if(k<1){const out=(1/Math.max(k,.3)-1)*weight,du=u*out,dv=v*out;at.x+=c*du+s*dv;at.z+=c*dv-s*du}
}
function cradle(f,p,finish,hand){
 const [a,b]=main(hand),s=outward(a),free=ease(finish/.16)
 if(free>=1)return
 const long=(-f.rest.elbowR[1]-f.rest.wristR[1])*.97+.07*f.handSize
 const back=p<.25?0:p<.66?ease((p-.25)/.41):1-((p-.66)/.34)**1.8,last=ease((p-.72)/.28),side=Math.max(ease((p-.16)/.24),last)
 const angle=mix(mix(.45,-.48,back),.12,p>.66?1-back:0),reach=long*mix(.72,1,last)
 placeOf(f,f.bone['arm'+a],spot,palmTurn)
 const y=spot.y-reach*cos(angle),z=spot.z+reach*sin(angle),x=s*mix(mix(f.reach*.55,f.waist+.27,side),f.reach,last)
 // It starts where they were holding it.
 placeOf(f,f.bone['wrist'+a],spot,palmTurn);spot.add(gripAt(f,a,aim).applyQuaternion(palmTurn))
 const go=ease(p/.3);spot.set(mix(spot.x,x,go),mix(spot.y,Math.max(.2,y),go),mix(spot.z,z,go))
 // Nobody lets go to get it further back.
 placeOf(f,f.bone['arm'+b],shoulderAt,palmTurn)
 const far=aim.copy(spot).sub(shoulderAt).length(),most=long+.1*f.handSize
 if(far>most)spot.addScaledVector(aim,(most/far-1)*(1-ease((p-.84)/.16)))
 around(f,spot,1-last)
 const at=(f.ballAt=new Vector3()).copy(spot)
 palm(f,a,1-.4*side);f.bone['wrist'+b].rotation.y=outward(b)*-1.1*back
 beside(f,a,at,{weight:1-free,twist:.2,way:behind.set(s,-.45*side,-.75*side)})
 // Its elbow stays out in front of the belly, and it opens a moment before the other.
 beside(f,b,at,{weight:(1-free)*(1-ease((p-.9)/.1)),twist:mix(.12,1.25,back),way:before.set(-s,.5*back,1.9*back+.5*last)})
 grab(f)
}
// The two-handed roll. The feet stay planted wide with the knees turned out. The bowler
// swings the ball up in front, folds at the hips so that the arms drop between the knees,
// and rises after the ball. Both hands stay on it until it goes.
function scoop(f,{p,finish=0,wind=0,t=0}){
 const {bone}=f,long=f.hip-.15,pose=followPose(f,finish),{after}=pose
 const fold=Math.max(.45*wind,ease((p-.06)/.46)*(1-.3*ease((p-.74)/.26))),up=Math.min(1,after)
 // Wide enough for the ball and a hand on either side of it, as far as the legs allow.
 // In a skirt the ball stays in front of the cloth, and so do the knees under it.
 const reach=f.skirt?Math.max(.36-f.stance,long*.3):Math.min(Math.max(ballRoom-f.stance,long*.42),long*.84)
 // They step out into it, one foot just after the other.
 const step=side=>Math.max(ease(wind*1.4),ease((p-(side==='L'?.05:0))/.17)),wide=reach*mix(.12,1,(step('R')+step('L'))/2)
 // A ghost sits back, out of the way of its floating ball.
 const back=mix(mix(.12,f.mind?.26:.03,fold),0,after)*long,straight=Math.sqrt(Math.max(.05,long*long-wide*wide-back*back))
 // Down until straight arms bring the ball close to the lane: long legs bend further.
 const tall=f.chestY-f.hip,want=armOf(f)+.27,floor=f.hip-long
 const low=mix(mix(.2,Math.acos(Math.max(.6,Math.min(.985,(want-.34*tall-floor)/straight))),fold),.14,after)
 bone.hips.position.y=Math.min(bone.hips.position.y,f.hip-long+straight*cos(low))-.012
 bone.hips.position.z=-back
 for(const side of sides){
   const k=step(side)
   f.feet[side]={x:outward(side)*(f.stance+reach*mix(.12,1,k)),y:.05*sin(PI*k),yaw:outward(side)*mix(.15,f.skirt?.5:.85,k),open:f.skirt?0:1.8*k,pitch:.42*ease(after*1.2)*(1-ease((finish-.75)/.25)*.5)}
 }
 const deep=f.mind?.86:Math.acos(Math.max(.16,Math.min(.6,(want-bone.hips.position.y)/tall)))
 const lean=mix(mix(.2,deep,fold),-.1,after)
 bone.hips.rotation.x=f.mind?0:.3*fold*(1-up)
 bone.chest.rotation.x=lean-bone.hips.rotation.x
 bone.head.rotation.x=mix(-.1-(deep-.35)*fold,-.1,after)
 for(const side of sides)hang(f,side,mix(.4,2.2,after),.05,.2)
 // The ball hangs from the shoulders like a pendulum.
 const ready=.42-.45*wind+.03*sin(t*1.6)*(1-ease(p/.1))
 const swing=p<.2?mix(ready,.95,ease(p/.2)):p<.62?mix(.95,-.95,ease((p-.2)/.42)):mix(-.95,.42,((p-.62)/.38)**1.6)
 f.quick=true;f.holding=p<1
 if(f.mind)overhead(f,{p,after,wind,t})
 if(finish>0)accent(f,pose)
 return {angle:mix(swing,2.45,after),after,fold:fold*(1-up)}
}
const armOf=f=>(-f.rest.elbowR[1]-f.rest.wristR[1])*.95+.07*f.handSize
const ballRoom=.63,trunkAt=new Vector3(),kneeAt=new Vector3()
// The larger of two numbers, rounded off where they meet.
const over=(a,b,soft)=>{const d=a-b;return (a+b+Math.sqrt(d*d+soft*soft))/2}
function scoopHands(f,{angle,after,fold}){
 placeOf(f,f.bone.armR,spot,palmTurn);const y=spot.y,z=spot.z
 placeOf(f,f.bone.armL,spot,palmTurn)
 const far=armOf(f),high=(y+spot.y)/2,ahead=(z+spot.z)/2
 spot.set(0,high-far*cos(angle),ahead+far*sin(angle))
 if(after<=0){
   // It stops short of the seat unless it fits underneath, and of a skirt across the knees.
   placeOf(f,f.bone.hips,trunkAt,palmTurn);placeOf(f,f.bone.kneeR,kneeAt,palmTurn)
   const under=ease((trunkAt.y-.13-Math.max(.21,high-far)-.18-f.trunk[2])/.07)
   const seat=trunkAt.z+f.trunk[1]+f.trunk[2]+.21-.45*under
   spot.z=over(spot.z,Math.max(seat,kneeAt.z+(f.skirt?.24:.06)),.05)
   if(angle<0)spot.y=high-Math.sqrt(Math.max(.01,far*far-(spot.z-ahead)**2))
   spot.y=over(spot.y,.21,.04)
 }
 ;(f.ballAt??=new Vector3()).copy(spot)
 const big=.1*ease((f.headSize-.7)/.25)
 for(const side of sides){
   // Behind the knees the hands hold it from the front, where the arms come from.
   const s=outward(side)
   beside(f,side,f.ballAt,{apart:(.06+big)*after,twist:mix(.3,.8,fold),way:behind.set(s,.4*fold,.4*fold)})
   if(after>0)curl(f,side,.3*(1-after)+.15)
 }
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
 life(f,t,seed,'aim');settle(f);if(!f.mind)scoopHands(f,swing)
}
// TV cameras share the phone's release clock. At follow=.52 the ball
// leaves the hands and the existing simulation takes over.
export function approachPose(f,{follow,wind,granny,two,busy,hand,t,seed,length=1}){
 if(!granny&&!busy){act(f,'idle',t,{seed,hand,ball:true});return}
 const p=Math.sqrt(Math.min(1,follow/.52)),finish=letGo(f,p,t)
 if(granny)underhand(f,{p,finish,wind:busy?0:wind,t,seed})
 else deliver(f,{p,finish,gone:length*covered(p),length,t,seed,hand,two})
}
// Where the ball is while a hand, or both, has hold of it.
export function heldBall(f,hand,out){
 if(f.mind&&f.floats)return f.group.localToWorld(out.copy(f.floats))
 if(f.ballAt)return f.group.localToWorld(out.copy(f.ballAt))
 const [a]=main(hand)
 return f.bone['wrist'+a].localToWorld(gripAt(f,a,out))
}
// How a held ball is turned, with the finger holes under the fingertips.
const adrift=new Quaternion(),idling=new Euler(),holesAt=new Quaternion(),holesFace=new Vector3(),forward=new Vector3(0,0,1)
export function heldTurn(f,hand,out){
 if(f.mind)return f.group.getWorldQuaternion(out).multiply(adrift.setFromEuler(idling.set(.4*sin((f.clock??0)*.7),(f.clock??0)*.8,.3*sin((f.clock??0)*.9))))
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
 if(f.mind){
   rest(f);f.mode='pickup';stand(f,.04);f.bone.chest.rotation.x=.05;beckon(f,k,rack,{hand,t});life(f,t,seed,'aim');settle(f)
   return f.group.localToWorld(out.copy(f.floats))
 }
 // Where the ball will be once it is carried.
 rest(f);stand(f,.04);carry(f,hand);settle(f)
 const [a]=main(hand)
 placeOf(f,f.bone['wrist'+a],carried,palmTurn);carried.add(gripAt(f,a,aim).applyQuaternion(palmTurn))
 rest(f);f.mode='pickup'
 const drop=Math.max(0,f.chestY-rack.y-.35)
 squat(f,.12+.55*down*Math.min(1,drop/.5),.14);f.bone.hips.position.z-=.05*down
 f.bone.chest.rotation.x=.04+down*Math.min(.75,.25+.6*drop)+(1-f.short)*Math.max(down,.8*sin(PI*held));f.bone.head.rotation.x=.18*down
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
