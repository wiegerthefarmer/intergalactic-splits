// The title and the stats board use the same records, including other devices
// linked to a bowling card. A group sees how many have beaten today's challenge.
import {goal,today,progressOf,highOf} from './progress.js'
import {modes} from './modes.js'
import {balance} from './unlocks.js'
import {streakOf} from './streak.js'

export function welcomeBack(names,daily=goal()){
 const profiles=names.map(name=>progressOf(name))
 const group=names.length>1,first=profiles[0]
 const done=profiles.map(p=>p.day===daily.day?Math.min(p.progress,daily.target):0)
 const amount=group?done.filter(n=>n===daily.target).length:done[0]??0
 const target=group?names.length:daily.target
 let heading='Stats & scores',detail='High scores, stars and achievements'
 if(group){
   heading='Stats & scores · '+names.length+' players'
   detail='Compare scores and see your achievements'
 }else if(first?.stats.some(s=>s.games)){
   const i=first.stats.findIndex(s=>s.games),s=first.stats[i],stars=balance(first)
   heading='Stats · '+names[0]
   detail=modes[i].name+' · Best '+highOf(s)+' · Avg '+(s.sum/s.games).toFixed(1)+(Number.isFinite(stars)?' · '+stars+' ★':'')
   // A streak takes the place of the average, and asks for today's game.
   const {days,today:done}=streakOf(first,today())
   if(days&&!done)detail='Bowl today to keep your '+days+'-day streak'
   else if(days>1)detail=days+'-day streak · Best '+highOf(s)+(Number.isFinite(stars)?' · '+stars+' ★':'')
 }
 return {heading,detail,amount,target,group}
}

export function showWelcome(names){
 const $=s=>document.querySelector(s)
 const daily=goal(),{heading,detail,amount,target,group}=welcomeBack(names,daily)
 $('#records b').textContent=heading;$('#records small').textContent=detail
 $('#records').setAttribute('aria-label',heading+'. '+detail+'. View stats, high scores and the season')
 $('#daily').dataset.day=daily.day
 $('#daily').title='Set up '+modes[daily.mode].name
 $('#daily').classList.toggle('complete',amount===target)
 $('#daily b').textContent=amount===target?'Daily challenge\u00a0✓':group?'Daily · Players done':'Daily challenge'
 const status=amount===target?'Daily challenge complete':group?'Daily challenge, players done':'Daily challenge'
 $('#daily').setAttribute('aria-label',status+'. '+daily.short+'. '+amount+' of '+target)
 $('#today').textContent=daily.short
 $('#daily strong').textContent=amount+'/'+target
 $('#daily i').style.width=100*amount/target+'%'
}

// Only the game in which a badge or challenge was earned gets the shout-out.
export function milestone(row,group){
 const notes=[]
 if(row.earned.includes('first'))notes.push('First game complete!')
 else if(row.best)notes.push(row.assisted?'Personal best with Assist!':'Personal best!')
 if(row.daily)notes.push('Daily challenge complete!')
 if(row.streak?.days>1)notes.push(row.streak.days+'-day streak!')
 return notes.length?(group?row.name+' · ':'')+notes.join(' '):''
}
