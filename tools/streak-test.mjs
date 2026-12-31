// Bowling on days in a row: what counts, what it earns, and how linked devices add up.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'',search:'',hash:''};globalThis.document={querySelector:()=>null,documentElement:{classList:{toggle(){}}}};globalThis.ResizeObserver=class{observe(){}}
let now=Date.UTC(2030,0,5,20);Date.now=()=>now
const {record,progressOf,shareOf,linkProgress,bowledToday,clearRecord,renameProgress,buy,today}=await import('../game/progress.js')
const {joined,streakOf,lengthOf}=await import('../game/streak.js')
const {starsOf,unlocked,missing,wonOnly,tag,countOpen,total}=await import('../game/unlocks.js')
const {skins,common}=await import('../game/skins.js')
const {modes}=await import('../game/modes.js')
const {welcomeBack}=await import('../game/welcome.js')
const {people}=await import('../game/looks.js')
const open=Array.from({length:10},()=>[3,4]),look=people[0].look
let n=0
const play=name=>record('g'+n++,name,open,modes[0],[],false,undefined,look),next=(days=1)=>{now+=864e5*days}
const at=name=>streakOf(progressOf(name),today())

let row=play('Ann')
assert.deepEqual(row.streak,{days:1,stars:1});assert.equal(row.stars,4,'the game, the first badge and the day')
assert.equal(play('Ann').streak,undefined,'only the first game of a day');assert.equal(at('Ann').days,1)
const earned=[1]
for(let d=2;d<=6;d++){next();assert.equal(at('Ann').today,false);assert.ok(welcomeBack(['Ann']).detail.includes('keep your '+(d-1)+'-day streak'));row=play('Ann');assert.equal(row.streak.days,d);assert.equal(row.stars,1+row.streak.stars);earned.push(row.streak.stars)}
assert.deepEqual(earned,[1,1,2,2,3,3])
next();row=play('Ann')
assert.equal(row.streak.gift,'skin:Supernova');assert.deepEqual(row.earned,['week']);assert.equal(row.stars,3)
assert.ok(unlocked(progressOf('Ann'))('skin:Supernova'));assert.equal(countOpen(progressOf('Ann')),0,'the shop still counts what it sells')
assert.ok(welcomeBack(['Ann']).detail.startsWith('7-day streak'))
// The second week ends with something from the shop, and the thirtieth day has its own ball.
for(let d=8;d<=30;d++){next();const before=progressOf('Ann');row=play('Ann');assert.equal(!!row.streak.gift,d%7===0||d===30,'day '+d);if(d===14)assert.ok(missing(before).some(([id])=>id===row.streak.gift))}
assert.equal(row.streak.gift,'skin:Black Hole');assert.equal(row.streak.stars,1,'and the stars of that day')
// A missed day starts over and takes nothing away.
const rich=starsOf(progressOf('Ann'));next(2);assert.equal(at('Ann').days,0);assert.equal(at('Ann').best,30);assert.equal(starsOf(progressOf('Ann')),rich)
assert.equal(play('Ann').streak.days,1)
for(let d=2;d<=7;d++){next();row=play('Ann')}
assert.ok(row.streak.gift&&!wonOnly(row.streak.gift),'the ball comes once');assert.deepEqual(row.earned,[],'and so does the badge')
now-=864e5*3;assert.equal(play('Ann').streak,undefined,'turning the clock back gives nothing');now+=864e5*3

// Two linked devices make one streak, and a day counts once.
const day=today(),run=(from,to)=>({from,to,best:to-from+1})
assert.equal(joined([]),undefined);assert.equal(joined([undefined,run(3,4)]).from,3)
assert.deepEqual(joined([run(5,5),run(3,4)]),{from:3,to:5,best:3});assert.deepEqual(joined([run(1,9),run(12,12)]),{from:12,to:12,best:9});assert.equal(lengthOf(joined([run(1,9),run(4,5)])),9)
play('Cy');const phone={...shareOf('Cy'),run:run(day-3,day-1),bonus:4};clearRecord('Cy',1)
linkProgress('Cy',[phone],true);assert.equal(at('Cy').days,3)
row=play('Cy');assert.equal(row.streak.days,4);assert.deepEqual(shareOf('Cy').run,{from:day-3,to:day,best:4});assert.equal(progressOf('Cy').bonus,6)
linkProgress('Cy',[{...phone,run:run(day-3,day)}],true);assert.equal(play('Cy').streak,undefined)
linkProgress('',[])
// A share from an older version has none of this.
const {run:_,bonus,...old}=phone;linkProgress('Old',[old],true);assert.equal(at('Old').days,0);assert.ok(Number.isFinite(starsOf(progressOf('Old'))));linkProgress('',[])
// The alley tour counts as bowling, once.
assert.equal(bowledToday('Dee',look).days,1);assert.equal(bowledToday('Dee',look),undefined);assert.equal(play('Dee').streak,undefined);assert.equal(progressOf('Dee').stats[0].games,1)
renameProgress('Dee','Di');assert.equal(at('Di').days,1);clearRecord('Di',2);assert.equal(at('Di').days,0,'a reset starts over')
// With the whole shop in the closet a present is five stars.
for(let d=0;d<6;d++){next();play('Eve')}
{const all=JSON.parse(kept.get('neon-lanes.progress.v1')),eve=all.profiles.find(p=>p.name==='Eve');eve.unlocked=['skin:Supernova',...missing(progressOf('Eve')).map(([id])=>id)];kept.set('neon-lanes.progress.v1',JSON.stringify(all))}
next();assert.deepEqual(play('Eve').streak,{days:7,stars:5});assert.equal(countOpen(progressOf('Eve')),total)
// Nobody else gets the balls: not for stars, not from the claw machine, and not the bots.
for(const s of skins.slice(common)){const id='skin:'+s.name;assert.ok(s.streak&&!unlocked(progressOf('New'))(id)&&!buy('Ann',id)&&!missing(progressOf('New')).some(([m])=>m===id));assert.match(tag(id),/days$/)}
assert.ok(skins.slice(0,common).every(s=>!s.streak));assert.equal(skins.length-common,2)
console.log('Passed the streak.')
