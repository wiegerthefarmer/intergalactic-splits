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
console.log('Ranked season checks passed')
