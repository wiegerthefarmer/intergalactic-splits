import assert from 'node:assert/strict'
import {figure} from '../game/figure.js'
import {parts,people} from '../game/looks.js'
import {act,soften} from '../game/moves.js'

for(const {name:hair} of parts.hair.list){
 const look={...people[2].look,hair,dye:'Hot pink'}
 const f=figure({...look,hat:'Propeller'}),cap=figure({...look,hat:'Cap'})
 const {position,skinIndex}=f.mesh.geometry.attributes
 const joint=i=>f.mesh.skeleton.bones[skinIndex.getX(i)].name
 let blades=0,locks=0
 for(let i=0;i<position.count;i++){
   if(joint(i)==='rotor'){
     blades++
     assert.ok(Math.abs(position.getY(i)-f.bone.rotor.matrixWorld.elements[13])<.06,hair)
   }
   if(joint(i)==='dangle')locks++
 }
 assert.ok(blades>0)
 if(hair==='Braids')assert.ok(locks>0)
 for(const move of ['idle',...parts.move.list.map(m=>m.name)]){
   for(let frame=0;frame<60;frame++){
     for(const model of [f,cap]){
       act(model,move,frame/30,{part:Math.floor(frame/20)})
       soften(model,1/30)
     }
     assert.ok(f.bone.dangle.quaternion.equals(cap.bone.dangle.quaternion),hair)
   }
   assert.ok(f.bone.rotor.quaternion.angleTo(cap.bone.rotor.quaternion)>.1)
 }
 f.dispose();cap.dispose()
}
console.log('Passed',parts.hair.list.length,'hairstyles')
