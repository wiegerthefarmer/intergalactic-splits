// A burst of neon over the lane. It runs only while something is on screen.
import {calm} from './motion.js'
const colors=['#ff3d9a','#38fff2','#ffc53d','#a45cff','#ffffff']
// `most` limits the pixels, and `done` hears when the last spark is out.
export function flair(canvas,{most=2,done}={}){
 const c=canvas.getContext('2d')
 let sparks=[],rings=[],glow=0,last=0,frame=0,late=0,W=0,H=0
 function resize(){
   const d=Math.min(most,devicePixelRatio)
   W=innerWidth;H=innerHeight
   canvas.width=W*d;canvas.height=H*d
   c.setTransform(d,0,0,d,0,0)
 }
 function tick(now){
   const dt=Math.min(.05,(now-last)/1000);last=now
   // A device that cannot keep up gets half as many.
   if(dt>.04&&++late>5){late=0;sparks.length>>=1}
   c.clearRect(0,0,W,H)
   c.globalCompositeOperation='lighter'
   if(glow>0){
     const y=H*.45,g=c.createRadialGradient(W/2,y,0,W/2,y,H*.6)
     g.addColorStop(0,'#ff49b8');g.addColorStop(.4,'#7a2cff88');g.addColorStop(1,'#0000')
     c.globalAlpha=glow*.55;c.fillStyle=g;c.fillRect(0,0,W,H)
     glow-=dt*2.4
   }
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
   sparks=sparks.filter(s=>s.age<s.life);rings=rings.filter(r=>r.age<r.life)
   if(sparks.length||rings.length||glow>0)frame=requestAnimationFrame(tick)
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
 return {resize,burst,pop}
}
