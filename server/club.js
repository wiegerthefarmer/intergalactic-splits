// Bowling cards, friends and slow games. One Durable Object keeps them all.
// A card is one person. Every device linked to it knows the same secret, and
// other people only ever see its id, its code, and the name and look on it.
import {DurableObject} from 'cloudflare:workers'
import {modes,scores} from '../game/modes.js'
import {cleanWalk,cleanAt,cleanPlayer,cleanRoll,cleanShot,cleanThrow,nameKey,polite,text} from './clean.js'
import {follow} from './turns.js'
import {makeKeys,seal,sign,topic,pushHost} from './push.js'
import {rude,nameLimit} from '../game/names.js'
import {duels} from './duels.js'

const minute=60*1000,hour=60*minute,day=24*hour
const home='https://wiegerthefarmer.github.io/intergalactic-splits/'
const limits={friends:50,games:20,devices:8,nudge:6*hour,kick:3*day}
const lanes=12
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const code=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>letters[x%letters.length]).join('')
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('')
const tidy=(v,max)=>text(typeof v==='string'?v.replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim():'',max)
const card=v=>({...cleanPlayer(v),name:tidy(v?.name,nameLimit)})
const deny=why=>{throw Object.assign(Error(why),{refused:true})}
const secret=v=>typeof v==='string'&&/^[0-9a-f]{32}$/.test(v)

const tokenOf=async key=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(key)))

const roomCode=v=>typeof v==='string'&&/^[A-Z2-9]{5}$/.test(v)?v:null
// Bowling right now, rather than walking around or waiting in a lobby.
const plays=o=>!!o?.at&&!o.at.walk&&!o.at.offer
export class Club extends DurableObject{
 constructor(ctx,env){
   super(ctx,env)
   this.sql=ctx.storage.sql
   this.sql.exec(`CREATE TABLE IF NOT EXISTS members(id TEXT PRIMARY KEY,token TEXT UNIQUE,code TEXT UNIQUE,card TEXT,at INTEGER);
     CREATE TABLE IF NOT EXISTS friends(a TEXT,b TEXT,off INTEGER DEFAULT 0,won INTEGER DEFAULT 0,PRIMARY KEY(a,b)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS games(id TEXT PRIMARY KEY,mode INTEGER,theme TEXT,players TEXT,moved INTEGER,nudged INTEGER DEFAULT 0,over INTEGER DEFAULT 0);
     CREATE TABLE IF NOT EXISTS seats(member TEXT,game TEXT,seen INTEGER DEFAULT 0,PRIMARY KEY(member,game)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS rolls(game TEXT,seq INTEGER,n INTEGER,data TEXT,PRIMARY KEY(game,seq)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS resets(member TEXT PRIMARY KEY,generation INTEGER);
     CREATE TABLE IF NOT EXISTS parts(member TEXT,device TEXT,data TEXT,PRIMARY KEY(member,device)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS buzzers(endpoint TEXT PRIMARY KEY,member TEXT,device TEXT,keys TEXT);
     CREATE TABLE IF NOT EXISTS names(id TEXT PRIMARY KEY,member TEXT UNIQUE,board TEXT) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS duels(who TEXT PRIMARY KEY,id TEXT UNIQUE,member TEXT,player TEXT,mode TEXT,until INTEGER,taker TEXT,guest TEXT,room TEXT,going INTEGER DEFAULT 0) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS moves(code TEXT PRIMARY KEY,secret TEXT,board TEXT,until INTEGER)`)
   this.busy=new Map();this.since=Date.now()
   ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('ping','pong'))
   ctx.blockConcurrencyWhile(async()=>{
     this.keys=await ctx.storage.get('keys')
     if(!this.keys)await ctx.storage.put('keys',this.keys=await makeKeys())
   })
 }
 all(query,...values){return this.sql.exec(query,...values).toArray()}
 one(query,...values){return this.all(query,...values)[0]}
 // Keeps one address from flooding the club. Opening cards and guessing codes
 // cost more than looking.
 allow(from,cost){
   if(Date.now()-this.since>hour){this.busy.clear();this.since=Date.now()}
   const n=(this.busy.get(from)??0)+cost
   this.busy.set(from,n)
   return n<=3000
 }
 async act(m,from){
   const cost={enter:20,peek:20,add:20,claim:150,challenge:20,nudge:20,test:20}[m.do]??1
   if(!this.allow(from,cost))return {error:'busy'}
   const token=await tokenOf(m.key)
   try{
     if(m.do==='peek')return this.peek(m)
     if(m.do==='claim')return this.claim(m,token)
     let me=this.one('SELECT * FROM members WHERE token=?',token)
     if(m.do==='enter'){
       const was=me&&JSON.parse(me.card).name,owned=me&&this.one('SELECT board FROM names WHERE member=?',me.id)?.board
       me=this.enter(m,token,me)
       const now=JSON.parse(this.one('SELECT card FROM members WHERE id=?',me.id).card).name
       // The name is already changed, so a board that fails must not undo the answer.
       if(secret(owned)&&was!==now)try{await this.env.BOARD.getByName('everyone').rename(owned,was,now)}catch(e){console.error(e)}
     }
     if(!me)return {none:true}
     if(m.do==='game')return this.open(me,m)
     if(m.do==='move')return this.move(m)
     if(m.do==='state')return {...this.state(me.id,m.device),canResetBoard:!!this.one('SELECT board FROM names WHERE member=?',me.id)?.board}
     const action={add:this.add,remove:this.remove,challenge:this.challenge,bowl:this.bowl,quit:this.quit,kick:this.kick,nudge:this.nudge,buzz:this.buzz,test:this.test,part:this.part}[m.do]
     const done=await action?.call(this,me,m)
     return {...this.state(me.id,m.device),...done}
   }catch(e){
     if(e.refused)return {error:e.message}
     throw e
   }
 }
 // Cards.
 // The first card to take a name owns it until it takes another. Only a person
 // asking for a new name changes it, never a device catching up.
 enter(m,token,me){
   const c=card(m.card),renaming=!me||m.rename===true
   let at=Math.min(Date.now(),Number.isFinite(m.card?.at)?m.card.at:0)
   if(!renaming)c.name=JSON.parse(me.card).name
   if(!c.name)deny('name')
   const key=nameKey(c.name)
   if(renaming){
     if(/^player\d*$/.test(key))deny('plain')
     if(rude(c.name))deny('rude')
     const owner=this.one('SELECT member FROM names WHERE id=?',key)
     if(owner&&owner.member!==me?.id)deny('taken')
     if(me)at=Math.max(at,me.at+1)
   }
   if(!me){
     me={id:code(12),token,code:code(8),card:JSON.stringify(c),at}
     this.sql.exec('INSERT INTO members VALUES(?,?,?,?,?)',me.id,token,me.code,me.card,at)
   }else if(at>me.at){
     // The latest change wins, whichever device made it.
     this.sql.exec('UPDATE members SET card=?,at=? WHERE id=?',JSON.stringify(c),at,me.id)
   }
   this.sql.exec('DELETE FROM names WHERE member=? AND id<>?',me.id,key)
   this.sql.exec('INSERT OR IGNORE INTO names(id,member) VALUES(?,?)',key,me.id)
   if(secret(m.board))this.sql.exec('UPDATE names SET board=? WHERE member=?',m.board,me.id)
   return me
 }
 // Which leaderboard key speaks for each of these names.
 owners(keys){
   return keys.map(key=>this.one('SELECT board FROM names WHERE id=?',key)?.board??null)
 }
 // What others see. Cards from before a word was on the list keep their name, but
 // only their owner still reads it.
 face(id){
   const row=this.one('SELECT card FROM members WHERE id=?',id)
   return row?polite(JSON.parse(row.card)):{...card({}),name:'Bowler'}
 }
 peek({code}){
   const row=this.one('SELECT id FROM members WHERE code=?',text(code,8))
   if(!row)deny('code')
   const {name,look}=this.face(row.id)
   return {name,look}
 }
 // A short code hands the card to another device. It works once.
 move({key,board}){
   if(!secret(board))deny('bad')
   this.sql.exec('DELETE FROM moves WHERE secret=? OR until<?',key,Date.now())
   const c=code(8)
   this.sql.exec('INSERT INTO moves VALUES(?,?,?,?)',c,key,board,Date.now()+15*minute)
   return {link:c}
 }
 claim(m,token){
   const row=this.one('SELECT * FROM moves WHERE code=? AND until>?',text(m.code,8),Date.now())
   if(!row)deny('code')
   this.sql.exec('DELETE FROM moves WHERE code=?',row.code)
   const old=this.one('SELECT id FROM members WHERE token=?',token)
   if(old&&row.secret!==m.key)this.absorb(old.id)
   return {secret:row.secret,board:row.board}
 }
 // Drops the card a device had before it was linked to another one. Its
 // unfinished games are given up, so nobody waits for a card that is gone.
 absorb(id){
   for(const {game} of this.all('SELECT game FROM seats WHERE member=?',id)){
     const g=this.read(game)
     if(g&&!g.over)this.leave(g,g.players.findIndex(p=>p.id===id))
   }
   for(const [table,column] of [['seats','member'],['parts','member'],['buzzers','member'],['names','member'],['friends','a'],['friends','b']])this.sql.exec(`DELETE FROM ${table} WHERE ${column}=?`,id)
   this.sql.exec('UPDATE members SET token=?,code=? WHERE id=?','gone-'+id,'gone-'+id,id)
 }
 // Each device sends its own share of the games, stats and achievements.
 async part(me,{device,part,resetName,clearBoard}){
   const owner=this.one('SELECT board FROM names WHERE member=?',me.id)
   if(resetName!==undefined&&(!owner||resetName!==JSON.parse(me.card).name||!Number.isSafeInteger(part?.generation)||part.generation<=0))deny('bad')
   const previous=this.one('SELECT generation FROM resets WHERE member=?',me.id)?.generation??0
   if(resetName!==undefined&&part.generation<=previous)deny('stale')
   if(resetName===undefined&&previous&&part?.generation!==previous)return
   const data=JSON.stringify(part)
   if(!data||data.length>8000||!secret(device))deny('bad')
   if(this.one('SELECT COUNT(*) n FROM parts WHERE member=? AND device<>?',me.id,device).n>=limits.devices)deny('devices')
   if(resetName!==undefined){
     this.sql.exec('INSERT OR REPLACE INTO resets VALUES(?,?)',me.id,part.generation)
     this.sql.exec('DELETE FROM parts WHERE member=?',me.id)
   }
   this.sql.exec('INSERT OR REPLACE INTO parts VALUES(?,?,?)',me.id,device,data)
   if(resetName!==undefined&&clearBoard&&secret(owner.board)){
     await this.env.BOARD.getByName('everyone').resetBowler(owner.board,resetName,part.generation)
     return {boardCleared:true}
   }
 }
 // Friends.
 friend(a,b){return this.one('SELECT * FROM friends WHERE a=? AND b=?',a,b)}
 add(me,{code}){
   const them=this.one('SELECT * FROM members WHERE code=?',text(code,8))
   if(!them||this.friend(them.id,me.id)?.off)deny('code')
   if(them.id===me.id)deny('self')
   const mine=this.friend(me.id,them.id)
   if(mine&&!mine.off)return {added:them.id}
   for(const id of [me.id,them.id])if(this.one('SELECT COUNT(*) n FROM friends WHERE a=? AND off=0',id).n>=limits.friends)deny('friends')
   for(const [a,b] of [[me.id,them.id],[them.id,me.id]])this.sql.exec('INSERT INTO friends(a,b) VALUES(?,?) ON CONFLICT DO UPDATE SET off=0',a,b)
   this.walkTargets=null
   this.tell([them.id],{title:this.face(me.id).name+' is now your friend',body:'Challenge them to a game whenever you like.',tag:'friend-'+me.id})
   return {added:them.id}
 }
 // The other person cannot come back with an old invite.
 remove(me,{id}){
   if(!this.friend(me.id,id))return
   this.walkTargets=null
   this.sql.exec('UPDATE friends SET off=1 WHERE a=? AND b=?',me.id,id)
   this.sql.exec('DELETE FROM friends WHERE a=? AND b=? AND off=0',id,me.id)
 }
 // Games.
 read(id){
   const g=this.one('SELECT * FROM games WHERE id=?',text(id,20))
   if(!g)return
   g.players=JSON.parse(g.players)
   g.rolls=this.all('SELECT n FROM rolls WHERE game=? ORDER BY seq',g.id)
   Object.assign(g,{at:follow(g.rolls,g.players,modes[g.mode]),rules:modes[g.mode]})
   return g
 }
 mine(me,id){
   const g=this.read(id),p=g?g.players.findIndex(o=>o.id===me.id):-1
   if(p<0)deny('game')
   return {g,p}
 }
 save(g){
   this.sql.exec('UPDATE games SET players=?,moved=?,nudged=0,over=? WHERE id=?',JSON.stringify(g.players),Date.now(),g.over,g.id)
 }
 challenge(me,{friends,mode,theme}){
   const list=[...new Set(Array.isArray(friends)?friends:[])],index=modes.findIndex(m=>m.name===mode)
   if(!list.length||list.length>3||index<0||list.some(id=>{const f=this.friend(me.id,id);return !f||f.off}))deny('bad')
   if(this.one('SELECT COUNT(*) n FROM seats JOIN games ON games.id=seats.game WHERE member=? AND over=0',me.id).n>=limits.games)deny('games')
   const id=code(12),players=[me.id,...list].map(id=>({id}))
   this.sql.exec('INSERT INTO games(id,mode,theme,players,moved) VALUES(?,?,?,?,?)',id,index,text(theme,20),JSON.stringify(players),Date.now())
   for(const p of players)this.sql.exec('INSERT INTO seats(member,game) VALUES(?,?)',p.id,id)
   this.ctx.waitUntil(this.wake())
   return {started:id}
 }
 bowl(me,{game,seq,roll}){
   const {g,p}=this.mine(me,game)
   // Sent twice, because the first answer got lost.
   if(seq<g.rolls.length)return
   const {n,down,standing}=cleanRoll(roll??{})
   if(g.over||seq!==g.rolls.length||g.at.current!==p||n>g.at.left)deny('turn')
   this.sql.exec('INSERT INTO rolls VALUES(?,?,?,?)',g.id,seq,n,JSON.stringify({down,standing,t:cleanThrow(roll.t??{})}))
   // Older throws only count for the score. Nobody will watch them again.
   this.sql.exec('UPDATE rolls SET data=NULL WHERE game=? AND seq<?',g.id,seq-12)
   g.rolls.push({n})
   const last=g.at.frames[p].length-1
   g.at=follow(g.rolls,g.players,g.rules)
   if(g.at.over)this.finish(g)
   this.save(g)
   if(!g.over&&g.at.current!==p)this.turn(g,p,last)
   if(g.over){
     this.sql.exec('UPDATE seats SET seen=1 WHERE member=? AND game=?',me.id,g.id)
     this.result(g,p)
   }
 }
 name(g,i){return this.face(g.players[i].id).name}
 tag(g){return 'game-'+g.id}
 turn(g,p,last){
   const f=g.at.frames[p][last],full=g.rules.pins(last+1),who=this.name(g,p),next=g.at.current
   const sum=f.reduce((s,n)=>s+n,0),shot=f[0]===full?'a strike':!g.rules.single&&f[0]+f[1]===full?'a spare':sum+(sum===1?' pin':' pins')
   const opening=p===0&&g.at.frames.every((c,i)=>!i||!c[0].length)
   g.players.forEach((o,i)=>{
     if(i===p||o.quit!==undefined||!opening&&i!==next)return
     this.tell([o.id],{title:opening?who+' challenged you to a game':'Your turn in frame '+g.at.frame,
       body:(opening?g.rules.name+'. ':'')+who+(opening?' opened with ':' bowled ')+shot+'.'+(opening?i===next?' You’re up.':' '+this.name(g,next)+' is up next.':''),tag:this.tag(g),game:g.id})
   })
 }
 totals(g){return g.at.frames.map(f=>scores(f,g.rules).filter(Number.isInteger).at(-1)??0)}
 finish(g){
   g.over=1
   const total=this.totals(g),done=g.players.map((_,i)=>Number.isInteger(scores(g.at.frames[i],g.rules)[9]))
   g.players.forEach((a,i)=>g.players.forEach((b,j)=>{
     if(done[i]&&done[j]&&total[i]>total[j])this.sql.exec('UPDATE friends SET won=won+1 WHERE a=? AND b=?',a.id,b.id)
   }))
 }
 result(g,p){
   const total=this.totals(g)
   g.players.forEach((o,i)=>{
     if(i===p||o.quit!==undefined)return
     const best=Math.max(...total.filter((_,j)=>g.players[j].quit===undefined)),winners=total.filter((t,j)=>t===best&&g.players[j].quit===undefined).length
     const top=g.players.findIndex((q,j)=>q.quit===undefined&&total[j]===best)
     this.tell([o.id],{title:total[i]===best?winners>1?'It’s a tie':'You won':this.name(g,top)+' won',body:'Watch the last frame and see the final scores.',tag:this.tag(g),game:g.id})
   })
 }
 // Someone gives up or is removed. The rest carry on if there are two or more.
 leave(g,p){
   if(g.over||g.players[p].quit!==undefined)return
   const before=g.at.current
   g.players[p].quit=g.rolls.length
   g.at=follow(g.rolls,g.players,g.rules)
   const here=g.players.filter(o=>o.quit===undefined)
   if(g.at.over)this.finish(g)
   else if(here.length<2)g.over=2
   this.save(g)
   if(!g.rolls.length)return
   const who=this.name(g,p)
   if(g.over)this.tell(here.map(o=>o.id),{title:who+(g.at.frames[p].flat().length?' left your game':' can’t play this one'),body:'Start a new game whenever you like.',tag:this.tag(g)})
   else if(g.at.current!==before)this.tell([g.players[g.at.current].id],{title:'Your turn in frame '+g.at.frame,body:who+' left the game.',tag:this.tag(g),game:g.id})
 }
 quit(me,{game}){
   const {g,p}=this.mine(me,game)
   if(g.over){this.sql.exec('DELETE FROM seats WHERE member=? AND game=?',me.id,g.id);return}
   this.leave(g,p)
   this.sql.exec('UPDATE seats SET seen=1 WHERE member=? AND game=?',me.id,g.id)
 }
 kick(me,{game}){
   const {g,p}=this.mine(me,game)
   if(g.over||g.at.current===p||g.players[p].quit!==undefined||Date.now()-g.moved<limits.kick)deny('early')
   this.leave(g,g.at.current)
 }
 nudge(me,{game}){
   const {g,p}=this.mine(me,game)
   if(g.over||g.at.current===p||g.players[p].quit!==undefined||Date.now()-Math.max(g.moved,g.nudged)<limits.nudge)deny('early')
   this.sql.exec('UPDATE games SET nudged=? WHERE id=?',Date.now(),g.id)
   this.tell([g.players[g.at.current].id],{title:this.name(g,p)+' is waiting for you',body:'It’s your turn in frame '+g.at.frame+'.',tag:this.tag(g),game:g.id})
 }
 // Everything a phone needs to show the lane as it stands.
 open(me,{game}){
   const {g,p}=this.mine(me,game)
   if(g.over)this.sql.exec('UPDATE seats SET seen=1 WHERE member=? AND game=?',me.id,g.id)
   const rolls=this.all('SELECT n,data FROM rolls WHERE game=? ORDER BY seq',g.id).map(({n,data},i)=>({p:g.at.by[i],n,...data?JSON.parse(data):{}}))
   return {id:g.id,mode:g.rules.name,theme:g.theme,you:p,over:g.over,players:g.players.map(({id,quit})=>({...this.face(id),quit})),rolls}
 }
 games(me){
   const now=Date.now()
   return this.all('SELECT game,seen FROM seats WHERE member=?',me).flatMap(({game,seen})=>{
     const g=this.read(game),p=g?g.players.findIndex(o=>o.id===me):-1
     // A challenge arrives once its first frame has been bowled.
     if(p<0||p&&!g.rolls.length||p&&g.at.current===0&&g.at.frame===1&&!g.over)return []
     const total=this.totals(g),out=g.players[p].quit!==undefined
     if(out&&seen)return []
     const turn=g.at.current,wait=now-g.moved
     return [{id:g.id,mode:g.rules.name,over:g.over,frame:g.at.frame,turn,you:p,yours:!g.over&&turn===p,fresh:g.over===1&&!seen,moved:g.moved,started:g.at.frames[p].flat().length>0,
       nudge:!g.over&&turn!==p&&now-Math.max(g.moved,g.nudged)>=limits.nudge,kick:!g.over&&turn!==p&&wait>=limits.kick,
       players:g.players.map((o,i)=>{const {name,look}=this.face(o.id);return {name,look,score:total[i],out:o.quit!==undefined}})}]
   }).sort((a,b)=>b.yours-a.yours||b.fresh-a.fresh||!!a.over-!!b.over||b.moved-a.moved)
 }
 state(id,device){
   const me=this.one('SELECT * FROM members WHERE id=?',id)
   const friends=this.all('SELECT b,won FROM friends WHERE a=? AND off=0',id).map(({b,won})=>{
     const {name,look}=this.face(b)
     return {id:b,name,look,won,lost:this.friend(b,id)?.won??0}
   }).sort((a,b)=>a.name.localeCompare(b.name))
   return {resetGeneration:this.one("SELECT generation FROM resets WHERE member=?",id)?.generation??0,me:{id,code:me.code,at:me.at,claimed:!!this.one('SELECT 1 FROM names WHERE member=?',id),...JSON.parse(me.card)},friends,games:this.games(id),push:this.keys.open,buzz:!!this.one('SELECT 1 FROM buzzers WHERE member=? AND device=?',id,text(device,40)),
     parts:this.all('SELECT data FROM parts WHERE member=? AND device<>?',id,text(device,40)).map(r=>JSON.parse(r.data))}
 }
 // Notifications.
 buzz(me,{device,sub}){
   if(!secret(device))deny('bad')
   this.sql.exec('DELETE FROM buzzers WHERE device=?',device)
   if(!sub)return
   const {endpoint,keys}=sub
   if(text(endpoint,1000)!==endpoint||!pushHost(endpoint,this.env.PUSH_TEST)||!/^[\w-]{87}$/.test(keys?.p256dh)||!/^[\w-]{22}$/.test(keys?.auth))deny('bad')
   this.sql.exec('INSERT OR REPLACE INTO buzzers VALUES(?,?,?,?)',endpoint,me.id,device,JSON.stringify({p256dh:keys.p256dh,auth:keys.auth}))
 }
 tell(ids,message){
   for(const id of ids){
     const waiting=()=>this.games(id).filter(g=>g.yours||g.fresh).length
     for(const row of this.all('SELECT * FROM buzzers WHERE member=?',id))
       this.ctx.waitUntil(Promise.resolve().then(()=>this.send(row,{...message,waiting:waiting()})).catch(e=>console.log('Push failed',e.message)))
   }
 }
 // Sends one to the device that asks, and says what its push service answered.
 async test(me,{device}){
   const row=this.one('SELECT * FROM buzzers WHERE member=? AND device=?',me.id,text(device,40))
   if(!row)return {test:0}
   try{return {test:await this.send(row,{title:'Notifications work',body:'You’ll hear from Intergalactic Splits when it’s your turn.',tag:'test'})}}
   catch(e){console.log('Push failed',e.message);return {test:-1}}
 }
 // Apple wants a signature kept for at least an hour, so it is stored.
 async pass(origin){
   const slot='pass '+origin,kept=await this.ctx.storage.get(slot)
   if(kept?.until>Date.now())return kept.pass
   const pass=await sign(origin,this.keys,home)
   await this.ctx.storage.put(slot,{pass,until:Date.now()+6*hour})
   return pass
 }
 async send({endpoint,keys},message){
   const {origin}=new URL(endpoint)
   const reply=await fetch(endpoint,{method:'POST',body:await seal(JSON.stringify(message),JSON.parse(keys)),redirect:'manual',
     headers:{Authorization:await this.pass(origin),'Content-Encoding':'aes128gcm','Content-Type':'application/octet-stream',TTL:String(2*day/1000),Urgency:'high',Topic:await topic(message.tag)}})
   const why=reply.ok?'':(await reply.text()).slice(0,200)
   console.log(reply.ok?'Push accepted':'Push refused',origin,reply.status,why)
   // These never work again. The device signs up afresh on its next visit.
   if(reply.status===404||reply.status===410||/BadDeviceToken|VapidPkHashMismatch/.test(why))this.sql.exec('DELETE FROM buzzers WHERE endpoint=?',endpoint)
   return reply.status
 }
 // Everyone playing right now shares an alley with up to eleven others, and always
 // with their friends. Strangers only ever see a name, a look and the throws.
 // Nothing here is stored.
 fetch(){
   const [client,socket]=Object.values(new WebSocketPair())
   this.ctx.acceptWebSocket(socket)
   if(this.ctx.getWebSockets().length>2000)socket.close(4005,'full')
   return new Response(null,{status:101,webSocket:client})
 }
 post(ws,m){try{ws.send(JSON.stringify(m))}catch{}}
 // Both people need the other on their friends board.
 pals(id){return new Set(id?this.all('SELECT x.b FROM friends x JOIN friends y ON y.a=x.b AND y.b=x.a WHERE x.a=? AND x.off=0 AND y.off=0',id).map(r=>r.b):[])}
 // A TV has no bowler of its own. It sees what one phone in its room sees: the
 // one that has been bowling the longest. Kept until someone comes or goes.
 screens(){
   if(this.tuned)return this.tuned
   const all=this.ctx.getWebSockets().map(ws=>({ws,...ws.deserializeAttachment()})),phones=new Map()
   for(const o of all)if(o.room&&o.at){const p=phones.get(o.room);if(!p||o.since<p.since||o.since===p.since&&o.v<p.v)phones.set(o.room,o)}
   return this.tuned=new Map(all.filter(o=>o.watch).map(o=>[o.ws,phones.get(o.watch)?.ws]))
 }
 // Starts over on every TV that now follows someone else.
 retune(was){
   this.tuned=null
   for(const [tv,phone] of this.screens()){
     if(was.has(tv)&&was.get(tv)===phone)continue
     if(phone)this.meet(phone,phone.deserializeAttachment(),tv);else this.post(tv,{type:'clear'})
   }
 }
 // Someone who watches the broadcast sees one alley without taking a lane there: the
 // one where most people bowl. They move on when the last bowler there has left.
 busiest(){
   const bowling=new Map()
   for(const o of this.ctx.getWebSockets().map(o=>o.deserializeAttachment()))if(plays(o))bowling.set(o.house,(bowling.get(o.house)??0)+1)
   return {bowling,best:[...bowling].sort((a,b)=>b[1]-a[1])[0]?.[0]??0}
 }
 seatViewers(){
   const viewers=this.ctx.getWebSockets().map(ws=>({ws,me:ws.deserializeAttachment()})).filter(o=>o.me?.air)
   if(!viewers.length)return
   const {bowling,best}=this.busiest()
   for(const {ws,me} of viewers){
     if(bowling.has(me.house)||me.house===best)continue
     const next={...me,house:best};ws.serializeAttachment(next);this.meet(ws,next)
   }
 }
 // To a phone and to the TVs that follow it. A TV learns who is a friend of the
 // phone, but not which card it is.
 show(ws,m){
   this.post(ws,m)
   for(const [tv,phone] of this.screens())if(phone===ws)this.post(tv,m.pal?{...m,pal:true}:m)
 }
 // Everyone else who can see this person, or could be seen by them.
 around(ws,me){
   const pals=this.pals(me.id)
   return this.ctx.getWebSockets().filter(o=>o!==ws).map(o=>({ws:o,...o.deserializeAttachment()}))
     .filter(o=>o.v&&!o.watch&&(me.air||o.air||!(me.id&&o.id===me.id))).map(o=>({...o,pal:pals.has(o.id)})).filter(o=>o.pal||me.house&&o.house===me.house)
 }
 // Reuse the audience between steps. Membership and friend changes
 // invalidate the cache. Hibernation drops it with the rest of the instance.
 audience(ws,me){
   this.walkTargets??=new WeakMap()
   let sockets=this.walkTargets.get(ws)
   if(!sockets){
     sockets=this.around(ws,me).filter(o=>o.hall&&o.at).map(o=>o.ws)
     this.walkTargets.set(ws,sockets)
   }
   return sockets
 }
 // Friends learn which card it is, so their friends board can say so.
 // Only the broadcast needs the whole score sheet.
 seat(who,at,pal,air){return {type:'at',id:who.v,at:at?.sheet&&!air?{...at,sheet:undefined}:at,...pal?{pal:who.id}:{}}}
 async webSocketMessage(ws,raw){
   if(typeof raw!=='string'||raw.length>12000)return
   const second=Math.floor(Date.now()/1000)
   if(ws.second!==second){ws.second=second;ws.count=0}
   if(++ws.count>10)return
   let m;try{m=JSON.parse(raw)}catch{return}
   if(!m||typeof m!=='object')return
   let me=ws.deserializeAttachment()
   if(m.type==='hello'){
     if(me||!secret(m.key))return
     const token=await tokenOf(m.key)
     me={v:code(10),who:token,hall:m.hall===true,id:this.one('SELECT id FROM members WHERE token=?',token)?.id??null,house:0,at:null}
     ws.serializeAttachment(me);this.post(ws,{type:'ready',hall:true});this.meet(ws,me);this.arrived(ws,me)
   }else if(!me)return
   else if(m.type==='at'){
     const at=cleanAt(m.at),was=me
     if(at&&m.at.walk){
       at.walk=cleanWalk(m.at.walk)
       if(!at.walk)return
     }
     const room=roomCode(m.room),tuned=this.screens()
     me={...me,at,room,since:was.at?was.since:Date.now(),house:at?!was.air&&me.house||this.house(ws):was.air?me.house:0}
     if(at)delete me.air
     ws.serializeAttachment(me)
     for(const o of this.around(ws,at?me:was))this.show(o.ws,this.seat(me,!o.hall&&(at?.walk||at?.offer)?null:at,o.pal,o.air))
     if(me.house!==was.house){this.walkTargets=null;this.meet(ws,me)}
     if(!was.at!==!at||was.room!==room)this.retune(tuned)
     if(plays(was)!==plays(me))this.seatViewers()
   }else if(m.type==='air'&&!me.at&&!me.watch){
     if(!!me.air===(m.on===true))return
     me={...me,air:m.on===true,house:m.on===true?this.busiest().best:0}
     ws.serializeAttachment(me);this.walkTargets=null;this.meet(ws,me)
   }else if(m.type==='cheer'&&me.air){
     // From somebody who watches to the one who bowls, and to nobody else.
     const now=Date.now(),to=this.around(ws,me).find(o=>o.v===m.to&&plays(o))?.ws
     if(!to||!Number.isInteger(m.kind)||m.kind<0||m.kind>=4||now-(ws.cheered??0)<1500||now-(to.heard??0)<1200)return
     ws.cheered=to.heard=now;this.post(to,{type:'cheer',kind:m.kind,player:polite(cleanPlayer(m.player))})
   }else if(m.type==='watch'&&!me.at){
     const watch=roomCode(m.room),tuned=this.screens()
     if(watch===(me.watch??null))return
     me={...me,watch}
     ws.serializeAttachment(me);this.walkTargets=null;this.retune(tuned)
     if(!watch)this.meet(ws,me)
   }else if(m.type==='duel')await this.duel(ws,me,m)
   else if(m.type==='walk'&&me.at?.walk){
     const walk=cleanWalk(m.walk)
     if(!walk||Date.now()-(me.moved??0)<140)return
     me.moved=Date.now();me.at.walk=walk
     ws.serializeAttachment(me)
     for(const target of this.audience(ws,me))this.show(target,{type:'walk',id:me.v,walk})
   }else if(m.type==='shot'&&!me.at?.walk&&me.at&&m.shot&&typeof m.shot==='object'){
     const shot=cleanShot(m.shot)
     const {air,...lean}=shot
     for(const o of this.around(ws,me))this.show(o.ws,{type:'shot',id:me.v,shot:o.air?shot:lean})
   }
 }
 // The first alley with a free lane.
 house(ws){
   const taken=new Map()
   for(const o of this.ctx.getWebSockets()){const s=o!==ws&&o.deserializeAttachment(),h=s&&!s.air&&s.house;if(h)taken.set(h,(taken.get(h)??0)+1)}
   let h=1;while(taken.get(h)>=lanes)h++
   return h
 }
 // Start over with everyone who is here.
 meet(ws,me,to=ws){
   this.post(to,{type:'clear'})
   for(const o of this.around(ws,me))if(o.at&&(me.hall||!o.at.walk&&!o.at.offer)){const m=this.seat(o,o.at,o.pal,me.air&&to===ws);this.post(to,m.pal&&to!==ws?{...m,pal:true}:m)}
 }
 webSocketClose(ws){this.gone(ws)}
 webSocketError(ws){this.gone(ws)}
 gone(ws){
   const me=ws.deserializeAttachment()
   this.departed(ws,me)
   if(!me?.at){
     if(me?.watch){ws.serializeAttachment({...me,watch:null});this.tuned=null}
     return
   }
   const tuned=this.screens()
   this.walkTargets=null
   ws.serializeAttachment({...me,at:null,house:0})
   for(const o of this.around(ws,me))this.show(o.ws,this.seat(me,null,o.pal))
   this.retune(tuned)
   if(plays(me))this.seatViewers()
 }
 // Finished games stay for two weeks, abandoned ones for a month.
 async wake(){if(!await this.ctx.storage.getAlarm())await this.ctx.storage.setAlarm(Date.now()+day)}
 async alarm(){
   const now=Date.now()
   for(const {id} of this.all('SELECT id FROM games WHERE over>0 AND moved<? OR moved<?',now-14*day,now-30*day))
     for(const [table,column] of [['games','id'],['rolls','game'],['seats','game']])this.sql.exec(`DELETE FROM ${table} WHERE ${column}=?`,id)
   this.sql.exec('DELETE FROM moves WHERE until<?',now)
   if(this.one('SELECT 1 FROM games LIMIT 1'))await this.ctx.storage.setAlarm(now+day)
 }
}
Object.assign(Club.prototype,duels)

// Handles the club's one address, or returns nothing for any other path.
export async function club(request,env,pathname,headers){
 if(pathname!=='/club'||request.method!=='POST')return
 const body=await request.text()
 let sent
 try{if(body.length<20000)sent=JSON.parse(body)}catch{}
 if(!secret(sent?.key))return new Response('Bad request',{status:400,headers})
 const reply=await env.CLUB.getByName('everyone').act(sent,request.headers.get('CF-Connecting-IP')??'')
 // A linked device brings the scores it already sent to the leaderboard.
 if(reply.secret&&secret(sent.board)&&request.headers.get('Origin')===new URL(home).origin)await env.BOARD.getByName('everyone').join(sent.board,reply.board)
 return Response.json(reply,{status:reply.error==='busy'?429:200,headers})
}
