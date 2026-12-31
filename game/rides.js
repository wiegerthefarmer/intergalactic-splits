// The big machines in the arcade: the racer, the dance machine, the ramp and
// the air hockey table.
import {print,sprite,stamp,pinArt,sparks} from './pixels.js'
import {songs,play,seconds,state as tape} from './songs.js'
import {charts} from './steps.js'

const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),rand=(a,b)=>a+Math.random()*(b-a),mix=(a,b,t)=>a+(b-a)*t
const box=(c,color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
const disc=(c,x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
const poly=(c,color,...p)=>{c.fillStyle=color;c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.fill()}
const pin=pinArt()

// ---- Racing ----
const RW=256,RH=240,seg=200,lanes=3,wideRoad=2000,camera=1000,deepest=130,lens=.84
const skies=[{sky:['#1b0b4a','#c23b8a','#ff9a4b'],hill:'#3a1a6a',land:['#1f7a4a','#1a6c41'],road:['#55536a','#4e4c62']},{sky:['#06122e','#143a7a','#3fa0c8'],hill:'#0e2450',land:['#14506a','#11465e'],road:['#454a63','#3f445b']},{sky:['#3fb8ff','#9fe0ff','#ffe9b0'],hill:'#4a86c8',land:['#e0b05a','#d4a24c'],road:['#6a6672','#625e6a']},{sky:['#0a0518','#2a0f52','#7a1f8a'],hill:'#1a0a38',land:['#2a1250','#240e46'],road:['#3a3152','#352c4b']}]
const palmArt=sprite(['...gg..gg....','.ggggggggggg.','gg.ggggggg.gg','g..gg.bgg..gg','..gg..b..g..g','..g...b......','......bb.....','.......b.....','.......b.....','.......bb....','........b....','........b....','........bb...'],{g:'#2fae5a',b:'#9a6234'}),signArt=sprite(['pppppppppppp','pwwpwpwwpwwp','pwpppwpwpwpp','pwwpwpwwpwwp','pppppppppppp','.....ss.....','.....ss.....','.....ss.....','.....ss.....'],{p:'#ff4fa0',w:'#fff',s:'#8a86a6'}),
 cactusArt=sprite(['...gg...','...gg...','g..gg...','g..gg..g','ggggg..g','...ggggg','...gg...','...gg...','...gg...'],{g:'#2f9a54'})
const carArt=(a,b)=>sprite(['....aaaaaaaa....','...awwwwwwwwa...','..awwwwwwwwwwa..','.aaaaaaaaaaaaaa.','abbbbbbbbbbbbbba','arrabbbbbbbbarra','arrabkkkkkkbarra','abbbbkkkkkkbbbba','.kkk........kkk.','.kkk........kkk.'],{a,b,w:'#9fe0ff',r:'#ff3b4e',k:'#15101f'})
const mine=carArt('#ff3b4e','#c21f38'),others=[carArt('#ffd23b','#d79a12'),carArt('#4bb8ff','#1f78cf'),carArt('#6de08b','#1fa04e'),carArt('#fff','#b9bfcc')]
export const racing={name:'Turbo 85',about:'Race to the next checkpoint',color:['#ff9a4b','#6a0f2c'],size:[RW,RH],pixel:true,deck:'sides',act:['Turbo'],keys:'← → to steer · Space for turbo · Esc to go back',touch:'Hold ◀ ▶ to steer. Turbo is the big button',
 how:['Dodge the traffic and reach','the checkpoints in time'],
 poster(c,t){const g=fresh();g.t=t;g.at=t*2600;g.speed=6000;g.build();picture(c,g)},
 make({io,sound,over,best}){
   const g=fresh();let time=45,hum=0,wait=2.4,bump=0
   return {
     peek:()=>({score:Math.floor(g.at/100)+g.passed*50,at:g.at,time,x:g.x,speed:g.speed,cars:g.cars,curve:g.road[Math.floor(g.at/seg)]?.curve}),
     step(dt){
       g.t+=dt;g.build()
       if(wait>0){const n=Math.ceil(wait-.4);wait-=dt;if(Math.ceil(wait-.4)!==n)sound.beep(wait<=.4?1040:520,wait<=.4?.3:.12,.1);g.note=wait>.4?String(Math.ceil(wait-.4)):'Go!';return}
       g.note=wait>-1?'Go!':g.gain>0?'+'+g.bonus+' seconds':'';wait-=dt;g.gain-=dt;bump-=dt
       const here=g.road[Math.floor(g.at/seg)],top=g.boost>0?16500:12400
       if((io.hit.has('a')||io.hit.has('up'))&&g.turbo>0&&g.boost<=0){g.turbo--;g.boost=2.2;sound.slide(200,1400,.7,.09,'sawtooth')}
       g.boost-=dt;g.speed=clamp(g.speed+(g.speed<top?(bump>0?2600:5200):-7000)*dt,0,17000)
       const pull=g.speed/12400,steer=io.point?clamp((io.point.x-RW/2)/(RW*.3),-1,1):io.x;g.lean+=(steer-g.lean)*Math.min(1,dt*9)
       g.x+=(g.lean*2.5*Math.min(1,pull+.15)-here.curve*.3*pull*pull)*dt;g.x=clamp(g.x,-1.9,1.9)
       if(Math.abs(g.x)>1.06){if(g.speed>4300)g.speed-=14500*dt;g.rough=1;if(Math.random()<dt*14)sound.noise(.06,.05,500)}else g.rough=0
       g.at+=g.speed*dt
       for(const k of g.cars){
         k.at+=k.v*dt;const d=k.at-g.at
         if(d>40&&d<330&&Math.abs(k.x-g.x)<.5&&g.speed>k.v){g.speed=k.v*.45;g.at=Math.max(g.at-400,k.at-340);bump=1.1;sound.noise(.35,.25,900);sound.slide(220,60,.3,.14);g.shake=.4}
         if(d<0&&!k.passed){k.passed=true;g.passed++;sound.slide(700,300,.16,.05,'triangle')}
       }
       g.cars=g.cars.filter(k=>k.at>g.at-1200)
       g.shake=Math.max(0,g.shake-dt)
       if((hum-=dt)<0){hum=.085;sound.beep(52+g.speed/92+(g.boost>0?40:0),.1,.035,'sawtooth')}
       if(g.at>g.gate){g.stage++;g.gate+=g.leg;g.leg*=1.045;g.bonus=Math.max(17,25-g.stage);g.gain=2;time+=g.bonus;g.turbo=Math.min(3,g.turbo+1);sound.tune([67,72,76,79,84],.08)}
       time-=dt;if(time<10&&Math.ceil(time)!==Math.ceil(time+dt))sound.beep(1200,.06,.09);if(time<=0)return over(Math.floor(g.at/100)+g.passed*50)
     },
     draw(c){
       picture(c,g);const score=Math.floor(g.at/100)+g.passed*50
       print(c,score,8,6,'#fff');print(c,'Hi '+Math.max(best,score),RW/2,6,'#ffcf3f',{align:1});print(c,Math.ceil(Math.max(0,time)),RW-8,6,time<10&&g.t%.4<.2?'#ff4f6d':'#fff',{size:2,align:2})
       print(c,Math.round(g.speed/62)+' mph',8,RH-12,'#6ff3ff');for(let i=0;i<g.turbo;i++)box(c,'#ffd83b',RW-14-i*10,RH-13,7,8);if(g.note)print(c,g.note,RW/2,58,'#fff',{size:g.note.length>4?2:4,align:1})
     }
   }
 }}
function fresh(){
 const g={road:[],cars:[],at:0,x:0,speed:0,lean:0,t:0,stage:0,leg:seg*1450,gate:seg*1450,turbo:2,boost:0,passed:0,shake:0,rough:0,gain:0,note:'',bonus:0,height:0,plan:null}
 const ease=t=>t<.5?2*t*t:1-2*(1-t)**2
 g.build=()=>{
   while(g.road.length<g.at/seg+deepest+4){
     const n=g.road.length
     if(!g.plan||n>=g.plan.end){const long=Math.round(rand(50,130)),hard=1+Math.min(1.6,n/3500),start=g.height;g.plan={from:n,end:n+long,curve:n<40?0:Math.random()<.25?0:rand(-4.4,4.4)*hard,start,rise:n<60?0:Math.random()<.35?0:clamp(rand(-1,1)*5200,-3200-start,3200-start)}}
     const q=(n-g.plan.from)/(g.plan.end-g.plan.from),soft=Math.sin(Math.PI*q)
     g.height=g.plan.start+g.plan.rise*ease(q)
     const s={y:g.height,curve:g.plan.curve*soft,things:[]}
     if(n>14&&n%6===0){const side=Math.random()<.5?-1:1;s.things.push({kind:n%72===0?'sign':n%18===0?'pin':'tree',x:side*rand(1.35,2.6)})}
     g.road.push(s)
     if(n>70&&n%Math.max(17,56-Math.floor(n/230))===0)g.cars.push({at:n*seg,x:[-.66,0,.66][Math.floor(Math.random()*3)],v:rand(3800,6900),art:Math.floor(Math.random()*4)})
   }
   // Forget the road behind, but keep its numbering.
   const old=Math.floor(g.at/seg)-20;for(let i=g.freed??0;i<old;i++)g.road[i]=undefined;g.freed=Math.max(g.freed??0,old)
 }
 return g
}
function picture(c,g){
 const look=skies[g.stage%skies.length],first=Math.floor(g.at/seg),part=g.at/seg-first,base=g.road[first],after=g.road[first+1],height=camera+mix(base.y,after.y,part)
 const sky=c.createLinearGradient(0,0,0,RH*.55);look.sky.forEach((q,i)=>sky.addColorStop(i/2,q));c.fillStyle=sky;c.fillRect(0,0,RW,RH)
 g.turned=(g.turned??0)+base.curve*g.speed*.0000022
 const shift=g.turned*18
 disc(c,RW/2-((shift*.35+40)%(RW*2)),70,26,g.stage%4===1||g.stage%4===3?'#f3efff':'#ffe06a')
 c.fillStyle=look.hill;c.beginPath();c.moveTo(0,RH);for(let x=0;x<=RW;x+=4){const q=(x+shift)*.045;c.lineTo(x,Math.round(108-(Math.sin(q)*7+Math.sin(q*2.3+1)*5+Math.abs(Math.sin(q*.7))*12)))}c.lineTo(RW,RH);c.fill()
 // Each strip of road, from near to far, hides behind the hills before it.
 let x=0,dx=-base.curve*part,low=RH;const strips=[]
 const shaky=(g.rough?Math.sin(g.t*70)*1.4:0)+(g.shake?Math.sin(g.t*60)*g.shake*9:0)
 const spot=(n,side,y)=>{const z=(n-first-part)*seg+1,k=lens/z*1000,wide=RW/2*k*wideRoad/1000;return {z,k,y:RH/2-(y-height)*k*RH/2/1000+shaky,x:RW/2-(g.x*wideRoad+side)*k*RW/2/1000,w:wide}}
 for(let i=0;i<deepest;i++){
   const n=first+i,a=g.road[n],b=g.road[n+1];if(!b)break
   const near=spot(n,-x,a.y),far=spot(n+1,-x-dx,b.y);x+=dx;dx+=a.curve
   if(i===0){near.y=RH+8;near.w=far.w*1.25;near.x=mix(RW/2,far.x,.8)}
   strips.push({n,near,far,low,a})
   if(far.y>=low||far.y>=near.y)continue
   const odd=Math.floor(n/4)%2,y=near.y,h=far.y;c.fillStyle=look.land[odd];c.fillRect(0,Math.floor(h),RW,Math.ceil(Math.min(low,y)-h)+1)
   const q=(w1,w2,o1,o2,color)=>poly(c,color,near.x+o1*near.w-w1*near.w,y,near.x+o1*near.w+w1*near.w,y,far.x+o2*far.w+w2*far.w,h,far.x+o2*far.w-w2*far.w,h)
   const gate=Math.abs(n*seg-g.gate)<seg*3
   q(1.12,1.12,0,0,odd?'#fff':'#ff3b5e');q(1,1,0,0,gate?(n%2?'#fff':'#15101f'):look.road[odd]);if(odd&&!gate)for(let l=1;l<lanes;l++)q(.018,.018,-1+2*l/lanes,-1+2*l/lanes,'#ffffffc0')
   low=Math.min(low,h)
 }
 for(let i=strips.length-1;i>0;i--){
   const {n,near,far,low,a}=strips[i]
   const put=(art,side,big,q=0)=>{const x=mix(near.x,far.x,q)+side*mix(near.w,far.w,q),y=mix(near.y,far.y,q),w=big*mix(near.w,far.w,q),h=w*art.height/art.width;if(w<1.5||y-h>low)return;const cut=Math.max(0,y-low);c.drawImage(art,0,0,art.width,art.height*(1-cut/h),Math.round(x-w/2),Math.round(y-h),Math.max(1,Math.round(w)),Math.max(1,Math.round(h-cut)))}
   for(const s of a.things)s.kind==='pin'?put(pin,s.x,.34):s.kind==='sign'?put(signArt,Math.sign(s.x)*1.6,.7):put(g.stage%4===2?cactusArt:palmArt,s.x,g.stage%4===2?.5:.85)
   if(Math.abs(n*seg-g.gate)<seg/2){const w=near.w;box(c,'#ff4fa0',near.x-w*1.2,near.y-w*.95,w*.08,w*.95);box(c,'#ff4fa0',near.x+w*1.12,near.y-w*.95,w*.08,w*.95);box(c,'#ffd83b',near.x-w*1.2,near.y-w*1.1,w*2.4,w*.22);if(w>30)print(c,'Checkpoint',near.x,near.y-w*1.1+w*.11-4,'#3a0f2c',{align:1,size:Math.max(1,Math.floor(w*2.2/62))})}
   for(const k of g.cars)if(Math.floor(k.at/seg)===n)put(others[k.art],k.x,.42,k.at/seg-n)
 }
 // Your own car leans into the corner.
 const cx=RW/2+g.lean*5,cy=RH-30+(g.speed>1000?Math.round(Math.sin(g.t*40)*.6):0)+shaky*.4
 c.save();c.translate(Math.round(cx),Math.round(cy));c.transform(1,0,-g.lean*.12,1,0,0);c.drawImage(mine,-34,-22,68,43);if(g.boost>0)for(const s of [-14,14]){poly(c,'#ffd83b',s-5,18,s+5,18,s,28+Math.random()*10);poly(c,'#fff',s-2,18,s+2,18,s,24)}c.restore()
}

// ---- Dancing ----
const DW=224,DH=288,hue=['#ff4fa0','#4be8ff','#ffe04a','#6dff8b'],order=['left','down','up','right'],turns=[-Math.PI/2,Math.PI,0,Math.PI/2],lane=i=>DW/2+(i-1.5)*44,line=54
function arrow(c,i,x,y,r,fill,edge){c.save();c.translate(Math.round(x),Math.round(y));c.rotate(turns[i]);c.scale(r/13,r/13);c.beginPath();for(const [a,b] of [[0,-13],[13,1],[6,1],[6,13],[-6,13],[-6,1],[-13,1]])c.lineTo(a,b);c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke()}c.restore()}
// Each step is a time and an arrow. The easy ones are on the beat.
function chart(file,hard){
 const list=[];let at=0,last=-9
 for(const word of charts[file].split(' ')){const n=parseInt(word,36);at+=n>>3;const t=at/100;if(!hard&&(!(n&4)||t-last<.42)||t-last<.16)continue;last=t;list.push({t,i:n&3,done:0})}
 return list
}
// The pin at the back sways on the beat, and throws its arms up on a good run.
function dancer(c,x,y,beat,push,wild){
 const sway=Math.sin(beat*Math.PI/2),skin='#fff7ea'
 c.save();c.globalAlpha=.42;c.translate(x+sway*16,y);c.rotate(Math.sin(beat*Math.PI)*.1);c.scale(.86+push*.05,.86-push*.06);c.lineCap='round'
 c.strokeStyle=skin;c.lineWidth=8
 for(const s of [-1,1]){const up=wild||s*sway>0;c.beginPath();c.moveTo(s*24,-72);c.quadraticCurveTo(s*48,-70,s*(up?50:44),up?-108-push*8:-46);c.stroke();disc(c,s*(up?50:44),up?-110-push*8:-44,8,'#ff4fa0')}
 c.fillStyle=skin;c.beginPath();c.moveTo(-14,0);c.bezierCurveTo(-44,-34,-34,-66,-15,-92);c.bezierCurveTo(-10,-102,-22,-112,-20,-126);c.bezierCurveTo(-18,-146,18,-146,20,-126);c.bezierCurveTo(22,-112,10,-102,15,-92);c.bezierCurveTo(34,-66,44,-34,14,0);c.closePath();c.fill()
 c.save();c.clip();box(c,'#ff2b57',-40,-104,80,5);box(c,'#ff2b57',-40,-95,80,5);c.restore()
 c.globalAlpha=.8;for(const s of [-1,1])box(c,'#1a0a30',s*8-3,-130,6,push>.75?2:8);c.strokeStyle='#1a0a30';c.lineWidth=2.5;c.beginPath();c.arc(0,-120,7,.2,Math.PI-.2);c.stroke()
 c.restore()
}
let chosen=0,hard=false
export const dancing={name:'Dance!',about:'Step to the jukebox songs',color:['#ffffff','#c0126a'],size:[DW,DH],pixel:true,deck:'steps',keys:'Arrow keys to step · Space to start · Esc to go back',touch:'Tap the arrows as they reach the top',
 how:['Hit each arrow when it','reaches the line on top'],
 poster(c,t){for(let i=0;i<4;i++){arrow(c,i,lane(i),70,14,null,'#ffffff80');for(let k=0;k<3;k++)arrow(c,i,lane(i),235-((t*70+k*66+i*37)%170),14,hue[i])}},
 make({io,sound,over,best}){
   let stage='pick',list=[],score=0,run=0,most=0,word='',wordAt=0,t=0,own=0,silent=false,hits=[0,0,0],lit=[0,0,0,0],end=0,grace=0,held=0
   const fly=sparks(),worth=[300,200,100],names=['Perfect','Great','Good']
   const now=()=>silent?own:seconds()
   function start(){list=chart(songs[chosen].file,hard);end=list.at(-1).t+2;stage='wait';own=-2;grace=0;silent=false;play(chosen)}
   return {
     peek:()=>({stage,score,run,t:now(),list,hits,silent}),
     step(dt){
       t+=dt;fly.step(dt,0);lit=lit.map(v=>Math.max(0,v-dt*5));wordAt-=dt
       if(stage==='pick'){
         // Hold a button to run through the songs.
         for(const [name,by,note] of [['left',-1,600],['right',1,700]]){if(io.hit.has(name))held=-.4;else if(!io.down.has(name)||(held+=dt)<.09)continue;else held=0;chosen=(chosen+by+songs.length)%songs.length;sound.beep(note,.05)}
         if(io.hit.has('up')){hard=!hard;sound.beep(hard?900:500,.07)}if(io.hit.has('down')||io.hit.has('a')||io.hit.has('tap'))start();return
       }
       // Without the record, the machine plays the steps itself.
       if(stage==='wait'){if((grace+=dt)>6||tape().trouble){silent=true;stage='dance'}else if(seconds()>0)stage='dance';return}
       if(silent)own+=dt;else if(!tape().on&&(grace+=dt)>8)return over(score)
       const at=now();if(at<0)return
       for(const [i,n] of order.entries())if(io.hit.has(n)){
         lit[i]=1;const s=list.find(s=>!s.done&&s.i===i&&Math.abs(s.t-at)<.17);if(!s)continue
         const off=Math.abs(s.t-at),k=off<.06?0:off<.11?1:2;s.done=1;hits[k]++;run++;most=Math.max(most,run);score+=worth[k]+Math.min(50,run)*4;word=names[k];wordAt=.5;fly.burst(lane(i),line,hue[i],k?8:18,90);if(silent)sound.beep([392,494,587,784][i],.12,.1)
       }
       for(const s of list)if(!s.done&&at-s.t>.17){s.done=2;run=0;word='Miss';wordAt=.4}
       if(at>end)over(score)
     },
     draw(c){
       const beat=Math.max(0,now())*songs[chosen].bpm/60,push=stage==='dance'?(1-beat%1)**2:0
       const g=c.createLinearGradient(0,0,0,DH);g.addColorStop(0,'#16063a');g.addColorStop(1,`hsl(${(300+Math.floor(beat/4)*40)%360} 70% ${16+push*9}%)`);c.fillStyle=g;c.fillRect(0,0,DW,DH)
       if(stage==='pick'){
         print(c,'Pick a song',DW/2,18,'#fff',{size:2,align:1})
         for(let k=-2;k<=2;k++){const i=(chosen+k+songs.length*2)%songs.length,y=128+k*24;if(!k){box(c,'#ff4fa0',10,y-7,DW-20,21);print(c,songs[i].title,DW/2,y,'#fff',{align:1})}else print(c,songs[i].title,DW/2,y,Math.abs(k)>1?'#7d6db0':'#b9b0de',{align:1})}
         print(c,songs[chosen].shelf===songs[chosen].style?songs[chosen].style:songs[chosen].shelf+' · '+songs[chosen].style,DW/2,46,'#6ff3ff',{align:1})
         for(const [i,text,color] of [[0,'Song','#ff4fa0'],[3,'Song','#6dff8b'],[2,hard?'Hard':'Easy','#ffe04a'],[1,'Dance!','#4be8ff']]){const x=[34,86,138,190][[0,1,2,3][order.indexOf(order[i])]];arrow(c,i,x,226,12,color);print(c,text,x,244,'#fff',{align:1})}
         print(c,'High score '+best,DW/2,268,'#ffcf3f',{align:1});return
       }
       // A dancing pin in the background.
       dancer(c,DW/2,DH-16,beat,push,run>9)
       for(let i=0;i<4;i++){box(c,'#ffffff0e',lane(i)-20,0,40,DH);arrow(c,i,lane(i),line,15+lit[i]*2+push,lit[i]>.1?hue[i]+'a0':'#00000050','#fff')}
       const at=now(),fast=hard?185:140;if(at>=0||silent)for(const s of list)if(s.done!==1){const y=line+(s.t-at)*fast;if(y<-16||y>DH+16)continue;c.globalAlpha=s.done?.25:1;arrow(c,s.i,lane(s.i),y,14,hue[s.i],'#1a0a30')}c.globalAlpha=1
       print(c,score,8,6,'#fff');print(c,'Hi '+Math.max(best,score),DW-8,6,'#ffcf3f',{align:2});if(run>4){print(c,run,DW/2,104,'#fff',{size:3,align:1});print(c,'in a row',DW/2,130,'#fff',{align:1})}
       if(wordAt>0)print(c,word,DW/2,84,{Perfect:'#ffe04a',Great:'#6dff8b',Good:'#4be8ff',Miss:'#ff4f6d'}[word],{size:2,align:1})
       if(stage==='wait')print(c,'Get ready',DW/2,140,'#fff',{size:2,align:1});else box(c,'#ff4fa0',0,DH-4,DW*clamp(at/end,0,1),4);if(silent&&at<3)print(c,'No music right now',DW/2,270,'#ffb0c8',{align:1})
       fly.draw(c)
     }
   }
 }}

// ---- Balls up a ramp ----
const PW=300,PH=400
// Holes on the board: across, up, size and points.
const holes=[[0,.9,.085,50],[-.74,.93,.09,100],[.74,.93,.09,100],[0,.68,.1,40],[0,.45,.115,30],[0,.2,.15,20]]
const board=(u,v)=>[PW/2+u*(104-v*12),196-v*142],alleyAt=(x,z)=>{const k=1/(1+z*1.35);return [PW/2+x*118*k,372-(1-k)*286,k]}
export const ramp={name:'Ramp Roll',about:'Roll nine balls up the ramp',color:['#ffe04a','#a01230'],size:[PW,PH],deck:'tap',act:['Hold, then let go'],keys:'← → to aim · Hold Space for power, then let go',touch:'Swipe up to roll. Faster goes higher',
 how:['Swipe up to roll a ball. A','faster swipe flies further'],
 poster(c,t){table(c);const q=t*.7%1.6;if(q<1){const [x,y,k]=alleyAt(0,q*1.6);marble(c,x,y,15*k)}},
 make({io,sound,over,best}){
   let left=9,score=0,ball=null,aim=0,power=0,up=1,charging=false,pop=null,t=0,trail=[]
   const throwIt=(u,p)=>{left--;ball={x:aim*.5,z:0,u:clamp(u,-1.15,1.15),p:clamp(p,.08,1.15),stage:'lane',spin:0};sound.slide(90,150,.5,.09,'triangle')}
   return {
     peek:()=>({left,score,ball}),
     step(dt){
       t+=dt;if(pop&&(pop.t-=dt)<0)pop=null
       if(!ball){
         if(left<=0){if(!pop)over(score);return}
         aim=clamp(aim+io.x*dt*1.1,-1,1)
         if(io.swipe&&io.swipe.vy<-120&&io.swipe.from.y-io.swipe.to.y>18){const s=io.swipe;charging=false;throwIt((s.from.x-PW/2)/PW*1.1+s.vx/-s.vy*1.7+rand(-.05,.05),(-s.vy-120)/1150+rand(-.025,.025));return}
         if(io.down.has('a')){charging=true;power+=up*dt*1.15;if(power>1){power=1;up=-1}if(power<0){power=0;up=1}}else if(charging){charging=false;throwIt(aim+rand(-.05,.05),power+rand(-.025,.025));power=0;up=1}
         return
       }
       const b=ball
       if(b.stage==='lane'){
         b.z+=dt*(.95+b.p*1.5);b.x+=(b.u*.42-b.x)*Math.min(1,dt*3);b.spin+=dt*12
         if(b.z>=1.62){b.stage='air';b.h=0;b.v=0;b.go=clamp(-.12+b.p*1.28,.03,1.25);b.time=0;sound.slide(200,420,.18,.09,'triangle');b.from=alleyAt(b.x,1.62)}
       }else if(b.stage==='air'){
         b.time+=dt/(.34+.16*b.p);if(b.time>=1){b.stage='board';b.v=b.go;b.du=b.u*.25;b.dv=.18;if(b.v>1.04){b.v=1.04;b.dv=-.7;b.du+=rand(-.5,.5);sound.beep(130,.12,.14)}else sound.beep(190,.07,.1)}
       }else if(b.stage==='board'){
         b.dv-=dt*1.25;b.u+=b.du*dt;b.v+=b.dv*dt;if(Math.abs(b.u)>.98){b.u=Math.sign(b.u)*.98;b.du*=-.6}
         for(const [u,v,r,worth] of holes){
           const du=b.u-u,dv=(b.v-v)*1.36,d=Math.hypot(du,dv),v2=Math.hypot(b.du,b.dv)
           if(d<r*.98&&v2<1.15)return land(worth,u,v)
           // The rim of a cup turns a ball that only grazes it.
           if(d<r*1.25&&d>r){b.du+=du/d*dt*5}
         }
         if(b.v<.03)land(10,b.u,.03)
       }else if((b.time-=dt)<0)ball=null
     },
     draw(c){
       table(c,t,pop?.worth)
       c.textAlign='center';c.font='26px race, sans-serif';c.fillStyle='#ff5a3c';c.shadowColor='#ff5a3c';c.shadowBlur=9;c.fillText(String(score).padStart(3,'0'),PW/2,27);c.shadowBlur=0;c.font='600 12px sign, sans-serif';c.fillStyle='#ffcf3f';c.fillText('HIGH '+Math.max(best,score),PW-44,22);c.fillStyle='#fff';c.fillText('BALLS '+left,42,22)
       if(!ball&&left>0){const [x,y]=alleyAt(aim*.5,0);if(io.x||charging||aim){const [a,b]=alleyAt(aim*.42,1.5);c.strokeStyle='#fff9';c.setLineDash([5,7]);c.lineWidth=2;c.beginPath();c.moveTo(x,y-16);c.lineTo(a,b);c.stroke();c.setLineDash([])}marble(c,x,y,15);if(charging){c.fillStyle='#0009';c.fillRect(PW-24,230,12,140);const g=c.createLinearGradient(0,370,0,230);g.addColorStop(0,'#4be07a');g.addColorStop(.6,'#ffd83b');g.addColorStop(1,'#ff4f6d');c.fillStyle=g;c.fillRect(PW-24,370-140*power,12,140*power)}}
       if(ball){const b=ball;if(b.stage==='lane'){const [x,y,k]=alleyAt(b.x,b.z);marble(c,x,y,15*k,b.spin)}else if(b.stage==='air'){const [x,y]=board(b.u,b.go),q=b.time;marble(c,mix(b.from[0],x,q),mix(b.from[1],y,q)-Math.sin(q*Math.PI)*26,7.4,q*9)}else if(b.stage==='board'){const [x,y]=board(b.u,b.v);marble(c,x,y,7.2,b.v*20)}else{const [x,y]=board(b.u,b.v),q=b.time/.55;if(q>.35)marble(c,x,y+2,7*q)}}
       if(pop){c.font='34px race, sans-serif';c.textAlign='center';c.fillStyle=pop.worth>=50?'#ffe04a':'#fff';c.strokeStyle='#2a0612';c.lineWidth=6;c.lineJoin='round';const y=pop.y-(1.1-pop.t)*26;c.strokeText(pop.worth,pop.x,y);c.fillText(pop.worth,pop.x,y)}
     }
   }
   function land(worth,u,v){score+=worth;const [x,y]=board(u,v);ball.stage='in';ball.u=u;ball.v=v;ball.time=.55;pop={worth,x,y,t:1.1};if(worth>=50)sound.tune([72,76,79,84,88],.06,.12);else sound.tune(worth===10?[55]:[64,64+worth/5],.08)}
 }}
function marble(c,x,y,r,spin=0){c.fillStyle='#0005';c.beginPath();c.ellipse(x,y+r*.9,r*1.05,r*.35,0,0,7);c.fill();const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'#fff3e0');g.addColorStop(.35,'#e0a060');g.addColorStop(1,'#7a4420');disc(c,x,y,r,g);c.strokeStyle='#5a2f1488';c.lineWidth=Math.max(.6,r*.08);c.beginPath();c.ellipse(x,y,r*.8,r*Math.abs(Math.sin(spin))*.6+.1,spin*.3,0,7);c.stroke()}
function table(c,t=0,lit){
 const g=c.createLinearGradient(0,0,0,PH);g.addColorStop(0,'#3a0a1c');g.addColorStop(1,'#16040c');c.fillStyle=g;c.fillRect(0,0,PW,PH)
 // The lane, the ramp and the lip.
 const [ax,ay]=alleyAt(-1,-.12),[bx]=alleyAt(1,-.12),[cx,cy]=alleyAt(-1,1.62),[dx]=alleyAt(1,1.62)
 poly(c,'#6a1024',0,PH,ax-4,PH,cx-6,cy,cx-26,cy-6,0,250);poly(c,'#6a1024',PW,PH,bx+4,PH,dx+6,cy,dx+26,cy-6,PW,250)
 const wood=c.createLinearGradient(0,cy,0,ay);wood.addColorStop(0,'#8a5426');wood.addColorStop(1,'#e0a15a');poly(c,wood,ax,PH+6,bx,PH+6,dx,cy,cx,cy);c.strokeStyle='#0000002a';c.lineWidth=1.5;for(let i=-3;i<=3;i++){const [p,q]=alleyAt(i/4,-.12),[r,s]=alleyAt(i/4,1.62);c.beginPath();c.moveTo(p,q+20);c.lineTo(r,s);c.stroke()}
 poly(c,'#ffcf3f',cx-6,cy-1,dx+6,cy-1,dx+3,cy-9,cx-3,cy-9)
 // The board and its cups.
 const [l,low]=board(-1.06,-.02),[r]=board(1.06,-.02),[l2,high]=board(-1.06,1.1),[r2]=board(1.06,1.1);poly(c,'#ffcf3f',l-6,low+5,r+6,low+5,r2+6,high-5,l2-6,high-5);const blue=c.createLinearGradient(0,high,0,low);blue.addColorStop(0,'#2456d8');blue.addColorStop(1,'#123088');poly(c,blue,l,low,r,low,r2,high,l2,high)
 c.lineWidth=5;c.strokeStyle='#fff1d6';const [mx,my]=board(0,.5);c.beginPath();c.ellipse(mx,my+6,70,64,0,Math.PI*.02,Math.PI*.98);c.stroke();c.lineWidth=3.5;c.strokeStyle='#ff4f6d';c.beginPath();c.ellipse(mx,my+2,40,46,0,Math.PI*.04,Math.PI*.96);c.stroke()
 for(const [u,v,size,worth] of holes){const [x,y]=board(u,v),rx=size*100;disc(c,x,y+2,rx+4,'#0004');c.fillStyle=lit===worth&&t%.2<.1?'#fff':'#fff1d6';c.beginPath();c.ellipse(x,y,rx+3.5,rx*.82+3.5,0,0,7);c.fill();c.fillStyle='#12081c';c.beginPath();c.ellipse(x,y,rx,rx*.82,0,0,7);c.fill();c.font='600 '+(worth===100?11:12)+'px sign, sans-serif';c.textAlign='center';c.fillStyle=worth>=50?'#ffe04a':'#fff';c.fillText(worth,x,y+4)}
 c.font='600 12px sign, sans-serif';c.fillStyle='#fff';const [tx,ty]=board(.86,.06);c.fillText('10',tx,ty);c.fillText('10',PW-tx,ty)
 box(c,'#1a0610',0,0,PW,36);box(c,'#ffcf3f',0,36,PW,2)
}

// ---- Air hockey ----
const AW=260,AH=400,R=20,P=12.5,gate=56,edge=9
export const hockey={name:'Air Hockey',about:'First to seven goals',color:['#4be8ff','#143a9a'],size:[AW,AH],deck:'screen',keys:'Move the mouse, or use the arrow keys · Esc to go back',touch:'Drag your mallet. A friend can play from the far side',
 how:['First to seven. Win and a','better player steps up'],
 poster(c,t){rink(c);puck(c,AW/2+Math.sin(t*2)*70,AH/2+Math.cos(t*1.3)*90);mallet(c,AW/2+Math.sin(t*2-.4)*60,AH-70,'#ff4f6d')},
 make({io,sound,over,best}){
   let me={x:AW/2,y:AH-70,vx:0,vy:0},foe={x:AW/2,y:70,vx:0,vy:0},p,goals=[0,0],level=1,score=0,wait=1,pop={text:'Go!',t:1},two=false,stuck=0,corner=0,retreat=0,think=0,aim=[0,0],t=0
   const fly=sparks();const serve=side=>{p={x:AW/2,y:AH/2+side*46,vx:0,vy:0};wait=.7;stuck=corner=retreat=0};serve(1)
   function shift(m,tx,ty,fast,dt,low,high){const dx=clamp(tx,edge+R,AW-edge-R)-m.x,dy=clamp(ty,low,high)-m.y,d=Math.hypot(dx,dy)||1,go=Math.min(d,fast*dt),x=m.x,y=m.y;m.x+=dx/d*go;m.y+=dy/d*go;m.vx=(m.x-x)/dt;m.vy=(m.y-y)/dt}
   function hit(m){
     const dx=p.x-m.x,dy=p.y-m.y,d=Math.hypot(dx,dy)||1;if(d>=R+P)return
     const nx=dx/d,ny=dy/d;p.x=m.x+nx*(R+P);p.y=m.y+ny*(R+P);const into=(p.vx-m.vx)*nx+(p.vy-m.vy)*ny;if(into<0){p.vx-=1.92*into*nx;p.vy-=1.92*into*ny;if(into<-60){sound.beep(520+Math.min(500,-into*.5),.04,.1,'triangle');fly.burst(p.x-nx*P,p.y-ny*P,'#fff',4,60)}}
   }
   return {
     peek:()=>({goals,level,score,p,me,foe,two}),
     step(dt){
       t+=dt;fly.step(dt,0);if(pop&&(pop.t-=dt)<0)pop=null
       const low=[...io.points.values()].find(q=>(q.from?.y??q.y)>AH/2),high=[...io.points.values()].find(q=>(q.from?.y??q.y)<=AH/2)
       if(high&&!two&&goals[0]+goals[1]===0&&low){two=true;pop={text:'Two players!',t:1.4}}
       if(low||high&&!two){const q=low??high;shift(me,q.x,q.y,1500,dt,AH/2+R,AH-edge-R)}else shift(me,me.x+io.x*400*dt,me.y+io.y*400*dt,400,dt,AH/2+R,AH-edge-R)
       if(two){if(high)shift(foe,high.x,high.y,1500,dt,edge+R,AH/2-R);else foe.vx=foe.vy=0}
       else{
         // The rival guards the goal and strikes when the puck is close.
         const quick=95+level*50;if((think-=dt)<0){think=Math.max(.05,.34-level*.05);const near=p.y<AH/2-4,wobble=44/level;aim=near&&p.vy>-140?[p.x+rand(-wobble,wobble)*.5,p.y>foe.y+14?p.y+6:p.y-40]:[mix(AW/2,p.x+p.vx*.12,.62)+rand(-wobble,wobble),p.vy<0?52:78]}
         if((retreat-=dt)>0)aim=[AW/2,65]
         shift(foe,aim[0],aim[1],quick*(p.y<AH/2?1.5:1),dt,edge+R,AH/2-R)
       }
       if((wait-=dt)>0)return
       for(let i=0;i<4;i++){
         const q=dt/4;p.x+=p.vx*q;p.y+=p.vy*q;const v=Math.hypot(p.vx,p.vy);if(v>980){p.vx*=980/v;p.vy*=980/v}
         if(p.x<edge+P||p.x>AW-edge-P){p.x=clamp(p.x,edge+P,AW-edge-P);p.vx*=-.94;if(v>50)sound.beep(300,.03,.06,'triangle')}
         const open=Math.abs(p.x-AW/2)<gate-4;if(!open&&(p.y<edge+P||p.y>AH-edge-P)){p.y=clamp(p.y,edge+P,AH-edge-P);p.vy*=-.94;if(v>50)sound.beep(300,.03,.06,'triangle')}
         if(p.y<-P||p.y>AH+P)return goal(p.y<0?0:1)
         hit(me);hit(foe);p.x=clamp(p.x,edge+P,AW-edge-P)
         if(Math.abs(p.x-AW/2)>=gate-4)p.y=clamp(p.y,edge+P,AH-edge-P)
       }
       const slow=Math.exp(-dt*.2);p.vx*=slow;p.vy*=slow
       // A pinned puck may vibrate quickly but never leave the corner.
       const left=p.x<AW/2,top=p.y<AH/2
       if(Math.min(p.x,AW-p.x)<edge+P+10&&Math.min(p.y,AH-p.y)<edge+P+10){
         corner+=dt
         if(!two&&top&&corner>.25)retreat=.45
         if(corner>.75){
           // Free the puck just beyond the mallet, directed away from either goal.
           p.x=left?edge+P+2*R:AW-edge-P-2*R
           p.y=top?edge+P+2*R:AH-edge-P-2*R
           p.vx=left?130:-130;p.vy=top?195:-195;corner=stuck=0
         }
       }else corner=0
       // A puck that lies still out of reach slides back to the middle.
       if(Math.hypot(p.vx,p.vy)<16){if((stuck+=dt)>(Math.abs(p.y-AH/2)<R*1.4?.8:1.5)){p.vy=(p.y<AH/2?1:-1)*110;p.vx=rand(-30,30);stuck=0}}else stuck=0
     },
     draw(c){
       rink(c);c.font='46px race, sans-serif';c.textAlign='center';c.fillStyle='#1c50c840';c.save();c.translate(AW-36,AH/2);c.fillText(goals[1],0,-14);c.fillText(goals[0],0,50);c.restore()
       puck(c,p.x,p.y);mallet(c,foe.x,foe.y,'#1f8fff');mallet(c,me.x,me.y,'#ff4f6d');fly.draw(c,2.5)
       if(!two){c.font='600 12px sign, sans-serif';c.fillStyle='#143a9a';c.textAlign='left';c.fillText('RIVAL '+level,16,AH/2-8);c.fillText('HIGH '+Math.max(best,score),16,AH/2+18)}
       if(pop){c.textAlign='center';c.font='34px race, sans-serif';c.strokeStyle='#07041a';c.fillStyle='#ffe04a';c.lineWidth=7;c.lineJoin='round';c.strokeText(pop.text,AW/2,AH/2+12);c.fillText(pop.text,AW/2,AH/2+12)}
     }
   }
   function goal(who){
     goals[who]++;fly.burst(clamp(p.x,40,AW-40),who?AH-12:12,who?'#4be8ff':'#ffe04a',36,170);sound.tune(who?[55,51]:[72,76,79],.09,.12);pop={text:who?(two?'Blue scores':'Rival scores'):two?'Red scores':'Goal!',t:1};if(!who)score+=100
     if(goals[who]<7){serve(who?1:-1);return}
     if(who&&!two||two){if(two)pop=null;return over(score)}
     score+=500;level++;goals=[0,0];pop={text:'You win! Rival '+level,t:1.8};serve(1);wait=1.8
   }
 }}
function rink(c){
 c.fillStyle='#143a9a';c.fillRect(0,0,AW,AH);c.fillStyle='#eef6ff';c.beginPath();c.roundRect(edge,edge,AW-edge*2,AH-edge*2,20);c.fill();c.fillStyle='#c9dcf5';for(let y=24;y<AH-18;y+=16)for(let x=22;x<AW-16;x+=16)c.fillRect(x,y,1.6,1.6)
 c.lineWidth=3;c.strokeStyle='#ff4f6d';c.beginPath();c.moveTo(edge,AH/2);c.lineTo(AW-edge,AH/2);c.stroke();c.strokeStyle='#1c50c8';c.beginPath();c.arc(AW/2,AH/2,38,0,7);c.stroke();for(const y of [edge,AH-edge]){c.beginPath();c.arc(AW/2,y,58,y<99?0:Math.PI,y<99?Math.PI:Math.PI*2);c.stroke()}
 c.fillStyle='#07041a';c.fillRect(AW/2-gate,0,gate*2,edge);c.fillRect(AW/2-gate,AH-edge,gate*2,edge);c.strokeStyle='#4be8ff';c.lineWidth=2.5;c.beginPath();c.roundRect(edge-2,edge-2,AW-edge*2+4,AH-edge*2+4,21);c.stroke()
}
const puck=(c,x,y)=>{disc(c,x+2,y+4,P,'#0003');disc(c,x,y,P,'#e0203a');disc(c,x,y,P*.68,'#ff5a70')}
function mallet(c,x,y,color){disc(c,x+3,y+6,R,'#0003');disc(c,x,y,R,color);c.lineWidth=2;c.strokeStyle='#0003';c.beginPath();c.arc(x,y,R-4,0,7);c.stroke();disc(c,x,y-2,R*.46,'#fff');disc(c,x-2,y-4,R*.2,'#ffffff')}
