// The live event that plays when the main menu is left alone. This file invents
// the match, bowls for everyone in it and writes the captions. game.js runs it
// through the real physics, scoring and broadcast cameras.
import {cast} from './looks.js'
import {freshRack,isSplit} from './physics.js'
import {curve,plain} from './shots.js'

export const patience=45
const pick=list=>list[Math.floor(Math.random()*list.length)]
const between=(a,b)=>a+Math.random()*(b-a)
const shuffle=list=>list.map(item=>[Math.random(),item]).sort((a,b)=>a[0]-b[0]).map(([,item])=>item)
// A bell curve, for how far a bowler misses by.
const stray=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)*1.73

const spots=freshRack()
// freshRack lists the back row first, from left to right.
const numbers=[7,8,9,10,4,5,6,2,3,1]
const number=p=>numbers[spots.reduce((best,s,i)=>Math.hypot(s.x-p.x,s.z-p.z)<Math.hypot(spots[best].x-p.x,spots[best].z-p.z)?i:best,0)]
const place=n=>{const {x,z}=spots[numbers.indexOf(n)];return [x,z]}
// What a first ball tends to leave. Common ones are listed twice.
const leaves=[[10],[10],[7],[7],[4],[6],[9],[8],[5],[6,10],[6,10],[4,7],[4,7],[2,8],[3,9],[3,10],[2,7],[7,10],[5,7],[1,2,4],[1,3,6],[2,4,5,8],[3,5,6,9],[3,6,10],[2,4,7,8],[1,2,4,7]]
const events=['Intergalactic Open','Midnight Masters','Gutterball Classic','Cosmic Cup','Golden Pin Invitational']
const rounds=['Quarterfinal','Semifinal','Final']

// Two to four regulars, already somewhere between the fourth and eighth frame.
export function liveMatch(balls){
 const skins=shuffle(Array.from({length:balls},(_,i)=>i))
 const players=shuffle(cast).slice(0,2+Math.floor(Math.random()*3)).map(({name,look},i)=>({
   name,look,skin:skins[i],hand:Math.random()<.2?-1:1,...pick([{},{},{},{},{},{two:true},{two:true},{granny:true}]),bumpers:false,
   // How far off the pocket this bowler usually is, in lane units.
   miss:between(.06,.12),spin:between(22,58),pace:between(9.6,11.8)
 }))
 const rolls=[],frame=4+Math.floor(Math.random()*5),bowler=Math.floor(Math.random()*players.length)
 const first=()=>{
   if(Math.random()<.4)return {n:10,standing:[]}
   const left=pick(leaves)
   return {n:10-left.length,standing:left.map(place)}
 }
 for(let f=1;f<=frame;f++)for(let i=0;i<players.length;i++){
   const here=f===frame&&i===bowler
   if(f===frame&&i>=bowler&&!here)break
   const ball=first()
   // Half the time, join while someone still has a spare to pick up.
   if(here){if(ball.n<10&&Math.random()<.5)rolls.push(ball);break}
   rolls.push(ball)
   if(ball.n===10)continue
   const left=ball.standing.length
   const made=Math.random()<(isSplit(ball.standing.map(([x,z])=>({x,z})),10)?.1:left===1?.8:.5)
   rolls.push({n:made?left:Math.floor(Math.random()*left),standing:[]})
 }
 return {players,rolls,event:pick(events),round:pick(rounds)}
}
// Where to stand and aim. A full rack gets a hook into the pocket, and a spare a
// straighter ball at the front pin. `rack` is how many pins a full one has.
export function lineUp(pins,{hand,granny,two,miss,spin,pace,lane},rack=10){
 const up=pins.filter(p=>!p.down),full=up.length===rack
 const front=up.reduce((a,b)=>b.z<a.z-.01||Math.abs(b.z-a.z)<=.01&&Math.abs(b.x)<Math.abs(a.x)?b:a)
 const beside=up.filter(p=>p!==front)
 // Clip the front pin on the side away from the others, to push it into them.
 const lean=full||!beside.length?0:Math.sign(beside.reduce((s,p)=>s+p.x-front.x,0))
 const hook=full?-hand*Math.round(spin):-hand*8
 const at=full?hand*(two?.18:.145):front.x-lean*.1,z=full?front.z-.3:front.z
 const offset=full?hand*between(.25,.42):-Math.sign(front.x)*between(.15,.4)
 const speed=granny?Math.min(15,pace*1.15):pace
 // Where the ball ends up without any angle, and how far one step of angle moves it.
 const from=aim=>curve(z,{...plain,...lane,offset,aim,spin:hook,granny,two,pace:speed}),straight=from(0)
 return {offset,spin:hook,pace:speed,aim:Math.round((at+stray()*miss*(full?1:.8)-straight)/(from(1)-straight))}
}
const count=n=>['no','one','two','three','four','five','six','seven','eight','nine','ten'][n]
// One line about what is at stake, always true to the score sheet.
// `strikes` is the current run, and `scores` has everyone's running total.
export function remark({players,current,frame,last=10,pins,strikes,scores}){
 const up=pins.filter(p=>!p.down),mine=scores[current]
 if(up.length&&up.length<10){
   const left=up.map(number).sort((a,b)=>a-b)
   if(isSplit(pins,10))return 'Needs to convert the '+left.join('-')+' split'
   if(left.length===1)return 'Needs the '+left[0]+' pin for the spare'
   return left.length<5?'Needs the '+left.join('-')+' for the spare':count(left.length)[0].toUpperCase()+count(left.length).slice(1)+' pins left for the spare'
 }
 if(strikes>1)return strikes===2?'Two strikes in a row. One more for a turkey':'On a run of '+(count(strikes)??strikes)+' strikes'
 const rivals=scores.map((score,i)=>({score,name:players[i].name})).filter((_,i)=>i!==current).sort((a,b)=>b.score-a.score)
 const close=(frame===last?'Last frame. ':'')
 if(strikes)return close+'Coming off a strike'
 // Real people often bowl alone.
 if(!rivals.length)return mine?close+mine+' points so far':frame>1?close+'Lining up the next ball':'Just getting started'
 const gap=mine-rivals[0].score
 if(!gap)return close+'Level with '+rivals[0].name+' on '+mine
 return close+(gap>0?'Leading '+rivals[0].name+' by '+gap:-gap+' behind '+rivals[0].name)
}
// What the roll just did.
export function verdict({n,strikes,spare,split,gutter,open}){
 if(strikes)return ['Strike!','Two strikes in a row!','That’s a turkey!'][strikes-1]??strikes+' strikes in a row!'
 if(spare)return split?'Converts the split!':'Picks up the spare'
 if(gutter&&!n)return 'Into the gutter'
 return n+' pin'+(n===1?'':'s')+(open?', and the frame stays open':'')
}
