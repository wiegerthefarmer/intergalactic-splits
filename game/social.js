// Keep a single avatar per visitor. Position packets change targets only,
// so movement doesn't recreate meshes or refresh the friends board.
import * as T from 'three'
import {nearby} from './live.js'
import {figure} from './figure.js'
import {tagFor,challenge} from './nametag.js'
import {snack} from './snacks.js'
import {walk,act,soften,cycleOf,heldFood} from './moves.js'
import {sameLook} from './looks.js'

export function gesture(f,action,t,hand){
 const move=action==='Wave'?'Ready':action==='Dance'?f.look.move:action
 if(!['Wave','Clap','Cheer','Dance','Sit'].includes(action))return false
 act(f,move,t,{hand})
 return true
}
const body=new T.Box3(),middle=new T.Vector3(),size=new T.Vector3()
export function company(scene,mats,offset=0){
 const people=new Map()
 function remove(id){
   const {f,tag,treat}=people.get(id)
   if(treat){scene.remove(treat);treat.dispose()}
   scene.remove(f.group,tag);f.dispose();tag.material.map.dispose();tag.material.dispose()
   people.delete(id)
 }
 function step(dt,t,cam,gap,tier){
   const walkers=[...nearby].filter(([,at])=>at.walk)
     .sort((a,b)=>!!b[1].pal-!!a[1].pal).slice(0,[11,8,5][tier]??5)
   for(const [id,{f,name}] of people){
     const at=walkers.find(([key])=>key===id)?.[1]
     if(!at||!sameLook(f.look,at.player.look)||name!==at.player.name)remove(id)
   }
   let made=false
   for(const [id,{player,walk:goal,duel}] of walkers){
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
     if(o.action!==goal.action){
       o.action=goal.action;o.since=t
       const label={Claw:'Claw',Snack:'Snack',Arcade:'Arcade',Watch:'Watching'}[o.action]
       const next=tagFor(o.name+(label?' · '+label:''))
       tag.material.map.dispose();tag.material.dispose();tag.material=next.material;tag.scale.copy(next.scale)
     }
     if(o.food!==goal.food){
       if(o.treat){scene.remove(o.treat);o.treat.dispose();o.treat=null}
       o.food=goal.food
       if(mats&&Number.isInteger(o.food)){o.treat=snack(o.food,mats,0,true);scene.add(o.treat)}
     }
     const seated=o.action==='Sit'
     p.y=seated?.42*f.hip:0
     challenge(tag,duel)
     tag.position.set(p.x,p.y+f.height+(seated?-.24:.34),p.z)
     tag.visible=f.group.visible=Math.hypot(cam.x-p.x,cam.z-offset-p.z)>gap
     if(o.treat)o.treat.visible=tag.visible
     if(!tag.visible)continue
     const food=o.food??-1
     if(speed>.15&&!seated)walk(f,{phase:o.stride+=d*k/cycleOf(f,speed),speed},t,{hand:player.hand,food})
     else if(!gesture(f,o.action,t-o.since,player.hand))act(f,'idle',t,{hand:player.hand,food})
     if(o.action==='Arcade'||o.action==='Claw'){
       for(const side of ['R','L']){
         f.bone['arm'+side].rotation.x=-.8
         f.bone['elbow'+side].rotation.x=-.65+.15*Math.sin(t*7+(side==='L'?3:0))
       }
     }
     soften(f,dt)
     if(o.treat){f.group.updateWorldMatrix(true,true);heldFood(f,player.hand,food,o.treat);o.treat.position.z-=offset}
   }
 }
 // Which challenger a tap lands on.
 function pick(ray){
   const up=[...people].filter(([id,o])=>nearby.get(id)?.duel&&o.tag.visible)
   const hit=ray.intersectObjects(up.map(([,o])=>o.tag))[0]?.object
   const by=hit?up.find(([,o])=>o.tag===hit||o.tag===hit.parent):up.filter(([,o])=>ray.ray.intersectsBox(body.setFromCenterAndSize(middle.copy(o.f.group.position).setY(o.f.height/2),size.set(.7,o.f.height,.7))))
     .sort((a,b)=>a[1].f.group.position.distanceTo(ray.ray.origin)-b[1].f.group.position.distanceTo(ray.ray.origin))[0]
   return by?.[0]
 }
 return {step,pick,clear(){for(const id of people.keys())remove(id)}}
}
