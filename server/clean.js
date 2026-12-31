// Everything from a phone is checked before it is stored or passed on.
import {rude,nickname,nameLimit} from '../game/names.js'
export const text=(v,max)=>typeof v==='string'?v.slice(0,max):''
// Names that read the same count as the same name: "Bailey", "bailey " and "Bailey!".
export function nameKey(name){
 const plain=name.normalize('NFKC').toLowerCase().trim()
 return plain.replace(/[^\p{L}\p{N}]/gu,'')||plain
}
export const number=(v,max)=>Number.isFinite(v)?Math.max(-max,Math.min(max,v)):0
export const cleanLook=look=>Object.fromEntries(Object.entries(look&&typeof look==='object'?look:{}).slice(0,24).map(([k,v])=>[k.slice(0,12),text(v,20)]))
export const cleanPlayer=p=>({
 name:text(p?.name,nameLimit)||'Player',hand:p?.hand===-1?-1:1,bumpers:p?.bumpers===true,granny:p?.granny===true,two:p?.two===true,skin:text(p?.skin,20),look:cleanLook(p?.look)
})
// How a bowler stands, and how the ball left the hand.
export const cleanAim=m=>({offset:number(m.offset,9),aim:number(m.aim,100),spin:number(m.spin,100),wind:number(m.wind,2),granny:m.granny===true,two:m.two===true,bumpers:m.bumpers===true,
 snap:number(m.snap,1),loft:Math.max(0,number(m.loft,1)),whirl:number(m.whirl,1),...m.pace===undefined?{}:{pace:number(m.pace,30)}})
export const cleanThrow=m=>({...cleanAim(m),v:number(m.v,30),wobble:{aim:number(m.wobble?.aim,10),spin:number(m.wobble?.spin,20),speed:number(m.wobble?.speed,2)}})
export function cleanRoll(m){
 const list=v=>Array.isArray(v)?v.slice(0,105):[]
 return {n:Math.max(0,Math.min(105,Math.round(number(m.n,105)))),down:list(m.down).map(i=>number(i,105)),standing:list(m.standing).map(q=>[number(q?.[0],20),number(q?.[1],30)])}
}
// What friends see of each other while both have the game open.
const whole=(v,max)=>Math.max(0,Math.min(max,Math.round(number(v,max))))
// Strangers see it too, so a name nobody should read becomes a nickname.
export const polite=p=>rude(p.name)?{...p,name:nickname(p.look)}:p
// The score sheet of a game, for whoever watches the broadcast. Phones check that it adds up.
const spots=(v,max)=>(Array.isArray(v)?v:[]).slice(0,max).map(q=>[number(q?.[0],20),number(q?.[1],30)])
export const cleanSheet=m=>m&&typeof m==='object'&&Array.isArray(m.cast)&&m.cast.length?{theme:text(m.theme,40),left:spots(m.left,105),
 cast:m.cast.slice(0,4).map(p=>({...polite(cleanPlayer(p)),frames:(Array.isArray(p?.frames)?p.frames:[]).slice(0,10).map(f=>(Array.isArray(f)?f:[]).slice(0,3).map(n=>whole(n,105))),...p?.out===true?{out:true}:{}}))}:null
const cleanAir=m=>({...cleanThrow(m),v:Math.max(4,number(m.v,30)),p:whole(m.p,3),...Array.isArray(m.was)?{was:spots(m.was,105)}:{}})
export const cleanAt=m=>m&&typeof m==='object'?{player:polite(cleanPlayer(m.player)),...typeof m.offer==='string'&&/^[A-Z2-9]{5}$/.test(m.offer)?{offer:m.offer}:{},mode:text(m.mode,20),frame:whole(m.frame,10),score:whole(m.score,2000),perfect:m.mode==='Classic'&&m.frame>=7&&m.perfect===true,...m.sheet?{sheet:cleanSheet(m.sheet)}:{}}:null
export function cleanShot(m){
 const {n,down,standing}=cleanRoll(m)
 return {n,down,standing,full:whole(m.full,105),fresh:m.fresh===true,mark:['X','/'].includes(m.mark)?m.mark:'',v:Math.max(4,number(m.v,30)),path:(Array.isArray(m.path)?m.path:[]).slice(0,8).map(x=>number(x,3)),...m.air&&typeof m.air==='object'?{air:cleanAir(m.air)}:{}}
}

// Only game coordinates and preset actions cross the live socket.
export function cleanWalk(m){
 if(!m||![m.x,m.z,m.yaw].every(Number.isFinite))return null
 const action=['Wave','Clap','Cheer','Dance','Sit','Snack','Arcade','Claw','Watch'].includes(m.action)?m.action:''
 const walk={x:number(m.x,25.35),z:Math.max(-6,number(m.z,14.55)),yaw:number(m.yaw,Math.PI),action}
 if(action==='Snack'&&Number.isInteger(m.food)&&m.food>=0&&m.food<6)walk.food=m.food
 if(action==='Arcade'&&Number.isInteger(m.machine)&&m.machine>=0&&m.machine<10){
   walk.machine=m.machine
   if(Number.isFinite(m.score))walk.score=whole(m.score,99999999)
 }
 return walk
}
