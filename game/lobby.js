import {dressBall} from './glass.js'
// The building around the lanes, shared by the bowling view and the lobby you
// can walk around in, so both are the same alley.
import * as T from 'three'
import {figure} from './figure.js'
import {act,soften} from './moves.js'
import {people,characters} from './looks.js'
import {skins} from './skins.js'
import {clawMachine} from './claw.js'
import {shoeShelf,mirror} from './shop.js'
import {leaders,career} from './progress.js'

// The lobby's own coordinates start `offset` behind the foul line: its back wall
// is at z = deep and the carpet ends at z = rugEdge.
export const wide=13.1,deep=6,offset=7.2,rugEdge=-1.1,laneSpacing=2.86
export const clawAt=[3.7,deep-.85],benches=[-7.4,-3.7,0,3.7,7.4],benchZ=1.21,shopZ=1.2,mirrorZ=4.65,ballsZ=-2.5,signsZ=[0,4],tables=[[-8.4,4.1],[7.6,4.1]],plants=[[-12.3,5.3],[11.2,5.35]]
export function texture(w,h,paint){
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
// The number over a lane, on a 512 x 128 canvas.
export function plate(c,theme,i){
 const [back,halo,digits,chevrons]=theme.sign
 c.fillStyle=back;c.fillRect(0,0,512,128);c.font='italic 900 100px sans-serif';c.textAlign='center'
 c.shadowColor=halo;c.shadowBlur=20;c.fillStyle=digits;c.fillText('0'+(i+1),256,101)
 c.fillStyle=chevrons;c.font='bold 88px sans-serif';c.fillText('»',88,95);c.fillText('«',424,95)
}
// Walls, ceiling, gutters and pin decks, measured from the foul line.
export function shell(box,{plaster,navy,dark,oak,darkOak,cyan,pink}){
 box(navy,0,6,-5.8,34,.3,38.4)
 for(const sign of [-1,1]){
   box(plaster,sign*13.2,2.9,-5.1,.22,6.3,36.8)
   box(oak,sign*13.06,.55,-3.7,.1,1.1,33.8);box(darkOak,sign*13.03,1.13,-3.7,.14,.08,33.8)
   box(cyan,sign*13.06,4.72,-5.1,.05,.05,36.8);box(pink,sign*13.06,4.56,-5.1,.05,.05,36.8)
   // The masking units at the back of the pin decks.
   box(plaster,sign*12.1,3.5,-22.75,2.25,5.4,.08)
   box(cyan,sign*12.1,4.72,-22.68,2.25,.05,.05);box(pink,sign*12.1,4.56,-22.68,2.25,.05,.05)
   for(let n=0;n<6;n++){
     box(dark,sign*13,3,-21+n*4,.34,6,.28)
     box(n%2?pink:cyan,sign*12.82,2.9,-21+n*4,.018,2.9,.06)
   }
 }
 box(dark,0,.43,-22.39,28,1.1,.12)
 box(dark,0,1.13,-21.7,33,.54,1.9)
 box(pink,0,1.42,-20.72,33,.04,.06)
 box(cyan,0,.87,-20.72,33,.024,.06)
 for(let i=-4;i<=4;i++){
   const x=i*laneSpacing,glow=i?pink:cyan
   box(dark,x,.006,0,2.84,.012,.095)
   if(!i)box(cyan,x,.012,.06,2.8,.009,.018)
   for(const sign of [-1,1]){
     // Sideboards flank the end of the lane and continue into the pit.
     box(navy,x+sign*1.29,.422,-20.91,.12,.9,2.83)
     box(glow,x+sign*1.29,.878,-20.91,.115,.018,2.83)
     box(navy,x+sign*1.35,.02,-10.8,.16,.17,21.6)
     box(glow,x+sign*1.33,.113,-10.8,.03,.014,21.6)
     box(navy,x+sign*1.13,-.13,-10.8,.27,.06,21.6)
   }
   for(let n=-1;n<5;n++){
     box(navy,x,5.52,3-n*5,.68,.2,4.7)
     box(n%2?cyan:pink,x,5.4,3-n*5,.19,.05,4.4)
   }
 }
}
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(1,24,16)
const lit=color=>new T.MeshBasicMaterial({color})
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
 const group=new T.Group(),span=new T.Group(),west=new T.Group(),middle=new T.Group(),east=new T.Group(),guests=new T.Group()
 group.add(span,west,middle,east,guests)
 const {plaster,oak,darkOak,cyan:glowA,pink:glowB}=mats,chrome=paint(0xb9bcc8,{shininess:110}),black=paint(0x17121e),cream=lit(0xffefc4),red=paint(0xe04a36),leaf=paint(0x2f9a54),pot=paint(0xc8643a),cloth=paint(0xf2e3c3)
 let into=span
 const mesh=(geo,mat,x,y,z,parent=into)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 const box=(mat,x,y,z,w,h,d,parent)=>{const m=mesh(cube,mat,x,y,z,parent);m.scale.set(w,h,d);return m}
 const flat=(map,x,y,z,w,h,ry=0,see=false)=>{const m=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:see}),x,y,z);m.rotation.y=ry;return m}
 const tube=(text,color,size,w,h)=>texture(w,h,c=>neon(c,text,w/2,h/2,size,color))
 // Carpet and the back wall.
 const rug=texture(512,512,carpet);rug.wrapS=rug.wrapT=T.RepeatWrapping;rug.repeat.set(6.5,1.8)
 const ground=mesh(new T.PlaneGeometry(2*wide,deep-rugEdge),new T.MeshPhongMaterial({map:rug,shininess:4}),0,.004,(deep+rugEdge)/2);ground.rotation.x=-Math.PI/2
 box(chrome,0,.01,rugEdge,2*wide,.03,.07)
 box(plaster,0,2.9,deep+.1,2*wide+.2,6.3,.2);box(oak,0,.55,deep-.02,2*wide,1.1,.08);box(darkOak,0,1.13,deep-.05,2*wide,.08,.12)
 box(glowA,0,4.72,deep-.03,2*wide,.05,.05);box(glowB,0,4.56,deep-.03,2*wide,.05,.05)
 into=middle
 for(const x of [-10,-5,0,5,10])for(const z of [1,4]){box(cream,x,5.68,z,1.7,.05,.34);box(chrome,x,5.71,z,1.84,.05,.48)}
 // Benches face the lanes.
 for(const x of benches){
   box(red,x,.57,benchZ,2.5,.19,.87);box(red,x,1,benchZ+.52,2.5,.75,.16)
   for(const s of [-1,1])box(chrome,x+s*1.05,.24,benchZ+.1,.09,.48,.6)
 }
 // Doors to the street.
 box(darkOak,-1.2,1.5,deep-.04,2.7,3,.12)
 const pane=new T.MeshPhongMaterial({color:0x27466f,emissive:0x142a4a,shininess:140})
 for(const s of [-1,1]){box(pane,-1.2+s*.62,1.5,deep-.12,1.1,2.7,.05);box(chrome,-1.2+s*.12,1.4,deep-.2,.05,.7,.06)}
 flat(texture(256,96,(c,w,h)=>{c.fillStyle='#120a18';c.fillRect(0,0,w,h);neon(c,'EXIT',w/2,h/2,72,'#ff2b3d','sign')}),-1.2,3.35,deep-.08,.95,.36,Math.PI)
 // The friends corkboard, with score slips and name tags pinned to it.
 flat(texture(780,600,corkboard),-4.4,2.7,deep-.06,2.6,2,Math.PI)
 const glow=(...a)=>{flat(...a,Math.PI,true).material.blending=T.AdditiveBlending}
 glow(tube('Friends','#1fe88a',140,600,200),-4.4,4.05,deep-.08,1.9,.63)
 glow(tube('Neon Lanes','#ff4fae',190,1100,300),8.6,3.1,deep-.08,4.4,1.2)
 glow(tube('Let’s bowl','#ffb52e',190,1100,300),-9,3.1,deep-.08,3.9,1.06)
 // The claw machine and a drinks machine beside it.
 const claw=clawMachine(pinGeo,texture(640,176,(c,w,h)=>{c.fillStyle='#2b0a3a';c.fillRect(0,0,w,h);neon(c,'Lucky Claw',w/2,h/2,120,'#25e6ff')}))
 claw.group.position.set(clawAt[0],0,clawAt[1]);claw.group.rotation.y=Math.PI;group.add(claw.group)
 box(paint(0xc3162a),1.75,1.35,deep-.5,1.15,2.7,.8)
 flat(texture(256,560,(c,w,h)=>{
   c.fillStyle='#fff3da';c.fillRect(0,0,w,h);c.fillStyle='#c3162a';c.beginPath();c.arc(w/2,150,96,0,7);c.fill();c.fillStyle='#fff';c.font='76px script';c.textAlign='center';c.fillText('Fizz',w/2,176)
   for(let i=0;i<8;i++){c.fillStyle=['#ff7b2e','#1f8a5a','#7a3fb0','#2456c9'][i%4];c.fillRect(24+i%4*54,300+(i/4|0)*120,42,90);c.fillStyle='#fff8';c.fillRect(30+i%4*54,306+(i/4|0)*120,7,78)}
 }),1.75,1.55,deep-.905,.95,2.05,Math.PI)
 // Tables with stools, and plants.
 const top=new T.CylinderGeometry(.6,.6,.06,32),leg=new T.CylinderGeometry(.06,.3,1,16),stool=new T.CylinderGeometry(.24,.24,.1,24),cup=new T.CylinderGeometry(.14,.1,.3,16),bowl=new T.CylinderGeometry(.3,.22,.5,18),drink=paint(0xff4f6d)
 for(const [x,z] of tables){
   mesh(top,cloth,x,1,z);mesh(leg,chrome,x,.5,z);mesh(cup,drink,x+.15,1.18,z+.1)
   for(const s of [-1,1]){mesh(stool,red,x+s*.95,.66,z);mesh(leg,chrome,x+s*.95,.31,z).scale.set(.7,.62,.7)}
 }
 for(const [x,z] of plants){
   mesh(bowl,pot,x,.25,z)
   for(let i=0;i<9;i++){const l=mesh(round,leaf,x+Math.cos(i*2.4)*.3,.95+i%3*.2,z+Math.sin(i*2.4)*.3);l.scale.set(.08,.5,.2);l.rotation.set(Math.sin(i*2.4)*.6,i,-Math.cos(i*2.4)*.6)}
 }
 // The two signs share a wall.
 into=west
 const signs=signsZ.map(z=>{const map=texture(900,1000,()=>{});flat(map,-wide+.13,2.95,z,3.05,3.39,Math.PI/2,true);return map})
 const repaint=(i,what)=>{const map=signs[i];board(map.image.getContext('2d'),900,1000,what);map.needsUpdate=true}
 // Pro shop: a striped awning over a counter, shoes in cubbyholes, balls on a rack.
 into=east
 const z0=shopZ,stripes=[paint(0xc9202f),paint(0xf8ecd0)]
 box(paint(0x8a2a3a),wide-.12,2.35,z0,.12,2.4,4.3)
 const shelves=shoeShelf();shelves.position.set(wide-.3,0,z0);shelves.rotation.y=-Math.PI/2;east.add(shelves)
 const looking=mirror(1.35,2.5,reflect?512:0);looking.position.set(wide-.12,0,mirrorZ);looking.rotation.y=-Math.PI/2;east.add(looking)
 box(oak,wide-1.75,.5,z0,.6,1,3.9);box(darkOak,wide-1.75,1.03,z0,.74,.07,4.05);box(glowB,wide-2.06,.86,z0,.02,.03,3.9)
 for(let k=0;k<9;k++)box(stripes[k%2],wide-.72,3.55,z0-2+k*.5,1.35,.05,.5).rotation.z=.34
 flat(tube('Pro Shop','#ffb52e',190,900,240),wide-.13,4.12,z0,2.7,.72,-Math.PI/2,true).material.blending=T.AdditiveBlending
 // The till and a bell.
 box(black,wide-1.75,1.22,z0+1.4,.36,.3,.42);box(glowA,wide-1.94,1.27,z0+1.4,.01,.1,.26);mesh(round,paint(0xffc53d,{shininess:140}),wide-1.8,1.1,z0-.7).scale.set(.08,.06,.08)
 const ballRack=new T.Group();ballRack.position.set(wide-.55,0,ballsZ);east.add(ballRack)
 for(const [y,x] of [[.38,-.12],[.8,-.04],[1.22,.04],[1.64,.12]]){box(chrome,x-.16,y,0,.05,.05,1.75,ballRack);box(chrome,x+.14,y,0,.05,.05,1.75,ballRack)}
 for(const z of [-.88,.88])box(darkOak,0,.85,z,.62,1.7,.07,ballRack)
 skins.forEach((s,i)=>{
   const m=mesh(round,skin(i),-.12+.08*Math.floor(i/5),.57+Math.floor(i/5)*.42,-.72+i%5*.36,ballRack)
   dressBall(m,i,m.material)
   m.scale.setScalar(.16);m.rotation.set(.3,i,0)
 })
 for(const g of [span,west,middle,east])pack(g)
 const regulars=[[people[3],[wide-.95,z0+.65],-Math.PI/2,east],[characters[1],[tables[0][0]-.95,tables[0][1]-.75],.9,guests],[people[4],[benches[1]-.4,benchZ-.53],Math.PI,guests,true]].map(([who,[x,z],turn,parent,seated])=>{
   const f=figure(who.look,{detail:.5});f.group.position.set(x,seated?.42*f.hip:0,z);f.group.rotation.y=turn;parent.add(f.group);return {f,seated}
 })
 return {group,claw,
   // The side walls move out when the lanes widen.
   widen(shift){west.position.x=-shift;east.position.x=shift;span.scale.x=1+shift/wide},
   animate(t,dt){regulars.forEach(({f,seated},i)=>{act(f,seated?'Sit':'idle',t+i*2,{seed:i+3});soften(f,dt)})},
   async hang(name){
     repaint(1,{title:'My Stats',color:'#1fc4ff',head:name,rows:career(name)})
     repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:[['Loading']]})
     const rows=await leaders()
     repaint(0,{title:'High Scores',color:'#ff2b98',head:'Classic',rows:rows.length?rows:[['No scores yet'],['Be the first']]})
   }}
}
