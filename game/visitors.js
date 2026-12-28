// Local visitors live only in the walk-around scene.
import * as T from 'three'
import {figure} from './figure.js'
import {people} from './looks.js'
import {act,walk,soften,cycleOf} from './moves.js'
import {clawAt} from './lobby.js'

const smooth=T.MathUtils.smoothstep
export function visitors(scene,claw){
 const floor=new T.CircleGeometry(.38,16)
 const shade=new T.MeshBasicMaterial({color:0x100823,transparent:true,opacity:.4})
 function guest(id,x,z,heading){
   const look=people[id].look
   const shadow=new T.Mesh(floor,shade)
   shadow.rotation.x=-Math.PI/2
   const f=figure(look,{detail:.55})
   f.group.position.set(x,0,z);f.group.rotation.y=heading
   scene.add(f.group,shadow)
   return {look,f,shadow,stride:.3}
 }
 const shopper=guest(6,10,1.7,1.57),gamer=guest(5,4,3.65,0),fan=guest(7,-6,2.55,-1.57)
 const styles=[{}, {top:'Bowling shirt',pattern:'Flames',main:'Ink',trim:'Tangerine',hat:'Cowboy'},
   {top:'Hoodie',pattern:'Stars',main:'Violet',trim:'Sunshine',hat:'Headphones'}]
 let outfit=0,working=0
 // Aisles stay clear of the benches, cafe tables and shop counter.
 const tour=[[-10.4,2.55],[-10.4,0,-1.57,4],[-10.4,-1.5],[-5.4,-1.5,Math.PI,5],
   [-1.85,-1.5],[-1.85,2.55],[-4.4,2.55,0,4]]
 let stop=0,wait=0
 return (dt,t,x,z,playing)=>{
   function move(bot,a,b,face,pose='idle'){
     const {f,shadow}=bot,g=f.group,p=g.position
     const dx=a-p.x,dz=b-p.z,d=Math.hypot(dx,dz),step=Math.min(d,dt*1.48)
     const target=d>.06?Math.atan2(dx,dz):face??g.rotation.y
     const angle=target-g.rotation.y
     g.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*Math.min(1,dt*9)
     if(d>.06){
       p.x+=step*dx/d;p.z+=step*dz/d;bot.stride+=step/cycleOf(f,1.48)
       walk(f,{phase:bot.stride,speed:1.48},t)
     }else act(f,pose,t)
     g.visible=shadow.visible=Math.hypot(x-p.x,z-p.z)>.67
     shadow.position.set(p.x,.014,p.z)
     soften(f,dt)
     return d<=.06
   }
   const [a,b,face,pause=0]=tour[stop]
   if(move(fan,a,b,face,pause===5?'Clap':'idle')&&(wait+=dt)>=pause){
     stop=(stop+1)%tour.length;wait=0
   }
   const phase=t%18,mirror=phase>5&&phase<14
   if(phase>3&&phase<5&&outfit!==1+Math.floor(t/18)){
     outfit=1+Math.floor(t/18)
     const old=shopper.f
     shopper.f=figure({...shopper.look,...styles[outfit%styles.length]},{detail:.55})
     shopper.f.group.position.copy(old.group.position)
     shopper.f.group.rotation.copy(old.group.rotation)
     scene.remove(old.group);old.dispose();scene.add(shopper.f.group)
   }
   const aside=x>8.7&&z>-.5
   move(shopper,aside?9.25:mirror?10.32:10,mirror?4.18:1.7,
     1.57+(mirror ? .63*Math.sin(t*2):0),phase>10&&phase<12?'Cheer':'idle')

   const free=!playing&&Math.hypot(x-clawAt[0],z-3.35)>2
   const cycle=working%9
   const ready=move(gamer,free?4:5.55,free?3.65:2.8,free?0:-.72,cycle>7?'Clap':'idle')
   if(!free||!ready){claw.step(dt);working=0;return}
   working+=dt
   const drift=smooth(cycle,0,3)-smooth(cycle,6,8)
   const down=smooth(cycle,3,4.4)-smooth(cycle,5,6)
   const grip=smooth(cycle,4.35,4.9)-smooth(cycle,7,7.5)
   const stick=cycle<3 ? .28*Math.sin(cycle*5):0
   if(cycle<7){
     const {armR,elbowR,head}=gamer.f.bone
     armR.rotation.set(-.78+stick*.3,0,-.09)
     elbowR.rotation.x=-.74
     head.rotation.x=-.18+down*.33
   }
   claw.step(dt,[-.5+.88*drift,2.52-.98*down,.36-.54*drift,grip,stick])
 }
}
