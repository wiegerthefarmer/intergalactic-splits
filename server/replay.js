// Bowls a ranked game again, to see whether its scorecard can be real. Phones work
// out their own pins, so without this anyone could send in a made-up 300.
import {freshRack} from '../game/physics.js'
import {slowest,fastest} from '../game/shots.js'
import {bowlQuietly} from '../game/unseen.js'
import {spread,unruly,levels} from '../game/throw.js'
import {oilNamed,gripOf,rules,unproof} from '../game/oil.js'

// What the oils did until 2 January 2027: how much more a hook turned and how far every ball
// slid, from the first frame to the tenth. Throws set with buttons strayed three times as far.
// Games that started then still count. This can go once Season 1 is closed.
const before={Maple:[-.2,.4,0,0],Butter:[-.4,-.15,0,0],Gravy:[-.1,.1,-7,-7],Toast:[.1,.5,0,0],Olive:[-.1,-.1,0,9],Popcorn:[0,.2,6,-6],Mustard:[.2,-.3,0,0]}
function limits(oil,frame,{offset,aim,swiped,wobble,rules:by}){
 if(by===rules)return {grip:gripOf(oil,frame,offset,aim+wobble.aim),lean:0,far:levels.pro}
 const [a,b,c,d]=before[oil.name],q=Math.min(1,(frame-1)/9)
 return {grip:a+(b-a)*q,lean:c+(d-c)*q,far:swiped?1:3}
}
const inside=(v,max)=>Number.isFinite(v)&&Math.abs(v)<=max+.001
// The cheap part: as many throws as rolls, each one possible on that oil, and none
// of them the same twice. Every throw strays by itself, so a copy gives itself away.
export function plausible(frames,lane){
 const oil=oilNamed(lane?.oil),throws=lane?.throws,seen=new Set()
 if(!oil||!Array.isArray(throws)||throws.length!==frames.flat().length)return false
 let k=0
 for(const [i,f] of frames.entries())for(const _ of f){
   const list=throws[k++]
   if(!Array.isArray(list)||(![12,13,14].includes(list.length))||!list.every(Number.isFinite))return false
   const shot=unproof(list),{offset,aim,spin,pace,snap,loft,whirl,two,wobble}=shot
   if(shot.rules!==1&&shot.rules!==rules)return false
   const {grip,lean,far:most}=limits(oil,i+1,shot),far=most*(two?unruly:1)
   if(!inside(offset,.79)||!inside(aim,100)||!inside(spin,100)||pace<slowest-.001||pace>fastest+.001||!inside(snap,1)||loft<0||loft>1||![-1,0,1].includes(whirl))return false
   if(!inside(wobble.aim-lean,2*spread.aim*far)||!inside(wobble.spin-spin*grip,2*spread.spin*far)||!inside(wobble.speed-1,2*spread.speed))return false
   const mark=[wobble.aim,wobble.spin,wobble.speed].join()
   if(seen.has(mark))return false
   seen.add(mark)
 }
 return true
}
// The slow part, one roll at a time. A pin can fall on one phone and stay up on another,
// so this only wants most rolls to come out about the same.
export function* bowlAgain(frames,{throws}){
 let k=0,same=0,tried=0
 for(const f of frames){
   let pins=freshRack()
   for(const n of f){
     const shot=unproof(throws[k++])
     if(!pins)continue
     const bowling=bowlQuietly(pins,shot,{...shot,early:shot.rules===1})
     let r
     while(!(r=bowling.next()).done)yield
     tried++;same+=Math.abs(r.value.n-n)<=1
     // After a different result nobody knows which pins were left.
     pins=r.value.n===n?r.value.standing.length?r.value.standing:freshRack():n===pins.length?freshRack():null
   }
 }
 return {tried,same,fair:same>=tried*.75}
}
