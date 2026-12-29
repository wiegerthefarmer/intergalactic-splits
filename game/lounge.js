// The room behind the lanes, drawn with a kit: the floor, the ceiling, the
// seats, the front doors, and the one big thing in the middle that every alley
// has for itself. Measured like the lobby, from the middle of it.
import {hallWide as W,deep,rugEdge,ceiling,beam} from './plan.js'
import {palm,pine,leaf,lolly,idol} from './building.js'

const pi=Math.PI,range=(a,b,by=1)=>Array.from({length:Math.floor((b-a)/by+1.001)},(_,i)=>a+i*by)
const both=make=>{make(-1);make(1)}
const chance=seed=>()=>(seed=seed*16807%2147483647)/2147483647
const steel=0xb9bfcc,ink=0x15101f,warm=0xffe9bd

// Where things stand. The street between them runs from the arcade to the snack bar.
export const settees=[-17.16,-8.58,0,8.58,17.16],settleZ=1.21,street=[2.55,7.3],island=[0,10.5,1.5]
export const boards={scores:[-10.35,2.4],stats:[-7.7,2.4],friends:[-5.15,2.2]},planters=[[-3.72,14.45],[3.72,14.45]]
export const arcadeEdge=-11.95,snackEdge=14.2

// The colors and the plants of each alley. `floor` is the stone and its chips.
const rooms={
 Neon:{floor:['#2a2052','#3c2f70','#ff6fb8','#5fe9f5'],felt:0x33245f,seat:0xff4a78,wood:0x8a5236,stripes:[0xff4a78,0x8d5bff,0x25c9d9]},
 Diner:{bright:true,floor:['#c9b796','#b39e7c','#a83a34','#4fae9e'],felt:0x8c2f2f,seat:0x1fa598,wood:0xa8693a,stripes:[0xfdf1d2,0x6fd6c4,0xe0564a]},
 Space:{floor:['#2b3666','#3a4680','#4be3ff','#a678ff'],felt:0x222c58,seat:0xdfe7ff,wood:0x55649f,stripes:[0x4be3ff,0x5b78e0,0xa678ff]},
 Beach:{bright:true,floor:['#c99a63','#b98650','#dcb27c','#a87442'],planks:true,felt:0x1b7f86,seat:0xff8a5c,wood:0xc08a52,stripes:[0xffd76a,0xff8a5c,0x35c4c9]},
 Haunted:{floor:['#2b2640','#3a3356','#7dff6a','#ff8a1f'],felt:0x231d38,seat:0x8a3fb8,wood:0x5a4a6e,stripes:[0xff8a1f,0x7a4fc0,0x6fd65a]},
 Winter:{bright:true,floor:['#6d92b2','#83a8c6','#c4dcec','#557da2'],felt:0x2c5a86,seat:0xd23f4c,wood:0xa06a40,stripes:[0xffffff,0xd23f4c,0x9fdcff]},
 'Deep Sea':{floor:['#12485e','#1d5f78','#7dfff0','#ffb45e'],felt:0x0c3a50,seat:0xff7f6a,wood:0xb98240,stripes:[0x7dfff0,0x2f9fc0,0xffb45e]},
 'Jungle Temple':{floor:['#8b8a66','#a3a27c','#6f8a4a','#c8c594'],felt:0x3f5a34,seat:0xe08a2e,wood:0x7a5a34,stripes:[0xffb03e,0x6fae4a,0x3f8f74]},
 'Wild West':{floor:['#8f5f38','#7c4f2c','#a5744a','#6a4224'],planks:true,felt:0x6a3524,seat:0xa8402c,wood:0x8a5a34,stripes:[0xffd27a,0xe0703c,0x8f3a2e]},
 'Tokyo Nights':{floor:['#25204a','#332c62','#ff5a8a','#48f0ff'],felt:0x2c1f4c,seat:0xe0342c,wood:0x6a3b2c,stripes:[0xff3f8f,0xe0342c,0x48c0ff]},
 'Candy Shop':{bright:true,floor:['#b98fa6','#ab7f97','#5aa5c8','#c9a548'],felt:0xff8fba,seat:0x5cc8f0,wood:0xe7b06a,stripes:[0xffffff,0x8fe0ff,0xffe07a]},
 Cosmic:{floor:['#1d1150','#2b1a70','#55fff3','#ff36eb'],felt:0x241260,seat:0x8a3cff,wood:0x4a2a9a,stripes:[0x55fff3,0xff36eb,0xfffc71]}
}
export const roomOf=theme=>rooms[theme.style??theme.name]??rooms.Neon

// ---- Painted surfaces. Four meters across. ----
export function stone(c,w,h,{floor:[base,second,a,b],planks},black){
 const r=chance(77);c.fillStyle=base;c.fillRect(0,0,w,h)
 if(planks)for(let j=0;j<16;j++)for(let x=-r()*400;x<w;){
   const long=260+r()*420;c.fillStyle=[base,second,a,b][Math.floor(r()*4)];c.globalAlpha=.75;c.fillRect(x,j*h/16,long,h/16);c.globalAlpha=.16;c.fillStyle='#2a1408'
   for(let i=0;i<16;i++)c.fillRect(x+r()*long,j*h/16+r()*h/16,40+r()*150,1.2)
   c.globalAlpha=.5;c.fillRect(x,j*h/16,2,h/16);c.fillRect(x,j*h/16,long,2);c.globalAlpha=1;x+=long
 }else{
   for(let i=0;i<1500;i++){
     const q=r(),x=r()*w,y=r()*h,s=2+r()*r()*13,turn=r()*3;c.fillStyle=q<.72?second:q<.86?a:b;c.globalAlpha=q<.72?.85:.55
     // Chips near an edge are painted on both sides, so the squares join up.
     for(const dx of x<16?[0,w]:x>w-16?[0,-w]:[0])for(const dy of y<16?[0,h]:y>h-16?[0,-h]:[0]){c.beginPath();for(let k=0;k<5;k++){const u=turn+k*1.257,v=s*(.55+.45*Math.sin(k*7+i));c.lineTo(x+dx+Math.cos(u)*v,y+dy+Math.sin(u)*v)}c.fill()}
   }
   c.globalAlpha=.28;c.fillStyle='#000';for(const q of [0,.5]){c.fillRect(q*w,0,3,h);c.fillRect(0,q*h,w,3)}c.globalAlpha=1
 }
 if(black){c.globalCompositeOperation='multiply';c.fillStyle='#5a3fd8';c.fillRect(0,0,w,h);c.globalCompositeOperation='source-over';for(let i=0;i<150;i++){c.fillStyle=['#55fff3','#ff36eb','#fffc71'][i%3];c.fillRect(r()*w,r()*h,3+r()*6,3+r()*6)}}
}
// The loud carpet every arcade seems to have.
export function carpet(c,w,h){
 c.fillStyle='#1b1040';c.fillRect(0,0,w,h);c.lineCap='round'
 const hues=['#ff3fa5','#25d9e8','#ffd23b','#8d5bff','#ff7b2e'],spot=(i,n)=>((i*n)%97)/97*w
 for(let i=0;i<46;i++){
   const x=spot(i+1,37),y=spot(i+1,61),r=10+i%4*5
   for(const [dx,dy] of [[0,0],[w,0],[-w,0],[0,h],[0,-h]]){
     c.save();c.translate(x+dx,y+dy);c.rotate(i*1.9);c.strokeStyle=c.fillStyle=hues[i%5];c.lineWidth=6;c.beginPath()
     if(i%4===0){c.moveTo(-r*1.6,0);c.bezierCurveTo(-r,-r*2,r,r*2,r*1.6,0);c.stroke()}
     else if(i%4===1){for(let k=0;k<10;k++){const a=k*pi/5,q=k%2?r*.45:r;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.fill()}
     else if(i%4===2){c.arc(0,0,r*.8,0,7);c.stroke()}
     else{c.moveTo(-r,r*.8);c.lineTo(r,r*.8);c.lineTo(0,-r);c.closePath();c.stroke()}
     c.restore()
   }
 }
}
export function checks(c,w,h){c.fillStyle='#f6ecd8';c.fillRect(0,0,w,h);c.fillStyle='#c22c36';for(const [x,y] of [[0,0],[1,1]])c.fillRect(x*w/2,y*h/2,w/2,h/2);c.fillStyle='#0002';for(const q of [0,.5]){c.fillRect(q*w,0,2,h);c.fillRect(0,q*h,w,2)}}

// ---- Light and shadow on the floor ----
export const shadow=(k,x,z,w,d,strength=.62)=>k.sheet(0xffffff,(u,v)=>[x+(u-.5)*w,.022,z+(v-.5)*d],8,8,{kind:'shade',to:0x3a3450,shade:(u,v)=>strength*Math.min(1,1.5*Math.sin(u*pi))*Math.min(1,1.5*Math.sin(v*pi))})
export const pool=(k,color,x,z,w,d,strength)=>k.sheet(0x000000,(u,v)=>[x+(u-.5)*w,.026,z+(v-.5)*d],8,8,{kind:'haze',to:color,shade:(u,v)=>strength*Math.sin(u*pi)*Math.sin(v*pi)})
// Light running down a wall that faces +z.
const wash=(k,color,x,y,w,h,strength)=>k.sheet(0x000000,(u,v)=>[x+(u-.5)*w,y-h*(1-v),.03],10,5,{kind:'haze',to:color,shade:(u,v)=>strength*v*v*Math.min(1,3*Math.sin(u*pi))})
// The curved edge of a room that opens onto the street. `s` is its side.
export function bay(s,x,z=street[1]-4.35){
 const list=[[s*W,z],[x+s*3.6,z]]
 for(const i of range(1,9)){const a=i/10*pi/2;list.push([x+s*3.6*(1-Math.sin(a)),z+3.6*(1-Math.cos(a))])}
 list.push([x,z+3.6],[x,deep]);return list
}

// ---- The shell ----
export function shell(k,theme,room){
 const {plaster,glowA,glowB}=theme,low=(deep+rugEdge)/2,long=deep-rugEdge,{wood,stripes}=room
 // Walls, darker toward the floor, with wood up to the hip.
 const wall=([at,turn],w)=>k.at(at,turn,1,q=>{
   q.sheet(plaster,(u,v)=>[(u-.5)*w,ceiling*v,0],1,4,{to:theme.body,shade:(u,v)=>.55*(1-v)**1.5})
   q.box(wood,[0,.5,.03],[w,1,.06]);q.box(wood,[0,1.03,.06],[w,.07,.12],{kind:'gloss'});q.box(ink,[0,.06,.045],[w,.12,.08])
   for(const x of range(-w/2+.6,w/2-.3,1.2))q.box(ink,[x,.55,.064],[.025,.82,.012])
   // Three stripes run around the whole room and tie it together.
   stripes.forEach((c,i)=>q.sheet(c,(u,v)=>{const x=(u-.5)*w,bend=w>20?.3*Math.sin(x*.21+.6):.3*Math.sin((turn>0?W:-W)*.21+.6)*(1-Math.abs(u-.5));return [x,6.42-i*.3+bend-.22*v,.035]},w>20?48:6,1))
   q.box(glowA,[0,ceiling-.1,.1],[w,.05,.05],{kind:'glow'});wash(q,glowA,0,ceiling,w,2.4,.2)
 })
 wall([[0,0,deep],pi],2*W);wall([[-W+.04,0,low],pi/2],long);wall([[W-.04,0,low],-pi/2],long)
 // The edge of the approach, and strips of light along the street.
 k.box(steel,[0,.012,rugEdge],[2*W,.03,.07],{kind:'gloss'})
 street.forEach((z,i)=>{const a=i?arcadeEdge:-W,b=i?snackEdge:W,c=i?glowB:glowA;k.box(ink,[(a+b)/2,.012,z],[b-a,.012,.16]);k.box(c,[(a+b)/2,.018,z],[b-a,.012,.05],{kind:'glow'});pool(k,c,(a+b)/2,z,b-a,1.1,.3)})
}
export const rings=[-17.16,-8.58,0,8.58,17.16]
export function roof(k,theme,room){
 const {plaster,glowA,glowB,body}=theme,edge=rugEdge-.07,mid=(deep+rugEdge)/2,long=deep-rugEdge
 k.box(body,[0,ceiling+.05,mid],[2*W,.1,long+.1],{to:body});k.box(plaster,[0,(beam+ceiling)/2+.05,edge],[2*W,ceiling-beam+.1,.16])
 k.box(room.wood,[0,beam-.03,edge],[2*W,.08,.24]);k.box(glowA,[0,beam+.05,edge-.1],[2*W,.035,.03],{kind:'glow'});k.box(glowB,[0,ceiling,edge-.1],[2*W,.035,.03],{kind:'glow'})
 // Beams, with small lamps between them over the back of the room.
 for(const x of range(-24.31,24.31,2.86))k.box(room.wood,[x,ceiling-.16,(deep+street[0])/2-.6],[.17,.32,deep-street[0]+1.2])
 for(const x of range(-22.88,22.88,2.86))for(const z of [9.4,12.7]){k.post(ink,[x,ceiling-.05,z],[.17,.17,.1],{n:14});k.post(warm,[x,ceiling-.11,z],[.13,.13,.02],{n:14,kind:'glow'})}
 // Big rings of light hang over the street.
 for(const x of rings){
   k.ring(warm,[x,5.35,4.95],[1.25,.055],{turn:[pi/2,0,0],n:40,m:6,kind:'glow'});k.ring(ink,[x,5.41,4.95],[1.25,.075],{turn:[pi/2,0,0],n:40,m:6})
   k.ring(x%2?glowA:glowB,[x,5.62,4.95],[.72,.03],{turn:[pi/2,0,0],n:32,m:5,kind:'glow'})
   for(const i of range(0,2)){const a=i*pi*2/3;k.pipe(ink,[[x,ceiling,4.95],[x+Math.cos(a)*1.25,5.42,4.95+Math.sin(a)*1.25]],.008,{smooth:false,n:3})}
 }
}
export function floorLight(k,{bright}){
 const q=bright?.45:1
 for(const x of rings)pool(k,0xffd9a0,x,4.95,6.4,5.4,.34*q)
 for(const x of range(-22.88,22.88,5.72))pool(k,0xffd9a0,x,11.4,5,5,.2*q)
}

// ---- Seats ----
// A low sofa with rounded ends that faces +z, with the shell in wood behind it.
export function settee(k,{seat,wood},glow){
 const a=1.62,front=.42,back=-.5,r=.46
 // The line that the backrest follows, from one end around to the other.
 const arm=front-back-r,arc=r*pi/2,flat=2*(a-r),all=2*(arm+arc)+flat
 const along=d=>{
   const m=d>all/2,q=m?all-d:d,s=m?-1:1
   if(q<arm)return [-s*a,front-q,-s,0]
   if(q<arm+arc){const u=(q-arm)/r;return [-s*(a-r+r*Math.cos(u)),back+r-r*Math.sin(u),-s*Math.cos(u),-Math.sin(u)]}
   return [-s*(a-r-(q-arm-arc)),back,0,-1]
 }
 const n=Math.round(all/.2)
 for(const i of range(0,n)){const [x,z,nx,nz]=along(all*i/n);k.ball(seat,[x-nx*.02,.82,z-nz*.02],[.128,.3,.12],{n:8,turn:[0,Math.atan2(nx,nz),0]})}
 // From behind: cloth above, and a low rim of wooden slats.
 k.sheet(seat,(u,v)=>{const [x,z,nx,nz]=along(all*u),q=.12-.03*v*v;return [x+nx*q,.56+.46*v,z+nz*q]},44,3)
 k.sheet(ink,(u,v)=>{const [x,z,nx,nz]=along(all*u);return [x+nx*.1,.12+.44*v,z+nz*.1]},44,1)
 const slats=Math.round(all/.13);for(const i of range(0,slats)){const [x,z,nx,nz]=along(all*i/slats);k.box(wood,[x+nx*.115,.35,z+nz*.115],[.075,.4,.03],{turn:[0,Math.atan2(nx,nz),0]})}
 k.pipe(wood,range(0,40).map(i=>{const [x,z,nx,nz]=along(all*i/40);return [x+nx*.05,1.05,z+nz*.05]}),.045,{n:7,smooth:false,steps:40,kind:'gloss'})
 k.pipe(glow,range(0,40).map(i=>{const [x,z,nx,nz]=along(all*i/40);return [x+nx*.135,.13,z+nz*.135]}),.018,{n:5,smooth:false,steps:40,kind:'glow'})
 // Cushions.
 const w=2*a-.16;for(const i of [-1,0,1])k.slab(seat,[[-w/6+.02,-.4],[w/6-.02,-.4],[w/6-.02,.42],[-w/6+.02,.42]],.2,[i*w/3,.565,0],{turn:[-pi/2,0,0],bevel:.045,round:3,kind:'gloss'})
 k.box(ink,[0,.24,-.02],[w-.1,.46,.72]);shadow(k,0,-.05,4.2,2,.7)
}
// A round one, with whatever the alley is known for growing out of it.
export function banquette(k,{seat,wood,felt},glow){
 k.lathe(ink,[[1.12,0],[1.12,.36]],[0,0,0],{n:32});k.lathe(seat,[[.8,.36],[1.36,.36],[1.45,.42],[1.45,.54],[1.38,.6],[.8,.61]],[0,0,0],{n:40,kind:'gloss'});k.ring(glow,[0,.33,0],[1.25,.02],{turn:[pi/2,0,0],n:40,m:5,kind:'glow'})
 for(const i of range(0,25)){const a=i/26*pi*2;k.ball(seat,[Math.cos(a)*.84,.86,Math.sin(a)*.84],[.118,.3,.12],{n:8,turn:[0,pi/2-a,0]})}
 k.lathe(wood,[[.8,.5],[.82,1.16],[.74,1.16],[.72,1.04],[0,1.04]],[0,0,0],{n:32,kind:'gloss'});k.lathe(felt,[[.72,1.05],[0,1.12]],[0,0,0],{n:20});shadow(k,0,0,4,4,.7)
}

// ---- What each alley grows ----
const bamboo=(k,x,z,h,r)=>{for(const i of range(0,Math.floor(h/.34)))k.post(i%2?0x7fb84a:0x6aa53e,[x,.17+i*.34,z],[.032,.036,.33],{n:7});for(let i=0;i<7;i++){const a=r()*6.3,y=h*(.45+.5*r());k.slab(0x8fd05a,[[0,0],[.05,.14],[0,.42],[-.05,.14]],.01,[x+Math.cos(a)*.05,y,z+Math.sin(a)*.05],{turn:[1.1,a,0]})}}
const cactus=(k,s,x=0,z=0)=>k.at([x,0,z],.5,s,c=>{const g=0x4f8a4a,h=0x86b86a;c.post(g,[0,.9,0],[.17,.2,1.8],{n:12,to:h});c.ball(h,[0,1.8,0],[.17],{n:9});both(q=>{const b=q>0?.75:1.05;c.pipe(g,[[0,b,0],[q*.45,b,0],[q*.5,b+.3,0],[q*.5,b+.75,0]],.11,{n:8,to:h});c.ball(h,[q*.5,b+.75,0],[.11],{n:8})});for(let i=0;i<5;i++)c.ball(0xff6f9f,[Math.cos(i*1.26)*.09,1.96,Math.sin(i*1.26)*.09],[.05,.035,.05],{n:6})})
const pumpkin=(k,x,y,z,s,face)=>k.at([x,y+.2*s,z],0,s,p=>{for(let i=0;i<9;i++)p.ball(0xe8701a,[Math.cos(i*.7)*.13,0,Math.sin(i*.7)*.13],[.15,.21,.15],{n:9,to:0xff9a3a});p.pipe(0x3f6b2a,[[0,.16,0],[.01,.26,0],[.06,.33,.02]],.025,{n:6});if(face)for(const f of [1,-1]){both(s=>p.slab(0xffd24a,[[-.05,-.04],[.05,-.04],[0,.06]],.02,[s*.09,.05,f*.255],{kind:'glow'}));p.slab(0xffd24a,[[-.12,0],[-.05,-.05],[.05,-.05],[.12,0],[.04,-.02],[-.04,-.02]],.02,[0,-.06,f*.262],{kind:'glow'})}})
const frond=(k,color,at,a,len,o={})=>k.pipe(color,range(0,6).map(i=>{const u=i/6;return [at[0]+Math.cos(a)*len*u,at[1]+.45*Math.sin(u*2.4)*len*.5-u*u*len*.55,at[2]+Math.sin(a)*len*u]}),.03,{n:5,...o})
const plants={
 Neon(k,big,t,r){
   const h=big?2.9:1.1,at=i=>[.35*Math.sin(i/6*1.3)*(big?1:.3),h*i/6,0],[x,y]=at(6),n=big?9:6
   k.pipe(t.glowB,range(0,6).map(at),big?.055:.03,{kind:'glow',n:7});if(big)for(const i of range(1,5)){const [a,b]=at(i);k.ring(0xffffff,[a,b,0],[.085,.02],{turn:[pi/2,0,0],n:12,m:4,kind:'glow'})}
   for(let i=0;i<n;i++)frond(k,i%2?0x59ff9a:t.glowA,[x,y,0],i/n*pi*2,(big?1.15:.5)+r()*.15,{kind:'glow'})
 },
 Diner(k,big){
   if(!big)return fern(k,1)
   k.lathe(0xffe3ee,[[.16,0],[.36,.06],[.14,.2],[.14,.32],[.34,.5],[.5,1.6],[.53,1.62],[.5,1.66]],[0,0,0],{n:26,kind:'gloss'});k.lathe(0xff8fb8,[[.3,.55],[.47,1.55],[0,1.6]],[0,0,0],{n:26,kind:'gloss'})
   for(const i of range(0,3))k.ball(0xffffff,[0,1.66+i*.17,0],[.47-i*.12,.17,.47-i*.12],{n:16,kind:'gloss'});k.ball(0xe0142c,[0,2.36,0],[.15],{n:14,kind:'gloss'});k.pipe(0x3f8a3a,[[0,2.48,0],[.04,2.64,0],[.14,2.72,0]],.016,{n:5})
   for(const i of range(0,9))k.post(i%2?0xe0342c:0xffffff,[.3+i*.022,1.5+i*.17,.05],[.05,.05,.172],{n:10,turn:[0,0,-.13],kind:'gloss'})
 },
 Space(k,big,t){
   if(!big){for(let i=0;i<5;i++){const a=i*1.26;k.pipe(0x3f9f8a,[[Math.cos(a)*.06,0,Math.sin(a)*.06],[Math.cos(a)*.16,.5,Math.sin(a)*.16],[Math.cos(a)*.3,.85+i%2*.25,Math.sin(a)*.3]],.022,{n:5});k.ball(i%2?t.glowA:t.glowB,[Math.cos(a)*.3,.92+i%2*.25,Math.sin(a)*.3],[.09],{kind:'glow',n:10})}return}
   k.lathe(0xf2f5ff,[[0,.5],[.28,.5],[.42,.9],[.45,1.5],[.38,2.1],[.2,2.65],[0,2.95]],[0,0,0],{n:26,kind:'gloss'});k.lathe(0xe0463c,[[.39,2.05],[.2,2.67],[0,2.98]],[0,0,0],{n:26,kind:'gloss'});k.lathe(0x3a4680,[[.22,.32],[.27,.52]],[0,0,0],{n:18});k.ball(0xffb04a,[0,.2,0],[.2,.3,.2],{kind:'glow',to:0xfff0a8,n:12})
   for(let i=0;i<4;i++)k.at([0,0,0],i*pi/2+.4,1,q=>q.slab(0xe0463c,[[.36,1.1],[.72,.55],[.78,.05],[.62,.2],[.3,.55]],.05,[0,0,0],{bevel:.015,kind:'gloss'}))
   both(s=>{k.ring(0xb9bfcc,[0,1.65,s*.43],[.16,.035],{n:22,kind:'gloss'});k.ball(t.glowA,[0,1.65,s*.42],[.15,.15,.04],{kind:'glow',n:14})})
 },
 Beach:(k,big)=>big?palm(k,[0,0,0],3.3,.35,5):palm(k,[0,0,0],1.1,.2,8),
 Haunted(k,big,t,r){
   if(!big){pumpkin(k,0,0,0,1.1,true);pumpkin(k,.16,.42,.04,.7,true);return}
   const bark=0x2d2438,branch=(a,b,w,left)=>{k.pipe(bark,[a,a.map((q,i)=>(q+b[i])/2+(r()-.5)*.14),b],w,{n:7,to:0x4a3c5c});if(left)for(const s of [-1,1]){const long=.45+.3*r(),u=r()*6.3;branch(b,[b[0]+s*long*Math.cos(u),b[1]+.3+.35*r(),b[2]+long*Math.sin(u)*s],w*.6,left-1)}}
   branch([0,0,0],[.12,1.25,0],.15,0);branch([.12,1.2,0],[-.35,1.95,.15],.1,2);branch([.12,1.2,0],[.6,1.8,-.1],.09,2);branch([.1,1.1,0],[.15,2.2,-.35],.08,2)
   for(const [x,z,s] of [[-.42,.3,1],[.4,.34,.8],[.05,-.45,1.1],[.5,-.15,.6]])pumpkin(k,x,0,z,s,true)
 },
 Winter(k,big,t){
   pine(k,0,0,0,big?3.3:1.25,true);if(!big)return
   for(const i of range(0,39)){const u=i/40,a=i*1.05,q=(1-u)*.92+.1;k.ball([0xffd76a,0xff6a6a,0x7fe9ff,0x9dff9a][i%4],[Math.cos(a)*q,.55+u*2.45,Math.sin(a)*q],[.05],{kind:'glow',n:7})}
   k.slab(0xffe27a,range(0,9).map(i=>{const a=i*pi/5+pi/2,q=i%2?.1:.24;return [Math.cos(a)*q,Math.sin(a)*q]}),.06,[0,3.5,0],{kind:'glow'})
 },
 'Deep Sea'(k,big,t,r){
   const s=big?1:.42;for(let i=0;i<(big?7:4);i++){const a=i*.95,c=[0xff6f7d,0xff9f43,0xe85fc4,0xffd15c][i%4],q=.42*s;for(let b=0;b<3;b++){const e=a+(b-1)*.5;k.pipe(c,[[Math.cos(a)*q*.6,0,Math.sin(a)*q*.6],[Math.cos(a)*q,.6*s,Math.sin(a)*q],[Math.cos(e)*q*1.7,(1.1+r()*.8)*s,Math.sin(e)*q*1.7]],.07*s,{n:7,to:0xfff0d8})}}
   const weed=big?6:3;for(let i=0;i<weed;i++){const a=i*1.1+.4,x=Math.cos(a)*.3*s,z=Math.sin(a)*.3*s,h=(big?2.6:1.15)*(.75+r()*.35);k.sheet(0x0f6b4a,(u,v)=>[x+(u-.5)*.26*(1-v*.6)+Math.sin(v*6+a)*.17,h*v,z+Math.cos(v*5+a)*.14],1,12,{to:0x5fd08a})}
   if(big){k.at([0,.1,.55],0,1,q=>{for(const i of range(-4,4))q.pipe(0xffc9d8,[[0,0,0],[i*.06,.2,.1],[i*.095,.42-.015*i*i,.02]],.045,{n:6,to:0xfff4f0});q.ball(0xffffff,[0,.12,.2],[.09],{kind:'glow',n:12})})}
 },
 'Jungle Temple'(k,big,t,r){if(big)both(s=>k.at([0,0,s*.12],s>0?0:pi,1.25,q=>idol(q,0x7d7f62,0xa9a87e,0x5f8a3a,t.glowA)));for(let i=0;i<(big?10:6);i++)leaf(k,[Math.cos(i*.63*(big?1:1.6))*(big?.6:.08),0,Math.sin(i*.63*(big?1:1.6))*(big?.45:.08)],big?1.25:1,pi/2-i*.63*(big?1:1.6),r)},
 'Wild West'(k,big){cactus(k,big?1.55:.6);if(big){cactus(k,.6,-.45,.25);k.rock(0xb06a3e,[.45,.12,.3],[.28,.2,.22],{to:0xe0a060});k.rock(0xb06a3e,[-.3,.1,-.4],[.3,.18,.24],{to:0xe0a060})}},
 'Tokyo Nights'(k,big,t,r){
   if(!big){for(const [x,z,h] of [[0,0,1.7],[.12,.08,1.35],[-.1,.1,1.5],[.02,-.13,1.2]])bamboo(k,x,z,h,r);return}
   const bark=0x5a3a30;k.pipe(bark,[[0,0,0],[.16,.6,.02],[-.04,1.2,0],[.12,1.75,0]],.14,{n:8,to:0x7a5244});const tips=[[-.85,2.2,.2],[.95,2.25,-.1],[.05,2.75,.1],[-.3,2.35,-.8],[.4,2.2,.8]]
   for(const [x,y,z] of tips){k.pipe(bark,[[.04,1.35,0],[x*.5,(y+1.4)/2+.1,z*.5],[x,y,z]],.06,{n:6});for(let i=0;i<9;i++)k.ball(i%3?0xffa6cc:0xffd6e8,[x+(r()-.5)*.95,y+(r()-.25)*.5,z+(r()-.5)*.95],[.24+r()*.13,.19+r()*.08,.24+r()*.13],{n:7})}
 },
 'Candy Shop'(k,big){
   if(!big){lolly(k,[0,0,0],.9,.3,0xff5d8f,0);return}
   lolly(k,[0,0,0],2.1,.62,0xff5d8f,.3);lolly(k,[-.42,0,.2],1.2,.4,0x8ee07a,.8);lolly(k,[.45,0,-.15],1.45,.44,0xffd84a,-.4);for(let i=0;i<9;i++)k.lathe([0xff5d8f,0x5fd8ff,0xffd84a,0x8ee07a,0xb98aff][i%5],[[.15,0],[.14,.1],[.1,.2],[0,.25]],[Math.cos(i*.7)*.52,.02,Math.sin(i*.7)*.52],{kind:'gloss',n:12})
 },
 Cosmic(k,big,t){
   if(!big)return plants.Neon(k,false,{glowA:0xfffc71,glowB:t.glowB},chance(3))
   k.post(ink,[0,.6,0],[.1,.34,1.2],{n:18,kind:'gloss'});k.ball(0x6a2bff,[0,1.95,0],[.68],{n:26,to:0xff5ad0,kind:'gloss'});for(const [q,c,b] of [[.95,t.glowA,.35],[1.1,0xfffc71,.35],[1.24,t.glowB,.35]])k.ring(c,[0,1.95,0],[q,.03],{turn:[pi/2+b,.2,0],n:48,m:5,kind:'glow'})
   for(let i=0;i<40;i++){const y=(i*37%79)/40-1,a=i*2.4,q=Math.sqrt(Math.max(0,1-y*y));k.ball([0xffffff,t.glowA,0xfffc71][i%3],[Math.cos(a)*q*.68,1.95+y*.68,Math.sin(a)*q*.68],[.022],{kind:'glow',n:5})}
 }
}
function fern(k,s){for(let i=0;i<14;i++){const a=i*2.4,len=(.55+i%3*.14)*s,up=.5+.5*(i%4)/3;k.sheet(i%2?0x2f9a54:0x46b868,(u,v)=>{const w=(v-.5)*.2*Math.sin(Math.min(1,u*1.1+.06)*pi)*s,d=len*u*.8;return [Math.cos(a)*d-Math.sin(a)*w,up*len*1.8*Math.sin(u*1.9)-Math.abs(w)*.4,Math.sin(a)*d+Math.cos(a)*w]},6,2,{to:0x8ed06a,shade:u=>u*.6})}}
export const grow=(k,theme,big)=>(plants[theme.style??theme.name]??plants.Neon)(k,big,theme,chance(big?19:7))
export function planter(k,theme,{seat,stripes},[x,z]){
 k.at([x,0,z],0,1,q=>{q.lathe(ink,[[0,.02],[.24,.02],[.25,.06]],[0,0,0],{n:20});q.lathe(stripes[1],[[.24,.05],[.36,.66],[.33,.68],[.31,.6],[0,.6]],[0,0,0],{n:24,kind:'gloss'});q.ring(stripes[0],[0,.52,0],[.345,.018],{turn:[pi/2,0,0],n:24,m:5,kind:'gloss'});shadow(q,0,0,1.3,1.3,.7);q.at([0,.6,0],0,1,p=>grow(p,theme,false))})
}

// ---- The front doors ----
// Everything here has its back to a wall at z = 0 and faces +z.
export const doorWide=6.2,doorHigh=3.5
export function entrance(k,theme,{wood}){
 const w=doorWide,h=doorHigh,frame=ink
 k.box(frame,[0,h+.06,.12],[w+.24,.16,.24],{kind:'gloss'});k.box(frame,[0,2.62,.12],[w,.09,.14],{kind:'gloss'});k.box(frame,[0,.05,.12],[w,.1,.16],{kind:'gloss'})
 for(const x of [-w/2-.05,-2.05,w/2+.05,2.05])k.box(frame,[x,h/2,.12],[.13,h,.2],{kind:'gloss'})
 both(s=>{
   // The two doors, with long steel handles.
   k.box(frame,[s*.045,1.32,.13],[.07,2.6,.12],{kind:'gloss'});k.box(frame,[s*1.95,1.32,.13],[.09,2.6,.12],{kind:'gloss'});k.box(frame,[s*1,.24,.13],[1.9,.34,.1],{kind:'gloss'})
   k.pipe(steel,[[s*.2,.75,.16],[s*.2,.75,.27],[s*.2,1.75,.27],[s*.2,1.75,.16]],.028,{n:8,smooth:false,kind:'gloss'})
   k.box(theme.glowA,[s*(w/2+.13),h/2,.17],[.03,h,.03],{kind:'glow'})
 })
 // Light on the glass.
 for(const [x,b] of [[-2.7,.35],[-1.2,.6],[.9,.45],[2.5,.5]])k.sheet(0x000000,(u,v)=>[x+(u-.5)*b+(v-.5)*.9,.45+2.1*v,.09],1,1,{kind:'haze',to:0xffffff,shade:()=>.24})
 // A canopy with bulbs under it.
 k.slab(wood,[[-w/2-.5,0],[w/2+.5,0],[w/2+.35,.34],[-w/2-.35,.34]],1.05,[0,h+.16,.55],{bevel:.03,kind:'gloss'});k.box(theme.glowB,[0,h+.2,1.09],[w+.9,.04,.03],{kind:'glow'})
 for(const x of range(-3,3))k.post(warm,[x,h+.135,.7],[.09,.09,.03],{n:12,kind:'glow'})
 k.box(ink,[0,.02,1.5],[3.6,.012,1.6]);k.box(theme.glowB,[0,.024,2.32],[3.6,.012,.03],{kind:'plain'});pool(k,warm,0,1.8,8,4.4,.4)
}
// Slats behind the scores and the friends board, so the three read as one.
export function fame(k,theme,{wood}){
 const from=-11.75,to=-3.98-.02,mid=(from+to)/2
 k.box(ink,[-mid,2.5,.07],[to-from,3.9,.05]);for(const x of range(from+.1,to-.05,.2))k.box(wood,[-x,2.5,.11],[.11,3.9,.05])
 k.box(theme.glowB,[-mid,4.47,.12],[to-from,.04,.06],{kind:'glow'});k.box(theme.glowB,[-mid,.53,.12],[to-from,.04,.06],{kind:'glow'});pool(k,theme.glowB,-mid,1.2,to-from,2.4,.25)
}

// Cloth, plants and paint that glow under the black light.
export const fluorescent=tone=>{
 const h={h:0,s:0,l:0}
 return tone&&((c,kind)=>kind==='glow'||kind==='haze'?tone(c,kind):(c.getHSL(h),c.setHSL(h.h,Math.min(1,h.s*1.35),h.l*.95)))
}
