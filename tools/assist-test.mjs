// The Assist switch: a throw for every rack and leave, in the bowler's own style, and the
// * that a best score gets when it was made with it, here and on the server.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {DatabaseSync} from 'node:sqlite'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.env=env} }'}
 return next(url,context)
}})
const kept=new Map(),sent=[]
let old=true
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'https://wiegerthefarmer.github.io',search:'',hash:''};globalThis.document={querySelector:()=>null};globalThis.ResizeObserver=class{observe(){}}
globalThis.fetch=async(url,{body})=>{
 const {pathname}=new URL(url),known=!old||pathname!=='/scores/assisted'
 if(known)sent.push([pathname,...JSON.parse(body).games??[]])
 return new Response(known?'true':'Not found',{status:known?200:404})
}
const {strikeBall,spareBall,pickLine,knownLine,numbered}=await import('../game/assist.js')
const {lines}=await import('../game/leaves.js')
const {proShot,setPins,steps,stands,points,settled}=await import('../game/training.js')
const {mirrorPin}=await import('../game/lessons.js')
const {bowlQuietly}=await import('../game/unseen.js')
const {freshRack}=await import('../game/physics.js')
const {curve}=await import('../game/shots.js')
const {modes}=await import('../game/modes.js')
const steady={aim:0,spin:0,speed:1},run=g=>{let r;while(!(r=g.next()).done);return r.value}
const bowl=(pins,s,full=10)=>run(bowlQuietly(pins.map(p=>({...p})),s,{full,granny:s.granny,two:s.two,wobble:steady})).n
const styles=[{},{two:true},{granny:true}],up=l=>l.split('-').map(Number),mirrored=l=>up(l).map(n=>mirrorPin[n-1]).sort((a,b)=>a-b)

// A full rack: her strike ball in the bowler's own style, for either hand, never a new style.
for(const hand of [1,-1])for(const style of styles){
 const pins=freshRack(),drill=strikeBall({hand,...style},pins),want=proShot(drill,hand),now={offset:0,aim:0,spin:0,snap:0,loft:0,whirl:0,...style}
 assert.equal(!!want.two,!!style.two);assert.equal(!!want.granny,!!style.granny)
 assert.ok(bowl(pins,want)>=8,'most of the rack goes down')
 for(const way of ['touch','mouse','keys','pad'])assert.ok(!steps(drill,way,now,hand).some(s=>s.id==='style'),'no other style')
 assert.equal(steps(drill,'touch',now,hand)[0].id,'place');assert.ok(!steps(drill,'touch',now,hand)[0].done)
 // Once they are close it snaps into place, and only the throw is left.
 const there={...now,...settled({offset:want.offset-.05,aim:want.aim+3},want)}
 assert.ok(stands(there,want)&&points(there,want))
 assert.equal(steps(drill,'touch',there,hand).find(s=>!s.done).id,'throw')
 // Whoever turns the lane away is told to turn it back.
 assert.equal(steps(drill,'touch',{...there,aim:want.aim+30},hand).find(s=>!s.done).id,'angle')
}
// A big rack, where the ball comes in at the front pin and stays on the lane.
for(const full of [15,28,55,91,105])for(const hand of [1,-1]){
 const pins=freshRack(full),want=proShot(strikeBall({hand},pins),hand),front=Math.min(...pins.map(p=>p.z))-.3
 assert.ok(Math.abs(want.aim)<=100);assert.ok(Math.abs(curve(front,want)-.14*hand)<.02)
 if(hand>0&&full<=55)assert.ok(bowl(pins,want,full)>=full*.8,full+' pins')
}
// Every leave on the list, and its mirror image, thrown exactly on the line.
let taken=0,all=0
for(const leaf of Object.keys(lines))for(const pins of [up(leaf),mirrored(leaf)]){
 const line=knownLine(pins);assert.ok(line&&Math.abs(line[0])<.79&&Math.abs(line[1])<=100,leaf)
 const drill=spareBall({two:pins.length%2},setPins({pins}),line),n=bowl(setPins({pins}),proShot(drill))
 assert.ok(n>=1,pins.join('-'));taken+=n;all+=pins.length
}
assert.ok(taken/all>.85,'most pins go: '+taken+' of '+all)
// Pins that were pushed off their spots still have their numbers, and get a line that works.
const pushed=setPins({pins:[2,4]}).map(p=>({x:p.x+.12,z:p.z+.05}))
assert.deepEqual(numbered(pushed).up,[2,4])
const {line}=run(pickLine(pushed));assert.equal(bowl(pushed,proShot(spareBall({},pushed,line))),2)
assert.equal(pickLine(setPins({pins:[10]})).next().done,true,'a known leave takes no time')
// A leave that is not on the list, and a pro who runs out of time.
const odd=setPins({pins:[3,4,9]});assert.equal(knownLine([3,4,9]),undefined)
assert.ok(bowl(odd,proShot(spareBall({},odd,run(pickLine(odd)).line)))>=1)
const rushed=pickLine(odd);rushed.next();const {value,done}=rushed.next(true);assert.ok(done&&value.line.every(Number.isFinite))

// Best scores. Only one that was made with Assist, and that beats all the others, gets a *.
const {record,progressOf,highOf,linkProgress,shareOf,career}=await import('../game/progress.js')
const card=n=>Array.from({length:10},()=>[n,0]),play=(id,n,assisted)=>record(id,'Ann',card(n),modes[0],[],false,1,undefined,undefined,assisted),high=()=>highOf(progressOf('Ann').stats[0])
play('a',5);assert.equal(high(),'50')
assert.equal(shareOf('Ann').stats[0].clean,undefined,'nothing new is kept without Assist')
assert.ok(play('b',7,true).assisted);assert.equal(high(),'70*');assert.equal(career('Ann')[2][1],'70*')
play('c',6);assert.equal(high(),'70*');play('d',7);assert.equal(high(),'70','the same score without help')
play('e',8,true);assert.equal(high(),'80*')
assert.equal(progressOf('Ann').stats[0].games,5);assert.equal(progressOf('Ann').stats[0].sum,330)
// A linked device, also one that has never heard of Assist.
linkProgress('Ann',[{stats:[{games:1,sum:80,best:80}]}]);assert.equal(high(),'80');assert.equal(progressOf('Ann').stats[0].games,6)
linkProgress('Ann',[{stats:[{games:2,sum:90,best:90,clean:30}]}]);assert.equal(high(),'90*');linkProgress('',[])

// The server hears about these games on a path of their own, and an old one gets them later.
const settle=()=>new Promise(r=>setTimeout(r,30)),{standings}=await import('../game/leaderboard.js')
await settle();assert.deepEqual(sent.filter(([p])=>p==='/scores').flatMap(([,...g])=>g).map(g=>g.id),['a','c','d'])
assert.deepEqual(JSON.parse(kept.get('neon-lanes.online.v1')).waiting.map(g=>g.id),['b','e'],'they wait')
old=false;await standings().catch(()=>{});await settle()
assert.deepEqual(sent.filter(([p])=>p==='/scores/assisted').flatMap(([,...g])=>g).map(g=>g.id),['b','e'])
assert.equal(JSON.parse(kept.get('neon-lanes.online.v1')).waiting.length,0)

// The world board, on a table from before Assist.
const db=new DatabaseSync(':memory:'),sql={exec(query,...args){
 if(!args.length&&query.includes('CREATE TABLE'))return db.exec(query)
 const rows=db.prepare(query).all(...args);return {toArray:()=>rows,one:()=>rows[0]}
}}
db.exec("CREATE TABLE bowlers(device TEXT,id TEXT,mode INTEGER,name TEXT,games INTEGER,sum INTEGER,best INTEGER,PRIMARY KEY(device,id,mode)) WITHOUT ROWID;INSERT INTO bowlers VALUES('x','old',0,'Old',1,60,60)")
const {Board,board:answer}=await import('../server/board.js'),make=()=>new Board({storage:{sql}},{}),world=make();make()
const add=(device,name,id,n,assisted)=>world.add(device,[{id,name,mode:'Classic',frames:card(n)}],'test',assisted),shown=name=>highOf(world.list('x')[0].top.find(r=>r.name===name))
assert.equal(shown('Old'),'60');add('x','Old','1',7,true);assert.equal(shown('Old'),'70*');add('x','Old','2',6);assert.equal(shown('Old'),'70*');add('x','Old','3',7);assert.equal(shown('Old'),'70')
add('y','Old','4',9,true);add('y','New','5',4,true);assert.equal(shown('New'),'40*')
world.join('y','x');assert.equal(shown('Old'),'90*');assert.equal(shown('New'),'40*');assert.equal(world.list('x')[0].top.find(r=>r.name==='Old').clean,70)
// Through the door that the game knocks on.
const ask=(path,body,origin='https://wiegerthefarmer.github.io')=>answer(new Request('https://x'+path,{method:'POST',headers:{Origin:origin},body:JSON.stringify({key:'c'.repeat(32),...body})}),{BOARD:{getByName:()=>world},CLUB:{getByName:()=>({owners:async list=>list.map(()=>null)})}},path,{})
assert.equal((await ask('/scores/assisted',{games:[{id:'9',name:'Door',mode:'Classic',frames:card(3)}]})).status,200);assert.equal(shown('Door'),'30*')
assert.equal((await ask('/scores/assisted',{games:[]},'http://localhost:1')).status,403,'not from a test copy')
assert.equal(highOf((await (await ask('/leaderboard',{})).json())[0].top.find(r=>r.name==='Door')),'30*')
console.log('Assist: '+taken+' of '+all+' pins on '+Object.keys(lines).length+' leaves and their mirrors, and the * holds everywhere')
