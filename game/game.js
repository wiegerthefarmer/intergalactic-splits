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
function rack(){pins=[];for(let i=3;i>=0;i--)for(let j=0;j<=i;j++)pins.push({x:(j-i/2)*.48,z:14+i*.43,v:0,w:0,a:0})}
function scale(t){return L/(1+(L/F-1)*t/14)}
function yAt(t){return Y+(B-Y)*(scale(t)-F)/(L-F)}
function pin(x,y,h,angle=0){
 c.save();c.translate(x,y);oval(0,0,h*.3,h*.065,'#270e3599')
 c.rotate(angle);c.scale(h/100,h/100)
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
 c.globalAlpha=1;for(let p of pins){
 let x=p.x*scale(p.z),y=yAt(p.z),h=scale(p.z)*.61
 if(!p.a){c.save();c.globalAlpha=.22;c.translate(x,y);c.scale(1,-.94);pin(0,0,h);c.restore()}
 pin(x,y,h,p.a)
 }
 if(!busy){
 for(let t=.5;t<13;t+=.16+t*.041)oval(path(t)*scale(t),yAt(t),scale(t)*.012,scale(t)*.008,'#fff')
 let x=path(13)*scale(13),y=yAt(13);poly('#fff',x,y-9,x-8,y+5,x,y+2,x+8,y+5)
 }
 let s=scale(z),r=s*.185,x=Math.max(-1.12,Math.min(1.12,path(z)))*s,y=yAt(z)
 if(z<16){
 c.save();c.translate(x,y);glow('#29013a',16);oval(0,0,r*1.16,r*.21,'#140326cc');glow('',0)
 c.globalAlpha=.29;c.drawImage(orb,-r,0,r*2,r*1.25);c.globalAlpha=1
 c.translate(0,-r);c.rotate(z*2.7);c.drawImage(orb,-r,-r,r*2,r*2);c.restore()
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
let speed,gutter
function step(dt){
 z+=dt*speed*Math.min(1,.36+z*.21)
 if(z<14&&Math.abs(path(z))>1.02)gutter=true
 for(let p of pins){
 if(!p.a&&!gutter&&Math.hypot(p.x-path(z),p.z-z)<.296){
 p.v=(p.x-path(z))*speed*1.4;p.w=speed*.73;p.a=.01;noise(.18,2600,.38)
 }
 if(!p.a)continue
 p.x+=p.v*dt;p.z+=p.w*dt;p.a=Math.sign(p.v||1)*Math.min(1.55,Math.abs(p.a)+dt*9)
 for(let q of pins)if(!q.a&&Math.hypot(q.x-p.x,q.z-p.z)<.255){
 q.v=(q.x-p.x)*speed*1.9+p.v*.29;q.w=(q.z-p.z)*speed*1.9+p.w*.32;q.a=.01;p.v*=.46;p.w*=.5;noise(.15,1700,.35)
 }
 p.v*=.981;p.w*=.981
 }
}
function roll(v=10){
 if(busy||dlg.open)return
 ac??=new AudioContext();ac.resume();busy=true;gutter=false;speed=v;document.body.classList.add('busy');noise(14/v,240,.6)
 let last=performance.now(),time=0,carry=0
 function tick(now){
 let dt=Math.min(.06,(now-last)/1000);last=now;time+=dt
 carry+=dt;while(carry>=.005){step(.005);carry-=.005}
 draw()
 if(time<17/v+.54)raf=requestAnimationFrame(tick);else settle()
 }
 raf=requestAnimationFrame(tick)
}
function settle(){
 let n=pins.filter(p=>p.a).length,f=frames.at(-1),sp=n===pins.length&&n<10
 f.push(n)
 $('#result').textContent=n===10?'STRIKE!':sp?'SPARE!':gutter?'GUTTER':n+' PIN'+(n===1?'':'S')
 update()
 setTimeout(()=>{
 pins=pins.filter(p=>!p.a)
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
$('#help').onclick=()=>{if(!busy)modal('How to play','Drag sideways to position the ball. Adjust aim and spin to shape the dotted path, then press Roll or Space. You can also swipe up toward the pins. Faster swipes add power. Use ← and → to aim, and A or D for spin. Clear all ten pins in one roll for a strike or two for a spare.','Got it')}
$('#sound').onclick=()=>{muted=!muted;$('#waves').style.opacity=muted?0:1}
$('#roll').onclick=()=>roll()
aim.oninput=spin.oninput=update
onkeydown=e=>{
 if(busy||dlg.open||e.target.closest('nav'))return
 let k=e.key
 if(k===' '){e.preventDefault();roll()}
 if(['ArrowLeft','ArrowRight','a','d'].includes(k)){e.preventDefault();let el=k.length===1?spin:aim;el.value=+el.value+(['a','ArrowLeft'].includes(k)?-3:3);update()}
}
let drag
cv.onpointerdown=e=>{if(!busy){cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,performance.now(),offset]}}
cv.onpointermove=e=>{
 if(!drag||busy)return
 let dx=e.clientX-drag[0],dy=drag[1]-e.clientY
 if(dy>30)aim.value=dx/dy*115
 else offset=Math.max(-.8,Math.min(.8,drag[3]+dx/L))
 update()
}
cv.onpointerup=e=>{if(drag&&drag[1]-e.clientY>45)roll(Math.min(15,7+6*(drag[1]-e.clientY)/(performance.now()-drag[2])));drag=null}
cv.onpointercancel=()=>drag=null
onresize=resize;marble();rack();resize();update()
