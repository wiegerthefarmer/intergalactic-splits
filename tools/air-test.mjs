// The live broadcast: score sheets, whom to follow, and what the server passes on.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
registerHooks({resolve(spec,context,next){
 if(spec==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject{}'}
 if(spec==='./live.js')return {shortCircuit:true,url:'data:text/javascript,export const nearby=new Map();let act;export const onNearby=f=>{act=f};export const say=(id,at,shot)=>{if(id){if(!shot){if(at)nearby.set(id,at);else nearby.delete(id)}}else nearby.clear();act(id,shot)}'}
 return next(spec,context)
}})
const air=await import('../game/air.js'),{modes,last}=await import('../game/modes.js'),{freshRack}=await import('../game/physics.js')
const {say}=await import('data:text/javascript,export const nearby=new Map();let act;export const onNearby=f=>{act=f};export const say=(id,at,shot)=>{if(id){if(!shot){if(at)nearby.set(id,at);else nearby.delete(id)}}else nearby.clear();act(id,shot)}')
const {cleanAt,cleanShot}=await import('../server/clean.js')
const pack=({name})=>({name,hand:1,skin:'x',look:{}})
const wire=v=>JSON.parse(JSON.stringify(v))
const at=(mode,players,extra)=>wire(cleanAt(wire({player:pack(players[0]),mode:mode.name,frame:1,score:0,sheet:air.sheetOf({players,played:0,theme:'Space',standing:[],...extra},pack)})))

// Bowl random games the way game.js does. A viewer who joins at any ball sees that game.
let seed=7;const rand=()=>(seed=seed*16807%2147483647)/2147483647
for(const mode of modes)for(let n=1;n<=3;n++)for(let round=0;round<(mode.single?4:60);round++){
 const players=Array.from({length:n},(_,i)=>({name:'P'+i,frames:[]}))
 for(let i=0;i<last(mode);i++)for(let p=0;p<n;p++){
   for(const o of players)while(o.frames.length<i+1)o.frames.push([])
   const f=players[p].frames[i],all=mode.pins(i+1);let pins=freshRack(all)
   while(!air.done(f,i,mode)){
     const before=wire(players),up=pins.length,hit=rand()<.45?up:Math.floor(rand()*(up+1)),down=Array.from({length:hit},(_,i)=>i)
     const thrown=air.throwOf({p,pose:{offset:.1,aim:2,spin:5,wind:0,snap:0,loft:0,whirl:0,pace:9},v:9,wobble:{aim:.1,spin:0,speed:1},pins,full:all})
     f.push(hit)
     const left=pins.slice(hit),open=!air.done(f,i,mode)&&left.length
     const sheet=at(mode,players,{standing:open?left.map(({x,z})=>[x,z]):[]})
     const shot=wire(cleanShot(wire({n:hit,down,standing:pins.map(({x,z})=>[x,z]),full:all,v:9,path:[0,0],air:thrown})))
     const game=air.gameOf(sheet,shot)
     assert(game,'the throw can be shown');assert.equal(game.current,p)
     assert.equal(air.marks(game.players),air.marks(before))
     assert.equal((game.pins??freshRack(all)).length,up)
     const now=air.gameOf(sheet),turn=air.turnOf(players,mode)
     if(turn){assert(now);assert.equal(now.current,turn.p);assert.equal((now.pins??[]).length,open&&left.length<all?left.length:0)}else assert.equal(now,null)
     pins=left.length?left:freshRack(all)
   }
 }
}
// A sheet that does not add up, or no sheet at all, is never shown.
const classic=modes[0],bad=frames=>air.gameOf(at(classic,[{name:'A',frames}]))
for(const frames of [[[7,7]],[[10,3]],[[3],[4]],[[11]],[[1,2,3]]])assert.equal(bad(frames),null,JSON.stringify(frames))
assert.equal(air.gameOf({mode:'Classic'}),null);assert.equal(air.gameOf(at(classic,[{name:'A',frames:[[3]]}])),null,'pins are missing')
assert(cleanAt({mode:'Classic',sheet:'x'}).sheet===null);assert(air.gameOf(cleanAt({mode:'Classic',sheet:{cast:[{frames:'no'},null]}})))
assert.equal(cleanAt({mode:'Classic',sheet:{cast:[{name:'shit',frames:[]}]}}).sheet.cast[0].name==='shit',false,'rude names stay hidden')

// Whom to follow.
const one=(name,pal)=>({...at(classic,[{name,frames:[]}]),pal}),shot={n:0,air:{p:0}}
air.listen(true);assert.equal(air.choose(),undefined)
say('a',one('A'));say('b',one('B',true));say('walker',{walk:{}});say('old',{mode:'Classic'})
assert.equal(air.count(),2);assert.equal(air.choose(),'b','friends first')
assert.equal(air.choose({after:'a'}),'b');assert.equal(air.choose({after:'b'}),'a')
const now=performance.now()
assert.equal(air.restless('b',now,now+30000),false,'nobody else has thrown')
say('a',one('A'));say('a',null,shot);assert.equal(air.choose(),'a','a throw to show comes first')
assert.equal(air.restless('b',now,now+10000),false);assert.equal(air.restless('b',now,now+30000),true)
say('a',null);assert.equal(air.follow('a').shots.length,1,'the last throw of a game is still shown')
assert.equal(air.count(now+100000),1);air.follow('a').shots.shift()
assert.equal(air.restless('a',now),true);assert.equal(air.choose({now:now+100000}),undefined,'whoever stopped throwing makes way for the bots')

// The server: viewers see the busiest alley, take no lane, and only they get the sheets.
const {Club}=await import('../server/club.js')
const socket=v=>({state:{v,who:v,house:0,hall:true,id:null,at:null},messages:[],serializeAttachment(m){this.state=structuredClone(m)},deserializeAttachment(){return structuredClone(this.state)},send(m){this.messages.push(JSON.parse(m))}})
const [tv,p,q,r]=['tv','p','q','r'].map(socket);let list=[tv,p,q,r]
const club=Object.assign(Object.create(Club.prototype),{ctx:{getWebSockets:()=>list},one:()=>undefined});club.pals=()=>new Set
const send=(s,m)=>{s.count=0;return club.webSocketMessage(s,JSON.stringify(m))}
const game=one('Real'),seen=()=>{const ids=new Map;for(const m of tv.messages)if(m.type==='clear')ids.clear();else if(m.type==='at')m.at?ids.set(m.id,m.at):ids.delete(m.id);return ids}
await send(tv,{type:'air',on:true});assert.equal(seen().size,0)
await send(p,{type:'at',at:game});assert.equal(seen().get('p').sheet.cast[0].name,'Real')
await send(q,{type:'at',at:game});assert.equal(p.messages.at(-1).at.sheet,undefined,'other bowlers get no sheet');assert.equal(p.messages.at(-1).at.player.name,'Real')
await send(p,{type:'shot',shot:{n:1,down:[0],standing:[],path:[0,0],v:9,air:{p:0,v:9}}})
assert(tv.messages.at(-1).shot.air);assert.equal(q.messages.at(-1).shot.air,undefined)
for(const s of [p,q])assert(!s.messages.some(m=>m.id==='tv'),'nobody sees who watches')
// Viewers take no lane.
assert.equal(club.house(r),1);for(let i=0;i<9;i++){const s=socket('x'+i);list.push(s);await send(s,{type:'at',at:game})}
await send(r,{type:'at',at:game});assert.equal(r.state.house,1)
// Reactions reach the bowler and nobody else, at a bearable rate.
const cheer=(s,to,kind=0)=>send(s,{type:'cheer',to,kind,player:{name:'Fan'}}),got=s=>s.messages.filter(m=>m.type==='cheer')
await cheer(tv,'p',1);assert.equal(got(p).length,1);assert.equal(got(p)[0].player.name,'Fan');assert.equal(got(q).length,0)
await cheer(tv,'q');assert.equal(got(q).length,0,'too soon')
await cheer(q,'p');assert.equal(got(p).length,1,'only viewers')
tv.cheered=0;p.heard=0;await cheer(tv,'p',9);await cheer(tv,'nobody');assert.equal(got(p).length,1)
await cheer(tv,'p',3);assert.equal(got(p).length,2)
// The broadcast moves on when an alley empties.
const far=socket('far');list.push(far);far.state.house=2;far.state.at=game
for(const s of list)if(s!==tv&&s!==far){club.gone(s);list=list.filter(o=>o!==s)}
assert.deepEqual([...seen().keys()],['far']);assert.equal(tv.state.house,2)
await send(tv,{type:'air',on:false});assert.equal(seen().size,0);assert.equal(tv.state.house,0)
// Your own phone shows on your own TV.
tv.state.id=far.state.id='same';await send(tv,{type:'air',on:true});assert.deepEqual([...seen().keys()],['far'])
console.log('Live broadcast checks passed')
