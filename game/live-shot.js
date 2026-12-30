import {freshRack} from './physics.js'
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
export function replayThrow(view,id,shot,player){
   if(!shot.standing.length)return
   const pins=shot.standing.map(([x,z])=>({x,z})),half=Math.max(1,...pins.map(p=>Math.abs(p.x)+.13))
   const rack=shrink({pins,falls:new Set(shot.down),full:shot.full,half})
   if(shot.path.length<2)return
   view.throwFor(id,{...shot,player,pins:rack,left:rack.filter(p=>!p.falls)})
}
