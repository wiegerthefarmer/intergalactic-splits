import {dressBall,coat} from './glass.js'
import {small} from './skins.js'
import {places,resting,hoodZ,contact as knock,rollIn,sway,lie,allSkins} from './house.js'
import {knocks} from './errand.js'
import * as T from 'three'
import {vinyl} from './sculpt.js'
import {figure} from './figure.js'
import {act,deliver,underhand,soften,heldBall,heldTurn,handoff,followTime,pickUp,standOff,paces,walk as strolls,reaction} from './moves.js'
import {cast,sameLook} from './looks.js'
import {impact,freshRack,pinCenter} from './physics.js'
import {tagFor,challenge} from './nametag.js'
import {laneSpacing as spacing,sides,near} from './plan.js'

const smooth=t=>T.MathUtils.smoothstep(t,0,1)
const clamp=x=>T.MathUtils.clamp(x,0,1),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
// Neighboring lanes share a ball return, and the bowler fetches from its side.
const returnZ=hoodZ+places[0],returnOf=lane=>Math.sign(lane)*(lane%2?1:-1)
// `works` is the machinery from machines.js. Lanes further out than `near` belong
// to bowlers whose pins fall by rule, without the physics, and who are only there
// while the camera can see that far.
export function populate({scene,works,navy,cyan,extras,distant,contact,ball,spares,stroll=false}){
 const lowPoly=new T.SphereGeometry(1,14,10),enamel=(color,extra)=>new T.MeshPhongMaterial({color,shininess:42,...extra})
 const colors=[0xff544b,0x40b5ff,0xef5ebe,0x15e6b8,0xffab21,0xb97bff,0xf6e644,0x429eff]
 // Draw the front surface once so overlapping clothes, faces and limbs
 // don't pile up into opaque patches on the translucent bowlers.
 const background=vinyl({transparent:true,opacity:.32,side:T.FrontSide})
 const depth=new T.MeshBasicMaterial({transparent:true,colorWrite:false,depthWrite:true})
 const people=[]
 const tmp=new T.Object3D(),leaning=new T.Vector3(),full=Array(10).fill(true),none=Array(10).fill(false),up=Array(10)
 // Which pins of a rack are up, for the lamps.
 const spots=freshRack(),standing=pins=>{up.fill(false);for(const p of pins)if(!p.down)up[spots.findIndex(q=>Math.abs(q.x-p.startX)<.1&&Math.abs(q.z-p.startZ)<.1)]=true;return up}
 extras.frustumCulled=distant.frustumCulled=false
 const rake=new T.Object3D(),table=new T.Object3D()
 function makeBowler(lane,index){
   let x=lane*spacing,guest
   const far=Math.abs(lane)>near,slot=lane<0?lane+sides:lane+sides-1,rackAt=far?index-2*near:index,stand=far?distant:extras
   const shirt=enamel(colors[index%8],stroll?{}:{transparent:true,opacity:.42})
   const projectile=new T.Mesh(lowPoly,shirt);projectile.scale.setScalar(.185);scene.add(projectile)
   const shadow=contact(.82),ballShade=contact(.49)
   shadow.material=shadow.material.clone()
   shadow.material.opacity=.3
   ballShade.material=shadow.material
   const cycle=10.7+index*.47,delay=[2,6,1,4.2,1.45,7,0,5,3.1,8.2,.6,5.6,9.1,2.7,6.8,4.6][index]
   const loose=handoff(),waiting=new T.Vector3(),turned=new T.Quaternion(),rollAxis=new T.Vector3(1,0,0)
   // Some of the regulars roll it from between the knees, and some swing it with both hands.
   let granny=false,two=false,hand=1
   let last=-1,simulation,pins,aim,hitTime,rate,previous=-1
   let before=0
   // Someone playing on another device. They wait at the line until their next
   // throw arrives, then bowl it the way it really went.
   let live=null,closed=false
   const queue=[]
   // Puts someone on the lane, with their own look, hand and ball.
   function wear(p){
     granny=p.granny===true;two=p.two===true&&!granny
     if(live.skin!==p.skin){live.skin=p.skin;dressBall(projectile,p.skin,stroll?coat(p.skin):ball.material(p.skin))}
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
   // Tips the pins over in turn, spreading out from the head pin.
   function topple(since){
     pins.forEach((p,i)=>{
       const luck=Math.sin(i*37.7+last*12.3+index),t=since-.03-(p.startZ-14)*.16-(luck+1)*.05
       if(t<0||(live?!p.falls:Math.abs(aim)>.42&&luck>-.2||luck>.93))return
       const k=Math.min(1,t/.34),way=(p.startX-aim*.7)*1.6+luck*.5
       p.down=true;p.x=p.startX+way*.34*k;p.z=p.startZ+.34*k;p.height=pinCenter*(1-k*k)+.1*k*k;p.lean=k*k*1.5;p.way=way
     })
   }
   const update=(time,sfx,shift,title,wide)=>{
     const seen=!title&&(!far||wide)
     if(guest)guest.group.visible=seen&&!closed
     // Nobody bowls here, so the machine rests and its lamps are off.
     if(closed&&!title){
       projectile.visible=ballShade.visible=shadow.visible=false;previous=-1
       x=lane*spacing+Math.sign(lane)*shift
       rake.position.set(x,1.32,-19.72);rake.updateMatrix();works.rakes.set(slot,rake.matrix)
       table.position.set(x,1.734,-20.75);table.updateMatrix();works.tables.set(slot,table.matrix)
       works.lamp(lane,none)
       tmp.position.set(x,-2,0);tmp.quaternion.identity();tmp.updateMatrix()
       for(let i=0;i<10;i++)stand.setMatrixAt(rackAt*10+i,tmp.matrix)
       return
     }
     if(live)live.tag.visible=!title
     shadow.visible=seen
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
     const length=granny?1.5:live?1.6:2.4,home=.65+length,line=x-(granny?0:hand*(guest?.reach??.31)),side=returnOf(lane)
     const rackX=x+side*1.43,standX=rackX-side*(guest?standOff(guest):.8)
     const p=granny?clamp((phase-1.95)/1.05):clamp((phase-.8)/2.2),flying=phase>=3
     let at=home,across=line
     if(guest&&seen){
       const {group:body}=guest,finish=clamp((phase-3)/followTime)
       if(phase<6.3){
         const done=granny?smooth((phase-.5)/1.4):smooth((phase-.6)/2.4)
         at=.65+length*(1-done);body.position.set(across,0,at);body.rotation.y=Math.PI
         if(phase>.5&&phase<(granny?1.9:0))strolls(guest,paces(guest,length,done,length/1.3),time,{seed:index,ball:true,hand})
         else if(phase>(granny?1.9:.6)&&phase<(granny?4.3:4.95)){
           if(granny)underhand(guest,{p,finish,t:time,seed:index})
           else deliver(guest,{p,finish,recover:smooth((phase-4.1)/.85),gone:length*done,length,t:time,seed:index,hand,two})
         }else{
           const down=pins.filter(p=>p.down).length,since=phase-hitTime-.5
           const how=live&&!live.shot?'':reaction({n:live?live.shot.mark?pins.length:live.shot.n:down,up:pins.length,full:10}),mood=how==='Win'?guest.look.move:how||'idle'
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
           waiting.set(rackX,resting,returnZ);if(stroll)scene.localToWorld(waiting)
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
       projectile.position.set(rackX,resting,hoodZ+rollIn(phase-7.2));projectile.quaternion.setFromAxisAngle(rollAxis,(projectile.position.z-returnZ)/.185)
       if(previous>=7.2&&previous<7.2+knock&&phase>=7.2+knock){spares.knock(lane+side*.5,time);if(!far)sfx('botClunk',lane)}
     }else if(!flying||fetching){
       if(guest&&seen){
         heldBall(guest,hand,projectile.position)
         if(phase>=8.2&&phase<9.25)projectile.position.lerp(guest.lifting,1-smooth((phase-9.05)/.2))
         heldTurn(guest,hand,projectile.quaternion)
         if(stroll){scene.worldToLocal(projectile.position);projectile.quaternion.premultiply(scene.getWorldQuaternion(turned).invert())}
       }else projectile.position.set(x,.8,at)
       if(!flying){projectile.position.y=Math.max(.185,projectile.position.y);loose.hold(projectile.position,x)}
     }else{
       if(previous>=0&&previous<3&&(!far||wide))sfx('botRoll',lane)
       const travel=(phase-3)*rate
       projectile.position.set(x+(live?alongPath(live.shot.path,travel):aim*travel/20),.185,-travel)
       loose.ease(projectile.position,phase)
       projectile.quaternion.setFromAxisAngle(rollAxis,-travel/.185*.4)
       if(live&&Math.abs(projectile.position.x-x)>1.02)projectile.position.y=.08
     }
     const missed=live&&(!live.shot||Math.abs(live.shot.path.at(-1))>1.02)
     if(far){if(phase>=hitTime){if(previous>=0&&previous<hitTime&&wide)sfx('botHit',lane);topple(phase-hitTime)}if(phase>=hitTime+.25&&!fetching)projectile.position.y=-1}
     else if(phase>=hitTime&&phase<hitTime+1.65&&!missed){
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
     // The ball rolls home between the lanes, then comes up in the hood.
     const from=hitTime+1.15,back=flying&&!fetching&&phase>from&&from<6.7?(phase-from)/(7.15-from):-1
     if(back>=0&&back<1){const run=back*(.4+.6*back)*18.9;projectile.position.set(x+side*1.43,.33,-19.3+run);projectile.quaternion.setFromAxisAngle(rollAxis,run/.185*.4)}
     projectile.visible=back>=0?back<1:(phase<hitTime+(missed?0:1.65)||fetching)&&projectile.position.y>0
     if(live){challenge(live.tag,live.at.duel);live.tag.position.set(shadow.position.x,guest.height+.42,at)}
     ballShade.visible=projectile.visible&&flying&&!fetching&&back<0
     ballShade.position.set(projectile.position.x,.008,projectile.position.z)
     const clear=phase-hitTime-1.65
     const pull=smooth((clear-.35)/.8)-smooth((clear-1.4)/.6),set=smooth((clear-1.65)/.63)
     rake.position.set(x,1.32-1.19*(smooth(clear/.35)-smooth((clear-1.32)/.35)),-19.72-2.15*pull);rake.updateMatrix();works.rakes.set(slot,rake.matrix)
     table.position.set(x,.714+1.02*(1-set+smooth((clear-2.3)/.5)),-20.75);table.updateMatrix();works.tables.set(slot,table.matrix)
     works.lamp(lane,pins.length>10||clear>1.65?full:standing(pins))
     for(let i=pins.length;i<10;i++){tmp.position.set(x,-2,0);tmp.updateMatrix();stand.setMatrixAt(rackAt*10+i,tmp.matrix)}
     pins.forEach((p,i)=>{
       tmp.position.set(x+p.x,p.height??pinCenter,Math.min(-6-p.z,rake.position.z-.17))
       const q=p.body?.quaternion
       if(q)tmp.quaternion.set(-q.x,-q.y,q.z,q.w)
       else if(p.lean)tmp.quaternion.setFromAxisAngle(leaning.set(-1,0,-p.way).normalize(),p.lean)
       else tmp.quaternion.identity()
       if(clear>1.1){
         tmp.position.set(x+p.startX,pinCenter+1.02*(1-set),-6-p.startZ)
         tmp.quaternion.identity()
       }
       if(clear>1.1&&(clear<1.65||live&&!live.shot.fresh&&p.falls))tmp.position.y=-2
       tmp.updateMatrix();stand.setMatrixAt(rackAt*10+i,tmp.matrix)
     })
   }
   return {update,lane,far,
     get taken(){return live?.id},
     get duelTag(){return live?.at.duel?live.tag:null},
     // Gives the lane to a real person or a team, or back to a regular.
     seat(id,at){
       if(live&&(live.id!==id||!at)){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live=null;queue.length=0;last=-1;dressBall(projectile,null,shirt)}
       if(!at){this.invite(this.regular??cast[index%cast.length]);return}
       const p=at.player,name=at.tag??p.name
       closed=false
       if(!live){live={id,at,shot:null,rack:freshRack(),began:0,look:null,name,tag:tagFor(name)};scene.add(live.tag)}
       else if(live.name!==name){scene.remove(live.tag);live.tag.material.map.dispose();live.tag.material.dispose();live.tag=tagFor(name);live.name=name;scene.add(live.tag)}
       live.at=at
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
       guest=figure(regular.look,{detail:far?.3:.55})
       hand=1;granny=index%4===2;two=index%4===1
       if(far)guest.mesh.layers.set(1)
       if(stroll){scene.add(guest.group);return}
       guest.fade(background,depth)
       const surface=new T.SkinnedMesh(guest.mesh.geometry,depth)
       surface.bind(guest.mesh.skeleton,guest.mesh.bindMatrix)
       surface.boundingSphere=guest.mesh.boundingSphere
       surface.renderOrder=-1;surface.layers.mask=guest.mesh.layers.mask
       guest.group.add(surface);if(far)guest.group.traverse(o=>o.layers.set(1))
       scene.add(guest.group)
     }}
 }
 // The nearest lanes come first.
 for(const [low,high] of [[1,near],[near+1,sides]])for(let lane=-sides;lane<=sides;lane++)if(Math.abs(lane)>=low&&Math.abs(lane)<=high)people.push(makeBowler(lane,people.length))
 // The regulars nobody plays as. They arrive one per frame, so nothing stalls.
 let arrivals=[]
 function fill(looks){
   arrivals=cast.filter(c=>!looks.some(look=>sameLook(look,c.look))).slice(0,people.length).map((c,i)=>[people[i],c])
 }
 // Those further out only turn up once somebody looks their way.
 function arrive(wide){
   const next=arrivals[0];if(!next||next[0].far&&!wide)return
   arrivals.shift();next[0].invite(next[1])
 }
 const ready=()=>{for(const m of [extras,distant])m.instanceMatrix.needsUpdate=true;works.rakes.ready();works.tables.ready()}
 // Walk-around uses an offset lane group, with no player and no bumpers.
 const tapped=ray=>{
   const up=people.filter(p=>p.duelTag),hit=ray.intersectObjects(up.map(p=>p.duelTag))[0]?.object
   return up.find(p=>p.duelTag===hit||p.duelTag===hit?.parent)?.taken
 }
 if(stroll)return {fill,host,throwFor,laneOf,tapped,step(time,sfx){
   arrive(true)
   for(const p of people)p.update(time,sfx,0,false,true)
   spares.step(time);ready()
 }}
 // Real people take the lanes from the middle out. `here` lists them, friends
 // first, and anyone already bowling keeps their lane. `only` leaves the rest empty.
 function host(here,only=false){
   for(const p of people)if(p.taken&&!here.some(([id])=>id===p.taken))p.seat()
   const free=Array.from({length:stroll?sides:near},(_,i)=>[-i-1,i+1]).flat().map(lane=>people.find(p=>p.lane===lane))
   for(const [id,at] of here)(people.find(p=>p.taken===id)??(at.lane===undefined?free.find(p=>!p.taken):people.find(p=>p.lane===at.lane)))?.seat(id,at)
   for(const p of people)p.close(only&&!p.taken)
 }
 function throwFor(id,shot){people.find(p=>p.taken===id)?.throw(shot)}
 function laneOf(id){return people.find(p=>p.taken===id)?.lane}
 // The balls of this game wait on the middle return, and a wheel in its mouth
 // sends them up. House balls take the places that are left.
 const hood=new T.Group();hood.position.set(1.43,0,3.05);scene.add(hood)
 works.wheel.position.set(0,.8,.44);hood.add(works.wheel)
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
 const rails=new T.Group(),cube=new T.BoxGeometry();scene.add(rails)
 const box=(mat,x,y,z,w,h,d)=>{const m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);rails.add(m)}
 for(const sign of [-1,1]){
   box(navy,sign*1.043,.13,-9.81,.106,.26,19.42)
   box(cyan,sign*1.043,.268,-9.81,.104,.018,19.42)
 }
 let before=9,house
 function animate({title,bumpers,returnTime,sfx,looking,order,shift,fetched,back=false,wide=false}){
   const now=performance.now()/1000
   rails.visible=!title&&bumpers
   hood.visible=extras.visible=distant.visible=!title
   if(!title)arrive(wide)
   people.forEach(p=>p.update(now,sfx,shift,title,wide))
   if(title){house=null;return}
   house??=allSkins()
   const others=house.filter(id=>!order.includes(id))
   ready();spares.step(now)
   // Seconds since the ball of the bowler knocked into the others.
   const since=fetched!==undefined?fetched-knocks:looking?now-returnTime-knock:9,entry=rollIn(since+knock)
   if(before<0&&since>=0&&since<.5)sfx('clunk')
   before=since
   rack.forEach((b,index)=>{
     const own=index<order.length,id=own?order[index]:others[index-order.length]
     // A house ball turns up once it has been painted.
     b.visible=own?index!==0||looking||back:!!small(id,0)
     if(!b.visible)return
     const shell=b.children[0]
     dressBall(shell,id,own?ball.material(id):coat(id));shell.userData.ball=id
     const push=index?sway(index,since):entry-places[0]
     b.position.set(0,resting,places[index]+push)
     if(own)b.rotation.set(-.96+push/.185,0,0);else lie(b.quaternion,id,-1,id*.37%1,push)
   })
   works.wheel.rotation.x=now*(now-returnTime<1.4?16:2.5)
 }
 return {animate,pick,rails,fill,host,throwFor,laneOf}
}
