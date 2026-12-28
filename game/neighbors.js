import {dressBall} from './glass.js'
import * as T from 'three'
import {vinyl} from './sculpt.js'
import {figure} from './figure.js'
import {act,deliver,soften} from './moves.js'
import {cast,sameLook} from './looks.js'
import {impact,freshRack,pinCenter} from './physics.js'
import {tagFor} from './nametag.js'

const smooth=t=>T.MathUtils.smoothstep(t,0,1)
const tau=Math.PI*2
export function populate({scene,box,oval:shape,enamel,navy,dark,cyan,pink,extras,spacing,contact,ball,stroll=false}){
 const lowPoly=new T.SphereGeometry(1,14,10)
 function oval(...args){
   const part=shape(...args)
   part.geometry=lowPoly
   return part
 }
 const colors=[0xff544b,0x40b5ff,0xef5ebe,0x15e6b8,0xffab21,0xb97bff,0xf6e644,0x429eff]
 const chrome=enamel(0x949eb7,{specular:0xffffff}),black=enamel(0x151427)
 // Draw the front surface once so overlapping clothes, faces and limbs
 // don't pile up into opaque patches on the translucent bowlers.
 const background=vinyl({transparent:true,opacity:.32,side:T.FrontSide})
 const depth=new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:true})
 const people=[]
 const tmp=new T.Object3D()
 extras.frustumCulled=false
 const group=(parent,x,y,z)=>{
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function makeBowler(lane,index){
   let x=lane*spacing,guest
   const shirt=enamel(colors[index],stroll?{}:{transparent:true,opacity:.42})
   const projectile=oval(shirt,0,0,0,.185,.185,.185)
   const shadow=contact(.82),ballShade=contact(.49)
   shadow.material=shadow.material.clone()
   shadow.material.opacity=.3
   ballShade.material=shadow.material
   const sweep=box(navy,x,1,-19.63,1.97,.18,.09)
   const cycle=10.7+index*.47,delay=[2,6,1,4.2,1.45,7,0,5][index]
   let last=-1,simulation,pins,aim,hitTime,rate,previous=-1
   let before=0
   // Someone playing on another device. They wait at the line until their next
   // throw arrives, then bowl it the way it really went.
   let live=null
   const queue=[]
   const alongPath=(path,travel)=>{
     const at=Math.min(path.length-1.001,travel/19.45*(path.length-1)),i=Math.floor(at)
     return path[i]+(path[i+1]-path[i])*(at-i)
   }
   const update=(time,sfx,shift,title)=>{
     if(guest)guest.group.visible=!title
     if(live)live.tag.visible=!title
     shadow.visible=sweep.visible=!title
     if(title){projectile.visible=ballShade.visible=false;previous=-1;return}
     x=lane*spacing+Math.sign(lane)*shift
     const age=time+delay,round=live?last:Math.floor(age/cycle)
     let phase=age%cycle
     if(live){
       // Keep up with someone who bowls faster than this.
       if(live.shot&&time-live.began>Math.max(9.2,hitTime+3.9)){live.rack=live.shot.fresh?freshRack():live.shot.left.map(p=>({x:p.x,z:p.z}));live.shot=null}
       while(queue.length>2)queue.shift()
       if(!live.shot&&queue.length){
         live.shot=queue.shift();live.began=time;previous=-1;simulation=null
         rate=Math.max(6,Math.min(13,live.shot.v*1.05));hitTime=3+19.45/rate
         pins=live.shot.pins.map(p=>({...p,startX:p.x,startZ:p.z}))
       }
       if(!live.shot)pins=live.rack.map(p=>({...p,startX:p.x,startZ:p.z}))
       phase=live.shot?time-live.began:0
     }else if(round!==last){
       last=round;previous=-1;simulation=null
       aim=Math.sin(round*23+index*31+.3)*.51
       rate=8.8+Math.cos(round*41+index)*1.65
       hitTime=3+19.45/rate
       pins=freshRack().map(p=>({...p,startX:p.x,startZ:p.z}))
     }
     // Walk up and throw, watch the pins, then turn around and walk back.
     const walk=smooth((phase-.6)/2.4),back=smooth((phase-6.5)/2.3),place=walk-back
     const crouch=smooth((phase-2.25)/.75)-smooth((phase-3.5)/1.1)
     const stride=Math.sin(place*tau*2)*.41,at=live?1.95-1.3*place:3.23-2.58*place
     if(guest){
       const {group:body}=guest,moving=phase>.6&&phase<4.7||phase>6.5&&phase<8.8
       body.position.set(x-.31,0,at)
       body.rotation.y=Math.PI*(1-smooth((phase-6.1)/.5)+smooth((phase-8.8)/.6))
       if(moving)deliver(guest,{stride:phase>6?-stride:stride,crouch,back:smooth((phase-1.5)/.85),through:smooth((phase-2.5)/.95),recover:smooth((phase-3.6)/1),t:time,seed:index})
       else{
         const down=pins.filter(p=>p.down).length,since=phase-hitTime-.5
         const mood=live?live.shot?.mark?guest.look.move:live.shot&&!live.shot.n?'Gutter':'idle':down===10?guest.look.move:down<4?'Gutter':'idle'
         act(guest,since>0&&phase<6.1?mood:'idle',since>0&&phase<6.1?since:time,{seed:index})
       }
       soften(guest,Math.min(.05,time-before))
     }
     before=time
     shadow.position.set(x-.31,.01,at)
     const flying=phase>=3
     if(!flying){
       if(guest){projectile.position.set(guest.grip[0],guest.grip[1]-.12,guest.grip[2]+.03);guest.bone.elbowR.localToWorld(projectile.position)}
       else projectile.position.set(x,.8,at)
       if(stroll&&guest)scene.worldToLocal(projectile.position)
       projectile.position.lerp(new T.Vector3(x,.185,0),smooth((phase-2.76)/.24))
     }else{
       if(previous>=0&&previous<3)sfx('botRoll',lane)
       const travel=(phase-3)*rate
       projectile.position.set(x+(live?alongPath(live.shot.path,travel):aim*travel/20),.185,-travel)
       if(live&&Math.abs(projectile.position.x-x)>1.02)projectile.position.y=.08
     }
     const missed=live&&(!live.shot||Math.abs(live.shot.path.at(-1))>1.02)
     if(phase>=hitTime&&phase<hitTime+1.65&&!missed){
       if(!simulation){
         // The pins that stood on the other device stand here too.
         if(live){const {path}=live.shot,end=path.at(-1);simulation=impact(pins.filter(p=>p.falls),end,(end-path.at(-2))*(path.length-1)/19.45*rate,rate,()=>{})}
         else simulation=impact(pins,aim*.9725,aim*rate/20,rate,()=>{})
         simulation.clock=0
         if(previous>=0)sfx('botHit',lane)
       }
       let p=simulation.position
       for(let i=0;i<34&&simulation.clock<phase-hitTime;i++){
         p=simulation.position=simulation();simulation.clock+=1/240
       }
       if(p)projectile.position.set(x+p.x,p.y,-6-p.z)
     }
     previous=phase
     projectile.visible=phase<hitTime+(missed?0:1.65)&&projectile.position.y>0
     if(live)live.tag.position.set(shadow.position.x,guest.height+.42,at)
     ballShade.visible=projectile.visible&&flying
     ballShade.position.set(projectile.position.x,.008,projectile.position.z)
     const clear=phase-hitTime-1.65
     sweep.position.y=1-.86*(smooth(clear/.35)-smooth((clear-1.32)/.35))
     sweep.position.z=-19.63-2.15*(smooth((clear-.35)/.8)-smooth((clear-1.4)/.6))
     for(let i=pins.length;i<10;i++){tmp.position.set(x,-2,0);tmp.updateMatrix();extras.setMatrixAt(index*10+i,tmp.matrix)}
     pins.forEach((p,i)=>{
       tmp.position.set(x+p.x,p.height??pinCenter,Math.min(-6-p.z,sweep.position.z-.17))
       const q=p.body?.quaternion
       if(q)tmp.quaternion.set(-q.x,-q.y,q.z,q.w)
       else tmp.quaternion.identity()
       if(clear>1.1){
         tmp.position.set(x+p.startX,pinCenter+.9*(1-smooth((clear-1.65)/.63)),-6-p.startZ)
         tmp.quaternion.identity()
       }
       if(clear>1.1&&(clear<1.65||live&&!live.shot.fresh&&p.falls))tmp.position.y=-2
       tmp.updateMatrix();extras.setMatrixAt(index*10+i,tmp.matrix)
     })
   }
   return {update,lane,
     get taken(){return live?.id},
     // Gives the lane to a real person, or back to a regular.
     seat(id,at){
       if(live&&(live.id!==id||!at)){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live=null;queue.length=0;last=-1;dressBall(projectile,null,shirt)}
       if(!at){this.invite(this.regular??cast[index%cast.length]);return}
       const p=at.player
       if(!live){live={id,shot:null,rack:freshRack(),began:0,look:null,name:null,tag:tagFor(p.name)};scene.add(live.tag);live.name=p.name}
       else if(live.name!==p.name){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live.tag=tagFor(p.name);live.name=p.name;scene.add(live.tag)}
       if(sameLook(live.look,p.look))return
       live.look=p.look
       if(guest){scene.remove(guest.group);guest.dispose()}
       guest=figure(p.look,{name:p.name,hand:p.hand,detail:.8})
       scene.add(guest.group)
       dressBall(projectile,p.skin,ball.material(p.skin))
     },
     throw(shot){if(live)queue.push(shot)},
     invite(regular){
       this.regular=regular
       if(live)return
       if(guest){scene.remove(guest.group);guest.dispose()}
       guest=figure(regular.look,{detail:.55})
       if(stroll){scene.add(guest.group);return}
       guest.mesh.material=background
       const surface=new T.SkinnedMesh(guest.mesh.geometry,depth)
       surface.bind(guest.mesh.skeleton,guest.mesh.bindMatrix)
       surface.boundingSphere=guest.mesh.boundingSphere
       surface.renderOrder=-1
       guest.group.add(surface)
       scene.add(guest.group)
     }}
 }
 for(let i=-4;i<=4;i++)if(i)people.push(makeBowler(i,people.length))
 // The regulars nobody plays as. They arrive one per frame, so nothing stalls.
 let arrivals=[]
 function fill(looks){
   arrivals=cast.filter(c=>!looks.some(look=>sameLook(look,c.look))).slice(0,people.length).map((c,i)=>[people[i],c])
 }
 // Walk-around uses an offset lane group, with no central return or bumpers.
 if(stroll)return {fill,step(time,sfx){
   const next=arrivals.shift()
   if(next)next[0].invite(next[1])
   for(const p of people)p.update(time,sfx,0,false)
   extras.instanceMatrix.needsUpdate=true
 }}
 // Real people take the lanes from the middle out. `here` lists them, friends
 // first, and anyone already bowling keeps their lane.
 function host(here){
   for(const p of people)if(p.taken&&!here.some(([id])=>id===p.taken))p.seat()
   const free=[-1,1,-2,2,-3,3,-4,4].map(lane=>people.find(p=>p.lane===lane))
   for(const [id,at] of here)(people.find(p=>p.taken===id)??free.find(p=>!p.taken))?.seat(id,at)
 }
 const throwFor=(id,shot)=>people.find(p=>p.taken===id)?.throw(shot)
 const laneOf=id=>people.find(p=>p.taken===id)?.lane
 // Return hood and parallel rails on the approach.
 const hood=group(scene,1.43,0,3.05)
 box(navy,0,.42,0,.74,.83,1.12,hood)
 oval(black,0,.81,0,.373,.26,.59,hood)
 box(dark,0,.62,.566,.52,.47,.03,hood)
 box(cyan,0,.89,.56,.5,.03,.034,hood)
 for(const side of [-1,1]){
   box(chrome,side*.124,.45,1.6,.05,.06,2.12,hood)
   box(navy,side*.25,.42,1.6,.094,.156,2.27,hood)
   box(pink,side*.25,.501,1.6,.047,.01,2.27,hood)
 }
 box(black,0,.24,2.69,.6,.53,.19,hood)
 box(navy,0,.27,1.63,.41,.1,2.1,hood)
 const rack=Array.from({length:4},()=>{
   const b=ball.mesh.clone()
   hood.add(b)
   return b
 })
 const ray=new T.Raycaster()
 function pick(cam,x,y){
   ray.setFromCamera(new T.Vector2(x,y),cam)
   return ray.intersectObjects(rack.filter(b=>b.visible).map(b=>b.children[0]),false)[0]?.object.userData.ball
 }
 const rails=group(scene,0,0,0)
 for(const sign of [-1,1]){
   box(navy,sign*1.043,.13,-9.81,.106,.26,19.62,rails)
   box(cyan,sign*1.043,.268,-9.81,.104,.018,19.62,rails)
 }
 let prev=1
 function animate({title,bumpers,returnTime,sfx,looking,order,shift}){
   const now=performance.now()/1000
   rails.visible=!title&&bumpers
   hood.visible=extras.visible=!title
   const next=!title&&arrivals.shift();if(next)next[0].invite(next[1])
   people.forEach(p=>p.update(now,sfx,shift,title))
   if(title)return
   extras.instanceMatrix.needsUpdate=true
   const t=smooth((now-returnTime)/.91)
   rack.forEach((b,index)=>{
     const id=order[index]
     b.visible=id!==undefined&&(index!==0||looking)
     if(!b.visible)return
     const shell=b.children[0]
     dressBall(shell,id,ball.material(id));shell.userData.ball=id
     b.position.set(0,.63,index===0?.38+.86*t:1.24+.39*index)
     b.rotation.x=-.96+(index===0?(t-1)*4.6:0)
   })
   if(t===1&&prev<1&&looking)sfx('rack')
   prev=t
 }
 return {animate,pick,rails,fill,host,throwFor,laneOf}
}
