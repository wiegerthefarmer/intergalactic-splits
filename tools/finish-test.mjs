import {Vector3} from 'three'
import assert from 'node:assert/strict'
import {cast,locals} from '../game/looks.js'
import {signature,followPose} from '../game/finish.js'
import {figure} from '../game/figure.js'
import {deliver,underhand} from '../game/moves.js'

const roster=[...cast,...locals]
assert.equal(new Set(roster.map(c=>signature(c.look))).size,15)
for(const {look,name} of roster){
 const f=figure(look,{detail:.55})
 assert.ok(Object.values(followPose(f,0)).every(x=>x===0),name)
 for(const hand of [-1,1])for(const two of [true,false])for(const finish of [0,.25,.5,.75,1]){
   const shot={hand,two,finish,p:1,gone:1,length:1,t:2+.6*finish}
   for(const pose of [deliver,underhand]){
     pose(f,shot)
     f.group.updateMatrixWorld(true)
     // A conservative inner sphere catches hands cutting through the face.
     const center=f.bone.head.localToWorld(new Vector3(0,.4*f.headSize,0))
     for(const joint of ['wrist','fingers','tips']){
       const point=f.bone[joint+(hand>0?'R':'L')].getWorldPosition(new Vector3())
       assert.ok(point.distanceTo(center)>.4*f.headSize, name+' '+joint+' too close to face')
     }
     for(const b of Object.values(f.bone))assert.ok(b.matrixWorld.elements.every(Number.isFinite),name)
   }
 }
 // Check the actual foot pivots after the leg solver, including the
 // transition back to standing. Boolinda floats above the lane.
 if(look.kind!=='Ghost')for(const hand of [-1,1]){
   const front=hand>0?'L':'R',trail=hand>0?'R':'L'
   let planted
   for(let frame=0;frame<=24;frame++){
     const finish=Math.min(1,frame/12),recover=Math.max(0,frame/12-1)
     deliver(f,{p:1,finish,recover,hand,gone:1,length:1,t:2+frame/20})
     f.group.updateMatrixWorld(true)
     const pivot=side=>f.bone['ankle'+side].localToWorld(new Vector3(0,-.07,.11))
     const foot=pivot(front),toe=pivot(trail)
     planted??=foot
     if(recover===0){
       assert.ok(foot.distanceTo(planted)<.001,name+' sliding during hold')
       assert.ok((toe.x-foot.x)*hand>0 && toe.z<foot.z,name+' cross behind')
     }
     assert.ok(Math.abs(toe.y-.03-f.feet[trail].y)<.001,name+' trailing foot')
     assert.ok(Math.abs(foot.y-.03-f.feet[front].y)<.001,name+' support foot')
   }
 }
 const {after,...offsets}=followPose(f,1,1)
 assert.ok(Object.values(offsets).every(x=>x===0),name)
 f.dispose()
}

// Check the shape of the motion as well as individual poses.
const sample=(name,u)=>followPose(roster.find(c=>c.name===name),u)
for(const name of ['Kiki','Ribbert']){
 const peak=sample(name,.4),dip=sample(name,.63),held=sample(name,1)
 assert.ok(peak.after>dip.after+.15 && held.after>dip.after+.08,name+' needs a clear rebound')
}
assert.ok(sample('Ribbert',.63).lift<-.08)
assert.ok(sample('Boolinda',.5).lift>.2)
assert.ok(sample('Boolinda',.25).drift*sample('Boolinda',.75).drift<0)
const adults=roster.filter(c=>['Man','Woman'].includes(c.look.kind))
assert.equal(new Set(adults.map(c=>JSON.stringify(followPose(c,1)))).size,adults.length)
console.log(roster.length,'bowlers checked')
