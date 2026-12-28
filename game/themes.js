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
export const themes=[
 {name:'Neon',wall:neonWall,floor:wood,background:'#0b081f',plaster:0x4a2350,body:0x18142c,dark:0x0b081c,glowA:0x56ffff,glowB:0xff50ae,
  sky:[0xffefff,0xb497ea,1.42],lamps:[[0xfff1d8,2.1],[0x84dfff,2.5],[0xff47e9,2]],
  tints:[0x906998,0xffeddb,0x9066aa],sign:['#0f0b22','#fc299c','#fff','#ff68d9'],gold:'#ffae38',aqua:'#32e1d6'},
 {name:'Diner',wall:dinerWall,floor:wood,approach:checkers,background:'#5b2a2c',plaster:0xa8443c,body:0xb23a3a,dark:0x3a2226,glowA:0xfdf1d2,glowB:0x6fd6c4,
  sky:[0xffffff,0xffe2c4,1.9],lamps:[[0xfff4dc,2.3],[0xffffff,1.6],[0xffc9a8,1.2]],
  tints:[0xf2eadf,0xfff0d8,0xe2b98c],sign:['#e8584f','#7a1f1c','#fff8e6','#ffe08a'],gold:'#ffc15e',aqua:'#7fe6d2'},
 {name:'Space',line:0x7dfbff,wall:spaceWall,floor:deckPlates,background:'#03040f',plaster:0x2b3568,body:0x1a2140,dark:0x070916,glowA:0x4be3ff,glowB:0xa678ff,
  sky:[0xdfeaff,0x5a63b8,1.3],lamps:[[0xffffff,2.2],[0x66c8ff,2.4],[0xb070ff,2]],
  tints:[0x8b97d6,0xffffff,0x6f7ec0],sign:['#070b1e','#2fa8ff','#eaf7ff','#6fe6ff'],gold:'#ffc46b',aqua:'#5fe4ff',
  motes:{color:0xcfe8ff,size:.035,fall:-.05,sway:.05}},
 {name:'Beach',wall:beachWall,floor:wood,background:'#2b7f9b',plaster:0xb98250,body:0x9a6a3c,dark:0x4a3322,glowA:0xfff1a8,glowB:0xff8a5c,
  sky:[0xffffff,0xffdca0,2],lamps:[[0xfff0c4,2.6],[0xbfeaff,1.6],[0xffb98a,1.1]],
  tints:[0xffe2b4,0xfff2dc,0xd9b98e],sign:['#0f7f8c','#043f47','#fffdf0','#ffd76a'],gold:'#ffc64f',aqua:'#5be8d0'},
 {name:'Haunted',line:0x7dfbff,wall:hauntedWall,floor:wood,background:'#07060f',plaster:0x3a3454,body:0x1c1a2b,dark:0x0a0912,glowA:0x7dff6a,glowB:0xff8a1f,
  sky:[0xd8ffd8,0x584a86,1.05],lamps:[[0xe6f3c0,1.8],[0x74ff9a,1.7],[0xff8b2e,1.8]],
  tints:[0x55506e,0xa89a9c,0x4d4664],sign:['#0c0a14','#ff7a1a','#ffe9b8','#7dff6a'],gold:'#ff9d2e',aqua:'#86f56e',
  motes:{color:0xa4ff7a,size:.055,fall:-.09,sway:.3}},
 {name:'Winter',wall:winterWall,floor:ice,background:'#0a1f42',plaster:0x3f73a3,body:0x2a5580,dark:0x0f2947,glowA:0xb8f4ff,glowB:0x7fb4ff,
  sky:[0xffffff,0xa8d0f5,1.75],lamps:[[0xffffff,2.1],[0x9fdcff,2.2],[0xc7b4ff,1.3]],
  tints:[0xc3dcec,0xffffff,0x94bcd8],sign:['#0d2c50','#5fc8ff','#fff','#bff2ff'],gold:'#ffc870',aqua:'#7fe9ff',
  motes:{color:0xffffff,size:.06,fall:.42,sway:.25}},
 {name:'Cosmic Bowling',cosmic:true,line:0xfffc71,wall:cosmicWall,floor:cosmicFloor,background:'#050214',plaster:0x3b1a80,body:0x21104d,dark:0x080520,glowA:0x55fff3,glowB:0xff36eb,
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
