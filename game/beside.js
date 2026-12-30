// The people on the lanes beside you: turns what their devices send into throws
// for the alley, and lists them on small buttons that turn you to face them.
import {freshRack} from './physics.js'
import {nearby,onNearby} from './live.js'
import {teams as sides} from './league.js'

const $=s=>document.querySelector(s),calls=new Map()
const box=Object.assign(document.createElement('div'),{id:'beside'})
$('#roster').after(box)
// A lane beside yours has ten pins. A bigger rack is shown by the pins that
// stand in the same places.
function shrink({pins,falls,full,half}){
 if(full<=10)return pins.map((p,i)=>({...p,falls:falls.has(i)}))
 const spots=freshRack(),far=Math.max(...pins.map(p=>p.z)),near=Math.min(...pins.map(p=>p.z)),back=Math.max(...spots.map(p=>p.z))
 return spots.map(s=>{
   const x=s.x/.87*(half-.13),z=near+(s.z-14)/(back-14)*(far-near)
   const i=pins.reduce((best,p,i)=>Math.hypot(p.x-x,p.z-z)<Math.hypot(pins[best].x-x,pins[best].z-z)?i:best,0)
   return {...s,falls:falls.has(i)}
 })
}
// What this device sends about a throw: the pins that stood, which fell, and
// where the ball ran, as a share of the lane's width.
export function describe({pins,trace,half,gate,v,n,full,fresh,mark}){
 const at=z=>{const i=trace.findIndex(p=>p.z>=z),b=trace[i<0?trace.length-1:i],a=trace[Math.max(0,(i<0?trace.length:i)-1)];return b.z===a.z?b.x:a.x+(b.x-a.x)*Math.min(1,(z-a.z)/(b.z-a.z))}
 const fine=x=>Math.round(x*1e3)/1e3
 return {n,full,fresh,mark,v,down:pins.flatMap((p,i)=>p.down?[i]:[]),standing:pins.map(({x,z})=>[fine(x),fine(z)]),path:Array.from({length:8},(_,i)=>fine(at(gate*i/7)/half))}
}
// `face` turns the player to a lane. `skip` leaves out people already in their
// game. In a league `teams` lists the lanes, and nobody else is in the alley.
export function neighbors({view,face,skip,teams}){
 function show(){
   const now=teams()
   if(now){
     box.replaceChildren()
     view.host(now.lanes.filter(l=>l.team!==now.own).map(l=>['team-'+l.team,{player:l.players[l.current],lane:l.team-now.own,tag:sides[l.team].name}]),true)
     return
   }
   // Friends come first, then whoever has been here longest.
   const here=[...nearby].filter(([,at])=>!at.walk&&!skip(at.player)).sort((a,b)=>!!b[1].pal-!!a[1].pal).slice(0,8)
   view.host(here)
   box.replaceChildren(...here.filter(([id])=>view.laneOf(id)!==undefined).slice(0,3).map(([id,at])=>{
     const b=document.createElement('button'),img=document.createElement('img'),text=document.createElement('span')
     b.type='button';img.alt='';img.src=view.face(at.player.look);text.textContent=at.player.name+' · '+(calls.get(id)??('Frame '+at.frame+(at.score?' · '+at.score:'')))
     // Only a face, so the lane stays in view. The words come out for a strike or a spare.
     b.className=(calls.has(id)?'hot':'')+(at.pal?' pal':'');b.title=text.textContent;b.setAttribute('aria-label','Watch '+at.player.name+' bowl');b.onclick=()=>face(view.laneOf(id))
     b.append(img,text);return b
   }))
 }
 function pass(id,shot,player){
   if(!shot.standing.length)return
   const pins=shot.standing.map(([x,z])=>({x,z})),half=Math.max(1,...pins.map(p=>Math.abs(p.x)+.13))
   const rack=shrink({pins,falls:new Set(shot.down),full:shot.full,half})
   if(shot.path.length<2)return
   view.throwFor(id,{...shot,player,pins:rack,left:rack.filter(p=>!p.falls)})
   if(!shot.mark||player)return
   // Said once the pins have fallen on that lane too.
   setTimeout(()=>{calls.set(id,shot.mark==='X'?'Strike!':'Spare!');show();setTimeout(()=>{calls.delete(id);show()},3500)},5500)
 }
 onNearby((id,shot)=>{
   if(teams())return
   if(shot)pass(id,shot);else show()
 })
 show()
 return {show,laneOf:view.laneOf,shot({team,p,shot}){pass('team-'+team,shot,teams()?.lanes.find(l=>l.team===team)?.players[p])}}
}
