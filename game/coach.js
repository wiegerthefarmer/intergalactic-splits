// Shows a new bowler where strikes come from. A ball into the middle of the head
// pin leaves a split, and one just beside it takes the rack. While the coach is on,
// the aim line turns green once it points at that gap, and a short line of text says
// what to do next. It leaves by itself after three strikes.
import {bowlers,progressOf} from './progress.js'

const key='neon-lanes.coach',enough=3
function load(){
 try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(typeof saved?.on==='boolean')return {on:saved.on,strikes:saved.strikes||0,bye:false}
 }catch{}
 // Whoever has bowled a few strikes on this device knows already.
 return {on:!bowlers().some(b=>progressOf(b.name).stats[0].strikes>=enough),strikes:0,bye:false}
}
const state=load()
const save=()=>{try{localStorage.setItem(key,JSON.stringify({on:state.on,strikes:state.strikes}))}catch{}}
export const coaching=()=>state.on
export function setCoach(on){Object.assign(state,{on,strikes:0,bye:false});save()}
// Whether a ball that crosses the head pin's row at x strikes more often than not.
// A hook coming in from its own side has a wider gap to hit.
export function inPocket(x,{spin=0,whirl=0}){
 const far=Math.abs(x)
 if(whirl)return false
 return Math.abs(spin)>=20&&x*spin<0?far>.08&&far<.19:far>.065&&far<.14
}
// Hears about every first ball. `x` is where it met the head pin's row.
let middle=false
export function learn({strike,x}){
 state.bye=false
 if(!state.on)return
 middle=!strike&&Math.abs(x)<.055
 if(strike&&++state.strikes>=enough){state.on=false;state.bye=true}
 save()
}
// What to say before the next shot. `ways` holds the words for how they play.
export function advice({fresh,good,ways}){
 if(state.bye)return 'You found the pocket! For even more strikes, '+ways.bend+'.'
 if(!state.on)return ''
 if(!fresh)return ways.point+' at the pins that are left, then '+ways.go+'.'
 if(good)return '<b>That’s the pocket.</b> Now '+ways.go+'.'
 return (middle?'The middle leaves a split. ':'')+ways.move+' until the line turns <b>green</b>.'
}
export const words={
 touch:{move:'Slide the ball sideways',point:'Slide the lane to aim',go:'swipe up',bend:'bend your swipe to hook the ball'},
 keys:{move:'Press → a few times',point:'Press Enter, then ← or → to aim',go:'press Space',bend:'press A or D to hook the ball'},
 mouse:{move:'Drag the ball sideways',point:'Drag the lane to aim',go:'click the ball and flick up',bend:'curve the flick to hook the ball'},
 pad:{move:'Push the left stick sideways',point:'Press A, then use the left stick to aim',go:'flick the right stick up',bend:'bend the flick to hook the ball'}
}
