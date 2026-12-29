// What the faces do. Each mood is a handful of expressions that come and go, and
// bowlers also react: they concentrate on a throw, hope while the ball rolls, and
// show how it went.
//  open   mouth, from 0 for shut to about 1.2
//  smile  corners of the mouth, from -1 for down to 1 for up. `skew` lifts one side
//  wide   mouth, from -1 for pursed to 1
//  lid    angle of the upper lid's edge: 0 is halfway down the eye, -.6 is shut
//  low    lower lid, from 0 to 1 for a squint. `roll` slants the upper lids
//  brow   height, `tilt` slants them (up at the outside), `arch` lifts one
//  x, y   where the eyes look. `cross` turns them inward
//  laugh  how much the jaw bobs
import {Euler} from 'three'

const plain={open:0,smile:.25,skew:0,wide:0,lid:.9,low:0,roll:0,brow:.045,tilt:0,arch:0,x:0,y:0,cross:0,laugh:0}
const keys=Object.keys(plain),list=poses=>poses.map(([time,pose])=>({time,pose:{...plain,...pose}}))
const moods={
 Happy:list([
  [3.2,{open:.42,smile:1,wide:.35,low:.28,brow:.055}],
  [3.4,{smile:.95,wide:.3,low:.32,lid:.82}],
  [2.2,{smile:.8,skew:.25,x:.38,arch:.02,brow:.055}],
  [2.4,{open:.85,smile:1,low:.3,brow:.07,laugh:.5}],
  [3,{smile:.7,lid:.6,low:.42,tilt:-.1}],
  [1.8,{open:.22,smile:.75,lid:1.15,brow:.09,x:-.25,y:.1}],
 ]),
 Cool:list([
  [3.6,{smile:.35,skew:.55,lid:.4,arch:.032,brow:.028}],
  [3,{smile:.2,lid:.32,low:.12,brow:.028,x:-.38}],
  [2.4,{open:.2,smile:.6,skew:.5,wide:.2,lid:.42,low:.25,brow:.035}],
  [2.6,{smile:.3,skew:.3,lid:.55,x:.34,brow:.04}],
  [2,{smile:.45,skew:.4,lid:.22,low:.3,brow:.02}],
 ]),
 Fierce:list([
  [3.2,{smile:-.6,lid:.42,roll:.42,low:.2,brow:.012,tilt:.5}],
  [2.2,{open:.3,smile:-.35,wide:.5,lid:.36,roll:.45,low:.4,brow:.006,tilt:.58}],
  [2.8,{smile:.55,skew:.5,lid:.4,roll:.3,low:.25,brow:.018,tilt:.36,arch:.02}],
  [2.4,{smile:-.35,wide:-.45,lid:.28,roll:.36,low:.45,brow:.01,tilt:.45,x:.35}],
  [1.8,{smile:-.8,skew:-.2,lid:.6,roll:.4,brow:.02,tilt:.45,x:-.32}],
 ]),
 Goofy:list([
  [3,{open:.6,smile:1,skew:.2,wide:.2,lid:1.2,brow:.07,arch:.05,laugh:.3}],
  [2,{open:.3,smile:.2,wide:-1,lid:1.15,brow:.095}],
  [2.4,{open:.12,smile:.9,skew:-.7,lid:.9,arch:-.05,brow:.07,x:.36}],
  [1.8,{open:.4,smile:.8,lid:1.2,cross:.42,brow:.09,tilt:-.2}],
  [2.4,{smile:1,wide:.8,low:.5,lid:.8,laugh:.2}],
  [1.8,{open:1,smile:1,lid:1.25,brow:.1,laugh:.8}],
 ]),
 Sleepy:list([
  [3.6,{smile:0,lid:.06,roll:-.16,brow:.03,tilt:-.3}],
  [2.4,{smile:.45,lid:-.12,low:.2,roll:-.12,brow:.03,tilt:-.22}],
  [2.4,{open:1.05,smile:-.1,wide:-.75,lid:-.45,low:.45,brow:.085,tilt:-.25}],
  [2.4,{open:.08,smile:-.15,lid:-.3,roll:-.18,brow:.022,tilt:-.3,y:-.2}],
  [1.1,{smile:.05,lid:.95,brow:.085}],
  [2.6,{smile:.1,lid:.24,roll:-.14,brow:.04,tilt:-.24,x:.25}],
 ])
}
// Celebrating, each in their own way. Even the fierce and the sleepy light up.
const joy={
 Happy:list([[1.6,{open:1,smile:1,wide:.2,low:.35,brow:.085,laugh:.6}],[1.5,{open:.45,smile:1,wide:.5,low:.6,lid:.7,brow:.06}],[1.3,{open:.8,smile:1,lid:1.2,brow:.1}]]),
 Cool:list([[1.8,{open:.55,smile:1,skew:.25,wide:.35,lid:.6,low:.35,brow:.06}],[1.6,{open:.2,smile:1,skew:.4,wide:.3,lid:.5,low:.4,brow:.05,arch:.03}]]),
 Fierce:list([[1.5,{open:1,smile:1,wide:.35,lid:.95,low:.35,brow:.08,tilt:-.05,laugh:.4}],[1.4,{open:.4,smile:1,wide:.6,lid:.75,low:.5,brow:.06,tilt:.06}]]),
 Goofy:list([[1.3,{open:1.15,smile:1,lid:1.25,brow:.1,arch:.03,laugh:1}],[1.2,{open:.5,smile:1,wide:.7,low:.6,cross:.3,brow:.08}],[1.2,{open:.6,smile:.3,wide:-.8,lid:1.25,brow:.1}]]),
 Sleepy:list([[1.8,{open:.6,smile:1,lid:.95,low:.2,brow:.09,tilt:-.1}],[1.6,{open:.2,smile:1,lid:.5,low:.45,brow:.06,tilt:-.1}]])
}
const calm={
 // Getting ready and throwing: lips together and eyes on the pins.
 aim:list([[2.4,{smile:.05,wide:-.2,lid:.62,low:.25,brow:.022,tilt:.16}],[2,{smile:.2,skew:.3,wide:-.1,lid:.55,low:.35,brow:.018,tilt:.2}]]),
 // The ball is on its way.
 hope:list([[.9,{open:.12,smile:.15,wide:-.3,lid:1.1,brow:.075,tilt:-.12}],[1.2,{smile:.3,wide:.5,lid:1.15,low:.15,brow:.09,tilt:-.25}],[1.4,{open:.25,smile:.4,lid:1.2,brow:.095,tilt:-.15}]]),
 miss:list([[.55,{open:.55,smile:-.2,wide:-.55,lid:1.2,brow:.1,tilt:-.2}],[.9,{open:.18,smile:-.7,wide:.6,lid:-.1,low:.6,brow:.03,tilt:-.35}],[9,{smile:-.95,lid:.4,roll:-.14,brow:.055,tilt:-.45,y:-.25}]]),
 // Those who take it badly.
 cross:list([[.55,{open:.4,smile:-.3,lid:1.1,brow:.06}],[9,{open:.16,smile:-.85,wide:.4,lid:.35,roll:.42,low:.35,brow:.008,tilt:.55}]])
}
const reel=(mood,part)=>part==='joy'?joy[mood]:part==='miss'?calm[mood==='Fierce'?'cross':'miss']:calm[part]??moods[mood]
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)},now={...plain}
// The expression at `t`, fading over from the one before.
function at(poses,t,loop){
 let whole=0;for(const p of poses)whole+=p.time
 let left=loop?((t%whole)+whole)%whole:Math.min(t,whole-.001),i=0
 while(left>=poses[i].time){left-=poses[i].time;i++}
 const {pose}=poses[i],k=!loop&&!i||t<poses[0].time?1:ease(left/.32),last=poses[(i+poses.length-1)%poses.length].pose
 for(const key of keys)now[key]=last[key]+(pose[key]-last[key])*k
 return now
}
const angle=new Euler(),dice=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)}
export function express(f,t,{seed=0,part='',shout=0}={}){
 const {bone,rig}=f,mood=moods[f.look.mood]?f.look.mood:'Happy',e=at(reel(mood,part),part?t:t+seed*2.9,part!=='miss')
 // A shout opens the mouth further than the expression does.
 e.open=Math.max(e.open,shout*.9)+e.laugh*.16*Math.sin(t*15)*(.5+.5*Math.sin(t*2.3))
 // Eyes are never quite still, and they blink.
 const beat=t*.8+seed*1.3,n=Math.floor(beat),x=e.x+(dice(n)-.5)*.16,y=e.y+(dice(n+40)-.5)*.1
 const b=(t+seed*1.7)%3.7,shut=b<.17?1-Math.abs(b-.085)/.085:0,again=b>.32&&b<.46&&dice(Math.floor((t+seed*1.7)/3.7))>.7?1:0,blink=Math.min(1,Math.max(shut,again)*1.4)
 // The robot's brows are bolted on at an angry angle, so they swing up to look glad or sad.
 const swing=part==='joy'||part==='miss'&&mood!=='Fierce'?rig.slant??0:0
 for(const side of ['R','L']){
   const s=side==='R'?-1:1,odd=side==='L'?1:-1
   const lid=e.lid+(rig.alert??0)*(1-blink)+(-.62-e.lid)*blink+y*.35,low=Math.min(1,e.low+.35*blink)
   const c=bone['corner'+side].position
   const pull=Math.max(-1.1,Math.min(1.2,e.smile+odd*e.skew*.5))
   // A shut mouth needs more of a curve to read as a smile.
   c.y+=((pull-1)*.036+Math.max(0,1-e.open*1.6)*pull*(pull>0?.042:.02))*rig.scale;if(rig.hinge)c.y+=(pull-1)*.03*rig.scale;else c.x+=s*e.wide*(e.wide<0?.06:.03)*rig.scale
   const browUp=Math.min(rig.room,e.brow+odd*e.arch*.5)-.05
   bone['brow'+side].position.y+=browUp*rig.scale;bone['brow'+side].position.z+=(browUp<0?-.35:-.12)*browUp*rig.scale
   bone['brow'+side].rotation.z=s*(e.tilt*1.1-swing)
   const upper=bone['lid'+side],lower=bone['low'+side]
   if(rig.slit){
     // Holes for eyes: the edges themselves close in and slant.
     const gap=Math.max(.04,Math.min(1.12,(lid+.62)/1.5)),down=(1-gap)*rig.slit*.92
     upper.position.y-=down*rig.scale;upper.position.z+=down*rig.slope*rig.scale;if(rig.shear)upper.position.x+=s*e.roll*rig.shear*rig.slit*rig.scale
     else upper.quaternion.setFromEuler(angle.set(0,0,s*e.roll*.9*Math.min(1,gap*2)))
     lower.position.y+=low*(1-blink)*rig.slit*.2*rig.scale;lower.quaternion.setFromEuler(angle.set(0,0,s*e.roll*.35))
     bone['look'+side].scale.y=Math.min(1,gap*2.2)
   }else{
     upper.quaternion.setFromEuler(angle.set(.95-lid,0,s*e.roll,'ZYX'));lower.quaternion.setFromEuler(angle.set(-.95*low,0,0,'ZYX'))
   }
   bone['look'+side].quaternion.setFromEuler(angle.set(-y,x-s*e.cross,0,'YXZ'))
 }
 // Most mouths are modelled open, and the rest shut.
 bone.jaw.position.y+=((rig.shut?0:1)-e.open)*rig.deep*.95*rig.scale
 if(rig.chin)bone.jaw.position.z+=Math.max(0,1-e.open)*rig.chin*rig.scale
 if(rig.hinge)bone.jaw.rotation.set(e.open*rig.hinge,0,e.skew*.1)
}
