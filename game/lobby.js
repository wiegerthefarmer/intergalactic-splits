import {cleanLook as podiumLook} from './looks.js'
// The hall behind the lanes, shared by the bowling view and the lobby you can
// walk around in, so both are the same alley: seats along the lanes, a wide
// street behind them, and the arcade, the front doors, the pro shop and the
// snack bar side by side at the back.
import {dressBall} from './glass.js'
import * as T from 'three'
import {figure} from './figure.js'
import {act,soften} from './moves.js'
import {locals,cast,keepers} from './looks.js'
import {skins} from './skins.js'
import {clawMachine} from './claw.js'
import {shoeShelf,mirror} from './shop.js'
import {leaders,career,champions} from './progress.js'
import {calendar,winner,photo} from './fame.js'
import {prizeOf,months} from './costumes.js'
import {seasonAt} from './season.js'
import {texture} from './paint.js'
import {wings,cafe} from './wings.js'
import {hallWide as W,deep,rugEdge} from './plan.js'
import {fuse,kit} from './kit.js'
import {bulbs,tubeSign} from './marquee.js'
import {neonWord} from './letters.js'
import {settees,settleZ,street,island,boards,planters,arcadeEdge,snackEdge,roomOf,stone,carpet,checks,shadow,pool,bay,fluorescent,shell,roof,floorLight,settee,banquette,grow,planter,entrance,fame,doorWide,doorHigh} from './lounge.js'
import {calm} from './motion.js'

export const clawAt=[-13.05,deep-.85],shopAt=[10.95,deep-1.75],ballsAt=[7.95,deep-.55],mirrorAt=[13.45,deep-.12],prizeAt=[6.42,deep-.85]
// Where the bulbs of a letter board sit in its picture, once around the edge.
const rim=[],across=21,down=18
for(const [n,x,y,dx,dy] of [[across,42,202,816,0],[down,858,202,0,756],[across,858,958,-816,0],[down,42,958,0,-756]])for(let i=0;i<n;i++)rim.push([x+dx*i/n,y+dy*i/n])
// A letter board like the full-size one, with a few lines on it. Its bulbs are real.
function board(c,w,h,{title,color,head,rows}){
 c.clearRect(0,0,w,h);neonWord(c,title,w/2,72,94,color,w-70)
 const y0=180,x0=20
 c.fillStyle='#e9e2d6';c.fillRect(x0-6,y0-6,w-2*x0+12,h-y0-8);c.fillStyle='#7c1420';c.fillRect(x0,y0,w-2*x0,h-y0-20)
 c.fillStyle='#3c0910';for(const [x,y] of rim){c.beginPath();c.arc(x,y,14,0,7);c.fill()}
 const g=c.createRadialGradient(w/2,h*.6,50,w/2,h*.6,w*.6);g.addColorStop(0,'#fffdf0');g.addColorStop(1,'#efd79c')
 const px=x0+46,py=y0+46,pw=w-2*px,ph=h-y0-112
 c.fillStyle=g;c.fillRect(px,py,pw,ph)
 const lines=[[head],...rows],step=ph/Math.max(7,lines.length)
 c.textBaseline='middle'
 lines.forEach((line,i)=>{
   const y=py+step*(i+.54);c.fillStyle='#b3935580';c.fillRect(px,py+step*(i+1)-3,pw,3)
   c.font='600 '+Math.min(62,step*.8)+'px sign'
   if(line.length===1){c.textAlign='center';c.fillStyle=i?'#1b1718':'#c0121f';c.fillText(line[0].toUpperCase(),w/2,y,pw-40);return}
   c.textAlign='left';c.fillStyle='#1b1718';c.fillText(String(line[0]).toUpperCase(),px+22,y,pw*.7)
   c.textAlign='right';c.fillStyle='#c0121f';c.fillText(String(line[1]),px+pw-22,y)
 })
}
function corkboard(c,w,h){
 c.fillStyle='#6b3d1f';c.fillRect(0,0,w,h);c.fillStyle='#c08d53';c.fillRect(26,26,w-52,h-52)
 for(let i=0;i<1500;i++){c.fillStyle=i%3?'#7c4d2355':'#f1c98a66';c.fillRect(28+i*7919%(w-60),28+i*104729%(h-60),3,3)}
 const pinned=(x,y,pw,ph,turn,paper,ink)=>{
   c.save();c.translate(x,y);c.rotate(turn);c.shadowColor='#0008';c.shadowBlur=10;c.shadowOffsetY=6;c.fillStyle=paper;c.fillRect(-pw/2,0,pw,ph);c.shadowColor='transparent';ink(pw,ph)
   c.fillStyle='#d01d2b';c.beginPath();c.arc(0,4,10,0,7);c.fill();c.restore()
 }
 for(const [x,y,turn] of [[185,70,-.04],[205,318,.03]])pinned(x,y,250,205,turn,'#fffdf2',(pw,ph)=>{
   c.fillStyle='#1d6d77';c.fillRect(-pw/2+16,26,130,14);for(let i=1;i<4;i++){c.fillStyle='#1d6d7760';c.fillRect(-pw/2+16,28+i*42,pw-32,3);c.fillStyle='#c0121f';c.fillRect(pw/2-52,6+i*42,34,14)}
 })
 for(const [x,y,turn] of [[450,80,.05],[630,64,-.04],[460,325,-.05],[635,318,.04]])pinned(x,y,140,185,turn,'#fffdf2',(pw,ph)=>{
   c.fillStyle='#1d6d77';c.fillRect(-pw/2,0,pw,40);c.fillStyle='#8fd3d0';c.beginPath();c.arc(0,95,40,0,7);c.fill();c.fillStyle='#2b1a1c';c.fillRect(-42,150,84,14)
 })
}
// Twelve frames in a row, one for each month's best bowler. `shots` are their pictures.
const cellWide=200,cellHigh=372
function gallery(c,w,h,best,shots=[]){
 c.clearRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle'
 months.forEach((month,i)=>{
   const x=i*cellWide+10,win=best[i],g=c.createLinearGradient(x,0,x+180,250)
   for(const [at,color] of [[0,'#ffe9a8'],[.3,'#b57a1c'],[.52,'#f6cf72'],[.78,'#8b5a12'],[1,'#ffe39a']])g.addColorStop(at,color)
   c.fillStyle=g;c.fillRect(x,6,180,256);c.fillStyle='#fff6df';c.fillRect(x+13,19,154,230)
   const mat=c.createRadialGradient(x+90,110,10,x+90,120,150);mat.addColorStop(0,win?'#8a63d8':'#3a2733');mat.addColorStop(1,win?'#2c1b57':'#1f1219')
   c.fillStyle=mat;c.fillRect(x+19,25,142,218);if(shots[i])c.drawImage(shots[i],x+19,25,142,218)
   c.fillStyle='#e2b04c';c.fillRect(x+12,274,156,36);c.fillStyle='#2a1605';c.font='600 26px sign';c.fillText(month.toUpperCase(),x+90,293,146)
   if(win){c.fillStyle='#fff3dc';c.font='600 32px sign';c.fillText(win.top[0].name,x+90,338,176)}
 })
}
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,24,16)
export const paint=(color,extra)=>new T.MeshPhongMaterial({color,shininess:30,...extra})
// Draw everything that shares a shape and a material in one call.
function pack(group){
 group.updateMatrixWorld(true)
 const kinds=new Map(),inverse=group.matrixWorld.clone().invert()
 group.traverse(o=>{
   if(!o.isMesh||o.isInstancedMesh||o.type==='Reflector')return
   const key=o.geometry.uuid+o.material.uuid;if(!kinds.has(key))kinds.set(key,[]);kinds.get(key).push(o)
 })
 for(const same of kinds.values())if(same.length>2){
   const {geometry,material}=same[0],batch=new T.InstancedMesh(geometry,material,same.length)
   same.forEach((o,i)=>{batch.setMatrixAt(i,inverse.clone().multiply(o.matrixWorld));o.removeFromParent()})
   group.add(batch)
 }
}
// Everything behind the bowlers. `mats` are the shell's materials, `skin` gives
// the material of a ball, and `reflect` turns the dressing mirror into a real one.
export function lobby({pinGeo,mats,skin,reflect}){
 const pi=Math.PI,group=new T.Group(),span=new T.Group(),west=new T.Group(),middle=new T.Group(),east=new T.Group(),guests=new T.Group()
 group.add(span,west,middle,east,guests)
 const {oak,darkOak,cyan:glowA,pink:glowB}=mats,chrome=paint(0xb9bcc8,{shininess:110}),black=paint(0x17121e)
 let into=middle
 const mesh=(geo,mat,x,y,z,parent=into)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 const box=(mat,x,y,z,w,h,d,parent)=>{const m=mesh(cube,mat,x,y,z,parent);m.scale.set(w,h,d);return m}
 const flat=(map,x,y,z,w,h,ry=0,see=false)=>{const m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:see}),x,y,z);m.rotation.y=ry;return m}
 const tube=(text,color,size,w,h)=>texture(w,h,c=>neonWord(c,text,w/2,h/2-size*.2,size,color,w-h*.4))
 // The floor: stone everywhere, felt by the seats, the loud carpet in the arcade
 // and checkers in the snack bar.
 const tiled=(paint,size,w,h=w)=>{const t=texture(w,h,paint);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(1/size,1/size);t.anisotropy=8;return t}
 const ground=(mat,outline,y,parent)=>{const g=new T.ShapeGeometry(new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z))));g.rotateX(-pi/2);return mesh(g,mat,0,y,0,parent)}
 const floors=[new T.MeshPhongMaterial({shininess:60,specular:0x3a3a4a}),new T.MeshPhongMaterial({shininess:4}),new T.MeshPhongMaterial({map:tiled(carpet,4,512),shininess:4}),new T.MeshPhongMaterial({map:tiled(checks,1.3,256),shininess:70,specular:0x444444})]
 ground(floors[0],[[-W,rugEdge],[W,rugEdge],[W,deep],[-W,deep]],.003,span);ground(floors[1],[[-W,rugEdge],[W,rugEdge],[W,street[0]],[-W,street[0]]],.008,span)
 ground(floors[2],[...bay(-1,arcadeEdge),[-W,deep]],.008,west);ground(floors[3],[...bay(1,snackEdge),[W,deep]],.008,east)
 // What can be seen through the front doors.
 const outside=new T.MeshBasicMaterial({color:0xd6d6e4});mesh(new T.PlaneGeometry(doorWide,doorHigh),outside,0,doorHigh/2,deep-.05).rotation.y=pi
 flat(texture(256,96,(c,w,h)=>{c.fillStyle='#120a18';c.fillRect(0,0,w,h);c.font='72px sign';c.textAlign='center';c.textBaseline='middle';c.shadowColor='#ff2b3d';c.fillStyle='#fff';for(const blur of [46,24,10]){c.shadowBlur=blur;c.fillText('EXIT',w/2,h/2)}}),0,3.07,deep-.24,.78,.3,pi)
 // The signs share a wall with the friends corkboard.
 const signs=['scores','stats'].map(name=>{const [x,w]=boards[name],map=texture(900,1000,()=>{});flat(map,x,2.44,deep-.17,w,w/.9,pi,true);return map})
 const repaint=(i,what)=>{const map=signs[i];board(map.image.getContext('2d'),900,1000,what);map.needsUpdate=true}
 flat(texture(780,600,corkboard),boards.friends[0],2.2,deep-.17,boards.friends[1],boards.friends[1]/1.3,pi);flat(tube('Me & Friends','#0fe070',104,860,200),boards.friends[0],3.55,deep-.18,2.44,.57,pi,true)
 // Above them hang the bowlers of the month.
 const wall=texture(12*cellWide,cellHigh,(c,w,h)=>gallery(c,w,h,[])),wide=7.68;flat(wall,boards.stats[0]-.18,5.18,deep-.15,wide,wide*cellHigh/(12*cellWide),pi,true);flat(tube('Bowler of the Month','#ff9d12',104,1400,200),boards.stats[0]-.18,6.03,deep-.14,3.6,.515,pi,true)
 // On the opposite side of the entrance, one podium per mode.
 const weekly=texture(1500,420,()=>{})
 flat(weekly,7.8,5.2,deep-.18,7.4,2.07,pi,true)
 async function spotlight(boards){
   const c=weekly.image.getContext('2d')
   c.fillStyle='#250e27';c.fillRect(0,0,1500,420)
   c.textAlign='center';c.font='600 42px sign';c.fillStyle='#ffda84'
   c.fillText('BOWLERS OF THE WEEK   •   LAST WEEK',750,48)
   for(const [i,b] of boards.entries()){
     c.fillStyle='#fff3dc';c.font='600 32px sign';c.fillText(['Classic','Pin Pile-Up','Mega Rack'][i],250+i*500,94)
     for(const [j,r] of (b.previous??[]).slice(0,3).entries()){
       const x=90+i*500+j*160,url=photo(podiumLook(r.look),132,190)
       if(url){const img=new Image();img.src=url;try{await img.decode();c.drawImage(img,x-66,110,132,190)}catch{}}
       c.fillStyle=['','#ffd46c','#cee2f8','#ffad82'][r.place]
       c.font='600 29px sign';c.fillText(r.name,x,336,150);c.fillText('#'+r.place+' · '+r.best,x,376)
     }
     if(!b.previous?.length)c.fillText('Open for challengers',250+i*500,240)
   }
   weekly.needsUpdate=true
 }
 let framed=''
 async function frame(){
   const best=calendar(await champions()),key=JSON.stringify(best);if(key===framed)return
   framed=key;const shots=[]
   for(const [i,b] of best.entries())if(b){
     await new Promise(done=>setTimeout(done,30))
     const url=photo(winner(b),142,218);if(url){shots[i]=new Image();shots[i].src=url;await shots[i].decode()}
   }
   await document.fonts.ready;gallery(wall.image.getContext('2d'),wall.image.width,wall.image.height,best,shots);wall.needsUpdate=true
 }
 // The claw machine stands at the front of the arcade.
 const claw=clawMachine(texture(640,176,(c,w,h)=>{c.fillStyle='#2b0a3a';c.fillRect(0,0,w,h);neonWord(c,'Lucky Claw',w/2,h/2-8,92,'#12c4ff',w-60)}))
 claw.group.position.set(clawAt[0],0,clawAt[1]);claw.group.rotation.y=pi;west.add(claw.group)
 // Pro shop: a striped awning over a counter, shoes in cubbyholes, balls on a rack.
 into=east
 const [sx,sz]=shopAt,stripes=[paint(0xc9202f),paint(0xf8ecd0)],long=3.5
 box(paint(0x8a2a3a),sx,2.35,deep-.1,long+.3,2.6,.12)
 const shelves=shoeShelf(6);shelves.position.set(sx,0,deep-.3);shelves.rotation.y=pi;east.add(shelves)
 const looking=mirror(1.35,2.5,reflect?512:0);looking.position.set(mirrorAt[0],0,mirrorAt[1]);looking.rotation.y=pi;east.add(looking)
 box(oak,sx,.5,sz,long,1,.6);box(darkOak,sx,1.03,sz,long+.15,.07,.74);box(glowB,sx,.86,sz-.31,long,.03,.02)
 for(let k=0;k<8;k++)box(stripes[k%2],sx-long/2+.22+k*.436,3.55,deep-.72,.436,.05,1.35).rotation.x=-.34
 flat(tube('Pro Shop','#ff9d12',120,900,240),sx,4.35,deep-.13,2.9,.77,pi,true)
 // The till and a bell.
 box(black,sx-1.2,1.22,sz,.42,.3,.36);box(glowA,sx-1.2,1.27,sz-.19,.26,.1,.01);mesh(round,paint(0xffc53d,{shininess:140}),sx+.7,1.1,sz-.05).scale.set(.08,.06,.08)
 const ballRack=new T.Group();ballRack.position.set(ballsAt[0],0,ballsAt[1]);ballRack.rotation.y=-pi/2;east.add(ballRack)
 for(let k=0;k<5;k++)for(const x of [-.16,.14])box(chrome,x-.16+.08*k,.23+.37*k,0,.05,.05,2,ballRack)
 for(const z of [-1,1])box(darkOak,0,.93,z,.7,1.86,.07,ballRack)
 skins.forEach((s,i)=>{
   const row=Math.floor(i/6),m=mesh(round,skin(i),-.16+.08*row,.42+row*.37,-.825+i%6*.33,ballRack)
   dressBall(m,i,m.material)
   // Faces look into the room.
   m.scale.setScalar(.16);m.rotation.set(.3,i,0);if(s.plain)m.rotation.set(0,-pi/2+.25*Math.sin(i*5),0)
 })
 // What this month's season is played for, on a plinth beside the counter.
 const prize=prizeOf(Math.max(1,seasonAt(Date.now()))),[px,pz]=prizeAt
 mesh(new T.CylinderGeometry(.46,.5,.26,40),darkOak,px,.13,pz);mesh(new T.CylinderGeometry(.475,.475,.03,40),paint(0xffc53d,{shininess:120}),px,.27,pz)
 flat(texture(640,150,(c,w,h)=>{c.fillStyle='#1b0d26';c.fillRect(0,0,w,h);c.strokeStyle='#ffb52e';c.lineWidth=8;c.strokeRect(8,8,w-16,h-16);c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd36b';c.font='600 34px sign';c.fillText('COSTUME OF THE MONTH',w/2,42,w-50);c.fillStyle='#fff';c.font='64px script';c.fillText(prize.name,w/2,98,w-50)}),px,.52,pz-.56,.98,.23,pi)
 for(const x of [-.38,.38])box(chrome,px+x,.26,pz-.54,.03,.5,.03)
 for(const g of [middle,east]){fuse(g,Object.values(mats));pack(g)}
 // The sign on top of the canopy of the front doors, a row of bulbs under it, and the
 // bulbs around the two letter boards. Everything in here has its back to the wall.
 const front=new T.Group(),name=tubeSign(6.2,.6);front.position.z=deep;front.rotation.y=pi;middle.add(front)
 const chasing=bulbs([Array.from({length:25},(_,i)=>[-3.36+i*.28,doorHigh+.35,1.085,.042]),...[boards.scores,boards.stats].map(([x,w])=>rim.map(([a,b])=>[(a/900-.5)*w-x,2.44+(.5-b/1000)*w/.9,.18,.032]))])
 name.group.position.set(0,doorHigh+1.1,.98);front.add(name.group,chasing.group)
 const rooms=wings(west,east,middle)
 const model=figure({...cast[1].look,costume:prize.name},{detail:.6});model.group.position.set(px,.285,pz);model.group.rotation.y=pi;east.add(model.group)
 const regulars=[[locals[0],[cafe[0][0]-.95,cafe[0][1]-.55],.9,guests],[locals[1],[settees[1]-.7,settleZ-.53],pi,guests,true]].map(([who,[x,z],turn,parent,seated])=>{
   const f=figure(who.look,{detail:.5});f.group.position.set(x,seated?.42*f.hip:0,z);f.group.rotation.y=turn;parent.add(f.group);return {f,seated}
 })
 // Gloop minds the shop from on top of the counter.
 const keeper=figure(keepers.shop.look,{detail:.69});keeper.group.scale.setScalar(.84);keeper.group.position.set(sx-.42,1.068-.84*keeper.base,sz+.04);keeper.group.rotation.y=pi;east.add(keeper.group)
 const staff=[keeper,rooms.cook]
 let built=[]
 const people=[...rooms.people,keeper,...regulars.map(r=>r.f)],spot=new T.Vector3()
 return {group,claw,serve:rooms.serve,mats:rooms.mats,looking,
   // Each alley paints and plants this room in its own way.
   dress(theme,tone){
     for(const m of built){m.geometry.dispose();m.removeFromParent()}
     built=[]
     const room=roomOf(theme),black=!!theme.cosmic,put=(parent,make,shade=tone)=>{const k=kit(shade);make(k);const list=k.meshes(rooms.mats);for(const m of list){m.frustumCulled=true;m.geometry.computeBoundingSphere()}parent.add(...list);built.push(...list)}
     put(span,k=>{shell(k,theme,room);roof(k,theme,room);floorLight(k,room)})
     put(middle,k=>{
       for(const x of settees)k.at([x,0,settleZ],pi,1,q=>settee(q,room,theme.glowB))
       k.at([island[0],0,island[1]],0,1,q=>{banquette(q,room,theme.glowA);q.at([0,1.1,0],0,1,p=>grow(p,theme,true))})
       for(const at of planters)planter(k,theme,room,at)
     },fluorescent(tone))
     put(middle,k=>k.at([0,0,deep],pi,1,q=>{entrance(q,theme,room);fame(q,theme,room)}))
     put(east,k=>{shadow(k,sx,sz-.1,4.4,1.6);shadow(k,ballsAt[0],ballsAt[1]-.1,2.3,1.5);pool(k,0xffd9a0,sx-.6,deep-3,7.5,4,.35)})
     put(west,k=>shadow(k,clawAt[0],clawAt[1],2.4,2.4))
     floors[0].map?.dispose();floors[0].map=tiled((c,w,h)=>stone(c,w,h,room,black),4,1024);floors[0].needsUpdate=true
     floors[1].color.set(room.felt);if(tone)floors[1].color.copy(tone(floors[1].color.clone(),'matte'))
     for(const [i,f] of floors.entries()){f.emissiveMap=i===1?null:f.map;f.emissive.set(black&&i!==1?i===3?0x4a40a0:0x6058a0:0);if(i===3)f.color.set(black?0x6a5ad0:0xffffff);f.needsUpdate=true}
     outside.map?.dispose();outside.map=texture(768,434,c=>{c.scale(.5,.5);c.translate(-1280,-40);theme.wall(c,4096,1024)});outside.needsUpdate=true
     rooms.dress(theme,tone)
   },
   // Nobody stands right in front of the lens.
   clear(eye,gap=1.55){for(const f of people){f.group.getWorldPosition(spot);f.group.visible=Math.hypot(spot.x-eye.x,spot.z-eye.z)>gap}},
   // The sides move out when the lanes widen.
   widen(shift){west.position.x=-shift;east.position.x=shift;span.scale.x=1+shift/W},
   // `visitor` is where the eyes of whoever walks around are. The staff look at them.
   animate(t,dt,visitor=null){for(const f of staff){f.notice=visitor;f.still=calm.matches}act(keeper,'idle',t,{seed:4});soften(keeper,dt);act(model,'idle',t+9,{seed:8});soften(model,dt);regulars.forEach(({f,seated},i)=>{act(f,seated?'Sit':'idle',t+i*2,{seed:i+3});soften(f,dt)});rooms.step(t,dt);chasing.step(t,calm.matches);name.step(t,calm.matches)},
   async hang(name){
     frame()
     repaint(1,{title:'My Stats',color:'#1fc4ff',head:name,rows:career(name)})
     repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:[['Loading']]})
     const rows=await leaders(spotlight)
     repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:rows.length?rows:[['No scores yet'],['Be the first']]})
   }}
}
