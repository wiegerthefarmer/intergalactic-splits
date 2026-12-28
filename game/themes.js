// Alley themes. Each one recolors the building and paints its own back wall,
// floor and lane signs. Paint sizes: walls 4096 x 1024, floors 1024 x 2048.
const rand=(a,b)=>a+Math.random()*(b-a)
const tau=Math.PI*2
function gradient(c,h,...stops){
 const g=c.createLinearGradient(0,0,0,h)
 stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s))
 return g
}
function fill(c,w,h,...stops){c.fillStyle=gradient(c,h,...stops);c.fillRect(0,0,w,h)}
function disc(c,x,y,r,style){c.fillStyle=style;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function shape(c,style,...points){
 c.fillStyle=style;c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.fill()
}
function stars(c,w,h,count){
 for(let i=0;i<count;i++){c.globalAlpha=rand(.3,1);disc(c,rand(0,w),rand(0,h),rand(.8,3),'#fff')}
 c.globalAlpha=1
}
function wood(c,w,h){
 for(let x=0;x<w;x+=32){
   for(let y=-Math.random()*500;y<h;){
     const len=360+Math.random()*650
     c.fillStyle='hsl('+(31+Math.random()*6)+' 66% '+(55+Math.random()*14)+'%)'
     c.fillRect(x,y,32,len+1)
     c.fillStyle='#64270966';c.fillRect(x,y,32,2);c.fillRect(x,y,1.4,len)
     for(let i=0;i<240;i++){
       c.fillStyle=Math.random()<.5?'#75290a18':'#ffefd323'
       c.fillRect(x+Math.random()*31,y+Math.random()*len,.3+Math.random(),Math.random()*155)
     }
     y+=len
   }
 }
}
function checkers(c,w,h){
 c.fillStyle='#f6efe0';c.fillRect(0,0,w,h)
 c.fillStyle='#23262d'
 for(let i=0;i<4;i++)for(let j=0;j<12;j++)if((i+j)%2)c.fillRect(i*w/4,j*h/12,w/4,h/12)
}
function deckPlates(c,w,h){
 c.fillStyle='#26304f';c.fillRect(0,0,w,h)
 for(let x=0;x<w;x+=128)for(let y=0;y<h;y+=128){
   c.fillStyle='hsl(226 34% '+rand(18,27)+'%)';c.fillRect(x+3,y+3,122,122)
   disc(c,x+14,y+14,3,'#5b6a94');disc(c,x+114,y+114,3,'#5b6a94')
 }
 c.fillStyle='#4be3ff55'
 for(let x=0;x<=w;x+=256)c.fillRect(x-2,0,4,h)
}
function ice(c,w,h){
 c.fillStyle='#b9dcee';c.fillRect(0,0,w,h)
 for(let i=0;i<900;i++){
   c.strokeStyle=Math.random()<.6?'#ffffff30':'#5b9cc525';c.lineWidth=rand(1,9)
   const x=rand(0,w),y=rand(-200,h)
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand(-30,30),y+rand(60,420));c.stroke()
 }
 for(let i=0;i<34;i++){
   let x=rand(0,w),y=rand(0,h),turn=rand(0,tau)
   c.strokeStyle='#ffffff90';c.lineWidth=rand(1,2.6);c.beginPath();c.moveTo(x,y)
   for(let k=0;k<7;k++){turn+=rand(-.6,.6);x+=Math.cos(turn)*40;y+=Math.sin(turn)*70;c.lineTo(x,y)}
   c.stroke()
 }
}
function neonWall(c,w,h){
 fill(c,w,h,'#0a0826','#261054','#77139e','#fd418c')
 c.fillStyle='#fff'
 for(let i=0;i<1200;i++)c.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,2)
 c.translate(w/2,0)
 const sun=c.createLinearGradient(0,150,0,900)
 sun.addColorStop(0,'#fff69c');sun.addColorStop(.43,'#ff9230');sun.addColorStop(1,'#ff287c')
 c.shadowColor='#ff415d';c.shadowBlur=95;c.fillStyle=sun
 c.beginPath();c.arc(0,605,370,0,7);c.fill();c.shadowBlur=0
 for(let i=0;i<10;i++){c.fillStyle='#93116c';c.fillRect(-370,530+i*47,740,i*2+4)}
 for(let j=0;j<3;j++){
   let a=-w/2,b=h
   while(a<w/2){
     let x=a+60+Math.random()*180,y=h-55-Math.min(1,Math.abs(x)/670)*(130+Math.random()*420)*(1-j*.28)
     c.fillStyle=['#70238e','#39135c','#130e33'][j]
     c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineTo(x,h);c.lineTo(a,h);c.fill()
     c.strokeStyle='#ff75ee';c.lineWidth=3;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
     c.fillStyle='#f555ff33';c.lineTo(x-50,y+130);c.fill()
     a=x;b=y
   }
 }
}
function pin(c,x,y,s,turn){
 c.save();c.translate(x,y);c.rotate(turn);c.scale(s,s)
 c.beginPath();c.moveTo(-26,0);c.bezierCurveTo(-78,-90,-14,-130,-20,-196);c.bezierCurveTo(-50,-290,50,-290,20,-196);c.bezierCurveTo(14,-130,78,-90,26,0);c.closePath()
 c.fillStyle='#fffaf0';c.fill();c.lineWidth=9;c.strokeStyle='#2b2430';c.stroke();c.clip()
 c.fillStyle='#e23b3b';c.fillRect(-60,-198,120,13);c.fillRect(-60,-174,120,13)
 c.restore()
}
function dinerWall(c,w,h){
 fill(c,w,h,'#8fdccd','#aee8da')
 c.save();c.translate(w/2,560)
 for(let i=0;i<48;i++)if(i%2){
   const a=i/48*tau,b=(i+1)/48*tau
   shape(c,'#fdf1d2',0,0,Math.cos(a)*2600,Math.sin(a)*2600,Math.cos(b)*2600,Math.sin(b)*2600)
 }
 for(const side of [-1,1])for(let i=0;i<5;i++){
   // Atomic starbursts along the wall.
   const x=side*(560+i*330),y=i%2?-250:-60,r=i%2?74:110
   for(let k=0;k<8;k++){
     const a=k*tau/8,long=k%2?r*.55:r
     shape(c,i%2?'#e8584f':'#f3a333',x+Math.cos(a)*long,y+Math.sin(a)*long,x+Math.cos(a+1.57)*9,y+Math.sin(a+1.57)*9,x-Math.cos(a+1.57)*9,y-Math.sin(a+1.57)*9)
   }
   disc(c,x,y,15,'#2b2430')
 }
 disc(c,0,0,370,'#2b2430');disc(c,0,0,355,'#fdf1d2');disc(c,0,0,325,'#e8584f')
 pin(c,-70,170,1.45,-.26);pin(c,70,170,1.45,.26)
 disc(c,0,150,112,'#2b2430');disc(c,0,150,103,'#2f7f9e');disc(c,-34,112,26,'#8ed0e4')
 for(const [x,y] of [[24,104],[52,122],[22,136]])disc(c,x,y,10,'#2b2430')
 c.restore()
 c.fillStyle='#e8584f';c.fillRect(0,820,w,18)
 for(let i=0;i<w/52;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?'#fdf7ea':'#2b2430';c.fillRect(i*52,838+j*52,52,52)}
}
function spaceWall(c,w,h){
 fill(c,w,h,'#02030d','#0a0b2a','#1b1046')
 c.globalCompositeOperation='screen'
 for(let i=0;i<46;i++){
   const x=rand(0,w),y=rand(100,h),r=rand(140,430),g=c.createRadialGradient(x,y,0,x,y,r)
   g.addColorStop(0,['#5b2bd055','#1277c94d','#c42f9c40'][i%3]);g.addColorStop(1,'#0000')
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 c.globalCompositeOperation='source-over'
 stars(c,w,h,1500)
 function planet(x,y,r,light,mid,dark,bands){
   const g=c.createRadialGradient(x-r*.45,y-r*.5,r*.1,x,y,r*1.15)
   g.addColorStop(0,light);g.addColorStop(.5,mid);g.addColorStop(1,dark)
   c.save();c.beginPath();c.arc(x,y,r,0,tau);c.clip();c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
   if(bands)for(let i=0;i<9;i++){c.fillStyle=i%2?'#fff2':'#40102426';c.beginPath();c.ellipse(x,y-r+i*r*.24,r*1.1,r*.085,-.16,0,tau);c.fill()}
   c.restore()
 }
 const x=w/2,y=500
 const ring=(from,to)=>{for(const [r,col,width] of [[520,'#ffd9a4cc',34],[462,'#d9a0ffb0',22],[570,'#8fe9ff80',12]]){c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.ellipse(x,y,r,r*.24,-.2,from,to);c.stroke()}}
 ring(Math.PI,tau);planet(x,y,300,'#ffe9b8','#f08a4b','#47123f',true);ring(0,Math.PI)
 planet(x-760,300,96,'#d8fbff','#3aa8d8','#0b2152');planet(x+800,640,150,'#ffd6f3','#b14bd0','#2a0a4c',true);planet(x+560,180,42,'#fff','#a9a9bd','#30303f')
 planet(x-1500,560,210,'#c9ffd9','#2fb58c','#06303a',true);planet(x+1560,300,120,'#ffe0b0','#d86a3c','#3b0f1c')
}
function beachWall(c,w,h){
 fill(c,w,h,'#2f9fe0','#8bd8ee','#ffe9b5','#ffd18a')
 const x=w/2
 const glow=c.createRadialGradient(x,430,60,x,430,620)
 glow.addColorStop(0,'#fffbe0');glow.addColorStop(.3,'#fff2a8aa');glow.addColorStop(1,'#fff0')
 c.fillStyle=glow;c.fillRect(x-620,0,1240,h);disc(c,x,430,150,'#fffbe6')
 for(let i=0;i<16;i++){
   const a=rand(0,w),b=rand(60,310)
   for(let k=0;k<6;k++){c.fillStyle='#ffffffb0';c.beginPath();c.ellipse(a+k*46-110,b+Math.sin(k*2)*14,66,rand(18,34),0,0,tau);c.fill()}
 }
 c.save();c.translate(0,610);fill(c,w,300,'#18a7bd','#46d2cc','#a4efdc');c.restore()
 for(let i=0;i<420;i++){c.fillStyle=i%3?'#ffffff55':'#0d87a455';const y=rand(614,840);c.fillRect(rand(0,w),y,rand(20,120)*(y-560)/160,3)}
 for(let i=0;i<70;i++){c.fillStyle='#fff7c8a0';const y=rand(614,820);c.fillRect(x+rand(-1,1)*(y-520)*.8-40,y,rand(30,110),4)}
 shape(c,'#4d9f8f',300,612,520,520,760,566,960,612);shape(c,'#4d9f8f',w-980,612,w-700,500,w-460,560,w-240,612)
 c.fillStyle='#ffe2a6';c.beginPath();c.moveTo(0,h);for(let i=0;i<=64;i++)c.lineTo(i*w/64,835+Math.sin(i*.6)*16);c.lineTo(w,h);c.fill()
 function palm(px,py,size,lean){
   c.strokeStyle='#7a4a2a';c.lineCap='round'
   const tx=px+lean*size,ty=py-size
   for(let i=0;i<14;i++){const t=i/14,u=(i+1)/14;c.lineWidth=34-t*16;c.beginPath();c.moveTo(px+lean*size*t*t,py-size*t);c.lineTo(px+lean*size*u*u,py-size*u);c.stroke()}
   for(let i=0;i<9;i++){
     const a=-Math.PI+i/8*Math.PI+rand(-.1,.1),len=size*.5,ex=tx+Math.cos(a)*len,ey=ty+Math.sin(a)*len*.6+len*.36
     c.fillStyle=i%2?'#1f8a4c':'#2fae5a';c.beginPath();c.moveTo(tx,ty)
     c.quadraticCurveTo(tx+Math.cos(a)*len*.6,ty+Math.sin(a)*len*.9-30,ex,ey)
     c.quadraticCurveTo(tx+Math.cos(a)*len*.45,ty+Math.sin(a)*len*.5+26,tx,ty);c.fill()
   }
   for(const d of [-16,14])disc(c,tx+d,ty+16,15,'#5a3518')
 }
 for(const [a,s,l] of [[-470,640,.24],[-640,520,-.2],[500,660,-.26],[690,500,.22],[-1300,620,.2],[-1650,540,-.15],[1320,600,-.2],[1720,560,.2]])palm(x+a,900,s,l)
}
function hauntedWall(c,w,h){
 fill(c,w,h,'#07060f','#171331','#2c2a4e','#3f6b4a')
 stars(c,w,500,350)
 const x=w/2
 const halo=c.createRadialGradient(x,390,200,x,390,640)
 halo.addColorStop(0,'#e9f7b466');halo.addColorStop(1,'#e9f7b400')
 c.fillStyle=halo;c.fillRect(x-640,0,1280,h);disc(c,x,390,270,'#eef3c4')
 for(const [a,b,r] of [[-90,-70,48],[80,40,66],[-40,120,34],[120,-120,28]])disc(c,x+a,390+b,r,'#d5dba0')
 const black='#0b0912'
 function tree(tx,ty,len,angle,width){
   if(width<2)return
   const ex=tx+Math.cos(angle)*len,ey=ty+Math.sin(angle)*len
   c.strokeStyle=black;c.lineCap='round';c.lineWidth=width;c.beginPath();c.moveTo(tx,ty);c.lineTo(ex,ey);c.stroke()
   for(const turn of [rand(-.75,-.3),rand(.25,.75)])tree(ex,ey,len*rand(.66,.82),angle+turn,width*.64)
 }
 c.fillStyle='#17241f';c.beginPath();c.moveTo(0,h);for(let i=0;i<=80;i++)c.lineTo(i*w/80,770-70*Math.sin(i*.35)-40*Math.sin(i*.9));c.lineTo(w,h);c.fill()
 for(const a of [-1700,-1250,-820,-520,560,900,1330,1750])tree(x+a,880,rand(130,175),-Math.PI/2+rand(-.15,.15),34)
 // The house on the hill, in front of the moon.
 shape(c,black,x-420,h,x-300,800,x-60,745,x+200,770,x+430,h)
 const house=(a,y,wide,tall,roof)=>{c.fillStyle=black;c.fillRect(x+a,y,wide,tall);shape(c,black,x+a-20,y+2,x+a+wide/2,y-roof,x+a+wide+20,y+2)}
 house(-170,560,300,240,120);house(-210,450,96,340,170);house(90,500,84,300,140);house(-50,470,80,120,110)
 for(const [a,b] of [[-176,490],[-176,580],[-100,610],[-22,610],[56,610],[118,545],[118,640],[-24,500]]){
   c.fillStyle='#ffb52e';c.fillRect(x+a,b,30,44);c.fillStyle=black;c.fillRect(x+a+13,b,4,44);c.fillRect(x+a,b+20,30,4)
 }
 for(let i=0;i<26;i++){
   const bx=x+rand(-1900,1900),by=rand(90,460),s=rand(.5,1.5)
   c.fillStyle=black;c.beginPath();c.moveTo(bx,by)
   for(const side of [-1,1]){c.moveTo(bx,by+12*s);c.quadraticCurveTo(bx+side*20*s,by-26*s,bx+side*62*s,by-18*s);c.quadraticCurveTo(bx+side*44*s,by-2*s,bx+side*42*s,by+12*s);c.quadraticCurveTo(bx+side*24*s,by,bx,by+18*s)}
   c.fill()
 }
 for(let i=0;i<40;i++){
   const gx=x+rand(-2000,2000);if(Math.abs(gx-x)<430)continue
   c.fillStyle='#4b5a58';c.beginPath();c.roundRect(gx,rand(830,850),44,90,[22,22,0,0]);c.fill()
 }
 const mist=c.createLinearGradient(0,720,0,h);mist.addColorStop(0,'#8effb000');mist.addColorStop(1,'#8effb066')
 c.fillStyle=mist;c.fillRect(0,720,w,h-720)
}
function winterWall(c,w,h){
 fill(c,w,h,'#041032','#0b2a5c','#2a6a98','#a9d8ec')
 stars(c,w,560,900)
 c.globalCompositeOperation='screen'
 for(const [base,col,phase] of [[330,'60,255,170',0],[250,'70,200,255',2],[410,'190,90,255',4]]){
   for(let x=0;x<w;x+=6){
     const y=base+Math.sin(x*.0031+phase)*95+Math.sin(x*.0083+phase*2)*36,tall=190+90*Math.sin(x*.013+phase)
     const g=c.createLinearGradient(0,y-tall,0,y+30)
     g.addColorStop(0,`rgba(${col},0)`);g.addColorStop(.8,`rgba(${col},${.34+.16*Math.sin(x*.05)})`);g.addColorStop(1,`rgba(${col},0)`)
     c.fillStyle=g;c.fillRect(x,y-tall,6,tall+30)
   }
 }
 c.globalCompositeOperation='source-over'
 for(const [tall,col,snow] of [[330,'#5d8fb8','#e9f6ff'],[230,'#38648f','#cfe6f5']]){
   let x=-200
   while(x<w){
     const wide=rand(360,620),top=850-tall*rand(.65,1),mid=x+wide/2
     shape(c,col,x-60,860,mid,top,x+wide+60,860)
     const d=(860-top)*.36,s=(wide/2+60)*.36
     shape(c,snow,mid,top,mid+s,top+d,mid+s*.45,top+d*.75,mid+s*.1,top+d*1.15,mid-s*.4,top+d*.75,mid-s,top+d)
     x+=wide*.72
   }
 }
 c.fillStyle='#e6f4fb';c.beginPath();c.moveTo(0,h);for(let i=0;i<=60;i++)c.lineTo(i*w/60,835+Math.sin(i*.7)*18);c.lineTo(w,h);c.fill()
 for(let i=0;i<54;i++){
   const x=i<14?w/2+(i%2?1:-1)*rand(300,900):rand(0,w),y=rand(850,900),s=rand(90,210)
   for(let k=0;k<4;k++){
     const top=y-s+k*s*.2,half=s*(.14+k*.075)
     shape(c,'#12405a',x,top,x+half,top+s*.32,x-half,top+s*.32);shape(c,'#f2faff',x,top,x+half*.55,top+s*.15,x-half*.4,top+s*.15)
   }
 }
}
// Light falling through water onto an old wreck.
function seaWall(c,w,h){
 fill(c,w,h,'#2fc3dc','#1384b0','#0a4c7c','#06294d')
 c.globalCompositeOperation='screen'
 for(let i=0;i<22;i++){const x=rand(0,w),a=rand(60,190),b=rand(-260,60),g=c.createLinearGradient(0,0,0,h*.8);g.addColorStop(0,'#c8ffff55');g.addColorStop(1,'#c8ffff00');shape(c,g,x,0,x+a,0,x+a*2.4+b,h*.85,x-a+b,h*.85)}
 c.globalCompositeOperation='source-over'
 for(const [base,tall,col] of [[800,190,'#0f5f86'],[870,170,'#0b4569'],[940,150,'#072f4e']]){c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let i=0;i<=90;i++)c.lineTo(i*w/90,base-tall*Math.abs(Math.sin(i*.31+base)*Math.sin(i*.13+tall)));c.lineTo(w,h);c.fill()}
 // The wreck, on its side in the middle.
 c.save();c.translate(w/2,720);c.rotate(-.13);c.fillStyle='#052238'
 c.beginPath();c.moveTo(-430,-60);c.lineTo(400,-60);c.quadraticCurveTo(480,-150,560,-190);c.quadraticCurveTo(500,120,300,170);c.lineTo(-330,170);c.quadraticCurveTo(-470,100,-500,-150);c.lineTo(-430,-150);c.fill()
 for(const [x,t] of [[-250,430],[30,520],[270,360]]){c.fillRect(x-9,-t,18,t);c.fillRect(x-110,-t*.82,220,10);c.fillRect(x-84,-t*.5,168,9);c.strokeStyle='#052238';c.lineWidth=4;c.beginPath();c.moveTo(x,-t);c.lineTo(x-170,-60);c.moveTo(x,-t);c.lineTo(x+170,-60);c.stroke()}
 shape(c,'#0c3f60',-150,-420,10,-405,-20,-280,-140,-300);shape(c,'#0c3f60',-60,-250,130,-240,90,-100,-30,-110)
 for(let i=0;i<8;i++)disc(c,-330+i*88,40,17,i%3?'#ffd98a':'#0c3f60')
 c.restore()
 // A whale, and shoals of small fish.
 c.save();c.translate(w/2-1050,330);c.scale(1.5,1.5);c.fillStyle='#0d5279';c.beginPath();c.moveTo(-250,10);c.quadraticCurveTo(-160,-110,60,-86);c.quadraticCurveTo(200,-70,300,-10);c.quadraticCurveTo(350,-60,410,-66);c.quadraticCurveTo(380,-10,404,44);c.quadraticCurveTo(340,34,300,14);c.quadraticCurveTo(120,96,-90,76);c.quadraticCurveTo(-230,70,-250,10);c.fill();c.fillStyle='#8fd0e4';c.beginPath();c.moveTo(-246,20);c.quadraticCurveTo(-160,84,60,66);c.quadraticCurveTo(-90,50,-246,20);c.fill();shape(c,'#0a4468',-70,50,10,150,40,60);disc(c,-190,6,7,'#eaffff');c.restore()
 for(let k=0;k<9;k++){const x=rand(200,w-200),y=rand(180,620),d=Math.random()<.5?1:-1,col=['#ffd25e','#ff8f6b','#a9f4ff'][k%3];for(let i=0;i<16;i++){const a=x+rand(-190,190),b=y+rand(-70,70),q=rand(9,17);c.fillStyle=col;c.beginPath();c.ellipse(a,b,q,q*.45,0,0,tau);c.fill();shape(c,col,a-d*q*.8,b,a-d*q*1.7,b-q*.5,a-d*q*1.7,b+q*.5)}}
 for(let i=0;i<130;i++){c.strokeStyle='#d6ffff77';c.lineWidth=2;c.beginPath();c.arc(rand(0,w),rand(0,h),rand(3,13),0,tau);c.stroke()}
}
// A stepped temple with a waterfall on each side, above the mist.
function jungleWall(c,w,h){
 fill(c,w,h,'#4fa08a','#a9d99a','#f3efb0','#8fc27a')
 const x=w/2,glow=c.createRadialGradient(x,330,30,x,330,900);glow.addColorStop(0,'#fffde0');glow.addColorStop(.25,'#fff6b8aa');glow.addColorStop(1,'#fff0');c.fillStyle=glow;c.fillRect(x-900,0,1800,h)
 const hill=(base,tall,col,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let i=0;i<=140;i++)c.lineTo(i*w/140,base-tall*(.5+.5*Math.sin(i*.09+seed))-18*Math.abs(Math.sin(i*1.7+seed)));c.lineTo(w,h);c.fill()}
 hill(620,240,'#86bd92',1);hill(700,210,'#63a37c',3.4)
 for(const s of [-1,1]){const g=c.createLinearGradient(0,330,0,820);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#cfeee0');shape(c,'#4c7f63',x+s*620,300,x+s*980,340,x+s*1080,860,x+s*560,860);c.fillStyle=g;c.fillRect(x+s*780-48,330,96,500);for(let i=0;i<26;i++){c.fillStyle='#8fcfc466';c.fillRect(x+s*780-44+rand(0,84),rand(340,700),3,rand(40,130))}}
 for(let i=0;i<7;i++){const y=800-i*74,q=520-i*66;fillBlock(x,y,q,76,i)}
 function fillBlock(a,y,q,t,i){c.fillStyle=i%2?'#8f9068':'#a3a279';c.fillRect(a-q,y,2*q,t);c.fillStyle='#c8c594';c.fillRect(a-q,y,2*q,10);c.fillStyle='#5f6248';for(let k=-q+30;k<q-20;k+=64)c.fillRect(a+k,y+16,3,t-18);for(let k=0;k<9;k++){c.fillStyle='#6f9a4a';c.fillRect(a+rand(-q,q-60),y-3,rand(20,90),rand(7,14))}}
 c.fillStyle='#bdb98a';c.fillRect(x-78,356,156,520);for(let i=0;i<20;i++){c.fillStyle='#7d7d5c';c.fillRect(x-78,366+i*26,156,5)}
 c.fillStyle='#a3a279';c.fillRect(x-150,232,300,124);c.fillStyle='#c8c594';c.fillRect(x-176,214,352,24);c.fillStyle='#272a1c';c.fillRect(x-42,264,84,92);disc(c,x,190,34,'#ffd257')
 hill(850,70,'#3f7d52',6);const mist=c.createLinearGradient(0,640,0,900);mist.addColorStop(0,'#fffbe000');mist.addColorStop(1,'#fffbe08c');c.fillStyle=mist;c.fillRect(0,640,w,260)
 for(let i=0;i<150;i++){const a=rand(0,w),b=rand(900,1030),q=rand(60,150);if(Math.abs(a-x)<200)continue;for(let k=0;k<7;k++){const t=-Math.PI*(k+.5)/7;c.strokeStyle=['#1f5a3a','#2c7446','#174a30'][k%3];c.lineWidth=rand(8,16);c.beginPath();c.moveTo(a,b);c.quadraticCurveTo(a+Math.cos(t)*q*.5,b+Math.sin(t)*q*1.1,a+Math.cos(t)*q,b+Math.sin(t)*q*.7);c.stroke()}}
 for(const [a,b] of [[-620,240],[-560,205],[-690,215],[560,170],[620,200]]){c.strokeStyle='#37604c';c.lineWidth=6;c.beginPath();c.moveTo(x+a-26,b-10);c.quadraticCurveTo(x+a-8,b-14,x+a,b);c.quadraticCurveTo(x+a+8,b-14,x+a+26,b-10);c.stroke()}
}
// The sun going down between red rocks.
function westWall(c,w,h){
 fill(c,w,h,'#5b3d86','#c2527a','#ff8a4a','#ffd27a')
 const x=w/2,glow=c.createRadialGradient(x,600,60,x,600,900);glow.addColorStop(0,'#fff6c0');glow.addColorStop(.3,'#ffdf8a99');glow.addColorStop(1,'#ffdf8a00');c.fillStyle=glow;c.fillRect(x-900,0,1800,h);disc(c,x,590,210,'#fff0b0')
 for(let i=0;i<34;i++){c.fillStyle=['#ffb37a88','#e8688088','#ffdca088'][i%3];c.beginPath();c.ellipse(rand(0,w),rand(80,470),rand(120,420),rand(6,20),0,0,tau);c.fill()}
 const butte=(a,y,q,t,col,lit)=>{c.fillStyle=col;c.beginPath();c.moveTo(a-q*1.5,y);c.lineTo(a-q*1.02,y-t*.42);c.lineTo(a-q*.94,y-t);c.lineTo(a-q*.4,y-t*1.04);c.lineTo(a+q*.3,y-t*.99);c.lineTo(a+q*.92,y-t*1.02);c.lineTo(a+q*1.04,y-t*.42);c.lineTo(a+q*1.6,y);c.fill();c.fillStyle=lit;for(let i=0;i<9;i++)c.fillRect(a-q*.9+i*q*.205,y-t*.97,q*.07,t*.55);c.fillStyle='#ffffff14';c.fillRect(a-q*.94,y-t*.72,q*1.92,t*.05);c.fillRect(a-q*.96,y-t*.56,q*1.96,t*.03)}
 for(const [a,y,q,t] of [[-1500,790,230,230],[-900,790,120,170],[1150,790,260,200],[1800,790,150,250]])butte(x+a,y,q,t,'#b0506a','#c96474')
 for(const [a,y,q,t] of [[-560,860,150,380],[-1240,860,240,310],[600,860,190,330],[1500,860,210,400]])butte(x+a,y,q,t,'#8c3a48','#b5524e')
 c.fillStyle='#d9824a';c.beginPath();c.moveTo(0,h);for(let i=0;i<=60;i++)c.lineTo(i*w/60,850+Math.sin(i*.5)*16);c.lineTo(w,h);c.fill()
 shape(c,'#f2b56a',x-30,846,x+30,846,x+230,h,x-230,h)
 for(let i=0;i<46;i++){const a=rand(0,w),y=rand(870,960),q=rand(.5,1.3);if(Math.abs(a-x)<230)continue;c.strokeStyle='#5a3440';c.lineCap='round';c.lineWidth=20*q;c.beginPath();c.moveTo(a,y);c.lineTo(a,y-120*q);c.moveTo(a,y-46*q);c.lineTo(a+34*q,y-46*q);c.lineTo(a+34*q,y-88*q);c.moveTo(a,y-62*q);c.lineTo(a-32*q,y-62*q);c.lineTo(a-32*q,y-104*q);c.stroke()}
 // A rider, far away.
 c.fillStyle='#4a2430';c.beginPath();c.ellipse(x+150,838,36,13,0,0,tau);c.fill();for(const a of [-26,-16,18,28])c.fillRect(x+150+a,842,5,32);shape(c,'#4a2430',x+178,836,x+206,806,x+218,814,x+192,844);c.fillRect(x+140,798,15,34);disc(c,x+147,792,8,'#4a2430');c.fillRect(x+130,785,34,5)
}
// A city at night in front of a snowy mountain.
function tokyoWall(c,w,h){
 fill(c,w,h,'#080820','#1d1450','#5b2280','#e0508a');stars(c,w,420,700)
 const x=w/2;disc(c,x-430,250,96,'#fff3d6');disc(c,x-400,236,90,'#ffffff18')
 shape(c,'#33205f',x-1250,840,x-190,330,x-90,300,x+90,300,x+190,330,x+1250,840);shape(c,'#e9e4ff',x-190,330,x-90,300,x+90,300,x+190,330,x+300,390,x+210,376,x+150,430,x+60,372,x-20,440,x-110,376,x-190,420,x-300,388)
 const colors=['#ffd98a','#ff8ac4','#8fe6ff','#fff4d0']
 for(const [low,tall,count,col] of [[330,210,60,'#241a55'],[260,300,46,'#1a1242'],[170,330,34,'#110b2e']]){
   for(let i=0;i<count;i++){const q=rand(60,150),a=i*w/count+rand(-20,20),t=low+Math.random()*tall*(Math.abs(a-x)<330?.35:1),y=h-t;c.fillStyle=col;c.fillRect(a,y,q,t);if(i%4===0)c.fillRect(a+q/2-2,y-46,4,46)
     for(let j=y+14;j<h-10;j+=19)for(let k=a+9;k<a+q-12;k+=17)if(Math.random()<.36){c.globalAlpha=rand(.35,1);c.fillStyle=colors[Math.random()*4|0];c.fillRect(k,j,8,10)}c.globalAlpha=1}
 }
 // The tower.
 c.save();c.translate(x+640,h);c.strokeStyle='#ff5a3c';c.shadowColor='#ff5a3c';c.shadowBlur=22
 const wide=y=>14+110*Math.max(0,1-y/640)**2.2;c.lineWidth=9;for(const s of [-1,1]){c.beginPath();for(let y=0;y<=700;y+=20)c.lineTo(s*wide(y),-y);c.stroke()}
 c.lineWidth=4;for(let y=0;y<640;y+=44)for(const s of [-1,1]){c.beginPath();c.moveTo(s*wide(y),-y);c.lineTo(-s*wide(y+44),-y-44);c.stroke()}c.fillStyle='#fff2dc';c.fillRect(-62,-318,124,30);c.fillRect(-30,-560,60,20);c.fillRect(-4,-820,8,130);c.restore()
 for(let i=0;i<26;i++){const a=rand(0,w),y=rand(560,860),q=rand(24,52),t=rand(60,170),col=['#ff3f8f','#36e6ff','#ffb52e','#8dff7a','#b57bff'][i%5];c.save();c.shadowColor=col;c.shadowBlur=26;c.strokeStyle=col;c.lineWidth=5;c.strokeRect(a,y,q,t);for(let k=0;k<4;k++){c.beginPath();c.moveTo(a+q*.25,y+t*(k+.5)/4);c.lineTo(a+q*.75,y+t*(k+.3+Math.random()*.4)/4);c.stroke()}c.restore()}
}
// A castle of cake under a pink sky.
function candyWall(c,w,h){
 fill(c,w,h,'#8fd8ff','#ffd0ea','#ffb0d4','#ffe6b8');const x=w/2
 ;['#ff7a8a','#ffb35a','#ffe56a','#8fe07f','#6fc8ff','#b99aff'].forEach((col,i)=>{c.strokeStyle=col;c.globalAlpha=.85;c.lineWidth=36;c.beginPath();c.arc(x,860,720-i*36,Math.PI,tau);c.stroke()});c.globalAlpha=1
 for(let i=0;i<26;i++){const a=rand(0,w),y=rand(60,430),q=rand(.6,1.5);for(let k=0;k<6;k++)disc(c,a+k*42*q-100*q,y+Math.sin(k*2)*12,rand(30,50)*q,k%2?'#ffffff':'#fff0f8')}
 const hill=(base,tall,col,dot,seed)=>{c.fillStyle=col;c.beginPath();c.moveTo(0,h);for(let i=0;i<=80;i++)c.lineTo(i*w/80,base-tall*Math.sin(i*.17+seed));c.lineTo(w,h);c.fill();for(let i=0;i<240;i++){c.fillStyle=dot[i%dot.length];const a=rand(0,w),y=base-tall*Math.sin(a/w*80*.17+seed)+rand(14,200);c.save();c.translate(a,y);c.rotate(rand(0,3));c.fillRect(-9,-3,18,6);c.restore()}}
 hill(780,60,'#ff9cc6',['#fff','#ffe56a','#6fd8ff'],1)
 const tower=(a,y,q,t,col,roof)=>{c.fillStyle=col;c.fillRect(x+a-q,y-t,2*q,t);c.fillStyle='#ffffff';for(let i=0;i<=6;i++)disc(c,x+a-q+i*q/3,y-t+4+(i%2)*12,q/5,'#fff');shape(c,roof,x+a-q*1.3,y-t,x+a,y-t-q*2.6,x+a+q*1.3,y-t);for(let i=0;i<4;i++){c.strokeStyle='#fff';c.lineWidth=8;c.beginPath();c.moveTo(x+a-q*(1.15-i*.28),y-t-q*(.3+i*.55));c.lineTo(x+a+q*(.95-i*.26),y-t-q*(.55+i*.55));c.stroke()}disc(c,x+a,y-t-q*2.7,17,'#ff4f7a');c.fillStyle='#a45a3a';c.beginPath();c.roundRect(x+a-q*.3,y-t+q*.7,q*.6,q*.9,[q*.3,q*.3,0,0]);c.fill()}
 tower(-300,820,70,280,'#ffe0a8','#ff6f9f');tower(300,820,70,280,'#ffe0a8','#6fc8ff');tower(-170,820,86,380,'#ffc8dd','#8fe07f');tower(170,820,86,380,'#ffc8dd','#ffb35a');tower(0,830,118,440,'#fff0d8','#ff5d8f')
 hill(860,44,'#a8e88f',['#ff7a8a','#fff','#ffe56a','#b99aff'],4)
 for(let i=0;i<34;i++){const a=i<8?x+(i%2?1:-1)*rand(460,900):rand(0,w),y=rand(870,930),q=rand(34,72),col=['#ff5d8f','#5fd8ff','#ffd84a','#b98aff'][i%4];c.fillStyle='#fff';c.fillRect(a-5,y-q*2.6,10,q*2.6);disc(c,a,y-q*2.9,q,col);c.strokeStyle='#fff';c.lineWidth=7;c.beginPath();for(let k=0;k<46;k++)c.lineTo(a+Math.cos(k*.35)*q*.92*k/46,y-q*2.9+Math.sin(k*.35)*q*.92*k/46);c.stroke()}
}
function slabs(c,w,h){
 c.fillStyle='#4e523a';c.fillRect(0,0,w,h)
 for(let j=0;j<8;j++)for(let i=-1;i<4;i++){const x=i*w/3.5+(j%2)*w/7,y=j*h/8;c.fillStyle='hsl('+rand(54,72)+' '+rand(14,22)+'% '+rand(52,66)+'%)';c.beginPath();c.roundRect(x+5,y+5,w/3.5-10,h/8-10,16);c.fill();for(let k=0;k<26;k++){c.fillStyle=Math.random()<.5?'#2f331f22':'#fff8d022';c.fillRect(x+rand(8,w/3.5-30),y+rand(8,h/8-20),rand(6,60),rand(2,5))}if(Math.random()<.5){c.fillStyle='#6f9a4a88';c.beginPath();c.ellipse(x+rand(20,220),y+rand(6,24),rand(30,80),rand(8,16),0,0,tau);c.fill()}}
}
function planks(c,w,h){
 for(let x=0;x<w;x+=128){c.fillStyle='hsl('+rand(24,31)+' 42% '+rand(38,50)+'%)';c.fillRect(x,0,128,h);c.fillStyle='#2a150a';c.fillRect(x,0,4,h);const y=rand(0,h);c.fillRect(x,y,128,4);for(const a of [22,104])for(const b of [-18,22])disc(c,x+a,y+b,5,'#241812');for(let i=0;i<60;i++){c.fillStyle=Math.random()<.5?'#2f170a30':'#ffd9a020';c.fillRect(x+rand(5,122),rand(0,h),rand(1,3),rand(60,420))}}
}
function mats(c,w,h){
 for(let i=0;i<2;i++)for(let j=0;j<4;j++){const x=i*w/2,y=j*h/4,turn=(i+j)%2;c.fillStyle=turn?'#a9a66c':'#b5b078';c.fillRect(x,y,w/2,h/4);for(let k=0;k<128;k++){c.fillStyle=k%2?'#7d7c4a30':'#e8e2a424';if(turn)c.fillRect(x,y+k*h/512,w/2,2);else c.fillRect(x+k*w/256,y,2,h/4)}c.fillStyle='#1d2338';if(turn){c.fillRect(x,y,w/2,16);c.fillRect(x,y+h/4-16,w/2,16)}else{c.fillRect(x,y,16,h/4);c.fillRect(x+w/2-16,y,16,h/4)}}
}
function tiles(c,w,h){
 const colors=['#ffd3e4','#fff3f8','#d6f1ff','#fff0c4'];for(let i=0;i<4;i++)for(let j=0;j<12;j++){c.fillStyle=colors[(i+j*3)%4];c.fillRect(i*w/4,j*h/12,w/4,h/12);c.fillStyle='#ffffff90';c.fillRect(i*w/4,j*h/12,w/4,4);c.fillRect(i*w/4,j*h/12,4,h/12)}
 for(let i=0;i<260;i++){c.save();c.translate(rand(0,w),rand(0,h));c.rotate(rand(0,3));c.fillStyle=['#ff5d8f','#5fd8ff','#ffc83a','#8ee07a','#b98aff'][i%5];c.fillRect(-11,-3,22,7);c.restore()}
}
export const themes=[
 {name:'Neon',machine:0x5b2fb8,lamp:0xffcf6a,pool:[0xffd2f0,1],wall:neonWall,floor:wood,background:'#0b081f',plaster:0x4a2350,body:0x18142c,dark:0x0b081c,glowA:0x56ffff,glowB:0xff50ae,
  sky:[0xffefff,0xb497ea,1.42],lamps:[[0xfff1d8,2.1],[0x84dfff,2.5],[0xff47e9,2]],
  tints:[0x906998,0xffeddb,0x9066aa],sign:['#0f0b22','#fc299c','#fff','#ff68d9'],gold:'#ffae38',aqua:'#32e1d6'},
 {name:'Diner',shine:0,machine:0xd8453c,trim:0xf4f6fa,mask:0xc23c36,store:0x7fe6d2,lamp:0xffe08a,pool:[0xfff0d0,.8],mural:[2.1,5.4],wall:dinerWall,floor:wood,approach:checkers,background:'#5b2a2c',plaster:0xa8443c,body:0xb23a3a,dark:0x3a2226,glowA:0xfdf1d2,glowB:0x6fd6c4,
  sky:[0xffffff,0xffe2c4,1.9],lamps:[[0xfff4dc,2.3],[0xffffff,1.6],[0xffc9a8,1.2]],
  tints:[0xf2eadf,0xfff0d8,0xe2b98c],sign:['#e8584f','#7a1f1c','#fff8e6','#ffe08a'],gold:'#ffc15e',aqua:'#7fe6d2'},
 {name:'Space',shine:.35,machine:0x3d53b0,mask:0x232d5c,store:0x4be3ff,lamp:0x7dffb0,pool:[0xcfe4ff,1],line:0x7dfbff,wall:spaceWall,floor:deckPlates,background:'#03040f',plaster:0x2b3568,body:0x1a2140,dark:0x070916,glowA:0x4be3ff,glowB:0xa678ff,
  sky:[0xdfeaff,0x5a63b8,1.3],lamps:[[0xffffff,2.2],[0x66c8ff,2.4],[0xb070ff,2]],
  tints:[0x8b97d6,0xffffff,0x6f7ec0],sign:['#070b1e','#2fa8ff','#eaf7ff','#6fe6ff'],gold:'#ffc46b',aqua:'#5fe4ff',
  motes:{color:0xcfe8ff,size:.035,fall:-.05,sway:.05}},
 {name:'Beach',shine:.12,machine:0x18a7a0,mask:0x1f8f98,store:0xffe7a0,lamp:0xffd76a,pool:[0xfff0c8,.7],wall:beachWall,floor:wood,background:'#2b7f9b',plaster:0xb98250,body:0x9a6a3c,dark:0x4a3322,glowA:0xfff1a8,glowB:0xff8a5c,
  sky:[0xffffff,0xffdca0,2],lamps:[[0xfff0c4,2.6],[0xbfeaff,1.6],[0xffb98a,1.1]],
  tints:[0xffe2b4,0xfff2dc,0xd9b98e],sign:['#0f7f8c','#043f47','#fffdf0','#ffd76a'],gold:'#ffc64f',aqua:'#5be8d0'},
 {name:'Haunted',machine:0x4b2f78,mask:0x2c2644,store:0xff8a1f,lamp:0xffa030,pool:[0xffc27a,1.2],glow:1.15,line:0x7dfbff,wall:hauntedWall,floor:wood,background:'#07060f',plaster:0x3a3454,body:0x1c1a2b,dark:0x0a0912,glowA:0x7dff6a,glowB:0xff8a1f,
  sky:[0xd8ffd8,0x584a86,1.05],lamps:[[0xe6f3c0,1.8],[0x74ff9a,1.7],[0xff8b2e,1.8]],
  tints:[0x55506e,0xa89a9c,0x4d4664],sign:['#0c0a14','#ff7a1a','#ffe9b8','#7dff6a'],gold:'#ff9d2e',aqua:'#86f56e',
  motes:{color:0xa4ff7a,size:.055,fall:-.09,sway:.3}},
 {name:'Winter',shine:.12,machine:0x2f78c0,mask:0x2f648f,store:0xbff2ff,lamp:0xffd98a,pool:[0xffe6c0,.7],wall:winterWall,floor:ice,background:'#0a1f42',plaster:0x3f73a3,body:0x2a5580,dark:0x0f2947,glowA:0xb8f4ff,glowB:0x7fb4ff,
  sky:[0xffffff,0xa8d0f5,1.75],lamps:[[0xffffff,2.1],[0x9fdcff,2.2],[0xc7b4ff,1.3]],
  tints:[0xc3dcec,0xffffff,0x94bcd8],sign:['#0d2c50','#5fc8ff','#fff','#bff2ff'],gold:'#ffc870',aqua:'#7fe9ff',
  motes:{color:0xffffff,size:.06,fall:.42,sway:.25}},
 {name:'Deep Sea',wall:seaWall,floor:wood,background:'#06304a',plaster:0x0c4a63,body:0x0d3a55,dark:0x041a2a,glowA:0x7dfff0,glowB:0xffb45e,machine:0xc27a34,trim:0xf0d9a0,mask:0x0f4c66,store:0x7dfff0,lamp:0xffd76a,pool:[0xb8fff6,.9],pattern:2,
  sky:[0xd6fbff,0x2a7a9a,1.45],lamps:[[0xe8ffff,2.1],[0x6fe8ff,2.1],[0xffb27a,1.2]],
  tints:[0x7fb4cc,0xf0fff8,0x5f9ab4],sign:['#06283c','#25d9e8','#f0ffff','#ffb45e'],gold:'#ffbf6a',aqua:'#6ff5e6',
  motes:{color:0xdffcff,size:.07,fall:-.5,sway:.18}},
 {name:'Jungle Temple',label:'Jungle',shine:.1,wall:jungleWall,floor:wood,approach:slabs,background:'#2c5a48',plaster:0x6d7353,body:0x4a5038,dark:0x20261a,glowA:0xffb03e,glowB:0x58e0a0,machine:0x7a6a3a,trim:0xe8c766,mask:0x6a6d50,store:0xffc84a,lamp:0xffd257,pool:[0xffefb0,.9],
  sky:[0xfaffe0,0x6f9a5a,1.6],lamps:[[0xfff3c0,2.4],[0xbff0b0,1.6],[0xffa860,1.2]],
  tints:[0xf4f2d8,0xffe6bc,0xac9a70],sign:['#2b2f1e','#ff9a2e','#fff3cc','#a8ec6a'],gold:'#ffc84a',aqua:'#9bee7a',
  motes:{color:0xf4ff9a,size:.05,fall:-.06,sway:.4}},
 {name:'Wild West',shine:.28,wall:westWall,floor:wood,approach:planks,background:'#8a4a5a',plaster:0x8a5a34,body:0x5a3520,dark:0x2a170e,glowA:0xffd27a,glowB:0xff7a4a,machine:0x8a4326,trim:0xe8b45a,mask:0x7a4a2a,store:0xffb45a,lamp:0xffe08a,pool:[0xffd9a0,.95],
  sky:[0xffe6cc,0xa86a5a,1.55],lamps:[[0xffd8a0,2.5],[0xffa27a,1.5],[0xb58aff,1.1]],
  tints:[0xf0c8a0,0xffe2ba,0xb08058],sign:['#3a1d10','#ff8a3a','#ffeec8','#ffc45a'],gold:'#ffb84a',aqua:'#ffd9a0',
  motes:{color:0xffdca0,size:.04,fall:-.03,sway:.5}},
 {name:'Tokyo Nights',label:'Tokyo',shine:.35,line:0x7dfbff,wall:tokyoWall,floor:wood,approach:mats,background:'#0d0a26',plaster:0x2a2450,body:0x1b1836,dark:0x0b0919,glowA:0x48f0ff,glowB:0xff3f8f,machine:0xd2302a,trim:0xf0d9a0,mask:0x231f45,store:0xff5a8a,lamp:0xffd76a,pool:[0xffc8d8,1.05],
  sky:[0xe8dcff,0x7a4aa8,1.25],lamps:[[0xffe6d8,2],[0x7fd8ff,2],[0xff5aa0,2]],
  tints:[0x9a92a8,0xffe4d4,0x7a5a80],sign:['#0f0b22','#ff3f8f','#fff','#48f0ff'],gold:'#ffb52e',aqua:'#48f0ff',
  motes:{color:0xffc4dc,size:.07,fall:.24,sway:.5}},
 {name:'Candy Shop',shine:0,wall:candyWall,floor:wood,approach:tiles,background:'#ffb8d6',plaster:0xff9cc4,body:0xb04a78,dark:0x6a2a4c,glowA:0xffffff,glowB:0x7fe6ff,machine:0xff5d8f,trim:0xffffff,mask:0xff8fba,store:0xfff0a8,lamp:0xfff07a,pool:[0xfff4e0,.6],
  sky:[0xffffff,0xffc4dc,2],lamps:[[0xfff6e8,2.2],[0xd6f0ff,1.5],[0xffb0d8,1.2]],
  tints:[0xf4e6ec,0xfff2e2,0xe4b8a8],sign:['#c93a72','#ffffff','#fffdf0','#ffe56a'],gold:'#ffcf4a',aqua:'#9ff0ff',glow:.9},
 {name:'Cosmic Bowling',label:'Cosmic',style:'Cosmic',machine:0x6a2bff,mask:0x25115c,store:0x9a6bff,lamp:0xfffc71,pool:[0xb58aff,.9],pattern:1,glow:1.3,cosmic:true,line:0xfffc71,wall:cosmicWall,floor:cosmicFloor,background:'#050214',plaster:0x3b1a80,body:0x21104d,dark:0x080520,glowA:0x55fff3,glowB:0xff36eb,
  sky:[0x9379ff,0x36105f,.7],lamps:[[0xddaaff,1.05],[0x41fff5,1.35],[0xff42de,1.8]],
  tints:[0x8866db,0xeaddff,0x9677ff],sign:['#180432','#fa1fff','#fff','#59fff4'],gold:'#ff92f4',aqua:'#5afff0',
  motes:{color:0x61fff8,size:.054,fall:-.13,sway:.36}}
]

// Fluorescent blacklight carpet and a striped sun over a laser grid.
function cosmicFloor(c,w,h){
 fill(c,w,h,'#31136e','#171347','#31136e')
 for(let x=0;x<w;x+=64){
   c.fillStyle='#a69aff33';c.fillRect(x,0,2,h)
 }
 for(let i=0;i<1200;i++){
   c.fillStyle=i%2?'#76ffff88':'#ff55fcaa'
   c.fillRect(rand(0,w),rand(0,h),3,rand(3,12))
 }
 for(const x of [22,w-22]){
   c.shadowBlur=32;c.fillStyle=c.shadowColor='#26fff2'
   c.fillRect(x,0,7,h)
 }
 c.shadowBlur=0
}
function cosmicWall(c,w,h){
 fill(c,w,h,'#05041e','#341074','#aa188d','#150842')
 for(let i=0;i<1450;i++)disc(c,rand(0,w),rand(0,700),rand(.6,3.6),'#faf3ff')
 for(let x=w/2-1600;x<w;x+=1600){
   c.save()
   c.shadowColor='#ff2496';c.shadowBlur=90
   disc(c,x,405,320,gradient(c,720,'#fff78e','#ff5478','#fc10fc'))
   c.clip()
   for(let y=340;y<735;y+=45){c.fillStyle='#3a116e';c.fillRect(x-325,y,650,(y-295)/14)}
   c.restore()
   c.strokeStyle='#47fffd';c.lineWidth=6;c.shadowBlur=20;c.shadowColor='#22ffff'
   c.beginPath();c.ellipse(x,405,520,85,-.36,0,tau);c.stroke();c.shadowBlur=0
 }
 c.fillStyle='#14083c';c.fillRect(0,690,w,h-690)
 c.strokeStyle='#c13cff';c.lineWidth=4;c.beginPath()
 for(let x=-w;x<2*w;x+=160){c.moveTo(w/2+(x-w/2)*.42,690);c.lineTo(x,h)}
 for(let i=0;i<=9;i++){c.moveTo(0,690+i*i*4);c.lineTo(w,690+i*i*4)}
 c.stroke()
}

// Any alley under black light: the paint sinks into violet, and white and bright
// colors glow. `building.js` recolors the scenery the same way.
const lit=new Map()
export function underBlacklight(theme){
 if(theme.cosmic)return theme
 if(lit.has(theme.name))return lit.get(theme.name)
 const uv=(paint,violet,pop,specks)=>(c,w,h)=>{
   c.save();paint(c,w,h);c.restore()
   const real=c.canvas,copy=document.createElement('canvas');copy.width=real.width;copy.height=real.height;copy.getContext('2d').drawImage(real,0,0)
   c.save();c.globalCompositeOperation='multiply';c.fillStyle=violet;c.fillRect(0,0,w,h)
   c.globalCompositeOperation='color-dodge';c.globalAlpha=pop;c.drawImage(copy,0,0,w,h)
   c.globalCompositeOperation='screen';c.globalAlpha=1
   for(let i=0;i<specks;i++){c.fillStyle=['#3ffff0','#ff3fee','#f6ff5a','#8a6bff'][i%4];const q=rand(1.5,4.5);c.beginPath();c.arc(rand(0,w),rand(0,h),q,0,tau);c.fill()}
   c.restore()
 }
 const vivid={...theme,cosmic:true,style:theme.style??theme.name,line:0xfffc71,background:'#07031a',plaster:0x3b1a80,body:0x21104d,dark:0x080520,glowA:0x55fff3,glowB:0xff36eb,store:0x9a6bff,lamp:0xfffc71,
  wall:uv(theme.wall,'#4a2fd0',.42,260),floor:uv(theme.floor,'#5a3ae0',.2,380),approach:theme.approach&&uv(theme.approach,'#4a2fd0',.24,380),
  sky:[0x9379ff,0x36105f,.75],lamps:[[0xddaaff,1.05],[0x41fff5,1.35],[0xff42de,1.8]],tints:[0x9c86e6,0xeaddff,0x9677ff],sign:['#180432','#fa1fff','#fff','#59fff4'],
  pool:[0xb58aff,.9],pattern:theme.pattern===2?2:1,glow:1.3,motes:theme.motes?{...theme.motes,color:0x61fff8}:{color:0x61fff8,size:.054,fall:-.13,sway:.36}}
 lit.set(theme.name,vivid);return vivid
}
// What rooms and saved games call an alley. Black light is a mark at the end, so
// older versions of the game and the server need no change.
const mark=' UV'
export const alleyName=(theme,black)=>theme.name+(black&&!theme.cosmic?mark:'')
export const findAlley=name=>{const black=!!name?.endsWith(mark);return [themes.findIndex(t=>t.name===(black?name.slice(0,-mark.length):name)),black]}
