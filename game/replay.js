import {pinCenter} from './physics.js'

// Records a shot in simulated time and plays it back in slow motion.
const lead=.3,tail=1.15
export function recorder(film=[],impact=0,lastFall=0){
 let time=0,fallen=0
 function clear(){film=[];time=impact=fallen=lastFall=0}
 function record(dt,pins,ball,hit){
   time+=dt
   if(hit&&!impact)impact=time
   const down=pins.filter(p=>p.down).length
   if(down>fallen){fallen=down;lastFall=time}
   film.push({time,ball:{x:ball.x,y:ball.y,z:ball.z},pins:pins.map(p=>{
     const q=p.body?.quaternion
     return {x:p.x,z:p.z,height:p.height??pinCenter,q:q?[q.x,q.y,q.z,q.w]:[0,0,0,1]}
   })})
 }
 const mix=(a,b,t)=>a+(b-a)*t
 function at(when){
   let i=film.findIndex(f=>f.time>=when)
   if(i<0)i=film.length-1
   const b=film[i],a=film[Math.max(0,i-1)]
   const t=b===a?0:Math.max(0,Math.min(1,(when-a.time)/(b.time-a.time)))
   return {
     // Do not blend the ball or a pin into the place it is parked once cleared.
     ball:{x:mix(a.ball.x,b.ball.x,t),y:b.ball.y<-.9?a.ball.y:mix(a.ball.y,b.ball.y,t),z:mix(a.ball.z,b.ball.z,t)},
     pins:a.pins.map((p,j)=>{
       const n=b.pins[j],sign=p.q.reduce((s,v,k)=>s+v*n.q[k],0)<0?-1:1
       const q=p.q.map((v,k)=>mix(v,n.q[k]*sign,t)),size=Math.hypot(...q)
       return {x:mix(p.x,n.x,t),z:mix(p.z,n.z,t),height:n.height<-.9?n.height:mix(p.height,n.height,t),
         body:{quaternion:{x:q[0]/size,y:q[1]/size,z:q[2]/size,w:q[3]/size}}}
     })
   }
 }
 // Slowest at the moment of impact, then easing up as the pins scatter. Returns
 // a way to drop the replay without finishing it.
 function play({show,hit,done}){
   if(!impact){done();return}
   const from=Math.max(film[0].time,impact-lead),to=Math.min(film.at(-1).time,Math.max(impact+tail,lastFall+.25))
   // A big rack takes longer to fall, so speed up to keep the replay short.
   const ease=Math.max(.42,(to-impact-.35)/2.4)
   let when=from,last=performance.now(),struck=false,skipped=false,dropped=false
   const skip=e=>{if(e.type==='pointerdown'||[' ','Escape','Enter'].includes(e.key)){e.preventDefault();skipped=true}}
   // Wait a moment so that a tap meant for the throw does not skip it.
   const arm=setTimeout(()=>{for(const type of ['pointerdown','keydown'])addEventListener(type,skip,true)},250)
   const quit=()=>{
     clearTimeout(arm)
     for(const type of ['pointerdown','keydown'])removeEventListener(type,skip,true)
   }
   function frame(now){
     if(dropped)return
     const dt=Math.min(.05,(now-last)/1000);last=now
     const since=when-impact
     when+=dt*(since<-.08?.5:since<.35?.2:ease)
     if(!struck&&when>=impact){struck=true;hit()}
     if(skipped||when>=to){
       quit();done(skipped);return
     }
     show({...at(when),progress:(when-from)/(to-from)})
     requestAnimationFrame(frame)
   }
   requestAnimationFrame(frame)
   return ()=>{dropped=true;quit()}
 }
 // clear() replaces the array, so a saved clip keeps its own frames.
 const clip=()=>impact?recorder(film,impact,lastFall).play:null
 return {clear,record,play,clip}
}
