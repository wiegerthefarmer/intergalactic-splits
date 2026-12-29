// A shuffled jukebox plays every song once before it repeats one.
import assert from 'node:assert/strict'
import {shuffler} from '../game/shuffle.js'
let seed=7
const random=()=>(seed=(seed*16807)%2147483647)/2147483647
const size=40,order=shuffler(size,random),heard=[]
const step=()=>{const i=order.next();order.played(i);heard.push(i);return i}
for(let round=0;round<50;round++){
 const from=heard.length
 for(let n=0;n<size;n++)step()
 assert.equal(new Set(heard.slice(from)).size,size,'every song once in a round')
}
for(let i=1;i<heard.length;i++)assert.notEqual(heard[i],heard[i-1],'never the same song twice in a row')
assert.notDeepEqual(heard.slice(0,size),heard.slice(0,size).sort((a,b)=>a-b))
// A song picked by hand does not come by again in the same round.
const picked=shuffler(5,random);picked.played(3)
const rest=[];for(let n=0;n<4;n++){const i=picked.next();picked.played(i);rest.push(i)}
assert.deepEqual([...rest].sort(),[0,1,2,4])
// Back walks through what was played, and stops at the first song.
assert.equal(picked.back(),rest[2]);assert.equal(picked.back(),rest[1]);assert.equal(picked.back(),rest[0]);assert.equal(picked.back(),3);assert.equal(picked.back(),undefined)
// Going back does not use up the songs that are left.
const again=shuffler(6,random);again.played(0);const a=again.next();again.played(a);again.back();again.played(0)
assert.ok(![0,a].includes(again.next()))
const one=shuffler(1,random);one.played(0);assert.equal(one.next(),0)
console.log('Shuffle checks passed: '+heard.length+' songs')
