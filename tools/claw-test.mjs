// The claw machine's free goes, and what its prizes do for a bowler.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'',search:'',hash:''};globalThis.document={querySelector:()=>null};globalThis.ResizeObserver=class{observe(){}}
let now=Date.UTC(2030,0,5,12);Date.now=()=>now
const {clawGoes,takeGo,winPrize,record,progressOf,renameProgress,clearRecord,buy}=await import('../game/progress.js')
const {missing,starsOf,balance,unlocked,total}=await import('../game/unlocks.js')
const {modes}=await import('../game/modes.js')

assert.equal(clawGoes('Ann'),3,'three goes to start with')
for(let i=0;i<3;i++)assert.ok(takeGo('Ann'))
assert.equal(takeGo('Ann'),false,'and then none')
now+=864e5;assert.equal(clawGoes(' ann '),1,'one more the next day, by name');assert.equal(clawGoes('Ann'),1,'counted once')
now-=864e5*3;assert.equal(clawGoes('Ann'),0,'turning the clock back gives nothing')
now+=864e5*4;assert.equal(clawGoes('Ann'),2,'one for each day since')
const open=Array.from({length:10},()=>[3,4]),game=n=>record('g'+n,'Ann',open,modes[0])
game(1);game(1);assert.equal(clawGoes('Ann'),3,'one for a finished game, once')
for(let i=2;i<9;i++)game(i)
assert.equal(clawGoes('Ann'),5,'no more than five');now+=864e5*30;assert.equal(clawGoes('Ann'),5)
assert.equal(clawGoes('Bob'),3,'everyone has their own')

const id=missing(progressOf('Ann'))[0][0],before=balance(progressOf('Ann'))
winPrize('Ann',id)
assert.ok(unlocked(progressOf('Ann'))(id));assert.equal(balance(progressOf('Ann')),before,'a prize costs no stars')
assert.equal(missing(progressOf('Ann')).some(([i])=>i===id),false,'and is not in the machine again');assert.equal(buy('Ann',id),false,'or for sale')
winPrize('Ann','Stars');winPrize('Ann','Stars');assert.equal(balance(progressOf('Ann')),before+4,'two stars each time')
for(const [i] of missing(progressOf('Ann')))winPrize('Ann',i)
assert.equal(missing(progressOf('Ann')).length,0);assert.ok(total>40)
// Prizes from the first machine keep the star they were worth.
assert.equal(starsOf({stats:[],earned:[],prizes:{Bear:3,Duck:1,Stars:2}}),6)
takeGo('Ann');renameProgress('Ann','Cy');assert.equal(clawGoes('Cy'),4,'goes follow a new name')
clearRecord('Cy',1);assert.equal(clawGoes('Cy'),3,'a reset starts over');assert.equal(starsOf(progressOf('Cy')),0)
console.log('Passed the claw machine.')
