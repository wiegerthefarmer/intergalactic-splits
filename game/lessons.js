// The techniques page: what each throw is for, how to make it, and a demo that
// runs through the same swipe reading, curve and pin physics as a real throw.
import {plain,slowest,fastest,lift,curve,readSwipe,shotName} from './shots.js'
import {freshRack,impact} from './physics.js'
const swipeTall=300,gate=13.45,rail=.81
const bend=(size,from=0,power=2)=>u=>size*(Math.max(0,u-from)/(1-from))**power
const early=(size,until)=>u=>size*(u<until?u*u/(2*until):u-until/2)/(1-until/2)
const straight=()=>0
// Everything is written for a right-hander. Left-handers get the mirror image.
//   swipe  sideways position of the finger, for its height from 0 to 1
//   power  speed of the swipe, from 0 to 1
//   place, angle   where the ball stands and where it points
//   pins   the pins left standing, by their usual numbers. All ten if not given
//   setup  the demo slides the ball and the angle into place first
//   first, pad   a key and a controller button to press before anything else
//   hold   what to hold on a controller
//   pair   two swipe speeds to compare
//   does   the steps for a swipe, the keyboard and a controller. {in} is the
//          side of the other hand, {out} the side of the throwing hand
export const lessons=[
 {group:'Set up your shot',about:'Every drag does one job. Its first movement decides which.'},
 {name:'Move',setup:true,place:.7,when:'Line the ball up with the pins you want.',
  does:['Slide the ball sideways.','Hold Shift and press ← or →.','Push the left stick sideways.']},
 {name:'Aim',setup:true,angle:-60,when:'Point the dotted line at your target.',
  does:['Slide sideways on the lane, past the foul line.','Press ← or →.','Push the left stick up to turn right, or down to turn left.']},
 {name:'Power',pair:[1,.08],swipe:bend(-.4),place:.5,when:'Fast balls run straighter. Slow balls hook more.',
  does:['Swipe up fast for power, or slowly for touch.','Press W for faster or S for slower, then Space.','Flick the right stick faster or slower. With buttons, use D-pad ↑ ↓, then A.'],keys:['W','Space']},
 {group:'The shots',about:'The shape of your throw makes the shot. Its name shows as you throw.'},
 {name:'Straight ball',swipe:straight,power:.6,place:.55,pins:[6,10],when:'Your safest throw. Use it to pick off one or two pins.',
  does:['Swipe straight up.','Line it up, then press Space.','Pull the right stick back and flick it straight forward.'],keys:['Space']},
 {name:'Hook',swipe:bend(-.4),power:.4,place:.55,when:'The strike ball. It angles into the pocket beside the head pin.',
  does:['Swipe up and bend toward your {in}.','Hold {inKey} to add hook, then press Space.','Flick the right stick forward, bending {in}. Or hold {inBumper}, then press A.'],keys:['{inKey}','Space']},
 {name:'Late hook',swipe:bend(-.3,.6,1.6),power:.4,place:.45,when:'Runs straight for longer, then snaps in hard at the pins.',
  does:['Swipe straight up, then flick {in} at the very end.','Hold {inKey} for hook, tap E three times to break later, then press Space.','Flick the right stick straight forward and finish to the {in}.'],keys:['{inKey}','E','Space']},
 {name:'Curve',swipe:early(-.5,.5),power:.3,place:.45,when:'A wide arc that starts turning early and comes in from the side.',
  does:['Bend {in} early, then finish in a straight line.','Hold {inKey} for hook, tap Q three times to break earlier, then press Space.','Start the right stick flick to the {in}, then finish straight.'],keys:['{inKey}','Q','Space']},
 {name:'Backup ball',swipe:bend(.4),power:.4,place:-.15,pins:[3,6,10],when:'Hooks the opposite way, for spares on your throwing side.',
  does:['Swipe up and bend toward your {out}.','Hold {outKey} to add hook, then press Space.','Flick the right stick forward, bending {out}. Or hold {outBumper}, then press A.'],keys:['{outKey}','Space']},
 {name:'Loft',hold:'Left trigger',swipe:bend(-.4),loft:1,power:.4,place:.55,when:'Flies over the first part of the lane and saves its hook for the end.',
  does:['Pull the ball well back until LOFT shows, then swipe up. Bend the swipe to add hook.','Press F once for half loft or twice for full, then Space. Hold {inKey} first to add hook.','Hold the left trigger while you flick the right stick or press A.'],keys:['{inKey}','F','F','Space']},
 {name:'Spinner',hold:'Right trigger',swipe:u=>.13*Math.sin(2*Math.PI*u),power:.5,place:-.1,when:'Spins like a top, runs straight and slings pins sideways.',
  does:['Swipe an S.','Press X, then Space.','Hold the right trigger while you flick the right stick or press A.'],keys:['X','Space']},
 {group:'Tricks',about:'Mix these with any shot above.'},
 {name:'Cross-lane',setup:true,swipe:straight,power:.6,place:-.6,angle:100,pins:[10],when:'Throw corner to corner at a corner pin. The ball stays clear of the gutter until the end.',
  does:['Slide the ball to one side, slide the lane toward the far corner, then swipe straight up.','Hold Shift and an arrow to step aside, use the arrows alone to aim back across, then press Space.','Push the left stick sideways to step aside, then up or down to aim back across, then press A.'],keys:['Space']},
 {name:'Granny',first:'G',pad:'Y',swipe:straight,granny:true,power:.5,place:-.12,when:'A slow two-handed roll between your legs. It hooks half as much.',
  does:['Tap Granny under the lane, then swipe up as usual.','Press G, then Space.','Press Y, then throw as usual.'],keys:['Space']},
 {name:'Bank shot',setup:true,first:'B',pad:'X',swipe:straight,bumpers:true,power:.6,place:.5,angle:100,when:'Bounce off the rail and come in from the side. The dotted line shows the bounce.',
  does:['Turn on Bumpers, aim at the rail, then swipe up.','Press B, aim at the rail with ← or →, then press Space.','Press X, push the left stick up or down to aim at the rail, then press A.'],keys:['Space']}
]
// Pin numbers count from the head pin, left to right in each row.
const spots=[...freshRack()].sort((a,b)=>a.z-b.z||a.x-b.x)
export function swipePoints({swipe=straight},hand=1){
 return Array.from({length:61},(_,i)=>({x:swipe(i/60)*swipeTall*hand,y:swipeTall*i/60}))
}
// The throw a lesson makes, as the game would read it.
export function shot(lesson,hand=1){
 const {spin,snap,whirl}=readSwipe(swipePoints(lesson,hand))
 return {offset:(lesson.place??0)*.78*hand,aim:(lesson.angle??0)*hand,spin,snap,whirl,loft:lesson.loft??0,granny:!!lesson.granny,
  pace:lesson.power===undefined?plain.pace:slowest+lesson.power*(fastest-slowest)}
}
export const nameOf=(lesson,hand=1)=>shotName(shot(lesson,hand),hand)
export function route(lesson,hand=1){
 const s=shot(lesson,hand)
 return t=>{
   const x=curve(t,s)
   return lesson.bumpers?rail-Math.abs(((x+rail*5)%(rail*4))-2*rail):x
 }
}
// Plays the throw a slice at a time, so a slow phone can share the work out.
// Each frame is a 60th of a second: the ball, then every pin's top and foot.
export function* film(lesson,hand=1,frames=[]){
 const s=shot(lesson,hand),path=route(lesson,hand),v=s.pace*.895*(s.granny?.78:1)
 const kept=lesson.pins?.map(n=>hand>0?n:mirrorPin[n-1])
 const pins=spots.filter((_,i)=>!kept||kept.includes(i+1)).map(p=>({x:p.x,z:p.z}))
 const still=()=>pins.map(p=>({x:p.x,z:p.z,dx:p.axis?.x??0,dz:p.axis?.z??0,down:!!p.down,gone:p.height<-.2}))
 let z=0,run,ball,after=0
 for(let step=0;after<1.7;step++){
   if(step%4===0){
     frames.push({x:ball?.x??path(z),z:ball?.z??z,lift:ball?0:lift(z,s.loft),gone:ball?.y<-.5,pins:still()})
     yield
   }
   if(z<gate)z=Math.min(gate,z+v/240*(.85+.15*z/gate))
   else{
     run??=impact(pins,path(z),(path(z+.01)-path(z))*100*v,v,()=>{},null,7.26,gate,1,s.whirl)
     ball=run();after+=1/240
   }
 }
 return {frames,down:pins.filter(p=>p.down).length,of:pins.length}
}
const mirrorPin=[1,3,2,6,5,4,10,9,8,7]
