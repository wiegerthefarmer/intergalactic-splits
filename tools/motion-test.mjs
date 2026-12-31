// Checks the way bowlers move: feet that grip the floor, limbs that stay in one
// piece and a ball that leaves the hand low and in line.
import assert from 'node:assert/strict'
import {Vector3,Triangle,Ray} from 'three'
import {figure} from '../game/figure.js'
import {cast,parts} from '../game/looks.js'
import {finishes} from '../game/kit.js'
import {helpings,snack,snacks} from '../game/snacks.js'
import {act,approachPose,cycleOf,heldBall,heldFood,pickUp,posing,soften,span,standOff,tips,walk} from '../game/moves.js'
import {dances} from '../game/dances.js'
import {styles} from '../game/shots.js'

const at=bone=>bone.getWorldPosition(new Vector3()),dt=1/60
const looks=[...cast.map(c=>c.look),...parts.kind.list.flatMap(k=>parts.build.list.map(b=>({...cast[0].look,kind:k.name,build:b.name})))]
// Whatever they wear, a neck joins the head to the shoulders. The pin is all neck,
// and nobody has seen what is under the ghost's sheet.
for(const {name:kind} of parts.kind.list)if(kind!=='Pin'&&kind!=='Ghost')for(const {name:top} of parts.top.list){
 const f=figure({...cast[0].look,kind,top},{detail:.3}),{skinIndex,skinWeight}=f.mesh.geometry.attributes,neck=f.mesh.skeleton.bones.indexOf(f.bone.neck)
 let held=0;for(let i=0;i<skinIndex.array.length;i++)if(skinIndex.array[i]===neck&&skinWeight.array[i]>.3)held++
 assert.ok(held>8,`${kind} has no neck in a ${top}`);f.dispose()
}
// Every snack is held between the thumb and the fingers of one hand, and drinks stay upright.
// The ghost holds nothing.
const foods=snacks.map((_,i)=>snack(i,finishes()))
let loose=0,short=0
for(const {name:kind} of parts.kind.list)for(const hand of [1,-1])for(const [i,food] of foods.entries()){
 const f=figure({...cast[0].look,kind},{hand,detail:.3}),{skinIndex,skinWeight}=f.mesh.geometry.attributes,side=hand>0?'R':'L',point=new Vector3(),near=new Vector3(),up=new Vector3()
 const place=()=>{soften(f,dt);f.group.updateMatrixWorld(true);heldFood(f,hand,i,food);food.updateMatrixWorld(true);if(i<3)assert.ok(up.set(0,1,0).applyQuaternion(food.quaternion).y>.96,`${kind} spills the ${snacks[i]}`)}
 for(let t=0;t<.6;t+=dt){walk(f,{phase:t*1.4,speed:4.4},t,{hand,food:i});place()}
 for(let t=0;t<.6;t+=dt){act(f,'idle',t,{hand,food:i});place()}
 const skin=[];food.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position,n=o.geometry.index;for(let k=0;k<(n??p).count;k+=3)skin.push(new Triangle(...[0,1,2].map(q=>new Vector3().fromBufferAttribute(p,n?n.getX(k+q):k+q).applyMatrix4(o.matrixWorld))))})
 if(!f.mind)for(const part of ['thumb','tips']){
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
// Every move on sale has a moment for its picture and three routines, taken in turn.
for(const {name} of parts.move.list){assert.ok(posing[name]>0,`${name} has no picture`);assert.equal(dances[name].length,3,name)}
// Every costume of the month fits everybody, without a hole in it.
for(const {name:kind} of parts.kind.list)for(const {name:costume} of parts.costume.list){
 const f=figure({...cast[0].look,kind,costume},{detail:.3})
 f.group.traverse(o=>{for(const n of o.geometry?.attributes.position?.array??[])if(!Number.isFinite(n))assert.fail(kind+' tears '+costume)})
 f.dispose()
}
const routines=parts.move.list.flatMap(({name})=>[0,1,2].map(part=>[name,part]))
// A skirt or the shirt above it stays over both thighs, whatever the legs do under it.
// It may open in a spin and while lying flat or upside down, a leg far behind the
// other one may show below it, and
// cloth takes a moment to fall back after a leg comes down. A ghost has no legs to cover.
let closed=0,looked=0
for(const look of [...cast.map(c=>c.look).filter(l=>l.bottom==='Skirt'),...parts.kind.list.flatMap((k,i)=>k.name==='Ghost'?[]:[0,2].map(n=>({...cast[0].look,kind:k.name,build:parts.build.list[(i+n)%5].name,bottom:'Skirt'})))]){
 const f=figure(look,{detail:.3}),{geometry,skeleton}=f.mesh,{skinIndex,skinWeight,position}=geometry.attributes,cloth=skeleton.bones.map(b=>b===f.bone.hips||b===f.bone.spine||/^panel/.test(b.name))
 const loose=v=>[0,1,2,3].every(k=>cloth[skinIndex.array[v*4+k]]||!skinWeight.array[v*4+k]),faces=[],used=new Map(),bare={}
 for(let q=0;q<geometry.index.count;q+=3){const tri=[0,1,2].map(k=>geometry.index.getX(q+k));if(tri.some(loose)){faces.push(tri);for(const v of tri)used.set(v,new Vector3())}}
 const ray=new Ray(),front=new Vector3(),hit=new Vector3(),radius=f.skirt.thigh-.012
 const check=what=>{
   f.group.updateMatrixWorld(true);skeleton.update()
   for(const [v,p] of used)f.mesh.applyBoneTransform(v,p.fromBufferAttribute(position,v)).applyMatrix4(f.mesh.matrixWorld)
   const ahead=Math.min(f.bone.legR.rotation.x,f.bone.legL.rotation.x)
   for(const side of ['R','L'])if(f.bone['leg'+side].rotation.x<ahead+.5)for(const t of [.35,.65]){
     const from=at(f.bone['leg'+side]).lerp(at(f.bone['knee'+side]),t);ray.set(from,front.setFromMatrixColumn(f.bone['leg'+side].matrixWorld,2).normalize())
     const over=faces.some(([a,b,c])=>ray.intersectTriangle(used.get(a),used.get(b),used.get(c),false,hit)&&hit.distanceTo(from)>radius*.5)
     looked++;if(over){closed++;bare[side+t]=0}else bare[side+t]=(bare[side+t]??0)+1
     assert.ok(!(bare[side+t]>2),`${look.kind} ${look.build} shows a thigh in ${what}`)
   }
 }
 const run=(what,time,go,pace=1)=>{let n=0;for(let t=0;t<time;t+=dt*pace){go(t);soften(f,dt*pace);if(n++%5===0&&f.skirt.flare<.1&&Math.abs(f.bone.hips.quaternion.x)<.25)check(what)}}
 for(const [move,part] of routines)run(move+' '+part,span,t=>act(f,move,t,{part}),2)
 for(const move of ['Ready','Sit','Gutter','Miss','Good','Clap','Cheer','idle'])run(move,1.6,t=>act(f,move,t))
 for(const speed of [1.2,4])run('a walk',1.5,t=>walk(f,{phase:.3+t*speed/cycleOf(f,speed),speed},t))
 for(const style of styles)run('a throw',1.6,t=>approachPose(f,{follow:Math.min(1,t*t*.5),length:2,wind:0,...style,busy:true,hand:1,t}))
 f.dispose()
}
// With two hands neither lets go of the ball before the line, and the other arm goes
// around the front of the body and not through it. Tiny arms reach as far as they can.
let away=0,around=1
const ballAt=new Vector3()
function both(f,hand){
 heldBall(f,hand,ballAt)
 for(const s of ['R','L'])away=Math.max(away,at(f.bone['fingers'+s]).distanceTo(ballAt)-.185-(f.short<1?.13:0))
 // How far the forearm stays from the line through the hips and the neck.
 const other=hand>0?'L':'R',hips=at(f.bone.hips),up=at(f.bone.neck).sub(hips).normalize(),from=at(f.bone['elbow'+other]),to=at(f.bone['wrist'+other])
 for(let k=0;k<=1;k+=.1){const p=from.clone().lerp(to,k).sub(hips);around=Math.min(around,p.addScaledVector(up,-p.dot(up)).length())}
}
// In the granny roll the arms, the hands and the ball swing between the legs, never through them.
let inside=1
const limb=(f,...names)=>names.slice(1).flatMap((n,i)=>[0,.25,.5,.75,1].map(k=>at(f.bone[names[i]]).lerp(at(f.bone[n]),k)))
function between(f,held,what){
 if(held)heldBall(f,1,ballAt)
 for(const s of ['R','L']){
   // The top of the thigh is under the shirt.
   const legs=limb(f,'leg'+s,'knee'+s,'ankle'+s).slice(2),arms=limb(f,'arm'+s,'elbow'+s,'wrist'+s,'tips'+s)
   for(const p of legs){for(const q of arms)inside=Math.min(inside,p.distanceTo(q));if(held)inside=Math.min(inside,p.distanceTo(ballAt)-.185)}
 }
 assert.ok(inside>.075,`${f.look.kind} ${f.look.build} has a leg ${inside} from an arm or the ball in ${what}`)
}
let grab=0,slip=0,sink=0,count=0,knees=1
for(const look of looks){
 for(const hand of [1,-1]){
   const f=figure(look,{hand,detail:.3}),{bone}=f
   const tick=()=>{
     soften(f,dt);f.group.updateMatrixWorld(true)
     for(const [name,b] of Object.entries(bone))assert.ok([...b.quaternion.toArray(),...b.position.toArray()].every(Number.isFinite),name)
     // A ghost has no legs, only the joints for them.
     if(!f.mind)for(const s of ['R','L'])sink=Math.max(sink,.03-at(bone['toe'+s]).y)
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
     if(k>.45&&k<.65&&!f.mind)for(const s of ['R','L'])grab=Math.max(grab,at(bone['fingers'+s]).distanceTo(lifted)-.185)
   }
   assert.ok(heldBall(f,hand,new Vector3()).distanceTo(lifted)<.1,`${look.kind} ${look.build} swaps hands badly`)
   // Every style of throw, let go at the foul line. Tiny arms cannot reach quite as low.
   for(const style of styles){
     const {name,granny,two}=style
     f.group.position.z=0
     for(let t=0;t<.35;t+=dt){act(f,'idle',t,{ball:true,hand});tick()}
     const p=new Vector3()
     for(let q=0;q<1.001;q+=dt/1.75){approachPose(f,{follow:q*q*.52,length:2,wind:0,granny,two,busy:true,hand,t:q});tick();if(two&&!f.mind&&q>.1&&q<.9)both(f,hand);if(granny&&!f.mind&&q>.1)between(f,true,'the swing')}
     heldBall(f,hand,p)
     assert.ok(p.y>-.05&&p.y<(f.short<1?.72:.62),`${look.kind} ${look.build} lets go at ${p.y}`)
     const line=granny?0:-hand*f.reach
     assert.ok(Math.abs(p.x-line)<.2,`${look.kind} ${look.build} ball is ${p.x-line} off line`)
     for(let i=0;i<15;i++){approachPose(f,{follow:Math.min(1,.52+i/24),wind:0,granny,two,busy:true,hand,t:3+i*dt});tick();if(granny&&!f.mind)between(f,false,'the finish')}
     // The arm finishes high and is still there while the ball rolls.
     for(let t=0;t<2;t+=dt){
       act(f,'Watch',t,{hand,granny,two});tick()
       if(t>.35&&t<.7)assert.ok(at(bone['wrist'+(hand>0?'R':'L')]).y>at(bone['arm'+(hand>0?'R':'L')]).y,`${look.kind} ${look.build} drops the finish`)
     }
   }
   // Every routine gets done by a third of the bowlers.
   for(const [move,part] of [...routines.filter((_,i)=>(i+Math.floor(i/3)+count)%3===0),...['Ready','Sit','Gutter','Miss','Good','Clap','Cheer'].map(move=>[move])])for(let t=-.05;t<(part===undefined?1.6:span);t+=dt){
     act(f,move,t,{part});tick()
     if(part!==undefined)for(const s of ['R','L'])for(const n of f.mind?['wrist']:['knee','ankle','toe','wrist'])assert.ok(at(bone[n+s]).y>-.04,`${look.kind} ${look.build} puts a ${n} through the floor in ${move} ${part}`)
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
assert.ok(away<.15&&around>.12,`two hands come ${away} off the ball, or an arm within ${around} of the spine`)
console.log('A granny roll keeps arms and ball',inside.toFixed(3),'from the middle of the legs.')
console.log('Two hands stay within',away.toFixed(3),'of the ball, and the arm',around.toFixed(3),'clear of the spine.')
console.log('Snacks sit within',loose.toFixed(3),'of the thumb and fingers, and bites within',short.toFixed(3),'of the mouth.');console.log('Hands reach within',grab.toFixed(3),'of the ball.');assert.ok(closed>looked*.995,`Skirts cover the thighs only ${closed} of ${looked} times`);console.log('Skirts cover both thighs',(closed/looked*100).toFixed(2)+'% of the time.');console.log('Passed',count,'bowlers. Worst planted foot slide',(slip*100).toFixed(1)+'% of walking speed, toes sink',sink.toFixed(3))
