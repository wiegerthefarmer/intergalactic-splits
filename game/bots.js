// Bots to bowl against. They are the regulars from looks.js, each with a style of
// their own, and they throw through the same physics as everybody else. This file
// deals them and decides their shots.
import {cast,sameLook} from './looks.js'
import {lineUp} from './attract.js'

// `miss` is how far off the target a bot usually is, in lane units. `spare` does
// the same for a second ball, and `wild` is how often a throw goes badly wrong.
export const levels=[
 {name:'Easy',about:'Still learning. Usually scores 80 to 120.',miss:.46,spare:.5,wild:.22},
 {name:'Normal',about:'Bowls every week. Usually scores 120 to 170.',miss:.15,spare:.17,wild:.04},
 {name:'Hard',about:'Rarely misses. Usually scores 160 to 220.',miss:.055,spare:.07,wild:0}
]
export const levelOf=name=>levels.find(l=>l.name===name)
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase()
const hash=name=>[...name].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
// Every regular always bowls the same way: the hand, the hook and the speed.
export function styleOf(name){
 const n=hash(name),part=k=>(n>>>k)%16/15
 const granny=part(9)<.13
 return {hand:part(4)<.2?-1:1,granny,two:!granny&&part(17)<.1,spin:26+Math.round(part(14)*28),pace:9.8+part(20)*1.8}
}
const clash=(regular,taken)=>taken.some(p=>same(p.name,regular.name)||sameLook(p.look,regular.look))
// Somebody who is not playing yet. `taken` holds players, or anyone to avoid.
export function dealBot(taken,random=Math.random){
 const free=cast.filter(c=>!clash(c,taken))
 return free[Math.floor(random()*free.length)].name
}
// The champion of a stop on the alley tour, who never makes way. See tour.js.
export function seatChampion(name,level,person,balls){
 const {look}=cast.find(c=>c.name===name),{hand,granny,two}=styleOf(name),skin=hash(name)%balls
 return {name,look,hand,granny,two,bumpers:false,skin:skin===person.skin?(skin+1)%balls:skin,bot:level}
}
// Turns names into players, on balls that nobody else has. A bot who has the name
// or the look of a person at the lane makes way for another.
export function seatBots(names,level,people,balls){
 const seated=[]
 for(const wanted of names){
   const taken=[...people,...seated]
   let regular=cast.find(c=>c.name===wanted)
   if(!regular||clash(regular,taken)){const name=dealBot(taken);regular=cast.find(c=>c.name===name)}
   const {hand,granny,two}=styleOf(regular.name)
   let skin=hash(regular.name)%balls
   while(taken.some(p=>p.skin===skin))skin=(skin+1)%balls
   seated.push({name:regular.name,look:regular.look,hand,granny,two,bumpers:false,skin,bot:level})
 }
 return seated
}
// Where a bot stands and aims. `full` is the size of a fresh rack.
export function plan(pins,{name,hand,granny,two,bot},full,random=Math.random,ice=false){
 const {miss,spare,wild}=levelOf(bot)??levels[1],style=styleOf(name),fresh=pins.length===full
 const off=(fresh?miss:spare)*(random()<wild?2.6:1)
 return lineUp(pins,{hand,granny,two,spin:style.spin,pace:style.pace,miss:off,ice},full)
}
