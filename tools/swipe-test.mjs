// Checks what a swipe on a touch screen turns into. Run with: node tools/swipe-test.mjs
import assert from 'node:assert/strict'
import {readSwipe,shotName,swipePower} from '../game/shots.js'
import {lessons,swipePoints} from '../game/lessons.js'
const named=(points,hand,thumb)=>shotName({loft:0,...readSwipe(points,thumb)},hand)
// Up along a circle: the thumb turns around its base in the corner of the phone.
const swing=(long,tall,hand)=>Array.from({length:27},(_,i)=>{const y=tall*i/26;return {x:Math.round(hand*(long-Math.sqrt(long*long-y*y))),y:Math.round(y)}})
for(const hand of [1,-1]){
 for(const long of [340,380,420,460])for(const tall of [120,170,220,260]){
   assert.equal(named(swing(long,tall,hand),hand,hand),'Straight ball','a thumb of '+long+' over '+tall)
 }
 assert.equal(named(swing(380,260,hand),hand,0),'Backup ball','a mouse still bends as it is drawn')
 // Every throw on the How to play page works the same with a finger as with a mouse.
 for(const l of lessons)if(l.swipe){
   const points=swipePoints(l,hand),mouse=named(points,hand,0)
   assert.equal(named(points,hand,hand),mouse,l.name)
   if(['Straight ball','Hook','Late hook','Curve','Backup ball','Spinner'].includes(l.name))assert.equal(mouse,l.name)
 }
}
// A bend toward the other hand is a hook of the same size as before.
for(const c of [-20,-60,-120,-200]){const p=Array.from({length:27},(_,i)=>({x:c*(i/26)**2,y:10*i}));assert.deepEqual(readSwipe(p,1),readSwipe(p))}
// Further out a backup ball grows steadily to a full one, without a jump.
let before=0
for(let c=0;c<=300;c+=5){const {spin}=readSwipe(Array.from({length:27},(_,i)=>({x:c*(i/26)**2,y:10*i})),1);assert(spin>=before&&spin-before<8,c+': '+before+' to '+spin);before=spin}
assert.equal(before,100)
// A swipe over the whole screen has room between gentle and full, and a short one can still be hard.
const near=(tall,time,want)=>assert(Math.abs(swipePower(tall,time,true)-want)<.03,tall+' in '+time+': '+swipePower(tall,time,true))
near(600,1000,.33);near(600,500,.57);near(600,250,1);near(280,500,.31);near(280,250,.54);near(280,150,.82)
assert.equal(swipePower(300,1000,false),300/1150)
console.log('Swipe checks passed')
