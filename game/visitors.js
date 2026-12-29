// Local visitors live only in the walk-around scene.
import * as T from 'three'
import {figure} from './figure.js'
import {locals} from './looks.js'
import {act,walk,soften,cycleOf} from './moves.js'
import {clawAt,mirrorAt} from './lobby.js'
import {boards} from './lounge.js'
import {deep} from './plan.js'

const smooth=T.MathUtils.smoothstep
export function visitors(scene,claw){
 const floor=new T.CircleGeometry(.38,16)
 const shade=new T.MeshBasicMaterial({color:0x100823,transparent:true,opacity:.4})
 const shopStand=deep-2.75
 function guest(id,x,z,heading){
   const look=locals[id].look
   const shadow=new T.Mesh(floor,shade)
   shadow.rotation.x=-Math.PI/2
   const f=figure(look,{detail:.55})
   f.group.position.set(x,0,z);f.group.rotation.y=heading
   scene.add(f.group,shadow)
   return {look,f,shadow,stride:.3}
 }
 const shopper=guest(10,mirrorAt[0]-1.7,shopStand,0),gamer=guest(11,clawAt[0],clawAt[1]-1.5,0),fan=guest(12,-6,5,-1.57)
 const styles=[{}, {top:'Bowling shirt',pattern:'Flames',main:'Ink',trim:'Tangerine',hat:'Cowboy'},
   {top:'Hoodie',pattern:'Stars',main:'Violet',trim:'Sunshine',hat:'Headphones'}]
 let outfit=0,working=0
 // Reads the scores, watches a frame between the seats, and walks back.
 const tour=[[-4.4,5],[boards.stats[0]-1,deep-2.6,0,5],[-4.4,5],[-4.4,-.2,Math.PI,6],[-4.4,5],[boards.friends[0]+.5,deep-2.5,0,4]]
 let stop=0,wait=0
 return (dt,t,x,z,playing,eye,gap=1.55)=>{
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
     g.visible=shadow.visible=Math.hypot(x-p.x,z-p.z)>Math.min(gap,.67)&&Math.hypot(eye.x-p.x,eye.z-p.z)>gap
     shadow.position.set(p.x,.014,p.z)
     soften(f,dt)
     return d<=.06
   }
   const [a,b,face,pause=0]=tour[stop]
   if(move(fan,a,b,face,pause===6?'Clap':'idle')&&(wait+=dt)>=pause){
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
   const aside=Math.hypot(x-mirrorAt[0],z-mirrorAt[1])<2.6
   move(shopper,aside?mirrorAt[0]-1.9:mirrorAt[0]-(mirror?0:1.5),aside?deep-4.6:mirror?deep-1.75:shopStand,
     (mirror ? .63*Math.sin(t*2):0),phase>10&&phase<12?'Cheer':'idle')

   const free=!playing&&Math.hypot(x-clawAt[0],z-clawAt[1]+1.8)>2
   const cycle=working%9
   const ready=move(gamer,clawAt[0]+(free?0:1.6),clawAt[1]-(free?1.5:2.4),free?0:-.72,cycle>7?'Clap':'idle')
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
