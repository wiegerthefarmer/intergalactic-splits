import {midnight,pacific} from './clock.js'
// The oil on Pro lanes. Everyone in the world bowls on the same one, and it changes
// four times a month, on the 1st, 8th, 15th and 22nd at midnight Pacific time, so every ranked
// season has four. The game and the server both read the rules from here.
//   grip   how much more a hook turns, from the first frame to the tenth
//   lean   how far any ball slides to one side by the pins, in steps of the angle
export const oils=[
 {name:'Maple',about:'Slick at first, sticky at the end. Hooks turn a little more every frame.',grip:[-.2,.4],lean:[0,0]},
 {name:'Butter',about:'Slick all night. Hooks hardly turn, so bend them more.',grip:[-.4,-.15],lean:[0,0]},
 {name:'Gravy',about:'Thicker on one side. Every ball slides to the left.',grip:[-.1,.1],lean:[-7,-7]},
 {name:'Toast',about:'Dry, and getting drier. Hooks turn early and hard.',grip:[.1,.5],lean:[0,0]},
 {name:'Olive',about:'Starts straight. Frame by frame the ball slides further to the right.',grip:[-.1,-.1],lean:[0,9]},
 {name:'Popcorn',about:'Slides right at first and left at the end. Keep watching it.',grip:[0,.2],lean:[6,-6]},
 {name:'Mustard',about:'Gets slicker as you go. Hooks turn a little less every frame.',grip:[.2,-.3],lean:[0,0]}
]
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
const between=([a,b],q)=>a+(b-a)*q
export function wornTo({grip,lean},frame){
 const q=Math.min(1,Math.max(0,(frame-1)/9))
 return {grip:between(grip,q),lean:between(lean,q)}
}
// No finger draws the same swipe twice, so a swipe strays no more here than on
// house lanes. Buttons and sliders can repeat a hook exactly, so they stray more.
export const loose=3
// Four decimals are plenty, and make a throw short to send.
export const tidy=n=>Math.round(n*1e4)/1e4
// What the lane does to a throw, on top of how far it strays by itself.
export function oiled({aim,spin,speed},{oil,frame,hook,swiped}){
 const {grip,lean}=wornTo(oil,frame),far=swiped?1:loose
 return {aim:tidy(aim*far+lean),spin:tidy(spin*far+hook*grip),speed:tidy(speed)}
}
// A throw as a short list, for the server to bowl again. See server/replay.js.
export const proof=({offset,aim,spin,pace,snap,loft,whirl,granny,two,wobble,swiped})=>[offset,aim,spin,pace,snap,loft,whirl,+granny,wobble.aim,wobble.spin,wobble.speed,+swiped,...two?[1]:[]]
export const unproof=([offset,aim,spin,pace,snap,loft,whirl,granny,a,b,c,swiped,two])=>({offset,aim,spin,pace,snap,loft,whirl,granny:!!granny,two:!!two,wobble:{aim:a,spin:b,speed:c},swiped:!!swiped})
