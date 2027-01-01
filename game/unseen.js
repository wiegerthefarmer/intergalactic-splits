// Bowls without showing it, for bots whose turn is skipped and for the server when it
// checks a ranked game.
import {impact,rackShape,entry} from './physics.js'
import {flight,curve,plain,revs,sideways} from './shots.js'
import {release} from './throw.js'

// Bowl a shot out of sight, a slice at a time so a phone stays awake. It follows
// roll() in game.js step for step. Returns what went down and what still stands.
export function* bowlQuietly(pins,{offset,aim,spin,pace=plain.pace,snap=0,loft=0,whirl=0},{full=10,granny,two,wobble=release({two}),lane={},early=false}={}){
 const {rows,half}=rackShape(full),big=full>10
 const gate=big?entry(pins):13.45,v=pace*wobble.speed*.895*(granny?.78:1)*(lane.rush??1)
 const path=t=>curve(t,{...lane,offset,aim:aim+wobble.aim,spin:spin+wobble.spin,granny,two,snap,loft,whirl,pace})
 for(let z=flight(loft);z<gate;z+=.05)if(Math.abs(path(z))>half+.02)return {n:0,gutter:true,standing:pins.map(({x,z})=>({x,z}))}
 const step=impact(pins,path(gate),(path(gate+.01)-path(gate))*100*v,v,()=>{},null,7.26*(1+(rows-4)*.12),gate,half,whirl,{...lane,revs:revs({two,spin:spin+wobble.spin}),early,turn:sideways(gate,v,{...lane,offset,aim:aim+wobble.aim,spin:spin+wobble.spin,granny,two,snap,loft,whirl,pace}).turn})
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
