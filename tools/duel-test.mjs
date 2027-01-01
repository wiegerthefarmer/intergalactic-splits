// Open challenges, against the real club with a database in memory.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import {DatabaseSync} from 'node:sqlite'
registerHooks({resolve(spec,context,next){
 if(spec==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject{constructor(ctx,env){this.ctx=ctx;this.env=env}}'}
 return next(spec,context)
}})
globalThis.WebSocketRequestResponsePair=class{}
const {Club}=await import('../server/club.js')
const db=new DatabaseSync(':memory:'),kept=new Map();let sockets=[],rooms=0,slow=null,ready
const sql={exec(query,...values){
 if(!values.length&&query.includes('CREATE')){db.exec(query);return {toArray:()=>[]}}
 const rows=db.prepare(query).all(...values);return {toArray:()=>rows}
}}
const club=new Club({storage:{sql,get:async k=>kept.get(k),put:async(k,v)=>{kept.set(k,v)}},setWebSocketAutoResponse(){},blockConcurrencyWhile(f){ready=f()},getWebSockets:()=>sockets,waitUntil(){}},
 {ROOMS:{getByName:()=>({create:async()=>{await slow;rooms++;return true}})}})
await ready
const pushed=[];club.tell=(ids,m)=>pushed.push([ids,m])
const key=n=>String(n).repeat(32)
async function phone(n){
 const s={readyState:1,state:null,messages:[],serializeAttachment(v){this.state=structuredClone(v)},deserializeAttachment(){return structuredClone(this.state)},send(m){this.messages.push(JSON.parse(m))},
   say(m){s.count=0;return club.webSocketMessage(s,JSON.stringify({type:'duel',...m}))},get now(){return s.messages.findLast(m=>m.type==='duels')},get last(){return s.messages.findLast(m=>m.type==='duel')},
   leave(){club.webSocketClose(s);sockets=sockets.filter(o=>o!==s)}}
 sockets.push(s);await club.webSocketMessage(s,JSON.stringify({type:'hello',key:key(n),hall:true}));return s
}
const player=name=>({name,hand:1,look:{kind:'x'}})
const [a,b,c]=[await phone(1),await phone(2),await phone(3)]
assert.deepEqual([a.now.list,a.now.mine,a.now.taken],[[],null,null])

// Everyone else sees it, and only what they may see.
await a.say({do:'post',mode:'Mega Rack',player:player('Ann')})
assert.equal(a.now.mine.mode,'Mega Rack');assert.equal(a.now.list.length,0)
const {id}=b.now.list[0]
assert.deepEqual(Object.keys(b.now.list[0]).sort(),['id','left','look','mode','name','pal'])
assert.equal(c.now.list[0].name,'Ann')
await a.say({do:'accept',id,player:player('Ann')});assert.equal(a.last.error,'gone','nobody takes their own')

// Two people at the same moment: one gets it. Their own challenge comes down.
await c.say({do:'post',mode:'x',player:player('Cat')});assert.equal(c.now.mine.mode,'Classic')
let open;slow=new Promise(r=>open=r)
const first=c.say({do:'accept',id,player:player('Cat')}),second=b.say({do:'accept',id,player:player('Bo')})
await new Promise(r=>setTimeout(r,5));open();await Promise.all([first,second])
assert.equal(rooms,1);assert.equal(b.last.error,'gone')
const {room}=c.last.accepted
assert.deepEqual([c.last.accepted.name,c.last.accepted.mode],['Ann','Mega Rack'])
assert.deepEqual([a.now.mine.room,a.now.mine.guest.name,c.now.taken.room],[room,'Cat',room])
assert.deepEqual(b.now.list,[]);assert.equal(c.now.mine,null)
assert(!b.messages.some(m=>JSON.stringify(m).includes(room)),'the room code goes to the two of them only')
assert.equal(pushed.length,0,'the game is open, so no notification')

// The other one changes their mind, and the challenge is up again.
await c.say({do:'leave',id});assert.equal(a.now.mine.room,undefined);assert.equal(b.now.list[0].id,id)
// Strangers cannot take it down.
await c.say({do:'leave',id});assert.equal(b.now.list.length,1)

// Not now.
await b.say({do:'accept',id,player:player('Bo')});await a.say({do:'leave',id})
assert.deepEqual([a.now.mine,b.now.taken,c.now.list],[null,null,[]])

// Taken down while the room was being made.
await a.say({do:'post',mode:'Classic',player:player('Ann')});slow=new Promise(r=>open=r)
const late=b.say({do:'accept',id:b.now.list[0].id,player:player('Bo')})
await new Promise(r=>setTimeout(r,5));await a.say({do:'leave',id:a.now.mine.id});open();await late
assert.equal(b.last.error,'gone')

// On the way: both know the room, and who leaves it ends it for the other.
await a.say({do:'post',mode:'Classic',player:player('Ann')});const next=a.now.mine.id
await b.say({do:'accept',id:next,player:player('Bo')});await a.say({do:'go',id:next})
assert.equal(a.now.mine,null);assert.deepEqual([a.now.taken.name,b.now.taken.name],['Bo','Ann'])
await b.say({do:'leave',id:next});assert.equal(a.now.taken,null)

// Without notifications a challenge hides while its owner is away.
await a.say({do:'post',mode:'Classic',player:player('Ann')});a.leave();assert.equal(b.now.list.length,0)
const back=await phone(1);assert.equal(b.now.list.length,1);assert(back.now.mine)
// With them it stays, and accepting it sends one.
await back.say({do:'leave',id:back.now.mine.id})
db.prepare("INSERT INTO members VALUES('ANN',?,'CODE','{}',0)").run(back.state.who);db.prepare("INSERT INTO buzzers VALUES('e','ANN','d','{}')").run()
await back.say({do:'post',mode:'Classic',player:player('Ann')});back.leave();assert.equal(b.now.list.length,1)
await b.say({do:'accept',id:b.now.list[0].id,player:player('Bo')})
assert.deepEqual([pushed.length,pushed[0][0],pushed[0][1].duel,pushed[0][1].title],[1,['ANN'],b.last.accepted.room,'Bo accepted your challenge'])
const again=await phone(1);assert.equal(again.now.mine.room,b.last.accepted.room)

// Everything ends.
db.exec('UPDATE duels SET until=1');const d=await phone(4);assert.equal(d.now.list.length,0);assert.equal(db.prepare('SELECT COUNT(*) n FROM duels').get().n,0)
// A card from before its name was on the list shows its friends a nickname.
{
 const look={kind:'x'},row=(id,k,name)=>db.prepare('INSERT INTO members VALUES(?,?,?,?,?)').run(id,k,'CODE'+id,JSON.stringify({name,look}),1)
 row('old','t1','Shit');row('pal','t2','Pal')
 for(const [x,y] of [['old','pal'],['pal','old']])db.prepare('INSERT INTO friends(a,b) VALUES(?,?)').run(x,y)
 assert.equal(club.state('old').me.name,'Shit');assert.notEqual(club.state('pal').friends[0].name,'Shit')
 assert.notEqual(club.peek({code:'CODEold'}).name,'Shit')
}
console.log('Challenge checks passed')
