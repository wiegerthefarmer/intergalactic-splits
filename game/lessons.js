// The techniques page: what each throw is for, how to make it, and a demo that
// runs through the same swipe reading, curve and pin physics as a real throw.
import {plain,slowest,fastest,lift,curve,readSwipe,shotName,revs,sideways} from './shots.js'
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
 {group:'Set up your shot',about:'Pick your spot, then your line, then your speed.'},
 {name:'Move',setup:true,place:.7,when:'Line the ball up with the pins you want.',
  does:['Slide the ball sideways.','Press ← or → to move.','Push the left stick sideways.']},
 {name:'Aim',setup:true,angle:-60,when:'Point the dotted line at your target.',
  does:['Slide sideways on the lane, past the foul line.','Press Enter for aim, then ← or →. Enter switches back to movement.','Press A, then push the left stick sideways.']},
 {name:'Power',pair:[1,.08],swipe:bend(-.4),place:.5,when:'Fast balls run straighter. Slow balls hook more.',
  does:['Swipe up fast for power, or slowly for touch.','Press ↑ for more power or ↓ for less, then Space.','Press A, then push the left stick up for power or down for touch.'],keys:['↑','Space']},
 {group:'The shots',about:'The shape of your throw makes the shot. Its name shows as you throw.'},
 {name:'Straight ball',swipe:straight,power:.6,place:.55,pins:[6,10],when:'Your safest throw. Use it to pick off one or two pins.',
  does:['Swipe straight up.','Line it up, then press Space.','Pull the right stick back and flick it straight forward.'],keys:['Space']},
 {name:'Hook',swipe:bend(-.4),power:.4,place:.59,when:'The strike ball. It angles into the pocket beside the head pin.',
  does:['Swipe up and bend toward your {in}.','Hold {inKey} to add hook, then press Space.','Flick the right stick forward, bending {in}. Or hold {inBumper} first, then flick straight.'],keys:['{inKey}','Space']},
 {name:'Late hook',swipe:bend(-.3,.6,1.6),power:.4,place:.35,when:'Runs straight for longer, then snaps in hard at the pins.',
  does:['Swipe straight up, then flick {in} at the very end.','Hold {inKey} for hook, tap E three times to break later, then press Space.','Flick the right stick straight forward and finish to the {in}.'],keys:['{inKey}','E','Space']},
 {name:'Curve',swipe:early(-.5,.5),power:.3,place:.45,when:'A wide arc that starts turning early and comes in from the side.',
  does:['Bend {in} early, then finish in a straight line.','Hold {inKey} for hook, tap Q three times to break earlier, then press Space.','Start the right stick flick to the {in}, then finish straight.'],keys:['{inKey}','Q','Space']},
 {name:'Backup ball',swipe:bend(.78),power:.4,place:-.15,pins:[3,6,10],when:'Hooks the opposite way, for spares on your throwing side.',
  does:['Swipe up and bend far toward your {out}. A small bend that way still counts as straight.','Hold {outKey} to add hook, then press Space.','Flick the right stick forward, bending {out}. Or hold {outBumper} first, then flick straight.'],keys:['{outKey}','Space']},
 {name:'Loft',hold:'Left trigger',swipe:bend(-.4),loft:1,power:.4,place:.57,when:'Flies over the first part of the lane and saves its hook for the end.',
  does:['Pull the ball well back until LOFT shows, then swipe up. Bend the swipe to add hook.','Press F once for half loft or twice for full, then Space. Hold {inKey} first to add hook.','Hold the left trigger while you flick the right stick.'],keys:['{inKey}','F','F','Space']},
 {name:'Spinner',hold:'Right trigger',swipe:u=>.13*Math.sin(2*Math.PI*u),power:.5,place:-.14,when:'Spins like a top, runs straight and slings pins sideways.',
  does:['Swipe an S.','Press X, then Space.','Hold the right trigger while you flick the right stick.'],keys:['X','Space']},
 {group:'Tricks',about:'Mix these with any shot above.'},
 {name:'Cross-lane',setup:true,swipe:straight,power:.6,place:-.6,angle:100,pins:[10],when:'Throw corner to corner at a corner pin. The ball stays clear of the gutter until the end.',
  does:['Slide the ball to one side, slide the lane toward the far corner, then swipe straight up.','Move with ← or →, press Enter, aim across with the opposite arrow, then press Space.','Step aside with the left stick, press A, aim back across with the same stick, then flick the right stick.'],keys:['Space']},
 {name:'Two-handed hook',first:'G',pad:'Y',swipe:bend(-.32),two:true,power:.4,place:.68,when:'Both hands stay on the ball, so a small bend makes a big hook that hits hard. Small mistakes grow just as fast.',
  does:['Tap the throw style beside Menu until it says 2 hands, then swipe up and bend a little toward your {in}.','Press G, hold {inKey} to add hook, then press Space.','Press Y, then flick the right stick forward, bending {in}.'],keys:['{inKey}','Space']},
 {name:'Granny',first:'G',pad:'Y',swipe:straight,granny:true,power:.5,place:-.15,when:'A slow two-handed roll between your legs. It hooks half as much.',
  does:['Tap the throw style beside Menu until it says Granny, then swipe up as usual.','Press G until it says Granny, then Space.','Press Y until it says Granny, then throw as usual.'],keys:['Space']},
 {name:'Bank shot',setup:true,first:'B',pad:'X',swipe:straight,bumpers:true,power:.6,place:.5,angle:100,when:'Bounce off the rail and come in from the side. The dotted line shows the bounce.',
  does:['Turn on Bumpers, aim at the rail, then swipe up.','Press B, move sideways, press Enter, aim at the rail with ← or →, then press Space.','Press X, move over, press A, aim at the rail with the left stick, then flick the right stick.'],keys:['Space']}
]
// Pin numbers count from the head pin, left to right in each row.
export const spots=[...freshRack()].sort((a,b)=>a.z-b.z||a.x-b.x)
export function swipePoints({swipe=straight},hand=1){
 return Array.from({length:61},(_,i)=>({x:swipe(i/60)*swipeTall*hand,y:swipeTall*i/60}))
}
// The throw a lesson makes, as the game would read it from a finger.
export function shot(lesson,hand=1){
 const {spin,snap,whirl}=readSwipe(swipePoints(lesson,hand),hand)
 return {offset:(lesson.place??0)*.78*hand,aim:(lesson.angle??0)*hand,spin,snap,whirl,loft:lesson.loft??0,granny:!!lesson.granny,two:!!lesson.two,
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
     run??=impact(pins,path(z),(path(z+.01)-path(z))*100*v,v,()=>{},null,7.26,gate,1,s.whirl,{revs:revs(s),turn:sideways(z,v,s).turn})
     ball=run();after+=1/240
   }
 }
 return {frames,down:pins.filter(p=>p.down).length,of:pins.length}
}
export const mirrorPin=[1,3,2,6,5,4,10,9,8,7]
