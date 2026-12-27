import {gesture} from './trails.js'
import {balls} from './balls.js'
import {sfx,celebrate,slowCrash,unlock,mute} from './effects.js'
import {flair} from './flair.js'
import {recorder} from './replay.js'
import {alley} from './alley.js'
import {playerSetup,lastLineup,remember} from './setup.js'
import {impact,freshRack,rackShape,entry,pinCenter} from './physics.js'
import {themes} from './themes.js'
import {modes,scores,perfect} from './modes.js'
import {steady,release} from './throw.js'
const $=s=>document.querySelector(s),cv=$('canvas'),[aim,spin]=document.querySelectorAll('input'),dlg=$('dialog')
const ink=gesture($('#ink')),sparks=flair($('#flair')),film=recorder(),trace=[]
function manual(enabled){
 document.body.classList.toggle('gestures',!enabled)
 $('#manual').setAttribute('aria-pressed',String(enabled))
}
manual(!matchMedia('(pointer:coarse), (max-width:700px)').matches)
$('#manual').onclick=()=>manual(document.body.classList.contains('gestures'))
const gl=cv.getContext('webgl2',{antialias:true,alpha:false}),view=gl?alley(cv,gl):null
let c=view?null:cv.getContext('2d'),floor,pad,W,H,Y,B,L,F,bg,orb,seed=3,rand=()=> (seed=seed*16807%2147483647)/2147483647
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function poly(f,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.fillStyle=f;c.fill()}
function glow(color,r=12){c.shadowColor=color;c.shadowBlur=r}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function resize(){
 ink.resize();sparks.resize()
 if(view){L=Math.min(innerWidth*.4,innerHeight*.55);view.resize();draw();return}
 W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio,2);cv.width=W*d;cv.height=H*d;c.scale(d,d)
 Y=Math.max(H*.414,W<=900&&H>570?205:125);B=H-(H>570?174:78);L=Math.min(W*.39,H*.61);F=Math.min(L*.4,Math.max(98,W*.103),H*.19)
 seed=23
 box(0,0,W,Y,grad(0,0,0,Y,'#070717','#1b1142','#511080','#fa418e'))
 let r=Math.min(Math.max(78,W*.09),(Y-90)*.42),sy=Y-r*.93-28
 for(let i=0;i<450;i++)oval(rand()*W,rand()*Y,rand()*1.4,.9,'#fffaff99')
 glow('#ff436a',45);oval(W/2,sy,r,r,grad(0,sy-r,0,sy+r,'#ffef89','#ff963c','#ff3674','#e82a97'));glow('',0)
 for(let i=0;i<9;i++)box(W/2-r,sy-r*.25+i*r*.14,2*r,r*(.012+i*.009),'#961762')
 for(let layer=0;layer<3;layer++){
 let x=-80,y=Y
 while(x<W){let u=x+20+rand()*65,v=Y-35-(.24+Math.min(1,Math.abs(u-W/2)/W*4))*(.25+rand()*.7)*r*(1-layer*.34)
 let col=['#69288f','#37176c','#180e40'][layer]
 poly(col,x,y,u,v,u,Y,x,Y);poly('#ee59ff77',x,y,u,v,x,y+2);poly('#b04bea44',x,y,u,v,x+10,y+22);x=u;y=v}
 }
 let pitch=F*2.72
 box(0,Y-34,W,45,'#080722')
 for(let j=-7;j<=7;j++){
 let x=W/2+j*pitch
 c.save();c.translate(x,Y-F*.68-19);c.scale(Math.min(1,F/85),Math.min(1,F/85))
 c.font='italic 900 26px sans-serif';c.textAlign='center';glow('#f536ff');c.fillStyle='#fff';c.fillText(String(j+5).padStart(2,'0'),0,5)
 for(let s of [-1,1]){c.save();c.scale(s,1)
 for(let i=0;i<3;i++){let a=30+i*15;poly('#ff80ed',a,-5,a+12,-17,a+19,-17,a+7,-5,a+19,7,a+12,7)}
 c.restore()}
 c.restore()
 }
 glow('#ff00c3');box(0,Y-35,W,3,'#ff90ff');glow('',0)
 bg=surface(cv.width,cv.height);bg.getContext('2d').drawImage(cv,0,0)
 // Cache extra lanes for the view from either side of the approach.
 pad=Math.ceil(L*.8*(H-Y)/(B-Y))
 floor=surface(Math.ceil((W+2*pad)*d),cv.height)
 c=floor.getContext('2d');c.scale(d,d);c.translate(pad,0)
 c.save();c.translate(W/2,0)
 const width=y=>F+(L-F)*(y-Y)/(B-Y),end=width(H)
 box(-W/2-pad,Y-1,W+2*pad,H,'#08071b')
 function strip(a,b,f,top=Y-1,bot=H){poly(f,a*width(top),top,b*width(top),top,b*width(bot),bot,a*width(bot),bot)}
 for(let j=-6;j<=6;j++){
 let n=j*2.72
 strip(n-1,n+1,grad(0,Y,0,H,'#bb6086','#efad73','#e79659','#bb613e'))
 for(let k=0;k<32;k++){
 let a=n-1+k/16
 strip(a,a+.002,'#51143955')
 let y=Y-1
 while(y<H){let v=y+width(y)*(.27+rand()*.5);strip(a,a+.0625,rand()<.5?'#ffea9170':'#71263a28',y,v);strip(a,a+.0625,'#5e233d55',v,v+.65);y=v}
 for(let m=0;m<24;m++){let z=a+rand()*.06,t=Y+rand()*(H-Y);strip(z,z+.001,rand()<.5?'#ffefd04a':'#833a362b',t,t+rand()*160)}
 }
 for(let s of [-1,1]){
 let a=n+s
 strip(a,a+s*.22,grad(0,Y,0,H,'#35215c','#12122f','#241441'))
 for(let i=0;i<12;i++)strip(a+s*i*.018,a+s*(i+1)*.018,'rgba(2,1,20,'+Math.sin(i*.25)*.85+')')
 strip(a,a+s*.012,'#ffe1a7')
 strip(a+s*.23,a+s*.49,'#23194a')
 strip(a+s*.29,a+s*.43,'#100b2a')
 glow('#962fff',15);strip(a+s*.24,a+s*.265,'#c896ff');glow('',0)
 strip(a-s*.19,a,grad(0,Y,0,H,'#ff7bde66','#fff3cb55','#ffbb9300'))
 }
 if(j)strip(n-1.36,n+1.36,'#1e0d54a6')
 }
 for(let i=-3;i<=3;i++){let y=Y+(B-Y)*(.36+.052*Math.abs(i)),x=width(y)*i*.24;poly('#72322cbb',x,y-8,x-7,y+6,x,y+3,x+7,y+6)}
 for(let i=-3;i<=3;i++)oval(i*L*.2,B-13,4,2,'#602142')
 c.restore()
 box(-pad,B-30,W+2*pad,H-B+30,grad(0,B-30,0,H,'#11092500','#09061ba6'))
 c=cv.getContext('2d')
 draw()
}
function marble(){
 orb=surface(500,500);let a=orb.getContext('2d');a.translate(250,250);a.beginPath();a.arc(0,0,248,0,7);a.clip()
 for(let y=-250;y<250;y++){
 for(let x=-250;x<250;x+=2){
 let u=x/43,v=y/47,t=Math.sin(u+Math.sin(v)*2+Math.sin(3*v+u)*.4)+Math.cos(v*2+u+Math.sin(u*2))+Math.sin(v*5+u*3)*.2+rand()*.12
 a.fillStyle='hsl('+(264+t*9)+',90%,'+(46+13*Math.sin(t*3)+6*Math.sin(t*11)+4*t)+'%)';a.fillRect(x,y,2,1)
 }}
 let g=a.createRadialGradient(-55,-90,40,0,0,250);['#ffafff50','#6014e122','#18014d88','#0b032fee','#bc66ff'].forEach((v,i)=>g.addColorStop([0,.45,.72,.94,1][i],v));a.fillStyle=g;a.fillRect(-250,-250,500,500)
 for(let [x,y,r] of [[-59,-91,22],[20,-115,22],[21,-18,29]]){a.beginPath();a.ellipse(x,y,r,r*.88,-.3,0,7);a.strokeStyle='#b07eff';a.lineWidth=5;a.stroke();a.fillStyle='#0a0221';a.fill()}
 for(let s of [-1,1]){a.save();a.scale(s,1);a.fillStyle='#ffffffbb';a.beginPath();a.ellipse(146,-137,57,10,.85,0,7);a.fill();a.restore()}
}
let pins=[],frames=[[]],busy=false,z=0,offset=0,muted=false,raf,ended=true
let players=[{name:'Player 1',frames,hand:1,bumpers:false}],current=0
let mode=modes[0],full=10,gate=13.45,half=1
function rack(frame=frames.length){
 full=mode.pins(frame)
 pins=freshRack(full)
 half=rackShape(full).half
 boundary=half-.19
 gate=full>10?entry(pins):13.45
}
// Screen size of the drawn lane, and of one unit on it. The flat view keeps the
// lane fixed and shrinks everything on it instead.
function reach(t){return L/(1+(L/F-1)*t/14)}
function scale(t){return reach(t)/half}
function yAt(t){return Y+(B-Y)*(reach(t)-F)/(L-F)}
function pin(x,y,h,angle=0,length=1){
 c.save();c.translate(x,y);if(!angle)oval(0,0,h*.3,h*.065,'#270e3599')
 c.rotate(angle);c.scale(h/115,h*length/100)
 c.beginPath();c.moveTo(-11,0);c.bezierCurveTo(-34,-36,-5,-46,-8,-70);c.bezierCurveTo(-24,-110,24,-110,8,-70);c.bezierCurveTo(5,-46,34,-36,11,0);c.closePath()
 c.fillStyle=grad(-19,0,19,0,'#7162a3','#e5dafa','white','#fffbee','#aa91c8');c.fill();c.strokeStyle='#36134388';c.lineWidth=1.4;c.stroke();c.clip()
 for(let t of [-68,-60])box(-14,t,28,5,'#f01937')
 c.restore()
}
// The chosen mode and theme stay on this device, like the players.
const recall=(key,list)=>{try{return Math.max(0,list.findIndex(o=>o.name===localStorage.getItem('neon-lanes.'+key)))}catch{return 0}}
const store=(key,value)=>{try{localStorage.setItem('neon-lanes.'+key,value)}catch{}}
let theme=-1,pickedMode=recall('mode',modes)
function dress(i){
 if(!view||i===theme)return
 theme=i
 const {gold,aqua}=themes[i],root=document.body.style
 root.setProperty('--gold',gold);root.setProperty('--aqua',aqua)
 view.dress(themes[i]);store('theme',themes[i].name)
}
function choices(el,list,chosen,choose){
 el.replaceChildren(...list.map((item,i)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=item.name
   b.setAttribute('aria-pressed',String(i===chosen))
   if(item.glowA!==undefined)for(const [key,color] of [['--a',item.sign[0]],['--b',item.gold]])b.style.setProperty(key,color)
   b.onclick=()=>{choose(i);el.children[i].focus()}
   return b
 }))
}
function showChoices(){
 choices($('#modes'),modes,pickedMode,i=>{pickedMode=i;showChoices()})
 $('#about').textContent=modes[pickedMode].about+' Best possible score: '+perfect(modes[pickedMode])+'.'
 choices($('#themes'),themes,theme,i=>{dress(i);showChoices();draw()})
}
$('#theme').onclick=()=>{
 if(busy||drag||!view)return
 dress((theme+1)%themes.length);draw()
 const {name}=themes[theme]
 announce(name,0)
 setTimeout(()=>{if($('#result').textContent===name)$('#result').textContent=''},900)
}
let granny=false
function chooseStyle(twoHanded){
 if(busy||drag||dlg.open)return
 granny=twoHanded
 if(document.activeElement.closest('.styles'))document.activeElement.blur()
 $('#classic').setAttribute('aria-pressed',String(!granny))
 $('#granny').setAttribute('aria-pressed',String(granny))
 draw()
}
$('#classic').onclick=()=>chooseStyle(false)
$('#granny').onclick=()=>chooseStyle(true)
let bumpers=false,returnTime=-10
let resetPhase=-1,order=[0,1,2,3]
const look={active:false,yaw:0,pitch:0,blend:0,waiting:false}
function centerRack(){
 look.yaw=-.88;look.pitch=-.77
 draw()
}
function setLook(active,waiting=false){
 if(busy||drag||dlg.open)return
 look.active=active;look.waiting=waiting;look.blend=active?1:0
 document.body.classList.toggle('looking',active)
 $('#look span').textContent=waiting?'Find return':active?'Back to bowl':'Look around'
 $('#look').setAttribute('aria-pressed',String(active))
 $('#face').textContent=waiting?'Center rack':'Face the lane'
 if(active){
   const list=$('#choices')
   list.replaceChildren()
   order.forEach((id,i)=>{
     const b=document.createElement('button'),data=balls[id]
     b.style.setProperty('--ball',data.color)
     b.textContent=data.lb+' lb'
     b.setAttribute('aria-label',data.name+', '+data.lb+' pounds')
     b.title=(i+1)+' · '+data.name
     b.onclick=()=>pickBall(id)
     list.append(b)
   })
   if(waiting)cv.animate([{opacity:.16},{opacity:1}],{duration:300})
   returnTime=performance.now()/1000
   if(view)sfx('return')
   centerRack()
 }else draw()
}
function pickBall(id){
 if(!look.active||busy||drag||id===undefined)return
 order=[id,...order.filter(i=>i!==id)]
 sfx('rack')
 look.yaw=Math.atan2(Math.sin(look.yaw),Math.cos(look.yaw))
 busy=true;document.body.classList.add('busy')
 const start=performance.now()
 function turn(now){
   const q=view?Math.min(1,Math.max(0,(now-start)/480)):1
   look.blend=1-q*q*(3-2*q)
   if(q<1){draw();requestAnimationFrame(turn);return}
   busy=false;document.body.classList.remove('busy')
   setLook(false);update()
 }
 requestAnimationFrame(turn)
}
function lookButton(){
 if(look.waiting)centerRack()
 else setLook(!look.active)
}
$('#look').onclick=lookButton
$('#face').onclick=lookButton
if(!view)document.body.classList.add('flat')
function toggleRails(){
 if(busy||drag||look.active||dlg.open)return
 players[current].bumpers=!bumpers
 remember(players)
 applyRails()
 draw()
}
function applyRails(){
 const enabled=players[current].bumpers
 if(enabled!==bumpers)sfx('motor',enabled)
 bumpers=enabled
 $('#bumper span').textContent=bumpers?'Bumpers on':'Bumpers off'
 $('#bumper').setAttribute('aria-pressed',String(bumpers))
}
$('#bumper').onclick=toggleRails
let boundary=.81
// How far this throw strays from the chosen line. Zero while aiming.
let wobble=steady
function freePath(t){
 const q=t/14
 return offset+(+aim.value+wobble.aim)*.011*q+(+spin.value+wobble.spin)*(granny?.003:.006)*q*q*q
}
function path(t){
 const x=freePath(t)
 // Mirror the lateral travel at each rail, including multiple banks.
 return bumpers?boundary-Math.abs(((x+boundary*5)%(boundary*4))-2*boundary):x
}
const backgroundPins=freshRack()
let replay
function draw(){
 const opacity=resetPhase<0?1:Math.max(0,1-resetPhase*5)
 if(view)return view.draw({hand:players[current].hand,trace,opacity,granny,z,offset,wind,follow,path,busy,pins:replay?.pins??pins,gate,half,ball:replay?.ball??ball,gutter,ditch,spin:+spin.value,look,bumpers,returnTime,sfx,order,resetPhase,replay})
 if(!bg)return
 c.save()
 let zoom=1+Math.min(1,z/14)*Math.min(1.15,W/F*.41-1)
 const near=Math.max(0,1-z/5)
 const lean=offset/half*L*near/(B-Y)
 const pan=y=>lean*(y-Y)
 const dip=granny?Math.min(32,(B-Y)*.1)*near:0
 c.translate(W/2,Y+Math.min(z/14,1)*H*.21+dip);c.scale(zoom,zoom);c.translate(-W/2,-Y)
 c.drawImage(bg,0,0,W,H)
 c.save();c.transform(1,0,-lean,1,lean*Y,0)
 c.drawImage(floor,-pad,0,W+2*pad,H);c.restore()
 c.translate(W/2,0)
 c.globalAlpha=.86;for(let j=-5;j<=5;j++)if(j){
 for(const p of backgroundPins)pin((j*2.72+p.x)*F,yAt(p.z),F*.56)
 }
 c.globalAlpha=1
 for(let p of [...pins].sort((a,b)=>b.z-a.z)){
   if(p.height<-.45||p.z<8)continue
   const raised=!p.down&&resetPhase>=.14&&resetPhase<.87
   const lift=raised?Math.min(1,(resetPhase-.14)/.16,(.87-resetPhase)/.16):0
   const depth=p.down&&resetPhase>.31?Math.max(p.z,13.55+2.35*(resetPhase-.31)/.23):p.z
   const k=scale(depth),x=p.x*k,y=yAt(depth)-lift*k*.38,h=k*.61
   const axis=p.axis||{x:0,y:1,z:0}
   const vx=axis.x,vy=axis.y+axis.z*(y-yAt(p.z+1))/k
   if(p.axis&&p.height<.5)oval(x,y,h*.32,h*.055,'#270e3533')
   if(axis.y>.95&&!(p.height>.32)){c.save();c.globalAlpha=.22;c.translate(x,y);c.scale(1,-.94);pin(0,0,h);c.restore()}
   pin(x-vx*k*pinCenter,y-((p.height??pinCenter)-vy*pinCenter)*k,h,Math.atan2(vx,vy),Math.max(.33,Math.hypot(vx,vy)))
 }
 if(resetPhase>.025&&resetPhase<.81){
   const depth=13.55+2.35*Math.max(0,Math.min(1,(resetPhase-.31)/.23,(.7-resetPhase)/.14))
   const drop=Math.min(1,resetPhase/.22,(.81-resetPhase)/.16)
   const k=scale(depth),base=yAt(depth)-k*(1-drop)
   box(-k*half,base-k*.16,2*k*half,k*.16,'#15132d')
   box(-k*half,base-k*.14,2*k*half,k*.023,'#50ffef')
 }
 if(bumpers){
   for(const sign of [-1,1])stroke('#3affeb',6,sign*F,Y,sign*L-pan(B),B)
 }
 if(!busy){
 for(let t=.5;t<13;t+=.16+t*.041)oval(path(t)*scale(t)-pan(yAt(t)),yAt(t),scale(t)*.012,scale(t)*.008,'#fff')
 let x=path(13)*scale(13)-pan(yAt(13)),y=yAt(13);poly('#fff',x,y-9,x-8,y+5,x,y+2,x+8,y+5)
 }
 if(trace.length&&opacity){
   c.save();c.globalAlpha=opacity;c.beginPath()
   for(const p of trace)c.lineTo(p.x*scale(p.z)-pan(yAt(p.z)),yAt(p.z))
   c.strokeStyle='#58fffe';c.lineWidth=3;glow('#b632ff');c.stroke();c.restore()
 }
 const t=ball?.z??z,s=scale(Math.max(0,t))
 const x=(ball?.x??(gutter?ditch:Math.max(-half-.12,Math.min(half+.12,path(z)))))*s
 const y=yAt(t)-(ball?ball.y-.185:0)*s+(gutter?.09*s:0)
 if(t<16&&(!ball||ball.y>-.5))firstPerson(x-pan(yAt(t)),y,s)
 c.restore()
}
function total(p){return scores(p.frames,mode).filter(Number.isInteger).at(-1)??0}
// A spare can take the whole rack, after a gutter ball or in the tenth frame.
function mark(f,j,frame=frames.length){
 const n=f[j],all=mode.pins(frame)
 if(j&&f[j-1]!==all&&f[j-1]+n===all&&(j===1||f[0]===all))return '/'
 return n===all?'X':n||'–'
}
function update(){
 const roster=$('#roster')
 roster.replaceChildren()
 if(players.length>1)players.forEach((p,i)=>{
   const row=document.createElement('div'),name=document.createElement('span'),score=document.createElement('b')
   if(current===i)row.className='turn'
   name.textContent=p.name;score.textContent=total(p)
   row.append(name,score);roster.append(row)
 })
 $('#explore strong').textContent=players.length>1?players[current].name+' · Pick a ball':'Pick a ball'
 let sc=scores(frames,mode),html=''
 for(let i=0;i<10;i++){
 let f=frames[i]||[],marks=f.map((n,j)=>mark(f,j,i+1))
 html+='<div class="cell '+(i===frames.length-1?'active':'')+'"><small>'+(i+1)+'</small><div>'+marks.join(' ')+'</div>'+(sc[i]??'')+'</div>'
 }
 $('#board').innerHTML=html+'<div class=total><small>TOTAL</small>'+(sc.filter(Number.isInteger).at(-1)||0)+'</div>'
 $('#board').classList.toggle('dense',mode.pins(10)>10)
 $('.stats').innerHTML='FRAME <b>'+frames.length+' / 10</b><i></i>'+(mode===modes[0]?'ROLL <b>'+(frames.at(-1).length+1):'PINS <b>'+pins.filter(p=>!p.down).length)+'</b>'
 $('#weight').textContent=balls[order[0]].lb+' lb'
 $('#weight').style.setProperty('--ball',balls[order[0]].color)
 readouts()
 draw()
}
function readouts(){
 for(let el of [aim,spin])el.previousElementSibling.textContent=el.value==0?'Center':(el.value<0?'L ':'R ')+Math.abs(el.value)+'%'
}
let gutter=false,ditch,ball,simulate,follow=0,wind=0,power=0
function roll(v=9.75){
 if(busy||dlg.open||drag||look.active)return
 unlock()
 let bank=0
 trace.push({x:offset,z:0})
 busy=true;document.body.classList.add('busy')
 wobble=release()
 v*=wobble.speed
 let last=performance.now(),carry=0,elapsed=0,after=0,fallen=0,clear=0,lastFall=0
 cheered=false
 // A big rack would stop a real ball halfway.
 const weight=balls[order[0]].lb,heft=1+(rackShape(full).rows-4)*.12
 const startWind=wind,duration=(granny?.93:.81)+(weight-13)*.035
 v*=1-(weight-13)*.035
 if(granny)v*=.78
 function tick(now){
   const dt=Math.min(.08,(now-last)/1000)
   last=now;elapsed+=dt
   if(elapsed<duration){
     const q=elapsed/duration
     wind=startWind*(1-q)+Math.sin(q*Math.PI)*.68
     follow=q*q*.52
     draw();raf=requestAnimationFrame(tick);return
   }
   if(!z){sfx('roll',v)}
   wind=0;follow=Math.min(1,.52+(elapsed-duration)*2.5)
   carry+=dt
   // If a big crash outruns the phone, let time slow down instead of the frame rate.
   const deadline=performance.now()+13
   let stepped=0
   while(carry>=1/240){
     if(performance.now()>deadline){carry=0;break}
     carry-=1/240;stepped+=1/240
     if(z<gate){
       z=Math.min(gate,z+v/240*(.85+.15*Math.min(1,z/13.45)))
       const nextBank=Math.floor((freePath(z)+boundary)/(2*boundary))
       if(bumpers&&nextBank!==bank){sfx('rail',path(z));bank=nextBank}
       if(!gutter&&Math.abs(path(z))>half+.02){gutter=true;sfx('gutter',path(z));ditch=Math.sign(path(z))*(half+.12)}
     }else{
       after+=1/240
       if(!gutter){
         if(!simulate)simulate=impact(pins,path(z),(path(z+.01)-path(z))*100*v,v,
           force=>sfx('pins',Math.min(.48,force*.055)),bumpers?side=>sfx('rail',side):null,weight*.45359237*heft,gate,half)
         ball=simulate()
       }
       z+=v/240
     }
     const depth=ball?.z??z
     if(depth<=15.6&&depth-trace.at(-1).z>=.04)
       trace.push({x:ball?.x??(gutter?ditch:path(z)),z:depth})
   }
   if(view&&!gutter&&z>gate-3.45)film.record(stepped,pins,ball??{x:path(z),y:.185,z},simulate)
   if(simulate){
     const down=pins.filter(p=>p.down).length
     while(fallen<down){sfx('pinDown',{count:++fallen,total:full});lastFall=after}
     // Celebrate as the last pin goes, once it has clearly stayed down.
     clear=down===pins.length?clear+stepped:0
     if(clear>.1&&!cheered)cheer(down)
   }
   draw()
   // Falling pins keep knocking others over in a big rack.
   const busyPins=pins.some(p=>p.settling)||full>10&&after-lastFall<.6
   if(after<(gutter?.45:2.05)||after<(full>10?6:3.5)&&busyPins)raf=requestAnimationFrame(tick)
   else settle(now)
 }
 raf=requestAnimationFrame(tick)
}
let cheered=false
const calm=matchMedia('(prefers-reduced-motion: reduce)')
// Strikes in a row for this player, counting the one that n would complete.
function streak(n){
 const marks=frames.flatMap((f,i)=>{
   const rolls=i===frames.length-1?[...f,n]:f
   return rolls.map((_,j)=>mark(rolls,j,i+1))
 })
 let count=0
 while(marks.at(-1-count)==='X')count++
 return count
}
function announce(text,power){
 const el=$('#result')
 el.textContent=text
 el.className='';void el.offsetWidth
 el.className=power>1?'big':power?'pop':''
 if(power)sparks.burst(power)
}
function cheer(n){
 cheered=true
 const f=[...frames.at(-1),n],row=streak(n)
 if(mark(f,f.length-1)==='X'){
   celebrate('strike',row)
   announce(['STRIKE!','DOUBLE!','TURKEY!'][row-1]??row+' IN A ROW!',2+row)
 }else{celebrate('spare');announce('SPARE!',2)}
}
function settle(start){
 let n=pins.filter(p=>p.down).length,f=frames.at(-1)
 f.push(n)
 const shown=mark(f,f.length-1),st=shown==='X',sp=shown==='/'
 if(st||sp){
   if(!cheered){f.pop();cheer(n);f.push(n)}
 }else if(n>=full*.8&&pins.length===full){celebrate('good');announce('NICE! '+n+' PINS',1)}
 else{sfx('score');announce(gutter?'GUTTER':n+' PIN'+(n===1?'':'S'),0)}
 update()
 const standing=pins.filter(p=>!p.down).map(({x,z})=>({x,z}))
 const nextFrame=frames.length<10&&(mode.single||f.length===2||n===full)
 const finished=frames.length===10&&(mode.single||f.length===3||f.length===2&&f[0]+f[1]<full)
 ended=finished&&current===players.length-1
 const fresh=finished||nextFrame||!standing.length
 function reset(now){
   const prev=resetPhase
   resetPhase=Math.max(0,(now-start-530)/2140)
   if(resetPhase>.03)$('#result').textContent=''
   if(prev<.14&&resetPhase>=.14)sfx('motor',true)
   if(prev<.31&&resetPhase>=.31)sfx('sweep')
   if(prev<.56&&resetPhase>=.56){
     if(ended)pins=[]
     else if(fresh)rack(frames.length+(nextFrame&&current===players.length-1?1:0))
     else pins=standing
   }
   if(prev<.82&&resetPhase>=.82&&!ended)sfx('rack')
   draw()
   if(resetPhase<1){requestAnimationFrame(reset);return}
   resetPhase=-1
   if(ended){
     const most=perfect(mode),flawless=Math.max(...players.map(total))===most
     celebrate(flawless?'perfect':'finish');sparks.burst(flawless?6:3)
     const ranked=[...players].sort((a,b)=>total(b)-total(a))
     const title=players.length===1?'Game over':total(ranked[0])===total(ranked[1])?'Tie game':ranked[0].name+' wins!'
     modal(title,ranked.map(p=>p.name+'   ·   '+total(p)+' / '+most).join('\n'),'Play again',()=>setup())
     return
   }
   if(nextFrame||finished){
     players[current].granny=granny
     current=(current+1)%players.length
     if(current===0)for(const p of players)p.frames.push([])
     frames=players[current].frames
   }
   clearShot()
   applyRails()
   chooseStyle(players[current].granny??false)
   setLook(true,true)
   update()
 }
 if(!cheered||!view||calm.matches){requestAnimationFrame(reset);return}
 let echo
 document.body.classList.add('replaying')
 film.play({
   show(shot){replay=shot;draw()},
   hit(){echo=slowCrash()},
   done(skipped){
     if(skipped)echo?.()
     replay=null;document.body.classList.remove('replaying')
     $('#result').textContent=''
     start=performance.now();requestAnimationFrame(reset)
   }
 })
}
function clearShot(){
 trace.length=0;ink.clear();film.clear()
 ball=simulate=null;wobble=steady;gutter=false;follow=power=wind=z=offset=0
 aim.value=spin.value=0
 busy=false;document.body.classList.remove('busy')
}
function modal(title,text,label,action){
 $('#setup').hidden=true
 $('h2').textContent=title;$('dialog p').textContent=text;$('#ok').textContent=label;$('#cancel').hidden=ended||!action;$('#cancel').style.display=ended||!action?'none':''
 $('#ok').onclick=()=>{dlg.close();action?.()};dlg.showModal()
}
function restart(settings=players){
 players=settings.map(({name,hand,bumpers})=>({name,hand,bumpers,frames:[[]]}))
 current=0;frames=players[0].frames
 clearShot();applyRails();setLook(false);ended=false;chooseStyle(false);rack();update()
}
function setup(lineup=players){
 pickedMode=ended?recall('mode',modes):modes.indexOf(mode);showChoices()
 const read=playerSetup(lineup,()=>$('#ok').click())
 modal(ended?'Who’s bowling?':'Players',ended?'Up to four can play. Pass this device after each frame.':'Pass this device after each frame. Starting a new game clears all scores.','Start game',()=>{
   const chosen=read()
   remember(chosen)
   store('mode',modes[pickedMode].name);mode=modes[pickedMode]
   restart(chosen)
 })
 $('#setup').hidden=false
 $('#ok').focus({preventScroll:true})
}
$('#players').onclick=()=>{if(!busy&&!drag)setup()}
dlg.oncancel=e=>{if(ended)e.preventDefault()}
// Browsers can force a dialog closed. Without a game in progress, return to setup.
dlg.onclose=()=>{if(ended&&!dlg.open)setup()}
$('#cancel').onclick=()=>dlg.close()
// Closing returns focus to the button that opened the dialog, where Space
// would press it again instead of rolling.
dlg.addEventListener('close',()=>{if(!dlg.open)document.activeElement?.blur()})
$('#reset').onclick=()=>{if(!busy&&!drag)modal('Restart game?','Your current score will be cleared.','Restart',restart)}
$('#help').onclick=()=>{if(!busy&&!drag)modal('How to play','Switch on Bumpers to bank shots off the rails. Look around opens at the ball return. Drag to turn. After a shot tap a ball or press 1–4 to pick its weight and bowl again. Find return recenters the rack. Choose Classic for a one-handed swing or Granny for a slower two-handed roll between your legs with less hook. Press G to switch. Slide sideways to move. Swipe up to throw. The first half sets your aim. Bend the finish left or right to hook the ball. Swipe faster for power. Tap the sliders icon for manual controls. Players starts a shared game for up to four on this device. Keyboard controls are ← → for aim, A / D for spin and Space to roll. Clear every pin in one roll for a strike or two for a spare. Pin Pile-Up adds a row of pins each frame. Mega Rack gives you one throw at 105 pins in each frame. The palette button changes the alley.','Got it')}
$('#sound').onclick=()=>{muted=!muted;mute(muted);$('#sound').setAttribute('aria-pressed',String(muted));$('#waves').style.opacity=muted?0:1}
$('#roll').onclick=()=>roll()
let lastClick=0
function adjust(){
 if(performance.now()-lastClick>85){sfx('adjust');lastClick=performance.now()}
}
aim.oninput=spin.oninput=()=>{adjust();update()}
// A touch only counts as a user gesture once the finger lifts.
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(type,unlock,true)
document.addEventListener('click',e=>{if(e.target.closest('button'))sfx('click')})
window.onkeydown=e=>{
 if(busy||drag||dlg.open)return
 let k=e.key
 if(e.repeat&&['l','b','g'].includes(k.toLowerCase()))return
 if(k.toLowerCase()==='l'||(look.active&&k==='Escape')){lookButton();return}
 if(look.active){
   if(/^[1-4]$/.test(k)){pickBall(order[+k-1]);return}
   if(k==='ArrowLeft')look.yaw+=.16
   if(k==='ArrowRight')look.yaw-=.16
   if(k==='ArrowUp')look.pitch=Math.min(.83,look.pitch+.12)
   if(k==='ArrowDown')look.pitch=Math.max(-1.35,look.pitch-.12)
   draw();return
 }
 if(k.toLowerCase()==='b'){toggleRails();return}
 if(e.target.closest('button')&&k===' ')return
 if(e.target.closest('nav')||k===' '&&e.target.closest('#options'))return
 if(k.toLowerCase()==='g')chooseStyle(!granny)
 if(k===' '&&e.target.closest('.styles')&&e.target.matches(':focus-visible'))return
 if(k===' '){e.preventDefault();roll()}
 if(['ArrowLeft','ArrowRight','a','d'].includes(k)){e.preventDefault();let el=k.length===1?spin:aim;el.value=+el.value+(['a','ArrowLeft'].includes(k)?-3:3);adjust();update()}
}
let drag
function sample(e,render=true){
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x;let dy=drag.y-e.clientY
 if(look.active){
   if(Math.hypot(dx,dy)<7&&!drag.moved)return
   drag.moved=true
   look.yaw=drag.yaw+dx*3.3/innerWidth
   look.pitch=Math.min(.83,Math.max(-1.35,drag.pitch-dy*2.6/innerHeight))
   if(render&&!view)draw()
   return
 }
 if(!drag.swing&&dy<15){
   drag.time=e.timeStamp
   drag.slideX=dx
   offset=Math.max(.22-half,Math.min(half-.22,drag.offset+dx/L))
   wind=Math.min(1,Math.max(0,-dy/80))
   if(render)draw()
   return
 }
 if(!drag.swing){
   drag.swing=true
   document.body.classList.add('swinging')
   if(dy<50)drag.time=Math.max(drag.time,e.timeStamp-65)
   drag.origin=drag.slideX??0
   if(Math.abs(drag.origin)<12){offset=drag.offset;drag.origin=0}
 }
 const x=dx-drag.origin
 const last=drag.points.at(-1)
 if(dy<last.y-10||dy<15)return
 if(dy<=last.y){dy=last.y;drag.points.pop()}
 drag.points.push({x,y:dy})
 if(!render)return
 ink.paint(drag)
 const mid=dy*.55,i=drag.points.findIndex(p=>p.y>=mid)
 const a=drag.points[i-1],b=drag.points[i]
 const halfway=a.x+(b.x-a.x)*(mid-a.y)/(b.y-a.y)
 const slope=halfway/mid,bend=x-slope*dy
 aim.value=drag.aim+slope*115
 spin.value=drag.spin+Math.sign(bend)*Math.max(0,Math.abs(bend)-4)*100/Math.max(38,dy*.33)
 wind=Math.min(1,dy/110)
 power=Math.min(1,dy/Math.max(1,e.timeStamp-drag.time)/1.15)
 readouts()
 draw()
 const shape=+spin.value===0?'Straight':(+spin.value<0?'Left':'Right')+' hook '+Math.abs(spin.value)+'%'
 $('.stats').innerHTML='POWER <b>'+Math.round(power*100)+'%</b><i></i><b>'+shape+'</b>'
}
cv.onpointerdown=e=>{
 if(busy||drag||dlg.open||e.button!==0)return
 ink.clear()
 cv.setPointerCapture(e.pointerId)
 drag={yaw:look.yaw,pitch:look.pitch,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,offset,aim:+aim.value,spin:+spin.value,points:[{x:0,y:0}]}
}
cv.onpointermove=e=>{
 // Preserve bends between display frames without redrawing the scene per sample.
 if(drag&&!look.active)for(const point of e.getCoalescedEvents?.()??[])sample(point,false)
 sample(e)
}
cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 sample(e)
 if(look.active){
   const tap=!drag.moved
   drag=null
   if(tap&&view)pickBall(view.pick(e.clientX,e.clientY))
   return
 }
 ink.release()
 const release=drag.y-e.clientY>44
 if(!release&&drag.swing){aim.value=drag.aim;spin.value=drag.spin}
 drag=null
 document.body.classList.remove('swinging')
 if(release)roll(6.5+power*8.5)
 else{wind=0;update()}
}
cv.onpointercancel=e=>{
 if(drag?.id!==e.pointerId)return
 aim.value=drag.aim;spin.value=drag.spin;offset=drag.offset
 ink.clear();document.body.classList.remove('swinging')
 drag=null;wind=0;update()
}
dress(recall('theme',themes))
window.onresize=resize;if(!view)marble();rack();resize();update()
document.fonts.ready.then(draw)
const previous=lastLineup()
setup(previous.length?previous:players)
if(view){
 let lastIdle=0
 function idle(now){
   // The ball return view moves with the finger, so it runs at the full frame rate.
   const due=look.active||!drag&&now-lastIdle>30
   if(!busy&&!dlg.open&&!document.hidden&&due){lastIdle=now;draw()}
   requestAnimationFrame(idle)
 }
 requestAnimationFrame(idle)
}

// Foreground poses use the held ball radius as a common scale.
function firstPerson(x,y,s){
 const held=Math.min(W*.145,H*.127,(B-Y)*.33)
 const release=Math.min(1,follow/.52)
 const open=Math.max(0,(follow-.52)/.48)
 const radius=held*(1-release)*(1+wind*.14)+s*.185*release
 const throwing=players[current].hand
 const side=granny?0:throwing*(1-release)*Math.min(held*.92,W*.46-throwing*x-held)
 const bx=x+side,by=y-radius-held*(1-release)*((granny?.31:.78)-wind*.68)
 const visible=Math.min(1,release*5)*Math.max(0,1-open*2)
 if(granny&&visible){
   for(const sign of [-1,1]){
     c.save();c.translate(x,B);c.scale(sign*held,held)
     c.globalAlpha=visible
     legs(wind,open)
     c.restore()
   }
 }
 c.save();glow('#29013a',15)
 oval(x,y,s*.21,s*.037,'#14032694');glow('',0)
 c.globalAlpha=.24;c.drawImage(orb,x-s*.185,y,s*.37,s*.24);c.restore()
 function arms(front){
   if(!visible)return
   for(const sign of granny?[-1,1]:[throwing]){
     c.save()
     c.translate(bx+sign*held*open*.64,by-held*open*.65)
     c.scale(sign*held,held);c.globalAlpha=visible
     hand(radius/held,front,open)
     c.restore()
   }
 }
 arms(false)
 c.save();c.translate(bx,by);c.rotate(z*3.7+spin.value*z*.013-wind*.23)
 if(order[0])c.filter="hue-rotate("+[0,135,-101,57][order[0]]+"deg)"
 c.drawImage(orb,-radius,-radius,radius*2,radius*2);c.restore()
 arms(true)
}
function stroke(color,width,...points){
 c.lineWidth=width;c.strokeStyle=color;c.lineJoin=c.lineCap='round'
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.stroke()
}
function legs(pull,open){
 c.translate(1.74+open*.45,.04+pull*.18)
 // Sneakers, laces and the bent knees of a wide stance.
 oval(0,-.4,.55,.9,'#24132466')
 oval(0,-.52,.46,.83,'#22162f')
 oval(0,-.58,.42,.78,'#fff5df')
 oval(0,-.59,.385,.71,grad(-.38,0,.38,0,'#8c193b','#ff5743','#b61c3a'))
 for(let i=0;i<3;i++)stroke('#fff1db',.046,-.18,-1+i*.105,.17,-.99+i*.105)
 stroke('#120f30',1.52,.47,.1,1.1,4)
 stroke(grad(-.3,0,1.12,0,'#393165','#554d85','#231945'),1.41,.47,.1,1.1,4)
 stroke('#a49ae4',.04,-.08,.12,.43,3)
}
function hand(r,front,open){
 const wristX=r*.83,wristY=r*.7
 const shade=grad(.54,.96,1.13,.32,'#b94a38','#ff955c','#ffd296')
 if(!front){
   const end=granny?2.8:5
   stroke('#552035',.79,wristX,wristY,end,4.6)
   stroke(shade,.71,wristX,wristY,end,4.6)
   const dx=(end-wristX)*.18,dy=(4.6-wristY)*.18
   stroke('#1a1234',1,wristX+dx,wristY+dy,end,4.6)
   stroke(grad(1,2,2.6,2,'#e8541d','#ffaa21','#ffe367'),.91,wristX+dx,wristY+dy,end,4.6)
   for(const [k,col] of [[.88,'#17132e'],[.76,'#28e3cd'],[.62,'#17132e']])
     stroke(col,.81,wristX+dx*k,wristY+dy*k,wristX+dx*(k+.07),wristY+dy*(k+.07))
   oval(wristX,wristY,.46,.43,shade)
   for(let i=0;i<4;i++)stroke(shade,.2,r*.86,r*.57-i*.097,r*(1.02-i*.035)+open*.13,-.08-i*.12-open*.5)
 }else{
   const skin=grad(.3,1.1,.94,.4,'#c95742','#ff9562','#ffcb8a')
   for(let i=0;i<3;i++){
     const x=.72-i*.17,y=.78+i*.097
     stroke('#9d3f36',.174,r*x,r*y,r*(x-.26),r*(y+.06)+open*.22)
     stroke(skin,.144,r*x,r*y,r*(x-.26),r*(y+.06)+open*.22)
   }
   stroke('#983a39',.255,r*.94,r*.56,r*.78,r*.31,r*.68,r*.22-open*.37)
   stroke(skin,.22,r*.94,r*.56,r*.78,r*.31,r*.68,r*.22-open*.37)
   oval(r*.69,r*.23-open*.37,.064,.068,'#ffd4ac')
 }
}
