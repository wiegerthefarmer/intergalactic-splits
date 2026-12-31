// A burst of neon over the lane. It runs only while something is on screen.
import {calm} from './motion.js'
import {spots} from './lessons.js'
const rand=(a,b)=>a+Math.random()*(b-a)
// A pin, drawn once and then copied.
const drawn={}
function pin(gold=false){
 if(drawn[gold])return drawn[gold]
 const el=drawn[gold]=document.createElement('canvas'),c=el.getContext('2d');el.width=102;el.height=300
 const body=new Path2D('M51 6C30 6 27 26 31 48C34 68 37 78 33 98C27 128 8 150 8 200C8 240 20 270 28 294H74C82 270 94 240 94 200C94 150 75 128 69 98C65 78 68 68 71 48C75 26 72 6 51 6Z')
 const shade=c.createLinearGradient(8,0,94,0);for(const [at,color] of gold?[[0,'#b86a00'],[.35,'#fff0a8'],[.6,'#ffc53d'],[1,'#8a4600']]:[[0,'#b9b4cf'],[.35,'#ffffff'],[.65,'#f2efff'],[1,'#8f88ad']])shade.addColorStop(at,color)
 c.fillStyle=shade;c.fill(body);c.save();c.clip(body);c.fillStyle=gold?'#fff6cf':'#e2203a';c.fillRect(0,74,102,9);c.fillRect(0,92,102,9);c.restore()
 return el
}
const colors=['#ff3d9a','#38fff2','#ffc53d','#a45cff','#ffffff']
// `most` limits the pixels, and `done` hears when the last spark is out.
export function flair(canvas,{most=2,done}={}){
 const c=canvas.getContext('2d')
 let scale=1,sparks=[],rings=[],acts=[],few=1,glow=0,last=0,frame=0,late=0,W=0,H=0
 function resize(){
   const d=Math.min(most,devicePixelRatio)
   scale=d;W=innerWidth;H=innerHeight
   canvas.width=W*d;canvas.height=H*d
   c.setTransform(d,0,0,d,0,0)
 }
 function tick(now){
   const dt=Math.min(.05,(now-last)/1000);last=now
   // A device that cannot keep up gets half as many.
   if(dt>.04&&++late>5){late=0;few=.5;sparks.length>>=1;for(const a of acts)if(a.bits)a.bits.length>>=1}
   c.clearRect(0,0,W,H)
   c.globalCompositeOperation='lighter'
   if(glow>0){
     const y=H*.45,g=c.createRadialGradient(W/2,y,0,W/2,y,H*.6)
     g.addColorStop(0,'#ff49b8');g.addColorStop(.4,'#7a2cff88');g.addColorStop(1,'#0000')
     c.globalAlpha=glow*.55;c.fillStyle=g;c.fillRect(0,0,W,H)
     glow-=dt*2.4
   }
   // What lies behind the sparks, like the dark, goes first.
   for(const a of acts){a.age+=dt;if(a.age>=0&&a.age<a.life){c.save();a.draw(a.age/a.life,a.age,dt);c.restore()}}
   for(const r of rings){
     r.age+=dt
     const q=r.age/r.life
     if(q<0||q>=1)continue
     c.globalAlpha=(1-q)**1.5;c.strokeStyle=r.color;c.lineWidth=1+9*(1-q)
     c.beginPath();c.ellipse(r.x,r.y,r.size*(1-(1-q)**3),r.size*.62*(1-(1-q)**3),0,0,Math.PI*2);c.stroke()
   }
   c.lineCap='round'
   for(const s of sparks){
     s.age+=dt
     if(s.age<0)continue
     const drag=Math.exp(-1.7*dt)
     s.vx*=drag;s.vy=s.vy*drag+520*dt
     s.x+=s.vx*dt;s.y+=s.vy*dt
     const q=Math.max(0,1-s.age/s.life)
     c.strokeStyle=s.color
     // A wide faint stroke under a thin bright one reads as a neon glow.
     for(const [width,alpha] of [[s.size*3.2,.22],[s.size,1]]){
       c.globalAlpha=q*alpha;c.lineWidth=width
       c.beginPath();c.moveTo(s.x,s.y);c.lineTo(s.x-s.vx*.035,s.y-s.vy*.035);c.stroke()
     }
   }
   c.globalAlpha=1;c.globalCompositeOperation='source-over'
   sparks=sparks.filter(s=>s.age<s.life);rings=rings.filter(r=>r.age<r.life);acts=acts.filter(a=>a.age<a.life)
   if(sparks.length||rings.length||acts.length||glow>0)frame=requestAnimationFrame(tick)
   else{frame=0;late=0;c.clearRect(0,0,W,H);done?.()}
 }
 // power: 1 for a good hit, 2 for a spare, 3 and up for strikes in a row.
 function burst(power,sides=false){
   if(calm.matches)return
   const reach=Math.min(W,H),x=W/2,y=H*.42
   const waves=sides?2:power>2?Math.min(4,power-1):1
   for(let wave=0;wave<waves;wave++){
     const wx=sides?W*(wave?.87:.13):x+(wave?(wave%2?-1:1)*W*.26:0),wy=y-(wave?H*.1:0)
     const count=wave?26:[0,22,44,70][Math.min(3,power)]
     for(let i=0;i<count;i++){
       const angle=Math.random()*Math.PI*2,speed=reach*(.35+Math.random()*1.5)*(power>1?1:.65)
       sparks.push({x:wx,y:wy,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-reach*.35,
         age:-wave*.24,life:.7+Math.random()*.9,size:1.5+Math.random()*2.5,color:colors[i%colors.length]})
     }
     for(let i=0;i<Math.min(3,power);i++)
       rings.push({x:wx,y:wy,age:-wave*.24-i*.11,life:.75,size:reach*(.55+i*.2),color:colors[(i+wave)%4]})
   }
   glow=sides?0:power>1?1:.4
   if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 // A small one at a point, such as a badge that lands. `size` is how far it flies in pixels.
 function pop(x,y,power=1,size=130,tints=colors){
   if(calm.matches)return
   for(let i=0;i<14+10*power;i++){
     const angle=Math.random()*Math.PI*2,speed=size*(1.2+Math.random()*2.6)
     sparks.push({x,y,vx:Math.cos(angle)*speed,vy:Math.sin(angle)*speed-size*.8,age:0,life:.45+Math.random()*.55,size:1.2+Math.random()*2,color:tints[i%tints.length]})
   }
   for(let i=0;i<Math.min(3,power);i++)rings.push({x,y,age:-i*.09,life:.55,size:size*(.8+i*.35),color:tints[i%tints.length]})
   if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}
 }
 const wake=()=>{if(!frame){last=performance.now();frame=requestAnimationFrame(tick)}}
 const act=(life,draw,{wait=0,bits}={})=>acts.push({age:-wait,life,draw,bits}),some=n=>Math.max(1,Math.round(n*few))
 const spark=(x,y,vx,vy,{age=0,life=1,size=2,tints=colors}={})=>sparks.push({x,y,vx,vy,age,life:life*rand(.75,1.25),size:size*rand(.7,1.3),color:tints[Math.floor(Math.random()*tints.length)]})
 const spray=(x,y,n,reach,o)=>{for(let i=0;i<some(n);i++){const a=Math.random()*Math.PI*2,v=reach*rand(.4,1.6);spark(x,y,Math.cos(a)*v,Math.sin(a)*v-reach*.3,o)}}
 // The effects that feats.js picks from. With `sides` the middle of a TV stays clear.
 const effects={
   burst:(sides,{tier=0})=>burst(2+tier,sides),
   // The room goes dark, so that only the shot is lit.
   dark(){act(2.4,q=>{c.globalCompositeOperation='source-over';c.globalAlpha=.62*Math.min(1,q*9,(1-q)*4);c.fillStyle='#05020f';c.fillRect(0,0,W,H)})},
   // Beams turn slowly behind the words.
   rays(sides){
     if(sides)return
     const y=H*.5,far=Math.hypot(W,H)*.6,shine=c.createRadialGradient(0,0,0,0,0,far)
     shine.addColorStop(0,'#ffe9a8');shine.addColorStop(.35,'#ff9d2e70');shine.addColorStop(1,'#ff3d9a00')
     act(1.9,(q,t)=>{
       c.translate(W/2,y);c.rotate(t*.35);c.globalAlpha=.5*Math.min(1,q*7,(1-q)*3);c.fillStyle=shine;c.beginPath()
       for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.moveTo(0,0);c.lineTo(Math.cos(a-.11)*far,Math.sin(a-.11)*far);c.lineTo(Math.cos(a+.11)*far,Math.sin(a+.11)*far)}
       c.fill()
     })
   },
   // Shooting stars cross the alley and go off where they end.
   comets(sides){
     const reach=Math.min(W,H)
     for(let i=0;i<(sides?4:5);i++){
       const way=i%2?-1:1,tint=colors[i%4],to=[sides?W*(way>0?.14:.86):W*(.5+way*rand(.08,.36)),H*rand(.2,.42)],from=[way>0?-W*.1:W*1.1,to[1]+H*rand(.18,.4)]
       const at=q=>{const s=1-(1-q)**2;return [from[0]+(to[0]-from[0])*s,from[1]+(to[1]-from[1])*s-Math.sin(s*Math.PI)*H*.12]};let gone=false
       act(.62,q=>{
         c.lineCap='round';c.strokeStyle=tint
         for(let k=0;k<9;k++){const a=at(Math.max(0,q-k*.028)),b=at(Math.max(0,q-(k+1)*.028));c.globalAlpha=(1-k/9)*.8;c.lineWidth=reach*.016*(1-k/10);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke()}
         if(q>.93&&!gone){gone=true;spray(...to,20,reach*.42,{tints:[tint,'#ffffff'],life:.8})}
       },{wait:i*.13})
     }
   },
   // Two jets from the lower corners cross over the lane.
   fountain(){
     for(let i=0;i<some(80);i++){const way=i%2?-1:1;spark(way>0?W*.04:W*.96,H*.86,way*W*rand(.15,.85),-H*rand(1.05,1.75),{age:-i/some(80)*.7,life:1.25,size:2.4,tints:way>0?['#ff3d9a','#ffc53d','#ffffff']:['#38fff2','#a45cff','#ffffff']})}
   },
   // Paper from the ceiling, turning as it comes down.
   confetti(){
     const u=Math.min(W,H)*.014+2,bits=Array.from({length:some(70)},()=>({x:rand(0,W),y:rand(-H*.45,-8),v:H*rand(.32,.62),a:rand(0,6),w:rand(3,8),s:rand(.7,1.5),color:colors[Math.floor(rand(0,5))]}))
     act(2.5,(q,t,dt)=>{
       c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,(1-q)*3)
       for(const b of bits){b.y+=b.v*dt;const turn=Math.cos(b.a+t*b.w),x=b.x+Math.sin(b.a+t*2.2)*u*2;c.fillStyle=b.color;c.setTransform(scale*b.s,scale*.35*Math.sin(b.a),0,scale*turn*b.s,x*scale,b.y*scale);c.fillRect(-u/2,-u*.35,u,u*.7)}
     },{bits})
   },
   // A broom of sparks from one gutter to the other.
   sweep(){
     const n=some(90),reach=Math.min(W,H)
     for(let i=0;i<n;i++){const q=i/n;spark(W*(.06+.88*q),H*(.4-.1*Math.sin(q*Math.PI))+rand(-12,12),reach*rand(.1,.7),-reach*rand(.05,.7),{age:-q*.5,life:.8,size:2.2,tints:q<.5?['#38fff2','#ffffff']:['#ff3d9a','#ffc53d','#ffffff']})}
   },
   // Each pin that stood goes off by itself.
   pops(sides,{left=[]}){rack(sides,left,false,.75)},
   zap(sides,{left=[],tier=1}){rack(sides,left,true,tier>1?1.35:1)},
   // The last pin rocks, thinks about it and goes.
   topple(sides){
     const h=Math.min(W,H)*.3,x=sides?W*.13:W/2,y=H*.4
     act(1.25,(q,t)=>{const lean=q<.6?Math.sin(t*15)*.2*(.4+q):.12+1.5*((q-.6)/.4)**2;c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,q*10,(1-q)*6);c.translate(x,y);c.rotate(lean);c.drawImage(pin(),-h*.17,-h,h*.34,h)})
   },
   // Golden pins fall from the sky.
   pins(){
     const h=Math.min(W,H)*.13,bits=Array.from({length:some(22)},(_,i)=>({x:W*(i+rand(.1,.9))/some(22),y:-h-rand(0,H*.7),v:H*rand(.25,.4),a:rand(0,6),w:rand(-5,5),s:rand(.6,1.15)}));bits.sort(()=>Math.random()-.5)
     act(2.3,(q,t,dt)=>{
       c.globalCompositeOperation='source-over';c.globalAlpha=Math.min(1,(1-q)*4)
       for(const b of bits){b.v+=H*.5*dt;b.y+=b.v*dt;const s=scale*b.s,a=b.a+t*b.w,k=Math.cos(a)*s,m=Math.sin(a)*s;c.setTransform(k,m,-m,k,b.x*scale,b.y*scale);c.drawImage(pin(true),-h*.17,-h/2,h*.34,h)}
     },{bits})
   },
   // Fireworks, one after the other.
   salvo(sides){
     const reach=Math.min(W,H)
     for(let i=0;i<6;i++){const x=W*(sides?i%2?.87:.13:[.2,.78,.5,.86,.14,.55][i])+rand(-10,10),y=H*[.24,.18,.12,.34,.38,.26][i],age=-.55-i*.24,tints=[colors[i%4],'#ffffff']
       spray(x,y,24,reach*.55,{age,life:1,tints});rings.push({x,y,age,life:.6,size:reach*.3,color:tints[0]})}
   }
 }
 // The pins that stood, in their places on the deck. Lightning goes from one to the next
 // and then they burst.
 function rack(sides,left,bolt,life){
   if(!left.length)return
   const u=Math.min(W*.2,H*.12)*(sides?.8:1),cx=sides?W*.13:W/2,cy=H*.3,back=spots[6].z,front=spots[0].z
   const place=n=>{const s=spots[n-1];return [cx+s.x*u*1.6,cy+((back+front)/2-s.z)*u*1.05]}
   const at=left.map(place).sort((a,b)=>a[0]-b[0]),r=u*.17,gold='#ffd45a';let gone=false
   act(life,(q,t)=>{
     c.globalAlpha=.4*Math.min(1,q*8,(1-q)*5);c.strokeStyle='#8fb8ff';c.lineWidth=1.5
     for(let n=1;n<=10;n++)if(!left.includes(n)){const [x,y]=place(n);c.beginPath();c.arc(x,y,r*.75,0,7);c.stroke()}
     if(q<.72){
       c.fillStyle=gold;c.strokeStyle='#fff';c.lineWidth=2
       for(const [x,y] of at){c.globalAlpha=.25;c.beginPath();c.arc(x,y,r*(2+.4*Math.sin(t*20)),0,7);c.fill();c.globalAlpha=1;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()}
     }
     if(bolt&&q>.16&&q<.72)for(let i=1;i<at.length;i++)for(const [wide,alpha,color] of [[9,.3,'#a45cff'],[3.5,.8,'#38fff2'],[1.6,1,'#fff']]){
       const [a,b]=[at[i-1],at[i]],far=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(4,Math.round(far/16)),jag=Math.min(14,far*.13)
       c.globalAlpha=alpha;c.strokeStyle=color;c.lineWidth=wide;c.lineJoin='round';c.beginPath();c.moveTo(...a)
       for(let k=1;k<n;k++)c.lineTo(a[0]+(b[0]-a[0])*k/n+rand(-jag,jag)*.4,a[1]+(b[1]-a[1])*k/n+rand(-jag,jag))
       c.lineTo(...b);c.stroke()
     }
     if(q>=.72&&!gone){gone=true;for(const [x,y] of at){spray(x,y,Math.max(8,60/at.length),u*2.6,{life:.8,tints:[gold,'#ffffff','#ff3d9a']});rings.push({x,y,age:0,life:.5,size:u*.9,color:gold})}}
   })
 }
 // The celebration for a strike or a spare: see feats.js.
 function show(feat,sides=false){
   if(calm.matches)return
   for(const name of feat.effects)effects[name](sides,feat)
   acts.sort((a,b)=>!!a.bits-!!b.bits)
   if(!glow&&!sides)glow=.7
   wake()
 }
 // The replay starts with a clear view. What flies already may finish.
 const settle=()=>{acts=[];sparks=sparks.filter(s=>s.age>=0);rings=rings.filter(r=>r.age>=0)}
 return {resize,burst,pop,show,settle}
}
