// The online leaderboard. One Durable Object keeps a line per bowler and mode.
// A device is known by a secret it made up, which is never sent to anyone else.
import {DurableObject} from 'cloudflare:workers'
import {modes,scores} from '../game/modes.js'
import {nameKey} from './clean.js'

const hour=60*60*1000,shown=50,names=40
const text=(v,max)=>typeof v==='string'?v.replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim().slice(0,max):''
// The final score of a full, possible scorecard, or null.
export function finalScore(frames,mode){
 if(!Array.isArray(frames)||frames.length!==10)return null
 for(const [i,f] of frames.entries()){
   const full=mode.pins(i+1),last=i===9&&!mode.single
   if(!Array.isArray(f)||!f.length||f.length>(mode.single?1:last?3:2))return null
   let left=full
   for(const [j,n] of f.entries()){
     if(!Number.isInteger(n)||n<0||n>left)return null
     left-=n
     if(!left){if(!last&&j<f.length-1)return null;left=full}
   }
   if(!mode.single&&!last&&f.length===1&&f[0]!==full)return null
   if(last&&f.length!==(f[0]===full||f[0]+f[1]===full?3:2))return null
 }
 const score=scores(frames,mode)[9]
 return Number.isInteger(score)?score:null
}
export class Board extends DurableObject{
 constructor(ctx,env){
   super(ctx,env)
   this.sql=ctx.storage.sql
   this.sql.exec(`CREATE TABLE IF NOT EXISTS bowlers(device TEXT,id TEXT,mode INTEGER,name TEXT,games INTEGER,sum INTEGER,best INTEGER,PRIMARY KEY(device,id,mode)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS fresh(device TEXT,id TEXT,generation INTEGER,PRIMARY KEY(device,id)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS ranks ON bowlers(mode,best DESC);
     CREATE TABLE IF NOT EXISTS seen(device TEXT,game TEXT,PRIMARY KEY(device,game)) WITHOUT ROWID`)
   this.busy=new Map();this.since=Date.now()
 }
 // Keeps one address from flooding the board.
 allow(from){
   if(Date.now()-this.since>hour){this.busy.clear();this.since=Date.now()}
   const n=(this.busy.get(from)??0)+1
   this.busy.set(from,n)
   return n<=120
 }
 add(device,games,from){
   if(!this.allow(from))return false
   for(const g of games.slice(0,20)){
     const index=modes.findIndex(m=>m.name===g?.mode),name=text(g?.name,12),game=text(g?.id,80)
     const score=index<0||!name||!game?null:finalScore(g.frames,modes[index])
     if(score===null)continue
     const id=name.toLowerCase()
     const reset=this.sql.exec('SELECT generation FROM fresh WHERE device=? AND id=?',device,id).toArray()[0]
     if(reset&&(!Number.isSafeInteger(g.generation)||g.generation<reset.generation))continue
     // A device can hold only so many names.
     if(!this.sql.exec('SELECT 1 FROM bowlers WHERE device=? AND id=? LIMIT 1',device,id).toArray().length&&
       this.sql.exec('SELECT COUNT(DISTINCT id) n FROM bowlers WHERE device=?',device).one().n>=names)continue
     // A game sent twice counts once.
     if(this.sql.exec('SELECT 1 FROM seen WHERE device=? AND game=?',device,game).toArray().length)continue
     this.sql.exec('INSERT INTO seen VALUES(?,?)',device,game)
     this.sql.exec(`INSERT INTO bowlers VALUES(?,?,?,?,1,?,?) ON CONFLICT DO UPDATE SET
       name=excluded.name,games=games+1,sum=sum+excluded.sum,best=max(best,excluded.best)`,device,id,index,name,score,score)
   }
   return true
 }
 // Internal RPC from the authenticated club. No device-wide deletion.
 resetBowler(device,name,generation){
   const id=name.trim().toLowerCase()
   this.sql.exec('INSERT OR REPLACE INTO fresh VALUES(?,?,?)',device,id,generation)
   this.sql.exec('DELETE FROM bowlers WHERE device=? AND id=?',device,id)
 }
 forget(device){this.sql.exec('DELETE FROM bowlers WHERE device=?',device)}
 // Two devices now belong to one person, so their lines become one.
 join(from,to){
   if(from===to)return
   this.sql.exec(`INSERT INTO bowlers SELECT ?,id,mode,name,games,sum,best FROM bowlers WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     games=games+excluded.games,sum=sum+excluded.sum,best=max(best,excluded.best)`,to,from,to)
   this.sql.exec('INSERT OR IGNORE INTO seen SELECT ?,game FROM seen WHERE device=?',to,from)
   this.sql.exec('DELETE FROM bowlers WHERE device=?',from)
   this.sql.exec('DELETE FROM seen WHERE device=?',from)
 }
 list(device){
   return modes.map((_,mode)=>({
     ...this.sql.exec('SELECT COUNT(*) bowlers,COALESCE(SUM(games),0) games FROM bowlers WHERE mode=?',mode).one(),
     top:this.sql.exec('SELECT device,name,games,sum,best,device=? you FROM bowlers WHERE mode=? ORDER BY best DESC,sum*1.0/games DESC,id LIMIT ?',device,mode,shown).toArray()
   }))
 }
}
// Handles the leaderboard's requests, or returns nothing for any other path.
export async function board(request,env,pathname,headers){
 if(request.method!=='POST'||!['/leaderboard','/scores','/scores/forget'].includes(pathname))return
 // Test copies of the game may look, but not add scores.
 if(pathname==='/scores'&&request.headers.get('Origin')!=='https://wiegerthefarmer.github.io')return new Response('Not allowed',{status:403,headers})
 const body=await request.text()
 let sent
 try{if(body.length<20000)sent=JSON.parse(body)}catch{}
 if(!/^[0-9a-f]{32}$/.test(sent?.key))return new Response('Bad request',{status:400,headers})
 const table=env.BOARD.getByName('everyone')
 if(pathname==='/leaderboard'){
   // Anyone without the bowling card that owns the name is a guest. Device keys stay here.
   const list=await table.list(sent.key),rows=list.flatMap(m=>m.top),owners=await env.CLUB.getByName('everyone').owners(rows.map(r=>nameKey(r.name)))
   rows.forEach((r,i)=>{r.guest=r.device!==owners[i];delete r.device})
   return Response.json(list,{headers})
 }
 if(pathname==='/scores/forget')await table.forget(sent.key)
 else if(!Array.isArray(sent.games))return new Response('Bad request',{status:400,headers})
 else if(!await table.add(sent.key,sent.games,request.headers.get('CF-Connecting-IP')??''))return new Response('Too many',{status:429,headers})
 return Response.json(true,{headers})
}
