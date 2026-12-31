import assert from 'node:assert/strict'
globalThis.location={protocol:'file:'}
globalThis.document={createElement(){return {getContext(){return {fillRect(){}}}}},querySelector(){return this},addEventListener(){}}
const {hockey}=await import('../game/rides.js')
for(const fps of [30,60,120])for(const x of [21.5,238.5])for(const two of [false,true]){
 const points=new Map()
 if(two){points.set(1,{x,y:21});points.set(2,{x:130,y:330})}
 const table=hockey.make({io:{points,x:0,y:0},sound:{beep(){}}})
 const p=table.peek().p
 Object.assign(p,{x,y:21.5})
 let cleared=false
 for(let i=0;i<fps*4;i++){
   table.step(1/fps)
   assert.ok(p.x>=21.5&&p.x<=238.5)
   if(Math.abs(p.x-130)>=52)assert.ok(p.y>=21.5)
   if(p.y>70){cleared=true;break}
 }
 assert.ok(cleared,`corner at ${x}, ${fps} fps, two players ${two}`)
}
console.log('Air hockey corner checks passed')
