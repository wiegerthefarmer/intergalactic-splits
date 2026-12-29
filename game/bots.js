// Bots to bowl against. They are the regulars from looks.js, each with a style of
// their own, and they throw through the same physics as everybody else. This file
// deals them, decides their shots and can bowl one without showing it.
import {cast,sameLook} from './looks.js'
import {impact,rackShape,entry} from './physics.js'
import {flight,curve,plain} from './shots.js'
import {release} from './throw.js'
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
 return {hand:part(4)<.2?-1:1,granny:part(9)<.13,spin:26+Math.round(part(14)*28),pace:9.8+part(20)*1.8}
}
const clash=(regular,taken)=>taken.some(p=>same(p.name,regular.name)||sameLook(p.look,regular.look))
// Somebody who is not playing yet. `taken` holds players, or anyone to avoid.
export function dealBot(taken,random=Math.random){
 const free=cast.filter(c=>!clash(c,taken))
 return free[Math.floor(random()*free.length)].name
}
// Turns names into players, on balls that nobody else has. A bot who has the name
// or the look of a person at the lane makes way for another.
export function seatBots(names,level,people,balls){
 const seated=[]
 for(const wanted of names){
   const taken=[...people,...seated]
   let regular=cast.find(c=>c.name===wanted)
   if(!regular||clash(regular,taken)){const name=dealBot(taken);regular=cast.find(c=>c.name===name)}
   const {hand,granny}=styleOf(regular.name)
   let skin=hash(regular.name)%balls
   while(taken.some(p=>p.skin===skin))skin=(skin+1)%balls
   seated.push({name:regular.name,look:regular.look,hand,granny,bumpers:false,skin,bot:level})
 }
 return seated
}
// Where a bot stands and aims. `full` is the size of a fresh rack.
export function plan(pins,{name,hand,granny,bot},full,random=Math.random){
 const {miss,spare,wild}=levelOf(bot)??levels[1],style=styleOf(name),fresh=pins.length===full
 const off=(fresh?miss:spare)*(random()<wild?2.6:1)
 return lineUp(pins,{hand,granny,spin:style.spin,pace:style.pace,miss:off},full)
}
// Bowl a shot out of sight, a slice at a time so a phone stays awake. It follows
// roll() in game.js step for step. Returns what went down and what still stands.
export function* bowlQuietly(pins,{offset,aim,spin,pace=plain.pace},{full=10,granny,wobble=release()}={}){
 const {rows,half}=rackShape(full),big=full>10
 const gate=big?entry(pins):13.45,v=pace*wobble.speed*.895*(granny?.78:1)
 const path=t=>curve(t,{...plain,offset,aim:aim+wobble.aim,spin:spin+wobble.spin,granny,pace})
 for(let z=flight(0);z<gate;z+=.05)if(Math.abs(path(z))>half+.02)return {n:0,gutter:true,standing:pins.map(({x,z})=>({x,z}))}
 const step=impact(pins,path(gate),(path(gate+.01)-path(gate))*100*v,v,()=>{},null,7.26*(1+(rows-4)*.12),gate,half,0)
 let after=0,fallen=0,last=0
 for(;;){
   for(let i=0;i<24;i++){step();after+=1/240}
   const down=pins.filter(p=>p.down).length
   if(down>fallen){fallen=down;last=after}
   const moving=pins.some(p=>p.settling)||big&&after-last<.6
   if(after>=2.05&&!(moving&&after<(big?6:3.5)))break
   yield
 }
 const standing=pins.filter(p=>!p.down).map(({x,z})=>({x,z}))
 return {n:pins.length-standing.length,gutter:false,standing}
}
