// A league game: two to four teams, each on a lane of its own, all bowling at
// once. Everyone bowls a full game and a team scores the average of its bowlers,
// so a team of two can meet a team of four.
import {modes,scores} from '../game/modes.js'
import {follow} from './turns.js'

export const most=4
// How a lane stands, as the other lanes see it. Someone who gave up before
// their last frame does not count towards the average.
export function standing({team,players,rolls},mode){
 const rules=modes.find(m=>m.name===mode)??modes[0],{frames,current,over,frame}=follow(rolls,players,rules)
 const bowlers=players.map(({owner,...p},i)=>{
   const card=scores(frames[i],rules)
   return {...p,score:card.filter(Number.isInteger).at(-1)??0,done:Number.isInteger(card[9])}
 })
 const counted=bowlers.filter(p=>p.done||p.quit===undefined)
 return {team,current,over,frame,players:bowlers,average:counted.length?counted.reduce((s,p)=>s+p.score,0)/counted.length:null}
}
// Two points for every team beaten and one for a tie.
export function award(lanes){
 return lanes.map(a=>({team:a.team,average:a.average,points:a.average===null?0:lanes.reduce((s,b)=>s+(b===a?0:b.average===null||a.average>b.average?2:a.average===b.average?1:0),0)}))
}
// The table for the night. Averages add up, and settle a tie on points.
export function tally(table,results){
 const next=table??{games:0,teams:Array.from({length:most},()=>({points:0,sum:0,games:0}))}
 next.games++
 for(const {team,points,average} of results){
   const row=next.teams[team]
   row.points+=points;row.sum+=average??0;row.games++
 }
 return next
}
