// Checks the way bowlers move: feet that grip the floor, limbs that stay in one
// piece and a ball that leaves the hand low and in line.
import assert from 'node:assert/strict'
import {Vector3,Triangle} from 'three'
import {figure} from '../game/figure.js'
import {cast,parts} from '../game/looks.js'
import {finishes} from '../game/kit.js'
import {helpings,snack,snacks} from '../game/snacks.js'
import {act,approachPose,cycleOf,heldBall,heldFood,pickUp,soften,standOff,tips,walk} from '../game/moves.js'

const at=bone=>bone.getWorldPosition(new Vector3()),dt=1/60
const looks=[...cast.map(c=>c.look),...parts.kind.list.flatMap(k=>parts.build.list.map(b=>({...cast[0].look,kind:k.name,build:b.name})))]
// Whatever they wear, a neck joins the head to the shoulders. The pin is all neck.
for(const {name:kind} of parts.kind.list)if(kind!=='Pin')for(const {name:top} of parts.top.list){
 const f=figure({...cast[0].look,kind,top},{detail:.3}),{skinIndex,skinWeight}=f.mesh.geometry.attributes,neck=f.mesh.skeleton.bones.indexOf(f.bone.neck)
 let held=0;for(let i=0;i<skinIndex.array.length;i++)if(skinIndex.array[i]===neck&&skinWeight.array[i]>.3)held++
 assert.ok(held>8,`${kind} has no neck in a ${top}`);f.dispose()
}
// Every snack is held between the thumb and the fingers of one hand, and drinks stay upright.
const foods=snacks.map((_,i)=>snack(i,finishes()))
let loose=0,short=0
for(const {name:kind} of parts.kind.list)for(const hand of [1,-1])for(const [i,food] of foods.entries()){
 const f=figure({...cast[0].look,kind},{hand,detail:.3}),{skinIndex,skinWeight}=f.mesh.geometry.attributes,side=hand>0?'R':'L',point=new Vector3(),near=new Vector3(),up=new Vector3()
 const place=()=>{soften(f,dt);f.group.updateMatrixWorld(true);heldFood(f,hand,i,food);food.updateMatrixWorld(true);if(i<3)assert.ok(up.set(0,1,0).applyQuaternion(food.quaternion).y>.96,`${kind} spills the ${snacks[i]}`)}
 for(let t=0;t<.6;t+=dt){walk(f,{phase:t*1.4,speed:4.4},t,{hand,food:i});place()}
 for(let t=0;t<.6;t+=dt){act(f,'idle',t,{hand,food:i});place()}
 const skin=[];food.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,n=o.geometry.index;for(let k=0;k<(n??p).count;k+=3)skin.push(new Triangle(...[0,1,2].map(q=>new Vector3().fromBufferAttribute(p,n?n.getX(k+q):k+q).applyMatrix4(o.matrixWorld))))})
 for(const part of ['thumb','tips']){
   const bone=f.mesh.skeleton.bones.indexOf(f.bone[part+side]);let gap=1
   for(let v=0;v<skinIndex.count;v+=2)if(skinIndex.getX(v)===bone&&skinWeight.getX(v)>.5){f.mesh.getVertexPosition(v,point).applyMatrix4(f.mesh.matrixWorld);for(const t of skin)gap=Math.min(gap,t.closestPointToPoint(point,near).distanceTo(point))}
   loose=Math.max(loose,gap);assert.ok(gap<.014,`${kind} ${part} ${gap} away from the ${snacks[i]}`)
 }
 // The hand brings every bite to the mouth, standing or walking.
 const lips=new Vector3(),bite=new Vector3(),bone=f.bone.mouth
 for(let eaten=0;eaten<helpings;eaten+=eaten?1:helpings-1)for(const go of [act,walk]){
   const eat={up:1,chew:0,left:1-.28*eaten}
   for(let t=0;t<.8;t+=dt){go===act?act(f,'idle',t,{hand,food:i,eat}):walk(f,{phase:t*1.4,speed:4.4},t,{hand,food:i,eat});soften(f,dt)}
   f.group.updateMatrixWorld(true);heldFood(f,hand,i,food);food.updateMatrixWorld(true)
   bone.localToWorld(lips.set(0,0,f.lips-f.rest.mouth[2]));food.localToWorld(bite.set(...tips[i]).multiplyScalar(i<3?1:eat.left))
   const far=lips.distanceTo(bite);short=Math.max(short,far);assert.ok(far<.05,`${kind} stops ${far} short of a bite of the ${snacks[i]}`)
   if(i<3)assert.ok(up.set(0,1,0).applyQuaternion(food.quaternion).y>.8,`${kind} spills the ${snacks[i]} while eating`)
 }
 f.dispose()
}
let grab=0,slip=0,sink=0,count=0,knees=1
for(const look of looks){
 for(const hand of [1,-1]){
   const f=figure(look,{hand,detail:.3}),{bone}=f
   const tick=()=>{
     soften(f,dt);f.group.updateMatrixWorld(true)
     for(const [name,b] of Object.entries(bone))assert.ok([...b.quaternion.toArray(),...b.position.toArray()].every(Number.isFinite),name)
     for(const s of ['R','L'])sink=Math.max(sink,.03-at(bone['toe'+s]).y)
   }
   // A steady walk, a brisk one and a jog.
   for(const speed of [.9,1.5,4]){
     let last=null;f.group.position.z=0
     for(let t=0;t<3;t+=dt){
       f.group.position.z+=speed*dt
       walk(f,{phase:.3+f.group.position.z/cycleOf(f,speed),speed},t,{hand});tick()
       const toes=['R','L'].map(s=>at(bone['toe'+s]))
       if(t>1&&last)for(const i of [0,1])if(toes[i].y<.034&&last[i].y<.034)slip=Math.max(slip,Math.hypot(toes[i].x-last[i].x,toes[i].z-last[i].z)/(speed*dt))
       last=toes
     }
   }
   // Picking a ball up: both hands stay on it, and it never jumps.
   const from=new Vector3(0,.63,standOff(f)),lifted=new Vector3(),was=new Vector3().copy(from)
   f.group.position.z=0;f.group.updateMatrixWorld(true)
   for(let k=0;k<1;k+=dt/1.05){
     pickUp(f,k,from,{hand},lifted);tick()
     assert.ok(lifted.distanceTo(was)<.06,`${look.kind} ${look.build} jerks the ball by ${lifted.distanceTo(was)}`);was.copy(lifted)
     if(k>.45&&k<.65)for(const s of ['R','L'])grab=Math.max(grab,at(bone['fingers'+s]).distanceTo(lifted)-.185)
   }
   assert.ok(heldBall(f,hand,false,new Vector3()).distanceTo(lifted)<.1,`${look.kind} ${look.build} swaps hands badly`)
   // Both throws, let go at the foul line.
   for(const granny of [false,true]){
     f.group.position.z=0
     for(let t=0;t<.35;t+=dt){act(f,'idle',t,{ball:true,hand});tick()}
     const p=new Vector3()
     for(let q=0;q<1.001;q+=dt/1.75){approachPose(f,{follow:q*q*.52,length:2,wind:0,granny,busy:true,hand,t:q});tick()}
     heldBall(f,hand,granny,p)
     assert.ok(p.y>-.05&&p.y<.62,`${look.kind} ${look.build} lets go at ${p.y}`)
     const line=granny?0:-hand*f.reach
     assert.ok(Math.abs(p.x-line)<.2,`${look.kind} ${look.build} ball is ${p.x-line} off line`)
     for(let i=0;i<15;i++){approachPose(f,{follow:Math.min(1,.52+i/24),wind:0,granny,busy:true,hand,t:3+i*dt});tick()}
     // The arm finishes high and is still there while the ball rolls.
     for(let t=0;t<2;t+=dt){
       act(f,'Watch',t,{hand,granny});tick()
       if(t>.35&&t<.7)assert.ok(at(bone['wrist'+(hand>0?'R':'L')]).y>at(bone['arm'+(hand>0?'R':'L')]).y,`${look.kind} ${look.build} drops the finish`)
     }
   }
   for(const move of [...parts.move.list.map(m=>m.name),'Ready','Sit','Gutter','Clap','Cheer'])for(let t=-.05;t<1.6;t+=dt){
     act(f,move,t);tick()
     // Knees face roughly the way the hips do, or a skirt would wrap around the legs.
     for(const s of ['R','L'])knees=Math.min(knees,new Vector3(1,0,0).applyQuaternion(bone['leg'+s].quaternion).x)
   }
   // Moods come with several expressions, and the lips never pass through each other.
   {
     let open=1,shut=-1
     f.group.position.z=0
     for(let t=0;t<20;t+=dt){act(f,'idle',t);tick();const y=(bone.jaw.position.y-f.rest.jaw[1])/f.rig.scale/f.rig.deep;open=Math.min(open,y);shut=Math.max(shut,y)}
     assert.ok(shut<1&&shut-open>.15,`${look.kind} ${look.mood} moves the jaw from ${open} to ${shut}`)
   }
   f.dispose();count++
 }
}
assert.ok(knees>.3,`legs twist under the hips to ${knees}`)
assert.ok(slip<.12,`planted feet slide ${slip}`)
assert.ok(sink<.05,`toes sink ${sink}`)
assert.ok(grab<.16,`hands miss the ball by ${grab}`)
console.log('Snacks sit within',loose.toFixed(3),'of the thumb and fingers, and bites within',short.toFixed(3),'of the mouth.');console.log('Hands reach within',grab.toFixed(3),'of the ball.');console.log('Passed',count,'bowlers. Worst planted foot slide',(slip*100).toFixed(1)+'% of walking speed, toes sink',sink.toFixed(3))
