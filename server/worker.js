// Game rooms for playing on separate devices. Each room is one Durable Object
// that remembers who is in it and every roll, so a phone can drop out and
// return. The phones run the game; the room only checks turns and passes on
// messages.
import {DurableObject} from 'cloudflare:workers'
import {board} from './board.js'
export {Board} from './board.js'

const version=1,seats=4,day=24*60*60*1000
// Letters and digits that are hard to mix up when read aloud.
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const allowed=origin=>origin==='https://wiegerthefarmer.github.io'||origin==='null'||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin??'')
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>letters[n%letters.length]).join('')

export default {
 async fetch(request,env){
   const {pathname}=new URL(request.url),origin=request.headers.get('Origin')
   const cors={'Access-Control-Allow-Origin':allowed(origin)?origin:'https://wiegerthefarmer.github.io','Vary':'Origin'}
   if(pathname==='/')return new Response('Neon Lanes rooms',{headers:cors})
   if(!allowed(origin))return new Response('Not allowed',{status:403,headers:cors})
   if(pathname==='/rooms'&&request.method==='POST'){
     for(let i=0;i<5;i++){
       const code=makeCode()
       if(await env.ROOMS.getByName(code).create())return Response.json({code},{headers:cors})
     }
     return new Response('Try again',{status:503,headers:cors})
   }
   // Lets a phone that was closed ask whether its seat is still there.
   const asked=pathname.match(/^\/rooms\/([A-Z2-9]{5})\/peek$/)?.[1]
   if(asked&&request.method==='POST')return Response.json(await env.ROOMS.getByName(asked).peek((await request.text()).slice(0,40)),{headers:cors})
   const code=pathname.match(/^\/rooms\/([A-Z2-9]{5})$/)?.[1]
   if(code&&request.headers.get('Upgrade')==='websocket')return env.ROOMS.getByName(code).fetch(request)
   const scored=await board(request,env,pathname,cors)
   if(scored)return scored
   return new Response('Not found',{status:404,headers:cors})
 }
}

const text=(v,max)=>typeof v==='string'?v.slice(0,max):''
const number=(v,max)=>Number.isFinite(v)?Math.max(-max,Math.min(max,v)):0
function cleanPlayers(list){
 return (Array.isArray(list)?list:[]).slice(0,seats).map(p=>({
   name:text(p?.name,12)||'Player',hand:p?.hand===-1?-1:1,bumpers:p?.bumpers===true,granny:p?.granny===true,skin:text(p?.skin,20),
   look:Object.fromEntries(Object.entries(p?.look&&typeof p.look==='object'?p.look:{}).slice(0,24).map(([k,v])=>[k.slice(0,12),text(v,20)]))
 }))
}
export class Room extends DurableObject{
 constructor(ctx,env){
   super(ctx,env)
   ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
   ctx.blockConcurrencyWhile(async()=>{this.room=await ctx.storage.get('room')})
 }
 async create(){
   if(this.room)return false
   this.room={members:[],game:null,games:0}
   await this.save()
   return true
 }
 // What a member would come back to, or null if there is nothing.
 peek(key){
   const me=this.room?.members.find(m=>m.key===key)
   if(!me?.players.length)return null
   const {game}=this.room,online=this.online(),others=this.room.members.filter(m=>m!==me&&online.has(m.n)&&m.players.length)
   return {playing:!!game&&!game.over&&game.players.some(p=>p.owner===me.n&&p.quit===undefined),others:others.flatMap(m=>m.players.map(p=>p.name))}
 }
 async save(){
   await this.ctx.storage.put('room',this.room)
   await this.ctx.storage.setAlarm(Date.now()+day)
 }
 // A day after the last change the room is forgotten.
 async alarm(){
   if(this.ctx.getWebSockets().length){await this.ctx.storage.setAlarm(Date.now()+day);return}
   this.room=undefined
   await this.ctx.storage.deleteAll()
 }
 fetch(){
   const [client,socket]=Object.values(new WebSocketPair())
   this.ctx.acceptWebSocket(socket)
   if(!this.room){socket.send('{"type":"gone"}');socket.close(4004,'gone')}
   else if(this.ctx.getWebSockets().length>16){socket.send('{"type":"full"}');socket.close(4005,'full')}
   return new Response(null,{status:101,webSocket:client})
 }
 seat(ws){return ws.deserializeAttachment()?.n}
 online(except){
   return new Set(this.ctx.getWebSockets().filter(ws=>ws!==except&&ws.readyState===1).map(ws=>this.seat(ws)).filter(n=>n!==undefined))
 }
 // The first person still here who is playing runs the room.
 boss(online){
   const here=this.room.members.filter(m=>online.has(m.n))
   return (here.find(m=>m.players.length)??here[0])?.n
 }
 // A phone that went to sleep a moment ago still belongs to the group.
 near(m,online){return online.has(m.n)||m.seen>Date.now()-3*60*1000}
 driver(owner,online,boss){return this.room.game.covered.includes(owner)&&!online.has(owner)?boss:owner}
 // Everyone gets the whole state whenever someone comes, goes or starts.
 announce(except){
   const online=this.online(except),boss=this.boss(online),{members,game}=this.room
   const state={type:'room',boss,members:members.map(m=>({n:m.n,players:m.players,online:online.has(m.n),near:this.near(m,online),ready:m.ready})),
     game:game&&{id:game.id,mode:game.mode,theme:game.theme,rolls:game.rolls,players:game.players.map(p=>({...p,driver:this.driver(p.owner,online,boss)}))}}
   for(const ws of this.ctx.getWebSockets()){
     const you=this.seat(ws)
     if(ws!==except&&you!==undefined)this.post(ws,{...state,you})
   }
 }
 post(ws,message){try{ws.send(typeof message==='string'?message:JSON.stringify(message))}catch{}}
 relay(from,message){
   const raw=JSON.stringify(message)
   for(const ws of this.ctx.getWebSockets())if(ws!==from&&this.seat(ws)!==undefined)this.post(ws,raw)
 }
 async webSocketMessage(ws,raw){
   if(typeof raw!=='string'||raw.length>12000||!this.room)return
   // More than any real game sends.
   const second=Math.floor(Date.now()/1000)
   if(ws.second!==second){ws.second=second;ws.count=0}
   if(++ws.count>40)return
   let m;try{m=JSON.parse(raw)}catch{return}
   if(!m||typeof m!=='object')return
   const {room}=this
   if(m.type==='hello'){
     if(m.v!==version){this.post(ws,{type:'old'});ws.close(4006,'old');return}
     const key=text(m.key,40)
     if(key.length<16)return
     let member=room.members.find(o=>o.key===key)
     if(!member){
       if(room.members.length>=40){this.post(ws,{type:'full'});ws.close(4005,'full');return}
       member={n:room.members.length,key,players:this.fit(m.players)}
       room.members.push(member)
     }
     // A reload can arrive before the old connection has closed.
     for(const old of this.ctx.getWebSockets())if(old!==ws&&this.seat(old)===member.n){old.serializeAttachment({});old.close(4007,'moved')}
     ws.serializeAttachment({n:member.n})
     if(room.game)room.game.covered=room.game.covered.filter(n=>n!==member.n)
     await this.save();this.announce();return
   }
   const n=this.seat(ws),member=room.members[n]
   if(!member)return
   const online=this.online(),boss=this.boss(online),{game}=room
   if(m.type==='lineup'){
     const players=this.fit(m.players,n)
     if(players.length<(m.players?.length??0))this.post(ws,{type:'crowded',seats:players.length})
     member.players=players
     await this.save();this.announce()
   }else if(m.type==='start'&&n===boss){
     // Two phones can press Start at once. Only the first counts.
     if(room.game&&m.after!==undefined&&m.after!==room.game.id)return
     // Whoever is here comes first, then phones that are asleep, up to four.
     const here=room.members.filter(o=>this.near(o,online)).sort((a,b)=>online.has(b.n)-online.has(a.n)||a.n-b.n)
     const players=here.flatMap(o=>o.players.map(p=>({...p,owner:o.n}))).slice(0,seats).sort((a,b)=>a.owner-b.owner)
     if(!players.length)return
     room.game={id:++room.games,mode:text(m.mode,20),theme:text(m.theme,20),players,rolls:[],covered:[]}
     await this.save();this.announce()
   }else if(m.type==='cover'&&n===boss&&game){
     // Someone dropped out, so the person running the room bowls for them.
     if(online.has(m.owner)||game.covered.includes(m.owner))return
     game.covered.push(m.owner)
     await this.save();this.announce()
   }else if(m.type==='ready'&&game&&m.game===game.id){
     // Done with the final scores.
     member.ready=game.id;game.over=true
     await this.save();this.announce()
   }else if(m.type==='quit'&&game&&m.game===game.id&&game.players[m.p]){
     // One player gives up. The others skip them from this roll on.
     const {owner,quit}=game.players[m.p]
     if(quit!==undefined||owner!==n&&(n!==boss||online.has(owner)))return
     game.players[m.p].quit=game.rolls.length
     await this.save();this.announce()
   }else if(m.type==='leave'){
     member.players=[]
     if(game)for(const p of game.players)if(p.owner===n)p.quit??=game.rolls.length
     await this.save();ws.serializeAttachment({});ws.close(1000,'left');this.announce(ws)
   }else if(game&&m.game===game.id&&m.seq===game.rolls.length&&game.players[m.p]&&game.players[m.p].quit===undefined&&this.driver(game.players[m.p].owner,online,boss)===n){
     const {type,seq,p}=m
     if(type==='aim'||type==='throw'){
       const shot=type==='throw'?{v:number(m.v,30),wobble:{aim:number(m.wobble?.aim,10),spin:number(m.wobble?.spin,20),speed:number(m.wobble?.speed,2)}}:{}
       this.relay(ws,{type,game:game.id,seq,p,offset:number(m.offset,9),aim:number(m.aim,100),spin:number(m.spin,100),wind:number(m.wind,2),granny:m.granny===true,bumpers:m.bumpers===true,
         snap:number(m.snap,1),loft:Math.max(0,number(m.loft,1)),whirl:number(m.whirl,1),...m.pace===undefined?{}:{pace:number(m.pace,30)},...shot})
       if(type==='throw')Object.assign(game.players[p],{bumpers:m.bumpers===true,granny:m.granny===true})
     }else if(type==='result'){
       const list=v=>Array.isArray(v)?v.slice(0,105):[]
       const roll={p,n:Math.max(0,Math.min(105,Math.round(number(m.n,105)))),down:list(m.down).map(i=>number(i,105)),standing:list(m.standing).map(q=>[number(q?.[0],20),number(q?.[1],30)])}
       // Only the latest roll needs its pins. Older ones count for the score.
       const last=game.rolls.at(-1)
       if(last){delete last.down;delete last.standing}
       game.rolls.push(roll)
       await this.save();this.relay(null,{type,game:game.id,seq,roll})
     }
   }
 }
 // As many of these players as there is still room for.
 fit(players,n){
   const online=this.online(),taken=this.room.members.filter(o=>o.n!==n&&online.has(o.n)).reduce((s,o)=>s+o.players.length,0)
   return cleanPlayers(players).slice(0,Math.max(0,seats-taken))
 }
 webSocketClose(ws){this.gone(ws)}
 webSocketError(ws){this.gone(ws)}
 async gone(ws){
   const member=this.room?.members[this.seat(ws)]
   if(!member)return
   member.seen=Date.now()
   await this.save();this.announce(ws)
 }
}
