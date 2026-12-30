// Checks the two behind the counters: nobody can bowl as them, their hands stay at
// their work, and they look at whoever comes up.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {figure} from '../game/figure.js'
import {keepers,parts,randomLook,cast,people,characters} from '../game/looks.js'
import {act,soften} from '../game/moves.js'
import {greetings,orders,staff} from '../game/staff.js'
import {snacks} from '../game/snacks.js'

const dt=1/40,at=o=>o.getWorldPosition(new Vector3()),sound=list=>[...list].every(Number.isFinite)
const run=(f,seconds,move,look=()=>{})=>{for(let t=0;t<seconds;t+=dt){act(f,move,t,{seed:4});soften(f,dt);f.group.updateMatrixWorld(true);look(t)}}

// They are staff, so they are not for sale and never dealt to a player.
for(const kind of Object.keys(staff)){
 assert.ok(!parts.kind.list.some(o=>o.name===kind)&&![...cast,...people,...characters].some(c=>c.look.kind===kind),kind+' is for sale')
 for(let i=0;i<300;i++)assert.notEqual(randomLook().kind,kind)
}
assert.deepEqual(Object.values(keepers).map(k=>k.look.kind).sort(),Object.keys(staff).sort())
// Something to say, in one line on a phone.
for(const name of snacks)assert.ok(orders[name],'nothing to say about '+name)
for(const line of [...greetings,...Object.values(orders)])assert.ok(line.length<=40,line)

for(const {name,look} of Object.values(keepers))for(const still of [false,true]){
 const f=figure(look,{detail:.5});f.bar=1.02;f.still=still
 assert.ok(sound(f.mesh.geometry.attributes.position.array),name+' falls apart')
 const eye=side=>new Vector3(0,0,1).applyQuaternion(f.bone['look'+side].getWorldQuaternion(new (f.bone.head.quaternion.constructor)()))
 let last,most=0
 const watch=()=>{const now=Object.values(f.bone).flatMap(b=>at(b).toArray());assert.ok(sound(now),name+' gets lost');if(last)most=Math.max(most,...now.map((v,i)=>Math.abs(v-last[i])));last=now}
 run(f,6,'idle',watch)
 // A guest to the left, then one to the right, and at least one eye follows.
 for(const x of [-1.2,1.2]){
   f.notice=new Vector3(x,1.6,2);run(f,3,'idle',watch)
   const best=Math.max(...['R','L'].map(s=>eye(s).dot(f.notice.clone().sub(at(f.bone['look'+s])).normalize())));assert.ok(best>.93,`${name} looks past the guest by ${Math.acos(best)}`)
 }
 run(f,2.4,'Cheer');f.notice=null;run(f,3,'idle')
 assert.ok(most<.22,`${name} jumps ${most}`)
 if(look.kind==='Bear')run(f,4,'idle',()=>{
   for(const s of ['R','L'])assert.ok(Math.abs(at(f.bone['fin'+s]).y-f.bar)<.05,'a hand of Big Dipper leaves the counter')
 })
 f.dispose()
}
console.log('Staff checks passed')
