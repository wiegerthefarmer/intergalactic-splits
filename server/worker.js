// Game rooms for playing on separate devices. Each room is one Durable Object
// that remembers who is in it and every roll, so a phone can drop out and
// return. The phones run the game; the room only checks turns and passes on
// messages. In a league each team has its own lane, and the lanes bowl at once.
import {DurableObject} from 'cloudflare:workers'
import {board} from './board.js'
import {club} from './club.js'
import {text,cleanPlayer,cleanAim,cleanThrow,cleanRoll,cleanShot,polite} from './clean.js'
import {most,standing,award,tally} from './league.js'
export {Board} from './board.js'
export {Club} from './club.js'

const version=1,seats=4,reactions=4,devices=40,day=24*60*60*1000
// Letters and digits that are hard to mix up when read aloud.
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const allowed=origin=>origin==='https://wiegerthefarmer.github.io'||origin==='null'||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin??'')
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>letters[n%letters.length]).join('')

export default {
 async fetch(request,env){
   const {pathname}=new URL(request.url),origin=request.headers.get('Origin')
   const cors={'Access-Control-Allow-Origin':allowed(origin)?origin:'https://wiegerthefarmer.github.io','Vary':'Origin'}
   if(pathname==='/')return new Response('Intergalactic Splits rooms',{headers:cors})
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
   if(pathname==='/club/live'&&request.headers.get('Upgrade')==='websocket')return env.CLUB.getByName('everyone').fetch(request)
   const scored=await board(request,env,pathname,cors)??await club(request,env,pathname,cors)
   if(scored)return scored
   return new Response('Not found',{status:404,headers:cors})
 }
}

const cleanPlayers=list=>(Array.isArray(list)?list:[]).slice(0,seats).map(cleanPlayer)
export class Room extends DurableObject{
 constructor(ctx,env){
   super(ctx,env)
   ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
   ctx.blockConcurrencyWhile(async()=>{
     this.room=await ctx.storage.get('room')
     // Rooms from before there were leagues had one lane and no list of them.
     if(this.room?.game&&!this.room.game.lanes){
       const {players,rolls,covered,...game}=this.room.game
       this.room.game={...game,lanes:[{team:0,players,rolls,covered}]}
     }
   })
 }
 async create(){
   if(this.room)return false
   this.room={members:[],game:null,games:0,teams:0,table:null}
   await this.save()
   return true
 }
 // What a member would come back to, or null if there is nothing.
 peek(key){
   const me=this.room?.members.find(m=>m.key===key)
   if(!me?.players.length)return null
   const {game}=this.room,online=this.online(),others=this.room.members.filter(m=>m!==me&&online.has(m.n)&&m.players.length)
   return {playing:!!game&&!game.over&&game.lanes.some(l=>l.players.some(p=>p.owner===me.n&&p.quit===undefined)),others:others.flatMap(m=>m.players.map(p=>polite(p).name))}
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
   else if(this.ctx.getWebSockets().length>devices){socket.send('{"type":"full"}');socket.close(4005,'full')}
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
 // The lane this member bowls on or watches. Only a league has more than one.
 lane(n){
   const {game,members}=this.room
   return game?.lanes.find(l=>l.players.some(p=>p.owner===n))??game?.lanes.find(l=>l.team===members[n]?.team)??game?.lanes[0]
 }
 // Who stands in for a missing bowler: a teammate in a league, or else the host.
 captain(lane,online,boss){return this.room.game.league?lane.players.find(p=>online.has(p.owner)&&p.quit===undefined)?.owner:boss}
 driver(owner,lane,online,captain){return captain!==undefined&&lane.covered.includes(owner)&&!online.has(owner)?captain:owner}
 // A lane for the other teams, and whether anyone is still there to finish it.
 view(lane,online=this.online()){const s=standing(lane,this.room.game.mode);return {...s,players:s.players.map(polite),here:lane.players.some(p=>p.quit===undefined&&online.has(p.owner))}}
 // Everyone gets the whole state whenever someone comes, goes or starts. To a
 // phone in a league its own lane is the game, and `lanes` sums up all of them.
 // Strangers can meet in a room, so a rude name reaches only the phone it is from,
 // which keeps its scores under it.
 announce(except){
   const online=this.online(except),boss=this.boss(online),{members,game,teams,table}=this.room
   const state={type:'room',boss,leagues:most,teams:teams??0,table,members:members.map(m=>({n:m.n,team:m.team??0,players:m.players.map(polite),online:online.has(m.n),near:this.near(m,online),ready:m.ready})),
     lanes:game?.league?game.lanes.map(l=>this.view(l,online)):undefined}
   for(const ws of this.ctx.getWebSockets()){
     const you=this.seat(ws)
     if(ws===except||you===undefined)continue
     const lane=this.lane(you),captain=lane&&this.captain(lane,online,boss)
     this.post(ws,{...state,you,members:state.members.map(m=>m.n===you?{...m,players:members[you].players}:m),game:game&&{id:game.id,mode:game.mode,theme:game.theme,captain,...game.league?{league:true,team:lane.team,results:game.results}:{},
       rolls:lane.rolls,players:lane.players.map(p=>({...p.owner===you?p:polite(p),driver:this.driver(p.owner,lane,online,captain)}))}})
   }
 }
 post(ws,message){try{ws.send(typeof message==='string'?message:JSON.stringify(message))}catch{}}
 // To everyone else on a lane, or on every lane but that one.
 relay(from,message,lane,others=false){
   const raw=JSON.stringify(message)
   for(const ws of this.ctx.getWebSockets()){
     const n=this.seat(ws)
     if(ws!==from&&n!==undefined&&(this.lane(n)===lane)!==others)this.post(ws,raw)
   }
 }
 // Whether every lane has bowled its last frame.
 done(){return !this.room.game||this.room.game.lanes.every(l=>standing(l,this.room.game.mode).over)}
 // When the last lane is done, the teams are ranked and the night's table grows.
 settle(){
   const {game}=this.room
   if(!game?.league||game.results||!this.done())return false
   game.results=award(game.lanes.map(l=>standing(l,game.mode)));game.over=true
   this.room.table=tally(this.room.table,game.results)
   return true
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
       member={n:room.members.length,key,players:[],team:this.smallest()}
       room.members.push(member)
       member.players=this.fit(m.players,member.n)
     }
     // A reload can arrive before the old connection has closed.
     for(const old of this.ctx.getWebSockets())if(old!==ws&&this.seat(old)===member.n){old.serializeAttachment({});old.close(4007,'moved')}
     ws.serializeAttachment({n:member.n})
     for(const l of room.game?.lanes??[])l.covered=l.covered.filter(n=>n!==member.n)
     await this.save();this.announce();return
   }
   const n=this.seat(ws),member=room.members[n]
   if(!member)return
   const online=this.online(),boss=this.boss(online),{game}=room,lane=this.lane(n),captain=lane&&this.captain(lane,online,boss)
   if(m.type==='lineup'){
     // Newcomers go where they are needed, unless they asked for a team.
     if(room.teams&&!member.players.length&&!member.chose)member.team=this.smallest()
     const players=this.fit(m.players,n)
     if(players.length<(m.players?.length??0))this.post(ws,{type:'crowded',seats:players.length})
     member.players=players
     await this.save();this.announce()
   }else if(m.type==='start'&&n===boss){
     // Two phones can press Start at once. Only the first counts.
     if(room.game&&m.after!==undefined&&m.after!==room.game.id)return
     // The other lanes may still be bowling.
     if(game?.league&&!game.results)return
     // Whoever is here comes first, then phones that are asleep, up to four a lane.
     const here=room.members.filter(o=>this.near(o,online)).sort((a,b)=>online.has(b.n)-online.has(a.n)||a.n-b.n)
     const lanes=Array.from({length:room.teams||1},(_,team)=>({team,rolls:[],covered:[],
       players:here.filter(o=>!room.teams||(o.team??0)===team).flatMap(o=>o.players.map(p=>({...p,owner:o.n}))).slice(0,seats).sort((a,b)=>a.owner-b.owner)})).filter(l=>l.players.length)
     if(lanes.length<(room.teams?2:1))return
     room.game={id:++room.games,mode:text(m.mode,20),theme:text(m.theme,20),lanes,...room.teams?{league:true}:{}}
     await this.save();this.announce()
   }else if(m.type==='league'&&n===boss){
     // Turns the league on, changes how many teams there are, or turns it off.
     const teams=[2,3,4].includes(m.teams)?m.teams:0
     if(teams===(room.teams??0)||!this.done())return
     const playing=room.members.filter(o=>o.players.length&&this.near(o,online))
     if(playing.reduce((s,o)=>s+o.players.length,0)>(teams||1)*seats){this.post(ws,{type:'crowded',seats:0});return}
     const fresh=!room.teams||!teams
     if(fresh)room.table=null
     const homeless=room.members.filter(o=>fresh||(o.team??0)>=teams)
     room.teams=teams
     for(const o of homeless){o.team=undefined;o.chose=false}
     for(const o of homeless)o.team=this.smallest()
     await this.save();this.announce()
   }else if(m.type==='team'&&room.teams){
     if(!Number.isInteger(m.team)||m.team<0||m.team>=room.teams||m.team===member.team)return
     if(this.crowd(m.team,n)+member.players.length>seats){this.post(ws,{type:'crowded',seats:0});return}
     member.team=m.team;member.chose=true
     await this.save();this.announce()
   }else if(m.type==='forfeit'&&n===boss&&game?.league){
     // A whole team has gone. The rest should not have to wait for it.
     const gone=game.lanes.find(l=>l.team===m.team)
     if(!gone||game.results||gone.players.some(p=>p.quit===undefined&&online.has(p.owner)))return
     for(const p of gone.players)p.quit??=gone.rolls.length
     this.settle();await this.save();this.announce()
   }else if(m.type==='cover'&&game&&n===captain){
     // Someone dropped out, so the host or a teammate bowls for them.
     if(online.has(m.owner)||lane.covered.includes(m.owner)||!lane.players.some(p=>p.owner===m.owner))return
     lane.covered.push(m.owner)
     await this.save();this.announce()
   }else if(m.type==='ready'&&game&&m.game===game.id){
     // Done with the final scores.
     member.ready=game.id;if(!game.league)game.over=true
     await this.save();this.announce()
   }else if(m.type==='quit'&&game&&m.game===game.id&&lane.players[m.p]){
     // One player gives up. The others skip them from this roll on.
     const {owner,quit}=lane.players[m.p]
     if(quit!==undefined||owner!==n&&(n!==captain||online.has(owner)))return
     lane.players[m.p].quit=lane.rolls.length
     this.settle();await this.save();this.announce()
   }else if(m.type==='leave'){
     member.players=[]
     if(game)for(const p of lane.players)if(p.owner===n)p.quit??=lane.rolls.length
     this.settle()
     await this.save();ws.serializeAttachment({});ws.close(1000,'left');this.announce(ws)
   }else if(m.type==='shot'&&game?.league&&m.game===game.id&&m.shot&&typeof m.shot==='object'){
     // What the other lanes see of the throw that was just counted.
     if(m.seq!==lane.rolls.length-1||lane.rolls[m.seq].p!==m.p||this.driver(lane.players[m.p].owner,lane,online,captain)!==n)return
     this.relay(ws,{type:'shot',game:game.id,team:lane.team,p:m.p,shot:cleanShot(m.shot)},lane,true)
   }else if(m.type==='react'&&game&&m.game===game.id){
     // A cheer or a napkin from the bench. One every second and a half is plenty.
     if(lane.players[m.p]?.owner!==n||!Number.isInteger(m.kind)||m.kind<0||m.kind>=reactions||Date.now()-(ws.reacted??0)<1500)return
     ws.reacted=Date.now();this.relay(ws,{type:'react',game:game.id,p:m.p,kind:m.kind},lane)
   }else if(game&&m.game===game.id&&m.seq===lane.rolls.length&&lane.players[m.p]&&lane.players[m.p].quit===undefined&&this.driver(lane.players[m.p].owner,lane,online,captain)===n){
     const {type,seq,p}=m
     if(type==='aim'||type==='throw'){
       this.relay(ws,{type,game:game.id,seq,p,...type==='throw'?cleanThrow(m):cleanAim(m)},lane)
       if(type==='throw')Object.assign(lane.players[p],{bumpers:m.bumpers===true,granny:m.granny===true,two:m.two===true})
     }else if(type==='result'){
       const roll={p,...cleanRoll(m)}
       // Only the latest roll needs its pins. Older ones count for the score.
       const last=lane.rolls.at(-1)
       if(last){delete last.down;delete last.standing}
       lane.rolls.push(roll)
       const ranked=this.settle()
       await this.save();this.relay(null,{type,game:game.id,seq,roll},lane)
       if(ranked)this.announce()
       else if(game.league)for(const others of [false,true])this.relay(null,{type:'lane',game:game.id,lane:this.view(lane,online)},lane,others)
     }
   }
 }
 // How many of the others here bowl for a team, or in the room without teams.
 crowd(team,n){
   const online=this.online(),{members,teams}=this.room
   return members.filter(o=>o.n!==n&&online.has(o.n)&&(!teams||o.team===team)).reduce((s,o)=>s+o.players.length,0)
 }
 // The team that most needs someone.
 smallest(){
   const {teams}=this.room
   return teams?Array.from({length:teams},(_,t)=>t).reduce((a,b)=>this.crowd(b)<this.crowd(a)?b:a):0
 }
 // As many of these players as there is still room for.
 fit(players,n){return cleanPlayers(players).slice(0,Math.max(0,seats-this.crowd(this.room.members[n]?.team,n)))}
 webSocketClose(ws){this.gone(ws)}
 webSocketError(ws){this.gone(ws)}
 async gone(ws){
   const member=this.room?.members[this.seat(ws)]
   if(!member)return
   member.seen=Date.now()
   await this.save();this.announce(ws)
 }
}
