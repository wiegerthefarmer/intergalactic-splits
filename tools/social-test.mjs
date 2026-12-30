import assert from 'node:assert/strict'
import {cleanWalk} from '../server/clean.js'
for(const x of [Infinity,NaN,'0',null])assert.equal(cleanWalk({x,z:1,yaw:0}),null)
assert.deepEqual(cleanWalk({x:99,z:-9,yaw:8,action:'chat',key:'secret'}),{x:25.35,z:-6,yaw:Math.PI,action:''})
assert.equal(cleanWalk({x:1,z:2,yaw:0,action:'Wave'}).action,'Wave')

// Exercise the actual Worker message handler with in-memory socket attachments.
import {registerHooks} from 'node:module'
registerHooks({resolve(spec,context,next){
 if(spec==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject{}'}
 return next(spec,context)
}})
const {Club}=await import('../server/club.js')
const socket=(v,house)=>({
 state:{v,house,hall:true,id:null,at:{player:{}}},messages:[],
 serializeAttachment(m){this.state=structuredClone(m)},
 deserializeAttachment(){return structuredClone(this.state)},
 send(msg){this.messages.push(JSON.parse(msg))}
})
const a=socket('a',1),b=socket('b',1),c=socket('c',2)
const club=Object.assign(Object.create(Club.prototype),{ctx:{getWebSockets:()=>[a,b,c]}})
const send=m=>club.webSocketMessage(a,JSON.stringify(m))
const walk={x:1,z:3,yaw:0,action:'Clap'}
await send({type:'at',at:{player:{name:'Test'},walk}})
await send({type:'walk',walk:{...walk,x:3}})
assert.equal(b.messages.at(-1).walk.x,3)
assert.equal(c.messages.length,0)
assert.equal(a.messages.length,0)
club.gone(a)
assert.equal(b.messages.at(-1).at,null)
const {replayThrow}=await import('../game/live-shot.js')
const played=[]
replayThrow({throwFor:(id,shot)=>played.push([id,shot])},'visitor',{standing:[[0,14],[1,15]],path:[0,0],down:[0],full:10})
assert.equal(played[0][0],'visitor')
assert.equal(played[0][1].left.length,1)
assert.equal(played[0][1].pins[0].falls,true)

const {cleanAt}=await import('../server/clean.js')
assert.equal(cleanAt({offer:'12345<script>'}).offer,undefined)
assert.equal(cleanAt({offer:'AB2CD'}).offer,'AB2CD')
assert.equal(cleanAt({}).offer,undefined)
const play={...walk,action:'Arcade',machine:4,score:37}
assert.deepEqual(cleanWalk(play),play)
assert.equal(cleanWalk({...play,machine:88}).machine,undefined)
assert.equal(cleanWalk({...walk,action:'Snack',food:2}).food,2)
assert.equal(cleanWalk({...walk,action:'Snack',food:-1}).food,undefined)

// A thirteenth connection gets another house. Reuse movement recipients
// until someone leaves, and never route steps to an old client.
const crowd=Array.from({length:13},(_,i)=>socket('player'+i,0))
for(const s of crowd)s.state.at=null
crowd[1].state.hall=false
club.ctx.getWebSockets=()=>crowd
const arrive=s=>club.webSocketMessage(s,JSON.stringify({type:'at',at:{player:{name:'Test'},walk}}))
for(const s of crowd)await arrive(s)
assert.equal(crowd[11].state.house,1)
assert.equal(crowd[12].state.house,2)
assert.equal(club.audience(crowd[0],crowd[0].state).length,10)
club.gone(crowd[2])
assert.equal(club.audience(crowd[0],crowd[0].state).length,9)
await arrive(crowd[2])
assert.equal(club.audience(crowd[0],crowd[0].state).length,10)

// A TV has no bowler. It sees the alley of a phone in its room, takes no lane
// and nobody sees it.
{
 const [phone,second,stranger,far,tv]=['phone','second','stranger','far','tv'].map(v=>{const s=socket(v,0);s.state.at=null;return s})
 let here=[phone,second,stranger,far,tv]
 const club=Object.assign(Object.create(Club.prototype),{ctx:{getWebSockets:()=>here}})
 club.pals=id=>new Set(id==='P'?['F']:id==='F'?['P']:[])
 phone.state.id='P';far.state.id='F'
 const say=(s,m)=>{s.count=0;return club.webSocketMessage(s,JSON.stringify(m))}
 const at=name=>({player:{name},mode:'Classic',frame:1,score:0}),seen=()=>{
   const ids=new Map()
   for(const m of tv.messages)if(m.type==='clear')ids.clear();else if(m.type==='at')m.at?ids.set(m.id,m):ids.delete(m.id)
   return ids
 }
 await say(stranger,{type:'at',at:at('Stranger')})
 await say(tv,{type:'watch',room:'AB2CD'})
 assert.deepEqual([...seen().keys()],[])
 await say(phone,{type:'at',at:at('Phone'),room:'AB2CD'})
 assert.deepEqual([...seen().keys()],['stranger'])
 // A friend in another alley shows on the TV too, without their card.
 far.state.house=2
 await say(far,{type:'at',at:at('Friend')})
 assert.deepEqual([...seen().keys()],['stranger','far'])
 assert.equal(seen().get('far').pal,true)
 assert.equal(phone.messages.at(-1).pal,'F')
 await say(stranger,{type:'shot',shot:{n:3}})
 assert.equal(tv.messages.at(-1).type,'shot')
 // The TV gets a throw once, with two phones in the room.
 await say(second,{type:'at',at:at('Second'),room:'AB2CD'})
 const before=tv.messages.length
 await say(stranger,{type:'shot',shot:{n:4}})
 assert.equal(tv.messages.length,before+1)
 // Nobody hears of the TV, and the room code goes to nobody.
 for(const s of here)assert(!s.messages.some(m=>m.id==='tv'||JSON.stringify(m).includes('AB2CD')))
 assert.equal(tv.state.house,0)
 // When the first phone leaves, the TV goes on with the second.
 club.gone(phone);here=here.filter(s=>s!==phone)
 assert.deepEqual([...seen().keys()],['stranger'])
 await say(stranger,{type:'at',at:null})
 assert.deepEqual([...seen().keys()],[])
 await say(stranger,{type:'at',at:at('Stranger')})
 club.gone(second)
 assert.deepEqual([...seen().keys()],[])
 // Another room's TV sees nothing.
 await say(tv,{type:'watch',room:'ZZZZZ'})
 await say(second,{type:'at',at:at('Second'),room:'AB2CD'})
 assert.deepEqual([...seen().keys()],[])
}
console.log('Live alley checks passed')
