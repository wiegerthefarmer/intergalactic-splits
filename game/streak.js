// Bowling on days in a row. The first finished game of a day moves the streak on and earns
// more stars every day, and every seventh day brings a present from the pro shop. A day
// is a day of the daily challenge. After a missed day it starts over, but nothing that was
// earned goes away. The stars are kept as `bonus` in the record of progress.js.
import {prizeAt,pickGift,unlocked} from './unlocks.js'

export const week=[1,1,2,2,3,3,0]
export const lengthOf=run=>run?run.to-run.from+1:0
// Each linked device keeps the last run it knows of. Together they may make a longer one.
export function joined(runs){
 let now
 for(const run of runs.filter(Boolean).sort((a,b)=>a.from-b.from||a.to-b.to)){
   const best=Math.max(now?.best??0,run.best??0)
   now=now&&run.from<=now.to+1?{from:now.from,to:Math.max(now.to,run.to)}:{from:run.from,to:run.to}
   now.best=Math.max(best,lengthOf(now))
 }
 return now
}
// The streak as it stands: how long, and whether today is in it already.
export function streakOf(p,day){
 const run=p?.run,alive=!!run&&run.to>=day-1
 return {days:alive?lengthOf(run):0,today:alive&&run.to>=day,best:run?.best??0}
}
// What a day in the streak is worth: stars, and on some days a thing.
export const worth=days=>({stars:week[(days-1)%7],gift:days%7===0,prize:prizeAt(days)})
// Counts today for `player`, the share of this device. `before` is the record of all
// devices. Returns what it earned, or nothing if today already counted.
export function advance(player,before,day,look){
 const now=streakOf(before,day)
 if(now.today)return
 const days=now.days+1,{stars,gift,prize}=worth(days)
 let id=prize&&!unlocked(before)(prize)?prize:gift?pickGift(before,look):undefined
 const extra=stars+(gift&&!id?5:0)
 player.run={from:day-days+1,to:day,best:Math.max(now.best,days)}
 player.bonus=(player.bonus??0)+extra
 if(id)player.unlocked=[...new Set([...player.unlocked??[],id])]
 return {days,stars:extra,...id?{gift:id}:{}}
}
// What tomorrow brings, in a few words.
export function tomorrow(days){
 const {stars,gift,prize}=worth(days+1)
 return prize?'the '+prize.split(':')[1]+' ball':gift?'a present':'★ '+stars
}
// The next ball that only a streak can win, and how far off it is.
export function ahead(p,days){
 for(const at of [7,30]){const id=prizeAt(at);if(at>days&&!unlocked(p)(id))return {id,left:at-days}}
}
