import {dressBall,coat} from './glass.js'
// The small 3D stage on the start screen, and the pictures of bowlers in menus.
import * as T from 'three'
import {figure} from './figure.js'
import {blackLight} from './sculpt.js'
import {act,soften,posing,span,heldBall,heldTurn} from './moves.js'
import {fittingRoom} from './shop.js'
import {showpiece} from './showpiece.js'
import {costumeOf} from './costumes.js'
import {calm} from './motion.js'

function lights(scene){
 scene.add(new T.HemisphereLight(0xffefff,0x8f77c9,1.5))
 for(const [at,color,power] of [[[2,4,4],0xfff1d8,2.2],[[-4,2,2],0x84dfff,1.2],[[-1,3,-4],0xff70d9,2.4]]){
   const lamp=new T.DirectionalLight(color,power);lamp.position.set(...at);scene.add(lamp)
 }
}
function studio(preserve){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:preserve}),scene=new T.Scene()
 lights(scene)
 return {renderer,scene,cam:new T.PerspectiveCamera(26,1,.1,40)}
}

// Pictures. `view` is head, chest, legs, feet, boots or body, and `move` strikes a pose, `at` seconds in.
let booth
const album=new Map()
export function portrait(look,{view='head',move,at=posing[move],width=112,height=112,turn=move?0:-.32}={}){
 const key=JSON.stringify([look,view,move,at,width,height,turn])
 if(album.has(key))return album.get(key)
 booth??=studio(true)
 const {renderer,scene,cam}=booth,small=view==='body'&&height<230,f=figure(look,{detail:small?.69:.7})
 scene.add(f.group);f.group.rotation.y=turn
 act(f,move??'idle',move?at:1.2,{part:0});soften(f,0)
 renderer.setSize(width,height,false)
 cam.aspect=width/height
 if(view==='head'){
   // Leave room below a man's or woman's chin, which sits lower in the picture.
   const k=f.headSize,low=k<.8?.1:0
   cam.fov=13.8*k*(1+low);cam.position.set(0,f.headY+(.16-low)*k,5.6);cam.lookAt(0,f.headY+(.05-low)*k,0)
 }
 else if(view==='chest'||view==='legs'){
   // A shirt without the pants, or the pants without the shirt.
   f.group.updateMatrixWorld(true)
   const hip=f.rest.hips[1],top=view==='chest'?f.bone.neck.getWorldPosition(new T.Vector3()).y+.12:hip+.16,low=view==='chest'?hip-.16:-.03,tall=Math.max(top-low,(view==='chest'?1.2:.8)/cam.aspect),mid=(top+low)/2
   cam.fov=2*Math.atan(tall/2/6)*180/Math.PI;cam.position.set(0,mid+.5,6);cam.lookAt(0,mid,0)
 }
 else if(view==='feet'){
   f.group.rotation.y=-.75;cam.fov=8.6;cam.position.set(0,1.25,3.6);cam.lookAt(.02,.1,.04)
 }
 // Shoes, with room for the leg of a boot.
 else if(view==='boots'){
   f.group.rotation.y=-.75;cam.fov=9.6;cam.position.set(0,1.05,3.6);cam.lookAt(.02,.15,.04)
 }
 else{
   const top=f.height+(costumeOf(look)?.rise*f.headSize+(move?.22:.05)||(look.hat==='Cowboy'||['Mohawk','Afro','Space buns','Top knot'].includes(look.hair)?.25:.12)),span=Math.max(top+.12,(move?2.2:1.35)/cam.aspect)
   cam.fov=2*Math.atan(span/2/7)*180/Math.PI;cam.position.set(0,top/2+.35,7);cam.lookAt(0,top/2-.02,0)
 }
 cam.updateProjectionMatrix();blackLight.value=0;renderer.render(scene,cam)
 const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height
 canvas.getContext('2d').drawImage(renderer.domElement,0,0)
 scene.remove(f.group);f.dispose()
 const url=canvas.toDataURL()
 album.set(key,url)
 if(album.size>160)album.delete(album.keys().next().value)
 return url
}

let shared
// One stage serves the title screen, the locker room and the final podium.
export function stage(){return shared??=makeStage()}
function makeStage(){
 const {renderer,scene,cam}=studio(false),canvas=renderer.domElement
 const floor=new T.Group();scene.add(floor)
 const ball=new T.Mesh(new T.SphereGeometry(.185,40,26));scene.add(ball)
 const dark=new T.MeshPhongMaterial({color:0x1d1738,shininess:90,specular:0x8877cc})
 // Bowlers get changed in the pro shop, in front of the mirror.
 let shop,piece
 let people=[],plinths=[],turn=0,spin=0,running=false,last=0,mode='solo',since=0,dancing=null,party=false,low=false,stoop=0
 // How close the customer looks. `near` follows `zoom`, `pan` is how far up or down from the
 // middle, and `half` is half the height in view from afar. Until someone drags up or down
 // (`own`), closer means closer to the part that is being changed.
 const closest=4
 let zoom=1,near=1,pan=0,half=1,part='head',own=false,told
 function clear(){
   for(const p of people){scene.remove(p.f.group);p.f.dispose()}
   for(const m of plinths){floor.remove(m);m.geometry.dispose();if(m.material!==dark)m.material.dispose()}
   people=[];plinths=[];if(shop)shop.visible=false
 }
 function plinth(x,z,r,h,color){
   const base=new T.Mesh(new T.CylinderGeometry(r,r*1.04,h,56),dark);base.position.set(x,-h/2+(mode==='podium'?h:0),z)
   const ring=new T.Mesh(new T.TorusGeometry(r*1.005,.018,10,72),new T.MeshBasicMaterial({color}));ring.rotation.x=Math.PI/2;ring.position.set(x,base.position.y+h/2-.012,z)
   floor.add(base,ring);plinths.push(base,ring)
 }
 // One bowler to dress, holding their ball.
 function solo({look,name,hand,skin}){
   const fresh=mode!=='solo'||!people.length
   clear();mode='solo'
   if(!shop){shop=fittingRoom();scene.add(shop)}
   shop.visible=true
   if(fresh){turn=-.35;spin=0;near=1;afar()}
   const f=figure(look,{name,hand});scene.add(f.group);people=[{f,hand}]
   dressBall(ball,skin,coat(skin));plinth(0,0,.78,.12,0x38fff2)
 }
 // One ball on a stand, for choosing it.
 function show(id,hand){
   clear();mode='ball';dancing=null
   piece??=showpiece(renderer);piece.set(id,hand)
 }
 // Everyone in finishing order. The whole team celebrates: the
 // winner dances throughout, and the others mix their own move with cheering.
 // `lively` keeps them moving with animations off, for the TV.
 function podium(players,lively){
   clear();mode='podium';party=!!lively;ball.visible=false;dancing=null;turn=0
   const spots=[[0,.0,.62],[-1.32,-.1,.38],[1.32,-.1,.2],[2.5,-.35,.08]]
   players.forEach((p,i)=>{
     const f=figure(p.look,{name:p.name,hand:p.hand}),[x,z,h]=spots[i]
     plinth(x,z,.6,h,[0xffc53d,0xd5def0,0xff9a5c,0x8f7bd8][i]);f.group.position.set(x,h,z);scene.add(f.group)
     people.push({f,hand:p.hand,winner:p.winner})
   })
 }
 // Three bowlers on the title screen, taking turns to show off.
 const spots=[[0,.35],[-1.12,-.45],[1.12,-.45]]
 function crew(bowlers){
   clear();mode='crew';ball.visible=false;dancing=null;turn=0
   bowlers.forEach(({look,name,hand},i)=>{
     const f=figure(look,{name,hand}),[x,z]=spots[i]
     const shade=new T.Mesh(new T.CircleGeometry(.62,40),new T.MeshBasicMaterial({color:0x05030f,transparent:true,opacity:.5,depthWrite:false}))
     shade.rotation.x=-Math.PI/2;shade.position.set(x,.005,z);shade.scale.y=.7;floor.add(shade);plinths.push(shade)
     f.group.position.set(x,0,z);f.group.rotation.y=-x*.22;scene.add(f.group);people.push({f,hand})
   })
 }
 const at=new T.Vector3(),aim=new T.Vector3(),mix=(a,b,k)=>a+(b-a)*k
 function dance(move){dancing=move?{move,start:performance.now()}:null}
 // What can be done from here goes to the buttons.
 const tell=()=>told?.({closer:zoom<closest,back:zoom>1||low})
 function afar(){zoom=1;own=false;tell()}
 const reach=(y,close)=>{const most=half*(1-1/close);return Math.max(-most,Math.min(most,y))}
 // `y` is the height on the canvas that stays where it is, from -1 to 1.
 function zoomTo(to,y){
   const was=zoom;dancing=null;zoom=Math.max(1,Math.min(closest,to))
   if(y!==undefined&&zoom>1){pan+=y*half*(1/was-1/zoom);own=true}
   if(zoom===1)own=false
   // Back from the shoes is the whole bowler.
   if(to<.9)low=false
   tell()
 }
 function closer(way){
   if(way>0&&zoom===1&&part==='feet'&&!low){dancing=null;low=true;tell()}
   else zoomTo(way>0?zoom*1.6:zoom===1?0:zoom/1.6<1.1?1:zoom/1.6)
 }
 function slide(y){if(zoom>1){pan+=y*half/zoom;own=true}}
 // Where each part is on this bowler.
 function height(f){
   const hip=f.rest.hips[1]
   return part==='head'?f.headY+.05*f.headSize:part==='chest'?hip+(f.headY-hip)*.42:part==='legs'?hip*.6:part==='feet'?.12:f.height/2
 }
 function frame(now){
   if(!running)return
   requestAnimationFrame(frame)
   const box=canvas.parentElement?.getBoundingClientRect()
   if(!box?.width||now-last<15)return
   const dt=Math.min(.05,(now-last)/1000);last=now
   const d=Math.min(devicePixelRatio,2),w=Math.round(box.width),h=Math.round(box.height)
   if(canvas.width!==Math.floor(w*d)||canvas.height!==Math.floor(h*d)){renderer.setPixelRatio(d);renderer.setSize(w,h,false)}
   const t=now/1000,still=calm.matches
   if(mode==='ball'){blackLight.value=0;piece.draw(w,h,dt,still);return}
   people.forEach(({f,hand,winner},i)=>{
     if(mode==='solo'){
       const age=dancing?(now-dancing.start)/1000:0
       if(age>3*span)dancing=null
       act(f,dancing&&!still?dancing.move:'idle',dancing?age:t,{ball:!dancing,hand});soften(f,dt)
       if(!drag&&!still){turn+=spin*dt;spin*=Math.exp(-2.5*dt);if(Math.abs(spin)<.05&&zoom===1)turn+=(-.35-turn)*Math.min(1,dt*(dancing?4:.6))}
       f.group.rotation.y=turn
       ball.visible=!dancing
       heldBall(f,hand,ball.position);heldTurn(f,hand,ball.quaternion)
     }else if(mode==='crew'){
       const age=t-since-.8,turnTime=2*span,up=age>=0&&Math.floor(age/turnTime)%people.length===i
       act(f,up&&!still?f.look.move:'idle',up&&!still?age%turnTime:t+i*1.7,{seed:i});soften(f,dt)
     }else{
       const age=t-since,cheering=!winner&&(age+i*1.6)%6.4>4.4
       act(f,still&&!party?'idle':cheering?'Cheer':f.look.move,age,{seed:i});soften(f,dt)
     }
   })
   cam.aspect=w/h;cam.fov=26
   // A victory move needs the whole picture.
   near=mode!=='solo'?1:near+((dancing&&!still?1:zoom)-near)*(still?1:Math.min(1,dt*12));cam.zoom=near
   const wide=mode==='podium'?[0,1.95,3.1,3.95,5.3][people.length]:mode==='crew'?3.7:2.1,first=people[0]?.f
   const tall=mode!=='solo'?Math.max(...people.map(p=>p.f.height+p.f.group.position.y))+.1:Math.max(2.5,first.height+.3)
   const need=Math.max(tall+.3,wide/cam.aspect)/2/Math.tan(13*Math.PI/180)+.6
   // A tall, narrow view leans over so the mirror stays in the picture.
   const middle=mode==='podium'?[0,0,-.66,0,.6][people.length]:mode==='solo'&&cam.aspect<.8?.28*Math.max(0,1-(near-1)/.6):0
   cam.position.set(middle,tall/2+.5,need);cam.lookAt(middle,tall/2-.1,0)
   // Step closer and look down at the shoes.
   stoop+=((mode==='solo'&&low&&!dancing?1:0)-stoop)*(calm.matches||mode!=='solo'?1:Math.min(1,dt*5))
   if(stoop>.001){at.copy(cam.position).lerp(aim.set(0,.95,2.3).multiplyScalar(Math.max(1,.9/cam.aspect)),stoop);aim.set(middle*(1-stoop),mix(tall/2-.1,.17,stoop),0);cam.position.copy(at);cam.lookAt(aim)}
   if(mode==='solo'){
     const y=stoop>.001?aim.y:tall/2-.1;half=cam.position.distanceTo(aim.set(0,y,0))*Math.tan(13*Math.PI/180)
     if(!own)pan=height(first)-y
     pan=reach(pan,Math.max(near,zoom));cam.position.y+=reach(pan,near)
   }
   cam.updateProjectionMatrix()
   blackLight.value=0;renderer.render(scene,cam)
 }
 function open(host){
   host.append(canvas)
   if(!running){running=true;last=0;since=performance.now()/1000;requestAnimationFrame(frame)}
 }
 function close(){running=false;canvas.remove();clear();fingers.clear();drag=pinch=told=null}
 let drag=null,pinch=null
 const fingers=new Map(),grab=e=>({x:e.clientX,y:e.clientY,turn,time:e.timeStamp,vx:0,vy:0})
 // How far apart two fingers are, and the height between them.
 function spread(){
   const [a,b]=[...fingers.values()],box=canvas.getBoundingClientRect()
   return {gap:Math.max(20,Math.hypot(a.x-b.x,a.y-b.y)),y:1-((a.y+b.y)/2-box.top)/box.height*2}
 }
 canvas.addEventListener('pointerdown',e=>{
   if(mode!=='solo'&&mode!=='ball')return
   canvas.setPointerCapture(e.pointerId)
   if(mode==='solo'){
     fingers.set(e.pointerId,{x:e.clientX,y:e.clientY});spin=0
     if(fingers.size>1){drag=null;pinch=fingers.size===2?{...spread(),zoom}:null;return}
   }
   drag=grab(e);if(mode==='ball')piece.fling(0,0)
 })
 canvas.addEventListener('pointermove',e=>{
   if(fingers.has(e.pointerId))fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
   if(pinch){
     const now=spread();slide(pinch.y-now.y);pinch.y=now.y
     zoomTo(pinch.zoom*now.gap/pinch.gap,now.y);return
   }
   if(!drag)return
   if(mode==='ball'){
     // The surface follows the finger.
     const size=2/Math.min(canvas.clientHeight*.77,canvas.clientWidth*.89),x=(e.clientX-drag.x)*size,y=(e.clientY-drag.y)*size,time=Math.max(8,e.timeStamp-drag.time)/1000
     piece.twist(x,y);Object.assign(drag,{x:e.clientX,y:e.clientY,time:e.timeStamp,vx:(drag.vx+x/time)/2,vy:(drag.vy+y/time)/2});return
   }
   const next=turn+(e.clientX-drag.x)*.012/Math.sqrt(zoom)
   slide((e.clientY-drag.y)/canvas.clientHeight*2)
   spin=(next-turn)/Math.max(.008,(e.timeStamp-drag.time)/1000);Object.assign(drag,{x:e.clientX,y:e.clientY,time:e.timeStamp});turn=next
 })
 for(const type of ['pointerup','pointercancel'])canvas.addEventListener(type,e=>{
   fingers.delete(e.pointerId)
   if(pinch){
     // The finger that stays goes on turning from where it is.
     pinch=null;const [left]=fingers.values();if(left)drag=grab({clientX:left.x,clientY:left.y,timeStamp:e.timeStamp});return
   }
   if(drag&&mode==='ball'&&e.timeStamp-drag.time<90)piece.fling(drag.vx,drag.vy);drag=null;spin=Math.max(-9,Math.min(9,spin))
 })
 canvas.addEventListener('wheel',e=>{
   if(mode!=='solo')return
   e.preventDefault()
   // A pinch on a touchpad comes as a wheel with Ctrl, in small steps.
   const box=canvas.getBoundingClientRect(),by=Math.max(-120,Math.min(120,e.deltaY*(e.deltaMode?30:1)))*(e.ctrlKey?.012:.0025)
   if(zoom===1&&by<0&&part==='feet'&&!low)closer(1)
   else zoomTo(zoom===1&&by>0?0:zoom*Math.exp(-by),1-(e.clientY-box.top)/box.height*2)
 },{passive:false})
 return {solo,podium,crew,dance,closer,slide,
   // What is being changed, and who hears how far the view can still go.
   watch(name){part=name;low=name==='feet';own=false;if(low)zoom=1;tell()},
   hear(f){told=f;tell()},
   spin(by){turn+=by;spin=0},
   ball:show,twist:(x,y)=>piece?.twist(x,y),canvas,open,close}
}
