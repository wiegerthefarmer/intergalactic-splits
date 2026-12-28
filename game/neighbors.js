import {dressBall} from './glass.js'
import * as T from 'three'
import {vinyl} from './sculpt.js'
import {figure} from './figure.js'
import {act,deliver,underhand,soften,heldBall,heldTurn,handoff,followTime,pickUp,standOff,paces,walk as strolls} from './moves.js'
import {cast,sameLook} from './looks.js'
import {impact,freshRack,pinCenter} from './physics.js'
import {tagFor} from './nametag.js'

const smooth=t=>T.MathUtils.smoothstep(t,0,1)
const clamp=x=>T.MathUtils.clamp(x,0,1),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
// Neighboring lanes share a ball return, and the bowler fetches from its side.
const returnZ=4.25,returnOf=lane=>Math.sign(lane)*(lane%2?1:-1)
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
   const loose=handoff(),waiting=new T.Vector3(),turned=new T.Quaternion(),rollAxis=new T.Vector3(1,0,0)
   // Some of the regulars roll it with two hands.
   let two=false,hand=1
   let last=-1,simulation,pins,aim,hitTime,rate,previous=-1
   let before=0
   // Someone playing on another device. They wait at the line until their next
   // throw arrives, then bowl it the way it really went.
   let live=null,closed=false
   const queue=[]
   // Puts someone on the lane, with their own look, hand and ball.
   function wear(p){
     two=p.granny===true
     if(live.skin!==p.skin){live.skin=p.skin;dressBall(projectile,p.skin,ball.material(p.skin))}
     if(sameLook(live.look,p.look)&&live.who===p.name)return
     live.look=p.look;live.who=p.name
     if(guest){scene.remove(guest.group);guest.dispose()}
     guest=figure(p.look,{name:p.name,hand:p.hand,detail:.8})
     hand=p.hand===-1?-1:1
     scene.add(guest.group)
   }
   const alongPath=(path,travel)=>{
     const at=Math.min(path.length-1.001,travel/19.45*(path.length-1)),i=Math.floor(at)
     return path[i]+(path[i+1]-path[i])*(at-i)
   }
   const update=(time,sfx,shift,title)=>{
     if(guest)guest.group.visible=!title&&!closed
     // Nobody bowls here. The pins stand ready and the lane stays quiet.
     if(closed&&!title){
       projectile.visible=ballShade.visible=shadow.visible=sweep.visible=false
       x=lane*spacing+Math.sign(lane)*shift
       freshRack().forEach((p,i)=>{tmp.position.set(x+p.x,pinCenter,-6-p.z);tmp.quaternion.identity();tmp.updateMatrix();extras.setMatrixAt(index*10+i,tmp.matrix)})
       return
     }
     if(live)live.tag.visible=!title
     shadow.visible=sweep.visible=!title
     if(title){projectile.visible=ballShade.visible=false;previous=-1;return}
     x=lane*spacing+Math.sign(lane)*shift
     const age=time+delay,round=live?last:Math.floor(age/cycle)
     let phase=age%cycle
     if(live){
       // Keep up with someone who bowls faster than this.
       if(live.shot&&time-live.began>Math.max(10.7,hitTime+3.9)){live.rack=live.shot.fresh?freshRack():live.shot.left.map(p=>({x:p.x,z:p.z}));live.shot=null;if(live.next&&!queue.length){wear(live.next);live.next=null}}
       while(queue.length>2)queue.shift()
       if(!live.shot&&queue.length){
         live.shot=queue.shift();live.began=time;previous=-1;simulation=null
         if(live.shot.player)wear(live.shot.player)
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
     // Walk up and throw, watch the pins, walk back to the return for the ball,
     // then carry it to the start of the approach.
     const length=two?1.5:live?1.6:2.4,home=.65+length,line=x-(two?0:hand*(guest?.reach??.31)),side=returnOf(lane)
     const rackX=x+side*1.43,standX=rackX-side*(guest?standOff(guest):.8)
     const p=two?clamp((phase-1.95)/1.05):clamp((phase-.8)/2.2),flying=phase>=3
     let at=home,across=line
     if(guest){
       const {group:body}=guest,finish=clamp((phase-3)/followTime)
       if(phase<6.3){
         const done=two?smooth((phase-.5)/1.4):smooth((phase-.6)/2.4)
         at=.65+length*(1-done);body.position.set(across,0,at);body.rotation.y=Math.PI
         if(phase>.5&&phase<(two?1.9:0))strolls(guest,paces(guest,length,done,length/1.3),time,{seed:index,ball:true,hand})
         else if(phase>(two?1.9:.6)&&phase<(two?4.3:4.95)){
           if(two)underhand(guest,{p,finish,t:time,seed:index})
           else deliver(guest,{p,finish,recover:smooth((phase-4.1)/.85),gone:length*done,length,t:time,seed:index,hand})
         }else{
           const down=pins.filter(p=>p.down).length,since=phase-hitTime-.5
           const mood=live?live.shot?.mark?guest.look.move:live.shot&&!live.shot.n?'Gutter':'idle':down===10?guest.look.move:down<4?'Gutter':'idle'
           act(guest,since>0?mood:'idle',since>0?since:time,{seed:index,ball:phase<=.6,hand})
         }
       }else{
         const go=(ax,az,bx,bz,k,from,to,a,b)=>{
           across=ax+(bx-ax)*k;at=az+(bz-az)*k
           const way=Math.atan2(bx-ax,bz-az),far=Math.hypot(bx-ax,bz-az)
           body.position.set(across,0,at)
           body.rotation.y=turnTo(turnTo(from,way,smooth((phase-a)/.4)),to,smooth((phase-b+.45)/.45))
           return paces(guest,far,k,far/(b-a)*1.2)
         }
         const face=side*Math.PI/2
         if(phase<8.2)strolls(guest,go(line,.65,standX,returnZ,smooth((phase-6.3)/1.9),Math.PI,face,6.3,8.2),time,{seed:index,hand})
         else if(phase<9.25){
           across=standX;at=returnZ;body.position.set(across,0,at);body.rotation.y=face
           body.updateWorldMatrix(true,false)
           waiting.set(rackX,.6,returnZ);if(stroll)scene.localToWorld(waiting)
           guest.lifting=pickUp(guest,(phase-8.2)/1.05,waiting,{hand,t:time,seed:index},guest.lifted??=new T.Vector3())
         }else if(phase<10.6)strolls(guest,go(standX,returnZ,line,home,smooth((phase-9.25)/1.35),face,Math.PI,9.25,10.6),time,{seed:index,hand,ball:true})
         else{across=line;body.position.set(line,0,home);body.rotation.y=Math.PI;act(guest,'idle',time,{seed:index,ball:true,hand})}
       }
       soften(guest,Math.min(.05,time-before))
     }
     before=time
     shadow.position.set(across,.01,at)
     const fetching=phase>7.2&&phase>hitTime+1.65
     if(fetching&&phase<8.2){
       // The ball comes up out of the return and rolls to a stop.
       projectile.position.set(rackX,.6,returnZ-.75+.75*smooth((phase-7.2)/.8))
     }else if(!flying||fetching){
       if(guest){
         heldBall(guest,hand,two&&phase>=1.9&&phase<3,projectile.position)
         if(phase>=8.2&&phase<9.25)projectile.position.lerp(guest.lifting,1-smooth((phase-9.05)/.2))
         heldTurn(guest,hand,projectile.quaternion)
         if(stroll){scene.worldToLocal(projectile.position);projectile.quaternion.premultiply(scene.getWorldQuaternion(turned).invert())}
       }else projectile.position.set(x,.8,at)
       if(!flying){projectile.position.y=Math.max(.185,projectile.position.y);loose.hold(projectile.position,x)}
     }else{
       if(previous>=0&&previous<3)sfx('botRoll',lane)
       const travel=(phase-3)*rate
       projectile.position.set(x+(live?alongPath(live.shot.path,travel):aim*travel/20),.185,-travel)
       loose.ease(projectile.position,phase)
       projectile.quaternion.setFromAxisAngle(rollAxis,-travel/.185*.4)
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
     projectile.visible=(phase<hitTime+(missed?0:1.65)||fetching)&&projectile.position.y>0
     if(live)live.tag.position.set(shadow.position.x,guest.height+.42,at)
     ballShade.visible=projectile.visible&&flying&&!fetching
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
     // Gives the lane to a real person or a team, or back to a regular.
     seat(id,at){
       if(live&&(live.id!==id||!at)){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live=null;queue.length=0;last=-1;dressBall(projectile,null,shirt)}
       if(!at){this.invite(this.regular??cast[index%cast.length]);return}
       const p=at.player,name=at.tag??p.name
       closed=false
       if(!live){live={id,shot:null,rack:freshRack(),began:0,look:null,name,tag:tagFor(name)};scene.add(live.tag)}
       else if(live.name!==name){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live.tag=tagFor(name);live.name=name;scene.add(live.tag)}
       // A teammate steps up once the last throw has been seen.
       if(at.tag&&(live.shot||queue.length))live.next=p;else wear(p)
     },
     // An empty lane, while only the teams of a league are in the alley.
     close(on){closed=on},
     throw(shot){if(live)queue.push(shot)},
     invite(regular){
       this.regular=regular
       if(live)return
       if(guest){scene.remove(guest.group);guest.dispose()}
       guest=figure(regular.look,{detail:.55})
       hand=1;two=index%4===2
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
 // A ball return for each pair of neighboring lanes. The middle lane has its own.
 const returns=[]
 {
   const cube=new T.BoxGeometry(),hull=enamel(0x23265c),rail=enamel(0xaab4cc,{specular:0xffffff}),trim=new T.MeshBasicMaterial({color:0x2fd6e8}),pit=enamel(0x100f1f)
   const parts=[[hull,0,.41,2.95,.62,.82,.9],[pit,0,.6,3.402,.44,.34,.01],[trim,0,.835,2.95,.5,.03,.7],[rail,-.115,.42,4.1,.045,.05,1.5],[rail,.115,.42,4.1,.045,.05,1.5],[hull,-.24,.4,4.1,.09,.15,1.5],[hull,.24,.4,4.1,.09,.15,1.5],[hull,0,.25,4.86,.57,.5,.12],[hull,0,.2,4.1,.12,.4,.3]]
   for(const material of [hull,rail,trim,pit]){
     const some=parts.filter(p=>p[0]===material),m=new T.InstancedMesh(cube,material,some.length*4)
     m.frustumCulled=false;scene.add(m);returns.push([m,some])
   }
 }
 let placed=-1
 function place(shift){
   if(placed===shift)return
   placed=shift
   for(const [m,some] of returns){
     [-3,-1,1,3].forEach((lane,k)=>some.forEach(([,x,y,z,w,h,d],i)=>{
       tmp.position.set(lane*spacing+Math.sign(lane)*(shift+1.43)+x,y,z);tmp.quaternion.identity();tmp.scale.set(w,h,d);tmp.updateMatrix();m.setMatrixAt(k*some.length+i,tmp.matrix)
     }))
     m.instanceMatrix.needsUpdate=true
   }
   tmp.scale.set(1,1,1)
 }
 // The regulars nobody plays as. They arrive one per frame, so nothing stalls.
 let arrivals=[]
 function fill(looks){
   arrivals=cast.filter(c=>!looks.some(look=>sameLook(look,c.look))).slice(0,people.length).map((c,i)=>[people[i],c])
 }
 // Walk-around uses an offset lane group, with no central return or bumpers.
 if(stroll)return {fill,step(time,sfx){
   const next=arrivals.shift()
   if(next)next[0].invite(next[1])
   place(0)
   for(const p of people)p.update(time,sfx,0,false)
   extras.instanceMatrix.needsUpdate=true
 }}
 // Real people take the lanes from the middle out. `here` lists them, friends
 // first, and anyone already bowling keeps their lane. `only` leaves the rest empty.
 function host(here,only=false){
   for(const p of people)if(p.taken&&!here.some(([id])=>id===p.taken))p.seat()
   const free=[-1,1,-2,2,-3,3,-4,4].map(lane=>people.find(p=>p.lane===lane))
   for(const [id,at] of here)(people.find(p=>p.taken===id)??(at.lane===undefined?free.find(p=>!p.taken):people.find(p=>p.lane===at.lane)))?.seat(id,at)
   for(const p of people)p.close(only&&!p.taken)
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
   for(const [m] of returns)m.visible=!title
   place(shift)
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
