// What stands in the arcade and the snack bar, on either side of the front
// doors, and the jukebox with its dance floor. Measured like the lobby.
import * as T from 'three'
import {kit,finishes,glowing} from './kit.js'
import {texture} from './paint.js'
import {radiant} from './surfaces.js'
import {figure} from './figure.js'
import {act,soften} from './moves.js'
import {locals} from './looks.js'
import {beats} from './songs.js'
import {hallWide as W,deep} from './plan.js'
import {shadow,pool,bay,arcadeEdge,snackEdge} from './lounge.js'

const pi=Math.PI,range=(a,b,by=1)=>Array.from({length:Math.floor((b-a)/by+1.001)},(_,i)=>a+i*by)
const both=make=>{make(-1);make(1)}
const steel=0xb9bfcc,ink=0x15101f,cream=0xfff1d6,cherry=0xc3162a
export const cabinets=range(0,5).map(i=>-17.95-i*1.36),racers=[4.75,6.55],skee=[8.75,10,11.25],hockey=[-17.3,9.1],dance=[-15.4,deep-.05]
export const counter=[19.2,deep-2.45],stools=range(0,5).map(i=>16.3+i*1.16),booths=[3.7,6.35,9],cafe=[[16.7,8.5],[20.6,8.2]],jukebox=[5.2,deep-.05],danceFloor=[5.2,11.2,3.2]
// Cabinets are turned a little, so their screens face the middle of the hall.
const cabinetZ=deep-.32,cabinetTurn=2.62
// What stands in the way of a walker: x, z, half width, half depth.
// Each machine that can be played: where to stand, what to look at, and the box
// that takes a tap.
// The last three cabinets stand beside the ramps, so the camera comes in closer there.
export const playable=[
 ...['Pin Invaders','Gobble','Pin Breaker','Stack','Knock Out','Strike 3000'].map((name,i)=>({name,at:[cabinets[i]+.78,deep-1.72],face:[cabinets[i],deep-.32],hit:[cabinets[i]+.1,1.1,deep-.6,1.2,2.3,1.1],eye:i<3?[cabinets[i]-.6,deep-4.5]:[cabinets[i]-.35,deep-2.75],look:1.25})),
 ...racers.map(z=>({name:'Turbo 85',at:[-W+3.1,z],face:[-W,z],hit:[-W+1.1,1.2,z,2.2,2.4,1.5],beside:-1.35})),
 ...skee.map(z=>({name:'Ramp Roll',at:[-W+4,z],face:[-W,z],hit:[-W+1.8,1.2,z,3.5,2.4,1.1],beside:1.25})),
 {name:'Dance!',at:[dance[0],deep-2.45],face:[dance[0],deep],hit:[dance[0],1.2,deep-.9,1.9,2.4,1.9],beside:-1},
 {name:'Air Hockey',at:[hockey[0],hockey[1]+1.3],face:hockey,hit:[hockey[0],.8,hockey[1],2.5,1.6,1.4]}]
export const wingSolids=[[-21.35,deep-.75,4.1,.75],[dance[0],deep-1,1.05,.98],[-24.65,5.65,1.2,1.6],[-24.1,10,1.75,1.85],[hockey[0],hockey[1],1.25,.72],
 [counter[0],deep-1.35,4.75,1.6],...booths.map(z=>[24.7,z,1.1,1.16]),...cafe.map(([x,z])=>[x,z,1.15,.6]),[jukebox[0],deep-.45,.8,.45]]
export const snacks=['Strawberry shake','Popcorn','Blue slush','Hot dog','Donut','Slice of pizza']

// ---- Painted things ----
const frames=4,cell=[160,120],games=9
// Four frames of each game, one row for each game.
function screens(c){
 const [w,h]=cell,say=(text,x,y,size,color)=>{c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(text,x,y)}
 const pin=(x,y,s,color='#fff')=>{c.fillStyle=color;c.beginPath();c.ellipse(x,y,s*.5,s*.8,0,0,7);c.ellipse(x,y-s,s*.3,s*.5,0,0,7);c.fill();c.fillStyle='#ff2b57';c.fillRect(x-s*.3,y-s*.85,s*.6,s*.2)}
 const dot=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 const paint=[
   // Pins from outer space.
   f=>{for(let r=0;r<3;r++)for(let i=0;i<6;i++)pin(22+i*21+(f%2)*5,24+r*20,7,['#6dff8b','#5be8ff','#ff8bd2'][r]);dot(40+f*22,108,7,'#ffcf3f');c.fillStyle='#ffcf3f';c.fillRect(48+f*22,92-f*18,3,8)},
   // A maze with a ball that eats.
   f=>{
     c.strokeStyle='#3b6dff';c.lineWidth=3;for(const [x,y,a,b] of [[8,8,144,104],[28,26,44,22],[88,26,44,22],[28,72,44,22],[88,72,44,22]])c.strokeRect(x,y,a,b)
     for(let i=0;i<10;i++)dot(18+i*14,60,2,'#ffe9b0')
     const x=26+f*26,a=f%2?.15:.7;c.fillStyle='#ffd83b';c.beginPath();c.moveTo(x,60);c.arc(x,60,9,a,2*pi-a);c.fill();dot(x-22,58,8,'#ff5f8f')
   },
   // A road race.
   f=>{
     c.fillStyle='#2b3b8f';c.fillRect(0,0,w,54);dot(80,46,20,'#ff9a4b');c.fillStyle='#23893f';c.fillRect(0,54,w,66);c.fillStyle='#4a4a5c';c.beginPath();c.moveTo(70,54);c.lineTo(90,54);c.lineTo(150,120);c.lineTo(10,120);c.fill()
     c.fillStyle='#fff';for(let i=0;i<4;i++){const q=((i+f/4)/4)**2;c.fillRect(79-3*q,54+66*q,2+6*q,3+9*q)}
     c.fillStyle='#ff2f4e';c.fillRect(64+(f%2)*5,92,30,14);c.fillStyle='#111';c.fillRect(62+(f%2)*5,103,8,9);c.fillRect(88+(f%2)*5,103,8,9)
   },
   // A tower of shoe boxes.
   f=>{
     const hue=['#ff5f6d','#ff9a4b','#ffd23b','#4be07a','#4bb8ff','#c46bff']
     for(let i=0;i<8;i++){c.fillStyle=hue[i%6];c.fillRect(i===7?20+f*22:52+[0,3,-2,4,1,-3,2][i],108-i*11,56,10);c.fillStyle='#fff8';c.fillRect(i===7?20+f*22:52+[0,3,-2,4,1,-3,2][i],108-i*11,56,3)}
     say('42',134,34,24,'#fff')
   },
   // Two fighters.
   f=>{
     c.fillStyle='#5a2a7a';c.fillRect(0,0,w,h);c.fillStyle='#e0883c';c.fillRect(0,92,w,28);c.fillStyle='#ffe04a';c.fillRect(8,8,62-f*8,7);c.fillRect(90,8,62-f*4,7)
     both(s=>{const x=80-s*(24-(f%2)*6);dot(x,46,9,'#ffcf9b');c.fillStyle=s<0?'#ff3f4e':'#3fa8ff';c.fillRect(x-9,55,18,24);c.fillRect(x-9,79,7,14);c.fillRect(x+3,79,7,14);if(f%2===(s>0?1:0))c.fillRect(x,58,s*26,7)})
     say('KO',80,17,14,'#fff')
   },
   // A bowling game, naturally.
   f=>{
     c.fillStyle='#1c1050';c.fillRect(0,0,w,h);c.fillStyle='#e0a15a';c.beginPath();c.moveTo(62,34);c.lineTo(98,34);c.lineTo(134,120);c.lineTo(26,120);c.fill()
     if(f<3){for(let i=0;i<4;i++)pin(68+i*8,36,6);dot(80,100-f*26,13-f*3,'#b45cff')}else say('STRIKE!',80,64,30,'#ffe04a')
   },
   // Arrows for the dance machine.
   f=>{
     const hue=['#ff4fa0','#4be8ff','#ffe04a','#6dff8b']
     for(let i=0;i<4;i++)for(let k=0;k<3;k++)if((i*2+k+f)%3){c.save();c.translate(26+i*36,20+k*40-f*4);c.rotate([-pi/2,pi,0,pi/2][i]);c.fillStyle=hue[i];c.beginPath();for(const [x,y] of [[0,-13],[13,3],[5,3],[5,13],[-5,13],[-5,3],[-13,3]])c.lineTo(x,y);c.fill();c.restore()}
   },
   // The score for the ramp and air hockey.
   f=>{say(['300','310','350','450'][f],80,64,48,'#ff5a3c');say('HIGH 990',80,102,18,'#ffcf3f')},
   // Bricks.
   f=>{
     for(let y=0;y<5;y++)for(let x=0;x<8;x++)if((x*3+y*5)%7>f%3-1){c.fillStyle=['#ff5f6d','#ff9a4b','#ffd83b','#5fe07a','#4bc8ff'][y];c.fillRect(6+x*19,12+y*10,17,8)}
     dot(70+f*9,92-f*8,5,'#ffcf3f');c.fillStyle='#ff4fa0';c.fillRect(48+f*10,106,38,6)
   }
 ]
 paint.forEach((draw,row)=>{
   for(let f=0;f<frames;f++){
     c.save();c.beginPath();c.rect(f*w,row*h,w,h);c.clip();c.translate(f*w,row*h);c.fillStyle='#07041a';c.fillRect(0,0,w,h);draw(f)
     c.fillStyle='#0003';for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
     c.restore()
   }
 })
}
const names=[['Pin Invaders','#6dff8b','#1b0a4a'],['Gobble','#ffd83b','#0a1a6a'],['Turbo 85','#ff9a4b','#6a0f2c'],['Stack','#5be8ff','#3a0f6a'],['Knock Out','#ffe04a','#8a1226'],['Strike 3000','#ff7bd0','#0e2a7a'],['Dance!','#ffffff','#c0126a'],['Ramp Roll','#ffe04a','#a01230'],['Pin Breaker','#5be8ff','#5a1080']]
const menu=[
 ['Hot food',[['Pizza slice','4.50'],['Hot dog','4.00'],['Nachos','5.50'],['Loaded fries','5.00']]],
 ['Sweets',[['Popcorn','3.00'],['Donut','2.00'],['Pretzel','3.50'],['Ice cream','3.50']]],
 ['Drinks',[['Shake','4.50'],['Slush','3.00'],['Lemonade','2.50'],['Root beer','2.50']]]
]
// Marquees, menu boards and neon words share one picture. Areas are x, y, w, h.
const area={marquee:i=>i>7?[1536,560,512,128]:[i%4*512,Math.floor(i/4)*128,512,128],menu:[0,256,1536,512],juke:[1552,272,480,224],arcade:[16,784,992,224],snack:[1040,784,992,224]}
function prints(c){
 const inside=([x,y,w,h],draw)=>{c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.translate(x,y);c.textBaseline='middle';draw(w,h);c.restore()}
 names.forEach(([name,color,back],i)=>inside(area.marquee(i),(w,h)=>{
   const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,back);g.addColorStop(1,color);c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#ffffff30';for(let k=0;k<9;k++)c.fillRect(k*64-20,0,18,h)
   c.lineJoin='round';c.lineWidth=16;c.strokeStyle=back;c.fillStyle='#fff';c.font='italic 900 74px sans-serif';c.textAlign='center';c.strokeText(name,w/2,h/2+4,w-50);c.fillText(name,w/2,h/2+4,w-50)
 }))
 inside(area.menu,(all,h)=>menu.forEach(([title,rows],i)=>{
   const w=all/3,x=i*w,red='#c3162a'
   c.fillStyle='#f0dcae';c.fillRect(x+6,0,w-12,h);c.fillStyle=i%2?'#0e6f78':red;c.fillRect(x+6,0,w-12,118);c.fillStyle='#fff';c.font='78px script';c.textAlign='center';c.fillText(title,x+w/2,62)
   rows.forEach(([name,price],k)=>{
     const y=174+k*84;c.font='600 50px sign';c.fillStyle='#2a1218';c.textAlign='left';c.fillText(name.toUpperCase(),x+36,y,w-200)
     c.fillStyle=red;c.textAlign='right';c.fillText(price,x+w-36,y);c.fillStyle='#c9a86a';c.fillRect(x+36,y+36,w-72,3)
   })
 }))
 for(const [at,text,color] of [[area.arcade,'Arcade','#25e6ff'],[area.snack,'Snack Bar','#ff5fa8'],[area.juke,'Hits','#ffb52e']])inside(at,(w,h)=>{
   c.font=Math.min(180,h*.72)+'px script';c.textAlign='center';c.shadowColor=color;c.fillStyle='#fff';for(const blur of [44,22,9]){c.shadowBlur=blur;c.fillText(text,w/2,h/2+6)}
 })
}
// Flat pictures cut out of one texture and drawn together.
function sheet([wide,tall]){
 const position=[],uv=[],index=[],p=new T.Vector3()
 return {
   add(k,at,[w,h],[x,y,a,b],turn=[0,0,0]){
     const m=k.matrix().multiply(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(new T.Euler(...turn)),new T.Vector3(1,1,1))),s=position.length/3
     for(const [u,v] of [[0,0],[1,0],[1,1],[0,1]]){p.set((u-.5)*w,(v-.5)*h,0).applyMatrix4(m);position.push(p.x,p.y,p.z);uv.push((x+u*a)/wide,1-(y+(1-v)*b)/tall)}
     index.push(s,s+1,s+2,s,s+2,s+3)
   },
   mesh(mat){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(position,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(index);return new T.Mesh(g,mat)}
 }
}
const screen=row=>[0,row*cell[1],cell[0],cell[1]]

// ---- The arcade ----
// Which game each cabinet plays, by its row in the pictures above.
const shown=[0,1,8,3,4,5]
// Machines stand with their backs at z = 0 and face +z.
function cabinet(k,{shows,signs},i){
 const color=[0x5a2bd0,0x1f4fe0,0x8a2ad0,0x0f8f8a,0xe06a12,0xc22a86][i%6],glow=[0x6dff8b,0xffd83b,0xff5fd0,0x5be8ff,0xffe04a,0xff7bd0][i%6]
 const side=[[0,0],[-.72,0],[-.72,.86],[-.92,.94],[-.92,1.02],[-.6,1.12],[-.42,1.72],[-.66,1.8],[-.7,2.08],[0,2.14]]
 both(s=>{
   k.slab(color,side,.05,[s*.39,0,0],{turn:[0,pi/2,0],kind:'gloss'})
   k.pipe(glow,side.slice(2,9).map(([a,b])=>[s*.42,b,-a+.006]),.011,{kind:'glow',smooth:false,n:4})
   k.box(0xffc23f,[s*.13,.55,.645],[.08,.11,.012],{kind:'glow'})
 })
 k.box(ink,[0,.45,.33],[.74,.9,.62]);k.box(ink,[0,1.45,.17],[.74,1.3,.3]);k.box(ink,[0,2.06,.32],[.74,.07,.66]);k.box(steel,[0,.3,.645],[.3,.26,.012],{kind:'gloss'})
 k.box(0x2a2438,[0,1,.74],[.74,.05,.36],{turn:[.22,0,0],kind:'gloss'});k.post(steel,[-.18,1.09,.74],[.012,.012,.14],{n:6});k.ball(0xff3347,[-.18,1.17,.74],[.035],{n:8,kind:'gloss'})
 for(let b=0;b<4;b++)k.post([0xffe04a,0x4be8ff,0xff5fa8,0x6dff8b][b],[.08+b%2*.1,1.05+(b>>1)*.018,.79-(b>>1)*.09],[.028,.028,.03],{n:10,kind:'glow'})
 const game=shown[i];shows.add(k,[0,1.42,.56],[.7,.54],screen(game),[-.28,0,0]);signs.add(k,[0,1.95,.703],[.74,.25],area.marquee(game),[.12,0,0])
}
function racer(k,{shows,signs}){
 k.box(0xd42a3c,[0,.8,.32],[1.25,1.6,.6],{kind:'gloss'});k.box(ink,[0,1.5,.62],[1.13,.9,.06]);k.box(0xd42a3c,[0,2.1,.36],[1.25,.4,.66],{kind:'gloss'})
 shows.add(k,[0,1.5,.66],[1.06,.76],screen(2));signs.add(k,[0,2.1,.7],[1.2,.3],area.marquee(2))
 k.box(ink,[0,.92,.78],[.9,.16,.36],{turn:[.3,0,0]});k.ring(ink,[0,1.05,.98],[.17,.025],{turn:[-.5,0,0],n:18,kind:'gloss'});k.box(steel,[0,1.03,.95],[.3,.035,.03],{turn:[-.5,0,0]})
 k.box(0xd42a3c,[0,.12,1.25],[1.05,.24,1.7],{kind:'gloss'});k.box(ink,[0,.42,1.55],[.56,.18,.56],{kind:'gloss'});k.box(ink,[0,.85,1.87],[.56,.95,.15],{turn:[.16,0,0],kind:'gloss'});k.box(0xffd83b,[0,.92,1.79],[.14,.7,.02],{turn:[.16,0,0]})
 both(s=>{k.box(0xff9a4b,[s*.53,.24,1.25],[.02,.03,1.7],{kind:'glow'});k.box(0xffd83b,[s*.633,1.1,.63],[.02,1.9,.02],{kind:'glow'})})
}
// The ball rolls up the ramp toward the wall.
function ballRamp(k,{shows,signs}){
 const red=0x8a1226,wood=0xc98a4a
 k.box(red,[0,.32,1.7],[1,.64,3.3],{kind:'gloss'});k.box(wood,[0,.655,2.05],[.74,.03,2.5],{kind:'gloss'})
 k.sheet(wood,(u,v)=>[(u-.5)*.74,.67+.3*v*v,.82-.36*v],1,5,{kind:'gloss',flip:true})
 k.sheet(0x1c50c8,(u,v)=>[(u-.5)*.8,.92+.95*v,.4-.3*v],1,1,{kind:'gloss',flip:true})
 for(const [y,r] of [[1.22,.3],[1.32,.2],[1.44,.1]])k.ring(cream,[0,y,.33-(y-.92)*.3],[r,.022],{turn:[-.3,0,0],n:20,m:5,kind:'gloss'})
 both(s=>{
   k.ring(cream,[s*.3,1.7,.18],[.075,.018],{turn:[-.3,0,0],n:14,m:5})
   k.box(red,[s*.46,.86,1.6],[.08,.44,3.1],{kind:'gloss'});k.box(0xffe04a,[s*.46,1.09,1.6],[.03,.02,3.1],{kind:'glow'});k.box(red,[s*.46,1.5,.34],[.08,1.3,.68],{kind:'gloss'})
 })
 k.box(red,[0,2.2,.25],[1,.42,.5],{kind:'gloss'});signs.add(k,[-.17,2.2,.505],[.62,.34],area.marquee(7));shows.add(k,[.32,2.2,.505],[.32,.32],screen(7))
}
function airTable(k,{shows}){
 k.box(0x1f4fe0,[0,.7,0],[2.36,.22,1.3],{kind:'gloss'});k.box(cream,[0,.815,0],[2.16,.02,1.1],{kind:'gloss'})
 both(s=>{
   k.box(ink,[0,.86,s*.6],[2.36,.09,.1],{kind:'gloss'});k.box(ink,[s*1.13,.86,0],[.1,.09,1.3],{kind:'gloss'});k.box(0xff4f6d,[s*.6,.828,0],[.02,.006,1.1],{kind:'plain'})
   k.box(0xff4fa0,[0,.72,s*.655],[2.3,.03,.01],{kind:'glow'});k.box(0x4be8ff,[s*1.185,.72,0],[.01,.03,1.2],{kind:'glow'});both(q=>k.box(ink,[s*.95,.3,q*.45],[.16,.6,.16],{kind:'gloss'}))
 })
 k.box(0xff4f6d,[0,.828,0],[.03,.006,1.1],{kind:'plain'});k.ring(0x1f4fe0,[0,.826,0],[.2,.012],{turn:[pi/2,0,0],n:24,m:4,kind:'plain'})
 // The scoreboard hangs over the middle.
 k.pipe(steel,[[0,.8,-.72],[0,1.9,-.72],[0,2.15,-.4],[0,2.15,0]],.03,{kind:'gloss'});k.box(ink,[0,2.05,0],[.7,.34,.1],{kind:'gloss'});both(s=>shows.add(k,[0,2.05,s*.055],[.62,.28],screen(7),[0,s<0?pi:0,0]))
}
function dancer(k,{shows,signs}){
 k.box(0xc0126a,[0,1.15,.2],[1.9,2.3,.4],{kind:'gloss'});k.box(ink,[0,1.45,.41],[1.3,.95,.03]);shows.add(k,[0,1.45,.432],[1.2,.86],screen(6));signs.add(k,[0,2.13,.415],[1.7,.4],area.marquee(6))
 k.box(ink,[0,.1,1.15],[1.95,.2,1.5],{kind:'gloss'});k.box(0xff4fa0,[0,.12,1.905],[1.95,.03,.012],{kind:'glow'})
 both(s=>{
   k.post(ink,[s*.8,1.45,.41],[.13,.13,.03],{turn:[pi/2,0,0],n:18});k.ring(0xffe04a,[s*.8,1.45,.43],[.14,.014],{n:20,m:4,kind:'glow'});k.box(0x4be8ff,[s*.965,1.15,.2],[.015,2.2,.03],{kind:'glow'})
   shows.add(k,[s*.47,.205,1.15],[.84,1.1],screen(6),[-pi/2,0,0]);k.pipe(steel,[[s*.16,.2,1.86],[s*.16,1,1.86],[s*.78,1,1.86],[s*.78,.2,1.86]],.025,{smooth:false,kind:'gloss'})
 })
}
const bug=['0011100','0111110','1101011','1111111','0101010','1010101']
// A sign that hangs over the street and reads from both sides.
function blade(k,flat,x,z,area,glow){
 k.box(ink,[x,4.75,z],[.14,1.02,3.3],{kind:'gloss'});for(const q of [-1.3,1.3])k.post(ink,[x,6.2,z+q],[.025,.025,2],{n:6})
 for(const y of [4.22,5.28])k.box(glow,[x,y,z],[.16,.04,3.34],{kind:'glow'});both(s=>{k.box(glow,[x,4.75,z+s*1.66],[.16,1.08,.04],{kind:'glow'});flat.words.add(k,[x+s*.085,4.76,z],[3.7,.92],area,[0,s*pi/2,0])})
}
function arcade(k,flat,{glowA,glowB}){
 const back=deep-.04
 cabinets.forEach((x,i)=>k.at([x,0,cabinetZ],cabinetTurn,1,q=>{cabinet(q,flat,i);shadow(q,0,.45,1.5,1.7);pool(q,[0x6dff8b,0xffd83b,0xff5fd0,0x5be8ff,0xffe04a,0xff7bd0][i%6],0,1.4,1.7,1.6,.3)}))
 for(const z of racers)k.at([-W+.08,0,z],pi/2,1,q=>{racer(q,flat);shadow(q,0,1.1,2,2.8)})
 for(const z of skee)k.at([-W+.05,0,z],pi/2,1,q=>{ballRamp(q,flat);shadow(q,0,1.7,1.5,4)})
 k.at([hockey[0],0,hockey[1]],0,1,q=>{airTable(q,flat);shadow(q,0,0,3.4,2.3)})
 k.at([dance[0],0,dance[1]],pi,1,q=>{dancer(q,flat);shadow(q,0,1,2.8,2.6);pool(q,0xff4fa0,0,2.4,3.4,2.2,.45)})
 // A dark panel behind the cabinets, with a line of light along the top.
 k.box(ink,[-21.35,1.25,back],[8.5,2.5,.08]);k.box(glowB,[-21.35,2.52,back-.03],[8.5,.05,.05],{kind:'glow'})
 flat.words.add(k,[-20.9,4.05,back-.05],[6.2,1.4],area.arcade,[0,pi,0])
 // The rim of the carpet.
 k.pipe(glowB,bay(-1,arcadeEdge).map(([x,z])=>[x,.012,z]),.022,{kind:'glow',smooth:false,n:6})
 blade(k,flat,arcadeEdge-.4,6.6,area.arcade,glowA)
 // Pixel creatures made of light on the walls.
 const invader=(x,y,z,s,color,ry)=>k.at([x,y,z],ry,s,q=>bug.forEach((row,j)=>[...row].forEach((on,i)=>{if(+on)q.box(color,[(i-3)*.1,(3-j)*.1,0],[.092,.092,.03],{kind:'glow'})})))
 for(const [i,z] of [5.6,8.4,11.2].entries())invader(-W+.1,3.7+.35*(i%2),z,1.3,[0x6dff8b,0xff4fa0,0x4be8ff][i],pi/2)
 invader(dance[0],3.5,back-.05,1.1,0xffe04a,pi)
 // Strips of light zigzag over the ceiling.
 for(const [z,c] of [[8.6,glowA],[10.9,glowB],[13.2,glowA]])k.pipe(c,range(0,8).map(i=>[-W+1+i*1.5,6.72,z+(i%2?.55:-.55)]),.025,{kind:'glow',smooth:false,n:5})
 for(const x of [-22.3,-17.3])pool(k,0x6a3cff,x,10,6,7,.4)
}

// ---- The snack bar ----
// One of each, small enough to carry, around the middle of a hand.
const snackShape=[
 k=>{k.lathe(0xfff4f8,[[.045,-.13],[.075,.05]],[0,0,0],{kind:'gloss'});k.lathe(0xff9ac0,[[.04,-.12],[.07,.045]],[0,0,0]);for(let i=0;i<3;i++)k.ball(0xffffff,[0,.06+i*.032,0],[.066-i*.02,.03,.066-i*.02]);k.ball(0xe0142c,[0,.155,0],[.02]);k.post(0xff3f6d,[.03,.13,0],[.008,.008,.2],{n:6,turn:[0,0,-.25]})},
 k=>{
   k.lathe(0xf5f0e6,[[.055,-.13],[.085,.06]],[0,0,0],{n:12});for(let i=0;i<6;i++)k.box(0xe0142c,[Math.cos(i*pi/3)*.073,-.035,Math.sin(i*pi/3)*.073],[.03,.185,.008],{turn:[0,-i*pi/3+pi/2,0]})
   for(let i=0;i<16;i++){const r=.05*(i%4)/2.4;k.ball(i%3?0xfff3c0:0xffd976,[Math.cos(i*2.4)*r,.105-.0075*(i%4)+.008*(i%3),Math.sin(i*2.4)*r],[.028],{n:6})}
 },
 k=>{k.lathe(0xd8f4ff,[[.045,-.13],[.075,.05]],[0,0,0],{kind:'gloss'});k.ball(0x2f8dff,[0,.05,0],[.075,.06,.075],{kind:'gloss'});k.lathe(0x2f8dff,[[.047,-.1],[.076,.045]],[0,0,0],{kind:'gloss'});k.post(0xffe04a,[.025,.14,0],[.008,.008,.2],{n:6,turn:[0,0,-.25]})},
 k=>{both(s=>k.pipe(0xdf9a4e,[[-.12,0,s*.028],[0,-.006,s*.032],[.12,0,s*.028]],.032,{n:8}));k.pipe(0xb5402a,[[-.15,.02,0],[0,.014,0],[.15,.02,0]],.026,{n:8,kind:'gloss'});k.pipe(0xffcf2e,range(0,10).map(i=>[-.12+i*.024,.046,i%2?.012:-.012]),.007,{n:4})},
 k=>{k.ring(0xd99a55,[0,0,0],[.075,.042],{n:20,m:10,turn:[pi/2,0,0]});k.ring(0xff6fb5,[0,.014,0],[.075,.038],{n:20,m:10,turn:[pi/2,0,0],kind:'gloss'});for(let i=0;i<12;i++){const r=.06+i%2*.03;k.box([0xffffff,0x53e0ff,0xffe04a][i%3],[Math.cos(i*.52)*r,.052,Math.sin(i*.52)*r],[.02,.006,.007],{turn:[0,i,0]})}},
 k=>{k.slab(0xffc84a,[[-.09,0],[.09,0],[0,-.24]],.016,[0,.01,-.1],{turn:[-pi/2,0,0]});k.pipe(0xd58a3c,[[-.095,.015,-.1],[0,.03,-.115],[.095,.015,-.1]],.022,{n:7});for(const [x,z] of [[-.03,-.05],[.035,-.04],[0,.03]])k.post(0xc8322a,[x,.024,z],[.021,.021,.008],{n:10})}
]
// The burger that turns over the tables.
function burger(k){
 const patty=(color,y,r,h,kind)=>k.lathe(color,[[0,0],[r*.94,0],[r,h*.45],[r*.92,h],[0,h]],[0,y,0],{n:28,kind})
 patty(0xd98f3f,-.5,.7,.22);patty(0x5b2f1c,-.27,.72,.19);patty(0xe03a2a,0,.66,.1,'gloss')
 k.slab(0xffc52e,[[-.66,-.66],[.66,-.66],[.66,.66],[-.66,.66]],.05,[0,-.04,0],{turn:[pi/2,0,.4],kind:'gloss'})
 k.sheet(0x58b03a,(u,v)=>{const a=u*2*pi,r=.5+.3*v;return [Math.cos(a)*r,.12+.05*Math.sin(a*11)*v,Math.sin(a)*r]},66,2,{to:0x8ee05a})
 k.lathe(0xe39a45,[[.66,0],[.72,.08],[.66,.26],[.48,.42],[.24,.5],[0,.52]],[0,.17,0],{n:28,kind:'gloss'})
 for(let i=0;i<34;i++){const a=i*2.4,r=.1+.5*Math.sqrt(i/34);k.ball(cream,[Math.cos(a)*r,.71-.55*r*r,Math.sin(a)*r],[.035,.02,.02],{n:6,turn:[0,a,0]})}
}
function sauces(k,x,y,z,by=0,along=.12){k.post(0xd81e2e,[x,y,z],[.02,.04,.19],{n:9,kind:'gloss'});k.post(0xffc52e,[x+by,y,z+along],[.02,.04,.19],{n:9,kind:'gloss'})}
function snackBar(k,flat,{glowA,glowB}){
 // The kitchen was drawn against a wall at z = 6 and moves as one.
 const cx=18.6,cz=3.55,long=8.6
 k.at([counter[0]-cx,0,deep-6],0,1,kitchen)
 function kitchen(){
 // The counter: chrome bands, a checkered front and a red top.
 k.box(cream,[cx,.52,cz],[long,1.04,.62]);k.box(cherry,[cx,1.07,cz-.04],[long+.16,.08,.82],{kind:'gloss'});k.box(steel,[cx,1.07,cz-.455],[long+.16,.05,.02],{kind:'gloss'});k.box(ink,[cx,.07,cz-.3],[long,.14,.06])
 for(let i=0;i<43;i++)k.box(cherry,[cx-long/2+.1+i*.2,.62+i%2*.2,cz-.315],[.2,.2,.012])
 for(const y of [.36,.44,.96])k.box(steel,[cx,y,cz-.32],[long,.035,.03],{kind:'gloss'})
 k.box(glowB,[cx,1.005,cz-.42],[long+.1,.02,.02],{kind:'glow'});k.pipe(steel,[[cx-long/2,.2,cz-.52],[cx+long/2,.2,cz-.52]],.025,{smooth:false,kind:'gloss'})
 both(s=>k.box(0x8f2638,[cx+s*(long/2+.32),.95,4.75],[.12,1.9,2.4]))
 for(const x of range(0,5).map(i=>15.7+i*1.16)){
   k.post(cherry,[x,.72,cz-.95],[.22,.2,.1],{n:18,kind:'gloss'});k.ring(steel,[x,.68,cz-.95],[.215,.018],{turn:[pi/2,0,0],n:20,m:5,kind:'gloss'})
   k.post(steel,[x,.35,cz-.95],[.04,.05,.68],{n:10,kind:'gloss'});k.post(steel,[x,.03,cz-.95],[.17,.2,.05],{n:16,kind:'gloss'})
 }
 // The back counter, tiles and the menu.
 k.box(cream,[cx,.5,5.7],[long,1,.6]);k.box(steel,[cx,1.02,5.68],[long,.05,.66],{kind:'gloss'})
 for(let i=0;i<30;i++)for(let j=0;j<5;j++)k.box((i+j)%2?0xf3ead6:0x0e8f8a,[cx-4.21+i*.29,1.2+j*.29,5.965],[.285,.285,.02],{kind:'gloss'})
 flat.signs.add(k,[cx,3.62,5.86],[6.3,1.7],area.menu,[0,pi,0]);k.box(ink,[cx,3.62,5.92],[6.5,1.86,.08]);both(s=>k.box(glowA,[cx,3.62+s*.95,5.87],[6.5,.035,.03],{kind:'glow'}))
 for(let i=0;i<4;i++)k.box(0xffe9b8,[cx-2.7+i*1.8,4.72,5.6],[.5,.06,.16],{kind:'glow'})
 // Pizza oven.
 k.box(steel,[15.3,1.42,5.65],[1.3,.76,.55],{kind:'gloss'});k.box(ink,[15.3,1.42,5.37],[1,.36,.02]);k.box(0xff8a2e,[15.3,1.34,5.355],[.92,.16,.01],{kind:'glow',to:0xffd15a});for(let i=0;i<3;i++)k.ball(0xffcf3f,[14.98+i*.32,1.7,5.36],[.03],{n:7,kind:'gloss'})
 // A slush machine with three tanks, and a soda fountain.
 k.box(steel,[17.1,1.2,5.65],[1.35,.3,.5],{kind:'gloss'})
 for(const [i,c] of [0x2f8dff,0xff2f6d,0x5fe03a].entries()){
   const x=16.68+i*.42;k.post(c,[x,1.58,5.6],[.17,.17,.42],{n:16,kind:'gloss'});k.post(cream,[x,1.82,5.6],[.18,.18,.06],{n:16,kind:'gloss'});k.box(ink,[x,1.32,5.38],[.06,.12,.06])
   k.pipe(0xffffff,range(0,12).map(q=>[x+Math.cos(q*1.1)*.172,1.4+q*.031,5.6+Math.sin(q*1.1)*.172]),.012,{n:4})
 }
 k.box(cherry,[19.1,1.62,5.62],[1.2,1.14,.5],{kind:'gloss'});k.box(ink,[19.1,1.36,5.4],[1.06,.5,.1]);k.box(cream,[19.1,1.95,5.36],[1.06,.3,.02],{kind:'glow'})
 for(let i=0;i<4;i++){k.box([0x3b1a10,0xff7b2e,0x2f9a54,0xffd23b][i],[18.7+i*.27,1.95,5.345],[.2,.22,.012],{kind:'plain'});k.post(steel,[18.7+i*.27,1.62,5.34],[.02,.025,.12],{n:8,kind:'gloss'})}
 // Coffee and stacked cups.
 k.box(steel,[21.3,1.42,5.65],[.9,.74,.5],{kind:'gloss'});k.ball(steel,[21.3,1.8,5.65],[.4,.2,.22],{kind:'gloss'});for(const x of [20.35,20.55,22.2])k.post(cream,[x,1.35,5.6],[.07,.05,.6],{n:12})
 // Popcorn, hot dogs on rollers, a donut stand and sauces on the counter.
 k.at([15.2,1.1,cz+.04],0,1,p=>{
   p.box(cherry,[0,.1,0],[.74,.2,.56],{kind:'gloss'});p.box(cherry,[0,.96,0],[.78,.16,.6],{kind:'gloss'});p.box(0xffe9b8,[0,.87,0],[.6,.015,.45],{kind:'glow'});both(a=>both(b=>p.box(0xffd36b,[a*.35,.54,b*.26],[.035,.72,.035],{kind:'gloss'})))
   for(let i=0;i<46;i++){const x=(i*37%60-30)/92;p.ball(i%4?0xfff3c0:0xffd976,[x,.23+.12*Math.abs(Math.sin(i*2))*(1-Math.abs(x)*2),(i*53%44-22)/100],[.045],{n:6})}
   p.post(steel,[0,.78,0],[.12,.12,.16],{n:12,kind:'gloss'})
 })
 k.box(steel,[17.1,1.18,cz+.04],[.95,.14,.5],{kind:'gloss'})
 for(let i=0;i<5;i++){k.pipe(steel,[[16.7,1.27,cz-.14+i*.09],[17.5,1.27,cz-.14+i*.09]],.022,{smooth:false,n:7,kind:'gloss'});if(i<4)k.pipe(0xb5402a,[[16.8,1.31,cz-.095+i*.09],[17.38,1.31,cz-.095+i*.09]],.03,{n:7,kind:'gloss'})}
 k.post(steel,[21.5,1.24,cz],[.05,.14,.24],{n:14,kind:'gloss'});k.post(steel,[21.5,1.37,cz],[.32,.32,.02],{n:24,kind:'gloss'})
 for(let i=0;i<7;i++){const a=i*pi/3.5;k.ring([0xff6fb5,0x6b3a20,0xffe9c0][i%3],[21.5+Math.cos(a)*.21,1.415,cz+Math.sin(a)*.21],[.055,.03],{turn:[pi/2,0,0],n:12,m:6,kind:'gloss'})}
 for(const x of [18.3,20.2]){k.box(steel,[x,1.2,cz-.14],[.16,.18,.12],{kind:'gloss'});sauces(k,x+.2,1.2,cz-.14,.11,0)}
 // The awning, with scallops along its edge.
 for(let i=0;i<22;i++){
   const c=i%2?cherry:cream,x=cx-4.3+i*.41
   k.sheet(c,(u,v)=>[x+(u-.5)*.41,4.85-.62*v-.12*v*v,cz+.55-1.35*v],1,4);k.slab(c,[...range(0,8).map(q=>[Math.cos(q*pi/8)*.205,-Math.sin(q*pi/8)*.17]),[-.205,.04],[.205,.04]],.02,[x,4.08,cz-.8])
 }
 both(s=>k.post(steel,[cx+s*4.35,2.6,cz-.3],[.035,.035,3.1],{n:8,kind:'gloss'}));flat.words.add(k,[cx,5.02,cz-.62],[3.8,.95],area.snack,[0,pi,0])
  shadow(k,cx,cz-.3,10,2.4);pool(k,0xffb070,cx,cz-1.9,9.6,3.6,.5)
 }
 // Booths along the wall, each with a lamp and something to eat.
 booths.forEach((z,b)=>{
   both(s=>{
     const q=z+s*.95
     k.box(cherry,[24.7,.42,q-s*.16],[2,.2,.5],{kind:'gloss'});k.box(ink,[24.7,.16,q-s*.12],[1.9,.32,.4]);k.box(cherry,[24.7,.86,q+s*.12],[2,.9,.15],{kind:'gloss'});k.box(steel,[24.7,1.33,q+s*.12],[2.04,.05,.19],{kind:'gloss'})
     for(let i=0;i<5;i++)k.box(cream,[23.9+i*.4,.86,q+s*.04],[.17,.74,.02],{kind:'gloss'})
   })
   k.box(cream,[24.85,.98,z],[1.7,.06,.72],{kind:'gloss'});k.box(steel,[24.85,.975,z],[1.73,.035,.75],{kind:'gloss'});k.post(steel,[24.7,.48,z],[.05,.09,.94],{n:10,kind:'gloss'})
   sauces(k,25.5,1.1,z-.1);k.at([24.5,1.15,z+.12],0,1,snackShape[b]);k.at([24.35,1.04,z-.16],.6,1,snackShape[5-b])
   k.lathe(0xffe2a0,[[.05,.3],[.09,.24],[.26,0]],[24.8,3,z],{n:18,kind:'glow'});k.lathe(cherry,[[.05,.32],[.1,.26],[.28,.01]],[24.8,3.01,z],{n:18,kind:'gloss'});k.post(ink,[24.8,5.2,z],[.012,.012,4],{n:4});shadow(k,24.6,z,3,3.2);pool(k,0xffb070,24.2,z,3.4,3,.4)
 })
 for(const [x,z] of cafe){
   k.post(cream,[x,1,z],[.6,.6,.05],{n:28,kind:'gloss'});k.ring(steel,[x,1,z],[.6,.025],{turn:[pi/2,0,0],n:28,m:5,kind:'gloss'});k.post(steel,[x,.5,z],[.05,.05,1],{n:10,kind:'gloss'});k.post(steel,[x,.03,z],[.3,.34,.05],{n:20,kind:'gloss'})
   both(s=>{k.post(0x0e8f8a,[x+s*.92,.68,z],[.22,.2,.1],{n:18,kind:'gloss'});k.post(steel,[x+s*.92,.32,z],[.035,.05,.64],{n:9,kind:'gloss'});k.post(steel,[x+s*.92,.02,z],[.17,.2,.04],{n:14})});shadow(k,x,z,3.4,2)
 }
 for(const [i,x,y,z] of [[1,cafe[0][0],1.15,cafe[0][1]],[0,cafe[1][0]-.1,1.15,cafe[1][1]+.15],[4,cafe[1][0]+.2,1.05,cafe[1][1]-.1]])k.at([x,y,z],.4,1,snackShape[i])
 k.pipe(glowB,bay(1,snackEdge).map(([x,z])=>[x,.012,z]),.022,{kind:'glow',smooth:false,n:6});blade(k,flat,snackEdge+.4,6.6,area.snack,glowB)
 for(const x of [16.6,20.6])pool(k,0xffa860,x,8.4,5,4,.4)
}
// The jukebox, and the edge of the dance floor in front of it.
function hits(k,flat){
 k.at([jukebox[0],0,jukebox[1]],pi,1.35,q=>{
   const arch=(r,y)=>range(0,14).map(i=>[Math.cos(i*pi/14)*r,y+Math.sin(i*pi/14)*r])
   q.slab(0x7a3a1c,[[.52,0],...arch(.52,1.15),[-.52,0]],.55,[0,0,.28],{bevel:.04,kind:'gloss'});q.slab(ink,[[.36,.62],...arch(.36,1.15),[-.36,.62]],.04,[0,0,.57]);flat.words.add(q,[0,1.24,.6],[.62,.31],area.juke)
   for(const [r,c] of [[.51,0xff4f3c],[.45,0xffb52e],[.4,0x5fe0a0]])q.pipe(c,[[r,.12,.575],...arch(r,1.15).map(([x,y])=>[x,y,.575]),[-r,.12,.575]],.024,{kind:'glow',smooth:false,n:6})
   for(let i=0;i<5;i++)q.box(steel,[0,.2+i*.07,.575],[.6,.03,.02],{kind:'gloss'});for(let i=0;i<6;i++)q.box(i%2?0x5be8ff:0xff7bd0,[-.25+i*.1,.72,.595],[.07,.05,.012],{kind:'glow'})
   shadow(q,0,.35,1.8,1.5);pool(q,0xffa84a,0,1.1,2.6,1.8,.6)
 })
 const [x,z,w]=danceFloor;k.box(ink,[x,.014,z],[w+.24,.028,w+.24],{kind:'gloss'});both(s=>{k.box(steel,[x+s*(w/2+.1),.03,z],[.05,.02,w+.25],{kind:'gloss'});k.box(steel,[x,.03,z+s*(w/2+.1)],[w+.25,.02,.05],{kind:'gloss'})})
}
// What the walker carries after ordering.
export function snack(i,mats){const k=kit(),g=new T.Group();snackShape[i](k);g.add(...k.meshes(mats));return g}

// `west` and `east` are the groups that follow the side walls.
export function wings(west,east,middle){
 const mats=finishes(),flicker=texture(cell[0]*frames,cell[1]*games,screens),still=texture(2048,1024,prints),picture=(map,extra)=>new T.MeshBasicMaterial({map,side:T.DoubleSide,...extra})
 const lit=radiant(picture(flicker),{value:.5}),printed=radiant(picture(still),{value:.06}),neon=picture(still,{transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 const sign=new T.Group();sign.position.set(18.7,4.5,8.4);east.add(sign)
 let built=[]
 // Popcorn jumping in its box, a ball for each skee-ball lane, and the puck.
 const o=new T.Object3D(),shiny=color=>new T.MeshPhongMaterial({color,shininess:70})
 const popping=new T.InstancedMesh(new T.SphereGeometry(.03,6,5),shiny(0xfff3c0),12),rolling=new T.InstancedMesh(new T.SphereGeometry(.06,12,9),shiny(0xd9a066),skee.length)
 rolling.frustumCulled=popping.frustumCulled=false;east.add(popping);west.add(rolling)
 const puck=new T.Mesh(new T.CylinderGeometry(.075,.075,.025,20),shiny(0xff3b4e)),grip=new T.LatheGeometry([[0,.09],[.03,.085],[.032,.03],[.075,.025],[.08,0],[0,0]].map(q=>new T.Vector2(...q)),18),mallets=[0,1].map(()=>new T.Mesh(grip,shiny(0xffffff)))
 west.add(puck,...mallets)
 // A player at a cabinet, two at air hockey, the cook and a guest.
 const place=(who,x,z,turn,parent)=>{const f=figure(who.look,{detail:.5});f.group.position.set(x,0,z);f.group.rotation.y=turn;parent.add(f.group);return f}
 const player=place(locals[3],cabinets[2]+.66,cabinetZ-1.16,cabinetTurn-pi,west),rivals=[place(locals[4],hockey[0]-1.6,hockey[1],pi/2,west),place(locals[5],hockey[0]+1.6,hockey[1],-pi/2,west)]
 const cook=place(locals[6],counter[0]+.3,counter[1]+.95,pi,east),guest=place(locals[7],stools[4],counter[1]-1,0,east);guest.group.position.y=.76-.58*guest.hip
 const reach=(f,up,side,bend)=>{f.bone.armR.rotation.set(-up,0,side);f.bone.elbowR.rotation.x=-bend}
 // The dance floor lights up tile by tile, and two regulars wait for a song.
 const tiles=8,step=danceFloor[2]/tiles,glass=new T.InstancedMesh(new T.PlaneGeometry(step*.93,step*.93).rotateX(-pi/2),glowing(new T.MeshBasicMaterial()),tiles*tiles),hue=new T.Color()
 for(let i=0;i<tiles*tiles;i++){o.position.set(danceFloor[0]+(i%tiles-tiles/2+.5)*step,.031,danceFloor[1]+(Math.floor(i/tiles)-tiles/2+.5)*step);o.updateMatrix();glass.setMatrixAt(i,o.matrix);glass.setColorAt(i,hue.set(0))}
 middle.add(glass)
 const dancers=[place(locals[8],danceFloor[0]-.95,danceFloor[1]-.6,2.2,middle),place(locals[9],danceFloor[0]+.95,danceFloor[1]+.15,-2,middle)]
 let served=-9
 return {mats,people:[player,...rivals,cook,guest,...dancers],
   dress(theme,tone){
     for(const m of built){m.geometry.dispose();m.removeFromParent()}
     built=[]
     const shows=sheet([cell[0]*frames,cell[1]*games]),put=(group,list)=>{for(const m of list)m.frustumCulled=true;group.add(...list);built.push(...list)}
     for(const [group,make] of [[west,arcade],[east,snackBar],[middle,hits]]){
       const k=kit(tone),flat={shows,signs:sheet([2048,1024]),words:sheet([2048,1024])};make(k,flat,theme)
       put(group,[...k.meshes(mats),flat.signs.mesh(printed),flat.words.mesh(neon)])
     }
     const k=kit(tone);burger(k);put(sign,k.meshes(mats));put(west,[shows.mesh(lit)])
   },
   serve(t){served=t},
   step(t,dt){
     flicker.offset.x=Math.floor(t*3)%frames/frames;sign.rotation.y=t*.5
     for(let i=0;i<popping.count;i++){
       const q=(t*1.4+i*.37)%1;o.position.set(counter[0]-3.4+Math.sin(i*5.1)*.24,1.4+1.68*q*(1-q)*(.5+.5*Math.sin(i*3.3)**2),counter[1]+.04+Math.cos(i*4.3)*.17);o.updateMatrix();popping.setMatrixAt(i,o.matrix)
     }
     skee.forEach((z,i)=>{
       // Up the ramp, over the lip and into a ring.
       const turn=t*.42+i*.37,q=turn%1.9,run=Math.min(1,q/.62),fly=Math.max(0,Math.min(1,(q-.62)/.16)),far=3.25-2.75*run,climb=Math.max(0,(.82-far)/.36)
       o.position.set(-W+.05+far-.12*fly,.73+.3*climb*climb+.4*fly-.1*fly*fly,z+.1*Math.sin(i*4+Math.floor(turn/1.9)*2));o.scale.setScalar(q>.8?0:1);o.updateMatrix();rolling.setMatrixAt(i,o.matrix);o.scale.setScalar(1)
     })
     popping.instanceMatrix.needsUpdate=rolling.instanceMatrix.needsUpdate=true
     // The puck goes back and forth, and each player meets it.
     const swing=t*1.15,n=Math.floor(swing),q=swing-n,to=n%2?1:-1,aim=n=>.36*Math.sin(n*2.3),z=aim(n)*(1-q)+aim(n+1)*q
     puck.position.set(hockey[0]-to*.82*(1-2*q),.84,hockey[1]+z)
     rivals.forEach((f,i)=>{
       const s=i?1:-1,near=to===s?q:1-q
       mallets[i].position.set(hockey[0]+s*(.95-.05*near),.83,hockey[1]+z*(.4+.6*near))
       act(f,'idle',t,{seed:i+6});reach(f,.75+.25*near,-.12+z*s*.5,.5-.3*near);soften(f,dt)
     })
     act(player,'idle',t,{seed:4});reach(player,.72+.05*Math.sin(t*9),-.1,.8+.06*Math.sin(t*7));soften(player,dt)
     const at=beats(),on=at>=0,bar=Math.floor(on?at:t*.5)
     for(let i=0;i<tiles*tiles;i++){
       const a=i%tiles,b=Math.floor(i/tiles),far=Math.hypot(a-3.5,b-3.5),v=[(a+b+bar)%4,(Math.floor(far)+4-bar%4)%4,(a>>1)+(b>>1)+bar&3,(a*3+b*5+bar)%4][(bar>>3)%4]
       glass.setColorAt(i,hue.setHSL(([.92,.5,.13,.76][v]+(bar>>4)*.13)%1,.95,on?(.16+.42*(1-(at%1))**1.5*(v%2?1:.55)):.055+.03*v))
     }
     glass.instanceColor.needsUpdate=true
     dancers.forEach((f,i)=>{act(f,on?[['Disco','Shuffle'],['Spin','Disco']][i][(bar>>4)%2]:'idle',on?at*.5+i*.7:t,{seed:i+11});soften(f,dt)})
     const since=t-served,glad=since>=0&&since<2.4
     act(cook,glad?'Cheer':'idle',glad?since:t,{seed:2});soften(cook,dt);act(guest,'Sit',t,{seed:9});soften(guest,dt)
   }
 }
}
