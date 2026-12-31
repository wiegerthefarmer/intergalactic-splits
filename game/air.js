// The live broadcast. Each phone sends the score sheet of its own bowlers and how
// they threw, and whoever chooses Watch sees the same game a few seconds later.
// This file writes and reads those sheets and picks whom to follow. The bots of
// attract.js bowl while nobody real does. game.js shows both.
import {nearby,onNearby} from './live.js'
import {modes,last} from './modes.js'

// A bowler counts as away after this long without a throw. After `patient`, the
// broadcast cuts to somebody else who has just thrown.
const away=90000,patient=20000
const fine=x=>Math.round(x*1e4)/1e4
const points=pins=>pins.map(({x,z})=>[fine(x),fine(z)])
// Whether a frame is finished. `i` counts from 0.
export function done(f,i,mode){
 const all=mode.pins(i+1)
 if(!f?.length)return false
 if(mode.single)return true
 return i<last(mode)-1?f.length===2||f[0]===all:f.length===3||f.length===2&&f[0]+f[1]<all
}
const copy=cast=>cast.map(p=>({...p,frames:p.frames.map(f=>[...f])}))
// Who bowls next, and in which frame. Nothing if the game is over.
export function turnOf(cast,mode){
 for(let i=0;i<last(mode);i++)for(let p=0;p<cast.length;p++)if(!cast[p].out&&!done(cast[p].frames[i],i,mode))return {p,i}
 return null
}
// Empty frames say nothing, and leaving them out keeps a sheet the same between throws.
const trim=frames=>{const list=frames.map(f=>[...f]);while(list.length&&!list.at(-1).length)list.pop();return list}
export const marks=cast=>JSON.stringify(cast.map(p=>trim(p.frames)))
// What this device sends: its own bowlers and, in the middle of a frame, the pins still up.
export function sheetOf({players,played,theme,standing},pack){
 const cast=players.map(p=>({...pack(p),frames:trim(p.frames),...p.quit<=played?{out:true}:{}}))
 return {theme,cast,left:standing??[]}
}
// How a ball was thrown. `was` lists the pins that stood, unless it was a full rack.
export const throwOf=({p,pose,v,wobble,pins,full})=>({p,...pose,v,wobble,...pins.length<full?{was:points(pins)}:{}})

// Everything here comes from somebody else's device, so a sheet has to add up.
function legal(cast,mode){
 return cast.length>0&&cast.every(({frames})=>frames.length<=last(mode)&&frames.every((f,i)=>{
   const all=mode.pins(i+1),end=i===last(mode)-1
   if(i<frames.length-1&&!done(f,i,mode)||f.length>(mode.single?1:end?3:2)||f.some(n=>n>all))return false
   if(mode.single||f.length<2)return true
   if(!end)return f[0]+f[1]<=all&&!(f[0]===all)
   if(f[0]<all&&f[0]+f[1]>all||f.length===3&&f[0]+f[1]<all)return false
   return f.length<3||f[0]<all||f[1]===all||f[1]+f[2]<=all
 }))
}
// A sheet as a game to continue. With a `shot` it goes back to just before that ball.
export function gameOf(at,shot){
 const mode=modes.find(m=>m.name===at?.mode),sheet=at?.sheet
 if(!mode||!sheet||!legal(sheet.cast,mode))return null
 const cast=copy(sheet.cast)
 let left=sheet.left
 if(shot){
   const f=cast[shot.air?.p]?.frames.at(-1)
   if(!f?.length||f.pop()!==shot.n)return null
   left=shot.air.was??[]
 }
 const turn=turnOf(cast,mode)
 if(!turn||shot&&turn.p!==shot.air.p)return null
 // Everyone who is still in has the current frame open.
 for(const p of cast)if(!p.out){p.frames=p.frames.slice(0,turn.i+1);while(p.frames.length<turn.i+1)p.frames.push([])}else if(!p.frames.length)p.frames.push([])
 // Pins down since the last full rack. The tenth frame can hold more than one.
 const all=mode.pins(turn.i+1),up=all-cast[turn.p].frames[turn.i].reduce((k,n)=>(k+n)%all,0)
 const pins=up<all&&left.length===up?left.map(([x,z])=>({x,z})):null
 if(up<all&&!pins)return null
 return {mode,theme:sheet.theme,players:cast.map(({out,...p})=>({...p,...out?{quit:0}:{}})),current:turn.p,pins,played:cast.reduce((s,p)=>s+p.frames.flat().length,0)}
}

// Throws wait here until the broadcast has time for them.
const feed=new Map()
let on=false
export function listen(value){on=value;feed.clear();if(on)for(const [id] of nearby)hear(id)}
function hear(id,shot){
 const at=nearby.get(id)
 let one=feed.get(id)
 if(!one&&(!at?.sheet||at.walk||at.offer))return
 if(!one)feed.set(id,one={shots:[],heard:performance.now(),marks:''})
 if(at?.sheet){
   one.at=at
   const now=marks(at.sheet.cast);if(now!==one.marks){one.marks=now;one.heard=performance.now()}
 }
 // The sheet that includes a throw always arrives just before it.
 if(shot?.air&&at?.sheet){one.shots.push({at,shot});one.heard=performance.now();if(one.shots.length>3)one.shots.shift()}
 if(!at&&!one.shots.length)feed.delete(id)
}
onNearby((id,shot)=>{
 if(!on)return
 if(id)hear(id,shot);else for(const one of [...feed.keys()])hear(one)
})
export const follow=id=>feed.get(id)
export const here=id=>!!nearby.get(id)?.sheet
const lively=now=>[...feed].filter(([id,one])=>one.shots.length||here(id)&&now-one.heard<away&&gameOf(one.at))
export const count=(now=performance.now())=>lively(now).length
// Someone with a throw to show comes first, then friends, then whoever threw last.
// `after` asks for the next one along, for the button.
export function choose({except,after,now=performance.now()}={}){
 const list=lively(now)
 if(after!==undefined){const ids=list.map(([id])=>id);return ids.length?ids[(ids.indexOf(after)+1)%ids.length]:undefined}
 return list.filter(([id])=>id!==except).sort(([,a],[,b])=>!!b.shots.length-!!a.shots.length||!!b.at.pal-!!a.at.pal||b.heard-a.heard)[0]?.[0]
}
// Whether to leave the bowler on screen, who is not throwing right now.
export function restless(id,since,now=performance.now()){
 const one=feed.get(id)
 if(one?.shots.length)return false
 if(!one||!here(id)||now-one.heard>away)return true
 const other=choose({except:id,now})
 return now-since>patient&&!!other&&feed.get(other).shots.length>0
}
