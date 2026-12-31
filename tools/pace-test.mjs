// Checks that a slow device gets a lighter picture, whenever it becomes slow.
// Run with: node tools/pace-test.mjs
import assert from 'node:assert/strict'
import {governor} from '../game/pace.js'
// Draws pictures that take `cost(tier,beams)` ms for a number of seconds.
function device(black=false){
 let now=0;const log=[],g=governor({last:3,black:()=>black,apply:(tier,beams)=>{log.push({at:now,tier,beams});state={tier,beams}}})
 let state={tier:0,beams:true}
 return {log,g,get state(){return state},run(seconds,cost,full=true){for(const end=now+seconds*1000;now<end;){now+=cost(state.tier,state.beams);g.frame(now,full)}}}
}
const fast=()=>16.7,heavy=ms=>tier=>Math.max(16.7,ms*[1,.6,.4,.25][tier]),stuck=ms=>()=>ms

let d=device();d.run(600,fast);assert.equal(d.log.length,0,'a fast device keeps its picture')
d.run(15,heavy(45));assert.ok(d.state.tier>0,'late slowness is answered')
d=device();d.run(20,fast);d.run(15,heavy(200));assert.ok(d.state.tier>0,'the worst stutter counts too')
// A hiccup that has nothing to do with the picture does not switch this off.
d=device();d.run(10,fast);d.run(7,stuck(40));assert.equal(d.state.tier,0,'what does not help is undone')
d.run(60,fast);d.run(15,heavy(45));assert.ok(d.state.tier>0,'and it still helps later')
// A step that helped long ago is not blamed for something new.
d=device();d.run(10,fast);d.run(15,heavy(40));const was=d.state.tier;d.run(60,fast);d.run(8,heavy(90));assert.ok(d.state.tier>was,'a second slowdown goes further')
// Black light loses its beams before anything else, and other alleys have none.
d=device(true);d.run(10,fast);d.run(20,(tier,beams)=>beams?27:20);assert.deepEqual(d.state,{tier:0,beams:false})
d=device(true);d.run(10,fast);d.run(20,heavy(60));assert.equal(d.log[0].tier,0);assert.ok(!d.state.beams&&d.state.tier>0)
d=device();d.run(20,heavy(60));assert.ok(d.log.every(l=>l.beams))
// A phone that saves power draws 30 pictures a second whatever it is given.
d=device(true);d.run(1800,stuck(33.3));assert.ok(d.log.length<=21,'it does not keep trying: '+d.log.length)
// A hidden page and one long hitch are not slowness.
d=device();d.run(10,fast);d.run(20,stuck(5000));d.run(5,fast);d.run(.9,stuck(900));d.run(20,fast);assert.equal(d.log.length,0)
// Lining up runs at half the rate on purpose.
d=device(true);for(let i=0;i<20;i++){d.run(15,stuck(33.4),false);d.run(8,fast)}assert.equal(d.log.length,0,'lining up is not slowness')
d.run(20,heavy(45));assert.ok(d.state.tier>0)
// A chosen quality stays.
d=device();d.g.set(2);d.run(30,stuck(60));assert.equal(d.state.tier,2)
console.log('Pace: ok')
