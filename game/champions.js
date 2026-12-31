// The board of the alley tour: every stop with its champion, its rule and its goals.
// After a match it opens on that stop and shows which goals are new. See tour.js.
import {stops,reached,isOpen,goalsMet,codeOf} from './tour.js'
import {progressOf,earn,bowledToday} from './progress.js'
import {cast} from './looks.js'
import {themes} from './themes.js'
import {portrait} from './stage.js'
import {title} from './unlocks.js'
import {sparkle,fireworks,golden} from './sparkle.js'

const $=s=>document.querySelector(s),box=$('#tour')
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const star='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.800l3.100 6.600 7.100.9-5.200 5 1.300 7.200L12 18l-6.300 3.500L7 14.300 1.800 9.300l7.100-.9z"/></svg>'
const worth=2
// `people` are the bowlers of this device, each with the name they go by in `called`.
// `play` starts a match, and `leave` is what closing the board does.
// `match` is a match that has just ended: {stop,who,result}.
export function openTour({people,play,leave,sfx,still,models,match}){
 let who=Math.max(0,match?people.findIndex(p=>p.called===match.who):0),timers=[],going=leave
 const start=stop=>{going=()=>play(stop,people[who]);box.close()}
 let fresh=[],streak
 if(match)fresh=earn(match.who,goalsMet(match.stop,match.result).flatMap((met,i)=>met?[codeOf(match.stop,i)]:[])),streak=bowledToday(match.who,people[who].look)
 function card(stop,i,earned,shown=match?.stop===stop){
   const have=reached(earned,stop),open=isOpen(earned,i),theme=themes.find(t=>t.name===stop.alley),champion=cast.find(c=>c.name===stop.champion)
   const li=el('li','',open?'':'shut'),face=el('i'),text=el('div'),head=el('strong',stop.alley),goals=el('ul'),again=have.some(Boolean)||shown
   li.style.setProperty('--gold',theme.gold);li.style.setProperty('--aqua',theme.aqua)
   if(models)face.style.backgroundImage='url('+portrait(champion.look,{width:128,height:128})+')'
   head.append(el('small',stop.rule));text.append(head,el('p',open?stop.about:'Reach one goal in '+stops[i-1].alley+' to open this alley.'))
   stop.goals.forEach(([name],k)=>{
     const code=codeOf(stop,k),row=el('li','',have[k]?'met':''),isNew=fresh.includes(code)
     row.innerHTML=star;row.append(el('span',name),el('span',have[k]?isNew?'New. ':'Reached. ':'Not reached. ','spoken'))
     if(isNew&&!still){row.classList.remove('met');timers.push(setTimeout(()=>{row.classList.add('met','new');sfx('badge',fresh.indexOf(code));sparkle(row.querySelector('svg'),2,golden)},700+500*fresh.indexOf(code)))}
     else if(isNew)row.classList.add('new')
     goals.append(row)
   })
   li.append(face,text,goals)
   if(open){
     const go=el('button',again?'Play '+stop.champion+' again':'Play '+stop.champion);go.type='button';go.className=again?'':'primary'
     go.onclick=()=>start(stop);li.append(go)
   }
   return li
 }
 function page(){
   for(const t of timers.splice(0))clearTimeout(t)
   const earned=progressOf(people[who].called).earned,total=stops.flatMap(s=>reached(earned,s)).filter(Boolean).length
   $('#tourSum').textContent=total+' / '+stops.length*3
   $('#tourWho').hidden=people.length<2||!!match
   $('#tourWho').replaceChildren(...people.slice(0,6).map((p,i)=>{const b=el('button',p.called);b.type='button';b.setAttribute('aria-pressed',String(i===who));b.onclick=()=>{who=i;page();$('#tourWho').children[i].focus()};return b}))
   $('#tourMatch').hidden=!match
   const list=stops.map((s,i)=>[s,i]).filter(([s])=>!match||s===match.stop),at=match?stops.indexOf(match.stop):-1,next=match&&stops[at+1]
   if(match){
     const {result,stop}=match,gain=fresh.length*worth
     $('#tourMatch').replaceChildren(el('b',result.score),el('span',match.who),el('b',result.theirs),el('span',stop.champion),el('q',result.won?stop.says.win:stop.says.lose))
     $('#tourNote').textContent=fresh.length?fresh.length+(fresh.length===1?' new goal':' new goals')+', ★ +'+gain+' for the pro shop':have(earned,stop)?'No new goals this time':'Reach one goal to open the next alley'
     if(streak)$('#tourNote').textContent+=' · '+(streak.days>1?streak.days+'-day streak':'Your streak starts today')+[streak.gift&&', you won the '+title(streak.gift),streak.stars+(streak.badge?2:0)&&', ★ +'+(streak.stars+(streak.badge?2:0))].filter(Boolean).join('')
     $('#tourMatch').classList.toggle('won',result.won)
   }else $('#tourNote').textContent='Five frames, you against the champion. Every goal earns ★ '+worth+'.'
   $('#stops').replaceChildren(...list.map(([s,i])=>card(s,i,earned)))
   const on=$('#tourNext');on.hidden=!next||!isOpen(earned,at+1)
   if(next){on.textContent='Next: '+(({label,name})=>label??name)(themes.find(t=>t.name===next.alley));on.onclick=()=>start(next)}
   $('#tourAll').hidden=!match;$('#tourAll').onclick=()=>{match=null;fresh=[];streak=null;page();box.scrollTop=0}
   $('#tourBack').textContent='Main menu';$('#tourBack').hidden=!match
 }
 const have=(earned,stop)=>reached(earned,stop).some(Boolean)
 $('#tourBack').onclick=$('#tourClose').onclick=()=>box.close()
 box.onclose=()=>{for(const t of timers.splice(0))clearTimeout(t);going()}
 page();box.showModal();box.scrollTop=0
 if(!still&&(match?.result.won||streak?.gift)){sfx(streak?.gift?'jackpot':'gleam');fireworks(box,3)}
 // With this many alleys, start at the first one that is still waiting for a goal.
 const waiting=$('#stops .primary')
 if(!match&&waiting&&waiting!==$('#stops button'))waiting.closest('li').scrollIntoView({block:'center'})
 ;(match&&!$('#tourNext').hidden?$('#tourNext'):waiting??$('#stops button'))?.focus({preventScroll:true})
}
