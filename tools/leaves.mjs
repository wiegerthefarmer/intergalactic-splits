// Finds the best straight ball for the pins that a first ball usually leaves, and writes
// them to game/leaves.js. It takes a few minutes, and is only needed again when the pin
// physics change:  node tools/leaves.mjs
import {writeFileSync} from 'node:fs'
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads'
import {setPins} from '../game/training.js'
import {bowlQuietly} from '../game/unseen.js'

// From the most common to the rarest, about 19 in 20 of all second balls together with
// their mirror images.
const leaves='10 2-4 4 8 4-7 5 5-10 2-4-7 1-2-4 5-8 4-10 4-5-7-8 2-4-7-10 5-7-8 4-7-10 2-4-10 1-2 2-10 4-5-7-8-10 1-2-7-9 2 5-7-10 4-6-10 4-7-8 1-2-4-7 2-4-5 2-4-5-8 2-4-5-7-8 1-2-4-5 1-2-4-5-7-8 1-2-4-5-8 1-2-4-7-10 1-2-10 1-2-4-10 2-7 2-8 2-4-8 2-4-7-8 2-5 2-5-8 1-2-5 1-2-7 1-2-8 1-2-5-8 1-2-4-7-8 1-2-4-8 1-2-3 1-2-3-4 1-2-3-5 1-2-3-4-7 1-2-3-4-5 1-2-3-4-5-7-8 1-2-3-4-5-7-8-9 1-2-3-4-5-6 1 1-5 4-5 4-5-7 4-5-8 7-8 7-10 7-8-10 7-9 4-9 4-6-7-10 4-6-7-8-10 4-6-7-9-10 4-8 4-7-9 5-9 8-10 4-5-10 2-7-10 2-5-7 2-7-8 2-5-10 1-2-4-6-7-10'.split(' ')
const bell=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.73
// How many pins a line takes on average, thrown the way people throw: not all as hard,
// a little off the line, and with the stray that every throw in the game has.
function worth(pins,[offset,aim],times){
 let sum=0,all=0
 for(let i=0;i<times;i++){
   const ball=bowlQuietly(pins.map(({x,z})=>({x,z})),{offset:offset+bell()*.015,aim:aim+bell()*2,spin:0,pace:Math.max(8,Math.min(14,11+bell()*1.3))})
   let r;while(!(r=ball.next()).done);sum+=r.value.n;if(r.value.n===pins.length)all++
 }
 // Every pin counts, and a spare is worth more than the pins in it. Of two lines that do
 // as well, the one that is easier to set up wins.
 return {n:sum/times,all:all/times,score:sum/times+all/times*4-Math.abs(aim)*.004-Math.abs(offset)*.2}
}
function best(leaf){
 const pins=setPins({pins:leaf.split('-').map(Number)}),lines=new Map(),front=Math.min(...pins.map(p=>p.z))
 for(const p of pins.filter(p=>p.z<front+1.1))for(const d of [0,-.08,.08,-.15,.15,-.21,.21,-.26,.26])for(const from of [-.6,-.3,0,.3,.6]){
   const x=p.x+d,aim=Math.round((x-from)/(.011*p.z/14))
   // The ball has to stay off the edge until it is past the pins.
   if(Math.abs(aim)>100||Math.abs(x)>.88)continue
   lines.set(from+','+aim,[from,aim])
 }
 let list=[...lines.values()].map(line=>({line,score:worth(pins,line,2).score}))
 for(const [keep,times] of [[14,6],[5,16],[2,30]])list=list.sort((a,b)=>b.score-a.score).slice(0,keep).map(({line})=>({line,...worth(pins,line,times)}))
 return list.sort((a,b)=>b.score-a.score)[0]
}
if(isMainThread){
 const queue=[...leaves],found={}
 await Promise.all(Array.from({length:Math.max(1,availableParallelism()-1)},()=>new Promise((done,fail)=>{
   const w=new Worker(new URL(import.meta.url),{workerData:true}),next=()=>queue.length?w.postMessage(queue.shift()):w.terminate().then(done)
   w.on('error',fail);w.on('message',({leaf,line,n,all})=>{found[leaf]=line;console.log(leaf.padEnd(18),line.join(', ').padEnd(10),'takes',n.toFixed(1),'of',leaf.split('-').length+', all of them',Math.round(all*100)+'%');next()});next()
 })))
 writeFileSync(new URL('../game/leaves.js',import.meta.url),`// Where to stand and the angle, for a straight ball at the pins that a first ball usually
// leaves. Their mirror images are not listed. Made by tools/leaves.mjs.
export const lines={
${leaves.map(l=>` '${l}':[${found[l].map(n=>String(n).replace('0.','.')).join(',')}]`).join(',\n')}
}
`)
}else if(workerData)parentPort.on('message',leaf=>parentPort.postMessage({leaf,...best(leaf)}))
