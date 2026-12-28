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
console.log('Owner and stale score checks passed')
