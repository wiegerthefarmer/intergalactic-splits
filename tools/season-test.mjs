import {midnight,weekOf,weekLabel,dayNumber} from "../game/clock.js"
const pt=(y,m,d,h=0,min=0,s=0)=>midnight(y,m,d)+((h*60+min)*60+s)*1000
assert.equal(pt(2027,0,1),Date.UTC(2027,0,1,8))
assert.equal(pt(2027,6,1),Date.UTC(2027,6,1,7))
assert.match(weekLabel(weekOf(pt(2027,0,1))),/Dec 28, 2026.*Jan 3, 2027/)
assert.match(weekLabel(weekOf(pt(2027,0,4))),/Jan 4.*10, 2027/)
for(const [m,d,h] of [[2,14,23],[10,7,25]]){const end=pt(2027,m,d+1);assert.equal(end-pt(2027,m,d),h*3600000);assert.equal(dayNumber(end)-dayNumber(end-1),1);assert.equal(weekOf(end)-weekOf(end-1),1)}
// Ranked seasons, against the Worker's own SQL. Run with node --experimental-sqlite.
import {DatabaseSync} from 'node:sqlite'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
registerHooks({resolve(url,context,next){
 if(url==='cloudflare:workers')return {shortCircuit:true,url:'data:text/javascript,export class DurableObject { constructor(ctx,env){this.ctx=ctx;this.env=env} }'}
 return next(url,context)
}})
const {Board,board:handle}=await import('../server/board.js'),{seasonAt,startOf,endOf,tierOf}=await import('../game/season.js')
const {oils,oilAt,oilUntil,gripOf,oiled,allowFor,houseOil,proof}=await import('../game/oil.js'),{release,levels}=await import('../game/throw.js')
const {curve,plain}=await import('../game/shots.js'),{freshRack}=await import('../game/physics.js'),{bowlQuietly}=await import('../game/unseen.js'),{plausible,bowlAgain}=await import('../server/replay.js')
function fresh(){
 const db=new DatabaseSync(':memory:')
 return new Board({storage:{setAlarm(at){alarms.push(at)},sql:{exec(query,...args){
   if(!args.length&&query.includes('CREATE TABLE'))return db.exec(query)
   const rows=db.prepare(query).all(...args)
   return {toArray:()=>rows,one:()=>rows[0]}
 }}}},{})
}
const alarms=[],hour=3600000,day=24*hour,a='a'.repeat(32),b='b'.repeat(32)
let now=pt(2026,11,31,23,59);Date.now=()=>now
let n=0
// Ten open frames of the same pins: 10 to 90 points in steps of ten.
// The throws are possible ones, but nobody has bowled them.
const lane=(frames,oil=oilAt(now),hook=0)=>({oil:oil.name,throws:frames.flatMap((f,i)=>f.map(()=>proof({offset:0,aim:0,spin:hook,pace:9.75,snap:0,loft:0,whirl:0,granny:false,wobble:oiled(release({level:levels.pro}),{oil,frame:i+1,hook,offset:0,at:0})})))})
const game=(name,score,more={})=>{
 const frames=Array.from({length:10},()=>[score/10,0]),age=more.age??0
 return {id:'g'+n++,name,mode:'Classic',frames,lane:lane(frames,oilAt(now-age)),age:0,...more}
}
// As if every game had been bowled again and found real.
const trust=t=>t.sql.exec('UPDATE proofs SET fair=1')

// Months in Pacific time, across the end of a year.
assert.deepEqual([pt(2026,11,31,23,59,59),pt(2027,0,1),pt(2027,1,1)-1,pt(2027,1,1),pt(2028,0,1)].map(seasonAt),[0,1,1,2,13])
assert.equal(endOf(12),startOf(13));assert.equal(endOf(1),pt(2027,1,1))
assert.deepEqual([0,119,120,149,150,180,210,239,240,300].map(r=>tierOf(r).name),['Bronze','Bronze','Silver','Silver','Gold','Platinum','Diamond','Diamond','Legend','Legend'])

// Nothing counts before the first season, also when it arrives after the start.
let t=fresh()
t.add(a,[game('Ann',50)],'x');assert.equal(t.season(a).season,0);assert.equal(t.season(a).games,0)
now=pt(2027,0,1,0,5);t.add(a,[game('Ann',50,{age:hour})],'x');assert.equal(t.season(a).games,0)
// Four games give no place, the fifth does. Only the best five count, and only Classic.
t.add(a,[60,50,40,30].map(s=>game('Ann',s)),'x')
assert.deepEqual((({scores,...r})=>r)(t.season(a).mine[0]),{name:'Ann',games:4,rating:null,place:null});assert.equal(t.season(a).top.length,0)
t.add(a,[{...game('Ann',50),mode:'Mega Rack',frames:Array.from({length:10},()=>[5])}],'x');assert.equal(t.season(a).games,4)
t.add(a,[game('Ann',20)],'x');assert.deepEqual((({scores,...r})=>r)(t.season(a).mine[0]),{name:'Ann',games:5,rating:40,place:1})
t.add(a,[game('Ann',10)],'x');assert.equal(t.season(a).mine[0].rating,40)
t.add(a,[game('ann',70)],'x');assert.deepEqual((({scores,...r})=>r)(t.season(a).mine[0]),{name:'ann',games:7,rating:50,place:1})
// A game sent twice, or from a page that is still the old version.
const twice=game('Ann',90);t.add(a,[twice],'x');t.add(a,[twice],'x');assert.equal(t.season(a).games,8)
const old=game('Ann',10);delete old.age;t.add(a,[old],'x');assert.equal(t.season(a).games,9)
// Another device's bowler with the same name is somebody else.
now+=hour;t.add(b,[80,80,80,80,80].map(s=>game('Ann',s)),'x')
assert.deepEqual(t.season(a).top.map(r=>[r.rating,r.place,!!r.you]),[[80,1,false],[62,2,true]])
// Linking devices keeps the best five of both.
t.join(a,b);assert.deepEqual(t.season(b).top.map(r=>[r.games,r.rating]),[[14,82]]);assert.equal(t.season(a).mine.length,0)

// A new month starts empty. Late games count for the old one for two days.
now=pt(2027,1,1,1);assert.deepEqual([t.season(b).season,t.season(b).games],[2,0])
t.add(b,[game('Ann',90,{age:2*hour})],'x');assert.equal(t.season(b,1).games,15);assert.equal(t.season(b).games,0)
now=pt(2027,1,3);t.add(b,[game('Ann',90,{age:3*day})],'x');assert.equal(t.season(b,1).games,15)
assert.equal(t.season(b,99).season,2);assert.equal(t.season(b,-1).season,2);assert.equal(t.season(b,'1').season,2)
// A new name takes the seasons along, and the games of two names count together.
{
 const u=fresh();now=pt(2027,1,3)
 u.add(a,[10,20,30,40,50].map(s=>game('Ann',s)),'x');u.add(a,[game('Zed',90)],'x');u.rename(a,'Ann','Zed')
 assert.deepEqual(u.season(a).mine.map(r=>[r.name,r.games,r.rating]),[['Zed',6,46]])
 trust(u);now=pt(2027,2,3,1);u.season(a);u.rename(a,'Zed','Zoe')
 assert.deepEqual(u.season(a).won.map(r=>[r.name,r.place]),[['Zoe',1]]);assert.equal(u.season(a,2).top[0].name,'Zoe')
 now=pt(2027,1,3)
}
// Starting over and taking scores down clear the seasons too.
t.add(b,[game('Bob',50)],'x');t.resetBowler(b,'Ann',7);assert.equal(t.season(b,1).games,0);assert.equal(t.season(b).games,1)
t.add(b,[game('Ann',50)],'x');assert.equal(t.season(b).games,1)
t.forget(b);assert.equal(t.season(b).games,0)

// The request hides device keys and rude names, and marks who owns a name.
t.add(b,Array.from({length:5},()=>game('Ann',50)).map(g=>({...g,generation:7})),'x');t.add(a,Array.from({length:5},()=>game('Shit',40)),'x')
const env={BOARD:{getByName:()=>t},CLUB:{getByName:()=>({owners:async names=>names.map((_,i)=>i?null:b)})}}
const ask=body=>handle(new Request('https://x/season',{method:'POST',body:JSON.stringify(body)}),env,'/season',{})
const seen=await(await ask({key:a})).json()
assert.deepEqual(seen.top.map(r=>[r.name,r.guest,r.device]),[['Ann',false,undefined],['Bowler',true,undefined]])
assert.equal((await ask({key:'nope'})).status,400)
assert.equal(JSON.stringify(seen).includes(a),false);assert.equal(JSON.stringify(seen).includes(b),false)

// Prizes: the first three places, also when they are shared, once late games are in.
const five=(name,score,look)=>Array.from({length:5},()=>game(name,score,{look})),keys=[...'0123456'].map(c=>c.repeat(32)),look={kind:'Man',costume:'None',junk:'x'.repeat(99)}
t=fresh();now=pt(2027,0,20)
for(const [i,score] of [90,80,70,70,60,50].entries())t.add(keys[i],five('P'+i,score,{...look,hat:'Hat'+i}),'x')
assert.deepEqual(t.season(a).champions,[]);assert.equal(t.season(keys[0]).won.length,0)
now=pt(2027,1,1,1);let s=t.season(keys[1])
assert.deepEqual([s.closed,s.won.length,s.champions[0].final,s.champions[0].season],[0,0,false,1],'nothing is final while late games can come')
assert.deepEqual(s.champions[0].top.map(r=>[r.name,r.place,r.rating,r.you]),[['P0',1,90,0],['P1',2,80,1],['P2',3,70,0],['P3',3,70,0]])
assert.equal(s.champions[0].top[0].look.hat,'Hat0');assert.equal(s.champions[0].top[0].look.junk.length,20)
now=pt(2027,1,3);assert.equal(t.season(keys[0]).closed,0,'no prizes before the games are bowled again');trust(t)
const wins=keys.map(k=>t.season(k).won.map(w=>({...w})))
assert.deepEqual(wins.map(w=>w[0]?.place),[1,2,3,3,undefined,undefined,undefined]);assert.deepEqual(wins[0],[{season:1,name:'P0',place:1}])
assert.equal(t.season(a).champions[0].final,true);assert.equal(t.season(a).closed,1)
// Somebody who leaves takes their photo down, and nobody wins a prize for that.
t.forget(keys[0]);assert.deepEqual(t.season(a).champions[0].top.map(r=>[r.name,r.place]),[['P1',2],['P2',3],['P3',3]]);assert.equal(t.season(keys[4]).won.length,0)
t.resetBowler(keys[1],'P1',5);assert.equal(t.season(keys[1]).won.length,0)
// Linked devices share a prize. The better place stays.
t.join(keys[2],keys[6]);assert.deepEqual(t.season(keys[6]).won.map(w=>w.place),[3]);assert.equal(t.season(keys[2]).won.length,0)
// A season that ends with nobody asking is still settled before anyone leaves. A wall holds a year.
t=fresh()
for(let m=0;m<14;m++){now=pt(2027,m,10);t.add(keys[m%2],five('W'+m%2,80,look),'m'+m);t.add(keys[3],five('Low',50,look),'l'+m);trust(t)}
now=pt(2028,2,10);t.forget(keys[1])
s=t.season(keys[0]);assert.deepEqual(s.champions.map(c=>c.season),[14,13,12,11,10,9,8,7,6,5,4,3]);assert.equal(s.won.length,7)
assert.equal(s.champions[0].top[0].name,'Low');assert.equal(s.champions[0].top[0].place,2);assert.equal(s.champions[1].top[0].name,'W0')

// Everybody bowls on the same oil. It changes four times a month, and each oil moves on.
assert.deepEqual([1,7,8,14,15,21,22,31].map(d=>oils.indexOf(oilAt(pt(2027,0,d)))),[0,0,1,1,2,2,3,3])
assert.equal(oils.indexOf(oilAt(pt(2027,1,1))),4);assert.ok(oils.includes(oilAt(pt(2026,11,29))))
assert.equal(oilUntil(pt(2027,0,5)),pt(2027,0,8));assert.equal(oilUntil(pt(2026,11,29)),pt(2027,0,1))
for(let k=0,at=pt(2027,0,1);k<60;k++){const next=oilUntil(at);assert.ok(next>at&&next-at<=10*day);assert.notEqual(oilAt(next),oilAt(at));assert.equal(oilAt(next-1),oilAt(at));at=next}
const near=(a,b,why)=>assert.ok(Math.abs(a-b)<.002,why+': '+a+', not '+b)
// It wears evenly from the first frame to the tenth. Outside a hook turns more, inside less, on
// both halves of the lane alike, and a straight ball feels nothing.
const some={grip:[-.1,.2],dry:.5},middle=.43
near(gripOf(some,1,middle,0),-.1,'fresh');near(gripOf(some,10,middle,0),.2,'worn');near(gripOf(some,12,-middle,0),.2,'other half')
near(gripOf(some,1,middle+.25,0),.4,'dry');near(gripOf(some,1,middle-.25,0),-.6,'oily');near(gripOf(some,1,.9,0),.4,'no more than that')
assert.deepEqual(oiled({aim:1,spin:2,speed:1.01},{oil:some,frame:3,hook:0,offset:.2,at:5}),{aim:1,spin:2,speed:1.01})
near(oiled({aim:0,spin:0,speed:1},{oil:some,frame:1,hook:-40,offset:middle,at:0}).spin,4,'hook')
// Real lanes change slowly: under two boards over a game for an ordinary hook of 50, and never
// more than half a board from one frame to the next.
const boards=grip=>Math.abs(grip)*50*.006/(2/39)
for(const o of [...oils,houseOil]){assert.ok(boards(o.grip[1]-o.grip[0])<2,o.name);assert.ok(boards(o.grip[1]-o.grip[0])/9<.5);assert.ok(boards(o.grip[0])<1.5,o.name+' is near a house lane')}
// A bot that allows for the oil ends up close to where it aimed.
for(const oil of oils)for(const frame of [1,5,10]){
 const shot={offset:.43,aim:0,spin:-45,pace:9.9},s=allowFor(shot,{oil,frame,z:13.7}),w=oiled({aim:0,spin:0,speed:1},{oil,frame,hook:s.spin,offset:s.offset,at:s.aim}),at=(s,w={aim:0,spin:0})=>curve(13.7,{...plain,...s,aim:s.aim+w.aim,spin:s.spin+w.spin})
 assert.ok(Math.abs(at(s,w)-at(shot))<.04,oil.name+' '+frame+': '+(at(s,w)-at(shot)))
}

// Only games on Pro lanes that come with possible throws are ranked. The rest still
// count on the other boards.
t=fresh();now=pt(2027,0,10)
const change=(g,f)=>{f(g.lane.throws,g);return g},odd=[
 ({lane,...g})=>g,g=>({...g,lane:{...g.lane,oil:'Soap'}}),g=>({...g,lane:lane(g.frames,oils[5])}),
 g=>change(g,t=>t.pop()),g=>change(g,t=>{t[3]=[...t[2]]}),g=>change(g,t=>{t[4][8]+=9}),g=>change(g,t=>{t[4][0]=3}),g=>change(g,t=>{t[4][3]=40}),g=>change(g,t=>{t[4][1]=null}),g=>change(g,t=>{t[4]='x'})]
t.add(a,odd.map(f=>f(game('Ann',50))),'x');assert.equal(t.season(a).games,0);assert.equal(t.list(a)[0].games,odd.length)
// A game that was put down and finished on the next oil still counts.
now=pt(2027,0,16);t.add(a,[game('Ann',50,{lane:lane(game('Ann',50).frames,oilAt(pt(2027,0,10)))})],'x');assert.equal(t.season(a).games,1)

// The server bowls the games at the top again. Real ones stay, and made-up ones go.
const run=s=>{for(;;){const r=s.next();if(r.done)return r.value}}
function bowl(name,two=false){
 const oil=oilAt(now),frames=[],throws=[]
 for(let i=0;i<10;i++){
   const f=[];let pins=freshRack()
   for(;;){
     const shot={offset:two?.5:.1,aim:0,spin:two?-25:0,pace:9.75,snap:0,loft:0,whirl:0,granny:false,two,wobble:oiled(release({two,level:levels.pro}),{oil,frame:i+1,hook:two?-25:0,offset:two?.5:.1,at:0})},r=run(bowlQuietly(pins,shot,shot))
     f.push(r.n);throws.push(proof(shot));pins=r.standing.length?r.standing:freshRack()
     if(i<9?f.length===2||r.n===10:f.length===3||f.length===2&&f[0]+f[1]<10)break
   }
   frames.push(f)
 }
 return {id:'g'+n++,name,mode:'Classic',age:0,frames,lane:{oil:oil.name,throws}}
}
// It knows a throw with two hands too, for when those are let into ranked games.
{const {frames,lane}=bowl('Both',true);assert.ok(lane.throws.every(t=>t.length===14)&&plausible(frames,lane));assert.ok(run(bowlAgain(frames,lane)).fair,'a two-handed game holds up')}
// Throws from before the lanes changed still count, by the rules and with the pins of their day.
{
 const old=(wobble,swiped,spin=0)=>[.1,0,spin,9.75,0,0,0,0,...wobble,+swiped],card=(oil,make)=>({oil,throws:Array.from({length:20},(_,i)=>make(i))}),open=Array.from({length:10},()=>[5,0])
 assert.ok(plausible(open,card('Maple',i=>old([8+i*.01,0,1],false))),'buttons strayed three times as far')
 assert.ok(!plausible(open,card('Maple',i=>old([8+i*.01,0,1],true))));assert.ok(plausible(open,card('Gravy',i=>old([-7-i*.01,0,1],true))),'and some oils slid')
 assert.ok(!plausible(open,card('Maple',i=>[...old([8+i*.01,0,1],false),0,2])),'but not any more');assert.ok(!plausible(open,card('Maple',i=>[...old([.1+i*.01,0,1],true),0,3])))
 const shot={offset:.25,aim:0,spin:0,pace:9.75,granny:false,two:false,wobble:{aim:0,spin:0,speed:1}},falls=early=>run(bowlQuietly(freshRack(),shot,{...shot,early}))
 const before=falls(true),frames=[before.n===10?[10]:[before.n]],throws=[[.25,0,0,9.75,0,0,0,0,0,0,1,1]]
 assert.notDeepEqual(before.standing,falls(false).standing,'the pins fall differently now')
 assert.equal(run(bowlAgain(frames,{throws})).same,1)
}
t=fresh();alarms.length=0
t.add(a,Array.from({length:5},()=>bowl('Real')),'x');const honest=t.season(a).mine[0].rating
// A perfect scorecard on throws that miss the head pin.
const faked=()=>{const frames=[...Array.from({length:9},()=>[10]),[10,10,10]],g={...game('Fake',50),frames};g.lane=lane(frames);for(const t of g.lane.throws)t[0]=-.6;return g}
t.add(b,Array.from({length:5},faked),'x')
assert.deepEqual(t.season(b).top.map(r=>r.name),['Fake','Real']);assert.ok(alarms.length)
for(let k=0;k<12&&(t.waking||!k);k++)await t.alarm()
assert.equal(t.waking,false,'the checks end');assert.deepEqual(t.season(b).top.map(r=>[r.name,r.rating]),[['Real',honest]]);assert.equal(t.season(b).mine[0].place,null)
now=pt(2027,1,3);assert.deepEqual(t.season(a).won.map(w=>({...w})),[{season:1,name:'Real',place:1}])
assert.equal(t.sql.exec('SELECT COUNT(*) n FROM proofs').one().n,0,'nothing is kept after the prizes')
// Feedback is for whoever holds the key. The rest of the world can only write.
{
 const {board}=await import('../server/board.js'),kept=fresh(),site='https://wiegerthefarmer.github.io'
 const ask=(path,body,{origin=site,env={},from='1'}={})=>board(new Request('https://x'+path,{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':from},body:JSON.stringify(body)}),{BOARD:{getByName:()=>kept},...env},path,{}).then(async r=>[r.status,r.ok&&await r.json()])
 assert.equal((await ask('/feedback',{text:'  Great \u001b[31mgame '}))[0],200);assert.equal((await ask('/feedback',{text:' '}))[0],400);assert.equal((await ask('/feedback',{text:'x'},{origin:'http://localhost'}))[0],403)
 assert.equal((await ask('/feedback/read',{key:''}))[0],403,'nobody reads it without a key');assert.equal((await ask('/feedback/read',{key:'no'},{env:{FEEDBACK_KEY:'yes'}}))[0],403)
 const [status,notes]=await ask('/feedback/read',{key:'yes'},{env:{FEEDBACK_KEY:'yes'}});assert.equal(status,200);assert.deepEqual(notes.map(n=>[n.text,n.about]),[['Great [31mgame','']])
 for(let i=0;i<9;i++)await ask('/feedback',{text:'more'});assert.equal((await ask('/feedback',{text:'too much'}))[0],429);assert.equal((await ask('/feedback',{text:'hi'},{from:'2'}))[0],200)
}
console.log('Ranked season checks passed')

// A tie across the verification cutoff must not send an unchecked winner through.
now=pt(2027,0,3,23,59)
t=fresh()
for(let i=0;i<12;i++)t.add(String(i).padStart(32,'0'),five('T'+i,70,look),'tie'+i)
assert.equal(t.leading(1).length,12)
t.sql.exec("UPDATE proofs SET fair=1 WHERE id!='t11'")
assert.equal(t.unchecked(1).id,'t11')
assert.deepEqual(t.season('0'.repeat(32)).mine[0].scores,[70,70,70,70,70])
t=fresh()
for(let i=0;i<62;i++)t.add(String(i).padStart(32,'0'),[game('Player'+i,i<2?90:i<55?80:50)],'x'+i)
const player='58'.padStart(32,'0')
const scores=async()=>await (await handle(new Request('https://x/leaderboard',{method:'POST',body:JSON.stringify({key:player,name:'Player58'})}),env,'/leaderboard',{})).json()
let board=(await scores())[0]
assert.equal(board.top.length,50)
assert.equal(board.bowlers,62)
assert.equal(board.near.find(r=>r.you).place,56)
assert.equal(board.weekly.length,55)
assert.equal(board.weekCounts[0].bowlers,62)
assert.ok(!JSON.stringify(board).includes('"device"'))
now+=60000
board=(await scores())[0]
assert.equal(board.previous.length,55)
assert.equal(board.weekly.length,0)
t.add(player,[game('Player58',90,{age:120000}),game('Player58',20)],'z')
assert.equal(t.list(player)[0].weekly[0].best,20)
t.rename(player,'Player58','Renamed')
assert.equal(t.list(player)[0].weekly[0].name,'Renamed')
t.join(player,a);assert.equal(t.list(a)[0].weekly[0].you,1)
t.forget(a);assert.equal(t.list(a)[0].weekly.length,0)
console.log('Weekly, nearby, privacy and tie checks passed')
assert.equal(t.list(a)[0].previous.some(r=>r.you),false)
t=fresh();now=pt(2027,0,3,23,59)
t.add(a,five('A',60,look),'a')
now+=60000;t.add(a,[game('A',70)],'a')
assert.equal(t.list(a,'A')[0].medals[0].wins,1)
assert.equal(t.season(a).stats.weeks[1].returningPlayers,1)
assert.equal(t.season(a).stats.continued,1)
trust(t);now=pt(2027,1,3)
assert.equal(t.season(a).ribbons[0].rating,62)
t.forget(a)
assert.equal(t.sql.exec('SELECT count(*) n FROM activity').one().n,0)
assert.deepEqual(t.list(a,'A')[0].medals,[])
console.log('Season statistics and awards passed')

// The weekly sign counts only completed games in its own mode and week.
t=fresh();now=pt(2027,0,3,18)
const high=game('A',80)
t.add(a,[high,high,game('A',40),game('A',60)],'a')
t.add(b,[game('B',70)],'b')
let report=t.list(a)[0]
assert.equal(report.week,weekOf(now))
assert.deepEqual({...report.weekCounts[0]},{bowlers:2,games:4})
assert.deepEqual(report.weekly.map(r=>[r.name,r.games,r.sum,r.best]),[['A',3,180,80],['B',1,70,70]])
assert.equal(t.list(a)[1].weekCounts[0].games,0)
now+=day
t.add(a,[game('A',20)],'a')
report=t.list(a)[0]
assert.equal(report.weekCounts[1].games,4)
assert.equal(report.previous[0].sum,180)
assert.equal(report.weekly[0].sum,20)
t.rename(b,'B','A');t.join(b,a)
report=t.list(a)[0]
assert.equal(report.previous[0].games,4);assert.equal(report.previous[0].sum,250)
assert.equal(report.weekCounts[1].bowlers,1)
now+=7*day
assert.equal(t.list(a)[0].previous[0].best,20)
assert.equal(t.sql.exec('SELECT count(*) n FROM weekTotals').one().n,1)
t.resetBowler(a,'A',2)
assert.equal(t.sql.exec('SELECT count(*) n FROM weekTotals').one().n,0)
console.log('Weekly sign totals passed')
// A guest with a new nickname takes the scores along, and only their own.
{
 const board=fresh(),origin='https://wiegerthefarmer.github.io',ask=(path,body)=>handle(new Request('https://x'+path,{method:'POST',headers:{Origin:origin},body:JSON.stringify(body)}),{BOARD:{getByName:()=>board},CLUB:{getByName:()=>({owners:k=>k.map(()=>null)})}},path,{})
 for(const d of [a,b])board.add(d,[game('Duke',50)],'x')
 assert.equal((await ask('/scores/rename',{key:a,from:'Duke',to:'Cosmic Waffle'})).status,200)
 const top=(await (await ask('/leaderboard',{key:a})).json())[0].top
 assert.deepEqual(top.map(r=>[r.name,r.you]).sort(),[['Cosmic Waffle',1],['Duke',0]])
 assert.equal((await ask('/scores/rename',{key:a,from:'Duke',to:''})).status,400)
 console.log('Guest rename passed')
}
// Mega Rack has a new board. The old lines stay in the database but are not shown,
// and a page from before the change cannot add its easier scores.
{
 const board=fresh(),mega=(name,n,more)=>({...game(name,50),mode:'Mega Rack',frames:Array.from({length:10},()=>[n]),...more})
 board.sql.exec("INSERT INTO bowlers VALUES('"+a+"','ann',2,'Ann',1,1032,1032,1032)")
 board.add(a,[mega('Ann',100)],'x');assert.equal(board.list(a,'Ann')[2].games,0)
 board.add(a,[mega('Ann',80,{slot:3})],'x')
 const row=board.list(a,'Ann')[2];assert.deepEqual([row.games,row.top[0].best,row.weekly[0].best],[1,800,800])
 assert.equal(board.sql.exec('SELECT best FROM bowlers WHERE mode=2').one().best,1032)
 console.log('New Mega Rack board passed')
}
