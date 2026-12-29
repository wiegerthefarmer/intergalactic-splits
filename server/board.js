// The online leaderboard. One Durable Object keeps a line per bowler and mode, and
// a line per player and arcade game.
// A device is known by a secret it made up, which is never sent to anyone else.
import {DurableObject} from 'cloudflare:workers'
import {modes,scores} from '../game/modes.js'
import {highs} from '../game/highs.js'
import {nameKey} from './clean.js'
import {rude} from '../game/names.js'

const hour=60*60*1000,shown=50,places=10,names=40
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
     CREATE TABLE IF NOT EXISTS seen(device TEXT,game TEXT,PRIMARY KEY(device,game)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS arcade(device TEXT,id TEXT,game TEXT,name TEXT,best INTEGER,at INTEGER,PRIMARY KEY(device,id,game)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS highs ON arcade(game,best DESC,at)`)
   this.busy=new Map();this.since=Date.now()
 }
 // Keeps one address from flooding the board.
 allow(from){
   if(Date.now()-this.since>hour){this.busy.clear();this.since=Date.now()}
   const n=(this.busy.get(from)??0)+1
   this.busy.set(from,n)
   return n<=120
 }
 // Whether a score was made before the bowler started a fresh card.
 stale(device,id,generation){
   const reset=this.sql.exec('SELECT generation FROM fresh WHERE device=? AND id=?',device,id).toArray()[0]
   return !!reset&&(!Number.isSafeInteger(generation)||generation<reset.generation)
 }
 add(device,games,from){
   if(!this.allow(from))return false
   for(const g of games.slice(0,20)){
     const index=modes.findIndex(m=>m.name===g?.mode),name=text(g?.name,12),game=text(g?.id,80)
     const score=index<0||!name||!game?null:finalScore(g.frames,modes[index])
     if(score===null)continue
     const id=name.toLowerCase()
     if(this.stale(device,id,g.generation))continue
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
 // Arcade scores. Returns the place in the world of each, by game.
 play(device,list,from){
   if(!this.allow(from))return false
   const ranks={}
   for(const s of list.slice(0,20)){
     const game=highs.find(h=>h.name===s?.game),name=text(s?.name,12),id=name.toLowerCase(),score=s?.score
     if(!game||!name||!Number.isInteger(score)||score<=0||score>game.most||score%game.step||this.stale(device,id,s.generation))continue
     if(!this.sql.exec('SELECT 1 FROM arcade WHERE device=? AND id=? LIMIT 1',device,id).toArray().length&&
       this.sql.exec('SELECT COUNT(DISTINCT id) n FROM arcade WHERE device=?',device).one().n>=names)continue
     this.sql.exec(`INSERT INTO arcade VALUES(?,?,?,?,?,?) ON CONFLICT DO UPDATE SET
       name=excluded.name,best=excluded.best,at=excluded.at WHERE excluded.best>best`,device,id,game.name,name,score,Date.now())
     ranks[game.name]=this.place(game.name,score)
   }
   return ranks
 }
 place(game,score){return this.sql.exec('SELECT COUNT(*) n FROM arcade WHERE game=? AND best>?',game,score).one().n+1}
 // The best of every arcade game, and where this device stands.
 tops(device){
   return highs.map(({name:game})=>{
     const top=this.sql.exec('SELECT device,name,best,device=? you FROM arcade WHERE game=? ORDER BY best DESC,at LIMIT ?',device,game,places).toArray()
     const mine=this.sql.exec('SELECT name,best FROM arcade WHERE device=? AND game=? ORDER BY best DESC LIMIT 1',device,game).toArray()[0]
     return {game,top,mine:mine?{...mine,place:this.place(game,mine.best)}:null}
   })
 }
 // Internal RPC from the authenticated club. No device-wide deletion.
 resetBowler(device,name,generation){
   const id=name.trim().toLowerCase()
   this.sql.exec('INSERT OR REPLACE INTO fresh VALUES(?,?,?)',device,id,generation)
   for(const table of ['bowlers','arcade'])this.sql.exec(`DELETE FROM ${table} WHERE device=? AND id=?`,device,id)
 }
 forget(device){for(const table of ['bowlers','arcade'])this.sql.exec(`DELETE FROM ${table} WHERE device=?`,device)}
 // Two devices now belong to one person, so their lines become one.
 join(from,to){
   if(from===to)return
   this.sql.exec(`INSERT INTO bowlers SELECT ?,id,mode,name,games,sum,best FROM bowlers WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     games=games+excluded.games,sum=sum+excluded.sum,best=max(best,excluded.best)`,to,from,to)
   this.sql.exec(`INSERT INTO arcade SELECT ?,id,game,name,best,at FROM arcade WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     name=excluded.name,best=excluded.best,at=excluded.at WHERE excluded.best>best`,to,from,to)
   this.sql.exec('INSERT OR IGNORE INTO seen SELECT ?,game FROM seen WHERE device=?',to,from)
   for(const table of ['bowlers','arcade','seen'])this.sql.exec(`DELETE FROM ${table} WHERE device=?`,from)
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
 if(request.method!=='POST'||!['/leaderboard','/scores','/scores/forget','/arcade','/arcade/top'].includes(pathname))return
 // Test copies of the game may look, but not add scores.
 if(['/scores','/arcade'].includes(pathname)&&request.headers.get('Origin')!=='https://wiegerthefarmer.github.io')return new Response('Not allowed',{status:403,headers})
 const body=await request.text()
 let sent
 try{if(body.length<20000)sent=JSON.parse(body)}catch{}
 if(!/^[0-9a-f]{32}$/.test(sent?.key))return new Response('Bad request',{status:400,headers})
 const table=env.BOARD.getByName('everyone')
 if(pathname==='/leaderboard'||pathname==='/arcade/top'){
   // Anyone without the bowling card that owns the name is a guest. Device keys stay here.
   const list=await(pathname==='/arcade/top'?table.tops(sent.key):table.list(sent.key)),rows=list.flatMap(m=>m.top),owners=await env.CLUB.getByName('everyone').owners(rows.map(r=>nameKey(r.name)))
   rows.forEach((r,i)=>{r.guest=r.device!==owners[i];delete r.device;if(rude(r.name))r.name='Bowler'})
   return Response.json(list,{headers})
 }
 const from=request.headers.get('CF-Connecting-IP')??'',list=pathname==='/arcade'?sent.scores:sent.games
 let done=true
 if(pathname==='/scores/forget')await table.forget(sent.key)
 else if(!Array.isArray(list))return new Response('Bad request',{status:400,headers})
 else done=pathname==='/arcade'?await table.play(sent.key,list,from):await table.add(sent.key,list,from)
 return done?Response.json(done,{headers}):new Response('Too many',{status:429,headers})
}
