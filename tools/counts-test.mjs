// The anonymous counts: which step a game has reached, and the server's own SQL.
// Run with: node --experimental-sqlite tools/counts-test.mjs
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.ctx=ctx;this.env=env} }'}
 return next(url,context)
}})
const {stepOf,kindOf}=await import('../game/counts.js'),{Board,board:handle}=await import('../server/board.js')
const me=(frames,more)=>({frames,...more}),bot={bot:'Easy',frames:[[]]},open=n=>Array.from({length:n},()=>[4,0])
assert.equal(stepOf({players:[me([[]])]}),0)
assert.equal(stepOf({players:[me([[4]])]}),1)
assert.equal(stepOf({players:[me(open(3))]}),1,'the third frame is still up')
assert.equal(stepOf({players:[me(open(3))],over:true}),2)
assert.equal(stepOf({players:[bot,me([...open(6),[]])]}),3,'goes by the person')
assert.equal(stepOf({players:[me(open(10))],over:true,ended:true}),4)
assert.equal(stepOf({players:[me([[4]],{quit:1})],ended:true}),1,'giving up is not finishing')
assert.deepEqual([{players:[me()]},{players:[me(),bot]},{players:[me(),me()]},{players:[me()],room:true},{players:[me(),bot],tour:true}].map(kindOf),['solo','bots','shared','room','tour'])

const db=new DatabaseSync(':memory:')
const world=new Board({storage:{setAlarm(){},sql:{exec(query,...args){
 if(!args.length&&query.includes('CREATE TABLE'))return db.exec(query)
 const rows=db.prepare(query).all(...args);return {toArray:()=>rows,one:()=>rows[0]}
}}}},{})
const ask=(path,body,origin='https://wiegerthefarmer.github.io')=>handle(new Request('https://x'+path,{method:'POST',headers:{Origin:origin},body:JSON.stringify(body)}),{BOARD:{getByName:()=>world}},path,{})
const send=(body,origin)=>ask('/counts',{mode:'Classic',kind:'solo',steps:['start'],...body},origin).then(r=>r.status)
assert.equal(await send({}),200);assert.equal(await send({steps:['start','ball','ball']}),200);assert.equal(await send({mode:'Tour',kind:'tour'}),200)
for(const bad of [{mode:'Nope'},{kind:'nope'},{kind:'tour'},{mode:'Tour'},{steps:[]},{steps:['nope']},{steps:'start'}])assert.equal(await send(bad),400)
assert.equal(await send({},'http://localhost:1'),403,'not from a test copy')
const rows=await (await ask('/counts/read',{},'http://localhost:1')).json(),day=new Date().toISOString().slice(0,10)
assert.deepEqual(rows.map(r=>[r.day,r.mode,r.kind,r.step,r.n]),[[day,'Classic','solo','ball',1],[day,'Classic','solo','start',2],[day,'Tour','tour','start',1]])
assert.deepEqual(Object.keys(rows[0]),['day','mode','kind','step','n'],'nothing about who played')
for(let i=0;i<130;i++)await send({})
assert.equal(await send({}),429);assert.equal(world.allow(''),true,'counts leave room for scores')
console.log('Counts: steps, ways of playing and the server agree')
