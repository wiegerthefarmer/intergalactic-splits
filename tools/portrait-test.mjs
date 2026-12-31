// Weekly winners wear their own clothes. Monthly prize photos use the prize move.
import assert from 'node:assert/strict'
import {photographer,photo} from '../game/fame.js'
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
console.log('Weekly and monthly portrait poses passed')
