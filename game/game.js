import {impact} from './physics.js'
const $=s=>document.querySelector(s),cv=$('canvas'),c=cv.getContext('2d'),[aim,spin]=document.querySelectorAll('input'),dlg=$('dialog')
let W,H,Y,B,L,F,bg,orb,seed=3,rand=()=> (seed=seed*16807%2147483647)/2147483647
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function poly(f,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.fillStyle=f;c.fill()}
function glow(color,r=12){c.shadowColor=color;c.shadowBlur=r}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function resize(){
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
 c.save();c.translate(W/2,0)
 const width=y=>F+(L-F)*(y-Y)/(B-Y),end=width(H)
 box(-W/2,Y-1,W,H,'#08071b')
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
 box(0,B-30,W,H-B+30,grad(0,B-30,0,H,'#11092500','#09061ba6'))
 bg=surface(cv.width,cv.height);bg.getContext('2d').drawImage(cv,0,0)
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
let pins=[],frames=[[]],busy=false,z=0,offset=0,muted=false,ac,raf,ended=false
function rack(){pins=[];for(let i=3;i>=0;i--)for(let j=0;j<=i;j++)pins.push({x:(j-i/2)*.396,z:14+i*.344})}
function scale(t){return L/(1+(L/F-1)*t/14)}
function yAt(t){return Y+(B-Y)*(scale(t)-F)/(L-F)}
function pin(x,y,h,angle=0,length=1){
 c.save();c.translate(x,y);if(!angle)oval(0,0,h*.3,h*.065,'#270e3599')
 c.rotate(angle);c.scale(h/100,h*length/100)
 c.beginPath();c.moveTo(-11,0);c.bezierCurveTo(-34,-36,-5,-46,-8,-70);c.bezierCurveTo(-24,-110,24,-110,8,-70);c.bezierCurveTo(5,-46,34,-36,11,0);c.closePath()
 c.fillStyle=grad(-19,0,19,0,'#7162a3','#e5dafa','white','#fffbee','#aa91c8');c.fill();c.strokeStyle='#36134388';c.lineWidth=1.4;c.stroke();c.clip()
 for(let t of [-68,-60])box(-14,t,28,5,'#f01937')
 c.restore()
}
function path(t){let q=t/14;return offset+aim.value*.011*q+spin.value*.006*q*q*q}
function draw(){
 if(!bg)return
 c.save()
 let zoom=1+Math.min(1,z/14)*Math.min(1.15,W/F*.41-1)
 c.translate(W/2,Y+Math.min(z/14,1)*H*.21);c.scale(zoom,zoom);c.translate(-W/2,-Y)
 c.drawImage(bg,0,0,W,H);c.translate(W/2,0)
 c.globalAlpha=.86;for(let j=-5;j<=5;j++)if(j){
 for(let i=3;i>=0;i--)for(let k=0;k<=i;k++)pin(j*2.72*F+(k-i/2)*.46*F,yAt(14+i*.43),F*.56)
 }
 c.globalAlpha=1
 for(let p of [...pins].sort((a,b)=>b.z-a.z)){
   if(p.height<-.45||p.z<8)continue
   const k=scale(p.z),x=p.x*k,y=yAt(p.z),h=k*.61
   const axis=p.axis||{x:0,y:1,z:0}
   const vx=axis.x,vy=axis.y+axis.z*(y-yAt(p.z+1))/k
   if(p.axis&&p.height<.5)oval(x,y,h*.32,h*.055,'#270e3533')
   if(axis.y>.95&&!(p.height>.32)){c.save();c.globalAlpha=.22;c.translate(x,y);c.scale(1,-.94);pin(0,0,h);c.restore()}
   pin(x-vx*k*.245,y-((p.height??.245)-vy*.245)*k,h,Math.atan2(vx,vy),Math.max(.33,Math.hypot(vx,vy)))
 }
 if(!busy){
 for(let t=.5;t<13;t+=.16+t*.041)oval(path(t)*scale(t),yAt(t),scale(t)*.012,scale(t)*.008,'#fff')
 let x=path(13)*scale(13),y=yAt(13);poly('#fff',x,y-9,x-8,y+5,x,y+2,x+8,y+5)
 }
 const t=ball?.z??z,s=scale(Math.max(0,t)),r=Math.min(s*.185,unit()*42+z*6)
 const x=(ball?.x??(gutter?ditch:Math.max(-1.12,Math.min(1.12,path(z)))))*s
 const y=yAt(t)-(ball?ball.y-.185:0)*s+(gutter?.09*s:0)
 if(z<3)bowler(offset*L)
 if(t<16&&(!ball||ball.y>-.5)){
 c.save();c.translate(x,y);glow('#29013a',16);oval(0,0,r*1.16,r*.21,'#140326cc');glow('',0)
 c.globalAlpha=.29;c.drawImage(orb,-r,0,r*2,r*1.25);c.globalAlpha=1
 c.translate(0,-r-lift());c.rotate(z*3.7+spin.value*z*.013);c.drawImage(orb,-r,-r,r*2,r*2);c.restore()
 }
 c.restore()
}
function scores(fs){
 let n=0,all=fs.flat(),idx=0
 return fs.map((f,i)=>{
 let count=i===9?f.length:f[0]===10||f[0]+f[1]===10?3:2
 let a=all.slice(idx,idx+count);idx+=f.length
 if(a.length<count||i===9&&(f.length<2||f[0]+f[1]>=10&&f.length<3))return ''
 n+=a.reduce((s,x)=>s+x,0);return n
 })
}
function update(){
 let sc=scores(frames),html=''
 for(let i=0;i<10;i++){
 let f=frames[i]||[],marks=f.map((n,j)=>j&&f[j-1]!==10&&f[j-1]+n===10&&(j===1||f[0]===10)?'/':n===10?'X':n||'–')
 html+='<div class="cell '+(i===frames.length-1?'active':'')+'"><small>'+(i+1)+'</small><div>'+marks.join(' ')+'</div>'+(sc[i]??'')+'</div>'
 }
 $('#board').innerHTML=html+'<div class=total><small>TOTAL</small>'+(sc.filter(Number.isInteger).at(-1)||0)+'</div>'
 $('.stats').innerHTML='FRAME <b>'+frames.length+' / 10</b><i></i>ROLL <b>'+(frames.at(-1).length+1)+'</b>'
 for(let el of [aim,spin])el.previousElementSibling.textContent=el.value==0?'Center':(el.value<0?'L ':'R ')+Math.abs(el.value)+'%'
 draw()
}
function noise(duration,freq,volume){
 if(muted||!ac)return
 let b=ac.createBuffer(1,Math.floor(duration*ac.sampleRate),ac.sampleRate),a=b.getChannelData(0)
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(1-i/a.length)
 let src=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain()
 src.buffer=b;f.frequency.value=freq;g.gain.value=volume;src.connect(f).connect(g).connect(ac.destination);src.start()
}
let gutter=false,ditch,ball,simulate,follow=0,wind=0,power=0
function roll(v=10){
 if(busy||dlg.open||drag)return
 if(window.AudioContext){ac??=new AudioContext();ac.resume()}
 busy=true;document.body.classList.add('busy')
 let last=performance.now(),carry=0,elapsed=0,after=0
 const startWind=wind
 function tick(now){
   const dt=Math.min(.08,(now-last)/1000)
   last=now;elapsed+=dt
   if(elapsed<.32){
     const q=elapsed/.32
     wind=startWind*(1-q)+Math.sin(q*Math.PI)*.68
     follow=q*q*.52
     draw();raf=requestAnimationFrame(tick);return
   }
   if(!z)noise(16/v,240,.6)
   wind=0;follow=Math.min(1,.52+(elapsed-.32)*2.5)
   carry+=dt
   while(carry>=1/240){
     carry-=1/240
     if(z<13.45){
       z=Math.min(13.45,z+v/240*Math.min(1,.36+z*.21))
       if(!gutter&&Math.abs(path(z))>1.02){gutter=true;ditch=Math.sign(path(z))*1.12}
     }else{
       after+=1/240
       if(!gutter){
         if(!simulate)simulate=impact(pins,path(z),(path(z+.01)-path(z))*100*v,v,
           force=>noise(.13,1100+force*140,Math.min(.48,force*.055)))
         ball=simulate()
       }
       z+=v/240
     }
   }
   draw()
   if(after<(gutter?.45:2.05))raf=requestAnimationFrame(tick)
   else settle()
 }
 raf=requestAnimationFrame(tick)
}
function settle(){
 let n=pins.filter(p=>p.down).length,f=frames.at(-1),sp=n===pins.length&&n<10
 f.push(n)
 $('#result').textContent=n===10?'STRIKE!':sp?'SPARE!':gutter?'GUTTER':n+' PIN'+(n===1?'':'S')
 update()
 setTimeout(()=>{
 pins=pins.filter(p=>!p.down).map(({x,z})=>({x,z}))
 ball=simulate=null;gutter=false;follow=power=0
 if(frames.length<10){if(f.length===2||n===10){frames.push([]);rack()}}
 else if(f.length===3||f.length===2&&f[0]+f[1]<10)ended=true
 else if(!pins.length)rack()
 $('#result').textContent='';z=offset=0;aim.value=spin.value=0
 if(ended)modal('Game over','Final score • '+scores(frames)[9]+' / 300','Play again',restart)
 else{busy=false;document.body.classList.remove('busy');update()}
 },1050)
}
function modal(title,text,label,action){
 $('h2').textContent=title;$('dialog p').textContent=text;$('#ok').textContent=label;$('#cancel').hidden=ended||!action;$('#cancel').style.display=ended||!action?'none':''
 $('#ok').onclick=()=>{dlg.close();action?.()};dlg.showModal()
}
function restart(){ended=busy=false;frames=[[]];document.body.classList.remove('busy');z=offset=0;aim.value=spin.value=0;rack();update()}
dlg.oncancel=e=>{if(ended)e.preventDefault()}
$('#cancel').onclick=()=>dlg.close()
$('#reset').onclick=()=>{if(!busy)modal('Restart game?','Your current score will be cleared.','Restart',restart)}
$('#help').onclick=()=>{if(!busy)modal('How to play','Slide sideways to move the bowler. Swipe up to throw. The first half sets your aim. Bend the finish left or right to hook the ball. Swipe faster for power. Or use the sliders and Roll. Keyboard controls are ← → for aim, A / D for spin and Space to roll. Clear all ten pins in one roll for a strike or two for a spare.','Got it')}
$('#sound').onclick=()=>{muted=!muted;$('#waves').style.opacity=muted?0:1}
$('#roll').onclick=()=>roll()
aim.oninput=spin.oninput=update
window.onkeydown=e=>{
 if(busy||drag||dlg.open||e.target.closest('nav'))return
 let k=e.key
 if(k===' '){e.preventDefault();roll()}
 if(['ArrowLeft','ArrowRight','a','d'].includes(k)){e.preventDefault();let el=k.length===1?spin:aim;el.value=+el.value+(['a','ArrowLeft'].includes(k)?-3:3);update()}
}
let drag
function sample(e){
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x;let dy=drag.y-e.clientY
 if(!drag.swing&&dy<15){
   drag.time=e.timeStamp
   offset=Math.max(-.78,Math.min(.78,drag.offset+dx/L))
   wind=Math.min(1,Math.max(0,-dy/80))
   draw();return
 }
 if(!drag.swing){
   drag.swing=true
   if(dy<50)drag.time=Math.max(drag.time,e.timeStamp-65)
   drag.origin=(offset-drag.offset)*L
   if(Math.abs(drag.origin)<12){offset=drag.offset;drag.origin=0}
 }
 const x=dx-drag.origin
 const last=drag.points.at(-1)
 if(dy<last.y-10||dy<15)return
 if(dy<=last.y){dy=last.y;drag.points.pop()}
 drag.points.push({x,y:dy})
 const mid=dy*.55,i=drag.points.findIndex(p=>p.y>=mid)
 const a=drag.points[i-1],b=drag.points[i]
 const halfway=a.x+(b.x-a.x)*(mid-a.y)/(b.y-a.y)
 const slope=halfway/mid,bend=x-slope*dy
 aim.value=drag.aim+slope*115
 spin.value=drag.spin+Math.sign(bend)*Math.max(0,Math.abs(bend)-4)*100/Math.max(38,dy*.33)
 wind=Math.min(1,dy/110)
 power=Math.min(1,dy/Math.max(1,e.timeStamp-drag.time)/1.15)
 update()
 $('.stats').innerHTML='POWER <b>'+Math.round(power*100)+'%</b><i></i> SPIN <b>'+spin.previousElementSibling.textContent+'</b>'
}
cv.onpointerdown=e=>{
 if(busy||drag||dlg.open||e.button!==0)return
 cv.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,offset,aim:+aim.value,spin:+spin.value,points:[{x:0,y:0}]}
}
cv.onpointermove=e=>{for(const pt of e.getCoalescedEvents?.()||[])sample(pt);sample(e)}
cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 sample(e)
 const release=drag.y-e.clientY>44
 drag=null
 if(release)roll(6.5+power*8.5)
 else{wind=0;update()}
}
cv.onpointercancel=()=>{drag=null;wind=0;update()}
window.onresize=resize;marble();rack();resize();update()
document.fonts.ready.then(draw)

function unit(){return Math.min((B-Y)*.0031,L*.0032,H*.00132)}
function lift(){return Math.max(0,(80+wind*55-follow*154)*unit())}
function bowler(x){
 const u=unit(),r=Math.min(42,L*.185/u)
 const d=Math.min(1,follow*1.6),swing=Math.max(0,follow-.52)*2
 c.save()
 c.globalAlpha=Math.max(0,1-z/2)
 c.translate(x-(r+63)*u,B+9*u)
 c.scale(u,u)
 c.lineCap=c.lineJoin='round'
 function limb(color,w,...points){
   c.beginPath();c.lineWidth=w;c.strokeStyle=color
   for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
   c.stroke()
 }
 const navy='#191338',skin=grad(-50,-160,85,-100,'#a94939','#ffab69','#ef8253')
 oval(0,-5,89,15,'#27112964')
 for(const side of [1,-1]){
   const toe=side===1?32-d*103:-28+d*30,heel=side===1?-16-d*34:-16
   const knee=side*24-d*18
   limb(navy,35,side*18,-118+d*20,knee,-63,toe,heel)
   limb('#353061',20,side*20,-115+d*20,knee-4,-63,toe-4,heel)
   limb('#7368a3',3,side*22-9,-109+d*20,knee-12,-63,toe-12,heel)
   limb('white',29,toe,heel-10,toe,heel)
   limb('#f25c46',5,toe-13,heel-8,toe+13,heel-8)
   oval(toe,heel+7,22,11,navy)
   oval(toe,heel+2,20,10,'#ec5142')
   limb('#fff4cb',5,toe-17,heel+9,toe+17,heel+9)
 }
 c.translate(12*d,32*d)
 c.rotate(.08*d-.045*wind)
 const reach=wind*.45+d
 limb(skin,23,-41,-178,-62-24*reach,-139-32*reach,-51-69*reach,-109-55*reach)
 oval(-51-69*reach,-108-55*reach,14,16,'#d66b45')
 limb(navy,36,-34,-188,-53-15*reach,-164-12*reach)
 limb('#1ecacb',31,-34,-188,-53-15*reach,-164-12*reach)
 let handX=77-24*swing, handY=-r-lift()/u-9-32*d-swing*162
 limb(skin,25,36,-183,57+wind*13,-134-65*swing,handX,handY)
 limb(navy,38,32,-189,46,-166-22*swing)
 limb('#20d2ce',33,32,-189,46,-166-22*swing)
 oval(handX,handY,15,17,'#fe995e')
 limb(navy,20,0,-216,0,-190)
 const shirt=new Path2D('M-44 -108 Q-36 -137 -48 -188 Q-44 -209 0 -210 Q44 -209 48 -188 Q36 -133 44 -108 Q0 -96 -44 -108Z')
 c.strokeStyle=navy;c.lineWidth=7;c.stroke(shirt)
 c.fillStyle=grad(-45,0,45,0,'#de5424','#ff9f29','#ffcf49','#ff8a17');c.fill(shirt)
 limb(navy,7,-42,-115,0,-111,42,-115)
 limb('#fff5c4',3,-42,-121,0,-117,42,-121)
 c.textAlign='center';c.font='16px race';c.fillStyle=navy;c.fillText('LANES',0,-175)
 c.font='51px race';c.fillText('07',0,-131)
 for(const side of [-1,1])oval(side*48,-231,12,16,skin)
 oval(0,-240,53,48,'#42203a')
 for(let i=0;i<6;i++)oval(-38+i*15,-216+Math.abs(i-2.5)*-3,14,15,'#341934')
 oval(44,-258,32,8,navy)
 oval(0,-265,55,40,grad(-53,0,55,0,'#084760','#00adae','#39ede0'))
 oval(0,-304,8,5,'#ffb431')
 c.beginPath();c.ellipse(0,-259,25,43,0,Math.PI,Math.PI*2);c.strokeStyle='#006e81';c.lineWidth=2;c.stroke()
 limb(navy,18,-50,-247,0,-242,50,-247)
 limb('#ffaa32',9,-16,-243,16,-243)
 c.restore()
}
