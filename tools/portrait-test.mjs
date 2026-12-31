// Weekly winners wear their own clothes. Monthly prize photos use the prize move.
import assert from 'node:assert/strict'
import {photographer,photo,headshot,portraitScale} from '../game/fame.js'
import {cast} from '../game/looks.js'
import {prizeOf} from '../game/costumes.js'
photographer((look,options)=>options.move)
for(const {look} of cast){
 assert.equal(photo(look,132,190),look.move)
 for(let n=1;n<=12;n++){
   const prize=prizeOf(n)
   assert.equal(photo({...look,costume:prize.name},350,400),prize.move)
 }
}
photographer((look,options)=>({look,options}))
for(const {look} of cast){
 const shot=headshot(look)
 assert.equal(shot.look.kind,look.kind)
 assert.equal(shot.options.width,shot.options.height)
 assert.equal(shot.options.move,undefined)
 assert.equal(portraitScale(look)>1,['Dinosaur','Fishbowl'].includes(look.kind))
}
photographer(()=>{throw new Error('WebGL unavailable')})
assert.equal(headshot(cast[0].look),null)
console.log('Weekly headshots and monthly portrait poses passed')
