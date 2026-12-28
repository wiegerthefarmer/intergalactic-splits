// The lobby: walk around the alley, read the signs on the wall, change clothes
// and balls in the pro shop, and play the claw machine.
import * as T from 'three'
import {figure} from './figure.js'
import {act,walk,soften} from './moves.js'
import {cast,people,characters} from './looks.js'
import {skins,paintSkin,picture} from './skins.js'
import {clawMachine,prizes} from './claw.js'
import {pinShape} from './alley.js'
import {shoeShelf,mirror} from './shop.js'
import {leaders,career,prizesOf,addPrize,progressOf} from './progress.js'
import {unlocked,starsNeeded,moreStars,badge,list3} from './unlocks.js'

const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
const wide=8,deep=6,eye=1.7
function texture(w,h,paint){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 paint(canvas.getContext('2d'),w,h)
 const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 return t
}
// The loud carpet every alley seems to have.
function carpet(c,w,h){
 c.fillStyle='#1b1040';c.fillRect(0,0,w,h);c.lineCap='round'
 const hues=['#ff3fa5','#25d9e8','#ffd23b','#8d5bff','#ff7b2e'],spot=(i,n)=>((i*n)%97)/97*w
 for(let i=0;i<46;i++){
   const x=spot(i+1,37),y=spot(i+1,61),r=10+i%4*5
   for(const [dx,dy] of [[0,0],[w,0],[-w,0],[0,h],[0,-h]]){
     c.save();c.translate(x+dx,y+dy);c.rotate(i*1.9);c.strokeStyle=c.fillStyle=hues[i%5];c.lineWidth=6;c.beginPath()
     if(i%4===0){c.moveTo(-r*1.6,0);c.bezierCurveTo(-r,-r*2,r,r*2,r*1.6,0);c.stroke()}
     else if(i%4===1){for(let k=0;k<10;k++){const a=k*Math.PI/5,q=k%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()}
     else if(i%4===2){c.arc(0,0,r*.8,0,7);c.stroke()}
     else{c.moveTo(-r,r*.8);c.lineTo(r,r*.8);c.lineTo(0,-r);c.closePath();c.stroke()}
     c.restore()
   }
 }
}
function neon(c,text,x,y,size,color,font='script'){
 c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
 c.shadowColor=color;c.fillStyle='#fff';for(const blur of [46,24,10]){c.shadowBlur=blur;c.fillText(text,x,y)}
 c.shadowBlur=0
}
// A letter board like the full-size one, with a few lines on it.
function board(c,w,h,{title,color,head,rows}){
 c.clearRect(0,0,w,h);neon(c,title,w/2,92,130,color)
 const y0=180,x0=20
 c.fillStyle='#e9e2d6';c.fillRect(x0-6,y0-6,w-2*x0+12,h-y0-8);c.fillStyle='#7c1420';c.fillRect(x0,y0,w-2*x0,h-y0-20)
 const bulb=(x,y,i)=>{c.fillStyle=i%3?'#fff0b3':'#8a4b1c';c.shadowColor='#ffb02e';c.shadowBlur=i%3?16:0;c.beginPath();c.arc(x,y,11,0,7);c.fill();c.shadowBlur=0}
 const nx=22,ny=15,x1=x0+22,x2=w-x0-22,y1=y0+22,y2=h-42
 for(let i=0;i<=nx;i++){bulb(x1+(x2-x1)*i/nx,y1,i);bulb(x1+(x2-x1)*i/nx,y2,i+1)}
 for(let i=1;i<ny;i++){bulb(x1,y1+(y2-y1)*i/ny,i);bulb(x2,y1+(y2-y1)*i/ny,i+1)}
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
let shared
export async function hall(options){
 // The painted signs need the lettering before they are drawn.
 await Promise.all(['600 40px sign','40px script'].map(f=>document.fonts.load(f)))
 shared??=makeHall();shared(options)
}
function makeHall(){
 const canvas=$('#hallView'),modal=$('#hall'),renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,60)
 const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,24,16)
 const paint=(color,extra)=>new T.MeshPhongMaterial({color,shininess:30,...extra}),light=color=>new T.MeshBasicMaterial({color})
 const mesh=(geo,mat,x,y,z,parent=scene)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 const box=(mat,x,y,z,w,h,d,parent)=>{const m=mesh(cube,mat,x,y,z,parent);m.scale.set(w,h,d);return m}
 const flat=(map,x,y,z,w,h,ry=0,see=false)=>{const m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:see}),x,y,z);m.rotation.y=ry;return m}
 scene.add(new T.HemisphereLight(0xffeeff,0x7a5a9c,1.7))
 for(const [at,color,power] of [[[3,7,4],0xfff0d6,1.7],[[-5,5,-2],0x8fdcff,.8],[[2,4,-6],0xff8ad8,.9]]){const l=new T.DirectionalLight(color,power);l.position.set(...at);scene.add(l)}
 const plum=paint(0x4a2350),trim=paint(0x2a1233),oak=paint(0xa8693a),darkOak=paint(0x5d3420),chrome=paint(0xb9bcc8,{shininess:110}),black=paint(0x17121e)
 const glowA=light(0x56ffff),glowB=light(0xff50ae),cream=light(0xffefc4)
 // Room. The lanes are open to the north, at -z.
 const rug=texture(512,512,carpet);rug.wrapS=rug.wrapT=T.RepeatWrapping;rug.repeat.set(4,2.3)
 const ground=mesh(new T.PlaneGeometry(2*wide,9.2),new T.MeshPhongMaterial({map:rug,shininess:4}),0,0,1.4);ground.rotation.x=-Math.PI/2
 const wood=new T.MeshPhongMaterial({color:0xffffff,shininess:70}),laneWood=new T.MeshPhongMaterial({color:0xffffff,shininess:90})
 const approach=mesh(new T.PlaneGeometry(2*wide,4),wood,0,.001,-5.2);approach.rotation.x=-Math.PI/2
 box(chrome,0,.01,-3.2,2*wide,.03,.07)
 box(paint(0x37204a),0,5.15,-9.5,2*wide,.3,31)
 for(const x of [-6.4,-2.6,2.6,6.4])for(let i=0;i<8;i++)box(i%2?glowA:glowB,x,4.97,4-i*3.6,.1,.04,2.7)
 for(const s of [-1,1]){
   box(plum,s*(wide+.1),2.5,-9.5,.2,5.2,31);box(oak,s*(wide-.02),.55,-.6,.08,1.1,13.2);box(darkOak,s*(wide-.05),1.13,-.6,.12,.08,13.2)
   box(glowA,s*(wide-.03),4.72,-9.5,.05,.05,31);box(glowB,s*(wide-.03),4.56,-9.5,.05,.05,31)
 }
 box(plum,0,2.5,deep+.1,2*wide,5.2,.2);box(oak,0,.55,deep-.02,2*wide,1.1,.08);box(darkOak,0,1.13,deep-.05,2*wide,.08,.12)
 box(glowA,0,4.72,deep-.03,2*wide,.05,.05);box(glowB,0,4.56,deep-.03,2*wide,.05,.05)
 for(const x of [-5,0,5])for(const z of [-1.5,2.6]){box(cream,x,4.98,z,1.7,.05,.34);box(chrome,x,4.99,z,1.84,.04,.48)}
 // Lanes and the painted back wall.
 const mural=new T.MeshBasicMaterial();box(mural,0,3.35,-25.4,2*wide,3.9,.1)
 box(trim,0,.9,-24.6,2*wide,1,1.4);box(glowB,0,1.42,-23.87,2*wide,.05,.05);box(glowA,0,.46,-23.87,2*wide,.03,.05);box(black,0,-.12,-15.6,2*wide,.1,17)
 const pinGeo=pinShape(16),rack=new T.InstancedMesh(pinGeo,paint(0xffffff,{shininess:60}),50),place=new T.Object3D();let n=0
 for(let i=-2;i<=2;i++){
   const x=i*2.86,l=mesh(new T.PlaneGeometry(2,16.8),laneWood,x,.002,-15.6);l.rotation.x=-Math.PI/2
   for(const s of [-1,1]){box(trim,x+s*1.36,.04,-15.6,.17,.17,16.8);box(i%2?glowB:glowA,x+s*1.34,.13,-15.6,.03,.014,16.8)}
   box(black,x,.012,-7.2,2.84,.012,.1)
   for(let r=0;r<4;r++)for(let k=0;k<=r;k++){place.position.set(x+(k-r/2)*.4,.33,-21.7-r*.35);place.updateMatrix();rack.setMatrixAt(n++,place.matrix)}
 }
 scene.add(rack)
 // Benches face the lanes. A ball return stands between them.
 for(const x of [-3.2,3.2]){box(paint(0xe04a36),x,.5,-1.95,2.5,.14,.62);box(paint(0xe04a36),x,.92,-1.64,2.5,.62,.12);for(const s of [-1,1])box(chrome,x+s*1,.22,-1.95,.08,.44,.5)}
 // Doors to the street.
 box(darkOak,-1.2,1.5,deep-.04,2.7,3,.12)
 for(const s of [-1,1]){box(new T.MeshPhongMaterial({color:0x27466f,emissive:0x142a4a,shininess:140}),-1.2+s*.62,1.5,deep-.12,1.1,2.7,.05);box(chrome,-1.2+s*.12,1.4,deep-.2,.05,.7,.06)}
 const exit=flat(texture(256,96,(c,w,h)=>{c.fillStyle='#120a18';c.fillRect(0,0,w,h);neon(c,'EXIT',w/2,h/2,72,'#ff2b3d','sign')}),-1.2,3.35,deep-.08,.95,.36,Math.PI)
 // The two signs share a wall.
 const signs=[0,1].map(i=>{
   const z=[-.6,3.5][i],map=texture(900,1000,()=>{})
   const m=flat(map,-wide+.09,2.95,z,3.05,3.39,Math.PI/2,true);return {map,m,z}
 })
 const repaint=(i,what)=>{const {map}=signs[i],c=map.image.getContext('2d');board(c,900,1000,what);map.needsUpdate=true}
 // The friends corkboard, with score slips and name tags pinned to it.
 flat(texture(780,600,corkboard),-4.4,2.7,deep-.06,2.6,2,Math.PI)
 flat(texture(600,200,(c,w,h)=>neon(c,'Friends',w/2,h/2,140,'#1fe88a')),-4.4,4.05,deep-.08,1.9,.63,Math.PI,true).material.blending=T.AdditiveBlending
 // Pro shop: a striped awning over a counter, shoes in cubbyholes, balls on a rack.
 const shop=[wide-.05,0,.1]
 box(paint(0x8a2a3a),wide-.12,2.35,.1,.12,2.4,4.3)
 const shelves=shoeShelf();shelves.position.set(wide-.3,0,.1);shelves.rotation.y=-Math.PI/2;scene.add(shelves)
 const looking=mirror(1.35,2.5);looking.position.set(wide-.12,0,3.55);looking.rotation.y=-Math.PI/2;scene.add(looking)
 box(oak,wide-1.75,.5,.1,.6,1,3.9);box(darkOak,wide-1.75,1.03,.1,.74,.07,4.05);box(glowB,wide-2.06,.86,.1,.02,.03,3.9)
 for(let k=0;k<9;k++){const a=box(paint(k%2?0xf8ecd0:0xc9202f),wide-.72,3.55,-1.9+k*.5,1.35,.05,.5);a.rotation.z=.34}
 flat(texture(900,240,(c,w,h)=>neon(c,'Pro Shop',w/2,h/2,190,'#ffb52e')),wide-.1,4.12,.1,2.7,.72,-Math.PI/2,true).material.blending=T.AdditiveBlending
 // The till and a bell.
 box(black,wide-1.75,1.22,1.5,.36,.3,.42);box(glowA,wide-1.94,1.27,1.5,.01,.1,.26);mesh(round,paint(0xffc53d,{shininess:140}),wide-1.8,1.1,-.6).scale.set(.08,.06,.08)
 const ballRack=new T.Group();ballRack.position.set(wide-.55,0,-3.6);scene.add(ballRack)
 for(const [y,x] of [[.45,-.12],[.95,.02],[1.45,.16]]){box(chrome,x-.16,y,0,.05,.05,1.75,ballRack);box(chrome,x+.14,y,0,.05,.05,1.75,ballRack)}
 for(const z of [-.88,.88])box(darkOak,0,.85,z,.62,1.7,.07,ballRack)
 skins.forEach((s,i)=>{
   const m=mesh(round,new T.MeshPhongMaterial({map:texture(256,128,(c,w,h)=>paintSkin(c,w,h,s)),shininess:s.shine,specular:s.gloss??0xb2a4ce}),[-.12,.02,.16][i/4|0],.64+(i/4|0)*.5,-.6+i%4*.4,ballRack)
   m.scale.setScalar(.175);m.rotation.set(.3,i,0)
 })
 // The claw machine and a drinks machine beside it.
 const claw=clawMachine(pinGeo,texture(640,176,(c,w,h)=>{c.fillStyle='#2b0a3a';c.fillRect(0,0,w,h);neon(c,'Lucky Claw',w/2,h/2,120,'#25e6ff')}))
 const clawAt=[3.7,deep-.85];claw.group.position.set(clawAt[0],0,clawAt[1]);claw.group.rotation.y=Math.PI;scene.add(claw.group)
 box(paint(0xc3162a),1.75,1.35,deep-.5,1.15,2.7,.8)
 flat(texture(256,560,(c,w,h)=>{
   c.fillStyle='#fff3da';c.fillRect(0,0,w,h);c.fillStyle='#c3162a';c.beginPath();c.arc(w/2,150,96,0,7);c.fill();c.fillStyle='#fff';c.font='76px script';c.textAlign='center';c.fillText('Fizz',w/2,176)
   for(let i=0;i<8;i++){c.fillStyle=['#ff7b2e','#1f8a5a','#7a3fb0','#2456c9'][i%4];c.fillRect(24+i%4*54,300+(i/4|0)*120,42,90);c.fillStyle='#fff8';c.fillRect(30+i%4*54,306+(i/4|0)*120,7,78)}
 }),1.75,1.55,deep-.905,.95,2.05,Math.PI)
 // A table and a plant fill the corners.
 mesh(new T.CylinderGeometry(.6,.6,.06,32),paint(0xf2e3c3),-5.9,1,5).castShadow=false;mesh(new T.CylinderGeometry(.06,.3,1,16),chrome,-5.9,.5,5)
 mesh(new T.CylinderGeometry(.14,.1,.3,16),paint(0xff4f6d),-5.75,1.18,5.1);mesh(new T.CylinderGeometry(.3,.22,.5,18),paint(0xc8643a),6.9,.25,5.2)
 for(let i=0;i<9;i++){const l=mesh(round,paint(0x2f9a54),6.9+Math.cos(i*2.4)*.3,.95+i%3*.2,5.2+Math.sin(i*2.4)*.3);l.scale.set(.08,.5,.2);l.rotation.set(Math.sin(i*2.4)*.6,i,-Math.cos(i*2.4)*.6)}
 // Things that stop a walker: x, z, half width, half depth.
 const solids=[[-3.2,-1.85,1.3,.45],[3.2,-1.85,1.3,.45],[wide-1,.1,1.2,2.2],[wide-.5,-3.6,.5,1],[clawAt[0],clawAt[1],.9,.95],[1.75,deep-.5,.65,.5],[-5.9,5,.65,.65],[6.9,5.2,.45,.45]]
 // Where to stand for each thing, what faces it, and what its button says.
 const spots=[
  {name:'High scores',say:'Read the high scores',at:[-5.3,-.6],face:[-wide,-.6],hit:[-wide,2.9,-.6,.5,3.4,3.2],use:'scores'},
  {name:'My stats',say:'Read my stats',at:[-5.3,3.5],face:[-wide,3.5],hit:[-wide,2.9,3.5,.5,3.4,3.2],use:'stats'},
  {name:'Friends',say:'Open the friends board',at:[-4.4,3.7],face:[-4.4,deep],hit:[-4.4,2.7,deep,2.6,2.6,.5],use:'friends'},
  {name:'Pro shop',say:'Change shoes and outfit',beside:1.05,at:[4.9,.1],face:[wide,.1],hit:[wide-1,2,.1,2,4,4.3],use:'shop'},
  {name:'Mirror',say:'Change shoes and outfit',beside:.75,at:[6.1,3.55],face:[wide,3.55],hit:[wide-.1,1.5,3.55,.5,2.8,1.6],use:'shop',extra:true},
  {name:'Balls',say:'Pick a ball',beside:1,at:[6,-3.6],face:[wide,-3.6],hit:[wide-.5,1,-3.6,1,2,2],use:'balls'},
  {name:'Claw machine',say:'Play the claw machine',beside:1,at:[clawAt[0],3.35],face:clawAt,hit:[clawAt[0],1.6,clawAt[1],1.8,3.2,1.5],use:'claw'},
  {name:'Bowl',say:'Bowl',at:[0,-4.6],face:[0,-20],hit:[0,1,-9,15,2.6,5],use:'bowl'}
 ]
 const targets=spots.map(s=>{const m=new T.Mesh(cube,new T.MeshBasicMaterial());const [x,y,z,w,h,d]=s.hit;m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrixWorld();m.spot=s;return m})
 const regulars=[[people[3],[wide-.95,.75],-Math.PI/2],[characters[1],[-6.6,4.6],.9],[people[4],[-3.6,-1.95],Math.PI,true]].map(([who,[x,z],turn,seated],i)=>{
   const f=figure(who.look,{detail:.5});f.group.position.set(x,seated?.42*f.hip-.05:0,z);f.group.rotation.y=turn;scene.add(f.group);return {f,seated,i}
 })
 const marker=mesh(new T.RingGeometry(.16,.24,32),new T.MeshBasicMaterial({color:0xffe04a,transparent:true,opacity:.9,depthWrite:false}),0,.02,0);marker.rotation.x=-Math.PI/2
 const shade=mesh(new T.CircleGeometry(.42,32),new T.MeshBasicMaterial({color:0x05030f,transparent:true,opacity:.45,depthWrite:false}),0,.012,0);shade.rotation.x=-Math.PI/2
 let me,player,call,lean=0,running=false,last=0,x=0,z=2.6,heading=Math.PI,yaw=Math.PI,pitch=0,goal=null,stride=0,pace=0,playing=false,view=0,seen=null,near=null,drag=null,looked=false,stuck=0
 const keys=new Set(),pad=[0,0,0]
 function dress(){
   if(me){scene.remove(me.group);me.dispose()}
   me=figure(player.look,{name:player.name,hand:player.hand});scene.add(me.group)
 }
 async function hang(){
   const mine=career(known())
   repaint(1,{title:'My Stats',color:'#1fc4ff',head:known(),rows:mine})
   repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:[['Loading']]})
   const rows=await leaders()
   repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:rows.length?rows:[['No scores yet'],['Be the first']]})
 }
 const blocked=(a,b)=>Math.abs(a)>wide-.45||b>deep-.45||b<-6||solids.some(([sx,sz,w,d])=>Math.abs(a-sx)<w+.28&&Math.abs(b-sz)<d+.28)
 // Find a way around the furniture on a coarse grid, then cut the corners.
 const cell=.4,cols=41,lines=31,at=i=>[i%cols*cell-wide,(i/cols|0)*cell-deep]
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
   if(playing){if(claw.drop())call.sfx('click');return}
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
 function tally(won=prizesOf(known())){const n=prizes.filter(p=>won[p]).length;return n?'Collected '+n+' of '+prizes.length+' prizes':'Eight prizes to collect'}
 function play(on){
   playing=on;keys.clear();canvas.focus({preventScroll:true});$('#clawPad').hidden=!on;modal.classList.toggle('busy',on)
   $('#hallClose span').textContent=on?'Step back':'Main menu'
   if(!on){claw.stop();say('');$('#clawCount').textContent='';return}
   $('#clawCount').textContent=tally();say('Line up the ring, then drop')
   claw.play((what,prize)=>{
     if(what==='win'){
       const {prizes:won,fresh}=addPrize(known(),prize)
       say('You won '+(/^[AEIOU]/.test(prize)?'an ':'a ')+prize+'!');$('#clawCount').textContent=tally(won)+(fresh.length?'  ·  Unlocked '+list3(fresh):'');call.sfx('gleam')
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
     const by=dt*3.5,nx=x+vx*by,nz=z+vz*by,ox=x,oz=z
     if(!blocked(nx,z))x=nx
     if(!blocked(x,nz))z=nz
     const went=Math.hypot(x-ox,z-oz);stuck=went<by*size*.3?stuck+dt:0;stride+=went*4.6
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
   from.set(clamp(x-s*far,-wide+.25,wide-.25),2.75+pitch*2,clamp(z-c*far,-9,deep-.25));to.set(x+s*2.2,1.95-pitch*1.6,z+c*2.2)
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
   if(pace>.06)walk(me,Math.sin(stride)*.42*pace,t,{hand:player.hand});else act(me,'idle',t,{hand:player.hand})
   soften(me,dt);me.group.position.set(x,0,z);me.group.rotation.y=heading;me.group.visible=view<.5
   shade.position.set(x,.012,z);shade.visible=me.group.visible
   for(const {f,seated,i} of regulars){act(f,seated?'Sit':'idle',t+i*2,{seed:i+3});soften(f,dt)}
   marker.visible=!!goal;if(goal){marker.position.set(goal.x,.02,goal.z);marker.scale.setScalar(calm.matches?1:1+.15*Math.sin(t*7))}
   claw.step(dt);shoot(dt)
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
   const record=progressOf(known()),open=unlocked(record)
   $('#ballList').replaceChildren(...skins.map((s,i)=>{
     const b=document.createElement('button');b.type='button';const locked=player.skin!==i&&!open('skin:'+s.name),need=starsNeeded(record,'skin:'+s.name)
     b.append(picture(i,96),locked?badge(need):s.name)
     b.className=player.skin===i?'picked':locked?'locked':'';if(locked){b.setAttribute('aria-disabled','true');b.setAttribute('aria-label',s.name+', locked. '+moreStars(need)+' needed')}b.setAttribute('aria-pressed',String(player.skin===i))
     b.onclick=()=>{if(locked)return;player.skin=i;call.keep(player);stock();$('#ballList').children[i].focus()}
     return b
   }))
 }
 function open(options){
   call=options;player=options.player;x=0;z=2.6;heading=yaw=Math.PI;pitch=0;goal=null;near=null;pace=0;view=0
   const {theme}=options
   for(const m of [mural,wood,laneWood])m.map?.dispose()
   mural.map=texture(2048,512,c=>{c.scale(.5,.5);theme.wall(c,4096,1024)})
   const boards=(paintIt,rx,ry)=>{const t=texture(512,1024,c=>{c.scale(.5,.5);paintIt(c,1024,2048)});t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(rx,ry);return t}
   wood.map=boards(theme.approach??theme.floor,8,.7);laneWood.map=boards(theme.floor,1,2.8);for(const m of [mural,wood,laneWood])m.needsUpdate=true
   glowA.color.set(theme.glowA);glowB.color.set(theme.glowB);scene.background=new T.Color(theme.background)
   dress();stock();hang();say('');$('#hallUse').hidden=true;$('#ballRack').hidden=$('#clawPad').hidden=true;modal.classList.remove('busy')
   modal.showModal();canvas.focus({preventScroll:true});resize();shoot(0,true);running=true;last=0;requestAnimationFrame(frame)
 }
 return Object.assign(open,{back,use,close,steer(a,b,c){pad[0]=a;pad[1]=b;pad[2]=c},walking:()=>$('#ballRack').hidden,
   // For tests: jump somewhere and run the clock without waiting for frames.
   peek:()=>({x,z,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,near:near?.name,goal:!!goal,playing,claw:claw.peek()}),run(seconds){for(let i=0;i<seconds*40;i++)tick(.025,performance.now()/1000+i*.025);renderer.render(scene,cam)}})
}
export const inHall=()=>shared
