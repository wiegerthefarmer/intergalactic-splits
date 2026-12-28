// The lobby: walk around the alley, read the signs on the wall, change clothes
// and balls in the pro shop, and play the claw machine.
import * as T from 'three'
import {figure} from './figure.js'
import {act,walk,soften,cycleOf} from './moves.js'
import {people,characters} from './looks.js'
import {populate} from './neighbors.js'
import {visitors} from './visitors.js'
import {skins,paintSkin,picture} from './skins.js'
import {prizes} from './claw.js'
import {pinShape} from './alley.js'
import {texture,shell,plate,lobby,wide,deep,offset,rugEdge,laneSpacing,clawAt,benches,benchZ,shopZ,mirrorZ,ballsZ,signsZ,tables,plants} from './lobby.js'
import {prizesOf,addPrize,payClaw,progressOf} from './progress.js'
import {balance,clawCost} from './unlocks.js'
import {ballButtons} from './setup.js'

const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
let shared
export async function hall(options){
 // The painted signs need the lettering before they are drawn.
 await Promise.all(['600 40px sign','40px script'].map(f=>document.fonts.load(f)))
 shared??=makeHall();shared(options)
}
function makeHall(){
 const canvas=$('#hallView'),modal=$('#hall'),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,65)
 const cube=new T.BoxGeometry()
 const paint=color=>new T.MeshPhongMaterial({color,shininess:30}),light=color=>new T.MeshBasicMaterial({color})
 const mesh=(geo,mat,x,y,z,parent=scene)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 // The same building as the one around the lanes, moved so that the lobby is in the middle.
 const mats={plaster:paint(0x4a2350),oak:paint(0xa8693a),darkOak:paint(0x5d3420),navy:paint(0x18142c),dark:light(0x0b081c),cyan:light(0x56ffff),pink:light(0xff50ae)}
 const lanes=new T.Group(),parts=new Map();lanes.position.z=-offset;scene.add(lanes)
 shell((mat,...at)=>{if(!parts.has(mat))parts.set(mat,[]);parts.get(mat).push(at)},mats)
 const pinGeo=pinShape(16),place=new T.Object3D()
 for(const [mat,list] of parts){
   const batch=new T.InstancedMesh(cube,mat,list.length)
   list.forEach(([x,y,z,w,h,d],i)=>{place.position.set(x,y,z);place.scale.set(w,h,d);place.updateMatrix();batch.setMatrixAt(i,place.matrix)})
   lanes.add(batch)
 }
 place.scale.setScalar(1)
 const sky=new T.HemisphereLight(),lamps=[[3,6,2],[-4,3,-3],[4,1,-4]].map(at=>{const l=new T.DirectionalLight();l.position.set(...at);scene.add(l);return l});scene.add(sky)
 // Wood, the painted back wall, lane numbers and pins.
 const flatGeo=new T.PlaneGeometry(1,1),wood=[0,1,2].map(()=>new T.MeshPhongMaterial({shininess:80,specular:0x333333}))
 const boards=(mat,x,z,w,d)=>{const m=mesh(flatGeo,mat,x,.001,z,lanes);m.rotation.x=-Math.PI/2;m.scale.set(w,d,1)}
 boards(wood[0],0,(offset+rugEdge)/2,2*wide,offset+rugEdge);mesh(cube,mats.dark,0,-.2,-11,lanes).scale.set(34,.05,22)
 const mural=new T.MeshBasicMaterial();mesh(cube,mural,0,3.52,-22.7,lanes).scale.set(22,5.3,.08)
 const rack=new T.InstancedMesh(pinGeo,new T.MeshPhongMaterial({shininess:60}),10),plates=[];let n=0
 for(let i=-4;i<=4;i++){
   const x=i*laneSpacing,sign=new T.MeshBasicMaterial();boards(wood[i?2:1],x,-10.8,2,21.6)
   mesh(cube,sign,x,1.14,-20.72,lanes).scale.set(1.93,.46,.05);plates.push(sign)
   if(!i)for(let r=0;r<4;r++)for(let k=0;k<=r;k++){place.position.set(x+(k-r/2)*.4,.33,-19.45-r*.35);place.updateMatrix();rack.setMatrixAt(n++,place.matrix)}
 }
 const extras=new T.InstancedMesh(pinGeo,rack.material,80)
 lanes.add(rack,extras)
 const shape=(geo,mat,x,y,z,w,h,d)=>{
   const m=mesh(geo,mat,x,y,z,lanes)
   m.scale.set(w,h,d)
   return m
 }
 const bowlers=populate({scene:lanes,stroll:true,extras,spacing:laneSpacing,navy:mats.navy,
   enamel:paint,box:(...args)=>shape(cube,...args),oval:(...args)=>shape(cube,...args),
   contact:size=>{
     const m=mesh(new T.CircleGeometry(size/2,16),new T.MeshBasicMaterial({color:0x120a21,transparent:true,opacity:.4}),0,0,0,lanes)
     m.rotation.x=-Math.PI/2
     return m
   }})

 const {group,claw,hang:letter,animate}=lobby({pinGeo,mats,reflect:true,skin:i=>new T.MeshPhongMaterial({map:texture(256,128,(c,w,h)=>paintSkin(c,w,h,skins[i])),shininess:skins[i].shine,specular:skins[i].gloss??0xb2a4ce})})
 scene.add(group)
 const bustle=visitors(scene,claw)
 let elapsed=0
 // Things that stop a walker: x, z, half width, half depth.
 const solids=[...benches.map(x=>[x,benchZ+.08,1.25,.52]),[wide-1,shopZ,1.2,2.2],[wide-.5,ballsZ,.5,1],[clawAt[0],clawAt[1],.9,.95],[1.75,deep-.5,.65,.5],...tables.map(([x,z])=>[x,z,1.2,.65]),...plants.map(([x,z])=>[x,z,.45,.45]),...[-3,-1,1,3].map(lane=>[lane*laneSpacing+Math.sign(lane)*1.43,3.7-offset,.34,1.25])]
 // Where to stand for each thing, what faces it, and what its button says.
 const spots=[
  {name:'High scores',say:'Read the high scores',at:[2.7-wide,signsZ[0]],face:[-wide,signsZ[0]],hit:[-wide,2.9,signsZ[0],.5,3.4,3.2],use:'scores'},
  {name:'My stats',say:'Read my stats',at:[2.7-wide,signsZ[1]],face:[-wide,signsZ[1]],hit:[-wide,2.9,signsZ[1],.5,3.4,3.2],use:'stats'},
  {name:'Friends',say:'Open the friends board',at:[-4.4,3.7],face:[-4.4,deep],hit:[-4.4,2.7,deep,2.6,2.6,.5],use:'friends'},
  {name:'Pro shop',say:'Change shoes and outfit',beside:1.05,at:[wide-3.1,shopZ],face:[wide,shopZ],hit:[wide-1,2,shopZ,2,4,4.3],use:'shop'},
  {name:'Mirror',say:'Change shoes and outfit',beside:.75,at:[wide-1.9,mirrorZ-.6],face:[wide,mirrorZ],hit:[wide-.1,1.5,mirrorZ,.5,2.8,1.6],use:'shop',extra:true},
  {name:'Balls',say:'Pick a ball',beside:1,at:[wide-2,ballsZ-.6],face:[wide,ballsZ],hit:[wide-.5,1,ballsZ,1,2,2],use:'balls'},
  {name:'Claw machine',say:'Play the claw machine',beside:1,at:[clawAt[0],3.35],face:clawAt,hit:[clawAt[0],1.6,clawAt[1],1.8,3.2,1.5],use:'claw'},
  {name:'Bowl',say:'Bowl',at:[0,-4.6],face:[0,-20],hit:[0,1,-9,2*wide-1,2.6,5],use:'bowl'}
 ]
 const targets=spots.map(s=>{const m=new T.Mesh(cube,new T.MeshBasicMaterial());const [x,y,z,w,h,d]=s.hit;m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrixWorld();m.spot=s;return m})
 const marker=mesh(new T.RingGeometry(.16,.24,32),new T.MeshBasicMaterial({color:0xffe04a,transparent:true,opacity:.9,depthWrite:false}),0,.02,0);marker.rotation.x=-Math.PI/2
 const shade=mesh(new T.CircleGeometry(.42,32),new T.MeshBasicMaterial({color:0x05030f,transparent:true,opacity:.45,depthWrite:false}),0,.012,0);shade.rotation.x=-Math.PI/2
 let me,player,call,lean=0,running=false,last=0,x=-1.85,z=3.2,heading=Math.PI,yaw=Math.PI,pitch=0,goal=null,stride=.3,pace=0,brisk=0,playing=false,view=0,seen=null,near=null,drag=null,looked=false,stuck=0
 const keys=new Set(),pad=[0,0,0]
 function dress(){
   if(me){scene.remove(me.group);me.dispose()}
   me=figure(player.look,{name:player.name,hand:player.hand});scene.add(me.group)
 }
 const hang=()=>letter(known())
 const blocked=(a,b)=>Math.abs(a)>wide-.45||b>deep-.45||b<-6||solids.some(([sx,sz,w,d])=>Math.abs(a-sx)<w+.28&&Math.abs(b-sz)<d+.28)
 // Find a way around the furniture on a coarse grid, then cut the corners.
 const cell=.4,cols=67,lines=31,at=i=>[i%cols*cell-wide,(i/cols|0)*cell-deep]
 const open2=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.12);for(let i=1;i<=n;i++)if(blocked(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true}
 function route(tx,tz){
   if(open2(x,z,tx,tz))return [[tx,tz]]
   const index=(a,b)=>clamp(Math.round((a+wide)/cell),0,cols-1)+cols*clamp(Math.round((b+deep)/cell),0,lines-1)
   const nearest=(a,b)=>{let best=-1,least=1e9;for(let i=0;i<cols*lines;i++){const [px,pz]=at(i),d=Math.hypot(px-a,pz-b);if(d<least&&!blocked(px,pz)){least=d;best=i}}return best}
   const start=nearest(x,z),end=nearest(tx,tz),came=new Map([[start,-1]]),queue=[start]
   for(let i=0;i<queue.length&&!came.has(end);i++)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const [px,pz]=at(queue[i]),qx=px+dx*cell,qz=pz+dz*cell
     if(Math.abs(qx)>wide||Math.abs(qz)>deep)continue
     const q=index(qx,qz);if(came.has(q)||blocked(qx,qz)||dx&&dz&&(blocked(px,qz)||blocked(qx,pz)))continue
     came.set(q,queue[i]);queue.push(q)
   }
   const path=[];for(let i=end;i>=0&&came.has(i);i=came.get(i))path.unshift(at(i))
   if(!blocked(tx,tz))path.push([tx,tz])
   return path
 }
 function head(tx,tz,spot,then){const path=route(tx,tz),end=path.at(-1);goal=end?{x:end[0],z:end[1],path,spot,then}:null;stuck=0}
 function go(spot,then){head(spot.at[0],spot.at[1],spot,then)}
 function use(spot=near){
   if(playing){
     if(!claw.ready)return
     if(!payClaw(known())){say('Bowl a game to earn a star');return}
     claw.drop();call.sfx('click');count();return
   }
   if(!spot||!$('#ballRack').hidden)return
   goal=null;call.sfx('click')
   if(spot.use==='claw')play(true)
   else if(spot.use==='balls')choose(true)
   else if(spot.use==='shop')call.shop(player,()=>{dress();call.keep(player)})
   else if(spot.use==='friends')call.friends()
   else if(spot.use==='bowl'){close();call.bowl()}
   else call.sign(spot.use==='scores',hang)
 }
 function choose(on){
   $('#ballRack').hidden=!on;if(on)stock();if(on)$('#ballRack .picked')?.focus()
   modal.classList.toggle('busy',on||playing)
 }
 const known=()=>player.name||'Player 1'
 function count(){
   const won=prizesOf(known()),n=prizes.filter(p=>won[p]).length
   $('#clawCount').textContent='★ '+balance(progressOf(known()))+' left  ·  '+(n?'Collected '+n+' of '+prizes.length+' prizes':'Eight prizes to collect')
 }
 function play(on){
   playing=on;keys.clear();canvas.focus({preventScroll:true});$('#clawPad').hidden=!on;modal.classList.toggle('busy',on)
   $('#hallClose span').textContent=on?'Step back':'Main menu'
   if(!on){claw.stop();say('');$('#clawCount').textContent='';return}
   count();say(balance(progressOf(known()))<clawCost?'Bowl a game to earn a star':'Line up the ring, then drop')
   claw.play((what,prize)=>{
     if(what==='win'){
       const first=addPrize(known(),prize)[prize]===1
       say('You won '+(/^[AEIOU]/.test(prize)?'an ':'a ')+prize+'!'+(first?' ★ +1':''));count();call.sfx('gleam')
     }
     else say(what==='slip'?'So close! It slipped.':'Nothing this time. Try again.')
   })
 }
 function say(text){$('#hallSay').textContent=text}
 function close(){
   if(playing)play(false);choose(false)
   running=false;keys.clear();goal=null;modal.close()
 }
 function back(){if(!$('#ballRack').hidden)choose(false);else if(playing)play(false);else{close();call.done()}}
 function move(dt){
   let ax=(keys.has('ArrowRight')||keys.has('d')?1:0)-(keys.has('ArrowLeft')||keys.has('a')?1:0),ay=(keys.has('ArrowDown')||keys.has('s')?1:0)-(keys.has('ArrowUp')||keys.has('w')?1:0)
   ax=clamp(ax+pad[0],-1,1);ay=clamp(ay+pad[1],-1,1)
   if(playing){if(!thumb.x&&!thumb.y)claw.steer(ax,ay);else claw.steer(thumb.x,thumb.y);return}
   let vx=0,vz=0
   if(ax||ay){
     goal=null
     // Up walks away from the camera.
     const s=Math.sin(yaw),c=Math.cos(yaw);vx=-ay*s-ax*c;vz=-ay*c+ax*s
   }else if(goal){
     while(goal.path.length>1&&(Math.hypot(goal.path[0][0]-x,goal.path[0][1]-z)<.15||open2(x,z,...goal.path[1])))goal.path.shift()
     const [tx,tz]=goal.path[0],dx=tx-x,dz=tz-z,far=goal.path.length>1?1:Math.hypot(dx,dz),long=Math.hypot(dx,dz)||1
     if(far<.12||stuck>.5){
       const {spot,then}=goal;goal=null
       if(spot&&far<1.2){heading=Math.atan2(spot.face[0]-x,spot.face[1]-z);if(then)use(spot)}
     }else{const v=Math.min(1,far*2.2+.25);vx=dx/long*v;vz=dz/long*v}
   }
   const size=Math.hypot(vx,vz)
   pace+=((size>.05?Math.min(1,size):0)-pace)*Math.min(1,dt*10)
   if(size>.05){
     looked=false
     const by=dt*4.4,nx=x+vx*by,nz=z+vz*by,ox=x,oz=z
     if(!blocked(nx,z))x=nx
     if(!blocked(x,nz))z=nz
     const went=Math.hypot(x-ox,z-oz);stuck=went<by*size*.3?stuck+dt:0;stride+=went/cycleOf(me,brisk=size*4.4)
     heading=turnTo(heading,Math.atan2(vx,vz),Math.min(1,dt*11))
     if(goal||ay<=0)yaw=turnTo(yaw,heading,Math.min(1,dt*(goal?2:.9)))
   }else if(near&&!drag&&!looked)yaw=turnTo(yaw,Math.atan2(near.face[0]-x,near.face[1]-z),Math.min(1,dt*2.4))
   if(pad[2]){yaw-=pad[2]*dt*2.2;looked=true}
   const found=goal?null:spots.filter(s=>Math.hypot(s.at[0]-x,s.at[1]-z)<(s.use==='bowl'?1.7:1.25)).sort((a,b)=>Math.hypot(a.at[0]-x,a.at[1]-z)-Math.hypot(b.at[0]-x,b.at[1]-z))[0]??null
   if(found!==near){near=found;$('#hallUse').hidden=!near;if(near)$('#hallUse').textContent=near.say}
 }
 const from=new T.Vector3(),to=new T.Vector3(),aimAt=new T.Vector3()
 function shoot(dt,jump){
   const tall=cam.aspect<.85
   view+=((playing?1:0)-view)*(jump||calm.matches?1:Math.min(1,dt*5))
   const s=Math.sin(yaw),c=Math.cos(yaw),far=tall?4.3:4
   const cx=clamp(x-s*far,-wide+.25,wide-.25)
   // Stay in front of the claw machine and the drinks machine.
   from.set(cx,2.75+pitch*2,clamp(z-c*far,-9,cx>.9&&cx<4.9?4.1:deep-.25));to.set(x+s*2.2,1.95-pitch*1.6,z+c*2.2)
   // Step in and look over the walker's head at whatever is in front of them.
   const show=near&&near.use!=='bowl'&&!goal&&pace<.2&&!drag&&!looked?1:0
   lean+=(show-lean)*(jump?1:Math.min(1,dt*3.5))
   if(lean>.001&&(near||seen)){
     if(near)seen=near
     const [fx,fz]=seen.face,d=Math.hypot(fx-x,fz-z)||1,back=tall?2.2:2.9
     // Things at eye level are seen past the walker's shoulder instead.
     const side=seen.beside??0,sx=-(fz-z)/d*side,sz=(fx-x)/d*side
     from.lerp(aimAt.set(clamp(x+sx-(fx-x)/d*back,-wide+.3,wide-.3),side?2.5:3.45,clamp(z+sz-(fz-z)/d*back,-9,deep-.3)),lean)
     to.lerp(aimAt.set(fx+sx*.45,seen.hit[1]-(side?.3:.55),fz+sz*.45),lean)
   }
   if(view>.001){
     from.lerp(aimAt.set(clawAt[0],2.3,clawAt[1]-(tall?3.5:2.7)),view);to.lerp(aimAt.set(clawAt[0],tall?1.55:1.8,clawAt[1]),view)
   }
   cam.fov=tall?62:52;cam.updateProjectionMatrix();cam.position.lerp(from,jump?1:Math.min(1,dt*9));cam.lookAt(to)
 }
 function frame(now){
   if(!running)return
   requestAnimationFrame(frame)
   if(document.hidden||$('#career').open||$('#locker').open){last=now;keys.clear();return}
   if(now-last<14)return
   const dt=Math.min(.05,(now-last)/1000);last=now
   tick(dt,now/1000);renderer.render(scene,cam)
 }
 function tick(dt,t){
   move(dt)
   if(pace>.06)walk(me,{phase:stride,speed:brisk},t,{hand:player.hand});else act(me,'idle',t,{hand:player.hand})
   soften(me,dt);me.group.position.set(x,0,z);me.group.rotation.y=heading;me.group.visible=view<.5
   shade.position.set(x,.012,z);shade.visible=me.group.visible
   animate(t,dt)
   elapsed+=dt
   bowlers.step(elapsed,call.sfx)
   bustle(dt,elapsed,x,z,playing)
   marker.visible=!!goal;if(goal){marker.position.set(goal.x,.02,goal.z);marker.scale.setScalar(calm.matches?1:1+.15*Math.sin(t*7))}
   shoot(dt)
 }
 function resize(){
   const w=innerWidth,h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 addEventListener('resize',()=>{if(running)resize()})
 // Tap to walk or use something. Drag to look around.
 const ray=new T.Raycaster(),ground0=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3()
 canvas.onpointerdown=e=>{if(playing||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,far:0};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return
   drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))
   if(drag.far>9){looked=true;yaw=drag.yaw+(e.clientX-drag.x)*.0065;pitch=clamp(drag.pitch+(e.clientY-drag.y)*.003,-.55,.5)}
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
   if(e.pointerId!==drag?.id)return
   const tapped=drag.far<=9&&e.type==='pointerup';drag=null
   if(!tapped)return
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
   const thing=ray.intersectObjects(targets)[0],floor=ray.ray.intersectPlane(ground0,hit)
   if(thing&&!(floor&&floor.distanceTo(ray.ray.origin)<thing.distance)){go(thing.object.spot,true);return}
   if(floor)head(clamp(floor.x,-wide+.5,wide-.5),clamp(floor.z,-5.9,deep-.5))
 }
 modal.onkeydown=e=>{
   const k=e.key.length===1?e.key.toLowerCase():e.key
   if(e.target.closest('#ballRack'))return
   if(k.startsWith('Arrow')||'wasd'.includes(k)&&k.length===1){keys.add(k);e.preventDefault()}
   else if((k===' '||k==='Enter')&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)use()}
 }
 modal.onkeyup=e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key)
 addEventListener('blur',()=>keys.clear())
 modal.oncancel=e=>{e.preventDefault();back()}
 $('#hallClose').onclick=back;$('#hallUse').onclick=()=>use()
 $('#hallSpots').replaceChildren(...spots.filter(s=>!s.extra).map(s=>{const b=document.createElement('button');b.type='button';b.textContent=s.name;b.onclick=()=>{go(s,false);canvas.focus({preventScroll:true})};return b}))
 const thumb={x:0,y:0}
 for(const b of $('#clawPad').querySelectorAll('[data-x]')){
   const set=on=>{thumb.x=on?+b.dataset.x:0;thumb.y=on?+b.dataset.y:0}
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true)}
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(false)
   b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}}
   b.onkeyup=b.onblur=()=>set(false);b.oncontextmenu=e=>e.preventDefault()
 }
 $('#clawDrop').onclick=()=>use()
 $('#ballDone').onclick=()=>choose(false)
 function stock(){
   $('#ballPurse').textContent='★ '+balance(progressOf(known()))+' to spend'
   const list=ballButtons({who:known(),skin:player.skin,face:i=>picture(i,96),pick(i){player.skin=i;call.keep(player);call.sfx('click');stock();$('#ballList').children[i].focus()}})
   list[player.skin]?.classList.add('picked')
   $('#ballList').replaceChildren(...list)
 }
 function open(options){
   if(!elapsed)bowlers.fill([options.player.look,characters[1].look,...people.slice(3).map(p=>p.look)])
   call=options;player=options.player;x=-1.85;z=3.2;heading=yaw=Math.PI;pitch=0;goal=null;near=null;pace=0;view=0
   const {theme}=options
   for(const m of [mural,wood[0],wood[1],...plates])m.map?.dispose()
   mural.map=texture(2048,512,c=>{c.scale(.5,.5);theme.wall(c,4096,1024)})
   const planks=(paintIt,rx,ry)=>{const t=texture(512,1024,c=>{c.scale(.5,.5);paintIt(c,1024,2048)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
   wood[0].map=planks(theme.approach??theme.floor,wide,1);wood[1].map=wood[2].map=planks(theme.floor,1,3.6)
   wood.forEach((m,i)=>m.color.set(theme.tints[i]))
   plates.forEach((m,i)=>m.map=texture(256,64,c=>{c.scale(.5,.5);plate(c,theme,i)}))
   for(const m of [mural,...wood,...plates])m.needsUpdate=true
   mats.plaster.color.set(theme.plaster);mats.navy.color.set(theme.body);mats.dark.color.set(theme.dark);mats.cyan.color.set(theme.glowA);mats.pink.color.set(theme.glowB);scene.background=new T.Color(theme.background)
   sky.color.set(theme.sky[0]);sky.groundColor.set(theme.sky[1]);sky.intensity=theme.sky[2]
   lamps.forEach((l,i)=>{l.color.set(theme.lamps[i][0]);l.intensity=theme.lamps[i][1]})
   dress();stock();hang();say('');$('#hallUse').hidden=true;$('#ballRack').hidden=$('#clawPad').hidden=true;modal.classList.remove('busy')
   modal.showModal();canvas.focus({preventScroll:true});resize();shoot(0,true);running=true;last=0;requestAnimationFrame(frame)
 }
 return Object.assign(open,{back,use,close,steer(a,b,c){pad[0]=a;pad[1]=b;pad[2]=c},walking:()=>$('#ballRack').hidden,
   // For tests: jump somewhere and run the clock without waiting for frames.
   peek:()=>({x,z,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,near:near?.name,goal:!!goal,playing,claw:claw.peek()}),run(seconds){for(let i=0;i<seconds*40;i++)tick(.025,performance.now()/1000+i*.025);renderer.render(scene,cam)}})
}
export const inHall=()=>shared
