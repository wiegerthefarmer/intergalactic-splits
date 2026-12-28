// The claw machine in the lobby. The claw goes exactly where it is steered.
// A prize caught near its middle always holds, and one caught by the edge may slip.
import * as T from 'three'
import {fuse} from './kit.js'

const reachX=.62,reachZ=.46,floor=1.16,top=2.52,chute=[-.56,.4]
export const prizes=['Pin','Duck','Star','Bowling ball','Bear','Donut','Crown','Alien']
const toy=(color,extra)=>new T.MeshPhongMaterial({color,shininess:60,...extra})
const ink=toy(0x1b1420),ball=new T.SphereGeometry(1,16,12)
// Each prize is about .15 in radius, built around its middle.
function plush(kind,pinGeo){
 const g=new T.Group(),blob=(color,x,y,z,w,h=w,d=w)=>{const m=new T.Mesh(ball,color.isMaterial?color:toy(color));m.position.set(x,y,z);m.scale.set(w,h,d);g.add(m);return m}
 const eyes=(y,z,gap=.045,r=.016)=>{for(const s of [-1,1])blob(ink,s*gap,y,z,r)}
 if(kind===0){
   const body=new T.Mesh(pinGeo,toy(0xffffff));body.scale.setScalar(.62);g.add(body)
   const band=new T.Mesh(new T.TorusGeometry(.036,.009,8,20),toy(0xe21d38));band.rotation.x=Math.PI/2;band.position.y=.055;g.add(band);eyes(.105,.035,.018,.008)
 }else if(kind===1){
   blob(0xffd22e,0,-.04,0,.13,.095,.14);blob(0xffd22e,0,.08,.05,.085);blob(0xff8a1f,0,.07,.14,.04,.016,.035);eyes(.1,.12,.035)
 }else if(kind===2){
   const s=new T.Shape()
   for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.075:.16;s.lineTo(Math.cos(a)*r,Math.sin(a)*r)}
   const m=new T.Mesh(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.012,bevelThickness:.018,bevelSegments:2}),toy(0xffe04a,{emissive:0x5a3a00}));m.position.z=-.025;g.add(m);eyes(.02,.045,.035,.014)
 }else if(kind===3){
   blob(0x7b3cff,0,0,0,.135);for(const [x,y] of [[-.025,.05],[.025,.055],[0,.005]])blob(ink,x,y,Math.sqrt(.135**2-x*x-y*y)-.004,.014)
 }else if(kind===4){
   blob(0x9a5b32,0,-.05,0,.11,.1,.09);blob(0x9a5b32,0,.07,.01,.09);for(const s of [-1,1]){blob(0x9a5b32,s*.07,.14,0,.034);blob(0x9a5b32,s*.1,-.03,.03,.035,.055,.035)}
   blob(0xe9c79c,0,.045,.085,.036,.028,.025);blob(ink,0,.055,.108,.013,.01,.01);eyes(.09,.085,.034,.012)
 }else if(kind===5){
   const dough=new T.Mesh(new T.TorusGeometry(.095,.052,14,28),toy(0xd99a55)),icing=new T.Mesh(new T.TorusGeometry(.095,.047,14,28),toy(0xff6fb5));icing.position.z=.014;g.add(dough,icing)
   for(let i=0;i<10;i++){const a=i*.63;blob([0xffffff,0x53e0ff,0xffe04a][i%3],Math.cos(a)*(.08+i%2*.03),Math.sin(a)*(.08+i%2*.03),.058,.009)}
 }else if(kind===6){
   const gold=toy(0xffc02e,{emissive:0x4a2c00}),ring=new T.Mesh(new T.CylinderGeometry(.115,.105,.08,24,1,true),gold);gold.side=T.DoubleSide;ring.position.y=-.04;g.add(ring)
   for(let i=0;i<6;i++){const a=i*Math.PI/3,p=new T.Mesh(new T.ConeGeometry(.045,.11,4),gold);p.position.set(Math.cos(a)*.1,.05,Math.sin(a)*.1);g.add(p);blob([0xff3868,0x3fd8ff][i%2],Math.cos(a)*.1,.115,Math.sin(a)*.1,.017)}
 }else{
   blob(0x6fe05a,0,.05,0,.115,.1,.095);blob(0x6fe05a,0,-.08,0,.065,.07,.055);for(const s of [-1,1]){blob(ink,s*.047,.055,.078,.034,.043,.02);blob(0x6fe05a,s*.05,.17,0,.018)}
 }
 return fuse(g)
}
// Builds the machine facing +z. `glow` colors its lights.
export function clawMachine(pinGeo,sign){
 const group=new T.Group(),red=toy(0xb3182b),chrome=toy(0xc9ccd6,{shininess:120,specular:0xffffff}),lamp=new T.MeshBasicMaterial({color:0xffe7a0})
 const box=(mat,x,y,z,w,h,d)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);group.add(m);return m}
 box(red,0,.55,0,1.7,1.1,1.36);box(toy(0x2b1038),0,1.12,0,1.62,.06,1.28);box(red,0,2.93,0,1.7,.5,1.36)
 for(const x of [-.82,.82])for(const z of [-.65,.65])box(chrome,x,1.9,z,.06,1.56,.06)
 box(toy(0x431a63),0,1.9,-.66,1.6,1.54,.02)
 const face=new T.Mesh(new T.PlaneGeometry(1.6,.44),new T.MeshBasicMaterial({map:sign}));face.position.set(0,2.93,.685);group.add(face)
 for(let i=0;i<9;i++)for(const y of [2.7,3.16]){const b=new T.Mesh(ball,lamp);b.scale.setScalar(.022);b.position.set(-.76+i*.19,y,.69);group.add(b)}
 // The control shelf, the prize door and the hole that prizes fall through.
 const ledge=box(chrome,0,1.02,.79,1.5,.07,.26);ledge.rotation.x=.18
 const stick=new T.Group();stick.position.set(-.3,1.06,.8);group.add(stick)
 const rod=new T.Mesh(new T.CylinderGeometry(.014,.014,.16),chrome);rod.position.y=.08;const knob=new T.Mesh(ball,toy(0x16121c));knob.scale.setScalar(.045);knob.position.y=.17;stick.add(rod,knob)
 const button=new T.Mesh(new T.CylinderGeometry(.06,.06,.04,20),toy(0xff2d3d,{emissive:0x7a0010}));button.position.set(.3,1.07,.8);group.add(button)
 box(ink,-.5,.45,.685,.5,.42,.02);box(chrome,-.5,.7,.69,.56,.04,.03)
 box(ink,chute[0],1.155,chute[1],.36,.02,.36)
 for(const [x,z,w,d] of [[chute[0]+.19,chute[1],.02,.4],[chute[0],chute[1]-.19,.4,.02]])box(new T.MeshPhongMaterial({color:0xbfeaff,transparent:true,opacity:.35}),x,1.27,z,w,.24,d)
 const glass=new T.Mesh(new T.BoxGeometry(1.62,1.54,1.3),new T.MeshPhongMaterial({color:0xaee6ff,transparent:true,opacity:.07,shininess:200,depthWrite:false}));glass.position.y=1.9;group.add(glass)
 // The carriage: a rail that moves in depth, a cable, and three fingers.
 const rail=box(chrome,0,2.62,0,1.6,.05,.05),claw=new T.Group();group.add(claw)
 const cable=new T.Mesh(new T.CylinderGeometry(.012,.012,1),chrome);group.add(cable)
 const hub=new T.Mesh(new T.CylinderGeometry(.05,.075,.1,18),chrome);claw.add(hub)
 const fingers=[0,1,2].map(i=>{
   const hinge=new T.Group(),turn=new T.Group();turn.rotation.y=i*Math.PI*2/3+Math.PI/6;turn.add(hinge);claw.add(turn);hinge.position.set(0,-.03,.06)
   const a=new T.Mesh(new T.BoxGeometry(.026,.17,.02),chrome);a.position.set(0,-.07,.035);a.rotation.x=-.5
   const b=new T.Mesh(new T.BoxGeometry(.026,.13,.02),chrome);b.position.set(0,-.19,.045);b.rotation.x=.45
   hinge.add(a,b);return hinge
 })
 const spot=new T.Mesh(new T.RingGeometry(.07,.095,28),new T.MeshBasicMaterial({color:0x5dffe6,transparent:true,opacity:.85,depthTest:false,side:T.DoubleSide}));spot.rotation.x=-Math.PI/2;spot.renderOrder=3;group.add(spot)
 for(const o of [rail,claw,cable,stick,spot])o.userData.moves=true
 fuse(group)
 let toys=[],x=0,z=0,y=top,grip=0,state='idle',since=0,held=null,slipAt=0,drive=[0,0],told=()=>{}
 function fill(){
   const kinds=[...prizes.keys()].sort(()=>Math.random()-.5)
   for(let tries=0;toys.length<11&&tries<900;tries++){
     const px=(Math.random()*2-1)*.64,pz=(Math.random()*2-1)*.46
     if(px<chute[0]+.36&&pz>chute[1]-.36||toys.some(t=>Math.hypot(t.x-px,t.z-pz)<.27))continue
     const kind=kinds[toys.length%8],m=plush(kind,pinGeo);m.position.set(px,floor+.15,pz);m.rotation.set((Math.random()-.5)*.5,(Math.random()-.5)*1.4,(Math.random()-.5)*.6);group.add(m)
     toys.push({kind,m,x:px,z:pz,fall:null})
   }
 }
 fill()
 const go=next=>{state=next;since=0},near=(a,b,by)=>Math.abs(b-a)<=by?b:a+Math.sign(b-a)*by
 function step(dt,demo=null){
   since+=dt
   const open=state==='idle'||state==='aim'||state==='down'||state==='drop'?0:1
   grip+=(open-grip)*Math.min(1,dt*9)
   if(state==='aim'){
     x=Math.max(-reachX,Math.min(reachX,x+drive[0]*dt*.62));z=Math.max(-reachZ,Math.min(reachZ,z+drive[1]*dt*.62))
   }else if(state==='down'){
     y=near(y,floor+.36,dt*.95)
     if(y===floor+.36){
       go('close')
       const best=toys.filter(t=>!t.fall).map(t=>[Math.hypot(t.x-x,t.z-z),t]).sort((a,b)=>a[0]-b[0])[0]
       if(best&&best[0]<.17){held=best[1];slipAt=best[0]>.1&&Math.random()<(best[0]-.1)/.07*.75?floor+.6+Math.random()*.5:0}
     }
   }else if(state==='close'){if(since>.55)go('up')}
   else if(state==='up'){
     y=near(y,top,dt*.75)
     if(held&&slipAt&&y>slipAt){held.fall=0;held.x=x;held.z=z;held=null;told('slip')}
     if(y===top)go('carry')
   }else if(state==='carry'){
     x=near(x,chute[0],dt*.8);z=near(z,chute[1],dt*.8)
     if(x===chute[0]&&z===chute[1])go('drop')
   }else if(state==='drop'){
     if(since>.35&&held){held.fall=0;held.x=x;held.z=z;held.won=true;held=null}
     if(since>1.3){
       const prize=toys.find(t=>t.won)
       if(prize){group.remove(prize.m);toys=toys.filter(t=>t!==prize);told('win',prizes[prize.kind])}
       else told('miss')
       if(toys.length<7)fill()
       go('aim')
     }
   }
   for(const t of toys)if(t.fall!==null&&t.fall!==undefined){
     t.fall+=dt*5;t.m.position.set(t.x,t.m.position.y-t.fall*dt,t.z)
     if(t.won)continue
     if(t.m.position.y<=floor+.15){t.m.position.y=floor+.15;t.fall=null}
   }
   if(held)held.m.position.set(x,y-.23,z)
   // A spectator sees the carriage move without touching the player's prize state.
   const [cx,cy,cz]=demo??[x,y,z]
   claw.position.set(cx,cy,cz);rail.position.z=cz;cable.position.set(cx,(cy+2.62)/2,cz);cable.scale.y=2.62-cy
   for(const f of fingers)f.rotation.x=-.5+.62*(demo?demo[3]:grip)
   spot.visible=state==='aim';spot.position.set(x,floor+.03,z)
   stick.rotation.set(demo?demo[4]:state==='aim'?drive[1]*.35:0,0,state==='aim'?-drive[0]*.35:0)
 }
 step(0)
 return {group,step,
   play(tell){told=tell;x=.1;z=0;y=top;drive=[0,0];if(!held)go('aim')},
   stop(){told=()=>{};if(held){held.m.position.y=floor+.15;held.x=x;held.z=z;held=null}y=top;go('idle')},
   steer(a,b){drive=[a,b]},
   drop(){if(state!=='aim')return false;go('down');return true},
   get ready(){return state==='aim'},
   // For tests: where the claw and the prizes are.
   peek:()=>({x,z,state,toys:toys.map(t=>({kind:prizes[t.kind],x:t.x,z:t.z}))})}
}
