// The alley tour: five frames against the champion of an alley, by a house rule that
// changes how you bowl there. Every stop has three goals, which stay once they are
// reached and earn stars for the pro shop like the achievements do. One goal opens the
// next stop. Nothing here counts for the records, the leaderboard or a season.
//   gravity  how hard the pins are pulled down, from 0 to 1
//   slick    how much the lane holds on to a pin, from 0 to 1
//   bounce   how much harder than usual pins bounce, off everything
//   stone    how many times heavier than usual the pins are
//   cannon   how many times heavier than usual the ball is
//   water    how much the pins are slowed down on their way, from 0 to 1
//   rush     how many times faster than thrown the ball runs
//   ice, grip, wind and hole bend the way of the ball. See curve() in shots.js
// `dark` lets the pins that are left after a first ball fade from sight, and `short` hides
// most of the aim line.
import {scores} from './modes.js'

export const frames=5
const at=(list,name)=>list.findIndex(p=>p.name===name)
export const stops=[
 {alley:'Space',champion:'Glorp',level:'Easy',rule:'Low gravity',lane:{gravity:.28},
   about:'Pins float when you hit them, and a slow one can still knock the next one over.',
   hint:'<b>Low gravity.</b> The pins float when you hit them.',says:{win:'You bowl like a comet!',lose:'Come back to my orbit.'},
   goals:[['Score 40 or more',g=>g.score>=40],['Beat Glorp',g=>g.won],['Roll two strikes',g=>g.strikes>=2]]},
 {alley:'Haunted',champion:'Boolinda',level:'Normal',rule:'Fading pins',lane:{},dark:true,
   about:'After your first ball the pins that are left fade away. Remember where they stood.',
   hint:'<b>Fading pins.</b> What you leave standing will vanish.',says:{win:'You see right through me!',lose:'Boo. Try again.'},
   goals:[['Make a spare in the dark',g=>g.spares>=1],['Beat Boolinda',g=>g.won],['Strike or spare in three frames',g=>g.filled>=3]]},
 {alley:'Winter',champion:'Brrnard',level:'Normal',rule:'Black ice',lane:{ice:true,slick:.12},
   about:'The ball slides straight, then a hook bites late and hard. Pins skate across the deck.',
   hint:'<b>Black ice.</b> A hook bites late here, and hard.',says:{win:'You melted me!',lose:'Stay frosty.'},
   goals:[['Score 50 or more',g=>g.score>=50],['Beat Brrnard',g=>g.won],['Strike with a hook',g=>g.hooked>=1]]},
 {alley:'Diner',champion:'Duke',level:'Normal',rule:'Greasy lane',lane:{grip:.25},
   about:'Somebody spilled the fries. The ball skids along and hardly hooks at all.',
   hint:'<b>Greasy lane.</b> A hook hardly bites here.',says:{win:'Smooth moves, daddy-o!',lose:'Too slick for you.'},
   goals:[['Make two spares',g=>g.spares>=2],['Beat Duke',g=>g.won],['Strike with a straight ball',g=>g.straight>=1]]},
 {alley:'Beach',champion:'Biscuit',level:'Normal',rule:'Sea breeze',lane:{wind:.55},
   about:'The doors are open and the wind blows every ball to the right. Aim left of it.',
   hint:'<b>Sea breeze.</b> The wind blows the ball to the right.',says:{win:'Purrfect. Now my nap.',lose:'The wind likes me.'},
   goals:[['Hit a pin with every ball',g=>g.misses===0],['Beat Biscuit',g=>g.won],['Score 60 or more',g=>g.score>=60]]},
 {alley:'Deep Sea',champion:'Octavia',level:'Normal',rule:'Under water',lane:{gravity:.45,water:.75},
   about:'The water slows the pins down, so they knock over fewer others. Hit the pocket.',
   hint:'<b>Under water.</b> The pins are slow and stop early.',says:{win:'Eight arms, and you beat me!',lose:'You’re out of your depth.'},
   goals:[['Score 50 or more',g=>g.score>=50],['Beat Octavia',g=>g.won],['Strike or spare in three frames',g=>g.filled>=3]]},
 {alley:'Candy Shop',champion:'Gumbo',level:'Normal',rule:'Bouncy pins',lane:{bounce:2},
   about:'The pins are made of gum. They bounce off the lane, the walls and each other.',
   hint:'<b>Bouncy pins.</b> They are made of gum here.',says:{win:'You popped my bubble!',lose:'Stick with it.'},
   goals:[['Score 65 or more',g=>g.score>=65],['Beat Gumbo',g=>g.won],['Roll three strikes',g=>g.strikes>=3]]},
 {alley:'Wild West',champion:'Slim Bones',level:'Normal',rule:'Cannonball',lane:{cannon:4},
   about:'The ball is a cannonball. Nothing turns it, so it plows straight through the pins.',
   hint:'<b>Cannonball.</b> The pins cannot turn this ball.',says:{win:'Fastest ball in the West!',lose:'This lane ain’t big enough.'},
   goals:[['Make two spares',g=>g.spares>=2],['Beat Slim Bones',g=>g.won],['Score 70 or more',g=>g.score>=70]]},
 {alley:'Tokyo Nights',champion:'Bolt',level:'Normal',rule:'Bullet train',lane:{rush:1.6},
   about:'Every ball leaves like a bullet train, more than half as fast again as you threw it.',
   hint:'<b>Bullet train.</b> Every ball runs much faster.',says:{win:'Does not compute!',lose:'Right on schedule.'},
   goals:[['Score 70 or more',g=>g.score>=70],['Beat Bolt',g=>g.won],['Strike or spare in four frames',g=>g.filled>=4]]},
 {alley:'Neon',champion:'Disco Ray',level:'Hard',rule:'Blown fuse',lane:{},short:true,
   about:'Most of the aim line has gone out. Only its first bit shows where the ball will go.',
   hint:'<b>Blown fuse.</b> Most of the aim line is out.',says:{win:'You light up the floor!',lose:'Feel the beat, then bowl.'},
   goals:[['Score 60 or more',g=>g.score>=60],['Beat Disco Ray',g=>g.won],['Two strikes in a row',g=>g.run>=2]]},
 {alley:'Jungle Temple',champion:'Wrecks',level:'Hard',rule:'Stone pins',lane:{stone:2.2},
   about:'The pins are carved from stone. They are heavy, and they push the ball aside.',
   hint:'<b>Stone pins.</b> They push the ball aside.',says:{win:'You rock!',lose:'Rawr. Mine.'},
   goals:[['Score 50 or more',g=>g.score>=50],['Beat Wrecks',g=>g.won],['Roll two strikes',g=>g.strikes>=2]]},
 {alley:'Cosmic Bowling',champion:'Kingpin',level:'Hard',rule:'Black hole',lane:{hole:.3},
   about:'A black hole behind the head pin pulls every ball to the middle. Corner pins are hard to reach.',
   hint:'<b>Black hole.</b> Every ball is pulled to the middle.',says:{win:'Take my crown. You earned it!',lose:'Bow to the Kingpin.'},
   goals:[['Score 75 or more',g=>g.score>=75],['Beat Kingpin',g=>g.won],['Three strikes in a row',g=>g.run>=3]]}
]
// Every stop is a game mode of its own, so the lane and the scorecard know the rule.
for(const stop of stops)stop.mode={name:stop.alley+' tour',about:stop.about,pins:()=>10,frames,stop}
export const tourModes=stops.map(s=>s.mode)
// How a match went for the person in it. `spins` holds the hook of each throw.
export function summary(player,rival,mode,spins=[]){
 const last=p=>scores(p.frames,mode).filter(Number.isInteger).at(-1)??0,score=last(player),theirs=last(rival)
 let strikes=0,spares=0,filled=0,hooked=0,straight=0,misses=0,run=0,row=0,k=0
 player.frames.forEach((f,i)=>{
   let left=10,fresh=true,done=false
   for(const n of f){
     if(!n)misses++
     // `spins` is empty for throws whose hook nobody noted.
     if(fresh&&n===10){strikes++;done=true;run=Math.max(run,++row);if(Math.abs(spins[k]??0)>=20)hooked++;if(Math.abs(spins[k]??99)<8)straight++}
     else{row=0;if(!fresh&&n===left){spares++;done=true}}
     if(fresh&&n<10){left=10-n;fresh=false}else{left=10;fresh=true}
     k++
   }
   if(done)filled++
 })
 return {score,theirs,won:score>theirs,strikes,spares,filled,hooked,straight,misses,run}
}
// Goals are kept with the achievements, under a code of their own.
export const codeOf=(stop,i)=>'tour:'+stop.alley+':'+(i+1)
export const reached=(earned,stop)=>stop.goals.map((_,i)=>earned.includes(codeOf(stop,i)))
export const isOpen=(earned,i)=>i===0||reached(earned,stops[i-1]).some(Boolean)
export const goalsMet=(stop,result)=>stop.goals.map(([,test])=>!!test(result))
export const modeNamed=name=>tourModes[at(tourModes,name)]
