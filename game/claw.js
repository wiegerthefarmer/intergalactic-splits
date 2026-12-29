// The claw machine in the lobby: a pile of capsules, each with something from the pro
// shop inside. The capsules are a small physics world of their own. The claw hangs on
// a cable and sways, so a good grab takes a steady hand. Caught near its middle a
// capsule always holds, and one caught by the edge may slip on the way.
import * as T from 'three'
import {World,Vec3,Body,Sphere,Box,Plane} from 'cannon-es'
import {fuse} from './kit.js'

const R=.145,floor=1.16,top=2.5,many=15,rest=.2
// Half the width and depth of the box, and how far the claw reaches in it.
const wide=.77,deep=.61,reachX=.6,reachZ=.44
const chute=[-.555,.395],slot=.42
const toy=(color,extra)=>new T.MeshPhongMaterial({color,shininess:60,...extra})
// The dearer the thing inside, the slicker its capsule.
const tiers=[{color:0x18c8bd,hold:.062},{color:0xff4fa0,hold:.055},{color:0xffb52e,hold:.048}]
export const tierOf=price=>price<4?0:price<6?1:2
// Where a pile comes to rest, worked out once for both rooms that have the machine.
let pile

// Builds the machine facing +z.
export function clawMachine(sign){
 const group=new T.Group(),ink=toy(0x1b1420),ball=new T.SphereGeometry(1,24,16),red=toy(0xb3182b),chrome=toy(0xc9ccd6,{shininess:120,specular:0xffffff}),lamp=new T.MeshBasicMaterial({color:0xffe7a0})
 const box=(mat,x,y,z,w,h,d,parent=group)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m}
 box(red,0,.53,0,1.7,1.06,1.36);box(red,0,2.93,0,1.7,.5,1.36)
 for(const x of [-.82,.82])for(const z of [-.65,.65])box(chrome,x,1.9,z,.06,1.56,.06)
 // The floor leaves a hole in the corner that prizes fall through.
 const felt=toy(0x3a1550),[cx,cz]=chute,edgeX=cx+slot/2,edgeZ=cz-slot/2
 box(felt,(edgeX+.8)/2,1.11,0,.8-edgeX,.1,1.28);box(felt,(edgeX-.8)/2,1.11,(edgeZ-.64)/2,edgeX+.8,.1,edgeZ+.64)
 box(new T.MeshBasicMaterial({color:0x0b0612}),cx,1.066,cz,slot,.01,slot)
 // A bright room behind the capsules.
 const back=document.createElement('canvas');back.width=8;back.height=128
 {const c=back.getContext('2d'),g=c.createLinearGradient(0,0,0,128);g.addColorStop(0,'#ff6ad5');g.addColorStop(.45,'#7a35d8');g.addColorStop(1,'#2a1160');c.fillStyle=g;c.fillRect(0,0,8,128)}
 const wall=new T.CanvasTexture(back);wall.colorSpace=T.SRGBColorSpace
 box(new T.MeshBasicMaterial({map:wall}),0,1.9,-.655,1.6,1.54,.02)
 for(const z of [-.5,.5])box(lamp,0,2.665,z,1.5,.03,.05)
 const face=new T.Mesh(new T.PlaneGeometry(1.6,.44),new T.MeshBasicMaterial({map:sign}));face.position.set(0,2.93,.685);group.add(face)
 for(let i=0;i<9;i++)for(const y of [2.7,3.16]){const b=new T.Mesh(ball,lamp);b.scale.setScalar(.022);b.position.set(-.76+i*.19,y,.69);group.add(b)}
 // The control shelf and the prize door.
 const ledge=box(chrome,0,1.02,.79,1.5,.07,.26);ledge.rotation.x=.18
 const stick=new T.Group();stick.position.set(-.3,1.06,.8);group.add(stick)
 const rod=new T.Mesh(new T.CylinderGeometry(.014,.014,.16),chrome);rod.position.y=.08;const knob=new T.Mesh(ball,toy(0x16121c));knob.scale.setScalar(.045);knob.position.y=.17;stick.add(rod,knob)
 const button=new T.Mesh(new T.CylinderGeometry(.06,.06,.04,20),toy(0xff2d3d,{emissive:0x7a0010}));button.position.set(.3,1.07,.8);group.add(button)
 box(ink,-.5,.45,.685,.5,.42,.02);box(chrome,-.5,.7,.69,.56,.04,.03)
 const pane=new T.MeshPhongMaterial({color:0xbfeaff,transparent:true,opacity:.3,depthWrite:false})
 box(pane,edgeX,1.31,cz,.02,.3,slot);box(pane,cx,1.31,edgeZ,slot,.3,.02)
 box(chrome,edgeX,1.465,cz,.028,.014,slot+.014);box(chrome,cx,1.465,edgeZ,slot+.014,.014,.028)
 const glass=new T.Mesh(new T.BoxGeometry(1.62,1.54,1.3),new T.MeshPhongMaterial({color:0xaee6ff,transparent:true,opacity:.06,shininess:200,depthWrite:false}));glass.position.y=1.9;glass.renderOrder=6;group.add(glass)
 // The carriage: a rail that moves in depth, a trolley, a cable, and three fingers.
 const rail=box(chrome,0,2.63,0,1.6,.04,.06),trolley=box(ink,0,2.6,0,.16,.06,.14),claw=new T.Group();group.add(claw)
 const cable=new T.Mesh(new T.CylinderGeometry(.011,.011,1),ink);group.add(cable)
 const hub=new T.Mesh(new T.CylinderGeometry(.045,.085,.09,20),chrome),cap=new T.Mesh(new T.CylinderGeometry(.03,.045,.05,16),red);cap.position.y=.07;claw.add(hub,cap)
 const bend=new T.CatmullRomCurve3([[.05,0],[.15,-.05],[.183,-.17],[.155,-.27],[.09,-.325]].map(([r,y])=>new T.Vector3(0,y,r)))
 const hook=new T.TubeGeometry(bend,14,.016,8),tip=new T.Vector3(0,-.325,.09)
 const fingers=[0,1,2].map(i=>{
   const hinge=new T.Group(),turn=new T.Group(),nail=new T.Mesh(ball,toy(0xff3b4a));turn.rotation.y=i*Math.PI*2/3+Math.PI/3;turn.add(hinge);claw.add(turn)
   nail.scale.setScalar(.026);nail.position.copy(tip);hinge.add(new T.Mesh(hook,chrome),nail);return hinge
 })
 const ringMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,depthTest:false,side:T.DoubleSide}),spot=new T.Mesh(new T.RingGeometry(.082,.112,36),ringMat);spot.rotation.x=-Math.PI/2;spot.renderOrder=8;group.add(spot)
 for(const o of [rail,trolley,claw,cable,stick,spot])o.userData.moves=true
 fuse(group)
 // Every capsule is a colored inside, a picture, a seam and a clear shell. Sharing the
 // shapes keeps the whole pile at a few draw calls plus the pictures.
 const inside=new T.InstancedMesh(ball,new T.MeshPhongMaterial({color:0xffffff,side:T.BackSide,shininess:20,emissive:0x30283a}),many)
 const seam=new T.InstancedMesh(new T.TorusGeometry(1,.055,8,36),new T.MeshPhongMaterial({color:0xffffff,shininess:90}),many)
 const shell=new T.InstancedMesh(ball,new T.MeshPhongMaterial({color:0xffffff,transparent:true,opacity:.13,shininess:160,specular:0xffffff,depthWrite:false}),many)
 shell.renderOrder=4
 for(const m of [inside,seam,shell]){m.frustumCulled=false;group.add(m)}

 const world=new World({gravity:new Vec3(0,-5.4,0)});world.allowSleep=true;world.solver.iterations=12
 world.defaultContactMaterial.friction=.25;world.defaultContactMaterial.restitution=.18
 const solid=(shape,x,y,z,turn)=>{const b=new Body({mass:0,shape,position:new Vec3(x,y,z)});if(turn)b.quaternion.setFromEuler(...turn);world.addBody(b)}
 const block=(x0,x1,y0,y1,z0,z1)=>solid(new Box(new Vec3((x1-x0)/2,(y1-y0)/2,(z1-z0)/2)),(x0+x1)/2,(y0+y1)/2,(z0+z1)/2)
 block(edgeX,1.2,.6,floor,-1,1);block(-1.2,edgeX,.6,floor,-1,edgeZ)
 solid(new Plane(),-wide,0,0,[0,Math.PI/2,0]);solid(new Plane(),wide,0,0,[0,-Math.PI/2,0]);solid(new Plane(),0,0,-deep,[0,0,0]);solid(new Plane(),0,0,deep,[0,Math.PI,0])
 block(edgeX-.01,edgeX+.01,floor,1.47,edgeZ,1);block(-1,edgeX,floor,1.47,edgeZ-.01,edgeZ+.01)

 const blank=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.font='46px sign,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText('?',32,35);return c})()
 const pictures=new Map(),turnOf=new T.Quaternion(),put=new T.Matrix4(),spotAt=new T.Vector3(),size=new T.Vector3(),hue=new T.Color()
 const texture=canvas=>{const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;return t}
 const capsules=Array.from({length:many},(_,i)=>{
   const body=new Body({mass:.2,shape:new Sphere(R),linearDamping:.12,angularDamping:.35,allowSleep:true,sleepSpeedLimit:.09,sleepTimeLimit:.5})
   const sprite=new T.Sprite(new T.SpriteMaterial({map:texture(blank),alphaTest:.4}));sprite.scale.setScalar(R*1.62);sprite.userData.moves=true;group.add(sprite)
   world.addBody(body);return {i,body,sprite,content:null,won:false}
 })
 // Lets a capsule in at the top, away from the chute.
 function pour(c,high=top-.15){
   c.won=c.falling=false;c.body.type=Body.DYNAMIC;c.body.collisionResponse=true;c.body.wakeUp()
   c.body.position.set(-.1+Math.random()*.7,high,-.42+Math.random()*.75);c.body.velocity.set((Math.random()-.5)*.6,-.4,(Math.random()-.5)*.6);c.body.angularVelocity.set(Math.random()*4-2,Math.random()*4-2,Math.random()*4-2)
   c.body.quaternion.setFromEuler(Math.random()*6,Math.random()*6,0)
 }
 capsules.forEach((c,i)=>pour(c,floor+R+.05+Math.floor(i/5)*.32))
 let x=0,z=0,y=top,vx=0,vz=0,ox=0,oz=0,wx=0,wz=0,grip=0,state='idle',since=0,held=null,offX=0,offZ=0,slipAt=Infinity,travel=0,drive=[0,0],told=()=>{},below=null
 const hx=()=>x+ox,hz=()=>z+oz
 const go=next=>{state=next;since=0},near=(a,b,by)=>Math.abs(b-a)<=by?b:a+Math.sign(b-a)*by
 const inPlay=()=>capsules.filter(c=>c!==held&&!c.won)
 // The capsule the claw would come down on, and how far off its middle.
 function under(){
   let best=null
   for(const c of inPlay()){const p=c.body.position,off=Math.hypot(p.x-hx(),p.z-hz());if(off<R&&(!best||p.y-off*.6>best.p.y-best.off*.6))best={c,p,off}}
   return best
 }
 const holds=t=>t.off<tiers[t.c.content?.tier??0].hold
 function letGo(){
   const c=held;held=null;slipAt=Infinity;if(!c)return
   c.body.type=Body.DYNAMIC;c.body.collisionResponse=true;c.body.velocity.set(vx+wx,0,vz+wz);c.body.wakeUp()
 }
 // The trolley speeds up and slows down, and the claw swings under it.
 function carriage(dt,tx,tz,most){
   const pull=2.6*dt,ax=near(vx,tx*most,pull)-vx,az=near(vz,tz*most,pull)-vz;vx+=ax;vz+=az
   const nx=Math.max(-reachX,Math.min(reachX,x+vx*dt)),nz=Math.max(-reachZ,Math.min(reachZ,z+vz*dt))
   if(nx!==x+vx*dt)vx=0;if(nz!==z+vz*dt)vz=0
   x=nx;z=nz;wx-=ax*.5;wz-=az*.5
 }
 function swing(dt){
   const long=Math.max(.35,2.62-y),stiff=9.8/long*.55
   wx+=(-ox*stiff-wx*1.9)*dt;wz+=(-oz*stiff-wz*1.9)*dt;ox+=wx*dt;oz+=wz*dt
 }
 function play1(dt){
   since+=dt;swing(dt)
   const shut=['close','up','carry'].includes(state)
   grip=near(grip,shut?held||state==='close'?1:1.45:0,dt*(shut?2.6:4))
   if(state==='aim'){carriage(dt,drive[0],drive[1],.55);below=under()}
   else if(state==='down'){
     carriage(dt,0,0,.55);const t=under(),stop=t?t.p.y+rest+t.off*.35:floor+R+rest-.06
     y=near(y,stop,dt*.95)
     if(y<=stop){
       y=stop;go('close');vx=vz=0
       if(t){
         held=t.c;offX=t.p.x-hx();offZ=t.p.z-hz()
         // Loose ones go somewhere between the pile and the chute.
         const loose=(t.off-tiers[t.c.content?.tier??0].hold)/.09
         if(loose>0&&Math.random()<.35+loose*.65)slipAt=.12+Math.random()*(loose>.55?.35:1.5);travel=0
         held.body.type=Body.KINEMATIC;held.body.collisionResponse=false
       }
       // The fingers push the neighbors aside.
       for(const c of inPlay()){const p=c.body.position,dx=p.x-hx(),dz=p.z-hz(),far=Math.hypot(dx,dz);if(far<.36&&Math.abs(p.y-(y-rest))<.24){c.body.wakeUp();c.body.velocity.x+=dx/far*.45;c.body.velocity.z+=dz/far*.45}}
     }
   }else if(state==='close'){if(since>.5)go('up')}
   else if(state==='up'){y=near(y,top,dt*.8);if(y===top)go('carry')}
   else if(state==='carry'){
     const dx=chute[0]-x,dz=chute[1]-z,far=Math.hypot(dx,dz)
     // It brakes early enough to stop over the hole.
     carriage(dt,far>.004?dx/far*Math.min(1,far*4+.05):0,far>.004?dz/far*Math.min(1,far*4+.05):0,.75)
     if(far<.02&&Math.hypot(ox,oz)<.03&&Math.hypot(wx,wz)<.08||since>5)go('drop')
   }else if(state==='drop'){
     if(since>.2&&held)letGo()
     if(since>1.5&&!capsules.some(c=>c.falling&&!c.won))end()
     else if(since>3.5)end()
   }
   if(held){
     const p=held.body.position;offX*=1-Math.min(1,dt*(slipAt===Infinity?3:.6));offZ*=1-Math.min(1,dt*(slipAt===Infinity?3:.6))
     p.set(hx()+offX,y-rest,hz()+offZ);held.body.velocity.setZero();held.body.angularVelocity.setZero()
     if(state==='up'||state==='carry'){travel+=dt;if(travel>slipAt){letGo();told('slip')}}
   }
 }
 // The go is over once everything has come to rest.
 let prize=null
 function end(){
   go('aim');const won=prize;prize=null
   if(won){told('win',won.content);won.content=null}else told('miss')
 }
 let left=0
 function tumble(dt){
   for(left=Math.min(left+dt,.1);left>=1/90;left-=1/90)world.step(1/90)
   for(const c of capsules){
     const p=c.body.position
     c.falling=c!==held&&!c.won&&p.x<edgeX&&p.z>edgeZ&&p.y<1.45
     if(c.won||p.y>floor-R)continue
     // One prize a go. Another that rolls in after it comes back at the top.
     if(prize||!['close','up','carry','drop'].includes(state)){pour(c);continue}
     c.won=true;c.body.type=Body.STATIC;c.body.collisionResponse=false;p.set(-.5,.4,0);prize=c
   }
 }
 function show(){
   capsules.forEach((c,i)=>{
     const p=c.body.position,q=c.body.quaternion,out=c.won,s=out?0:R
     turnOf.set(q.x,q.y,q.z,q.w);spotAt.set(p.x,p.y,p.z)
     inside.setMatrixAt(i,put.compose(spotAt,turnOf,size.setScalar(s*.97)));shell.setMatrixAt(i,put.compose(spotAt,turnOf,size.setScalar(s)));seam.setMatrixAt(i,put.compose(spotAt,turnOf,size.setScalar(s*.985)))
     c.sprite.visible=!out;c.sprite.position.copy(spotAt)
   })
   for(const m of [inside,seam,shell])m.instanceMatrix.needsUpdate=true
 }
 function paint(c){
   const kind=c.content
   hue.set(tiers[kind?.tier??c.i%3].color);inside.setColorAt(c.i,hue);seam.setColorAt(c.i,hue);inside.instanceColor.needsUpdate=seam.instanceColor.needsUpdate=true
   const canvas=pictures.get(kind?.id)??blank;c.sprite.material.map.dispose();c.sprite.material.map=texture(canvas)
 }
 // The pile has already settled when somebody first sees it.
 if(!pile){
   for(let i=0;i<400;i++){world.step(1/90);for(const {body:{position:p}} of capsules)if(p.y<floor-R||p.x<edgeX&&p.z>edgeZ)pour(capsules.find(c=>c.body.position===p),top-.4)}
   pile=capsules.map(({body:{position:p,quaternion:q}})=>[p.clone(),q.clone()])
 }
 capsules.forEach((c,i)=>{c.body.position.copy(pile[i][0]);c.body.quaternion.copy(pile[i][1]);c.body.velocity.setZero();c.body.angularVelocity.setZero();paint(c)})
 const green=new T.Color(0x35ff6b),white=new T.Color(0xffffff)
 let busy=2
 function step(dt,demo=null){
   dt=Math.min(dt,.05)
   if(state!=='idle'){play1(dt);busy=2}
   if(busy>0){busy-=dt;tumble(dt);show()}
   // A spectator sees the carriage move without touching the player's prizes.
   const [ax,ay,az]=demo??[hx(),y,hz()],px=demo?ax:x,pz=demo?az:z
   claw.position.set(ax,ay,az);rail.position.z=pz;trolley.position.set(px,2.6,pz)
   const long=2.6-ay;cable.position.set((ax+px)/2,(ay+2.6)/2,(az+pz)/2);cable.scale.y=long;cable.rotation.set(Math.atan2(pz-az,long),0,Math.atan2(ax-px,long))
   claw.rotation.set(demo?0:Math.atan2(pz-az,long),0,demo?0:Math.atan2(ax-px,long))
   for(const f of fingers)f.rotation.x=-.52+.52*(demo?demo[3]:grip)
   const aiming=state==='aim'||state==='down';spot.visible=aiming
   if(aiming){
     const t=state==='aim'?below:under(),good=!!t&&holds(t)
     spot.position.set(hx(),t?t.p.y+R*.9:floor+.02,hz());ringMat.color.copy(good?green:white);spot.scale.setScalar(good?1.12:1)
   }
   stick.rotation.set(demo?demo[4]:state==='aim'?drive[1]*.35:0,0,state==='aim'?-drive[0]*.35:0)
 }
 show();step(0)
 return {group,step,
   // `next(taken)` deals what goes into an empty capsule: {id, tier}. `fine(content)`
   // says whether a capsule may keep what it has.
   stock(next,fine){
     for(const c of capsules){
       if(c.content&&(c.won||!fine(c.content)))c.content=null
       if(c.content)continue
       const was=c.won;c.content=next(capsules.flatMap(o=>o.content?[o.content.id]:[]));if(was){pour(c);busy=3}
       paint(c)
     }
     show()
   },
   // A picture for everything of this kind, once it has been drawn.
   picture(id,canvas){pictures.set(id,canvas);for(const c of capsules)if(c.content?.id===id)paint(c)},
   // Another bowler, or the same one in other clothes, needs new pictures.
   forget(){pictures.clear();capsules.forEach(paint)},
   get wanted(){return [...new Set(capsules.flatMap(c=>c.content&&!pictures.has(c.content.id)?[c.content.id]:[]))]},
   play(tell){told=tell;if(state==='idle'){x=.1;z=0;y=top;vx=vz=ox=oz=wx=wz=0}drive=[0,0];go('aim')},
   stop(){told=()=>{};letGo();drive=[0,0];y=top;grip=0;if(prize)pour(prize);prize=null;busy=3;go('idle')},
   steer(a,b){drive=[a,b]},
   drop(){if(state!=='aim')return false;go('down');return true},
   get ready(){return state==='aim'},
   // What the ring is on right now, and whether it would hold.
   get aim(){return state==='aim'&&below?.c.content?{content:below.c.content,good:holds(below)}:null},
   // For tests: where the claw and the capsules are.
   peek:()=>({x:hx(),z:hz(),state,held:!!held,capsules:capsules.map(c=>({id:c.content?.id,won:c.won,x:c.body.position.x,y:c.body.position.y,z:c.body.position.z}))})}
}
