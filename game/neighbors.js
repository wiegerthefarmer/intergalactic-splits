import * as T from 'three'
import {impact,freshRack,pinCenter} from './physics.js'

const smooth=t=>T.MathUtils.smoothstep(t,0,1)
const tau=Math.PI*2
export function populate({scene,box,oval:shape,enamel,navy,dark,cyan,pink,extras,spacing,contact,ball}){
 const lowPoly=new T.SphereGeometry(1,14,10)
 function oval(...args){
   const part=shape(...args)
   part.geometry=lowPoly
   return part
 }
 const colors=[0xff544b,0x40b5ff,0xef5ebe,0x15e6b8,0xffab21,0xb97bff,0xf6e644,0x429eff]
 const white=enamel(0xfff4df),chrome=enamel(0x949eb7,{specular:0xffffff}),black=enamel(0x151427)
 const people=[]
 const tmp=new T.Object3D()
 extras.frustumCulled=false
 const group=(parent,x,y,z)=>{
   const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 function makeBowler(lane,index){
   let x=lane*spacing
   const shirt=enamel(colors[index]),skin=enamel([0xfaa469,0x904c32,0xb26749,0xf3b78d][index%4])
   const person=group(scene,x,0,0),torso=group(person,0,.82,0)
   oval(shirt,0,.29,0,.307,.446,.205,torso)
   const head=group(torso,0,.96,0)
   oval(skin,0,0,0,.264,.291,.249,head)
   oval(black,0,.092,.061,.277,.222,.232,head)
   oval(shirt,0,.198,0,.298,.156,.292,head)
   oval(shirt,0,.128,-.194,.261,.03,.234,head)
   oval(white,0,.346,0,.04,.024,.04,head)
   box(white,0,.438,.195,.36,.052,.019,torso)
   const limbs=[]
   for(const sign of [-1,1]){
     oval(black,.1*sign,.012,-.235,.021,.04,.016,head)
     oval(skin,.25*sign,0,0,.052,.072,.055,head)
     const leg=group(person,.146*sign,.85,0)
     oval(navy,0,-.367,0,.125,.459,.14,leg)
     oval(white,0,-.754,-.04,.13,.098,.214,leg)
     oval(shirt,0,-.732,-.06,.129,.081,.21,leg)
     const arm=group(torso,.309*sign,.49,0)
     oval(skin,0,-.39,0,.078,.333,.087,arm)
     oval(shirt,0,-.106,0,.119,.213,.125,arm)
     oval(skin,0,-.67,0,.093,.126,.105,arm)
     limbs.push({arm,leg,sign})
   }
   const projectile=oval(shirt,0,0,0,.185,.185,.185)
   const shadow=contact(.82),ballShade=contact(.49)
   const sweep=box(navy,x,1,-19.63,1.97,.18,.09)
   const cycle=10.7+index*.47,delay=[2,6,1,4.2,1.45,7,0,5][index]
   let last=-1,simulation,pins,aim,hitTime,rate,previous=-1
   return (time,sfx,shift)=>{
     x=lane*spacing+Math.sign(lane)*shift
     const age=time+delay,round=Math.floor(age/cycle),phase=age%cycle
     if(round!==last){
       last=round;previous=-1;simulation=null
       aim=Math.sin(round*23+index*31+.3)*.51
       rate=8.8+Math.cos(round*41+index)*1.65
       hitTime=3+19.45/rate
       pins=freshRack().map(p=>({...p,startX:p.x,startZ:p.z}))
     }
     const walk=smooth((phase-.6)/2.4),back=smooth((phase-6.3)/2.5)
     const crouch=smooth((phase-2.25)/.75)-smooth((phase-3.4)/1.4)
     const stride=Math.sin((walk-back)*tau*2)*.41
     person.position.set(x-.31,.045*Math.abs(stride),3.23-2.58*(walk-back))
     torso.rotation.x=-.67*crouch
     torso.position.y=.82-.123*crouch
     head.rotation.x=.53*crouch
     for(const {sign,arm,leg} of limbs){
       leg.rotation.x=sign*stride-.51*sign*crouch
       arm.rotation.x=sign<0?stride-.48*crouch:-stride-1.2*smooth((phase-1.55)/.86)+2.45*smooth((phase-2.41)/.75)-1.25*smooth((phase-3.42)/1.14)
       arm.rotation.z=sign*(.13+(sign<0?.83:.04)*crouch)
     }
     shadow.position.set(x-.31,.01,person.position.z)
     const flying=phase>=3
     if(!flying){
       const hand=limbs[1].arm
       projectile.position.set(0,-.78,-.083);hand.localToWorld(projectile.position)
       projectile.position.lerp(new T.Vector3(x,.185,0),smooth((phase-2.76)/.24))
     }else{
       if(previous>=0&&previous<3)sfx('botRoll',lane)
       const travel=(phase-3)*rate
       projectile.position.set(x+aim*travel/20,.185,-travel)
     }
     if(phase>=hitTime&&phase<hitTime+1.65){
       if(!simulation){
         simulation=impact(pins,aim*.9725,aim*rate/20,rate,()=>{})
         simulation.clock=0
         if(previous>=0)sfx('botHit',lane)
       }
       let p=simulation.position
       for(let i=0;i<34&&simulation.clock<phase-hitTime;i++){
         p=simulation.position=simulation();simulation.clock+=1/240
       }
       if(p)projectile.position.set(x+p.x,p.y,-6-p.z)
     }
     previous=phase
     projectile.visible=phase<hitTime+1.65&&projectile.position.y>0
     ballShade.visible=projectile.visible&&flying
     ballShade.position.set(projectile.position.x,.008,projectile.position.z)
     const clear=phase-hitTime-1.65
     sweep.position.y=1-.86*(smooth(clear/.35)-smooth((clear-1.32)/.35))
     sweep.position.z=-19.63-2.15*(smooth((clear-.35)/.8)-smooth((clear-1.4)/.6))
     pins.forEach((p,i)=>{
       tmp.position.set(x+p.x,p.height??pinCenter,Math.min(-6-p.z,sweep.position.z-.17))
       const q=p.body?.quaternion
       if(q)tmp.quaternion.set(-q.x,-q.y,q.z,q.w)
       else tmp.quaternion.identity()
       if(clear>1.1){
         tmp.position.set(x+p.startX,pinCenter+.9*(1-smooth((clear-1.65)/.63)),-6-p.startZ)
         tmp.quaternion.identity()
       }
       if(clear>1.1&&clear<1.65)tmp.position.y=-2
       tmp.updateMatrix();extras.setMatrixAt(index*10+i,tmp.matrix)
     })
   }
 }
 for(let i=-4;i<=4;i++)if(i)people.push(makeBowler(i,people.length))
 // Return hood and parallel rails on the approach.
 const hood=group(scene,1.43,0,3.05)
 box(navy,0,.42,0,.74,.83,1.12,hood)
 oval(black,0,.81,0,.373,.26,.59,hood)
 box(dark,0,.62,.566,.52,.47,.03,hood)
 box(cyan,0,.89,.56,.5,.03,.034,hood)
 for(const side of [-1,1]){
   box(chrome,side*.124,.45,1.6,.05,.06,2.12,hood)
   box(navy,side*.25,.42,1.6,.094,.156,2.27,hood)
   box(pink,side*.25,.501,1.6,.047,.01,2.27,hood)
 }
 box(black,0,.24,2.69,.6,.53,.19,hood)
 box(navy,0,.27,1.63,.41,.1,2.1,hood)
 const rack=Array.from({length:4},()=>{
   const b=ball.mesh.clone()
   hood.add(b)
   return b
 })
 const ray=new T.Raycaster()
 function pick(cam,x,y){
   ray.setFromCamera(new T.Vector2(x,y),cam)
   return ray.intersectObjects(rack.filter(b=>b.visible).map(b=>b.children[0]),false)[0]?.object.userData.ball
 }
 // Seating behind the approach.
 box(navy,0,3,9.8,32,6,.12)
 for(const y of [1.9,2.1,4.8])box(y===2.1?cyan:pink,0,y,9.7,32,.055,.06)
 for(let i=-4;i<=4;i++){
   box(black,i*spacing,.29,8.5,2.52,.54,1)
   box(enamel(colors[(i+4)%8]),i*spacing,.87,8.95,2.5,.97,.24)
   box(navy,i*spacing,.57,8.41,2.51,.19,.87)
 }
 const rails=group(scene,0,0,0)
 for(const sign of [-1,1]){
   box(navy,sign*1.043,.13,-9.81,.106,.26,19.62,rails)
   box(cyan,sign*1.043,.268,-9.81,.104,.018,19.62,rails)
 }
 let prev=1
 function animate({bumpers,returnTime,sfx,looking,order,shift}){
   const now=performance.now()/1000
   rails.visible=bumpers
   people.forEach(fn=>fn(now,sfx,shift));extras.instanceMatrix.needsUpdate=true
   const t=smooth((now-returnTime)/.91)
   rack.forEach((b,index)=>{
     const id=order[index]
     b.visible=id!==undefined&&(index!==0||looking)
     if(!b.visible)return
     const shell=b.children[0]
     shell.material=ball.material(id);shell.userData.ball=id
     b.position.set(0,.63,index===0?.38+.86*t:1.24+.39*index)
     b.rotation.x=-.96+(index===0?(t-1)*4.6:0)
   })
   if(t===1&&prev<1&&looking)sfx('rack')
   prev=t
 }
 return {animate,pick,rails}
}
