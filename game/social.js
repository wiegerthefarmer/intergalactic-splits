// Keep a single avatar per visitor. Position packets change targets only,
// so movement doesn't recreate meshes or refresh the friends board.
import {nearby} from './live.js'
import {figure} from './figure.js'
import {tagFor} from './nametag.js'
import {walk,act,soften,cycleOf} from './moves.js'
import {sameLook} from './looks.js'

export function gesture(f,action,t,hand){
 const move=action==='Wave'?'Ready':action==='Dance'?f.look.move:action
 if(!['Wave','Clap','Cheer','Dance','Sit'].includes(action))return false
 act(f,move,t,{hand})
 return true
}
export function company(scene){
 const people=new Map()
 function remove(id){
   const {f,tag}=people.get(id)
   scene.remove(f.group,tag);f.dispose();tag.material.map.dispose();tag.material.dispose()
   people.delete(id)
 }
 function step(dt,t,cam,gap,tier){
   const walkers=[...nearby].filter(([,at])=>at.walk)
     .sort((a,b)=>!!b[1].pal-!!a[1].pal).slice(0,[11,8,5][tier])
   for(const [id,{f,name}] of people){
     const at=walkers.find(([key])=>key===id)?.[1]
     if(!at||!sameLook(f.look,at.player.look)||name!==at.player.name)remove(id)
   }
   let made=false
   for(const [id,{player,walk:goal}] of walkers){
     if(!people.has(id)){
       if(made)continue
       made=true
       const f=figure(player.look,{detail:.44,hand:player.hand}),tag=tagFor(player.name)
       f.group.position.set(goal.x,0,goal.z);f.group.rotation.y=goal.yaw
       people.set(id,{f,tag,name:player.name,stride:0})
       scene.add(f.group,tag)
     }
     const o=people.get(id),{f,tag}=o,p=f.group.position
     const dx=goal.x-p.x,dz=goal.z-p.z,d=Math.hypot(dx,dz)
     const k=d>3||d<.012?1:1-Math.exp(-dt*11),speed=Math.min(5,d*k/Math.max(.001,dt))
     p.x+=dx*k;p.z+=dz*k
     const turn=goal.yaw-f.group.rotation.y
     f.group.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-dt*12))
     if(o.action!==goal.action){o.action=goal.action;o.since=t}
     const seated=o.action==='Sit'
     p.y=seated?.42*f.hip:0
     tag.position.set(p.x,p.y+f.height+(seated?-.24:.34),p.z)
     tag.visible=f.group.visible=Math.hypot(cam.x-p.x,cam.z-p.z)>gap
     if(!tag.visible)continue
     if(speed>.15&&!seated)walk(f,{phase:o.stride+=d*k/cycleOf(f,speed),speed},t,{hand:player.hand})
     else if(!gesture(f,o.action,t-o.since,player.hand))act(f,'idle',t,{hand:player.hand})
     soften(f,dt)
   }
 }
 return {step,clear(){for(const id of people.keys())remove(id)}}
}
