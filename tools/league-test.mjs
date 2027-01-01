// Exercise the rooms in memory with node: a plain game, then a league night.
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.ctx=ctx;this.env=env} }'}
 return next(url,context)
}})
globalThis.WebSocketRequestResponsePair=class {}
const {Room}=await import('../server/worker.js')
async function makeRoom(stored){
 const sockets=[],kept=new Map(stored?[['room',stored]]:[])
 let ready
 const ctx={storage:{get:async k=>kept.get(k),put:async(k,v)=>{kept.set(k,structuredClone(v))},setAlarm(){},deleteAll(){}},setWebSocketAutoResponse(){},blockConcurrencyWhile(f){ready=f()},getWebSockets:()=>sockets}
 const room=new Room(ctx,{});await ready
 if(!stored)await room.create()
 let keys=0
 // A phone, with what it last heard.
 async function phone(names,key=String(++keys).padStart(20,'k')){
   let seat
   const ws={readyState:1,got:[],serializeAttachment(v){seat=v},deserializeAttachment:()=>seat,send(t){const m=JSON.parse(t);ws.got.push(m);if(m.type==='room')ws.state=m},close(){ws.readyState=3;sockets.splice(sockets.indexOf(ws),1)}}
   sockets.push(ws)
   ws.key=key
   ws.say=m=>{ws.count=0;return room.webSocketMessage(ws,JSON.stringify(m))}
   ws.drop=async()=>{ws.close();await room.webSocketClose(ws)}
   ws.last=type=>ws.got.filter(m=>m.type===type).at(-1)
   await ws.say({type:'hello',v:1,key,players:names.map(name=>({name}))})
   return ws
 }
 return {room,phone,sockets}
}
const lineup=ws=>ws.state.game.players.map(p=>p.name).join()
// Everyone on a lane bowls ten frames of two throws, n pins each time.
async function whole(phones,each){
 const id=phones[0].state.game.id,count=phones[0].state.game.players.length
 for(let frame=0,seq=0;frame<10;frame++)for(let p=0;p<count;p++)for(let i=0;i<2;i++,seq++){
   const {driver}=phones[0].state.game.players[p],who=phones.find(ws=>ws.state.you===driver)
   await who.say({type:'result',game:id,seq,p,n:each[p],down:[],standing:[]})
 }
}

// Strangers meet in rooms too. A rude name reaches only the phone it was typed on.
{
 const {room,phone}=await makeRoom(),a=await phone(['Shit','Abe']),b=await phone(['Bo'])
 const said=ws=>JSON.stringify(ws.got).includes('Shit')
 await a.say({type:'start',mode:'Classic',theme:'Neon'})
 assert.equal(lineup(a),'Shit,Abe,Bo');assert.equal(a.state.members[0].players[0].name,'Shit');assert(!said(b))
 assert.match(lineup(b),/^[A-Z][a-z]+,Abe,Bo$/);assert.equal(JSON.stringify(room.peek(b.key)).includes('Shit'),false)
 const league=await makeRoom(),c=await league.phone(['Shit']),d=await league.phone(['Di'])
 await c.say({type:'league',teams:2});await c.say({type:'start',mode:'Classic',theme:'Neon'})
 await c.say({type:'result',game:1,seq:0,p:0,n:3});assert(d.last('lane'));assert(!said(d))
}
// A plain room still takes four, and only the first host starts it.
{
 const {phone}=await makeRoom(),a=await phone(['Ann','Abe']),b=await phone(['Bo']),c=await phone(['Cy','Cat']),d=await phone(['Di'])
 assert.equal(d.state.members.flatMap(m=>m.players).length,4)
 await a.say({type:'start',mode:'Classic',theme:'Neon'})
 assert.equal(lineup(d),'Ann,Abe,Bo,Cy')
 assert.equal(d.state.game.league,undefined);assert.equal(d.state.lanes,undefined)
 await b.say({type:'result',game:1,seq:0,p:0,n:3});assert.equal(a.last('result'),undefined)
 await a.say({type:'throw',game:1,seq:0,p:0,v:8});assert.equal(d.last('throw').v,8)
 await a.say({type:'result',game:1,seq:0,p:0,n:3,down:[1]});assert.equal(d.last('result').roll.n,3)
 // Friends who wait cheer for whoever is up, each as their own puppet and not all the time.
 await d.say({type:'react',game:1,p:0,kind:0});await b.say({type:'react',game:1,p:0,kind:0});await b.say({type:'react',game:1,p:2,kind:9});await b.say({type:'react',game:0,p:2,kind:1})
 assert.equal(a.last('react'),undefined)
 await b.say({type:'react',game:1,p:2,kind:3});await b.say({type:'react',game:1,p:2,kind:1})
 assert.deepEqual(a.got.filter(m=>m.type==='react'),[{type:'react',game:1,p:2,kind:3}]);assert.equal(d.last('react').kind,3);assert.equal(b.last('react'),undefined)
 await b.drop();await a.say({type:'cover',owner:1})
 assert.equal(a.state.game.players[2].driver,0)
 await a.say({type:'league',teams:2});assert.equal(a.state.teams,0,'no league in the middle of a game')
 await c.say({type:'leave'})
}
// A room stored before leagues picks up where it was.
{
 const {phone}=await makeRoom({members:[{n:0,key:'k'.repeat(20),players:[{name:'Ann'}]}],games:3,game:{id:3,mode:'Classic',theme:'Neon',players:[{name:'Ann',owner:0}],rolls:[{p:0,n:4}],covered:[]}})
 const a=await phone([],'k'.repeat(20))
 assert.equal(a.state.game.rolls[0].n,4);assert.equal(a.state.game.players[0].driver,0)
}
// A league night: 4, 2 and 1 bowlers on three teams.
{
 const {phone,sockets}=await makeRoom(),a=await phone(['Ann','Abe']),b=await phone(['Bo'])
 assert.equal(a.state.leagues,4)
 await b.say({type:'league',teams:3});assert.equal(b.state.teams,0,'only the host')
 await a.say({type:'league',teams:3})
 assert.deepEqual(a.state.members.map(m=>m.team),[0,1])
 const c=await phone(['Cy']),d=await phone(['Di','Dot']),e=await phone(['Ed'])
 assert.deepEqual(a.state.members.map(m=>m.team),[0,1,2,1,2])
 // Teams stop at four, and people can swap.
 await d.say({type:'team',team:0});assert.equal(d.state.members[3].team,0)
 await e.say({type:'team',team:0});assert.equal(e.last('crowded').seats,0);assert.equal(e.state.members[4].team,2)
 await e.say({type:'team',team:1})
 await e.say({type:'team',team:7});assert.equal(e.state.members[4].team,1)
 await a.say({type:'league',teams:0});assert.equal(a.state.teams,3,'seven people do not fit without teams')
 await a.say({type:'start',mode:'Classic',theme:'Neon'})
 assert.equal(lineup(a),'Ann,Abe,Di,Dot');assert.equal(lineup(b),'Bo,Ed');assert.equal(lineup(c),'Cy')
 assert.deepEqual(a.state.lanes.map(l=>l.players.length),[4,2,1])
 // Lanes bowl at once and only hear their own throws.
 await a.say({type:'aim',game:1,seq:0,p:0,offset:.3});assert.ok(d.last('aim'));assert.ok(!b.last('aim'))
 await b.say({type:'throw',game:1,seq:0,p:0,v:9});assert.ok(e.last('throw'));assert.ok(!a.last('throw'))
 await b.say({type:'result',game:1,seq:0,p:0,n:9,down:[1],standing:[[0,1]]})
 assert.ok(e.last('result'));assert.ok(!a.last('result'))
 const seen=a.last('lane').lane;assert.equal(seen.team,1);assert.equal(seen.players[0].score,0)
 await e.say({type:'shot',game:1,seq:0,p:0,shot:{n:9}});assert.ok(!a.last('shot'),'only the bowler describes the throw')
 await b.say({type:'shot',game:1,seq:0,p:0,shot:{n:9,path:[0,0]}});assert.equal(a.last('shot').team,1);assert.ok(!e.last('shot'))
 // A teammate stands in, never the host from another lane.
 await b.drop();await a.say({type:'cover',owner:1});assert.equal(e.state.game.players[0].driver,1)
 await e.say({type:'cover',owner:1});assert.equal(e.state.game.players[0].driver,4)
 const back=await phone([],b.key);assert.equal(back.state.game.players[0].driver,1);assert.equal(lineup(back),'Bo,Ed')
 // Someone late joins a team and watches its lane.
 const f=await phone(['Flo']);assert.equal(f.state.members[5].team,2);assert.equal(lineup(f),'Cy')
 await back.say({type:'result',game:1,seq:1,p:0,n:0})
 // Bo bowls 9 and 0, then 4s. Ed bowls 3s.
 {let seq=2;for(let frame=0;frame<10;frame++)for(const [ws,p,n] of [[back,0,4],[e,1,3]]){if(!frame&&!p)continue;for(let i=0;i<2;i++)await ws.say({type:'result',game:1,seq:seq++,p,n})}}
 assert.equal(a.state.game.results,undefined)
 await a.say({type:'start',mode:'Classic',theme:'Neon',after:1});assert.equal(a.state.game.id,1,'other lanes are still bowling')
 await whole([a,d],[1,2,3,4])
 assert.equal(a.state.game.results,undefined)
 // The last team walks out, and the host carries on without it.
 await a.say({type:'forfeit',team:2});assert.equal(a.state.game.results,undefined,'they are still here')
 await c.drop();await a.say({type:'forfeit',team:2})
 assert.deepEqual(a.state.game.results,[{team:0,average:50,points:2},{team:1,average:(81+60)/2,points:4},{team:2,average:null,points:0}])
 assert.deepEqual(f.state.table.teams.slice(0,3).map(t=>t.points),[2,4,0])
 // The next game keeps the table, and the newcomer bowls.
 await a.say({type:'start',mode:'Mega Rack',theme:'Neon',after:1})
 assert.equal(a.state.game.id,2);assert.ok(lineup(f).includes('Flo'));assert.equal(a.state.game.results,undefined)
 assert.equal(a.state.table.games,1)
 // Quitting ends a lane, and leaving ends the night for that phone.
 for(const p of [0,1])await a.say({type:'quit',game:2,p})
 await d.say({type:'leave'});await e.say({type:'leave'});await back.say({type:'leave'})
 assert.equal(a.state.lanes[0].over,true);assert.equal(a.state.game.results,undefined)
 // Cy only just dropped out, so still has a place. Flo bowls for both.
 assert.equal(lineup(f),'Cy,Flo');await f.say({type:'cover',owner:2})
 for(let seq=0;seq<20;seq++)await f.say({type:'result',game:2,seq,p:seq%2,n:50})
 assert.equal(a.state.game.results.find(r=>r.team===2).points,4)
 assert.equal(a.state.table.games,2)
 assert.equal(sockets.length,2)
 // With few enough people left, the league can end, which clears the table.
 await a.say({type:'league',teams:0});assert.equal(a.state.teams,0);assert.equal(a.state.table,null)
}
console.log('Room and league checks passed')
