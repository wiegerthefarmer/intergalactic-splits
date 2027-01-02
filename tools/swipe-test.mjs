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
// A finger speeds up and slows down. Only how fast it goes counts, not how far, and resting
// before or after makes no difference.
const ease=u=>u*u*u*(10-15*u+6*u*u),finger=(tall,time)=>Array.from({length:Math.round(time/8)+1},(_,i,a)=>{const u=Math.min(1,i*8/time);return {x:0,y:tall*ease(u),t:i*8}})
const power=(tall,time)=>swipePower(finger(tall,time),time,true)
assert.equal(power(600,500),1,'the fastest swipe over the whole screen is full power')
assert(Math.abs(power(600,1200)-power(300,600))<.03,'the same speed is the same power at any length')
for(const [tall,time,low,high] of [[600,1000,.55,.7],[600,2000,.25,.35],[280,500,.5,.65],[280,1000,.25,.35]]){const n=power(tall,time);assert(n>low&&n<high,tall+' in '+time+': '+n)}
const even=Array.from({length:51},(_,i)=>({x:0,y:i*10,t:i*10})),flick=[...Array.from({length:41},(_,i)=>({x:0,y:i*10,t:i*20})),{x:0,y:500,t:816}]
assert(Math.abs(swipePower(even,500,true)-1/1.7)<.01);assert(swipePower(flick,816,true)<.5,'a flick at the end is not the speed of the swipe')
assert.equal(swipePower([{x:0,y:0,t:0},{x:0,y:300,t:1000}],1000,false),300/1150)
console.log('Swipe checks passed')
