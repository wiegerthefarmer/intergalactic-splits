import {midnight,pacific} from './clock.js'
import {curve,plain} from './shots.js'
// The oil on Pro lanes. Everyone in the world bowls on the same one, and it changes
// four times a month, on the 1st, 8th, 15th and 22nd at midnight Pacific time, so every ranked
// season has four. The game and the server both read the rules from here.
//
// It works like the oil in a real alley. There is more of it in the middle than near the
// gutters, so a hook that is thrown too far out finds the dry boards and turns back, and one
// that is pulled inside slides on and holds its line. Play wears the oil away, which lets
// hooks turn a little more, or carries it down the lane, and then they turn a little less. A
// straight ball hardly notices any of it.
//   grip   how much more a hook turns than on a house lane, in the first and the tenth frame.
//          About .17 is one board at the pins for an ordinary hook
//   dry    how much more it turns outside than inside. Flat patterns have little of this
export const oils=[
 {name:'Maple',about:'A friendly pattern, dry on the outside. Hooks turn a little more as it wears.',grip:[0,.15],dry:.5},
 {name:'Butter',about:'Long and heavy. Hooks turn late and less, so play closer to the pocket.',grip:[-.2,-.1],dry:.3},
 {name:'Gravy',about:'Thick in the middle and dry outside. A hook thrown too wide finds its way back.',grip:[-.1,.05],dry:.7},
 {name:'Toast',about:'Short and light. Hooks turn more, so start further inside.',grip:[.12,.27],dry:.35},
 {name:'Olive',about:'Flat from side to side. Nothing helps a miss, so be accurate.',grip:[0,.1],dry:.1},
 {name:'Popcorn',about:'Thin oil that wears quickly. Move inside as your hook grows.',grip:[-.05,.25],dry:.4},
 {name:'Mustard',about:'The oil carries down the lane. Hooks turn a little less as you go.',grip:[.05,-.08],dry:.4}
]
// The oil of a Classic game on the usual lanes: forgiving, and worn by about a board over a game.
export const houseOil={name:'House',grip:[0,.2],dry:.4}
export const oilNamed=name=>oils.find(o=>o.name===name)
// The oil of a moment. Seven oils over four a month, so each one moves through the month.
export function oilAt(time){
 const d=pacific(time),month=(d.getUTCFullYear()-2027)*12+d.getUTCMonth(),part=Math.min(3,Math.floor((d.getUTCDate()-1)/7))
 return oils[((month*4+part)%oils.length+oils.length)%oils.length]
}
// When the next one goes down.
export function oilUntil(time){
 const d=pacific(time),part=Math.min(3,Math.floor((d.getUTCDate()-1)/7))
 return midnight(d.getUTCFullYear(),d.getUTCMonth()+(part===3?1:0),part===3?1:8+part*7)
}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
// Where a ball crosses the end of the oil, 40 feet down the lane, before its hook.
const end=.66,middle=.43
// How much more a hook turns in this frame, thrown from here at this angle.
export function gripOf({grip:[fresh,worn],dry},frame,offset,aim){
 return fresh+(worn-fresh)*clamp((frame-1)/9,0,1)+dry*clamp((Math.abs(offset+aim*.011*end)-middle)/.25,-1,1)
}
// Four decimals are plenty, and make a throw short to send.
export const tidy=n=>Math.round(n*1e4)/1e4
// What the lane does to a throw, on top of how far it strays by itself.
export function oiled({aim,spin,speed},{oil,frame,hook,offset,at}){
 const off=tidy(aim)
 return {aim:off,spin:tidy(spin+hook*gripOf(oil,frame,offset,at+off)),speed:tidy(speed)}
}
// How a bot allows for the oil: it knows what the lane did a frame ago, and aims for that.
export function allowFor(shot,{oil,frame,z}){
 const was=Math.max(1,frame-1),miss=curve(z,{...plain,...shot,spin:shot.spin*(1+gripOf(oil,was,shot.offset,shot.aim))})-curve(z,{...plain,...shot})
 return {...shot,aim:clamp(Math.round(shot.aim-miss/(.011*z/14)),-100,100)}
}
// A throw as a short list, for the server to bowl again. See server/replay.js. The last number
// says which rules it was bowled by. Throws from before 2 January 2027 have none.
export const rules=2
export const proof=({offset,aim,spin,pace,snap,loft,whirl,granny,two,wobble,swiped})=>[offset,aim,spin,pace,snap,loft,whirl,+granny,wobble.aim,wobble.spin,wobble.speed,+!!swiped,+!!two,rules]
export const unproof=([offset,aim,spin,pace,snap,loft,whirl,granny,a,b,c,swiped,two,rules=1])=>({offset,aim,spin,pace,snap,loft,whirl,granny:!!granny,two:!!two,wobble:{aim:a,spin:b,speed:c},swiped:!!swiped,rules})
