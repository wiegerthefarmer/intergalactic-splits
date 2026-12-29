// Ranked seasons, against the Worker's own SQL. Run with node --experimental-sqlite.
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.env=env} }'}
 return next(url,context)
}})
const {Board,board:handle}=await import('../server/board.js'),{seasonAt,startOf,endOf,tierOf}=await import('../game/season.js')
function fresh(){
 const db=new DatabaseSync(':memory:')
 return new Board({storage:{sql:{exec(query,...args){
   if(!args.length&&query.includes('CREATE TABLE'))return db.exec(query)
   const rows=db.prepare(query).all(...args)
   return {toArray:()=>rows,one:()=>rows[0]}
 }}}},{})
}
const hour=3600000,day=24*hour,a='a'.repeat(32),b='b'.repeat(32)
let now=Date.UTC(2026,11,31,23,59);Date.now=()=>now
let n=0
// Ten open frames of the same pins: 10 to 90 points in steps of ten.
const game=(name,score,more={})=>({id:'g'+n++,name,mode:'Classic',frames:Array.from({length:10},()=>[score/10,0]),age:0,...more})

// Months in UTC, across the end of a year.
assert.deepEqual([Date.UTC(2026,11,31,23,59,59),Date.UTC(2027,0,1),Date.UTC(2027,1,1)-1,Date.UTC(2027,1,1),Date.UTC(2028,0,1)].map(seasonAt),[0,1,1,2,13])
assert.equal(endOf(12),startOf(13));assert.equal(endOf(1),Date.UTC(2027,1,1))
assert.deepEqual([0,119,120,149,150,180,210,239,240,300].map(r=>tierOf(r).name),['Bronze','Bronze','Silver','Silver','Gold','Platinum','Diamond','Diamond','Legend','Legend'])

// Nothing counts before the first season, also when it arrives after the start.
let t=fresh()
t.add(a,[game('Ann',50)],'x');assert.equal(t.season(a).season,0);assert.equal(t.season(a).games,0)
now=Date.UTC(2027,0,1,0,5);t.add(a,[game('Ann',50,{age:hour})],'x');assert.equal(t.season(a).games,0)
// Four games give no place, the fifth does. Only the best five count, and only Classic.
t.add(a,[60,50,40,30].map(s=>game('Ann',s)),'x')
assert.deepEqual({...t.season(a).mine[0]},{name:'Ann',games:4,rating:null,place:null});assert.equal(t.season(a).top.length,0)
t.add(a,[{...game('Ann',50),mode:'Mega Rack',frames:Array.from({length:10},()=>[5])}],'x');assert.equal(t.season(a).games,4)
t.add(a,[game('Ann',20)],'x');assert.deepEqual({...t.season(a).mine[0]},{name:'Ann',games:5,rating:40,place:1})
t.add(a,[game('Ann',10)],'x');assert.equal(t.season(a).mine[0].rating,40)
t.add(a,[game('ann',70)],'x');assert.deepEqual({...t.season(a).mine[0]},{name:'ann',games:7,rating:50,place:1})
// A game sent twice, or from a page that is still the old version.
const twice=game('Ann',90);t.add(a,[twice],'x');t.add(a,[twice],'x');assert.equal(t.season(a).games,8)
const old=game('Ann',10);delete old.age;t.add(a,[old],'x');assert.equal(t.season(a).games,9)
// Another device's bowler with the same name is somebody else.
now+=hour;t.add(b,[80,80,80,80,80].map(s=>game('Ann',s)),'x')
assert.deepEqual(t.season(a).top.map(r=>[r.rating,r.place,!!r.you]),[[80,1,false],[62,2,true]])
// Linking devices keeps the best five of both.
t.join(a,b);assert.deepEqual(t.season(b).top.map(r=>[r.games,r.rating]),[[14,82]]);assert.equal(t.season(a).mine.length,0)

// A new month starts empty. Late games count for the old one for two days.
now=Date.UTC(2027,1,1,1);assert.deepEqual([t.season(b).season,t.season(b).games],[2,0])
t.add(b,[game('Ann',90,{age:2*hour})],'x');assert.equal(t.season(b,1).games,15);assert.equal(t.season(b).games,0)
now=Date.UTC(2027,1,3);t.add(b,[game('Ann',90,{age:3*day})],'x');assert.equal(t.season(b,1).games,15)
assert.equal(t.season(b,99).season,2);assert.equal(t.season(b,-1).season,2);assert.equal(t.season(b,'1').season,2)
// Starting over and taking scores down clear the seasons too.
t.add(b,[game('Bob',50)],'x');t.resetBowler(b,'Ann',7);assert.equal(t.season(b,1).games,0);assert.equal(t.season(b).games,1)
t.add(b,[game('Ann',50)],'x');assert.equal(t.season(b).games,1)
t.forget(b);assert.equal(t.season(b).games,0)

// The request hides device keys and rude names, and marks who owns a name.
t.add(b,Array.from({length:5},()=>game('Ann',50)).map(g=>({...g,generation:7})),'x');t.add(a,Array.from({length:5},()=>game('Shit',40)),'x')
const env={BOARD:{getByName:()=>t},CLUB:{getByName:()=>({owners:async names=>names.map((_,i)=>i?null:b)})}}
const ask=body=>handle(new Request('https://x/season',{method:'POST',body:JSON.stringify(body)}),env,'/season',{})
const seen=await(await ask({key:a})).json()
assert.deepEqual(seen.top.map(r=>[r.name,r.guest,r.device]),[['Ann',false,undefined],['Bowler',true,undefined]])
assert.equal((await ask({key:'nope'})).status,400)
assert.equal(JSON.stringify(seen).includes(a),false);assert.equal(JSON.stringify(seen).includes(b),false)

// Prizes: the first three places, also when they are shared, once late games are in.
const five=(name,score,look)=>Array.from({length:5},()=>game(name,score,{look})),keys=[...'0123456'].map(c=>c.repeat(32)),look={kind:'Man',costume:'None',junk:'x'.repeat(99)}
t=fresh();now=Date.UTC(2027,0,20)
for(const [i,score] of [90,80,70,70,60,50].entries())t.add(keys[i],five('P'+i,score,{...look,hat:'Hat'+i}),'x')
assert.deepEqual(t.season(a).champions,[]);assert.equal(t.season(keys[0]).won.length,0)
now=Date.UTC(2027,1,1,1);let s=t.season(keys[1])
assert.deepEqual([s.closed,s.won.length,s.champions[0].final,s.champions[0].season],[0,0,false,1],'nothing is final while late games can come')
assert.deepEqual(s.champions[0].top.map(r=>[r.name,r.place,r.rating,r.you]),[['P0',1,90,0],['P1',2,80,1],['P2',3,70,0]])
assert.equal(s.champions[0].top[0].look.hat,'Hat0');assert.equal(s.champions[0].top[0].look.junk.length,20)
now=Date.UTC(2027,1,3);const wins=keys.map(k=>t.season(k).won.map(w=>({...w})))
assert.deepEqual(wins.map(w=>w[0]?.place),[1,2,3,3,undefined,undefined,undefined]);assert.deepEqual(wins[0],[{season:1,name:'P0',place:1}])
assert.equal(t.season(a).champions[0].final,true);assert.equal(t.season(a).closed,1)
// Somebody who leaves takes their photo down, and nobody wins a prize for that.
t.forget(keys[0]);assert.deepEqual(t.season(a).champions[0].top.map(r=>[r.name,r.place]),[['P1',2],['P2',3],['P3',3]]);assert.equal(t.season(keys[4]).won.length,0)
t.resetBowler(keys[1],'P1',5);assert.equal(t.season(keys[1]).won.length,0)
// Linked devices share a prize. The better place stays.
t.join(keys[2],keys[6]);assert.deepEqual(t.season(keys[6]).won.map(w=>w.place),[3]);assert.equal(t.season(keys[2]).won.length,0)
// A season that ends with nobody asking is still settled before anyone leaves. A wall holds a year.
t=fresh()
for(let m=0;m<14;m++){now=Date.UTC(2027,m,10);t.add(keys[m%2],five('W'+m%2,80,look),'m'+m);t.add(keys[3],five('Low',50,look),'l'+m)}
now=Date.UTC(2028,2,10);t.forget(keys[1])
s=t.season(keys[0]);assert.deepEqual(s.champions.map(c=>c.season),[14,13,12,11,10,9,8,7,6,5,4,3]);assert.equal(s.won.length,7)
assert.equal(s.champions[0].top[0].name,'Low');assert.equal(s.champions[0].top[0].place,2);assert.equal(s.champions[1].top[0].name,'W0')
console.log('Ranked season checks passed')
