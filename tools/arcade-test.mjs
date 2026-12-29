// Gobble without a screen: the ball is there, gone for a moment when a pin catches it,
// and back on its spot for every life that is left.
import assert from 'node:assert/strict'
let drawn=[]
const brush=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='arc'?()=>drawn.push(o.fillStyle):k==='getImageData'?()=>({data:[]}):()=>({}),set:(o,k,v)=>(o[k]=v,true)})
globalThis.document={createElement:()=>({getContext:brush}),querySelector:()=>null}
const {gobble}=await import('../game/cabinets.js')
const io={x:0,y:0,down:new Set(),hit:new Set(),point:null},quiet=new Proxy({},{get:()=>()=>{}})
let ended=0
const game=gobble.make({io,sound:quiet,best:0,over(){ended++}}),c=brush()
const there=()=>{drawn=[];game.draw(c);return drawn.includes('#38e8cf')}
assert.ok(there())
const seen=[]
for(let t=0,left=3;t<300&&!ended;t+=1/60){
 game.step(1/60)
 const now=game.peek().left
 if(now<left&&!ended){left=now;seen.push(there());assert.deepEqual([game.peek().me.x,game.peek().me.y],[6,9])}
}
assert.deepEqual(seen,[true,true],'the ball is drawn again after both lost lives');assert.equal(ended,1)
console.log('Arcade checks passed')
