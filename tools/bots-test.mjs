// Checks the bots, the coach's green line and the name filter: node tools/bots-test.mjs
import assert from 'node:assert/strict'
import {levels,plan,seatBots,dealBot,styleOf} from '../game/bots.js'
import {bowlQuietly} from '../game/unseen.js'
import {cast} from '../game/looks.js'
import {freshRack} from '../game/physics.js'
import {modes,scores} from '../game/modes.js'
import {curve,plain,inPocket} from '../game/shots.js'
import {rude,nickname,unnamed} from '../game/names.js'

// The same luck on every run.
let seed=20251229
Math.random=()=>{seed=seed+0x6d2b79f5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296}
const run=steps=>{for(;;){const r=steps.next();if(r.done)return r.value}}
function game(bot){
 const frames=[]
 for(let i=0;i<10;i++){
   const f=[];let pins=freshRack()
   for(;;){
     const r=run(bowlQuietly(pins,plan(pins,bot,10),{granny:bot.granny}))
     f.push(r.n);pins=r.standing.length?r.standing:freshRack()
     if(i<9?f.length===2||r.n===10:f.length===3||f.length===2&&f[0]+f[1]<10)break
   }
   frames.push(f)
 }
 return scores(frames,modes[0])[9]
}
const games=5,means=levels.map(({name})=>{
 let sum=0
 for(let i=0;i<games;i++)sum+=game(seatBots([cast[i].name],name,[],20)[0])
 return Math.round(sum/games)
})
console.log('Average scores',levels.map((l,i)=>l.name+' '+means[i]).join(', '))
assert(means[0]>65&&means[0]<125&&means[1]>120&&means[1]<175&&means[2]>160&&means[2]<225,'Each level scores in its own range')

// Nobody at the lane shares a name, a face or a ball.
for(let i=0;i<60;i++){
 const you={name:cast[i%cast.length].name,look:cast[(i+3)%cast.length].look,skin:i%20}
 const bots=seatBots([cast[i%cast.length].name,cast[i%cast.length].name,'Nobody'],'Normal',[you],20),all=[you,...bots]
 assert.equal(bots.length,3);assert(bots.every(b=>b.bot==='Normal'))
 for(const part of ['name','skin'])assert.equal(new Set(all.map(p=>p[part])).size,4,part+' is shared')
}
const dealt=dealBot([]);assert(cast.some(c=>c.name===dealt))
assert.deepEqual(styleOf('Duke'),styleOf('Duke'))
// The other games: every throw ends, and counts what fell.
for(const mode of modes.slice(1)){
 const full=mode.pins(6),pins=freshRack(full),[bot]=seatBots(['Duke'],'Normal',[],20)
 const r=run(bowlQuietly(pins,plan(pins,bot,full),{full,granny:bot.granny,lane:mode.lane}))
 assert.equal(r.n+r.standing.length,full);assert(r.n>0,mode.name+' knocks something over')
}

// A line that is green strikes far more often than one through the middle.
const rate=x=>{let n=0;for(let i=0;i<24;i++){const s={offset:0,aim:0,spin:0,pace:plain.pace};n+=run(bowlQuietly(freshRack(),{...s,offset:x-curve(13.7,{...plain,...s})})).n===10}return n/24}
assert(inPocket(.14,{})&&inPocket(-.14,{})&&!inPocket(0,{})&&!inPocket(.25,{}))
const pocket=rate(.14),middle=rate(.02)
console.log('Strikes from the pocket',Math.round(pocket*100)+'%, from the middle',Math.round(middle*100)+'%')
assert(pocket>.35&&pocket>middle+.2)

for(const name of ['Scunthorpe','Cassandra','Hancock','Therapist','Matsushita','Class','Big Mo','Émile','李雷','Bowler 7','Dick Weber','Dick Van Dyke','S Hitchcock','Trish Itagaki','Jess Strickland','Ana L','Chin K','Shi Tanaka','Slutsky','Fukuda','Yoshito','Penistone','Cockburn','Nigel','Mike69'])assert(!rude(name),name+' is a fine name')
for(const name of ['shpx','s.h.p.x','fuvvvg','Fu1g','sh px','Sh Px','sh*x','OvtQvpx','f1hg','av99re','qhzo nff','pb*x'])assert(rude(name.replace(/[a-z]/gi,c=>String.fromCharCode((c.charCodeAt(0)-(c<'a'?65:97)+13)%26+(c<'a'?65:97)))),'A scrambled word gets through')
assert(unnamed('')&&unnamed('Player 3')&&!unnamed('Playful'))
assert.equal(nickname(cast[0].look),nickname(cast[0].look));assert.notEqual(nickname(cast[0].look),nickname(cast[0].look,[nickname(cast[0].look)]))
console.log('Passed the bots, the names and the coach')
