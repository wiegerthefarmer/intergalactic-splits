// The building around the lanes. The lanes, dividers and masking units are the
// same everywhere, and each theme raises its own hall around them.
import * as T from 'three'
import {kit,finishes} from './kit.js'
import {chase} from './marquee.js'
import {texture} from './paint.js'
import {laneSpacing as S,sides,near,lanes,hallWide as W,hallBack,hallFront,beam,maskZ,maskLow,maskTop,returnLines} from './plan.js'

const pi=Math.PI,range=(a,b,by=1)=>Array.from({length:Math.floor((b-a)/by+1.001)},(_,i)=>a+i*by)
const both=make=>{make(-1);make(1)}
// Scattered the same way every time.
const chance=seed=>()=>(seed=seed*16807%2147483647)/2147483647
const steel=0xaab2c6,dividers=range(-sides,sides-1).map(i=>(i+.5)*S)
const barrel=(low,rise)=>x=>low+rise*Math.sqrt(Math.max(0,1-(x/W)**2))
// Pins lie `deckZ` deep under the masks. Everything here is seen from the lanes.
function lanesAndMasks(k,mid,t,style){
 const {body,dark,glowA,glowB,machine,deck=0xfff1d0}=t,mask=t.mask??body
 for(const lane of lanes){
   const x=lane*S,glow=lane?glowB:glowA,far=Math.abs(lane)>near
   k.box(dark,[x,.006,0],[2.84,.012,.095],{kind:'plain'})
   if(!lane)k.box(glowA,[0,.012,.06],[2.8,.009,.018],{kind:'glow'})
   both(s=>k.sheet(dark,(u,v)=>[x+s*(.995+.275*u),-.004-.105*Math.sin(pi*u),-21.6*v],far?3:6,1,{kind:'gloss',to:body,shade:u=>u,flip:s>0}))
   // Light over the pins, and the glow it leaves on the back of the bay.
   k.sheet(0x000000,(u,v)=>[x+(u-.5)*2.4,.02+1.05*v,-21.95],1,3,{kind:'haze',to:deck,shade:(u,v)=>.1+.42*v*v})
   const m=lane?k:mid
   m.box(deck,[x,maskLow+.015,maskZ-.2],[1.9,.03,.06],{kind:'glow'})
   m.box(mask,[x,maskLow+.25,maskZ],[2.85,.5,.16],{kind:'gloss'})
   both(s=>m.box(mask,[x+s*1.36,(maskLow+maskTop)/2+.2,maskZ],[.14,maskTop-maskLow-.4,.17],{kind:'gloss'}))
   m.box(mask,[x,maskTop-.07,maskZ],[2.86,.16,.24],{kind:'gloss'})
   m.box(glow,[x,maskLow+.012,maskZ+.085],[2.8,.024,.02],{kind:'glow'});m.box(lane?glowA:glowB,[x,maskLow+.515,maskZ+.085],[2.56,.022,.02],{kind:'glow'})
   m.box(glowB,[x,maskTop+.015,maskZ+.11],[2.86,.026,.03],{kind:'glow'})
   // The window: a softly lit magazine with the pins going round in it.
   m.sheet(mask,(u,v)=>[x+(u-.5)*2.62,maskLow+.5+(maskTop-maskLow-.62)*v,far?maskZ:maskZ-1.95],6,4,{kind:'plain',to:t.store??glowB,shade:(u,v)=>(.08+.42*(1-v)**1.6)*(1-(2*u-1)**2*.75)})
   m.box(dark,[x,maskLow+.5,maskZ-1],[2.7,.03,1.95],{kind:'plain'})
   if(!far)m.sheet(0x000000,(u,v)=>[x-1.1+u*.5+v*.5,maskLow+.54+(maskTop-maskLow-.7)*v,maskZ+.05],1,1,{kind:'haze',to:0xffffff,shade:()=>.035})
   style.mask?.(m,x,lane)
 }
 for(const x of [...dividers,-(sides+.5)*S,(sides+.5)*S]){
   const line=x/S,track=line===.5||returnLines.includes(line),inner=Math.abs(line)===.5
   k.box(body,[x,-.01,-10.8],[.3,.2,21.6],{kind:'gloss'})
   if(track){
     // The way back for the balls: two rails, ending in a hatch at the foul line.
     k.box(dark,[x,.095,-9.95],[.2,.02,19.5],{kind:'plain'})
     both(s=>{k.box(steel,[x+s*.082,.125,-9.95],[.022,.035,19.5],{kind:'gloss'});k.box(inner?glowA:glowB,[x+s*.135,.098,-10.8],[.018,.014,21.6],{kind:'glow'})})
     k.at([x,.09,-.28],0,1,h=>{
       h.sheet(machine??body,(u,v)=>[Math.cos(u*pi)*.235,Math.sin(u*pi)*.43*(1-.75*v*v),-.24+v*.62],12,5,{kind:'gloss'})
       h.pipe(inner?glowA:glowB,range(0,12).map(i=>[Math.cos(i*pi/12)*.24,Math.sin(i*pi/12)*.435,-.25]),.013,{kind:'glow',smooth:false,n:5})
       h.sheet(0x05040a,(u,v)=>[(u-.5)*.44,.4*v*Math.sin(Math.max(.05,u)*pi),-.12],8,1,{kind:'plain'})
     })
   }else{k.box(machine??body,[x,.1,-10.8],[.12,.05,21.6],{kind:'gloss'});both(s=>k.box(inner?glowA:glowB,[x+s*.11,.098,-10.8],[.026,.014,21.6],{kind:'glow'}))}
   // The walls between the pin decks.
   k.box(body,[x,.5,-20.98],[.35,1.1,2.86],{kind:'gloss'});k.box(inner?glowA:glowB,[x,.52,maskZ+.045],[.05,.94,.014],{kind:'glow'})
 }
 both(s=>k.box(mask,[s*((sides+.5)*S+W)/2,maskTop/2,maskZ],[W-(sides+.5)*S,maskTop,.16],{kind:'gloss'}))
 k.box(dark,[0,maskTop+.01,-21.15],[54,.04,3.1],{kind:'plain'});k.box(dark,[0,1.3,-22.6],[56,2.75,.1],{kind:'plain'})
 // A padded curtain stops the balls.
 k.sheet(dark,(u,v)=>[(u-.5)*2*W,1.1*v,-22.2+.07*Math.sin(u*pi*17*9)],17*18,1,{to:body,shade:(u,v)=>.5+.5*Math.sin(u*pi*17*9)})
}
// Rafters that follow a roof line.
const rib=(k,color,roof,z,r,drop=0,o={})=>{const n=o.points??26;k.pipe(color,range(0,n).map(i=>{const x=(i/n*2-1)*(W-.05);return [x,roof(x)-drop,z]}),r,{smooth:false,steps:n,...o})}
const vault=(k,color,roof,to,o={})=>k.sheet(color,(u,v)=>{const x=(u*2-1)*W;return [x,roof(x),hallFront+(hallBack-hallFront)*v]},32,1,{to,shade:u=>Math.sin(u*pi),...o})
// The wall between the roof and the opening of the lobby. Near the sides the
// roof is lower than the opening, and the wall is seen from the lobby instead.
const gable=(k,color,roof,to=color)=>k.sheet(color,(u,v)=>{const x=(u*2-1)*W;return [x,beam+(roof(x)-beam)*v,hallFront]},36,1,{to})
const walls=(k,color,top,to=color,o={})=>both(s=>k.sheet(color,(u,v)=>[s*W,top*v,hallFront+(hallBack-hallFront)*u],1,3,{to,...o}))
// Open sky. `high` is the color at the top of the picture on the back wall.
const openAir=(k,low,high,top=15)=>{
 both(s=>k.sheet(low,(u,v)=>[s*(W+1.4),top*v,14-37*u],1,8,{kind:'plain',to:high,shade:(u,v)=>v*top/8.9}))
 k.sheet(high,(u,v)=>[(u-.5)*60,top,14-38*v],1,1,{kind:'plain'});k.sheet(high,(u,v)=>[(u-.5)*60,8.4+(top-8.4)*v,hallBack-.05],1,1,{kind:'plain'})
}
// A wire with something hanging from it every so often.
function swag(k,from,to,sag,n,wire,hang){
 const at=i=>{const u=i/n;return from.map((a,j)=>a+(to[j]-a)*u-(j===1?sag*4*u*(1-u):0))}
 k.pipe(wire,range(0,n).map(at),.012,{smooth:false,steps:n,n:3})
 for(let i=1;i<n;i++)hang(at(i),i)
}
function truss(k,color,z,y,w=2*W){
 for(const [dy,dz] of [[0,-.17],[0,.17],[.3,0]])k.box(color,[0,y+dy,z+dz],[w,.05,.05],{kind:'gloss'})
 const n=Math.round(w/.8);for(let i=0;i<n;i++)both(s=>k.box(color,[-w/2+(i+.5)*w/n,y+.15,z+s*.085],[.03,.42,.03],{kind:'gloss',turn:[s*.5,0,i%2?.85:-.85]}))
}
const cone=(k,color,at,r,h,strength,o={})=>k.sheet(0x000000,(u,v)=>{const a=u*pi*2,q=r*(.12+.88*(1-v));return [at[0]+Math.cos(a)*q,at[1]-h*(1-v),at[2]+Math.sin(a)*q]},14,3,{kind:'haze',to:color,shade:(u,v)=>strength*v*v,...o})
export function palm(k,[x,y,z],h,lean,seed){
 const r=chance(seed),top=[x+lean*h*.32,y+h,z];k.pipe(0x8a5c36,[[x,y,z],[x+lean*h*.05,y+h*.45,z],top],.15,{n:7,to:0xb08048})
 for(let i=0;i<9;i++){
   const a=i/9*pi*2+r()*.4,len=1.9+r()*.7
   k.sheet(i%2?0x1f8a4c:0x37b35c,(u,v)=>{const w=(v-.5)*.62*Math.sin(Math.min(1,u*1.15+.08)*pi),d=len*u;return [top[0]+Math.cos(a)*d-Math.sin(a)*w,top[1]+.5*Math.sin(u*2)-u*u*1.5-Math.abs(w)*.5,top[2]+Math.sin(a)*d+Math.cos(a)*w]},7,2,{to:0x8ed06a,shade:u=>u*.6})
 }
 for(let i=0;i<3;i++)k.ball(0x5a3518,[top[0]+Math.cos(i*2.1)*.17,top[1]-.12,top[2]+Math.sin(i*2.1)*.17],[.13],{n:8})
}
export function pine(k,x,y,z,h,snow){for(let i=0;i<4;i++){const r=h*(.3-i*.055);k.post(0x1d5a4a,[x,y+h*(.24+i*.2),z],[.01,r,h*.36],{n:9,to:0x2f7d62});if(snow)k.post(0xf4fbff,[x,y+h*(.3+i*.2),z],[.01,r*.62,h*.25],{n:9})}k.post(0x5a3a22,[x,y+h*.05,z],[.09,.12,h*.14],{n:6})}
// Letters on a sign. The text is painted once per building.
function sign(text,{font='sign',color='#fff',halo=color,back,wide=512,tall=160,size=110,down=false}){
 return texture(wide,tall,c=>{
   if(back){c.fillStyle=back;c.fillRect(0,0,wide,tall)}
   c.font=size+'px '+font;c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.shadowColor=halo
   const put=(s,x,y)=>{for(const blur of [30,12,0]){c.shadowBlur=blur;c.fillText(s,x,y)}}
   if(down)[...text].forEach((s,i)=>put(s,wide/2,tall*(i+.55)/text.length));else put(text,wide/2,tall*.53)
 })
}

const styles={
 // A vaulted hall of light tubes.
 Neon(k,t){
   const roof=barrel(3,6.4);vault(k,t.body,roof,0x0b0820);gable(k,t.plaster,roof,t.body);walls(k,0x2b1440,roof(W),t.plaster)
   range(-22,5,4.5).forEach((z,i)=>{rib(k,0x251a48,roof,z,.17,.1,{kind:'gloss'});rib(k,i%2?t.glowA:t.glowB,roof,z,.04,.33,{kind:'glow'})})
   dividers.forEach((x,i)=>{for(const z of [-7,-12.4,-17.8]){k.box(0x231a40,[x,5.72,z],[.62,.12,4.9],{kind:'gloss'});k.box(i%2?t.glowA:t.glowB,[x,5.64,z],[.17,.05,4.6],{kind:'glow'});both(s=>k.box(0x231a40,[x,6.8,z+s*2],[.02,2.2,.02]))}})
   // Equalizer bars and chevrons along the walls.
   both(s=>{for(const z of range(-20,4,4.5)){
     for(let i=0;i<7;i++){const h=.5+1.5*Math.abs(Math.sin(i*1.7+z));k.box(i%2?t.glowA:t.glowB,[s*(W-.06),.5+h/2,z-1.2+i*.4],[.03,h,.2],{kind:'glow',to:0x3a1670})}
     k.pipe(t.glowA,[[s*(W-.1),3.4,z-1],[s*(W-.1),2.9,z],[s*(W-.1),3.4,z+1]],.035,{kind:'glow',smooth:false})
   }})
   // A stepped frame around the sunset.
   for(const [r,c] of [[0,t.glowB],[.55,t.glowA]])k.pipe(c,[[-13.6-r,2.7,-22.3],[-13.6-r,6.4+r*.4,-22.3],[-10.8,8.6+r,-22.3],[10.8,8.6+r,-22.3],[13.6+r,6.4+r*.4,-22.3],[13.6+r,2.7,-22.3]],.05,{kind:'glow',smooth:false})
 },
 // Chrome, cream and cherry red, with rows of globe lamps.
 Diner(k,t,x){
   const roof=x=>Math.abs(x)<17?7.4:Math.abs(x)<21?6.7:6
   const cream=0xfbeed2,red=0xc93a34,aqua=0x7fd8c8
   k.box(cream,[0,7.5,-8.3],[34,.2,29]);both(s=>{k.box(aqua,[s*19,6.8,-8.3],[4,.2,29]);k.box(cream,[s*23.4,6.1,-8.3],[4.9,.2,29]);k.box(red,[s*17,7.1,-8.3],[.12,.72,29]);k.box(red,[s*21,6.4,-8.3],[.12,.72,29]);k.box(0xffd9a0,[s*17.2,6.94,-8.3],[.16,.05,29],{kind:'glow'});k.box(0xffd9a0,[s*21.2,6.24,-8.3],[.16,.05,29],{kind:'glow'})})
   gable(k,cream,roof);walls(k,cream,6,cream)
   both(s=>{
     for(const [y,h,c] of [[.95,.1,steel],[1.9,.07,steel],[2.05,.07,steel],[4.9,.1,steel]])k.box(c,[s*(W-.05),y,-8.4],[.08,h,29],{kind:'gloss'})
     k.box(red,[s*(W-.03),5.5,-8.4],[.06,1.1,29]);k.box(red,[s*(W-.03),1.45,-8.4],[.05,.9,29])
     for(let i=0;i<58;i++)for(let j=0;j<2;j++)k.box((i+j)%2?0x2b2430:cream,[s*(W-.04),.24+j*.45,5.85-i*.5],[.06,.44,.49])
     for(const z of range(-20,4,6)){k.ring(steel,[s*(W-.08),3.4,z],[.86,.1],{turn:[0,pi/2,0],kind:'gloss'});k.post(0x9fe8ff,[s*(W-.05),3.4,z],[.8,.8,.04],{turn:[0,0,pi/2],n:24,kind:'plain',to:0x4aa7d8})}
     // Jukeboxes against the wall.
     for(const z of [-17,-11])k.at([s*(W-.5),0,z],-s*pi/2,1.15,j=>{
       const arch=(r,h)=>[[r,0],...range(0,12).map(i=>[Math.cos(i*pi/12)*r,h+Math.sin(i*pi/12)*r]),[-r,0]]
       j.slab(0x7a1f1c,arch(.55,1.2),.6,[0,0,0],{kind:'gloss',bevel:.04});j.slab(0xffe2a0,arch(.34,1.2),.04,[0,0,.31],{kind:'glow',to:0xff7a4a})
       for(const [r,c] of [[.5,0xffb340],[.42,0x5ff0d8]])j.pipe(c,arch(r,1.2).map(([x,y])=>[x,y+.05,.31]),.03,{kind:'glow',smooth:false})
       j.box(0x2b2430,[0,.5,.32],[.6,.5,.03]);for(let i=0;i<4;i++)j.box(steel,[0,.34+i*.11,.34],[.56,.03,.02],{kind:'gloss'})
     })
   })
   dividers.forEach((x,i)=>{for(const z of i%2?[-9,-18]:[-13.5,-22+.9]){k.box(steel,[x,6.9,z],[.02,1.6,.02]);k.post(red,[x,6.06,z],[.07,.24,.2],{kind:'gloss',n:16});k.ball(0xfff0cc,[x,5.86,z],[.2],{kind:'glow',n:12})}})
   for(const y of [2.9,3.08])k.box(steel,[0,y,-22.45],[2*W,.07,.1],{kind:'gloss'})
   // Two big arrows full of bulbs point at the pins. Each bulb has its turn, from the top down.
   const arrow=[[-.5,1.3,0],[-.5,.9,1],[-.5,.5,2],[-.5,.1,3],[-.5,-.3,4],[-.5,-.7,5],[-1,-.15,4],[0,-.15,4]]
   both(s=>k.at([s*15.4,4.9,-21.9],0,1,a=>{
     a.slab(red,[[-.9*s,1.5],[-.1*s,1.5],[-.1*s,.1],[.55*s,.1],[-.5*s,-1.3],[-1.55*s,.1],[-.9*s,.1]].map(([x,y])=>[x,y]),.2,[0,0,0],{kind:'gloss',bevel:.03})
     for(const [x,y] of arrow)a.ball(0x7a4a1c,[x*s,y,.14],[.08],{n:8})
   }))
   const lamps=x.swarm(arrow.length*2,q=>q.ball(0xffffff,[0,0,0],[.09],{kind:'glow',n:8}),()=>0xffe9a8)
   x.tick((time,still)=>lamps((i,o)=>{const [a,b,k]=arrow[i>>1],s=i%2?1:-1;o.position.set(s*(15.4+a+x.wide()),4.9+b,-21.76);o.scale.setScalar(Math.max(.01,chase(time,k%3,still)))}))
 },
 // A station with hexagonal frames and open space on both sides.
 Space(k,t,x){
   const roof=x=>Math.min(8.3,4+(W-Math.abs(x))*.68),shell=0x39457c,r=chance(9)
   const hex=[[-W,-.1],[-W,4],[-19.4,8.3],[19.4,8.3],[W,4],[W,-.1]]
   k.sheet(0x1a2348,(u,v)=>[(u-.5)*38.8,8.35,hallFront+(hallBack-hallFront)*v],1,1);gable(k,shell,roof,0x1b2450)
   both(s=>{k.sheet(0x02030d,(u,v)=>[s*(W+2.5),-1+13*v,14-37*u],1,2,{kind:'plain',to:0x14123f});k.box(shell,[s*W,.5,-8.4],[.3,1.1,29],{kind:'gloss'});k.box(t.glowA,[s*(W-.17),1.08,-8.4],[.04,.05,29],{kind:'glow'})
     for(let i=0;i<190;i++){const q=.02+r()*.045;k.box(i%7?0xffffff:0x9fdcff,[s*(W+2.3),1+r()*10.5,14-r()*37],[.02,q,q],{kind:'glow'})}})
   range(-21.4,4.6,5.2).forEach((z,i)=>{k.pipe(shell,hex.map(([a,b])=>[a,b,z]),.3,{smooth:false,n:6,kind:'gloss',to:0x55649f});k.pipe(i%2?t.glowB:t.glowA,hex.map(([a,b])=>[a*.982,Math.min(b,8.05),z]),.045,{smooth:false,n:5,kind:'glow'})})
   for(const q of range(-15,15,5)){k.box(0x55649f,[q,8.1,-8.3],[1.1,.3,29],{kind:'gloss'});k.box(q%10?t.glowA:0xffffff,[q,7.93,-8.3],[.3,.05,28],{kind:'glow'})}
   truss(k,0x8a97c8,-10,6.15,38);truss(k,0x8a97c8,-18,6.15,38)
   for(const z of [-10,-18])for(const q of range(-16,16,4)){k.post(0x2a335f,[q,5.98,z],[.13,.2,.3],{kind:'gloss'});k.post(q%8?t.glowA:t.glowB,[q,5.81,z],[.17,.17,.03],{kind:'glow'});cone(k,q%8?t.glowA:t.glowB,[q,5.8,z],.9,4,.16)}
   // A model of the solar system over the lanes, and two visitors.
   const orbit=x.group(0,6.1,-15.4),o=x.build(o=>{o.ball(0xf08a4b,[-12.6,0,-3],[1.05],{n:20,to:0xffe0a8});for(const [a,c] of [[1.55,0xffd9a4],[1.78,0xd9a0ff],[1.95,0x8fe9ff]])o.ring(c,[-12.6,0,-3],[a,.045],{turn:[1.25,.25,0],n:40});o.ball(0x3aa8d8,[12.4,.4,-3],[.75],{n:18,to:0xd8fbff});o.ball(0xc9ccd6,[14.2,.9,-2.4],[.24],{n:10})});orbit.add(...o)
   const saucers=[0,1].map(i=>{const g=x.group(0,5,-14);g.add(...x.build(u=>{u.lathe(0xb8c6ee,[[0,-.14],[.32,-.12],[.8,0],[.32,.12],[0,.14]],[0,0,0],{kind:'gloss',n:22});u.ball(i?0xa678ff:0x7dffb0,[0,.12,0],[.32,.27,.32],{kind:'glow',n:12});for(let q=0;q<8;q++)u.ball(0xffe27a,[Math.cos(q*pi/4)*.62,-.05,Math.sin(q*pi/4)*.62],[.05],{kind:'glow',n:6})}));return g})
   x.tick(time=>saucers.forEach((g,i)=>{const a=time*.22+i*pi;g.position.set(Math.cos(a)*(9+i*2),5.2+.35*Math.sin(time*1.1+i),-15+Math.sin(a)*4);g.rotation.set(.12*Math.sin(time),time*1.4,.12*Math.cos(time*1.3))}))
 },
 // A pavilion on the sand, open to the sky and the sea.
 Beach(k,t,x){
   openAir(k,0xbfeaf2,0x2f9fe0);const wood=0xa87442,light=0xd2a06a
   both(s=>{k.sheet(0x18a7bd,(u,v)=>[s*(W+1.35),.4+1.5*v,14-37*u],1,2,{kind:'plain',to:0x66dcd4});k.sheet(0xffe2a6,(u,v)=>[s*(24.6+1.9*u),.02+.35*u,6-29*v],2,1);
     for(const z of range(-20,5,5))k.post(wood,[s*25,3.4,z],[.15,.19,6.8],{n:9,to:light})
     k.pipe(wood,[[s*25,1.05,6],[s*25,1.05,-20]],.06,{smooth:false});k.pipe(0xf4e7c8,[[s*25,.6,6],[s*25,.6,-20]],.035,{smooth:false})
     // Boards leaning on the fence.
     ;[[-16.5,0xff7a5c,0xfff1a8],[-14.8,0x35c4c9,0xffffff],[-3,0xffc64f,0xff5a5f]].forEach(([z,a,b])=>k.at([s*24.75,0,z],-s*pi/2,1,q=>{q.ball(a,[0,1.35,0],[.33,1.35,.06],{n:14,turn:[-.12,0,0]});q.box(b,[0,1.35,.055],[.07,2.3,.02],{turn:[-.12,0,0]})}))
     palm(k,[s*21.6,0,-21.2],6.1,-s,5);palm(k,[s*17.6,2.4,-22],4.4,s,8);palm(k,[s*25.4,0,-8],6.6,-s,11);palm(k,[s*25.5,0,2],6,-s*.7,3)
   })
   // Beams, thatch and strings of lamps.
   for(const z of [-5,-13,-21]){k.pipe(wood,[[-25,6.75,z],[25,6.75,z]],.15,{smooth:false,n:8,to:light});for(const q of dividers)k.box(light,[q,6.95,z],[.12,.12,.9])}
   for(const q of dividers)if(Math.round(q/S-.5)%4===0)k.pipe(light,[[q,6.98,1],[q,6.98,-21.6]],.09,{smooth:false,n:7})
   for(const [z0,z1] of [[-5,-13],[-13,-21]])for(let i=-3;i<3;i++)swag(k,[i*7.2,6.6,z0],[(i+1)*7.2,6.6,z1],1,10,0x4a3322,(q,n)=>k.ball([0xfff1a8,0xff9a6a,0x7df0e0][n%3],[q[0],q[1]-.09,q[2]],[.085],{kind:'glow',n:8}))
 },
 // A gothic nave with chandeliers and pumpkins.
 Haunted(k,t,x){
   const roof=q=>3+6.6*(1-Math.abs(q/W)**1.5)**.9,stone=0x4b4468,pale=0x6d648c;vault(k,0x1a1730,roof,0x0d0b18);gable(k,stone,roof,0x241f3c);walls(k,0x211d38,roof(W),stone)
   range(-22,5,4.5).forEach(z=>{rib(k,pale,roof,z,.2,.08,{points:28,n:6});both(s=>{k.post(stone,[s*(W-.3),1.6,z],[.34,.42,3.2],{n:8,to:pale});k.box(pale,[s*(W-.3),3.1,z],[.9,.22,.9])})})
   k.pipe(pale,[[0,roof(0)-.1,6],[0,roof(0)-.1,-22.6]],.22,{smooth:false,n:6})
   // A pointed arch in front of the moon.
   const arch=(w,h,low)=>range(0,18).map(i=>{const u=i/9-1;return [u*w,low+h*(1-Math.abs(u)**1.6)**.8]})
   for(const [w,h,r,z,c] of [[13,6.7,.32,-22.1,stone],[12.45,6.2,.12,-21.9,pale]])k.pipe(c,[[-w,maskTop,z],...arch(w,h,3.2).map(([a,b])=>[a,b,z]),[w,maskTop,z]],r,{smooth:false,n:7,steps:60})
   both(s=>{for(const q of [13,18.8,24.3])k.post(stone,[s*q,4.6,-22],[.3,.42,4],{n:9,to:pale});for(const q of [15.9,21.55])k.pipe(stone,arch(2.7,2.2,4.2).map(([a,b])=>[s*q+a,b,-22]),.17,{smooth:false,n:6})
     // Stained glass.
     for(const z of range(-19.7,3,4.5)){
       const w=.95,o=[[-w,0],[-w,1.7],[-w*.7,2.5],[0,3.15],[w*.7,2.5],[w,1.7],[w,0]]
       k.at([s*(W-.12),1.25,z],-s*pi/2,1,g=>{g.slab(0x0b0912,o.map(([a,b])=>[a*1.12,b*1.06-.08]),.08)
         ;[[-.5,.45,0xff7a1a],[.5,.45,0x7dff6a],[-.5,1.3,0xa04bff],[.5,1.3,0xff7a1a],[0,2.25,0xffd24a]].forEach(([a,b,c])=>g.slab(c,[[-.4,-.36],[.4,-.36],[.4,.3],[0,.46],[-.4,.3]],.03,[a,b,.06],{kind:'glow',to:0x35124e}))})
     }})
   for(const [a,z] of [[-10,-12],[0,-9],[10,-12],[-5,-18],[5,-18],[-16,-17.5],[16,-17.5]]){
     k.box(0x15121f,[a,7.4,z],[.035,3,.035]);k.ring(0x2a2438,[a,5.8,z],[.85,.05],{turn:[pi/2,0,0],kind:'gloss'});k.ring(0x2a2438,[a,6.25,z],[.42,.04],{turn:[pi/2,0,0],kind:'gloss'})
     for(let i=0;i<8;i++){const u=i*pi/4,p=[a+Math.cos(u)*.85,5.95,z+Math.sin(u)*.85];k.post(0xf2e6c4,p,[.045,.05,.24],{n:7});k.ball(0xffb648,[p[0],6.15,p[2]],[.045,.09,.045],{kind:'glow',n:7})}
   }
   const bats=range(0,8).map(()=>{const g=x.group(),wing=w=>{const m=x.build(b=>b.slab(0x120d1e,[[0,.05],[.2,.16],[.52,.12],[.42,-.02],[.3,-.05],[.2,-.12],[.1,-.08],[0,-.1]].map(([a,c])=>[a*w,c]),.012,[0,0,0],{turn:[-pi/2,0,0]}));const h=new T.Group();h.add(...m);g.add(h);return h};return [g,wing(-1),wing(1)]})
   x.tick(time=>bats.forEach(([g,a,b],i)=>{const u=time*(.32+i*.03)+i*1.9;g.position.set(Math.cos(u)*(7+i),5.3+Math.sin(time*.9+i*2)*.8,-14+Math.sin(u)*6);g.rotation.y=-u;const f=Math.sin(time*13+i)*.8;a.rotation.z=-f;b.rotation.z=f}))
 },
 // A log lodge in the snow.
 Winter(k,t){
   const roof=q=>9.6-Math.abs(q)*.2,log=0x8a5a36,pale=0xb67e4c;vault(k,0x274a70,roof,0x3f6d99,{shade:u=>1-Math.abs(u*2-1)});gable(k,log,roof,pale)
   both(s=>{for(let i=0;i<11;i++)k.pipe(i%2?log:0x9b6840,[[s*(W-.05),.22+i*.42,6],[s*(W-.05),.22+i*.42,-22.6]],.23,{smooth:false,n:7})
     for(const z of range(-18,3,7)){k.box(0xffd98a,[s*(W-.32),2.5,z],[.05,1.3,1.7],{kind:'glow',to:0xffa84a});for(const q of [-.9,0,.9])k.box(0xe6d2b4,[s*(W-.36),2.5,z+q],[.06,1.5,.1]);for(const q of [-.7,0,.7])k.box(0xe6d2b4,[s*(W-.36),2.5+q,z],[.06,.09,1.9]);k.ball(0xffffff,[s*(W-.4),1.83,z],[.16,.1,1],{n:8})}
     for(const z of range(-20,5,3))k.ball(0xf3faff,[s*(W-.1),0,z],[.85,.4+.2*Math.sin(z*3),1.9],{n:9})
     pine(k,s*22.6,0,-21.2,6.6,true);pine(k,s*18.9,2.2,-22.1,4.2,true);pine(k,s*15.6,2.4,-22.3,3.4,true);pine(k,s*24.6,0,-15,4.6,true)
   })
   range(-21.6,5,5.3).forEach((z,i)=>{both(s=>k.pipe(log,[[0,roof(0)-.2,z],[s*W,roof(W)-.2,z]],.24,{smooth:false,n:7,to:pale}));k.pipe(pale,[[-20,5.7,z],[20,5.7,z]],.17,{smooth:false,n:7});k.box(0xffffff,[0,5.88,z],[40,.08,.3]);k.pipe(log,[[0,5.7,z],[0,9.3,z]],.15,{smooth:false,n:6})
     const r=chance(i*31+7);for(let q=-19;q<19;q+=.9){const h=.18+r()*.5;k.post(0xd6f3ff,[q+r()*.5,5.55-h/2,z],[.05,.004,h],{n:5,kind:'gloss'})}
     swag(k,[-20,5.4,z+.25],[0,5.4,z+.25],.35,22,0x274a70,(q,n)=>k.ball([0xffd76a,0xff6a6a,0x7fe9ff,0x9dff9a][n%4],q,[.07],{kind:'glow',n:7}));swag(k,[0,5.4,z+.25],[20,5.4,z+.25],.35,22,0x274a70,(q,n)=>k.ball([0xffd76a,0xff6a6a,0x7fe9ff,0x9dff9a][n%4],q,[.07],{kind:'glow',n:7}))})
 },
 // A black light club: trusses, moving beams and a mirror ball.
 Cosmic(k,t,x){
   const roof=barrel(3,6.2),r=chance(4);vault(k,0x130a34,roof,0x07041a);gable(k,0x2a1366,roof,0x130a34);walls(k,0x1d0f4d,roof(W),0x35157a)
   for(let i=0;i<340;i++){const q=(r()*2-1)*24,z=5-r()*27,s=.02+r()*.05;k.ball([0xffffff,0x59fff4,0xff36eb][i%3],[q,roof(q)-.06,z],[s],{kind:'glow',n:5})}
   for(const z of [-4,-11,-18])truss(k,0x9a8ad8,z,6.05,44)
   both(s=>{for(const z of range(-21,4,3)){const c=[t.glowA,t.glowB,0xfffc71][Math.abs(z/3)%3|0];k.pipe(c,[[s*(W-.08),.8,z],[s*(W-.08),3.1,z+1.25],[s*(W-.08),.8,z+2.5],[s*(W-.08),.8,z]],.04,{kind:'glow',smooth:false})}})
   for(const [r0,c] of [[7.4,t.glowB],[7.9,t.glowA],[8.4,0xfffc71]])k.pipe(c,range(0,24).map(i=>[Math.cos(i*pi/24)*r0*1.6,2.7+Math.sin(i*pi/24)*r0*.72,-22.35]),.045,{kind:'glow',smooth:false})
   lightShow(x,t,[-4,-11,-18])
 },
 // A glass tunnel under the sea.
 'Deep Sea'(k,t,x){
   const roof=barrel(2.4,6.9),brass=0xc58b3c,r=chance(17)
   vault(k,0x0a5a80,roof,0x1c93b4,{kind:'plain',shade:u=>Math.sin(u*pi)**2});walls(k,0x06384f,roof(W),0x0a5a80,{kind:'plain'});gable(k,0x0c4a63,roof,0x0a6a8c)
   range(-22,5,4.5).forEach(z=>{rib(k,brass,roof,z,.15,.12,{kind:'gloss'});for(const q of range(-24,24,4))k.ball(0xf0c070,[q,roof(q)-.29,z],[.07],{n:7,kind:'gloss'})})
   for(const q of [-20,-12,0,12,20])k.pipe(brass,[[q,roof(q)-.1,6],[q,roof(q)-.1,-22.6]],.08,{smooth:false,n:6,kind:'gloss'})
   // Sunlight from the surface.
   for(let i=0;i<9;i++){const q=-20+i*5+r()*2,z=-9-r()*11;k.sheet(0x000000,(u,v)=>[q+(u-.5)*(1.6+2.4*(1-v))-(1-v)*2.4,roof(q)*v,z],2,4,{kind:'haze',to:0x9af6ff,shade:(u,v)=>.26*v*v*(u>.4&&u<.6?1:0)})}
   const reef=(a,y,z,s)=>k.at([a,y,z],r()*6,s,q=>{q.rock(0x3a6a72,[0,.1,0],[.9,.5,.7],{to:0x6fa39a});for(let i=0;i<6;i++){const c=[0xff6f7d,0xff9f43,0xe85fc4,0xffd15c][i%4],u=i*1.05;if(i%3)q.pipe(c,[[Math.cos(u)*.35,.2,Math.sin(u)*.3],[Math.cos(u)*.5,.8,Math.sin(u)*.35],[Math.cos(u)*.75,1.2+r()*.5,Math.sin(u)*.5]],.09,{n:6,to:0xfff0d8});else q.ball(c,[Math.cos(u)*.5,.55,Math.sin(u)*.4],[.33,.28,.33],{n:9})}})
   const kelp=(a,y,z,h)=>k.sheet(0x0f6b4a,(u,v)=>[a+(u-.5)*.36*(1-v*.6)+Math.sin(v*7+a)*.24,y+h*v,z+Math.cos(v*5+a)*.15],1,12,{to:0x5fd08a})
   both(s=>{for(const [q,z,c] of [[24.6,-20.5,1.5],[24.9,-13,1.2],[25,-6,1],[25,1,1.2]])reef(s*q,0,z,c);for(const q of [13.5,17.4,21.6])reef(s*q,maskTop,-21.4,1.15);for(let i=0;i<26;i++)kelp(s*(24.9+r()*.7),0,5-r()*27,2+r()*2.6);for(let i=0;i<9;i++)kelp(s*(14+i*1.25),maskTop,-22-r()*.3,1.7+r()*2.4)})
   // Jellyfish lamps, and shoals that swim over the lanes.
   const jellies=range(0,8).map(i=>{const g=x.group(-20+i*5,5.2,-12-(i*37%9));g.add(...x.build(j=>{const c=[0xff7ad9,0x7dfff0,0xb79aff][i%3];j.lathe(c,[[0,.34],[.2,.3],[.34,.14],[.38,0],[.3,.03]],[0,0,0],{kind:'glow',to:0xffffff,n:14});for(let q=0;q<7;q++){const u=q*.9;j.pipe(c,[[Math.cos(u)*.22,0,Math.sin(u)*.22],[Math.cos(u)*.27,-.4,Math.sin(u)*.2],[Math.cos(u)*.18,-.95,Math.sin(u)*.24]],.012,{kind:'glow',n:3,to:0x1a5a7a})}cone(j,c,[0,0,0],1,3.2,.12)}));return g})
   const fish=x.swarm(54,f=>{f.ball(0xffffff,[0,0,0],[.09,.13,.24],{n:8});f.slab(0xffffff,[[0,0],[-.13,.14],[-.13,-.14]],.02,[0,0,-.22],{turn:[0,-pi/2,0]});f.slab(0xffffff,[[.08,0],[-.08,.12],[-.1,0]],.015,[0,.11,0],{turn:[0,-pi/2,0]})},i=>[0xffb02e,0x5ff0ff,0xff6f7d][i/18|0])
   x.tick(time=>{jellies.forEach((g,i)=>{const b=Math.sin(time*1.6+i*1.3);g.position.y=5.1+Math.sin(time*.4+i*2)*.5;g.scale.set(1+b*.09,1-b*.13,1+b*.09)})
     fish((i,o)=>{const s=i/18|0,u=time*(.16+s*.03)+s*2.1+(i%18)*.035,w=Math.sin(i*12.9)*.9,h=Math.sin(i*7.3)*.55,R=11+s*3.4;o.position.set(Math.cos(u)*(R+w),5+s*.45+h+Math.sin(time+i)*.08,-13+Math.sin(u)*(5+w*.4));o.rotation.set(0,Math.atan2(-Math.sin(u)*R,Math.cos(u)*5)+Math.sin(time*9+i)*.12,0)})})
 },
 // Old stones, vines and torches.
 'Jungle Temple'(k,t,x){
   const stone=0x7d7f62,pale=0xa9a87e,moss=0x5f8a3a,r=chance(23);openAir(k,0xc4e2a4,0x4fa08a,13)
   const blocks=(a,y,z,w,h,d)=>{for(let j=0;j<Math.round(h/.62);j++){const q=r()*.06;k.box(j%3?stone:pale,[a+q,y+(j+.5)*.62,z],[w-q,.59,d-q],{to:j%2?pale:0x8b8c6a})}}
   for(const s of [-1,1]){
     for(const q of [13.2,20.6]){blocks(s*q,maskTop,-21.7,1.35,4.4,1.2);k.box(pale,[s*q,7.25,-21.7],[1.9,.4,1.6]);k.ring(moss,[s*q,maskTop+2.2,-21.7],[.86,.09],{turn:[pi/2,.1,0],n:12})}
     for(const z of range(-18,4,5.5)){blocks(s*25.1,0,z,1.1,5.6,1.2);k.box(pale,[s*25,5.8,z],[1.7,.4,1.7])}
     k.box(stone,[s*25.5,6.2,-7],[1.4,.5,27]);for(const z of range(-15.3,2,5.5))k.at([s*25.6,0,z],-s*pi/2,1.5,h=>idol(h,stone,pale,moss,t.glowA))
     for(let i=0;i<13;i++)leaf(k,[s*(24.6+r()*.8),0,5-i*2.1],1.6+r()*1.3,s*(pi/2+(r()-.5)*1.8),r)
     for(let i=0;i<7;i++)leaf(k,[s*(14.7+i*1.55),maskTop,-21.9],1.6+r()*1.1,(r()-.5)*2,r)
   }
   // The lintel, with vines hanging down.
   for(const q of range(-19.6,19.6,2.8))k.box(r()<.5?stone:pale,[q,7.75,-21.7],[2.72,.72,1.5],{to:pale});for(const q of range(-12,12,3)){k.ring(pale,[q,7.75,-20.92],[.24,.06],{n:4});k.ball(t.glowA,[q,7.75,-20.92],[.07],{kind:'glow',n:6})}
   k.at([0,8.1,-21.4],0,1.5,h=>idol(h,stone,pale,moss,t.glowA))
   const vine=(a,y,z,h)=>{k.pipe(0x3f7a34,range(0,6).map(i=>[a+Math.sin(i*1.3+a)*.12,y-h*i/6,z]),.028,{n:4,to:0x6fae4a});for(let i=1;i<h*3;i++)k.slab(i%2?0x57a044:0x7cc25a,[[0,0],[.1,.12],[0,.3],[-.1,.12]],.012,[a+Math.sin(i+a)*.14,y-i/3,z+.03],{turn:[.4,0,i*2.4]})}
   for(let i=0;i<34;i++){const q=-20+i*1.21+r()*.6;vine(q,7.5,-20.9,.6+r()*2.2*(Math.abs(q)>5?1:.35))}
   for(let i=0;i<20;i++){const q=-19+i*2;vine(q,8.4,-8-r()*8,1.6+r()*1.6)}
   for(let i=0;i<5;i++){const q=-15+i*7.5;k.sheet(0x000000,(u,v)=>[q+(u-.5)*2.2-(1-v)*3,8.8*v,-12-(i%2)*4],2,4,{kind:'haze',to:0xf4ffb0,shade:(u,v)=>.2*v*v*(u>.4&&u<.6?1:0)})}
   const flames=[];both(s=>{for(const [q,y,z] of [[13.2,4.5,-20.8],[20.6,4.5,-20.8],[24.3,2.6,-12.5],[24.3,2.6,-1.5]]){k.post(0x4a3322,[s*q,y,z],[.13,.05,.6],{n:8});k.post(0x2a2018,[s*q,y+.3,z],[.2,.13,.12],{n:9});const g=x.group(s*q,y+.36,z);g.add(...x.build(f=>{f.ball(0xff7a1e,[0,.2,0],[.17,.34,.17],{kind:'glow',to:0xffe07a,n:9});f.ball(0xffe9a0,[0,.12,0],[.09,.2,.09],{kind:'glow',n:7});f.ball(0x000000,[0,.2,0],[.9,.9,.9],{kind:'haze',n:10});}));flames.push(g)}})
   x.tick(time=>flames.forEach((g,i)=>{const f=Math.sin(time*11+i*2)*.5+Math.sin(time*17+i)*.5;g.scale.set(1+f*.1,1+f*.18,1+f*.1);g.rotation.z=f*.07}))
 },
 // The main street at sundown.
 'Wild West'(k,t,x){
   openAir(k,0xffb26a,0x5b3d86);const wood=0x8a5a34,pale=0xc08a52,dusk=0x5d3a26,r=chance(41)
   const cactus=(a,y,z,s)=>k.at([a,y,z],r()*3,s,c=>{const g=0x4f8a4a,h=0x86b86a;c.post(g,[0,.9,0],[.17,.2,1.8],{n:9,to:h});c.ball(h,[0,1.8,0],[.17],{n:8});both(q=>{const b=q>0?.75:1.05;c.pipe(g,[[0,b,0],[q*.45,b,0],[q*.5,b+.3,0],[q*.5,b+.75,0]],.11,{n:7,to:h});c.ball(h,[q*.5,b+.75,0],[.11],{n:7})})})
   const wheel=(c,at,q,o={})=>{c.ring(dusk,at,[q,q*.1],{n:20,m:5,...o});c.ball(dusk,at,[q*.18],{n:7});for(let i=0;i<4;i++)c.box(pale,at,[q*1.9,q*.09,q*.07],{turn:[0,0,i*pi/4]})}
   const front=(s,z,w,h,color,name,step)=>k.at([s*(W+.9),0,z],-s*pi/2,1,b=>{
     for(let i=0;i<w/.42;i++)b.box(i%2?color:new T.Color(color).multiplyScalar(.86).getHex(),[-w/2+.21+i*.42,h/2,0],[.4,h,.5])
     if(step)b.slab(color,[[-w/2,0],[-w/2,.5],[-w/4,.5],[-w/4,1],[w/4,1],[w/4,.5],[w/2,.5],[w/2,0]],.5,[0,h,0]);else b.box(dusk,[0,h+.1,.05],[w+.3,.24,.7])
     both(q=>{b.box(0xffc56a,[q*w*.29,h*.72,.27],[.8,1,.03],{kind:'glow',to:0xff9a3c});for(const e of [-.42,0,.42])b.box(dusk,[q*w*.29+e,h*.72,.3],[.07,1.1,.04]);b.box(0xffc56a,[q*w*.3,1.5,.27],[1,1.1,.03],{kind:'glow',to:0xff9a3c})
       b.slab(pale,[[0,0],[.42,0],[.42,1],[.2,1.12],[0,1]],.06,[q>0?.02:-.44,.55,.32])})
     b.box(dusk,[0,1.2,.26],[1.1,2.4,.02]);b.box(wood,[0,2.75,.95],[w,.1,1.6],{turn:[.12,0,0]});both(q=>b.box(wood,[q*(w/2-.15),1.35,1.6],[.13,2.7,.13]))
     x.plate(sign(name,{color:'#fff0c8',halo:'#0000',back:'#5a2f1c'}),b,[0,h*.47+1.1,.3],[w*.62,.75])
   })
   both(s=>{front(s,-15.5,6.4,4.4,0x9a4e34,s<0?'SALOON':'BANK',true);front(s,-8.6,5.6,3.9,0x6f7f6a,s<0?'HOTEL':'SHERIFF',false);front(s,-2.2,6.2,4.6,0xb07a3e,s<0?'STABLES':'TRADING',true)
     k.sheet(0xe0a060,(u,v)=>[s*(24.5+2.4*u),.02+.06*u,6-29*v],1,1);cactus(s*24.4,0,-19.8,1.7);cactus(s*22.4,maskTop,-21.8,1.3);cactus(s*17.2,maskTop,-22,1);k.rock(0xb06a3e,[s*19.6,maskTop,-22],[1.4,.8,.7],{to:0xe0a060});k.rock(0xb06a3e,[s*15.4,maskTop,-22.1],[.9,.5,.5],{to:0xe0a060})
     // The ranch gate.
     k.post(wood,[s*13,4.9,-21.6],[.2,.26,4.8],{n:8,to:pale});k.box(wood,[s*13,6.4,-21.6],[1.5,.16,.2],{turn:[0,0,s*.7]})})
   k.pipe(pale,[[-14.6,7.3,-21.6],[0,7.45,-21.6],[14.6,7.3,-21.6]],.24,{n:8,to:wood});both(s=>k.at([s*9,7.3,-21.3],0,1,c=>wheel(c,[0,0,0],.75)))
   k.at([0,7.55,-21.2],0,1.5,c=>{c.ball(0xf2e6cc,[0,0,0],[.26,.3,.16],{n:10});c.ball(0xf2e6cc,[0,-.3,.04],[.15,.26,.11],{n:9});both(s=>{c.ball(0x2a1a12,[s*.1,.02,.14],[.05,.06,.03],{n:7});c.pipe(0xe8d6b0,[[s*.2,.1,0],[s*.6,.12,0],[s*.95,.4,0],[s*1,.72,0]],.055,{n:7,to:0x5a3a28})})})
   for(const [z,y] of [[-6,6.4],[-12,6.2],[-18,6.2]])for(const [a,b] of [[-24,-8],[-8,8],[8,24]])swag(k,[a,y,z],[b,y,z],.8,8,dusk,q=>{k.box(0x2a1a12,[q[0],q[1]-.04,q[2]],[.16,.05,.16]);k.post(0xffc56a,[q[0],q[1]-.19,q[2]],[.08,.1,.22],{kind:'glow',to:0xff9a3c,n:8});k.box(0x2a1a12,[q[0],q[1]-.33,q[2]],[.2,.05,.2])})
   const weeds=[0,1].map(i=>{const g=x.group(0,maskTop+.42,-21);g.add(...x.build(b=>{for(let q=0;q<8;q++)b.ring(q%2?0xb58a4a:0x8a6432,[0,0,0],[.34+q*.012,.012],{turn:[q*.8,q*1.3,q*.4],n:12,m:3})}));return g})
   x.tick(time=>weeds.forEach((g,i)=>{const u=((time*.045+i*.5)%1)*56-28;g.position.x=u;g.position.y=maskTop+.36+Math.abs(Math.sin(u*1.3))*.4;g.rotation.set(0,0,-u*2.4)}))
 },
 // Rooftops, paper lanterns and a red gate.
 'Tokyo Nights'(k,t,x){
   openAir(k,0x5b2280,0x080820);const red=0xe0342c,ink=0x17152c,r=chance(57)
   // The gate in front of the skyline.
   both(s=>{k.post(red,[s*12.4,5.2,-21.7],[.36,.44,5.4],{n:14,kind:'gloss'});k.post(ink,[s*12.4,2.95,-21.7],[.5,.52,.6],{n:14,kind:'gloss'})})
   k.box(red,[0,6.6,-21.7],[27,.42,.5],{kind:'gloss'});k.box(red,[0,7.25,-21.7],[.8,.95,.3],{kind:'gloss'});k.sheet(red,(u,v)=>{const a=(u*2-1);return [a*15.6,7.72+.75*a*a*a*a+.5*v,-21.4]},18,1,{kind:'gloss'})
   k.pipe(ink,range(0,18).map(i=>{const a=i/9-1;return [a*16,8.24+.8*a**4,-21.6]}),.24,{n:6,smooth:false,kind:'gloss'})
   const words=[['ボウル','#ff4f9a'],['ストライク','#48f0ff'],['ラーメン','#ffb52e'],['カラオケ','#b57bff'],['ゲーム','#7dff8a'],['スペア','#ff5a4a']]
   both(s=>{
     for(let i=0;i<8;i++){
       const h=4+r()*6,w=2.6+r()*1.3,z=5.2-i*3.7,a=s*(W+1.1+r()*.7);k.box([0x1c1a3a,0x24204a,0x171a34][i%3],[a,h/2,z],[1.6,h,w],{to:0x35306a})
       for(let y=1;y<h-.4;y+=.62)for(let q=-w/2+.4;q<w/2-.2;q+=.55)if(r()<.55)k.box(r()<.7?0xffd98a:0x8fe6ff,[a-s*.82,y,z+q],[.03,.22,.2],{kind:r()<.2?'glow':'plain',to:0xb8783a})
       const [text,color]=words[(i+(s>0?3:0))%6],tall=.62*text.length;k.box(ink,[s*(W-.15),1.7+tall/2,z+w/2-.3],[1,tall+.2,.18],{kind:'gloss'})
       both(f=>x.plate(sign(text,{font:'sans-serif',color:'#fff',halo:color,back:'#120c26',wide:128,tall:128*text.length,size:96,down:true}),k,[s*(W-.15),1.7+tall/2,z+w/2-.3+f*.1],[.86,tall],f>0?0:pi,true))
     }
     for(let i=0;i<5;i++){const h=2.4+r()*3.4,a=s*(15.6+i*2.1);k.box(i%2?0x1c1a3a:0x2a2458,[a,maskTop+h/2,-22.4],[1.9,h,.4]);for(let y=.4;y<h-.2;y+=.5)for(const q of [-.6,-.2,.2,.6])if(r()<.55)k.box(r()<.75?0xffc873:0xff7ad0,[a+q,maskTop+y,-22.18],[.15,.17,.02],{kind:r()<.25?'glow':'plain'})}
   })
   for(const [z,y] of [[-6.5,6.2],[-12,6],[-17.5,5.8]])for(const [a,b] of [[-24,-8],[-8,8],[8,24]])swag(k,[a,y,z],[b,y,z],.7,7,ink,(q,i)=>{const c=i%2?0xe03a26:0xf0b860;k.lathe(c,[[.08,-.3],[.22,-.2],[.27,0],[.22,.2],[.08,.3]],[q[0],q[1]-.36,q[2]],{kind:'glow',n:12,to:i%2?0xff8a4a:0xffe6a8});both(e=>k.post(ink,[q[0],q[1]-.36+e*.31,q[2]],[.09,.09,.05],{n:9}))})
 },
 // Icing, gumdrops and candy canes.
 'Candy Shop'(k,t,x){
   const roof=barrel(4,5),r=chance(71),sweets=[0xff5d8f,0x5fd8ff,0xffd84a,0x8ee07a,0xb98aff,0xff9a4a];vault(k,0xffc4dc,roof,0xfff0f6);gable(k,0xff9cc4,roof,0xffd6e6)
   // Striped canes are made of short pieces in turn.
   const cane=(list,q)=>{const c=new T.CatmullRomCurve3(list.map(p=>new T.Vector3(...p))),n=Math.round(c.getLength()/.34);for(let i=0;i<n;i++)k.pipe(i%2?0xff3f62:0xffffff,[i/n,(i+.5)/n,(i+1)/n].map(u=>c.getPointAt(u).toArray()),q,{n:9,steps:2,kind:'gloss'})}
   both(s=>{cane([[s*13.4,maskTop-.2,-21.8],[s*13.4,6.2,-21.8],[s*12.4,7.7,-21.8],[s*10.9,7.8,-21.8],[s*10.3,6.9,-21.8]],.3);cane([[s*22,maskTop-.2,-21.8],[s*22,4.9,-21.8],[s*21.1,6,-21.8],[s*19.9,5.9,-21.8],[s*19.6,5.2,-21.8]],.24)
     // Wafer walls with piped edges.
     for(let i=0;i<21;i++)for(let j=0;j<4;j++)k.box((i+j)%2?0xe7b06a:0xd99a52,[s*(W-.05),.5+j,5.4-i*1.4],[.16,.94,1.34],{to:0xf2c886})
     for(const z of range(-20,4,3))k.ball(sweets[Math.abs(z)%6|0],[s*(W-.15),4.2,z],[.34,.34,.34],{n:10,kind:'gloss'});for(let i=0;i<50;i++)k.ball(0xffffff,[s*(W-.12),4.0+.06*Math.sin(i),5.9-i*.58],[.2,.24+.12*Math.abs(Math.sin(i*1.7)),.32],{n:7,kind:'gloss'})
     for(const z of range(-19,3,4.4))lolly(k,[s*24.9,0,z],2.7,.62,sweets[Math.abs(z*7)%6|0],s*-1.2);lolly(k,[s*16.9,maskTop,-21.7],2,.75,0xb98aff,0);lolly(k,[s*18.4,maskTop,-22],1.3,.5,0xff9a4a,0);lolly(k,[s*24.1,maskTop,-21.7],2.2,.7,0x5fd8ff,0)
   })
   range(-21,4,5).forEach(z=>rib(k,0xffffff,roof,z,.17,.1,{kind:'gloss'}))
   for(let i=0;i<420;i++){const q=(r()*2-1)*24,z=5-r()*27;k.box(sweets[i%6],[q,roof(q)-.05,z],[.34,.06,.09],{turn:[0,r()*3,0]})}
   // Wrapped sweets on strings, with a light inside.
   dividers.forEach((a,i)=>{for(const z of i%2?[-10,-19]:[-14.5]){const y=5.7+(i*7%5)*.1,c=sweets[(i+z*2|0)%6+(((i+z*2|0)%6)<0?6:0)];k.box(0xffffff,[a,(y+roof(a))/2,z],[.015,roof(a)-y,.015]);k.ball(c,[a,y,z],[.24,.24,.24],{kind:'glow',n:12,to:0xffffff});both(s=>k.post(c,[a+s*.33,y,z],[.17,.03,.24],{turn:[0,0,s*-pi/2],n:7,kind:'gloss'}))}})
 }
}
export function leaf(k,[x,y,z],len,a,r){
 const q=r()<.5?0x2f8a44:0x47a552
 for(let i=-1;i<=1;i++){const b=a+i*.6;k.sheet(q,(u,v)=>{const w=(v-.5)*.55*Math.sin(Math.min(1,u*1.1+.05)*pi)*len*.55,d=len*(.75*u);return [x+Math.sin(b)*d+Math.cos(b)*w,y+len*(1.25*u-.85*u*u)-Math.abs(w)*.3,z+Math.cos(b)*d-Math.sin(b)*w]},6,2,{to:0x9ad46a,shade:u=>u*.55})}
}
export function lolly(k,[x,y,z],h,r,color,ry){
 k.post(0xffffff,[x,y+h/2,z],[.05,.05,h],{n:8,kind:'gloss'})
 k.at([x,y+h+r*.8,z],ry,1,c=>{c.post(color,[0,0,0],[r,r,.16],{turn:[pi/2,0,0],n:26,kind:'gloss'});both(s=>c.pipe(0xffffff,range(0,34).map(i=>{const a=i*.42,q=r*.95*i/34;return [Math.cos(a)*q,Math.sin(a)*q,s*.085]}),.035,{n:4,smooth:false,steps:34}))})
}
export function idol(k,stone,pale,moss,glow){
 k.box(stone,[0,.75,0],[1.3,1.5,.7],{to:pale});k.box(pale,[0,1.62,0],[1.6,.3,.85]);k.box(stone,[0,1.86,0],[1.1,.24,.7]);k.box(pale,[0,.62,.42],[.26,.5,.24]);k.box(0x2a2a1c,[0,.2,.36],[.8,.2,.03]);for(let i=-2;i<=2;i++)k.box(pale,[i*.16,.24,.38],[.1,.12,.04])
 both(s=>{k.box(0x2a2a1c,[s*.36,.98,.35],[.38,.28,.03]);k.ball(glow,[s*.36,.98,.37],[.08],{kind:'glow',n:8});k.box(pale,[s*.36,1.2,.4],[.46,.12,.16],{turn:[0,0,s*-.15]});k.ring(pale,[s*.78,.6,0],[.17,.06],{turn:[0,pi/2,0],n:10})})
 k.box(moss,[0,1.8,.1],[1.63,.07,.88])
}
// Beams that sweep the room, and a mirror ball. Used wherever the black light is on.
function lightShow(x,t,rows){
 const colors=[t.glowA,t.glowB,0xfffc71,0x9a6bff],spots=rows.flatMap((z,j)=>range(-15,15,6).map(a=>[a+j*1.5,z]))
 const lamps=x.swarm(spots.length,b=>b.box(0x8a84a8,[0,0,0],[.22,.3,.22],{kind:'gloss'}),()=>0xffffff),lights=x.swarm(spots.length,b=>{b.post(0xffffff,[0,-.17,0],[.09,.09,.02],{kind:'glow',n:12});cone(b,0xffffff,[0,-.17,0],1.05,6.4,.62)},i=>colors[i%4],true)
 const ball=x.group(0,5.35,-12.5);ball.add(...x.build(b=>{b.rock(0xdfe6ff,[0,0,0],[.6],{kind:'gloss'});b.box(0x15101f,[0,1.6,0],[.02,2.2,.02]);const r=chance(5);for(let i=0;i<90;i++){const y=r()*2-1,a=r()*6.3,q=Math.sqrt(1-y*y);b.box([0xffffff,t.glowA,t.glowB][i%3],[Math.cos(a)*q*.585,y*.585,Math.sin(a)*q*.585],[.06,.06,.06],{kind:'glow',turn:[a,y,0]})}}))
 x.tick((time,still)=>{const u=still?0:time,aim=(i,o)=>{const [a,z]=spots[i];o.position.set(a,5.95,z);o.rotation.set(.45+.35*Math.sin(u*.7+i*.8),0,.62*Math.sin(u*.5+i*1.3))};ball.rotation.y=u*.6;lamps(aim);lights(aim)});x.beam(lights.parts.haze)
}
// What sits on top of the masking units.
const toppers={
 Beach:(k,x)=>{for(let i=0;i<19;i++)k.post(i%2?0xe2c078:0xc99c50,[x-1.35+i*.15,maskTop-.12,maskZ+.17],[.05,.1,.42+.1*Math.sin(i*2)],{n:4,turn:[.22,0,(i%3-1)*.06]});k.box(0xb98a48,[x,maskTop+.1,maskZ+.1],[2.86,.1,.3])},
 Haunted:(k,x)=>{for(let i=0;i<5;i++)k.box(0x4b4468,[x-1.14+i*.57,maskTop+.17,maskZ],[.32,.3,.26],{to:0x6d648c});k.at([x+1.43,maskTop+.2,maskZ+.05],0,1,p=>{for(let i=0;i<7;i++)p.ball(0xe8701a,[Math.cos(i*.9)*.1,0,Math.sin(i*.9)*.1],[.15,.2,.15],{n:8});p.post(0x3f6b2a,[0,.24,0],[.02,.04,.12],{n:5});both(s=>p.slab(0xffd24a,[[-.05,-.04],[.05,-.04],[0,.06]],.02,[s*.09,.05,.235],{kind:'glow'}));p.box(0xffd24a,[0,-.07,.23],[.22,.045,.02],{kind:'glow'})})},
 Winter:(k,x)=>{for(let i=0;i<8;i++)k.ball(0xffffff,[x-1.25+i*.36,maskTop+.08,maskZ+.02],[.27,.13+.05*Math.sin(i*2+x),.22],{n:8});for(let i=0;i<13;i++){const h=.12+.16*Math.abs(Math.sin(i*2.3+x));k.post(0xd6f3ff,[x-1.3+i*.21,maskTop-.12-h/2,maskZ+.13],[.035,.003,h],{n:5,kind:'gloss'})}},
 Diner:(k,x)=>{for(const y of [.1,.18,.26])k.box(steel,[x,maskTop+y,maskZ],[2.86,.05,.2-y*.3],{kind:'gloss'})},
 Space:(k,x)=>{both(s=>k.slab(0x55649f,[[0,0],[.5,0],[.3,.26],[0,.26]],.2,[x+(s>0?.9:-1.4),maskTop+.02,maskZ],{kind:'gloss'}));k.post(0x8a97c8,[x+1.43,maskTop+.25,maskZ],[.01,.03,.5],{n:6});k.ball(0xff5a5a,[x+1.43,maskTop+.52,maskZ],[.045],{kind:'glow',n:7})},
 'Deep Sea':(k,x,lane)=>{k.ring(0xc58b3c,[x+1.43,maskTop+.18,maskZ+.05],[.24,.06],{n:18,kind:'gloss'});k.ball(0x9af6ff,[x+1.43,maskTop+.18,maskZ+.05],[.2,.2,.05],{kind:'glow',to:0x1c93b4,n:12});for(let i=0;i<4;i++)k.pipe([0xff6f7d,0xff9f43,0xe85fc4,0xffd15c][(i+lane+8)%4],[[x-.9+i*.55,maskTop,maskZ],[x-.95+i*.55,maskTop+.2,maskZ],[x-.85+i*.55+.1*Math.sin(i*3+lane),maskTop+.34+.08*(i%2),maskZ]],.05,{n:6})},
 'Jungle Temple':(k,x,lane)=>{for(let i=0;i<4;i++)k.box((i+lane)%2?0x7d7f62:0xa9a87e,[x-1.07+i*.715,maskTop+.14,maskZ],[.69,.24+.05*((i*3+lane+9)%3),.3]);k.box(0x5f8a3a,[x+.4*Math.sin(lane*2),maskTop-.01,maskZ+.13],[1.3,.07,.05]);for(let i=0;i<5;i++)k.slab(0x6fae4a,[[0,0],[.06,-.1],[0,-.26],[-.06,-.1]],.015,[x-.9+i*.44+.1*Math.sin(i*5+lane),maskTop+.02,maskZ+.15])},
 'Wild West':(k,x)=>{for(let i=0;i<8;i++)k.box(i%2?0x8a5a34:0xa87044,[x-1.25+i*.357,maskTop+.16+.05*(i*5%3),maskZ],[.33,.32+.1*(i*5%3),.1]);k.box(0x5d3a26,[x,maskTop+.12,maskZ+.07],[2.86,.09,.05]);k.at([x+1.43,maskTop+.22,maskZ+.14],0,1,c=>{c.ring(0x5d3a26,[0,0,0],[.32,.035],{n:18,m:5});for(let i=0;i<4;i++)c.box(0xc08a52,[0,0,0],[.6,.03,.03],{turn:[0,0,i*pi/4]})})},
 'Tokyo Nights':(k,x)=>{k.sheet(0x2a2f55,(u,v)=>{const a=u*2-1;return [x+a*1.43,maskTop+.02+.34*(1-v)+.12*a*a*v,maskZ-.05+.34*v]},17,2,{kind:'gloss',shade:(u)=>(Math.round(u*17)%2),to:0x4a5288});k.pipe(0x8a93c8,[[x-1.43,maskTop+.38,maskZ-.05],[x+1.43,maskTop+.38,maskZ-.05]],.05,{n:6,smooth:false,kind:'gloss'})},
 'Candy Shop':(k,x,lane)=>{for(let i=0;i<9;i++)k.ball(0xffffff,[x-1.27+i*.317,maskTop-.02-.1*Math.abs(Math.sin(i*1.9+lane)),maskZ+.12],[.17,.15+.12*Math.abs(Math.sin(i*1.9+lane)),.07],{n:8,kind:'gloss'});k.box(0xffffff,[x,maskTop+.08,maskZ],[2.86,.12,.3],{kind:'gloss'});for(let i=0;i<4;i++)k.lathe([0xff5d8f,0x5fd8ff,0xffd84a,0x8ee07a][(i+lane+8)%4],[[.17,0],[.16,.12],[.11,.24],[0,.29]],[x-1.07+i*.715,maskTop+.13,maskZ],{kind:'gloss',n:12})}
}
// Under the black light everything sinks into violet and the bright paint glows.
const hsl={h:0,s:0,l:0},violet=new T.Color(0x2a1370)
const blacklight=(c,kind)=>{
 c.getHSL(hsl)
 if(kind==='glow'||kind==='haze')return c.setHSL(hsl.h,Math.min(1,hsl.s*1.35),hsl.l*.94)
 const pale=T.MathUtils.smoothstep(hsl.l,.55,.95)*(1-hsl.s*.4)
 return c.multiplyScalar(kind==='plain'?.3:.42).lerp(violet,.42).lerp(new T.Color(0x9fa0ff),pale*.35)
}
// How a theme changes the colors of whatever is built for it.
export const toneOf=theme=>theme.cosmic&&theme.style!=='Cosmic'?blacklight:undefined
// Raises the building of a theme. `spread` is shared with the middle lane.
export function building(spread){
 const wide=finishes(spread),plain=finishes(),group=new T.Group(),front=new T.Group(),props=new T.Group()
 group.add(front,props)
 let ticks=[],plates=[],body=[],rays=[],shining=true
 function clear(){
   for(const m of body){m.geometry.dispose();m.removeFromParent()}
   props.traverse(o=>{if(o.geometry){o.geometry.dispose();o.dispose?.()}});props.clear()
   for(const m of plates){m.map.dispose();m.dispose()}
   body=[];ticks=[];plates=[];rays=[]
 }
 return {group,front,
   dress(theme){
     clear()
     const tone=toneOf(theme),k=kit(tone),mid=kit(tone),style=theme.style??theme.name
     const x={
       group(a=0,b=0,c=0){const g=new T.Group();g.position.set(a,b,c);props.add(g);return g},
       build(make){const q=kit(tone);make(q);return q.meshes(plain)},
       tick(step){ticks.push(step)},
       // Light that a slow device can do without.
       beam(m){m.visible=shining;rays.push(m)},
       // How far everything beside the middle lane has moved out.
       wide:()=>spread.value,
       // Many copies of one small thing. `step` places each of them.
       swarm(count,make,color,bright){
         const q=kit(bright?undefined:tone);make(q);const o=new T.Object3D(),c=new T.Color(),list=Object.entries(q.parts()).map(([kind,geo])=>{const m=new T.InstancedMesh(geo,plain[kind],count);m.frustumCulled=false;if(kind==='haze')m.renderOrder=2;for(let i=0;i<count;i++)m.setColorAt(i,tone&&!bright?tone(c.set(color(i)),'glow'):c.set(color(i)));props.add(m);return m})
         return Object.assign(step=>{for(let i=0;i<count;i++){step(i,o);o.updateMatrix();for(const m of list)m.setMatrixAt(i,o.matrix)}for(const m of list)m.instanceMatrix.needsUpdate=true},{parts:Object.fromEntries(list.map(m=>[m.material===plain.haze?'haze':'solid',m]))})
       },
       // A painted sign, placed where the kit is working at the moment.
       plate(map,where,at,[w,h],ry=0,lit){
         const mat=new T.MeshBasicMaterial({map}),m=new T.Mesh(new T.PlaneGeometry(w,h),mat);if(tone&&!lit)mat.color.set(0x8f7bff)
         m.applyMatrix4(where.matrix().multiply(new T.Matrix4().compose(new T.Vector3(...at),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(1,1,1))));props.add(m);plates.push(mat)
       }
     }
     lanesAndMasks(k,mid,theme,{mask:toppers[style]})
     ;(styles[style]??styles.Neon)(k,theme,x)
     if(tone)lightShow(x,theme,[-6,-14])
     for(const m of k.meshes(wide)){group.add(m);body.push(m)}
     for(const m of mid.meshes(wide)){front.add(m);body.push(m)}
   },
   beams(on){shining=on;for(const m of rays)m.visible=on},
   step(time,still){for(const step of ticks)step(time,still)}
 }
}
