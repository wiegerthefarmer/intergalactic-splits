// The games on the video cabinets. Each has the size of its screen, a poster for
// the title, and make(), which starts a game and returns its clock and picture.
import {print,sprite,stamp,pinArt,ballArt,sparks} from './pixels.js'

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=(a,b)=>a+Math.random()*(b-a),pick=list=>list[Math.floor(Math.random()*list.length)]
const W=224,H=288,keys='← → to move · Space to roll · Esc to go back'
const black=(c,w=W,h=H)=>{c.fillStyle='#07041a';c.fillRect(0,0,w,h)}
const box=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
const status=(c,score,best,right='')=>{print(c,score,8,6,'#fff');print(c,'Hi '+Math.max(best,score),W/2,6,'#ffcf3f',{align:1});print(c,right,W-8,6,'#6ff3ff',{align:2})}
const lives=(c,art,n)=>{for(let i=0;i<n;i++)stamp(c,art,10+i*12,H-8)}
const red=pinArt(),mint=pinArt('#8dffb0','#1c9a55','#4bd486'),sky=pinArt('#8fe9ff','#1d6fd8','#4bb4e8'),rose=pinArt('#ffb3dc','#d61f77','#f077b4'),gold=pinArt('#ffd84a','#fff6c9','#e09a1c'),violet=ballArt('#a24bff','#e9ccff'),amber=ballArt('#ffb52e','#fff3c4')

// ---- Pins from outer space ----
export const invaders={name:'Pin Invaders',about:'Bowl over the marching pins',color:['#6dff8b','#1b0a4a'],size:[W,H],pixel:true,deck:'sides',act:['Roll'],keys,touch:'Hold ◀ ▶ to move and tap Roll',
 how:['Knock them down before','they reach the foul line'],
 poster(c,t){for(let r=0;r<4;r++)for(let i=0;i<7;i++)stamp(c,[mint,sky,rose,red][r],38+i*24+Math.round(Math.sin(t*1.6))*5,86+r*26);stamp(c,amber,W/2+Math.sin(t)*60,212)},
 make({io,sound,over,best}){
   let x=W/2,score=0,left=3,wave=0,rack=[],shots=[],drops=[],way=1,tick=0,beat=0,cool=0,hurt=0,extra=null,wait=11,rest=0,huts
   const fly=sparks(),colors=['#8dffb0','#8fe9ff','#ffb3dc','#fff'],worth=[40,30,20,10]
   function next(){
     wave++;way=1;tick=0;shots=[];drops=[];rest=.9
     rack=[];for(let r=0;r<4;r++)for(let i=0;i<8;i++)rack.push({x:26+i*21,y:44+r*22+Math.min(4,wave-1)*8,r})
     huts=[36,87,137,188].map(x=>({x,cells:Array.from({length:32},(_,i)=>i%8===0&&i<8||i===7||(i>=26&&i<30)?0:1)}))
   }
   next()
   const hut=(px,py)=>{for(const h of huts){const i=Math.floor((px-h.x+12)/3),j=Math.floor((py-232)/3);if(i>=0&&i<8&&j>=0&&j<4&&h.cells[j*8+i]){h.cells[j*8+i]=0;if(i<7)h.cells[j*8+i+1]=0;return true}}}
   return {
     peek:()=>({score,left,wave,x,rack:rack.length,drops,targets:rack}),
     step(dt){
       fly.step(dt);cool-=dt;hurt-=dt
       if(hurt>1.2)return
       x=clamp(x+io.x*dt*112,14,W-14)
       if((io.down.has('a')||io.down.has('tap'))&&cool<=0&&shots.length<2){shots.push({x,y:252});cool=.34;sound.slide(700,180,.13,.07)}
       if(io.point)x+=clamp(io.point.x-x,-112*dt,112*dt)
       if((rest-=dt)>0)return
       // The fewer pins are left, the faster they march.
       tick+=dt;const pace=(.075+.55*rack.length/32)/(1+.12*(wave-1))
       if(tick>pace){
         tick=0;sound.beep([98,87,82,73][beat++%4],.07,.09)
         const edge=rack.some(p=>way>0?p.x>W-16:p.x<16);for(const p of rack)if(edge)p.y+=9;else p.x+=way*5;if(edge)way=-way
       }
       if(Math.random()<dt*(.55+.16*wave)&&rack.length){const p=pick(rack),low=rack.filter(q=>Math.abs(q.x-p.x)<4).sort((a,b)=>b.y-a.y)[0];drops.push({x:low.x,y:low.y+8,k:Math.random()<.3})}
       if((wait-=dt)<0&&!extra){extra={x:-12};wait=rand(14,22)}
       if(extra){extra.x+=dt*48;if(Math.floor(extra.x/9)!==Math.floor((extra.x-dt*48)/9))sound.beep(1300,.03,.035);if(extra.x>W+14)extra=null}
       for(const s of shots){
         s.y-=dt*270
         const p=rack.find(p=>Math.abs(p.x-s.x)<9&&Math.abs(p.y-s.y)<11)
         if(p){rack.splice(rack.indexOf(p),1);s.y=-99;score+=worth[p.r];fly.burst(p.x,p.y,colors[p.r],12);sound.noise(.16,.13,2600);sound.slide(500,120,.12,.06)}
         else if(extra&&s.y<32&&Math.abs(extra.x-s.x)<12){score+=200;fly.burst(extra.x,26,'#ffd84a',26,90);extra=null;s.y=-99;sound.tune([79,84,88,91],.05)}
         else if(hut(s.x,s.y))s.y=-99
       }
       shots=shots.filter(s=>s.y>14)
       for(const d of drops){d.y+=dt*(d.k?125:88)*(1+.06*wave);if(hut(d.x,d.y))d.y=999;else if(d.y>246&&d.y<264&&Math.abs(d.x-x)<10){d.y=999;hit()}}
       drops=drops.filter(d=>d.y<H-14)
       if(rack.some(p=>p.y>234)){left=1;hit()}
       if(!rack.length){sound.tune([60,64,67,72,76],.08);score+=100*wave;next()}
     },
     draw(c){
       black(c);for(let i=0;i<40;i++)box(c,i%3?'#2a2358':'#4b418c',(i*71)%W,(i*113)%250,1,1)
       status(c,score,best,'Wave '+wave)
       for(const p of rack)stamp(c,[mint,sky,rose,red][p.r],p.x,p.y+(Math.floor(beat+p.x)%2))
       if(extra)stamp(c,gold,extra.x,26)
       for(const h of huts)h.cells.forEach((on,i)=>on&&box(c,'#ff9a4b',h.x-12+i%8*3,232+(i>>3)*3,3,3))
       for(const s of shots)stamp(c,violet,s.x,s.y);for(const d of drops){box(c,d.k?'#ff4f6d':'#ffe04a',d.x-1+(Math.floor(d.y/4)%2),d.y-3,2,7)}
       if(hurt<=0||hurt<1.2&&Math.floor(hurt*12)%2){box(c,'#ffb52e',x-11,258,22,7);box(c,'#ffd98a',x-11,258,22,2);box(c,'#ffb52e',x-3,253,6,6)}
       box(c,'#ff4f6d',0,268,W,1);lives(c,amber,left-1);fly.draw(c)
     }
   }
   function hit(){if(hurt>0&&left>1)return;left--;hurt=2.1;drops=[];fly.burst(x,258,'#ffb52e',30,110);sound.noise(.5,.2,900);sound.slide(300,50,.5,.12);if(left<=0)over(score)}
 }}

// ---- A ball in a maze ----
const maze=['#############','#.....#.....#','#o##.###.##o#','#...........#','##.#.###.#.##','#..#..#..#..#','#.###.#.###.#','.....   .....','#.## # # ##.#','#..#.....#..#','##.#.###.#.##','#.....#.....#','#o##.###.##o#','#...........#','#############']
const T=16,mx=8,my=26,wall=(i,j)=>maze[j]?.[(i+13)%13]==='#'
export const gobble={name:'Gobble',about:'Eat the maze clean',color:['#38e8cf','#4a1238'],size:[W,H],pixel:true,deck:'cross',act:[],keys:'Arrow keys to turn · Esc to go back',touch:'Tap the arrows or swipe on the screen',
 how:['Eat every dot. The big ones','let you eat the pins too'],
 poster(c,t){const x=(t*46)%300-30;for(let i=0;i<14;i++)if(8+i*16>x)kernel(c,9+i*16,139);ball(c,x,140,1,t);stamp(c,rose,x-30,139);stamp(c,sky,x-48,139);stamp(c,mint,x-66,139)},
 make({io,sound,over,best}){
   let score=0,left=3,level=0,dots,left2,me,crew,power=0,chain=0,ready=1.6,want=null,chew=0,t=0,dead=0
   const fly=sparks(),dirs={left:[-1,0],right:[1,0],up:[0,-1],down:[0,1]},art=[rose,sky,mint],scared=pinArt('#5a6cff','#fff','#3443c9')
   function place(){me={x:6,y:9,d:[0,0]};crew=[[6,7],[5,7],[7,7]].map(([x,y],i)=>({x,y,d:[0,-1],i,out:i*2.2,eaten:0}));power=0;ready=1.4;want=null}
   function fill(){level++;dots=new Set();maze.forEach((row,j)=>[...row].forEach((ch,i)=>{if((ch==='.'||ch==='o')&&!(i===6&&j===9))dots.add(i+','+j)}));place()}
   fill()
   const big=(i,j)=>maze[j][i]==='o'
   // Moves along the corridors and calls turn() in the middle of each square.
   function glide(p,far,turn){
     while(far>0){
       const cx=Math.round(p.x),cy=Math.round(p.y),at=Math.abs(p.x-cx)+Math.abs(p.y-cy)<1e-6
       if(at){p.x=(cx+13)%13;p.y=cy;turn(p,p.x,cy);if(!p.d[0]&&!p.d[1]||wall(p.x+p.d[0],cy+p.d[1])){p.d=[0,0];return}}
       const ahead=v=>v>0?Math.floor(1+1e-6):0,along=p.d[0]?p.x:p.y,sign=p.d[0]||p.d[1],goal=sign>0?Math.floor(along+1e-6)+1:Math.ceil(along-1e-6)-1,go=Math.min(far,Math.abs(goal-along))
       if(p.d[0])p.x=Math.abs(goal-along)<=go+1e-9?goal:p.x+sign*go;else p.y=Math.abs(goal-along)<=go+1e-9?goal:p.y+sign*go
       far-=go;if(p.x<-.99)p.x+=13;if(p.x>12.99)p.x-=13
     }
   }
   return {
     peek:()=>({score,left,level,dots:dots.size,me,crew,free:(i,j)=>!wall(i,j),has:(i,j)=>dots.has(i+','+j)}),
     step(dt){
       t+=dt;fly.step(dt,0)
       if(dead>0){dead-=dt;if(dead<=0){if(--left<=0)return over(score);place()}return}
       for(const n of ['left','right','up','down'])if(io.hit.has(n))want=dirs[n]
       if(!want||io.x||io.y){if(Math.abs(io.x)>.5)want=[Math.sign(io.x),0];else if(Math.abs(io.y)>.5)want=[0,Math.sign(io.y)]}
       // A swipe turns as soon as it is clear which way it goes.
       if(io.point&&io.point.from){const dx=io.point.x-io.point.from.x,dy=io.point.y-io.point.from.y;if(Math.max(Math.abs(dx),Math.abs(dy))>14){want=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];io.point.from={x:io.point.x,y:io.point.y,t:io.point.from.t}}}
       if((ready-=dt)>0)return
       if(power>0&&(power-=dt)<=0)chain=0
       if(want&&(want[0]&&want[0]===-me.d[0]||want[1]&&want[1]===-me.d[1]))me.d=want
       glide(me,dt*5.6,(p,i,j)=>{
         if(want&&!wall(i+want[0],j+want[1]))p.d=want
         const spot=i+','+j
         if(dots.delete(spot)){
           if(big(i,j)){power=Math.max(2.6,6.5-level*.6);chain=0;score+=50;sound.slide(200,700,.25,.1);for(const g of crew)if(!g.eaten)g.d=[-g.d[0],-g.d[1]]}
           else{score+=10;sound.beep(chew++%2?520:640,.035,.06)}
         }
       })
       for(const g of crew){
         if((g.out-=dt)>0)continue
         const speed=g.eaten?10:power>0?3:3.5+Math.min(1.8,level*.3)-g.i*.14
         glide(g,dt*speed,(p,i,j)=>{
           if(g.eaten&&i===6&&j===7){g.eaten=0;g.out=.6}
           const open=Object.values(dirs).filter(([a,b])=>!wall(i+a,j+b)&&!(a===-p.d[0]&&b===-p.d[1]&&(a||b)));if(!open.length){p.d=[-p.d[0],-p.d[1]];return}
           // One follows, one heads you off, and one wanders.
           const goal=g.eaten?[6,7]:g.i===1?[me.x+me.d[0]*4,me.y+me.d[1]*4]:[me.x,me.y],far=([a,b])=>Math.hypot(i+a-goal[0],j+b-goal[1])
           p.d=power>0&&!g.eaten?open.sort((a,b)=>far(b)-far(a))[Math.random()<.7?0:open.length-1]:g.i===2&&Math.random()<.45&&!g.eaten?pick(open):open.sort((a,b)=>far(a)-far(b))[0]
         })
         if(Math.hypot(g.x-me.x,g.y-me.y)<.72&&!g.eaten){
           if(power>0){g.eaten=1;score+=200*2**chain++;fly.burst(mx+g.x*T+8,my+g.y*T+8,'#8fe9ff',14);sound.tune([72,79,84],.05)}
           else{dead=1.3;fly.burst(mx+me.x*T+8,my+me.y*T+8,'#38e8cf',30,80);sound.slide(700,60,.9,.12);return}
         }
       }
       if(!dots.size){score+=500;sound.tune([67,71,74,79,74,79],.09);fill()}
     },
     draw(c){
       black(c);status(c,score,best,'Lv '+level)
       const glow=dots.size?'#ffa04a':'#fff'
       for(let j=0;j<15;j++)for(let i=0;i<13;i++){
         const x=mx+i*T,y=my+j*T
         if(wall(i,j)){box(c,(i+j)%2?'#5a2a17':'#64301b',x,y,T,T);box(c,'#4a2011',x,y+7,T,1);c.fillStyle=glow;if(!wall(i-1,j))c.fillRect(x,y,2,T);if(!wall(i+1,j))c.fillRect(x+T-2,y,2,T);if(j&&!wall(i,j-1))c.fillRect(x,y,T,2);if(j<14&&!wall(i,j+1))c.fillRect(x,y+T-2,T,2)}
         else if(dots.has(i+','+j)){if(!big(i,j))kernel(c,x+8,y+8);else{const r=t%.5<.3?5:4;c.fillStyle='#ff6fb5';c.beginPath();c.arc(x+8,y+8,r,0,7);c.fill();box(c,'#07041a',x+7,y+7,2,2);box(c,'#fff',x+5,y+6,1,1);box(c,'#ffe04a',x+10,y+9,1,1);box(c,'#6ff3ff',x+7,y+11,1,1)}}
       }
       for(const g of crew){const x=mx+g.x*T+8,y=my+g.y*T+8;if(g.eaten){box(c,'#fff',x-4,y-2,3,3);box(c,'#fff',x+2,y-2,3,3)}else stamp(c,power>0&&(power>1.6||t%.3<.15)?scared:art[g.i],x,y+(t%.3<.15?-1:0))}
       if(dead<=0)ball(c,mx+me.x*T+8,my+me.y*T+8,me.d,t)
       if(ready>0)print(c,'Ready!',W/2,my+9*T+22,'#ffe04a',{align:1})
       lives(c,amber,left-1);fly.draw(c)
     }
   }
 }}
// Popcorn all over the floor.
const kernel=(c,x,y)=>{box(c,'#fff6d8',x-1,y-1,3,2);box(c,'#ffd98a',x,y+1,1,1)}
// A hungry bowling ball: two finger holes for eyes and a jaw that drops open.
function ball(c,x,y,d,t){
 const way=Array.isArray(d)?d:[d,0],going=way[0]||way[1],gap=Math.round((going?1:.3)*7*Math.abs(Math.sin(t*13)))/2
 c.save();c.translate(Math.round(x),Math.round(y));if(way[0]<0)c.scale(-1,1);else if(way[1])c.rotate(way[1]*Math.PI/2)
 c.fillStyle='#0f8f86';c.beginPath();c.arc(0,gap,6.6,0,Math.PI);c.fill()
 c.fillStyle='#b01c5a';c.fillRect(-6,-gap,9,gap*2)
 c.fillStyle='#38e8cf';c.beginPath();c.arc(0,-gap,6.6,Math.PI,0);c.fill()
 c.fillStyle='#fff';for(const i of [-1,2,5]){c.fillRect(i-1,-gap,2,1+(gap>1));if(gap>1)c.fillRect(i-2,gap-1,2,1)}
 c.fillStyle='#07041a';c.fillRect(-1,-gap-5,2,3);c.fillRect(3,-gap-4,2,3);c.fillStyle='#c9fff5';c.fillRect(-4,-gap-4,2,1)
 c.restore()
}

// ---- Bricks ----
const hues=['#ff5f6d','#ff9a4b','#ffd83b','#5fe07a','#4bc8ff','#b07bff']
const racks=[
 ['1111111111','1111111111','1111111111','1111111111','1111111111'],
 ['1........1','.22....22.','..333333..','..333333..','.22....22.','1........1'],
 ['....22....','...1111...','..222222..','.11111111.','2222222222','.11111111.'],
 ['3.1.1.1.13','1.1.1.1.1.','.1.1.1.1.1','1.1.1.1.1.','.1.1.1.1.1','3333333333'],
 ['..11..11..','.13311331.','.11111111.','..111111..','...1111...','....11....']]
export const breaker={name:'Pin Breaker',about:'Break the rack brick by brick',color:['#5be8ff','#5a1080'],size:[W,H],pixel:true,deck:'sides',act:['Go'],keys,touch:'Slide on the screen, or hold ◀ ▶',
 how:['Keep the ball in play.','Catch the pins for a bonus'],
 poster(c,t){for(let j=0;j<5;j++)for(let i=0;i<8;i++)if((i*3+j*5)%7>Math.floor(t)%4-1)box(c,hues[j],22+i*23,84+j*11,21,9);const q=Math.abs(t*.9%2-1);box(c,'#fff',W/2-20+Math.sin(t*2.8)*40,214,40,6);stamp(c,amber,W/2+Math.sin(t*2.8)*40,204-q*48)},
 make({io,sound,over,best}){
   let score=0,left=3,level=0,bricks,balls,gifts,x=W/2,wide=0,slow=0,streak=0
   const fly=sparks(),half=()=>wide>0?29:19
   const serve=()=>{balls=[{x,y:250,vx:0,vy:0,held:true}];gifts=[];streak=0}
   function next(){level++;const plan=racks[(level-1)%racks.length];bricks=[];plan.forEach((row,j)=>[...row].forEach((n,i)=>{if(+n)bricks.push({x:7+i*21,y:34+j*11,n:+n,color:n==='3'?'#c9ced9':hues[(j+(n==='2'?3:0))%6]})}));wide=slow=0;serve()}
   next()
   return {
     peek:()=>({score,left,level,bricks:bricks.length,balls,x}),
     step(dt){
       fly.step(dt);wide-=dt;slow-=dt
       x+=io.x*dt*190;if(io.point)x+=(io.point.x-x)*Math.min(1,dt*22);x=clamp(x,half()+3,W-half()-3)
       for(const b of balls)if(b.held){b.x=x;b.y=250;if(io.hit.has('a')||io.hit.has('up')||io.hit.has('tap')&&balls.length===1){b.held=false;b.vx=rand(-50,50);b.vy=-150;sound.beep(440,.06)}}
       const speed=Math.min(280,168+level*9+streak*1.4)*(slow>0?.68:1)
       for(const b of balls)if(!b.held){
         const v=Math.hypot(b.vx,b.vy);b.vx*=speed/v;b.vy*=speed/v;if(Math.abs(b.vy)<speed*.24)b.vy=Math.sign(b.vy||1)*speed*.24
         const bounce=axis=>{const hit=bricks.find(q=>b.x>q.x-3&&b.x<q.x+23&&b.y>q.y-3&&b.y<q.y+12);if(!hit)return false;b[axis]*=-1;crack(hit);return true}
         b.x+=b.vx*dt;if(b.x<5||b.x>W-5){b.x=clamp(b.x,5,W-5);b.vx*=-1;sound.beep(260,.03,.05)}else if(bounce('vx'))b.x+=b.vx*dt
         b.y+=b.vy*dt;if(b.y<24){b.y=24;b.vy=Math.abs(b.vy);sound.beep(260,.03,.05)}else if(bounce('vy'))b.y+=b.vy*dt
         if(b.vy>0&&b.y>252&&b.y<263&&Math.abs(b.x-x)<half()+4){const a=clamp((b.x-x)/half(),-1,1)*1.05;b.vx=Math.sin(a)*speed;b.vy=-Math.cos(a)*speed;b.y=251;sound.beep(330,.05,.08)}
       }
       balls=balls.filter(b=>b.y<H)
       for(const g of gifts){g.y+=dt*62;if(g.y>250&&g.y<266&&Math.abs(g.x-x)<half()+6){g.y=999;gift(g.kind)}}
       gifts=gifts.filter(g=>g.y<H)
       if(!balls.length){left--;sound.slide(280,60,.5,.12);if(left<=0)return over(score);serve()}
       if(!bricks.some(q=>q.n!==3)){score+=200;sound.tune([60,64,67,72,76,79],.07);next()}
     },
     draw(c){
       black(c);status(c,score,best,'Lv '+level);box(c,'#4b418c',0,18,W,2);box(c,'#4b418c',0,18,2,H);box(c,'#4b418c',W-2,18,2,H)
       for(const q of bricks){box(c,q.color,q.x,q.y,20,10);box(c,'#ffffff70',q.x,q.y,20,2);box(c,'#00000050',q.x,q.y+8,20,2);if(q.n===2)box(c,'#fff',q.x+8,q.y+4,4,3)}
       for(const g of gifts)stamp(c,g.kind==='wide'?gold:g.kind==='more'?rose:g.kind==='slow'?sky:mint,g.x,g.y)
       const w=half();box(c,'#ff4fa0',x-w,256,w*2,7);box(c,'#fff',x-w,256,w*2,2);box(c,'#5be8ff',x-w,256,4,7);box(c,'#5be8ff',x+w-4,256,4,7)
       for(const b of balls)stamp(c,amber,b.x,b.y);lives(c,amber,left-1);fly.draw(c);if(balls[0]?.held)print(c,'Press go',W/2,200,'#fff',{align:1})
     }
   }
   function crack(q){
     if(q.n===3){sound.beep(1500,.05,.05);return}
     streak++;score+=10;if(q.n===2){q.n=1;sound.beep(620,.04,.08);return}
     bricks.splice(bricks.indexOf(q),1);fly.burst(q.x+10,q.y+5,q.color,8,50);sound.beep(500+Math.min(20,streak)*28,.05,.08)
     if(Math.random()<.14)gifts.push({x:q.x+10,y:q.y,kind:pick(['wide','more','slow','points','points'])})
   }
   function gift(kind){sound.tune([72,76,79],.05);score+=50;if(kind==='wide')wide=14;else if(kind==='slow')slow=9;else if(kind==='points')score+=50;else{const from=balls.find(b=>!b.held)??balls[0];from.held=false;balls.push({x:from.x,y:from.y,vx:90,vy:-120},{x:from.x,y:from.y,vx:-90,vy:-120})}}
 }}

// ---- A tower of shoe boxes ----
export const stack={name:'Stack',about:'Build a tower of shoe boxes',color:['#ffd23b','#3a0f6a'],size:[W,H],pixel:true,deck:'tap',act:['Drop'],keys:'Space to drop · Esc to go back',touch:'Tap anywhere to drop the box',
 how:['Drop each box on the last.','What hangs over falls off'],
 poster(c,t){for(let i=0;i<9;i++)crate(c,W/2-32+(i===8?Math.sin(t*2)*34:((i*7)%5-2)),212-i*14,64,i)},
 make({io,sound,over,best}){
   let boxes=[{x:W/2-38,w:76}],now,falling=[],score=0,view=0,streak=0,flash=0,t=0,done=0
   const fly=sparks(),base=246,high=14,top=()=>boxes.at(-1)
   const next=()=>{const side=boxes.length%2?-1:1;now={x:side<0?-top().w:W,w:top().w,v:-side*(74+Math.min(118,boxes.length*3.1))}}
   next()
   return {
     peek:()=>({score,now,top:top(),height:boxes.length}),
     step(dt){
       t+=dt;flash-=dt;fly.step(dt,120);view+=(Math.max(0,(boxes.length-9)*high)-view)*Math.min(1,dt*6)
       for(const f of falling){f.y+=f.vy*dt;f.vy+=420*dt;f.x+=f.vx*dt}falling=falling.filter(f=>f.y<H+view+40)
       if(done>0){if((done-=dt)<=0)over(score);return}
       now.x+=now.v*dt;if(now.x<-now.w*.55&&now.v<0||now.x>W-now.w*.45&&now.v>0)now.v*=-1
       if(!io.hit.has('a')&&!io.hit.has('tap')&&!io.hit.has('down'))return
       const under=top(),off=now.x-under.x,y=base-boxes.length*high
       if(Math.abs(off)<2.6){
         // Dead on: no loss, and a run of these makes the box wider again.
         streak++;score+=2+Math.min(8,streak);flash=.25;const grow=streak>2?Math.min(5,76-under.w):0;boxes.push({x:under.x-grow/2,w:under.w+grow});fly.burst(under.x+under.w/2,y-view*0,'#fff',14,70);sound.tune([72+Math.min(12,streak*2),79+Math.min(12,streak*2)],.06)
       }else{
         streak=0;const x=Math.max(now.x,under.x),w=Math.min(now.x+now.w,under.x+under.w)-x
         if(w<=1){falling.push({x:now.x,y,w:now.w,vy:0,vx:now.v*.3,i:boxes.length});done=1.1;now=null;sound.slide(400,50,.8,.12);return}
         falling.push({x:off>0?x+w:now.x,y,w:now.w-w,vy:0,vx:Math.sign(off)*30,i:boxes.length});boxes.push({x,w});score++;sound.beep(200+boxes.length*8,.08,.12);sound.noise(.06,.08,900)
       }
       next()
     },
     draw(c){
       const night=Math.min(1,boxes.length/60),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`hsl(${265+boxes.length*2} 60% ${14-night*6}%)`);g.addColorStop(1,`hsl(${215+boxes.length*2} 55% ${34-night*18}%)`);c.fillStyle=g;c.fillRect(0,0,W,H)
       for(let i=0;i<34;i++)box(c,'#ffffff40',(i*67)%W,((i*97+view*.3)%H),1,1)
       c.save();c.translate(0,Math.round(view));box(c,'#c98a4a',0,base+high,W,60);box(c,'#e0a15a',0,base+high,W,3);for(let i=0;i<7;i++)box(c,'#a86d36',i*34,base+high+3,1,60)
       boxes.forEach((b,i)=>{if(base-i*high+view<H+20)crate(c,b.x,base-i*high,b.w,i,flash>0&&i===boxes.length-1)});if(now)crate(c,now.x,base-boxes.length*high,now.w,boxes.length);for(const f of falling)crate(c,f.x,f.y,f.w,f.i);fly.draw(c);c.restore()
       print(c,score,W/2,26,'#fff',{size:3,align:1});print(c,'Hi '+Math.max(best,score),W/2,8,'#ffcf3f',{align:1});if(streak>1)print(c,'Perfect x'+streak,W/2,52,'#6ff3ff',{align:1})
     }
   }
 }}
const paper=[['#ff5f6d','#c92f4a'],['#ff9a4b','#d0641c'],['#ffd23b','#d79a12'],['#4be07a','#1fa04e'],['#4bb8ff','#1f78cf'],['#c46bff','#8a36c9']]
function crate(c,x,y,w,i,lit){x=Math.round(x);w=Math.round(w);y=Math.round(y);const [a,b]=paper[i%6];box(c,lit?'#fff':b,x,y,w,14);box(c,lit?'#fff':a,x,y,w,5);box(c,'#00000040',x,y+5,w,1);if(w>16)box(c,'#fff',x+w/2-6,y+8,12,3)}

// ---- Boxing ----
const boxers=[
 {name:'Pete Pinhead',body:'#fff7ea',trim:'#ff2b57',skin:'#ffe2c4',power:6,speed:1,tell:.62,health:60},
 {name:'Gutter Gus',body:'#6fd6ff',trim:'#1d4fd8',skin:'#c98a5a',power:8,speed:1.25,tell:.5,health:80},
 {name:'Big Turkey',body:'#ff9a4b',trim:'#7a2a10',skin:'#8a4a2a',power:11,speed:1.45,tell:.42,health:105},
 {name:'The Perfect Game',body:'#ffd84a',trim:'#8a1fd0',skin:'#5a3420',power:14,speed:1.75,tell:.34,health:130}]
export const boxing={name:'Knock Out',about:'Dodge, then punch',color:['#ffe04a','#8a1226'],size:[W,H],pixel:true,deck:'sides',act:['Punch'],keys:'← → to dodge · Space to punch · ↓ to guard',touch:'Tap ◀ ▶ to dodge and Punch to hit',
 how:['Dodge away from the raised','glove, then hit back fast'],
 poster(c,t){fighter(c,boxers[0],W/2,122,{tell:t%2<1?1:0,side:1,hit:0,punch:0},t)},
 make({io,sound,over,best}){
   let round=0,foe,me={health:100,dodge:0,way:0,punch:0,arm:1,tired:0},hp,mood,wait,score=0,rest=2,down=0,count=0,t=0,open=0,pop=null
   const fly=sparks()
   function bell(){foe=boxers[round%4];const hard=1+Math.floor(round/4)*.25;hp=foe.health*hard;mood={state:'guard',time:1.3,side:1,tell:0,punch:0,hit:0,hard};rest=1.8;down=0;count=0;sound.tune([84,0,84],.12,.1)}
   bell()
   return {
     peek:()=>({score,round,hp,mood,me,rest,down}),
     step(dt){
       t+=dt;fly.step(dt,100);me.dodge=Math.max(0,me.dodge-dt);me.punch=Math.max(0,me.punch-dt);me.tired=Math.max(0,me.tired-dt);mood.hit=Math.max(0,mood.hit-dt);if(pop&&(pop.t-=dt)<0)pop=null
       if(rest>0){rest-=dt;return}
       if(down){
         count+=dt;if(Math.floor(count/.55)!==Math.floor((count-dt)/.55)&&count<5.5)sound.beep(600,.08,.1)
         // The later boxers get up again once.
         if(down===1&&!mood.up&&round%4>1&&count>2.6){mood.up=true;hp=foe.health*.3;down=0;mood.state='guard';mood.time=.8;return}
         if(count>5.6){score+=Math.round(500*(round+1)+me.health*5);me.health=Math.min(100,me.health+35);round++;bell()}
         return
       }
       const dodge=n=>{if(me.dodge<=0&&me.punch<.05){me.dodge=.46;me.way=n;sound.slide(300,520,.09,.05,'triangle')}}
       if(io.hit.has('left'))dodge(-1);if(io.hit.has('right'))dodge(1);if(io.x<-.6&&me.dodge<=0&&!io.down.has('left'))dodge(-1);if(io.x>.6&&me.dodge<=0&&!io.down.has('right'))dodge(1)
       if((io.hit.has('a')||io.hit.has('up'))&&me.punch<=0&&me.dodge<=.12){
         me.punch=.24;me.arm=-me.arm
         if(open>0||mood.state==='tell'&&mood.time<mood.long*.45){
           const early=open<=0,worth=early?9:7;hp-=worth;mood.hit=.2;score+=early?40:20;fly.burst(W/2+me.arm*10,108,'#ffe04a',10,80);sound.noise(.12,.18,1500);sound.slide(260,90,.1,.12);if(early){open=1.1;mood.state='stun';mood.time=1.1;pop={text:'Counter!',t:.7}}
         }else{me.tired=.35;me.punch=.4;sound.beep(170,.07,.09)}
         if(hp<=0){down=1;count=0;mood.state='down';pop=null;fly.burst(W/2,120,'#fff',40,140);sound.tune([72,67,64,60,48],.07,.12);sound.noise(.5,.2,600);return}
       }
       open-=dt;mood.time-=dt*(mood.state==='stun'||mood.state==='tell'?1:foe.speed*mood.hard)
       if(mood.time>0)return
       if(mood.state==='guard'){mood.state='tell';mood.side=Math.random()<.5?-1:1;mood.time=mood.long=foe.tell/mood.hard*rand(.9,1.3);mood.again=Math.random()<.2+.1*round?1:0;sound.beep(mood.side<0?340:420,.05,.06,'triangle')}
       else if(mood.state==='tell'){
         mood.state='punch';mood.time=.2
         if(me.dodge>.03&&me.way===-mood.side){open=1.15/Math.sqrt(foe.speed);score+=10;pop={text:'Dodged',t:.5};sound.slide(500,900,.08,.05,'triangle')}
         else{const guard=io.down.has('down')||io.y>.6;me.health-=foe.power*mood.hard*(guard?.35:1);fly.burst(W/2,210,'#ff4f6d',16,90);sound.noise(.2,.24,700);sound.slide(160,60,.2,.16);if(me.health<=0){me.health=0;over(score)}}
       }else if(mood.state==='punch'){if(mood.again&&open<=0){mood.again=0;mood.state='tell';mood.side=-mood.side;mood.time=mood.long=.34}else{mood.state=open>0?'stun':'guard';mood.time=open>0?open:rand(.5,1.5)}}
       else{mood.state='guard';mood.time=rand(.35,1.1)}
     },
     draw(c){
       black(c);for(let j=0;j<5;j++)for(let i=0;i<20;i++)box(c,['#3a1f5c','#4a2a70','#2c1748'][(i*7+j*3)%3],i*12-(j%2)*6,40+j*11+(Math.sin(t*3+i*2+j)>.7?-1:0),9,9)
       box(c,'#2f6fd0',0,150,W,H);box(c,'#4b8ae8',0,150,W,3);for(const [i,y] of [98,114,130].entries())box(c,['#ff4f6d','#fff','#5be8ff'][i],0,y,W,3)
       const lean=(me.dodge>0?Math.sin(Math.min(1,me.dodge/.46)*Math.PI)*me.way:0)*46
       fighter(c,foe,W/2+(mood.state==='punch'?0:Math.sin(t*2.2)*7),mood.state==='down'?150:122,{tell:mood.state==='tell'?1-mood.time/mood.long*.4:0,side:mood.side,punch:mood.state==='punch'?1:0,hit:mood.hit||(mood.state==='stun'?.05:0),down:mood.state==='down',dizzy:mood.state==='stun'},t)
       // Your own gloves, seen from behind.
       if(!down)for(const s of [-1,1]){const out=me.punch>.04&&s===me.arm?1:0;const x=W/2+lean+s*(34-out*24),y=238-out*88+Math.sin(t*4+s)*2;const ex=W/2+lean+s*56,far=out?7:10;c.fillStyle='#e0a070';c.beginPath();c.moveTo(ex-17,H+4);c.lineTo(x-far,y+6);c.lineTo(x+far,y+6);c.lineTo(ex+17,H+4);c.fill();c.fillStyle='#fff';c.fillRect(x-far-1,y+(out?11:15),far*2+2,4);disc(c,x,y,out?14:18,'#1fae5a');disc(c,x-4,y-5,out?5:7,'#6df09a')}
       box(c,'#07041a',0,0,W,36);print(c,score,8,5,'#fff');print(c,'Hi '+Math.max(best,score),W-8,5,'#ffcf3f',{align:2});print(c,foe.name,W-8,26,'#fff',{align:2});print(c,'You',8,26,'#fff')
       box(c,'#4a1226',8,15,92,8);box(c,me.health>30?'#4be07a':'#ff4f6d',8,15,92*me.health/100,8);const full=foe.health*mood.hard;box(c,'#4a1226',W-100,15,92,8);box(c,'#ffd23b',W-100+92*(1-Math.max(0,hp)/full),15,92*Math.max(0,hp)/full,8)
       if(rest>0){print(c,'Round '+(round+1),W/2,64,'#fff',{size:2,align:1});print(c,foe.name,W/2,84,'#ffe04a',{align:1})}
       if(down)print(c,count<5?Math.floor(count/.55)+1:'Knock out!',W/2,58,'#ffe04a',{size:count<5?4:3,align:1});if(pop)print(c,pop.text,W/2,64,'#6ff3ff',{size:2,align:1});fly.draw(c,3)
     }
   }
 }}
const disc=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(Math.round(x),Math.round(y),r,0,7);c.fill()}
// A boxing bowling pin.
function fighter(c,who,x,y,{tell,side,punch,hit,down,dizzy},t){
 c.save();c.translate(Math.round(x),Math.round(y));if(down){c.translate(0,48);c.rotate(-1.45)}else if(hit)c.translate(side*4,2)
 const shake=tell?Math.round(Math.sin(t*50)):0
 c.fillStyle='#0004';if(!down)c.fillRect(-34,74,68,7);c.fillStyle=who.body;c.beginPath();c.ellipse(0,26,34,44,0,0,7);c.fill();c.beginPath();c.ellipse(0,-36,22,24,0,0,7);c.fill();c.fillRect(-13,-30,26,30)
 c.fillStyle=who.trim;c.fillRect(-15,-13,30,5);c.fillRect(-16,-5,32,5);c.beginPath();c.moveTo(-33,34);c.lineTo(33,34);c.lineTo(24,68);c.lineTo(4,68);c.lineTo(0,54);c.lineTo(-4,68);c.lineTo(-24,68);c.fill();c.fillStyle='#fff';c.fillRect(-33,34,66,4)
 // The face says what comes next.
 const eye=hit||down;for(const s of [-1,1]){if(eye){c.strokeStyle='#241040';c.lineWidth=2;c.beginPath();c.moveTo(s*8-4,-42);c.lineTo(s*8+4,-34);c.moveTo(s*8+4,-42);c.lineTo(s*8-4,-34);c.stroke()}else{disc(c,s*8,-39,5,'#fff');disc(c,s*8+(tell?side*2:0),-38,2.4,'#241040')}if(!eye){c.fillStyle='#241040';c.save();c.translate(s*8,-47);c.rotate(s*(tell?.5:.15));c.fillRect(-6,-2,12,3);c.restore()}}
 c.fillStyle='#241040';if(tell)c.fillRect(-7,-25,14,5);else if(eye){disc(c,0,-24,5,'#241040')}else c.fillRect(-6,-25,12,2);if(tell){c.fillStyle='#fff';c.fillRect(-5,-25,10,2)}
 for(const s of [-1,1]){
   const mine=s===side;let gx=s*30,gy=-4+Math.sin(t*4+s)*3,r=15;if(tell&&mine){gx=s*48+shake;gy=-34-tell*8;r=16}if(punch&&mine){gx=-s*2;gy=74;r=27}if(dizzy||down){gx=s*36;gy=34}
   c.strokeStyle=who.body;c.lineWidth=10;c.beginPath();c.moveTo(s*26,6);c.lineTo(gx,gy);c.stroke();disc(c,gx,gy,r,tell&&mine&&t%.16<.08?'#fff':'#e0203a');disc(c,gx-r*.3,gy-r*.35,r*.35,'#ff8a96')
 }
 if(dizzy)for(let i=0;i<3;i++){const a=t*5+i*2.1;c.fillStyle='#ffe04a';c.fillRect(Math.cos(a)*24-2,-66+Math.sin(a)*6,5,5)}
 c.restore()
}

// ---- Bowling against the clock ----
export const strikes={name:'Strike 3000',about:'Bowl at a moving rack',color:['#ff7bd0','#0e2a7a'],size:[W,H],pixel:true,deck:'sides',act:['Roll'],keys:'← → to move · Space to roll · Esc to go back',touch:'Slide the ball, then tap Roll or flick up',
 how:['The rack will not hold still.','Strikes give you more time'],
 poster(c,t){lane(c);for(const [x,y] of rackAt(W/2+Math.sin(t)*30))stamp(c,red,x,y+34);stamp(c,violet,W/2,220-(t*90)%130)},
 make({io,sound,over,best}){
   let x=W/2,score=0,time=45,ball=null,pins,rx=W/2,way=1,level=0,pop=null,wait=0,run=0,t=0,bend=0
   const fly=sparks()
   const set=()=>{level++;pins=rackAt(0).map(([dx,y])=>({dx,y,vx:0,vy:0,up:true,x:0}));ball=null;wait=0};set()
   return {
     peek:()=>({score,time,x,rx,way,ball,speed:pace()}),
     step(dt){
       t+=dt;fly.step(dt,0);if(pop&&(pop.t-=dt)<0)pop=null;time-=dt;if(time<=0)return over(score)
       if(time<10&&Math.floor(time)!==Math.floor(time+dt))sound.beep(900,.05,.08)
       if(!ball||ball.y>96){rx+=way*pace()*dt;if(rx>W-62||rx<62){way=-way;rx=clamp(rx,62,W-62)}}
       if(!ball){
         x+=io.x*dt*130;if(io.point&&io.point.y>170)x+=(io.point.x-x)*Math.min(1,dt*18);x=clamp(x,34,W-34)
         const flick=io.swipe&&io.swipe.vy<-90;if(io.hit.has('a')||io.hit.has('up')||flick){ball={x,y:250,vx:flick?clamp(io.swipe.vx/Math.abs(io.swipe.vy),-.4,.4)*60:0,vy:-250};sound.slide(140,90,.7,.09,'triangle')}
       }else if(!ball.gone){
         ball.vx+=io.x*dt*120;ball.x+=ball.vx*dt;ball.y+=ball.vy*dt;if(ball.x<28||ball.x>W-28){ball.vx=0;ball.x=clamp(ball.x,22,W-22);ball.gutter=true}
         if(!ball.gutter)for(const p of pins)if(p.up){const px=rx+p.dx,d=Math.hypot(px-ball.x,p.y+34-ball.y);if(d<11){knock(p,(px-ball.x)/d*70+rand(-14,14),-70);ball.vx-=(px-ball.x)/d*9}}
         if(ball.y<20){ball.gone=true;wait=.75}
       }
       for(const p of pins)if(!p.up){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*1.6;p.vy*=1-dt*1.6;p.t+=dt;if(p.t<.5)for(const q of pins)if(q.up&&Math.hypot(rx+q.dx-p.x,q.y-p.y)<9)knock(q,(rx+q.dx-p.x)*8+rand(-20,20),p.vy*.7-14)}
       if(ball?.gone&&(wait-=dt)<=0){
         const n=pins.filter(p=>!p.up).length
         if(n===10){run++;score+=100*Math.min(10,run);time=Math.min(60,time+Math.max(1.5,5-level*.14));pop={text:run>1?'Strike x'+run:'Strike!',t:1};sound.tune([72,76,79,84],.07)}else{run=0;score+=n*5;pop={text:n?n+' pins':'Gutter',t:.8};if(!n)sound.slide(200,90,.3,.1)}
         set()
       }
     },
     draw(c){
       lane(c);status(c,score,best,Math.ceil(Math.max(0,time))+'s')
       for(const p of [...pins].sort((a,b)=>a.y-b.y)){if(p.up)stamp(c,red,rx+p.dx,p.y+34);else if(p.t<1){c.save();c.translate(Math.round(p.x),Math.round(p.y+34));c.rotate(p.t*9);c.drawImage(red,-4,-7);c.restore()}}
       if(ball){if(!ball.gone)stamp(c,violet,ball.x,ball.y)}else{for(let i=0;i<6;i++)box(c,'#ffffff80',x-1,232-i*12-(t*24)%12,2,4);stamp(c,violet,x,250)}
       box(c,time<10&&t%.4<.2?'#ff4f6d':'#6ff3ff',8,17,(W-16)*Math.min(1,time/60),3);if(pop)print(c,pop.text,W/2,120,'#ffe04a',{size:pop.text.length>9?2:3,align:1});fly.draw(c)
     }
   }
   function pace(){return 26+Math.min(110,level*7)}
   function knock(p,vx,vy){p.up=false;p.x=rx+p.dx;p.vx=vx;p.vy=vy;p.t=0;fly.burst(p.x,p.y+34,'#fff',4,50);sound.noise(.07,.1,rand(1800,3200))}
 }}
const rackAt=x=>[0,1,2,3].flatMap(r=>Array.from({length:r+1},(_,i)=>[x+(i-r/2)*15,46-r*10]))
function lane(c){black(c);box(c,'#1c1050',0,0,W,H);box(c,'#0b0626',18,20,W-36,H);box(c,'#d8935a',30,20,W-60,H);for(let i=0;i<9;i++)box(c,'#c07c44',30+i*18.4,20,1,H);box(c,'#ff7bd0',16,20,2,H);box(c,'#ff7bd0',W-18,20,2,H);box(c,'#5a2a10',30,240,W-60,2);for(let i=0;i<7;i++)box(c,'#7a3a18',W/2-37+i*12,186-Math.abs(i-3)*-5,3,5)}
