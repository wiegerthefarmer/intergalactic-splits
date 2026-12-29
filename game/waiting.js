// Things to do while somebody on another phone bowls: wipe your ball with a
// towel, or play a quick game. Everything stays on this device.
import {picture} from './skins.js'
import {cast} from './looks.js'
import {portrait} from './stage.js'
import {skins} from './skins.js'
import {sfx} from './effects.js'
const $=s=>document.querySelector(s),sheet=$('#sheet'),room=$('#sheetPlay'),line=$('#sheetNote')
const key='neon-lanes.best'
const load=()=>{try{return JSON.parse(localStorage.getItem(key))??{}}catch{return {}}}
function best(game,score,low=false){
 const all=load(),old=all[game],better=old===undefined||(low?score<old:score>old)
 if(better){all[game]=score;try{localStorage.setItem(key,JSON.stringify(all))}catch{}}
 return better?'New best!':'Best: '+old
}
let stop=null
function clear(){stop?.();stop=null;room.replaceChildren()}
sheet.addEventListener('keydown',e=>{
 if(e.key!=='Tab')return
 const controls=[...sheet.querySelectorAll('button,canvas')].filter(el=>!el.disabled&&el.tabIndex>=0)
 if(e.shiftKey&&e.target===controls[0]){e.preventDefault();controls.at(-1).focus()}
 else if(!e.shiftKey&&e.target===controls.at(-1)){e.preventDefault();controls[0].focus()}
})
export const waitingOpen=()=>!sheet.hidden
export function closeWaiting(){clear();sheet.hidden=true;document.body.classList.remove('sheeted')}
function open(title){
 clear();$('#sheetTitle').textContent=title;line.textContent='';sheet.hidden=false;document.body.classList.add('sheeted');$('#sheetClose').focus()
}
$('#sheetClose').onclick=closeWaiting
const el=(tag,name,text)=>{const e=document.createElement(tag);if(name)e.className=name;if(text)e.textContent=text;return e}
function button(text,action,name){const b=el('button',name,text);b.type='button';b.onclick=action;return b}
function surface(){
 const canvas=el('canvas','toy'),d=Math.min(2,devicePixelRatio)
 room.append(canvas);canvas.tabIndex=0;canvas.setAttribute('aria-labelledby','sheetTitle sheetNote');canvas.focus()
 const {width,height}=canvas.getBoundingClientRect()
 canvas.width=width*d;canvas.height=height*d
 const c=canvas.getContext('2d');c.scale(d,d)
 return {canvas,c,W:width,H:height,d}
}
// A loop that stops when the sheet closes.
function loop(step){
 let on=true,last=performance.now()
 const frame=now=>{if(!on)return;const dt=Math.min(.05,(now-last)/1000);last=now;if(step(dt,now/1000)!==false)requestAnimationFrame(frame)}
 requestAnimationFrame(frame)
 return ()=>{on=false}
}

export function wipe(skin){
 open('Wipe your ball')
 line.textContent='Drag or use the arrow keys to wipe the ball.'
 const {canvas,c,W,H,d}=surface(),R=Math.min(W,H)*.44,x0=W/2,y0=H/2
 const art=picture(skin,Math.round(R*2*d)),dirt=document.createElement('canvas'),g=dirt.getContext('2d',{willReadFrequently:true})
 dirt.width=dirt.height=240
 g.save();g.beginPath();g.arc(120,120,114,0,7);g.clip()
 for(let i=0;i<46;i++){
   const x=Math.random()*240,y=Math.random()*240,r=16+Math.random()*34,shade=g.createRadialGradient(x,y,0,x,y,r)
   const tone=['94,80,58','60,54,48','128,112,74'][i%3]
   shade.addColorStop(0,`rgba(${tone},.62)`);shade.addColorStop(.7,`rgba(${tone},.4)`);shade.addColorStop(1,`rgba(${tone},0)`)
   g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r)
 }
 g.lineCap='round'
 for(let i=0;i<7;i++){g.strokeStyle='rgba(36,30,26,.45)';g.lineWidth=3+Math.random()*7;g.beginPath();const y=30+i*30;g.moveTo(10,y);g.bezierCurveTo(80,y-30,150,y+34,235,y-8);g.stroke()}
 g.restore()
 const grime=()=>{const data=g.getImageData(0,0,240,240).data;let sum=0;for(let i=3;i<data.length;i+=44)sum+=data[i];return sum}
 const start=grime()
 let hand=null,clean=false,shine=0,turn=0,rubs=0,sparks=[]
 const at=e=>{const b=canvas.getBoundingClientRect();return {x:e.clientX-b.left,y:e.clientY-b.top}}
 function rub(a,b){
   const m=p=>[(p.x-x0)/R*120+120,(p.y-y0)/R*120+120]
   g.globalCompositeOperation='destination-out';g.strokeStyle='rgba(0,0,0,.4)';g.lineWidth=62;g.lineCap='round'
   g.beginPath();g.moveTo(...m(a));g.lineTo(...m(b));g.stroke();g.globalCompositeOperation='source-over'
   if(++rubs%5||clean)return
   const done=1-grime()/start
   line.textContent=done>.93?'Spotless! Your ball is ready.':Math.round(Math.min(.99,done/.93)*100)+'% clean'
   if(done>.93){
     clean=true;g.clearRect(0,0,240,240);sfx('gleam')
     sparks=Array.from({length:14},(_,i)=>({a:i/14*6.28,r:R*(.3+Math.random()*.7),t:Math.random()*.5}))
     room.append(button('Wipe it again',()=>wipe(skin),'again'))
   }
 }
 canvas.onkeydown=e=>{
   if(!e.key.startsWith('Arrow')||clean)return
   e.preventDefault()
   const a=hand??{x:x0,y:y0}
   const move=(v,start,dir)=>start+Math.max(-R,Math.min(R,v-start+dir*R*.14))
   hand={x:move(a.x,x0,(e.key==='ArrowRight')-(e.key==='ArrowLeft')),y:move(a.y,y0,(e.key==='ArrowDown')-(e.key==='ArrowUp'))}
   rub(a,hand)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);hand=at(e);rub(hand,hand)}
 canvas.onpointermove=e=>{if(!hand||!canvas.hasPointerCapture(e.pointerId))return;const p=at(e);turn+=(p.x-hand.x)*.002;rub(hand,p);hand=p}
 canvas.onpointerup=canvas.onpointercancel=()=>{hand=null}
 stop=loop(dt=>{
   c.clearRect(0,0,W,H)
   c.save();c.translate(x0,y0)
   c.fillStyle='#0008';c.beginPath();c.ellipse(0,R*.99,R*.7,R*.09,0,0,7);c.fill()
   c.drawImage(art,-R,-R,2*R,2*R);c.drawImage(dirt,-R,-R,2*R,2*R)
   if(clean){
     shine+=dt
     for(const s of sparks){const q=(shine*.7+s.t)%1,z=Math.sin(q*Math.PI)*9;c.save();c.translate(Math.sin(s.a)*s.r,Math.cos(s.a)*s.r);c.fillStyle='#fff';c.beginPath();for(let i=0;i<8;i++){const r=i%2?z*.25:z,a=i*Math.PI/4;c.lineTo(Math.sin(a)*r,Math.cos(a)*r)}c.fill();c.restore()}
   }
   c.restore()
   const p=hand??{x:W-44,y:H-38}
   if(clean&&!hand)return
   // The towel.
   c.save();c.translate(p.x,p.y);c.rotate(-.2+turn);c.shadowColor='#0009';c.shadowBlur=12;c.shadowOffsetY=5
   c.fillStyle='#fff4e2';c.beginPath();c.roundRect(-36,-29,72,58,13);c.fill();c.shadowColor='transparent'
   c.fillStyle='#ff4f9a';c.fillRect(-36,-17,72,7);c.fillStyle='#32e1d6';c.fillRect(-36,-7,72,4)
   c.strokeStyle='#d9c6a8';c.lineWidth=2;c.beginPath();c.moveTo(-24,22);c.quadraticCurveTo(-6,8,-14,-24);c.moveTo(16,25);c.quadraticCurveTo(24,6,12,-10);c.stroke()
   c.restore()
 })
}

const games=[
 {name:'Pin Pop',about:'Tap or press 1–9 to hit pins. Avoid balls.',play:pinPop},
 {name:'Gutter Run',about:'Drag or use ← → to collect pins and dodge cones.',play:gutterRun},
 {name:'Bowler Pairs',about:'Find the matching bowlers in as few turns as you can.',play:pairs}
]
export function minigames(){
 open('Mini games')
 const list=el('div','games'),all=load()
 for(const game of games){
   const b=button('',game.play),score=all[game.name]
   b.append(el('b','',game.name),el('span','',game.about))
   if(score!==undefined)b.append(el('i','','Best '+score))
   list.append(b)
 }
 room.append(list);list.firstChild.focus()
}
function over(game,text,score,low){
 stop?.();stop=null
 const end=el('div','over')
 end.append(el('b','',text),el('span','',best(game.name,score,low)),button('Play again',game.play,'primary'),button('Other games',minigames))
 room.append(end);end.querySelector('button').focus()
}
const pinShape=new Path2D('M0 -50C-9 -50 -10 -39 -6 -30C-3 -22 -13 -10 -13 4C-13 16 -8 22 -7 26H7C8 22 13 16 13 4C13 -10 3 -22 6 -30C10 -39 9 -50 0 -50Z')
function drawPin(c,x,y,size,gold){
 c.save();c.translate(x,y);c.scale(size/76,size/76);c.translate(0,12)
 c.fillStyle=gold?'#ffc53d':'#fffaf0';c.fill(pinShape);c.save();c.clip(pinShape);c.fillStyle=gold?'#fff3c4':'#e6203a';c.fillRect(-20,-30,40,4);c.fillRect(-20,-23,40,4);c.fillStyle='#24104022';c.fillRect(4,-60,20,100);c.restore()
 c.restore()
}
function pinPop(){
 const game=games[0]
 open(game.name)
 const {canvas,c,W,H}=surface(),cols=3,cw=W/cols,ch=H/3
 let left=20,score=0,next=.3
 const holes=Array.from({length:9},(_,i)=>({x:(i%3+.5)*cw,y:(Math.floor(i/3)+.5)*ch,up:0,life:0,kind:''})),pops=[]
 canvas.onpointerdown=e=>{
   const b=canvas.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top
   const h=holes.find(h=>h.life>0&&Math.abs(h.x-x)<cw/2&&Math.abs(h.y-y)<ch/2)
   hit(h)
 }
 canvas.onkeydown=e=>{
   if(!e.repeat&&/^[1-9]$/.test(e.key))hit(holes[Number(e.key)-1])
 }
 function hit(h){
   if(!h||h.life<=0||left<=0)return
   const worth={pin:1,gold:3,ball:-2}[h.kind];score=Math.max(0,score+worth);h.life=0
   pops.push({x:h.x,y:h.y-ch*.2,text:worth>0?'+'+worth:'−2',t:0});sfx(worth>0?'pop':'score')
 }
 stop=loop(dt=>{
   left-=dt;next-=dt
   if(next<=0){
     const free=holes.filter(h=>h.life<=0&&h.up<=.02)
     if(free.length){const h=free[Math.floor(Math.random()*free.length)],r=Math.random();h.kind=r<.1?'gold':r<.27?'ball':'pin';h.life=(h.kind==='gold'?.75:1.15)-.02*(20-left)}
     next=.62-.017*(20-left)
   }
   line.textContent='Score '+score+' · '+Math.max(0,Math.ceil(left))+' s · Keys 1–9'
   c.clearRect(0,0,W,H)
   for(const h of holes){
     h.life-=dt;h.up+=((h.life>0?1:0)-h.up)*Math.min(1,dt*16)
     const size=Math.min(cw,ch)*.86,floor=h.y+ch*.3
     c.fillStyle='#05030f';c.beginPath();c.ellipse(h.x,floor,size*.42,size*.13,0,0,7);c.fill();c.strokeStyle='#8b5cff';c.lineWidth=2;c.stroke()
     c.fillStyle='#fff';c.font='15px bar';c.textAlign='center'
     c.fillText(holes.indexOf(h)+1,h.x-cw*.39,h.y-ch*.32)
     if(h.up<.03)continue
     c.save();c.beginPath();c.rect(h.x-cw/2,h.y-ch/2-10,cw,floor-h.y+ch/2+10);c.ellipse(h.x,floor,size*.42,size*.13,0,0,Math.PI);c.clip()
     const y=floor-size*.42*h.up+size*.5*(1-h.up)
     if(h.kind==='ball'){c.fillStyle='#ff3d6e';c.beginPath();c.arc(h.x,y,size*.3,0,7);c.fill();c.fillStyle='#2b0716';for(const [a,b] of [[-.06,-.1],[.06,-.12],[.02,0]]){c.beginPath();c.arc(h.x+a*size,y+b*size,size*.032,0,7);c.fill()}}
     else drawPin(c,h.x,y,size*.84,h.kind==='gold')
     c.restore()
   }
   c.font='24px race';c.textAlign='center'
   for(const p of pops){p.t+=dt;c.globalAlpha=Math.max(0,1-p.t*1.6);c.fillStyle='#ffc53d';c.fillText(p.text,p.x,p.y-p.t*40)}
   c.globalAlpha=1
   if(left<=0){over(game,score+(score===1?' point':' points'),score);return false}
 })
}
function gutterRun(){
 const game=games[1]
 open(game.name)
 const {canvas,c,W,H}=surface(),lane=Math.min(W*.8,300),x0=(W-lane)/2,r=lane*.075
 let x=.5,goal=.5,score=0,far=0,next=.6,things=[],down={}
 const steer=e=>{const b=canvas.getBoundingClientRect();goal=Math.max(.08,Math.min(.92,(e.clientX-b.left-x0)/lane))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);steer(e)}
 canvas.onpointermove=e=>{if(e.buttons||e.pointerType==='mouse')steer(e)}
 const press=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){down[e.key]=e.type==='keydown';e.preventDefault()}}
 addEventListener('keydown',press);addEventListener('keyup',press)
 const end=loop(dt=>{
   const speed=H*(.5+Math.min(.75,far*.018))
   far+=dt;next-=dt
   goal=Math.max(.08,Math.min(.92,goal+((down.ArrowRight?1:0)-(down.ArrowLeft?1:0))*dt*1.2))
   x+=(goal-x)*Math.min(1,dt*14)
   if(next<=0){
     const open=Math.floor(Math.random()*4)
     for(let i=0;i<4;i++)if(i===open?Math.random()<.75:Math.random()<Math.min(.62,.25+far*.012))things.push({x:(i+.5)/4,y:-30,pin:i===open})
     next=Math.max(.5,.95-far*.012)
   }
   c.clearRect(0,0,W,H)
   c.fillStyle='#0a0620';c.fillRect(x0-14,0,lane+28,H);c.fillStyle='#d8935a';c.fillRect(x0,0,lane,H)
   c.fillStyle='#00000018';for(let i=0;i<12;i+=2)c.fillRect(x0+lane*i/12,0,lane/12,H)
   c.fillStyle='#38fff2';c.fillRect(x0-16,0,3,H);c.fillRect(x0+lane+13,0,3,H)
   const by=H-r*1.9,bx=x0+x*lane
   let hit=false
   things=things.filter(t=>{
     t.y+=speed*dt
     const px=x0+t.x*lane,near=Math.hypot(px-bx,t.y-by)
     if(t.pin&&near<r*1.9){score++;sfx('pop');return false}
     if(!t.pin&&near<r*1.55)hit=true
     if(t.pin)drawPin(c,px,t.y,r*3.4)
     else{c.fillStyle='#ff6a1f';c.beginPath();c.moveTo(px,t.y-r*1.1);c.lineTo(px+r*.8,t.y+r*.8);c.lineTo(px-r*.8,t.y+r*.8);c.fill();c.fillStyle='#fff';c.beginPath();c.moveTo(px-r*.3,t.y-r*.3);c.lineTo(px+r*.3,t.y-r*.3);c.lineTo(px+r*.5,t.y+r*.15);c.lineTo(px-r*.5,t.y+r*.15);c.fill()}
     return t.y<H+40
   })
   const g=c.createRadialGradient(bx-r*.35,by-r*.4,r*.1,bx,by,r);g.addColorStop(0,'#fff');g.addColorStop(.3,'#b45cff');g.addColorStop(1,'#3b0f8c')
   c.fillStyle=g;c.beginPath();c.arc(bx,by,r,0,7);c.fill()
   line.textContent='Pins '+score
   if(hit){sfx('score');over(game,score+(score===1?' pin':' pins'),score);return false}
 })
 stop=()=>{end();removeEventListener('keydown',press);removeEventListener('keyup',press)}
}
function pairs(){
 const game=games[2]
 open(game.name)
 const flat=document.body.classList.contains('flat')
 const mix=list=>list.map(v=>[Math.random(),v]).sort((a,b)=>a[0]-b[0]).map(v=>v[1])
 const faces=flat?mix([...skins.keys()]).slice(0,6).map(i=>({name:skins[i].name,url:picture(i,140).toDataURL()})):mix(cast).slice(0,6).map(b=>({name:b.name,url:portrait(b.look,{width:112,height:112})}))
 const grid=el('div','pairs');let shown=[],turns=0,found=0
 line.textContent='Turns 0'
 grid.append(...mix([...faces,...faces]).map((f,i)=>{
   const b=button('',()=>{
     if(shown.length>1||shown.includes(b)||b.matched)return
     b.classList.add('up');b.setAttribute('aria-label',f.name);b.face=f;shown.push(b);sfx('adjust')
     if(shown.length<2)return
     line.textContent='Turns '+ ++turns
     const [x,y]=shown
     if(x.face===y.face){x.matched=y.matched=true;x.classList.add('match');y.classList.add('match');shown=[];sfx('pop');if(++found===6)over(game,turns+' turns',turns,true)}
     else setTimeout(()=>{for(const z of [x,y]){z.classList.remove('up');z.setAttribute('aria-label','Hidden card')}shown=[]},750)
   })
   b.setAttribute('aria-label','Hidden card');b.style.setProperty('--face','url('+f.url+')');return b
 }))
 room.append(grid);grid.firstChild.focus()
}
