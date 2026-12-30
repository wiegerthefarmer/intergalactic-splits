// Checks the alley tour: its stops, its rules on the lane, how the goals are counted,
// and that nothing of it reaches the records. Run with: node tools/tour-test.mjs
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'',search:'',hash:''};globalThis.document={querySelector:()=>null};globalThis.ResizeObserver=class{observe(){}}
const {stops,summary,reached,isOpen,goalsMet,codeOf,modeNamed}=await import('../game/tour.js')
const {modes,scores,perfect,last}=await import('../game/modes.js')
const {themes}=await import('../game/themes.js')
const {cast}=await import('../game/looks.js')
const {levelOf,seatChampion,plan}=await import('../game/bots.js')
const {curve,plain}=await import('../game/shots.js')
const {bowlQuietly}=await import('../game/unseen.js')
const {freshRack}=await import('../game/physics.js')
const {earn,progressOf}=await import('../game/progress.js')
const {balance}=await import('../game/unlocks.js')
const run=s=>{for(;;){const r=s.next();if(r.done)return r.value}}

// Every alley of the game is on the tour once, and so is each rule and champion.
assert.deepEqual(stops.map(s=>s.alley).sort(),themes.map(t=>t.name).sort())
for(const key of ['champion','rule'])assert.equal(new Set(stops.map(s=>s[key])).size,stops.length)
// Every stop has an alley, a champion and goals of its own.
for(const s of stops){
 assert(themes.some(t=>t.name===s.alley),s.alley);assert(cast.some(c=>c.name===s.champion),s.champion);assert(levelOf(s.level))
 assert.equal(s.goals.length,3);assert.equal(modeNamed(s.mode.name),s.mode);assert(!modes.includes(s.mode))
 const c=seatChampion(s.champion,s.level,{skin:0},40);assert.equal(c.bot,s.level);assert.notEqual(c.skin,0)
}
// Five frames, with the bonus balls in the last one. The usual games keep their ten.
const mode=stops[0].mode,X=[10]
assert.equal(last(mode),5);assert.equal(perfect(mode),150);assert.equal(last(modes[0]),10);assert.equal(perfect(modes[0]),300)
assert.deepEqual(scores([X,[7,3],[4,4],[0,0],[9,1,5]],mode),[20,34,42,42,57])
assert.equal(scores([X,[7,3],[4,4],[0,0],[9,1]],mode)[4],'')
// The goals look at the person's own throws.
const me={frames:[X,[7,3],[4,4],[0,10],[10,9,1]]},foe={frames:[[1,1],[1,1],[1,1],[1,1],[1,1]]}
const r=summary(me,foe,mode,[-40,0,0,0,0,0,0,5,0,0])
assert.deepEqual(r,{score:82,theirs:10,won:true,strikes:2,spares:3,filled:4,hooked:1,straight:1,misses:1,run:1})
assert.equal(summary(foe,foe,mode).won,false,'a tie does not beat the champion')
assert.deepEqual(goalsMet(stops[0],r),[true,true,true])
// One goal opens the next alley, and no goal counts twice.
assert(isOpen([],0));assert(!isOpen([],1));assert(isOpen([codeOf(stops[0],2)],1));assert(!isOpen([codeOf(stops[0],2)],2))
const codes=[codeOf(stops[0],0),codeOf(stops[0],1)]
assert.deepEqual(earn('Ann',codes),codes);assert.equal(balance(progressOf('Ann')),4);assert.deepEqual(earn('ann',codes),[]);assert.equal(balance(progressOf('Ann')),4)
assert.deepEqual(reached(progressOf('Ann').earned,stops[0]),[true,true,false]);assert.equal(progressOf('Ann').stats[0].games,0)
// On ice a hook does nothing at first and more in the end. A straight ball never notices.
const hook={...plain,offset:.3,aim:0,spin:-40}
assert.equal(curve(6,{...hook,ice:true}),.3);assert(curve(6,hook)<.3);assert(curve(14,{...hook,ice:true})<curve(14,hook))
assert.equal(curve(9,{...hook,spin:0,ice:true}),curve(9,{...hook,spin:0}))
// The rules change what the same ball does, and the champions still know their way.
const still={aim:0,spin:0,speed:1},ball={offset:.42,aim:0,spin:0},leave=lane=>JSON.stringify(run(bowlQuietly(freshRack(),ball,{wobble:still,lane})))
assert.equal(leave({}),leave());assert.notEqual(leave(stops[0].lane),leave());assert.notEqual(leave(stops[2].lane),leave())
for(const s of stops){
 let n=0;for(let i=0;i<8;i++)n+=run(bowlQuietly(freshRack(),plan(freshRack(),{name:s.champion,hand:1,granny:false,bot:'Hard'},10,Math.random,s.lane),{wobble:still,lane:s.lane})).n
 assert(n/8>7,s.champion+' knocks down '+n/8)
}
console.log('Alley tour checks passed')
