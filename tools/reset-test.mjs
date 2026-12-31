// Exercise the Worker SQL in memory with node --experimental-sqlite.
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.env=env} }'}
 return next(url,context)
}})
globalThis.WebSocketRequestResponsePair=class {}
function context(){
 const db=new DatabaseSync(':memory:')
 const sql={exec(query,...args){
   if(!args.length&&query.includes('CREATE TABLE'))return db.exec(query)
   const rows=db.prepare(query).all(...args)
   return {toArray:()=>rows,one:()=>rows[0]}
 }}
 return {storage:{sql},setWebSocketAutoResponse(){},blockConcurrencyWhile(){}}
}
const {Board}=await import('../server/board.js'),{Club}=await import('../server/club.js')
const board=new Board(context(),{}),club=new Club(context(),{BOARD:{getByName:()=>board}})
const device='a'.repeat(32),other='b'.repeat(32)
const me={id:'user',card:JSON.stringify({name:'Alice'})}
const game=(name,id,generation)=>({id,name,generation,mode:'Classic',frames:Array.from({length:10},()=>[2,4])})
board.add(device,[game('Alice','1'),game('Bob','2')],'test')
board.add(other,[game('Alice','3')],'test')
const reset={device,resetName:'Alice',clearBoard:true,part:{generation:42}}
await assert.rejects(club.part(me,reset))
club.sql.exec('INSERT INTO names VALUES(?,?,?)','alice',me.id,device)
await assert.rejects(club.part(me,{...reset,resetName:'Bob'}))
await club.part(me,{device:other,part:{days:4}})
assert.ok((await club.part(me,reset)).boardCleared)
await assert.rejects(club.part(me,reset))
await club.part(me,{device:other,part:{days:4}})
assert.equal(club.all('SELECT * FROM parts').length,1)
board.add(device,[game('Alice','4')],'test')
const rows=()=>board.sql.exec('SELECT * FROM bowlers').toArray()
assert.equal(rows().length,2)
assert.ok(rows().some(r=>r.device===other&&r.name==='Alice'))
assert.ok(rows().some(r=>r.device===device&&r.name==='Bob'))
board.add(device,[game('Alice','5',42)],'test')
assert.equal(rows().length,3)
board.join(other,device)
assert.equal(rows().length,2)
assert.equal(rows().find(r=>r.name==='Alice').games,1)
// Arcade scores: only possible ones count, the best stays, and they follow the bowler.
const {highs}=await import('../game/highs.js'),{readFileSync}=await import('node:fs')
const source=readFileSync(new URL('../game/cabinets.js',import.meta.url),'utf8')+readFileSync(new URL('../game/rides.js',import.meta.url),'utf8')
assert.deepEqual([...source.matchAll(/^export const \w+=\{name:'([^']+)'/gm)].map(m=>m[1]).sort(),highs.map(h=>h.name).sort())
// No dance can bring more than the server allows: a perfect step is worth at most 500.
const {charts}=await import('../game/steps.js')
const files=[...readFileSync(new URL('../game/songs.js',import.meta.url),'utf8').matchAll(/file:'([^']+)'/g)].map(m=>m[1])
assert.ok(Math.max(...Object.values(charts).map(c=>c.split(' ').length))*500<=highs.find(h=>h.name==='Dance!').most)
assert.deepEqual(files.sort(),Object.keys(charts).sort())
const arcade=new Board(context(),{}),score=(game,name,score,generation)=>({game,name,score,generation}),top=(key,game)=>arcade.tops(key).find(g=>g.game===game)
assert.deepEqual(arcade.play(device,[score('Ramp Roll','Alice',300),score('Stack','Alice',41),score('Ramp Roll','Alice',910),score('Ramp Roll','Alice',305),score('Pong','Alice',5),score('Stack','',9),score('Stack','Bob',-1),null],'test'),{'Ramp Roll':1,Stack:1})
assert.deepEqual(arcade.play(other,[score('Ramp Roll','Carol',400)],'test'),{'Ramp Roll':1})
assert.deepEqual(arcade.play(device,[score('Ramp Roll','ALICE',200)],'test'),{'Ramp Roll':3})
assert.deepEqual(top(device,'Ramp Roll').top.map(r=>[r.name,r.best,!!r.you]),[['Carol',400,false],['Alice',300,true]])
assert.deepEqual(top(device,'Ramp Roll').mine,{name:'Alice',best:300,place:2})
assert.equal(top(device,'Gobble').mine,null)
arcade.play(other,[score('Ramp Roll','Alice',500)],'test');arcade.join(other,device)
assert.deepEqual(top(device,'Ramp Roll').top.map(r=>[r.name,r.best]),[['Alice',500],['Carol',400]])
arcade.resetBowler(device,'Alice',7);arcade.play(device,[score('Stack','Alice',50)],'test')
assert.equal(top(device,'Stack').top.length,0)
arcade.play(device,[score('Stack','Alice',50,7)],'test');assert.equal(top(device,'Stack').top[0].best,50)
arcade.forget(device);assert.ok(arcade.tops(device).every(g=>!g.top.length))
for(let i=0;i<120;i++)arcade.play(device,[],'flood')
assert.equal(arcade.play(device,[],'flood'),false)
// A card with a new name keeps its lines on the boards, and only its own.
const {nameLimit}=await import('../game/names.js')
assert.equal(readFileSync(new URL('../game/friends.html',import.meta.url),'utf8').match(/id=signName maxlength=(\d+)/)[1],String(nameLimit))
const boards=new Board(context(),{}),cards=new Club(context(),{BOARD:{getByName:()=>boards}}),key='c'.repeat(32),long='WiegerTheFarmer'
cards.keys={open:'x'}
const enter=(name,more={})=>cards.act({do:'enter',key,device,board:device,card:{name,at:1},rename:true,...more},'test')
const lines=()=>boards.sql.exec('SELECT device,id,name,games,best FROM bowlers ORDER BY device,id').toArray().map(r=>Object.values(r).join(' '))
await enter('Aaron')
boards.add(device,[game('Aaron','1'),game('Aaron','2'),game('Bob','3')],'test');boards.add(other,[game('Aaron','4')],'test')
boards.play(device,[score('Stack','Aaron',41)],'test')
assert.equal((await enter(long)).me.name,long)
assert.deepEqual(lines(),[device+' bob Bob 1 60',device+' wiegerthefarmer '+long+' 2 60',other+' aaron Aaron 1 60'])
assert.equal(boards.tops(device).find(g=>g.game==='Stack').top[0].name,long)
// A device that is behind cannot change the name back, a new spelling shows, and two names of one card add up.
await enter('Aaron',{rename:false});assert.equal(lines()[1],device+' wiegerthefarmer '+long+' 2 60')
await enter('wiegerthefarmer');assert.equal(lines()[1],device+' wiegerthefarmer wiegerthefarmer 2 60')
await enter('Bob');assert.deepEqual(lines(),[device+' bob Bob 3 60',other+' aaron Aaron 1 60'])
// A fresh start goes along too.
boards.resetBowler(device,'Bob',9);await enter(long);boards.add(device,[game(long,'5'),game(long,'6',9)],'test')
assert.equal(lines()[0],device+' wiegerthefarmer '+long+' 1 60')
// A name that is taken changes nothing.
await cards.act({do:'enter',key:'d'.repeat(32),device:other,card:{name:'Carol',at:1}},'test')
assert.equal((await enter('carol')).error,'taken');assert.equal(lines()[0],device+' wiegerthefarmer '+long+' 1 60')
console.log('Owner, stale score, arcade score and new name checks passed')
