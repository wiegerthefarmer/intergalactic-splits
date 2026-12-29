// The alley tour: five frames against the champion of an alley, by a house rule that
// changes how you bowl there. Every stop has three goals, which stay once they are
// reached and earn stars for the pro shop like the achievements do. One goal opens the
// next stop. Nothing here counts for the records, the leaderboard or a season.
//   gravity  how hard the pins are pulled down, from 0 to 1
//   slick    how much the lane holds on to a pin, from 0 to 1
//   ice      the ball slides before a hook takes. See curve() in shots.js
//   dark     the pins that are left after a first ball fade from sight
import {scores} from './modes.js'

export const frames=5
const at=(list,name)=>list.findIndex(p=>p.name===name)
export const stops=[
 {alley:'Space',champion:'Glorp',level:'Easy',rule:'Low gravity',icon:'◐',lane:{gravity:.28},
   about:'Pins float when you hit them, and a slow one can still knock the next one over.',
   hint:'<b>Low gravity.</b> The pins float when you hit them.',says:{win:'You bowl like a comet!',lose:'Come back to my orbit.'},
   goals:[['Score 40 or more',g=>g.score>=40],['Beat Glorp',g=>g.won],['Roll two strikes',g=>g.strikes>=2]]},
 {alley:'Haunted',champion:'Boolinda',level:'Normal',rule:'Fading pins',icon:'◌',lane:{},dark:true,
   about:'After your first ball the pins that are left fade away. Remember where they stood.',
   hint:'<b>Fading pins.</b> What you leave standing will vanish.',says:{win:'You see right through me!',lose:'Boo. Try again.'},
   goals:[['Make a spare in the dark',g=>g.spares>=1],['Beat Boolinda',g=>g.won],['Strike or spare in three frames',g=>g.filled>=3]]},
 {alley:'Winter',champion:'Brrnard',level:'Normal',rule:'Black ice',icon:'❄',lane:{ice:true,slick:.12},
   about:'The ball slides straight, then a hook bites late and hard. Pins skate across the deck.',
   hint:'<b>Black ice.</b> A hook bites late here, and hard.',says:{win:'You melted me!',lose:'Stay frosty.'},
   goals:[['Score 50 or more',g=>g.score>=50],['Beat Brrnard',g=>g.won],['Strike with a hook',g=>g.hooked>=1]]}
]
// Every stop is a game mode of its own, so the lane and the scorecard know the rule.
for(const stop of stops)stop.mode={name:stop.alley+' tour',about:stop.about,pins:()=>10,frames,stop}
export const tourModes=stops.map(s=>s.mode)
// How a match went for the person in it. `spins` holds the hook of each throw.
export function summary(player,rival,mode,spins=[]){
 const last=p=>scores(p.frames,mode).filter(Number.isInteger).at(-1)??0,score=last(player),theirs=last(rival)
 let strikes=0,spares=0,filled=0,hooked=0,k=0
 player.frames.forEach((f,i)=>{
   let left=10,fresh=true,done=false
   for(const n of f){
     if(fresh&&n===10){strikes++;done=true;if(Math.abs(spins[k]??0)>=20)hooked++}
     else if(!fresh&&n===left){spares++;done=true}
     if(fresh&&n<10){left=10-n;fresh=false}else{left=10;fresh=true}
     k++
   }
   if(done)filled++
 })
 return {score,theirs,won:score>theirs,strikes,spares,filled,hooked}
}
// Goals are kept with the achievements, under a code of their own.
export const codeOf=(stop,i)=>'tour:'+stop.alley+':'+(i+1)
export const reached=(earned,stop)=>stop.goals.map((_,i)=>earned.includes(codeOf(stop,i)))
export const isOpen=(earned,i)=>i===0||reached(earned,stops[i-1]).some(Boolean)
export const goalsMet=(stop,result)=>stop.goals.map(([,test])=>!!test(result))
export const modeNamed=name=>tourModes[at(tourModes,name)]
