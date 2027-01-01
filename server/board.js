import {weekOf,dayNumber} from '../game/clock.js'
// The online leaderboard. One Durable Object keeps a line per bowler and mode, and
// a line per player and arcade game, and a line per bowler and ranked season.
// A device is known by a secret it made up, which is never sent to anyone else.
import {DurableObject} from 'cloudflare:workers'
import {modes,scores,slotOf} from '../game/modes.js'
import {highs} from '../game/highs.js'
import {seasonAt,endOf,grace,better,counted,ratingOf,seasonMode} from '../game/season.js'
import {oilAt} from '../game/oil.js'
import {plausible,bowlAgain} from './replay.js'
import {nameKey,cleanLook} from './clean.js'
import {rude,nameLimit} from '../game/names.js'
import {steps,kinds} from '../game/counts.js'

const hour=60*60*1000,day=24*hour,shown=50,places=10,names=40,prizes=3
// The games of this many bowlers at the top of a season are bowled again.
const checked=10
// The order SQLite puts text in, near enough for names and ids.
const order=(a,b)=>a<b?-1:a>b?1:0
// A week's best scores with the games behind them.
const weekLines='SELECT device,id,name,best,look,games,sum FROM weekly LEFT JOIN weekTotals USING(week,device,id,mode) WHERE week=? AND mode=?'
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
     CREATE TABLE IF NOT EXISTS weekly(week INTEGER,device TEXT,id TEXT,mode INTEGER,name TEXT,best INTEGER,look TEXT,PRIMARY KEY(week,device,id,mode)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS weekTotals(week INTEGER,device TEXT,id TEXT,mode INTEGER,games INTEGER,sum INTEGER,PRIMARY KEY(week,device,id,mode)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS podium ON weekly(week,mode,best DESC);
     CREATE TABLE IF NOT EXISTS medals(week INTEGER,device TEXT,id TEXT,mode INTEGER,name TEXT,best INTEGER,look TEXT,place INTEGER,PRIMARY KEY(week,device,id,mode)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS activity(season INTEGER,device TEXT,id TEXT,day INTEGER,games INTEGER,PRIMARY KEY(season,device,id,day)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS fresh(device TEXT,id TEXT,generation INTEGER,PRIMARY KEY(device,id)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS ranks ON bowlers(mode,best DESC);
     CREATE TABLE IF NOT EXISTS seen(device TEXT,game TEXT,PRIMARY KEY(device,game)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS arcade(device TEXT,id TEXT,game TEXT,name TEXT,best INTEGER,at INTEGER,PRIMARY KEY(device,id,game)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS highs ON arcade(game,best DESC,at);
     CREATE TABLE IF NOT EXISTS seasons(season INTEGER,device TEXT,id TEXT,name TEXT,games INTEGER,best TEXT,total INTEGER,at INTEGER,look TEXT,PRIMARY KEY(season,device,id)) WITHOUT ROWID;
     CREATE INDEX IF NOT EXISTS ratings ON seasons(season,total DESC,at);
     CREATE TABLE IF NOT EXISTS winners(season INTEGER,device TEXT,id TEXT,name TEXT,place INTEGER,total INTEGER,at INTEGER,look TEXT,PRIMARY KEY(season,device,id)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS closed(season INTEGER PRIMARY KEY);
     CREATE TABLE IF NOT EXISTS proofs(season INTEGER,device TEXT,id TEXT,game TEXT,score INTEGER,frames TEXT,lane TEXT,fair INTEGER,PRIMARY KEY(season,device,id,game)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS counts(day TEXT,mode TEXT,kind TEXT,step TEXT,n INTEGER,PRIMARY KEY(day,mode,kind,step)) WITHOUT ROWID;
     CREATE TABLE IF NOT EXISTS feedback(at INTEGER,text TEXT,about TEXT)`)
   // The best score without Assist, for lines from after it came. In older ones it is `best`.
   if(!this.sql.exec('PRAGMA table_info(bowlers)').toArray().some(c=>c.name==='clean'))this.sql.exec('ALTER TABLE bowlers ADD COLUMN clean INTEGER')
   this.busy=new Map();this.since=Date.now()
   this.forgetRows()
 }
 // Everyone's lines, kept in memory so that looking at a board does not read them all
 // again. Every row read counts against the daily limit. A finished game updates only
 // its own line. Bigger changes drop the lot, and the next look reads it afresh.
 forgetRows(){this.kept=new Map()}
 rows(kind,part,query,...values){
   const slot=kind+' '+part
   let found=this.kept.get(slot)
   if(!found){
     found={lines:new Map(this.sql.exec(query,...values).toArray().map(r=>[r.device+' '+r.id,r])),sorted:null}
     this.kept.set(slot,found)
   }
   return found
 }
 touch(kind,part,query,...values){
   const found=this.kept.get(kind+' '+part)
   if(!found)return
   for(const r of this.sql.exec(query,...values).toArray())found.lines.set(r.device+' '+r.id,r)
   found.sorted=null
 }
 // The lines in order, each with its place. Equal scores share one.
 ordered(found,score,order){
   if(!found.sorted){
     const list=[...found.lines.values()].sort(order)
     let place=0
     found.sorted=list.map((r,i)=>{if(!i||r[score]!==list[i-1][score])place=i+1;return {...r,place}})
   }
   return found.sorted
 }
 // Keeps one address from flooding the board.
 allow(from){
   if(Date.now()-this.since>hour){this.busy.clear();this.since=Date.now()}
   const n=(this.busy.get(from)??0)+1
   this.busy.set(from,n)
   return n<=120
 }
 // How far games get, as one number per UTC day. Nothing here says who played.
 count({mode,kind,steps:list},from){
   if(!this.allow('counts '+from))return false
   const day=new Date().toISOString().slice(0,10)
   for(const step of new Set(list))this.sql.exec('INSERT INTO counts VALUES(?,?,?,?,1) ON CONFLICT DO UPDATE SET n=n+1',day,mode,kind,step)
   return true
 }
 // What players write to the maker of the game. Ten a day from one address is plenty, and only
 // the latest stay. Nothing here says who wrote it.
 note({text:words,about},from){
   const today=Math.floor(Date.now()/day)
   if(this.noted?.day!==today)this.noted={day:today,from:new Map(),all:0}
   const n=(this.noted.from.get(from)??0)+1
   if(n>10||this.noted.all>=500)return false
   this.noted.from.set(from,n);this.noted.all++
   this.sql.exec('INSERT INTO feedback VALUES(?,?,?)',Date.now(),words,about)
   this.sql.exec('DELETE FROM feedback WHERE rowid NOT IN (SELECT rowid FROM feedback ORDER BY rowid DESC LIMIT 2000)')
   return true
 }
 notes(){return this.sql.exec('SELECT at,text,about FROM feedback ORDER BY at DESC LIMIT 300').toArray()}
 counts(){return this.sql.exec('SELECT * FROM counts WHERE day>=? ORDER BY day,mode,kind,step',new Date(Date.now()-90*day).toISOString().slice(0,10)).toArray()}
 // Whether a score was made before the bowler started a fresh card.
 stale(device,id,generation){
   const reset=this.sql.exec('SELECT generation FROM fresh WHERE device=? AND id=?',device,id).toArray()[0]
   return !!reset&&(!Number.isSafeInteger(generation)||generation<reset.generation)
 }
 // Games with Assist count like all others, but a best score from one gets a *.
 add(device,games,from,assisted=false){
   if(!this.allow(from))return false
   const week=weekOf()
   this.finishWeeks(week)
   for(const g of games.slice(0,20)){
     const index=modes.findIndex(m=>m.name===g?.mode),name=text(g?.name,nameLimit),game=text(g?.id,80)
     const score=index<0||!name||!game?null:finalScore(g.frames,modes[index])
     if(score===null)continue
     // An old page still plays the old rules of a mode that has changed since.
     if(modes[index].slot!==undefined&&g.slot!==modes[index].slot)continue
     const slot=slotOf(index)
     const id=name.toLowerCase()
     if(this.stale(device,id,g.generation))continue
     // A device can hold only so many names.
     if(!this.sql.exec('SELECT 1 FROM bowlers WHERE device=? AND id=? LIMIT 1',device,id).toArray().length&&
       this.sql.exec('SELECT COUNT(DISTINCT id) n FROM bowlers WHERE device=?',device).one().n>=names)continue
     // A game sent twice counts once.
     if(this.sql.exec('SELECT 1 FROM seen WHERE device=? AND game=?',device,game).toArray().length)continue
     this.sql.exec('INSERT INTO seen VALUES(?,?)',device,game)
     this.sql.exec(`INSERT INTO bowlers VALUES(?,?,?,?,1,?,?,?) ON CONFLICT DO UPDATE SET
       name=excluded.name,games=games+1,sum=sum+excluded.sum,best=max(best,excluded.best),clean=max(COALESCE(clean,best),excluded.clean)`,device,id,slot,name,score,score,assisted?0:score)
     this.touch('bowlers',slot,'SELECT * FROM bowlers WHERE device=? AND id=? AND mode=?',device,id,slot)
     // Only the open week accepts scores. Offline games never move into a later week.
     const age=Number.isFinite(g.age)?Math.max(0,g.age):0
     if(age<8*day&&weekOf(Date.now()-age)===week){
       this.sql.exec(`INSERT INTO weekTotals VALUES(?,?,?,?,1,?) ON CONFLICT DO UPDATE SET
         games=games+1,sum=sum+excluded.sum`,week,device,id,slot,score)
       this.sql.exec(`INSERT INTO weekly VALUES(?,?,?,?,?,?,?) ON CONFLICT DO UPDATE SET
         best=excluded.best,look=excluded.look,name=excluded.name WHERE excluded.best>best`,week,device,id,slot,name,score,JSON.stringify(cleanLook(g.look)))
       this.touch('weekly',slot,weekLines+' AND device=? AND id=?',week,slot,device,id)
     }
     if(g.mode===seasonMode&&g.lane&&!assisted&&age<35*day)this.rate(device,id,name,score,age,JSON.stringify(cleanLook(g.look)),game,g)
   }
   return true
 }
 // Counts a game for the season it was finished in. The device says how long ago
 // that was, because its clock may be wrong. A season closes two days after its end.
 // Only games on Pro lanes come with their throws, and only those are ranked.
 rate(device,id,name,score,age,look,game,{frames,lane}){
   this.settle()
   const now=Date.now(),season=seasonAt(now-age)
   if(!season||now>=endOf(season)+grace)return
   // A game can be put down and finished after the oil has changed.
   if(!plausible(frames,lane)||![0,8*day].some(ago=>oilAt(now-age-ago).name===lane.oil))return
   this.sql.exec('INSERT INTO activity VALUES(?,?,?,?,1) ON CONFLICT DO UPDATE SET games=games+1',season,device,id,dayNumber(now-age))
   const old=this.sql.exec('SELECT total,at FROM seasons WHERE season=? AND device=? AND id=?',season,device,id).toArray()[0]
   this.sql.exec('INSERT OR REPLACE INTO proofs VALUES(?,?,?,?,?,?,?,0)',season,device,id,game,score,JSON.stringify(frames),JSON.stringify({oil:lane.oil,throws:lane.throws}))
   const {kept,total}=this.tally(season,device,id)
   this.sql.exec(`INSERT INTO seasons VALUES(?,?,?,?,1,?,?,?,?) ON CONFLICT DO UPDATE SET
     name=excluded.name,games=games+1,best=excluded.best,total=excluded.total,at=excluded.at,look=excluded.look`,season,device,id,name,JSON.stringify(kept),total,old?.total===total?old.at:now,look)
   this.touch('season',season,'SELECT * FROM seasons WHERE season=? AND device=? AND id=?',season,device,id)
   if(this.unchecked(season))this.wake()
 }
 // A bowler's best few games of a season. The others are not needed anymore.
 tally(season,device,id){
   const games=this.sql.exec('SELECT game,score FROM proofs WHERE season=? AND device=? AND id=? ORDER BY score DESC,fair DESC,game',season,device,id).toArray()
   for(const g of games.slice(counted))this.sql.exec('DELETE FROM proofs WHERE season=? AND device=? AND id=? AND game=?',season,device,id,g.game)
   return better([],...games.map(g=>g.score))
 }
 // The total at a place from the top, so only the lines above it have to be read.
 mark(season,place){return this.sql.exec('SELECT total FROM seasons WHERE season=? AND total>=0 ORDER BY total DESC LIMIT 1 OFFSET ?',season,place-1).toArray()[0]?.total??0}
 // The next game near the top of a season that nobody has bowled again yet.
 unchecked(season){
   return this.sql.exec(`SELECT p.* FROM seasons s CROSS JOIN proofs p ON p.season=s.season AND p.device=s.device AND p.id=s.id
     WHERE s.season=? AND s.total>=? AND p.fair=0 LIMIT 1`,season,this.mark(season,checked)).toArray()[0]
 }
 wake(){
   if(this.waking)return
   this.waking=true;this.ctx.storage.setAlarm(Date.now()+500)
 }
 // Bowls one game again and comes back for the next, because each takes about a second.
 // A game that cannot be real stops counting.
 async alarm(){
   this.waking=false
   let g
   for(let s=this.closed()+1;!g&&s<=seasonAt(Date.now());s++)g=this.unchecked(s)
   if(!g){this.settle();return}
   let fair=true
   try{
     const bowling=bowlAgain(JSON.parse(g.frames),JSON.parse(g.lane))
     let r=bowling.next()
     for(let n=1;!r.done;n++){
       // Let the others in between.
       if(n%8===0)await new Promise(next=>setTimeout(next))
       r=bowling.next()
     }
     fair=r.value.fair
   }catch(e){console.error(e);this.waking=true;this.ctx.storage.setAlarm(Date.now()+60000);return}
   if(fair)this.sql.exec('UPDATE proofs SET fair=1 WHERE season=? AND device=? AND id=? AND game=?',g.season,g.device,g.id,g.game)
   else{
     this.sql.exec('DELETE FROM proofs WHERE season=? AND device=? AND id=? AND game=?',g.season,g.device,g.id,g.game)
     const {kept,total}=this.tally(g.season,g.device,g.id)
     this.sql.exec('UPDATE seasons SET best=?,total=? WHERE season=? AND device=? AND id=?',JSON.stringify(kept),total,g.season,g.device,g.id)
     this.touch('season',g.season,'SELECT * FROM seasons WHERE season=? AND device=? AND id=?',g.season,g.device,g.id)
   }
   this.wake()
 }
 // The three best places of a season, and everybody who shares one.
 leading(season){
   return this.sql.exec('SELECT * FROM (SELECT season,device,id,name,total,at,look,rank() OVER (ORDER BY total DESC) place FROM seasons WHERE season=? AND total>=?) WHERE place<=3 ORDER BY place,at,id',season,this.mark(season,prizes)).toArray()
     .map((r,_,all)=>({...r,place:all.findIndex(o=>o.total===r.total)+1})).filter(r=>r.place<=prizes)
 }
 // Once a season is closed its winners are written down. Nobody moves up later when
 // somebody ahead of them starts over or stops sharing.
 settle(){
   for(let s=this.closed()+1;s<seasonAt(Date.now())&&Date.now()>=endOf(s)+grace;s++){
     // No prizes until the games at the top have been bowled again.
     if(this.unchecked(s)){this.wake();break}
     for(const r of this.leading(s))this.sql.exec('INSERT OR REPLACE INTO winners VALUES(?,?,?,?,?,?,?,?)',s,r.device,r.id,r.name,r.place,r.total,r.at,r.look)
     this.sql.exec('INSERT INTO closed VALUES(?)',s)
     this.sql.exec('DELETE FROM proofs WHERE season=?',s)
     this.sql.exec('DELETE FROM activity WHERE season<=?',s-12)
   }
   return this.closed()
 }
 closed(){return this.sql.exec('SELECT COALESCE(MAX(season),0) n FROM closed').one().n}
 // The top of each of the last twelve seasons, newest first. Right after a season
 // late games can still change it, so it is not final yet.
 champions(device,current,closed){
   const list=[]
   for(let s=current-1;s>0&&s>=current-12;s--){
     const final=s<=closed,rows=final?this.sql.exec('SELECT * FROM winners WHERE season=? ORDER BY place,at,id',s).toArray():this.leading(s)
     if(rows.length)list.push({season:s,final,top:rows.map(r=>({device:r.device,name:r.name,place:r.place,rating:ratingOf(r.total),look:JSON.parse(r.look??'{}'),you:+(r.device===device)}))})
   }
   return list
 }
 // One season's ranking and this device's own bowlers. Without five games they have no place yet.
 season(device,asked){
   const now=Date.now(),current=seasonAt(now),season=Number.isInteger(asked)&&asked>0?Math.min(asked,current):current,closed=this.settle()
   const found=this.rows('season',season,'SELECT * FROM seasons WHERE season=?',season)
   const all=this.ordered(found,'total',(a,b)=>b.total-a.total||a.at-b.at||order(a.id,b.id)||order(a.device,b.device))
   const line=r=>({name:r.name,games:r.games,rating:r.total<0?null:ratingOf(r.total),place:r.total<0?null:r.place})
   const top=all.slice(0,shown).filter(r=>r.total>=0).map(r=>({device:r.device,you:+(r.device===device),...line(r)}))
   const mine=all.filter(r=>r.device===device).sort((a,b)=>b.total-a.total||b.games-a.games||order(a.id,b.id)).map(r=>({...line(r),scores:JSON.parse(r.best)}))
   if(!found.sums||found.sorted!==found.sums.of){
     const done=all.filter(r=>r.total>=0),spread=new Map()
     for(const r of done){const n=Math.round(r.total/5);spread.set(n,(spread.get(n)??0)+1)}
     found.sums={of:found.sorted,stats:{entrants:all.length,qualified:done.length,continued:done.filter(r=>r.games>5).length,games:all.reduce((n,r)=>n+r.games,0)},
       distribution:[...spread].sort((a,b)=>a[0]-b[0]).map(([rating,players])=>({rating,players}))}
   }
   const {stats,distribution}=found.sums
   // How often people come back can be ten minutes old.
   if(!found.weeks||now-found.weeksAt>10*60*1000){
     found.weeksAt=now
     found.weeks=this.sql.exec(`WITH active AS (
     SELECT device,id,CAST((day-4)/7 AS INTEGER) week,sum(games) games FROM activity WHERE season=? GROUP BY device,id,week
   ), visits AS (SELECT *,min(week) OVER(PARTITION BY device,id) firstWeek FROM active)
   SELECT week,count(*) players,sum(week>firstWeek) returningPlayers,sum(games) games FROM visits GROUP BY week ORDER BY week`,season).toArray()
   }
   const weeks=found.weeks
   const ribbons=this.sql.exec('SELECT season,name,total FROM seasons WHERE device=? AND season<=? AND total>=0 ORDER BY season DESC',device,closed).toArray().map(({total,...r})=>({...r,rating:ratingOf(total)}))
   return {season,current,closed,ribbons,left:endOf(season)-now,bowlers:stats.entrants,games:stats.games,stats:{...stats,weeks,distribution},top,mine,
     champions:this.champions(device,current,closed),won:this.sql.exec('SELECT season,name,place FROM winners WHERE device=? ORDER BY season',device).toArray()}
 }
 // Arcade scores. Returns the place in the world of each, by game.
 play(device,list,from){
   if(!this.allow(from))return false
   const ranks={}
   for(const s of list.slice(0,20)){
     const game=highs.find(h=>h.name===s?.game),name=text(s?.name,nameLimit),id=name.toLowerCase(),score=s?.score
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
   this.forgetRows()
   this.finishWeeks()
   this.settle()
   const id=name.trim().toLowerCase()
   this.sql.exec('INSERT OR REPLACE INTO fresh VALUES(?,?,?)',device,id,generation)
   for(const table of ['bowlers','arcade','seasons','winners','proofs','weekly','weekTotals','activity','medals'])this.sql.exec(`DELETE FROM ${table} WHERE device=? AND id=?`,device,id)
 }
 renameGuest(device,was,now,from){return this.allow(from)&&(this.rename(device,was,now),true)}
 // A card with a new name takes its lines along. Internal RPC from the club.
 rename(device,from,to){
   this.forgetRows()
   this.finishWeeks()
   const a=from.trim().toLowerCase(),b=to.trim().toLowerCase()
   this.settle()
   if(a!==b){
     this.sql.exec('INSERT INTO medals SELECT week,device,?,mode,name,best,look,place FROM medals WHERE device=? AND id=? ON CONFLICT DO UPDATE SET best=excluded.best,place=excluded.place,look=excluded.look WHERE excluded.best>best',b,device,a)
     this.sql.exec(`INSERT INTO weekTotals SELECT week,device,?,mode,games,sum FROM weekTotals WHERE device=? AND id=?
       ON CONFLICT DO UPDATE SET games=games+excluded.games,sum=sum+excluded.sum`,b,device,a)
     this.sql.exec('INSERT INTO weekly SELECT week,device,?,mode,name,best,look FROM weekly WHERE device=? AND id=? ON CONFLICT DO UPDATE SET best=excluded.best,look=excluded.look WHERE excluded.best>best',b,device,a)
     this.sql.exec('INSERT INTO activity SELECT season,device,?,day,games FROM activity WHERE device=? AND id=? ON CONFLICT DO UPDATE SET games=games+excluded.games',b,device,a)
     this.sql.exec(`INSERT INTO bowlers SELECT device,?,mode,name,games,sum,best,COALESCE(clean,best) FROM bowlers WHERE device=? AND id=? ON CONFLICT DO UPDATE SET
       games=games+excluded.games,sum=sum+excluded.sum,best=max(best,excluded.best),clean=max(COALESCE(clean,best),excluded.clean)`,b,device,a)
     this.sql.exec(`INSERT INTO arcade SELECT device,?,game,name,best,at FROM arcade WHERE device=? AND id=? ON CONFLICT DO UPDATE SET
       best=excluded.best,at=excluded.at WHERE excluded.best>best`,b,device,a)
     this.sql.exec('INSERT OR IGNORE INTO proofs SELECT season,device,?,game,score,frames,lane,fair FROM proofs WHERE device=? AND id=?',b,device,a)
     for(const r of this.sql.exec('SELECT * FROM seasons WHERE device=? AND id=?',device,a).toArray()){
       const old=this.sql.exec('SELECT * FROM seasons WHERE season=? AND device=? AND id=?',r.season,device,b).toArray()[0]
       // The games of a closed season are gone, so its totals stay as they were.
       const {kept,total}=old&&r.season>this.closed()?this.tally(r.season,device,b):{kept:JSON.parse((old?.total>r.total?old:r).best),total:Math.max(r.total,old?.total??r.total)}
       this.sql.exec('INSERT OR REPLACE INTO seasons VALUES(?,?,?,?,?,?,?,?,?)',r.season,device,b,to,r.games+(old?.games??0),JSON.stringify(kept),total,Math.max(r.at,old?.at??0),r.look)
     }
     this.sql.exec(`INSERT INTO winners SELECT season,device,?,name,place,total,at,look FROM winners WHERE device=? AND id=? ON CONFLICT DO UPDATE SET
       place=excluded.place,total=excluded.total,at=excluded.at,look=excluded.look WHERE excluded.place<place`,b,device,a)
     // The last fresh start belongs to the card, not to whoever had the new name before.
     this.sql.exec('DELETE FROM fresh WHERE device=? AND id=?',device,b)
     this.sql.exec('INSERT INTO fresh SELECT device,?,generation FROM fresh WHERE device=? AND id=?',b,device,a)
     for(const table of ['bowlers','arcade','seasons','winners','proofs','weekly','weekTotals','activity','medals'])this.sql.exec(`DELETE FROM ${table} WHERE device=? AND id=?`,device,a)
   }
   for(const table of ['bowlers','arcade','seasons','winners','weekly','medals'])this.sql.exec(`UPDATE ${table} SET name=? WHERE device=? AND id=?`,to,device,b)
 }
 forget(device){
   this.forgetRows()
   this.finishWeeks()
   this.settle();for(const table of ['bowlers','arcade','seasons','winners','proofs','weekly','weekTotals','activity','medals'])this.sql.exec(`DELETE FROM ${table} WHERE device=?`,device)}
 // Two devices now belong to one person, so their lines become one.
 join(from,to){
   this.forgetRows()
   this.finishWeeks()
   if(from===to)return
   this.settle()
   this.sql.exec('INSERT INTO medals SELECT week,?,id,mode,name,best,look,place FROM medals WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET best=excluded.best,place=excluded.place,look=excluded.look WHERE excluded.best>best',to,from,to)
   this.sql.exec(`INSERT INTO weekTotals SELECT week,?,id,mode,games,sum FROM weekTotals WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?)
     ON CONFLICT DO UPDATE SET games=games+excluded.games,sum=sum+excluded.sum`,to,from,to)
   this.sql.exec('INSERT INTO weekly SELECT week,?,id,mode,name,best,look FROM weekly WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET best=excluded.best,look=excluded.look WHERE excluded.best>best',to,from,to)
   this.sql.exec('INSERT INTO activity SELECT season,?,id,day,games FROM activity WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET games=games+excluded.games',to,from,to)
   this.sql.exec(`INSERT INTO bowlers SELECT ?,id,mode,name,games,sum,best,COALESCE(clean,best) FROM bowlers WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     games=games+excluded.games,sum=sum+excluded.sum,best=max(best,excluded.best),clean=max(COALESCE(clean,best),excluded.clean)`,to,from,to)
   this.sql.exec(`INSERT INTO arcade SELECT ?,id,game,name,best,at FROM arcade WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     name=excluded.name,best=excluded.best,at=excluded.at WHERE excluded.best>best`,to,from,to)
   this.sql.exec('INSERT OR IGNORE INTO proofs SELECT season,?,id,game,score,frames,lane,fair FROM proofs WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?)',to,from,to)
   for(const r of this.sql.exec('SELECT * FROM seasons WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?)',from,to).toArray()){
     const old=this.sql.exec('SELECT * FROM seasons WHERE season=? AND device=? AND id=?',r.season,to,r.id).toArray()[0]
     const {kept,total}=this.tally(r.season,to,r.id)
     this.sql.exec('INSERT OR REPLACE INTO seasons VALUES(?,?,?,?,?,?,?,?,?)',r.season,to,r.id,old?.name??r.name,r.games+(old?.games??0),JSON.stringify(kept),total,Math.max(r.at,old?.at??0),old?.look??r.look)
   }
   // A prize stays won, and the better place of the two counts.
   this.sql.exec(`INSERT INTO winners SELECT season,?,id,name,place,total,at,look FROM winners WHERE device=? AND id NOT IN (SELECT id FROM fresh WHERE device=?) ON CONFLICT DO UPDATE SET
     place=excluded.place,total=excluded.total,at=excluded.at,look=excluded.look WHERE excluded.place<place`,to,from,to)
   this.sql.exec('INSERT OR IGNORE INTO seen SELECT ?,game FROM seen WHERE device=?',to,from)
   for(const table of ['bowlers','arcade','seen','seasons','winners','proofs','weekly','weekTotals','activity','medals'])this.sql.exec(`DELETE FROM ${table} WHERE device=?`,from)
 }
 // Freeze the podium before a new week or any changes to a card.
 finishWeeks(week=weekOf()){
   if(week===this.lastWeek)return
   this.forgetRows()
   // The switch on the sign covers only this week and last week. Even a quiet
   // week must retire old counts and portraits on the next visit.
   this.sql.exec('DELETE FROM weekTotals WHERE week<?',week-1)
   this.sql.exec("UPDATE medals SET look='{}' WHERE week<? AND look!='{}'",week-1)
   this.sql.exec(`INSERT OR IGNORE INTO medals SELECT * FROM (
     SELECT week,device,id,mode,name,best,CASE WHEN week=? THEN look ELSE '{}' END,
       rank() OVER (PARTITION BY week,mode ORDER BY best DESC) place FROM weekly WHERE week<?
   ) WHERE place<=3`,week-1,week)
   this.sql.exec('DELETE FROM weekly WHERE week<?',week)
   this.lastWeek=week
 }
 list(device,name=''){
   const week=weekOf(),id=text(name,nameLimit).toLowerCase()
   this.finishWeeks(week)
   return modes.map((_,i)=>{
     const mode=slotOf(i)
     const all=this.ordered(this.rows('bowlers',mode,'SELECT * FROM bowlers WHERE mode=?',mode),'best',
       (a,b)=>b.best-a.best||b.sum/b.games-a.sum/a.games||order(a.id,b.id)||order(a.device,b.device))
     const row=r=>({device:r.device,name:r.name,games:r.games,sum:r.sum,best:r.best,clean:r.clean??r.best,you:+(r.device===device)})
     const at=id?all.findIndex(r=>r.device===device&&r.id===id):-1
     const thisWeek=this.ordered(this.rows('weekly',mode,weekLines,week,mode),'best',(a,b)=>b.best-a.best||order(a.name,b.name)||order(a.device,b.device))
     const before=this.kept.get('before '+mode)??this.lastWeeks(mode,week-1)
     const podium=list=>list.filter(r=>r.place<=3).map(r=>({device:r.device,name:r.name,best:r.best,look:JSON.parse(r.look),you:+(r.device===device),place:r.place,games:r.games,sum:r.sum}))
     const sum=list=>({bowlers:list.length,games:list.reduce((n,r)=>n+r.games,0)})
     return {...sum(all),top:all.slice(0,shown).map(row),near:at<0?[]:all.slice(Math.max(0,at-5),at+6).map(r=>({...row(r),place:r.place})),
       week,weekly:podium(thisWeek),previous:podium(before.top),weekCounts:[sum(thisWeek),before.counts],
       medals:this.sql.exec('SELECT place,count(*) wins FROM medals WHERE device=? AND id=? AND mode=? GROUP BY place ORDER BY place',device,id,mode).toArray()}
   })
 }
 // Last week is over, so its podium and totals only have to be read once.
 lastWeeks(mode,week){
   const found={top:this.sql.exec(`SELECT device,name,best,look,place,games,sum FROM medals LEFT JOIN weekTotals USING(week,device,id,mode)
     WHERE week=? AND mode=? AND place<=3 ORDER BY place,name,device`,week,mode).toArray(),
     counts:this.sql.exec('SELECT COUNT(*) bowlers,COALESCE(SUM(games),0) games FROM weekTotals WHERE week=? AND mode=?',week,mode).one()}
   this.kept.set('before '+mode,found)
   return found
 }
}
// Handles the leaderboard's requests, or returns nothing for any other path.
export async function board(request,env,pathname,headers){
 if(request.method!=='POST'||!['/feedback','/feedback/read','/counts','/counts/read','/leaderboard','/scores','/scores/assisted','/scores/forget','/scores/rename','/arcade','/arcade/top','/season'].includes(pathname))return
 // Test copies of the game may look, but not add scores.
 if(['/feedback','/counts','/scores','/scores/assisted','/scores/rename','/arcade'].includes(pathname)&&request.headers.get('Origin')!=='https://wiegerthefarmer.github.io')return new Response('Not allowed',{status:403,headers})
 const body=await request.text()
 let sent
 try{if(body.length<40000)sent=JSON.parse(body)}catch{}
 if(pathname==='/feedback'){
   const words=text(sent?.text,1000)
   if(!words)return new Response('Bad request',{status:400,headers})
   const done=await env.BOARD.getByName('everyone').note({text:words,about:text(sent.about,300)},request.headers.get('CF-Connecting-IP')??'')
   return done?Response.json(true,{headers}):new Response('Too many',{status:429,headers})
 }
 // Only for whoever holds the key, and for nobody while there is none.
 if(pathname==='/feedback/read'){
   if(!env.FEEDBACK_KEY||sent?.key!==env.FEEDBACK_KEY)return new Response('Not allowed',{status:403,headers})
   return Response.json(await env.BOARD.getByName('everyone').notes(),{headers})
 }
 // The counts come without a device's key.
 if(pathname==='/counts/read')return Response.json(await env.BOARD.getByName('everyone').counts(),{headers})
 if(pathname==='/counts'){
   const {mode,kind,steps:list}=sent??{}
   if(!kinds.includes(kind)||!(kind==='tour'?mode==='Tour':modes.some(m=>m.name===mode))||!Array.isArray(list)||!list.length||!list.every(s=>steps.includes(s)))return new Response('Bad request',{status:400,headers})
   const done=await env.BOARD.getByName('everyone').count({mode,kind,steps:list},request.headers.get('CF-Connecting-IP')??'')
   return done?Response.json(true,{headers}):new Response('Too many',{status:429,headers})
 }
 if(!/^[0-9a-f]{32}$/.test(sent?.key))return new Response('Bad request',{status:400,headers})
 const table=env.BOARD.getByName('everyone')
 if(['/leaderboard','/arcade/top','/season'].includes(pathname)){
   // Anyone without the bowling card that owns the name is a guest. Device keys stay here.
   const list=await(pathname==='/season'?table.season(sent.key,sent.season):pathname==='/arcade/top'?table.tops(sent.key):table.list(sent.key,sent.name)),rows=[list].flat().flatMap(m=>[m,...m.champions??[]]).flatMap(m=>[...m.top,...m.near??[],...m.weekly??[],...m.previous??[]]),owners=await env.CLUB.getByName('everyone').owners(rows.map(r=>nameKey(r.name)))
   rows.forEach((r,i)=>{r.guest=r.device!==owners[i];delete r.device;if(rude(r.name))r.name='Bowler'})
   return Response.json(list,{headers})
 }
 const from=request.headers.get('CF-Connecting-IP')??'',list=pathname==='/arcade'?sent.scores:sent.games
 let done=true
 if(pathname==='/scores/forget')await table.forget(sent.key)
 else if(pathname==='/scores/rename'){
   // A device can only rename its own lines.
   const was=text(sent.from,nameLimit),now=text(sent.to,nameLimit)
   if(!was||!now||rude(now))return new Response('Bad request',{status:400,headers})
   done=await table.renameGuest(sent.key,was,now,from)
 } else if(!Array.isArray(list))return new Response('Bad request',{status:400,headers})
 else done=pathname==='/arcade'?await table.play(sent.key,list,from):await table.add(sent.key,list,from,pathname==='/scores/assisted')
 return done?Response.json(done,{headers}):new Response('Too many',{status:429,headers})
}
