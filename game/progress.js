import {dayNumber,weekOf,weekLabel} from './clock.js'
import {bendText} from './letters.js'
import {modes,scores} from './modes.js'
import {starsOf,balance,unlocked,priceOf,wonOnly,openedBefore,pantsFor,countOpen,total as allUnlocks,starRules} from './unlocks.js'
import {seasonAt,startOf,monthOf,tierOf,counted,first,grace} from './season.js'
import {prizeOf,idsOf} from './costumes.js'
import {joined,streakOf,advance} from './streak.js'
import {honors,headshot,portraitScale} from './fame.js'
import {submit,standings,seasonBoard,sharing,share} from './leaderboard.js'

// A completed scorecard is the unit of progress. Count fresh racks and
// spare attempts separately, including the fill balls in the tenth frame.
export function summarize(frames,mode){
 const score=scores(frames,mode)[9]
 if(!Number.isInteger(score))return null
 let racks=0,strikes=0,attempts=0,spares=0,run=0,bestRun=0
 for(const [i,frame] of frames.entries()){
   const full=mode.pins(i+1)
   let left=full,fresh=true
   for(const n of frame){
     if(fresh){
       racks++
       if(n===full){strikes++;run++;bestRun=Math.max(bestRun,run)}
       else run=0
       fresh=n===full
       left=full-n
     }else{
       attempts++
       if(n===left)spares++
       run=0
       fresh=true
     }
   }
 }
 return {score,racks,strikes,attempts,spares,bestRun}
}
export const awards=[
 ['first','01','First game','Finish a game in any mode.'],
 ['strike','X','Strike','Clear a Classic rack in one throw.'],
 ['spare','/','Spare','Convert a Classic spare.'],
 ['turkey','XXX','Turkey','Roll three strikes in a row in Classic.'],
 ['rescue','–/','Gutter recovery','Make a spare after a gutter ball.'],
 ['split','7·10','7–10 split','Pick up the two back corners together.'],
 ['two','200','Double century','Score at least 200 in Classic.'],
 ['perfect','300','Perfect game','Bowl a 300 in Classic.'],
 ['daily','★','Daily winner','Complete a daily challenge.'],
 ['rival','VS','Bot beater','Finish ahead of every bot in a Classic game.'],
 ['champ','VS+','Top of the alley','Beat three hard bots in one Classic game.'],
 ['week','7','Regular','Bowl seven days in a row.']
]
// Targets are best results in one game, identical across devices and time zones.
const goals=[
 [0,'strikes',2,'Double trouble','Roll two strikes'],
 [0,'score',110,'Triple digits','Score 110 points'],
 [1,'score',220,'Pile driver','Knock down 220 pins'],
 [0,'spares',2,'Clean sweep','Make two spares'],
 [0,'bestRun',2,'Back to back','Roll two strikes in a row'],
 [2,'score',480,'Big hitter','Knock down 480 pins'],
 [0,'score',135,'Raise the bar','Score 135 points'],
 [0,'spares',3,'Second chances','Make three spares'],
 [1,'score',260,'High stack','Knock down 260 pins'],
 [0,'strikes',3,'Strike zone','Roll three strikes'],
 [2,'score',400,'Heavy traffic','Knock down 400 pins']
]
export const today=()=>dayNumber()
export function goal(day=today()){
 const [mode,metric,target,title,task]=goals[day%goals.length]
 return {day,mode,metric,target,title,task:task+' in one '+modes[mode].name+' game.',short:task+(mode?' in '+modes[mode].name:'')}
}

const key='neon-lanes.progress.v1'
const normalize=name=>name.trim().toLowerCase()
// A best score gets a * when it was made with Assist. `clean` is the best one without it,
// and is only kept once there has been a game with it.
const cleanOf=s=>s?.clean??s?.best??0
const helped=s=>s.best>cleanOf(s)
export const highOf=s=>s.best+(helped(s)?'*':'')
let memory,temporary=false
function read(){
 if(temporary)return memory
 try{
   const value=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(value?.profiles)&&Array.isArray(value?.recent)){
     for(const p of value.profiles)p.stats=p.stats.map(renew)
     return value
   }
 }catch{}
 return {profiles:[],recent:[]}
}
function save(data){
 memory=data
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch{temporary=true}
}
const blank=()=>({games:0,sum:0,best:0,racks:0,strikes:0,attempts:0,spares:0})
// Mega Rack got heavier pins, so everyone starts over there. `earlier` keeps the stars of
// the games before that. Shares from other devices may still be from before.
const renew=(s,i)=>!modes[i]?.slot||!s||'earlier' in s?s:{...blank(),earlier:(s.games||0)+(s.strikes||0)}
function profile(name){
 return {name,stats:modes.map(blank).map(renew),earned:[],days:0}
}
const find=(data,name)=>data.profiles.find(p=>normalize(p.name)===normalize(name))
// A bowler with a card (card.js) plays on several devices. Each device keeps its
// own share here, and the others' shares are added on top when it is shown.
let linked={name:'',parts:[]},changed=()=>{}
export function linkProgress(name,parts,claimed=false){linked={name,parts,claimed}}
export const onProgress=action=>{changed=action}
export function progressOf(name,data=read()){
 const own=find(data,name)??profile(name),parts=linked.name&&normalize(linked.name)===normalize(name)?linked.parts:[]
 const all={...own,card:linked.claimed&&normalize(linked.name)===normalize(name),stats:own.stats.map(s=>({...s})),earned:[...own.earned],unlocked:[...own.unlocked??[]],spent:own.spent??0,prizes:{...own.prizes}}
 for(const part of parts){
   all.stats.forEach((s,i)=>{
     const more=renew(part.stats?.[i],i)
     s.clean=Math.max(cleanOf(s),cleanOf(more));s.best=Math.max(s.best,more?.best||0)
     for(const k in s)if(k!=='best'&&k!=='clean')s[k]+=more?.[k]||0
   })
   all.earned=[...new Set([...all.earned,...part.earned??[]])]
   all.unlocked=[...new Set([...all.unlocked,...part.unlocked??[]])]
   all.spent+=part.spent||0
   for(const [k,n] of Object.entries(part.prizes??{}))all.prizes[k]=(all.prizes[k]??0)+n
   all.days+=part.days||0;all.bonus=(all.bonus??0)+(part.bonus||0)
   if(part.day===all.day)all.progress=Math.max(all.progress,part.progress)
   else if(part.day>(all.day??0)){all.day=part.day;all.progress=part.progress}
 }
 all.run=joined([own.run,...parts.map(p=>p.run)])
 return all
}
// Everyone with a record on this device.
export const bowlers=()=>read().profiles.map(({name,generation})=>({name,generation}))
// This device's share of a bowler, to send to the others.
export function shareOf(name){
 const p=find(read(),name)
 if(!p)return null
 const {name:_,...share}=p
 return share
}
// A reset travels as a normal device share, including on older room servers.
export function freshShare(generation){
 const {name,...share}=profile('')
 return {...share,generation}
}
export function clearRecord(name,generation){
 const data=read(),same=p=>normalize(p.name)===normalize(name)
 const ids=new Set(data.recent.filter(same).map(r=>r.id))
 const game=JSON.parse(localStorage.getItem('neon-lanes.game')||'null')
 if(game?.players?.length===1&&same(game.players[0])){
   ids.add(game.match+'-0')
   localStorage.removeItem('neon-lanes.game')
   const resume=document.querySelector('#resume')
   if(resume)resume.hidden=true
 }
 data.profiles=data.profiles.filter(p=>!same(p))
 data.profiles.push({name,...freshShare(generation)})
 data.recent=data.recent.filter(p=>!same(p));if(data.goes)delete data.goes[normalize(name)]
 if(data.shots)data.shots=data.shots.filter(r=>!ids.has(r.id))
 save(data)
 if(temporary)throw Error('Cannot persist reset')
}
export function renameProgress(from,to){
 const data=read(),p=find(data,from)
 if(!p||normalize(from)!==normalize(to)&&find(data,to))return
 p.name=to;p.was=[...new Set([...p.was??[],from])].slice(-4);const goes=data.goes?.[normalize(from)];if(goes){delete data.goes[normalize(from)];data.goes[normalize(to)]=goes}
 save(data)
}
// `railed` games had the bumpers up. They count here, but not on the leaderboard.
// `lane` is the oil and the throws of a ranked game. Other games have none. `assisted`
// games had the pro's advice on every ball.
export function record(id,name,frames,mode,special=[],railed=false,day=today(),look,lane,assisted=false){
 const result=summarize(frames,mode)
 if(!result)return
 const data=read(),before=progressOf(name)
 const prior=data.recent.find(row=>row.id===id)
 if(prior)return prior
 let player=find(data,name)
 if(!player){player=profile(name);data.profiles.push(player)}
 const index=modes.indexOf(mode),stats=player.stats[index],daily=goal(day)
 const row={id,name,earned:[],railed,ranked:!!lane&&!railed,assisted,score:result.score,best:result.score>before.stats[index].best&&before.stats[index].games>0}
 if(assisted)stats.clean=cleanOf(stats)
 else if(stats.clean!==undefined)stats.clean=Math.max(result.score,stats.clean)
 stats.games++;stats.sum+=result.score;stats.best=Math.max(result.score,stats.best)
 for(const field of ['racks','strikes','attempts','spares'])stats[field]+=result[field]
 function award(code){
   if(!player.earned.includes(code)){player.earned.push(code);if(!before.earned.includes(code))row.earned.push(code)}
 }
 award('first')
 if(index===0){
   if(result.strikes)award('strike')
   if(result.spares)award('spare')
   if(result.bestRun>=3)award('turkey')
   if(result.score>=200)award('two')
   if(result.score===300)award('perfect')
   for(const code of special)if(code==='split'||code==='rescue')award(code)
 }
 if(index===daily.mode){
   if(player.day!==day){player.day=day;player.progress=0}
   const reached=Math.max(player.progress,before.day===day?before.progress:0)
   player.progress=Math.max(reached,result[daily.metric])
   row.progress=Math.min(daily.target,player.progress)
   row.target=daily.target
   if(reached<daily.target&&player.progress>=daily.target){
     player.days++;row.daily=true;award('daily')
   }
 }
 const streak=advance(player,before,day,look)
 if(streak){row.streak=streak;if(streak.days>=7)award('week')}
 const goes=goesOf(data,name);goes.n=Math.min(mostGoes,goes.n+1)
 data.recent.unshift(row)
 const now=progressOf(name,data)
 row.stars=starsOf(now)-starsOf(before);row.purse=balance(now)
 data.recent.length=Math.min(256,data.recent.length)
 save(data)
 if(!railed)submit(id,name,frames,mode.name,player.generation,look,lane,assisted)
 changed()
 return row
}

// Achievements that depend on how the others did, once the whole game is over.
export function honor(id,name,codes){
 const data=read(),row=data.recent.find(r=>r.id===id),player=find(data,name)
 if(!row||!player)return
 const before=progressOf(name,data)
 for(const code of codes)if(!player.earned.includes(code)){player.earned.push(code);if(!before.earned.includes(code))row.earned.push(code)}
 const now=progressOf(name,data);row.stars+=starsOf(now)-starsOf(before);row.purse=balance(now)
 save(data);changed()
}

const $=s=>document.querySelector(s)
const pct=(n,d)=>d?Math.round(n*100/d)+'%':'—'
function node(tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 return el
}
// Where a bowler stands in the ranked season, in one line.
function qualifying(s){
 const scores=s.scores??[]
 return scores.length? scores.length+'/'+counted+' · Provisional '+Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+' · '+toGo(scores.length):toGo(s.games)
}
export async function seasonOf(name){
 if(!sharing()||!seasonAt(Date.now()))return ''
 const {season,mine}=await seasonBoard(),s=mine.find(m=>normalize(m.name)===normalize(name))
 return s?'Season '+season+'  ·  '+(s.place?tierOf(s.rating).name+', rating '+s.rating+', '+nth(s.place)+' place':qualifying(s)):''
}
// One thing to go for in the next game: today's challenge first, then the easiest
// achievement that is left, then their own best score.
export function nextGoal(name){
 const p=progressOf(name),daily=goal(),reached=p.day===daily.day?Math.min(p.progress,daily.target):0
 if(reached<daily.target)return {title:'Today’s challenge',text:daily.task,mode:daily.mode,at:reached,target:daily.target}
 const left=['strike','spare','turkey','rival','two','rescue','champ','split','perfect'].find(code=>!p.earned.includes(code)),award=awards.find(a=>a[0]===left)
 if(award)return {title:award[2],text:award[3],mode:0}
 return {title:'Beat your best',text:'Your best Classic game is '+p.stats[0].best+'.',mode:0}
}
// The short version, for a league night, where the ranking has the stage.
export function showResults(rows,mode){
 const box=$('#highlights')
 box.replaceChildren()
 for(const r of rows.filter(Boolean)){
   const notes=[]
   if(r.best)notes.push('Personal best'+(r.assisted?' with Assist':''))
   if(r.daily)notes.push('Daily challenge complete')
   else if(r.target)notes.push('Daily best '+r.progress+' / '+r.target)
   for(const code of r.earned)if(code!=='daily')notes.push(awards.find(a=>a[0]===code)[2])
   if(r.streak)notes.push(r.streak.days+'-day streak')
   if(r.stars)notes.push('★ +'+r.stars+(r.purse?', '+r.purse+' to spend':''))
   if(r.railed&&sharing())notes.push('Bumper games stay off the leaderboard')
   if(notes.length)box.append(node('div',r.name+'  ·  '+notes.join('  ·  ')))
 }
 box.hidden=!rows.some(Boolean)
 const button=node('button','Stats & achievements')
 button.onclick=()=>openProgress(rows.filter(Boolean).map(r=>r.name),mode)
 box.append(button)
 const ranked=rows.filter(r=>r?.ranked)
 for(const r of ranked)seasonOf(r.name).then(text=>{
   if(!text||!button.isConnected)return
   button.before(node('div',r.name+'  ·  '+text));box.hidden=false
 }).catch(()=>{})
}
const nth=n=>n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]??'th')
const toGo=games=>counted-games+(counted-games===1?' more game':' more games')+' for a rank'

// Bowlers with a finished game in this mode, best score first.
export function ranking(profiles,index){
 return profiles.map(p=>({name:p.name,...p.stats[index]})).filter(s=>s.games)
   .sort((a,b)=>b.best-a.best||b.sum/b.games-a.sum/a.games||a.name.localeCompare(b.name))
}
// Bulbs evenly around the board's frame, sorted into three layers that take
// turns to light. The rows below them change the board's height.
function wire(box,bulbs){
 const w=box.clientWidth-23,h=box.clientHeight-23
 if(w<=0||h<=0)return
 const nx=Math.round(w/25);let ny=Math.round(h/25)
 while((nx+ny)%3)ny++
 const spots=[]
 for(let i=0;i<nx;i++)spots.push([i/nx*w,0])
 for(let i=0;i<ny;i++)spots.push([w,i/ny*h])
 for(let i=nx;i>0;i--)spots.push([i/nx*w,h])
 for(let i=ny;i>0;i--)spots.push([0,i/ny*h])
 const bulb=([x,y])=>{const el=node('i','');el.style.left=x+11.5+'px';el.style.top=y+11.5+'px';return el}
 bulbs.replaceChildren(...spots.map(bulb),...[0,1,2].map(k=>{
   const lit=node('div','');lit.append(...spots.filter((_,i)=>i%3===k).map(bulb));return lit
 }))
}
new ResizeObserver(()=>{wire($('#lightbox'),$('#bulbs'));fit()}).observe($('#lightbox'))
new ResizeObserver(()=>wire($('#prizeCase'),$('#prizeBulbs'))).observe($('#prizeCase'))
// A long name is set in smaller letters, so that all of it is on the board.
function fit(){
 const cells=$('#career').classList.contains('week')?[...$('#weekWinners').querySelectorAll('.title .letters')]:[...$('#ranks').querySelectorAll('li>:not(.spoken)>.letters:nth-child(2)')]
 if(!$('#career').open)return
 for(const el of cells){el.style.fontSize='';el.classList.remove('wrap')}
 // The gaps between the letters stay, so the first size can still be a little too wide.
 for(let turn=0;turn<3;turn++){
  const sizes=cells.map(el=>{
    const mark=el.querySelector('small'),aside=mark?mark.offsetWidth+5:0,wide=el.scrollWidth
    return wide>el.clientWidth?parseFloat(getComputedStyle(el).fontSize)*(el.clientWidth-aside-2)/(wide-aside):0
  })
  cells.forEach((el,i)=>{
    if(!sizes[i])return
    if(sizes[i]<15&&el.closest('#weekWinners')){
      el.style.fontSize='15px';el.classList.add('wrap')
    }else el.style.fontSize=sizes[i]+'px'
  })
 }
}
// Loose plastic letters, each set a little crooked the way a hand leaves them.
function letters(text){
 const el=node('span','','letters');el.setAttribute('aria-hidden','true')
 el.append(...Array.from(String(text).toUpperCase(),(c,i)=>{
   const l=node('i',c),n=(c.codePointAt(0)*31+i*47)%11-5
   l.style.transform='translateY('+(n*7%5)*.16+'px) rotate('+n*.28+'deg)'
   return l
 }))
 return el
}
// Use the same plastic letters on the season and weekly signs.
function caption(el,text){
 el.replaceChildren(node('span',text,'spoken'),letters(text))
}
export function prizeSign(n){
 const number=['','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten','Eleven','Twelve'][n]
 bendText($('#seasonWelcome'),number?'Season '+number:'New Season')
 caption($('#seasonDate'),monthOf(n))
 caption($('#seasonCostume'),prizeOf(n).name)
 $('#seasonMove').textContent=prizeOf(n).move
}
// Draw only the portraits which come into view, even with many tied winners.
const faces=new WeakMap()
function developFace(el){
 const row=faces.get(el)
 if(!row||!el.isConnected)return
 const url=headshot(row.look)
 if(url){
   el.textContent=''
   el.style.backgroundImage='url('+url+'),radial-gradient(ellipse at 50% 70%,#8366dd,#3c2661 86%,#251835)'
   el.style.backgroundSize=portraitScale(row.look)*100+'% auto,cover'
 }
}
const visibleFaces=typeof IntersectionObserver==='undefined'?null:new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)if(isIntersecting){
   visibleFaces.unobserve(target)
   developFace(target)
 }
})
function weeklyRow(r){
 const li=node('li','','rail'),title=node('div','','title'),badge=node('div','','frame '+['','gold','silver','bronze'][r.place])
 const mat=node('div',r.name.charAt(0).toUpperCase(),'mat')
 badge.append(mat)
 faces.set(mat,r)
 const details=r.games?r.games+(r.games===1?' game':' games')+' · '+Math.round(r.sum/r.games)+' avg':nth(r.place)+' place'
 title.append(letters(r.name),node('div',details,'label'))
 if(r.you)title.classList.add('you')
 const place=letters(r.place),points=letters(r.best)
 place.classList.add('place');points.classList.add('points')
 li.append(place,badge,title,points)
 li.setAttribute('aria-label',nth(r.place)+', '+r.name+(r.you?' (you)':'')+', high game '+r.best+', '+details)
 return li
}
// This device's own record of a bowler, made if it has none.
function own(data,name){
 let player=find(data,name)
 if(!player){player=profile(name);data.profiles.push(player)}
 return player
}
// Goals of the alley tour. They earn what an achievement does. Returns the new ones.
export function earn(name,codes){
 const data=read(),before=progressOf(name,data).earned,player=own(data,name),fresh=codes.filter(code=>!before.includes(code))
 if(!fresh.length)return fresh
 player.earned=[...new Set([...player.earned,...fresh])]
 save(data);changed()
 return fresh
}
// A match of the alley tour is not in the stats, but it counts as bowling today.
export function bowledToday(name,look){
 const data=read(),before=progressOf(name,data),player=own(data,name),streak=advance(player,before,today(),look)
 if(!streak)return
 if(streak.days>=7&&!before.earned.includes('week')){player.earned.push('week');streak.badge=true}
 save(data);changed()
 return streak
}
// Let a bowler keep things they had before those cost anything.
export function grant(name,ids){
 const data=read(),player=own(data,name)
 player.unlocked=[...new Set([...player.unlocked??[],...ids])]
 save(data);changed()
}
// Stars spent only ever go up, so that each device's share can be added together.
function spend(name,price,id){
 const data=read()
 if(balance(progressOf(name,data))<price)return false
 const player=own(data,name)
 player.spent=(player.spent??0)+price
 if(id)player.unlocked=[...new Set([...player.unlocked??[],id])]
 save(data);changed()
 return true
}
export const buy=(name,id)=>!wonOnly(id)&&!unlocked(progressOf(name))(id)&&spend(name,priceOf(id).price,id)
// Once per device: nobody loses what had opened before stars could be spent, or the
// pants of a suit from when it was sold in one piece.
export function keepOpened(){
 try{
   const done=localStorage.getItem('neon-lanes.stars');if(done==='pants')return
   for(const name of new Set([...read().profiles.map(p=>p.name),linked.name].filter(Boolean))){
     const ids=done?[]:openedBefore(progressOf(name)),pants=pantsFor([...ids,...progressOf(name).unlocked])
     if(ids.length||pants.length)grant(name,[...ids,...pants])
   }
   localStorage.setItem('neon-lanes.stars','pants')
 }catch{}
}
// The claw machine is free. A bowler starts with three goes and gets one more every
// day and one for each finished game, with room for five. They are counted on each device.
const mostGoes=5
function goesOf(data,name){
 const saved=(data.goes??={})[normalize(name)],now=today()
 const n=saved?Math.min(mostGoes,saved.n+Math.max(0,now-saved.day)):3
 return data.goes[normalize(name)]={n,day:Math.max(now,saved?.day??0)}
}
export const clawGoes=name=>goesOf(read(),name).n
export function takeGo(name){
 const data=read(),goes=goesOf(data,name)
 if(!goes.n)return false
 goes.n--;save(data)
 return true
}
// Something from the pro shop, or stars, which are kept with the bowler's prizes.
export function winPrize(name,id){
 if(id!=='Stars'){grant(name,[id]);return}
 const data=read(),player=own(data,name)
 player.prizes={...player.prizes,Stars:(player.prizes?.Stars??0)+1}
 save(data);changed()
}
// The prizes of the ranked seasons. The server names the bowlers of this device who
// finished in the top three. `told` hears about what is new.
let told=()=>{}
export const onTrophy=action=>{told=action}
function collect(won=[]){
 const news=[]
 for(const {season,name,place} of won){
   // A bowler may have a new name by now. One that never played here is on a linked device.
   const data=read(),now=find(data,name)?.name??data.profiles.find(p=>p.was?.some(w=>normalize(w)===normalize(name)))?.name??(normalize(linked.name)===normalize(name)?name:null)
   if(!now||idsOf(prizeOf(season)).every(unlocked(progressOf(now))))continue
   grant(now,idsOf(prizeOf(season)));news.push({season,name:now,place})
 }
 if(news.length)told(news)
}
// Asks once after every season, as soon as its result is final.
export async function claimPrizes(){
 const key='neon-lanes.prized',last=seasonAt(Date.now()-grace)-1
 try{
   if(last<1||+localStorage.getItem(key)>=last||!sharing())return
   const {won,closed}=await seasonBoard();collect(won)
   if(closed)localStorage.setItem(key,closed)
 }catch{}
}
export async function champions(){
 if(seasonAt(Date.now())<2)return []
 try{return (await seasonBoard()).champions??[]}catch{return []}
}
// Short versions of both signs, for the lobby wall.
export function career(name){
 const {stats,earned}=progressOf(name),s=stats[0]
 return [['Games',stats.reduce((n,m)=>n+m.games,0)],['Average',s.games?(s.sum/s.games).toFixed(1):'-'],['High game',s.games?highOf(s):'-'],['Strikes',s.racks?pct(s.strikes,s.racks):'-'],['Achievements',awards.filter(([code])=>earned.includes(code)).length+'/'+awards.length]]
}
export async function leaders(podium){
 let rows=[]
 try{const boards=await standings();rows=boards[0].top;podium?.(boards)}catch{}
 if(!rows.length)rows=ranking(read().profiles,0)
 return rows.slice(0,6).map(s=>[s.name,highOf(s)])
}
// The three boards of this page: a bowler's own stats, the high scores and the season.
// Opens on `opened`: 'stats', 'scores' or 'season'.
let claim
// What the button for a bowling card on the high scores does.
export const onClaim=action=>{claim=action}
export function openProgress(names,mode=modes[0],start,opened='stats',closed){
 const modal=$('#career'),data=read(),selector=$('#profileName')
 const profiles=data.profiles.map(p=>progressOf(p.name))
 for(const name of linked.name?[...names,linked.name]:names)if(!profiles.some(p=>normalize(p.name)===normalize(name)))profiles.push(progressOf(name))
 if(!profiles.length)profiles.push(profile('Player 1'))
 selector.replaceChildren(...profiles.map((p,i)=>new Option(p.name,i)))
 selector.selectedIndex=Math.max(0,profiles.findIndex(p=>normalize(p.name)===normalize(names[0]??'')))
 let active=modes.indexOf(mode),view=opened,scope='all',lastWeek=false,nearby=false,online=null,race=null,wanted,failed=false,asked=0
 async function load(){
   const turn=++asked
   online=null;race=null;failed=false
   // Before the first season there is nothing to ask for.
   const season=view==='season'
   if(season&&!seasonAt(Date.now()))return
   try{const found=await(season?seasonBoard(wanted):standings(profiles[selector.selectedIndex].name));if(turn===asked){if(season){race=found;collect(found.won)}else online=found}}catch{if(turn===asked)failed=true}
   if(turn===asked&&modal.open&&view!=='stats')render()
 }
 // The ranked season. Bowlers of this device who are not in the top 50 follow below it.
 function renderSeason(){
   const now=Date.now(),current=race?.current??seasonAt(now),n=race?.season??wanted??Math.max(1,current),days=ms=>{const d=Math.ceil(ms/86400000);return d+(d===1?' day':' days')}
   $('#signMode').replaceChildren(node('span','Season '+n+', '+monthOf(n),'spoken'),letters('Season '+n),letters(monthOf(n).replace(/^(...)\S*/,'$1')))
   $('#seasonBack').disabled=n<=1;$('#seasonOn').disabled=n>=current
   $('#seasons').hidden=current<2
   if(race||!current||failed)honors(race?.champions??[],n,current)
   $('#seasonPlay').hidden=!start||!current||n!==current
   const details=$('#boardInfo'),mine=race?.mine?.find(s=>normalize(s.name)===normalize(profiles[selector.selectedIndex].name))??race?.mine?.[0]
   if(mine?.scores?.length){
     details.append(node('strong',mine.name+' · '+(mine.place?tierOf(mine.rating).name+' · #'+mine.place:qualifying(mine))),
       node('div','Best games · '+mine.scores.join('   ·   ')))
   }
   if(race?.ribbons?.length){
     const history=node('details','')
     history.append(node('summary','My season ribbons'))
     for(const r of race.ribbons)history.append(node('div',monthOf(r.season)+' · '+r.name+' · '+tierOf(r.rating).name+' '+r.rating))
     details.append(history)
   }
   if(current)details.append(node('div',(race?.closed>=n?'Final · ':n<current?'Under review · ':'Ends ')+new Date(startOf(n+1)).toLocaleString()))
   const top=race?.top??[],rows=[...top,...(race?.mine??[]).filter(m=>!top.some(t=>t.you&&normalize(t.name)===normalize(m.name)))]
   list(rows,s=>{
     const li=node('li',''),row=node('div','',s.you||!top.includes(s)?'you':''),tier=s.place&&tierOf(s.rating)
     const badge=node('b',tier?tier.name:'','tier');if(tier)badge.style.background=tier.color
     row.append(letters(s.place??'-'),letters(s.name),letters(s.games),badge,letters(s.place?s.rating:(s.scores?.length??s.games)+'/'+counted))
     if(s.guest===false)row.children[1].prepend(node('small','✓'))
     row.setAttribute('aria-hidden','true')
     li.append(node('span',(s.place?s.place+', ':'')+s.name+(row.className?' (you)':'')+(s.guest?' (guest)':'')+', '+(s.place?tier.name+', rating '+s.rating+', '+s.games+' games':qualifying(s)),'spoken'),row)
     return li
   },rows.length&&mineIn(rows))
   if(!rows.length)notices(!current?['Starts January 1','in '+days(first-now)]:race?['No games yet',n===current?'Be the first':'']:failed?['Sign is offline','Try again later']:['Loading'])
   $('#signTotal').replaceChildren(...!current?[letters('Bowl 5 games for a rank')]:race?[letters(race.left>0?'Ends in':race.left>-grace?'Ended':'Final'),letters(race.left>0?days(race.left):race.bowlers+(race.bowlers===1?' bowler':' bowlers'))]:[letters('-')])
   $('#progressNote').textContent='A new season starts on the 1st of every month at midnight Pacific time, and everyone starts over. Every Classic game you finish on Pro lanes counts, unless you use bumpers. Everybody bowls on the same oil, and it changes on the 1st, 8th, 15th and 22nd. Swipes stray the least, because buttons and sliders could repeat the same shot all night. Your rating is the average of your '+counted+' best games, so another game never lowers it. The top 3 win the costume of the month and its move two days after the season ends, when late games are in. '+
     'Ranks: Bronze, Silver from 120, Gold from 150, Platinum from 180, Diamond from 210 and Legend from 240.'+(sharing()?'':' Your games do not count while sharing is off.')
 }
 // Who is asking: the bowler picked under My Stats, or else anyone from this device.
 const mineIn=rows=>rows.find(s=>s.you&&normalize(s.name)===normalize(profiles[selector.selectedIndex].name))??rows.find(s=>s.you)
 // The rows of a board. Your own place also stands on top when it is further down.
 function list(rows,line,me){
   const lines=rows.map(line)
   if(me&&!rows.slice(0,6).includes(me)){const li=line(me);li.className='pinned';li.prepend(node('span','Your place: ','spoken'));lines.unshift(li)}
   $('#ranks').replaceChildren(...lines)
 }
 function notices(lines){
   $('#ranks').append(...lines.filter(Boolean).map(line=>{
     const li=node('li','','notice');li.append(node('span',line,'spoken'),letters(line));return li
   }))
 }
 function renderWeekly(){
   const board=online?.[active],rows=(lastWeek?board?.previous:board?.weekly)??[]
   const counts=board?.weekCounts?.[+lastWeek],summary=$('#weekSummary')
   caption($('#weeklyTitle'),'Weekly Top 3')
   $('#weekDates').textContent=weekLabel((board?.week??weekOf())-Number(lastWeek))
   $('#olderWeek').disabled=lastWeek
   $('#newerWeek').disabled=!lastWeek
   $('#weekMode').textContent=modes[active].name
   const list=$('#weekWinners')
   list.replaceChildren(...rows.map(weeklyRow))
   if(!rows.length){
     const label=failed?'Sign is offline':!board?'Loading…':!board.weekly?'Weekly scores unavailable':lastWeek?'No scores last week':'Be the first to bowl this week!'
     list.append(node('li',label,'empty'))
   }
   for(const mat of list.querySelectorAll('.mat'))if(visibleFaces)visibleFaces.observe(mat);else developFace(mat)
   summary.replaceChildren()
   if(counts)summary.append(node('b',counts.bowlers),counts.bowlers===1?' bowler · ':' bowlers · ',node('b',counts.games),counts.games===1?' game':' games',lastWeek?' last week':' this week',node('br',''))
   summary.append('Resets Monday at midnight Pacific time.')
   if(board?.medals?.length)summary.append(node('div','Career podiums · '+board.medals.map(m=>nth(m.place)+' × '+m.wins).join(' · ')))
   $('#progressNote').textContent='One shared game without bumpers qualifies. House and Pro lanes both count. Tied high games share a place.'
 }
 function renderBoard(){
   const season=view==='season',local=!season&&scope==='here'
   $('#statModes').hidden=$('#scopes').hidden=season;$('#seasons').hidden=$('#seasonPlay').hidden=true
   $('#signHead').replaceChildren(...['','Bowler','Games',...season?['Rank','Rating']:['Avg','High']].map(t=>node('span',t)))
   Array.from($('#scopes').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(scope===scopes[i][0])))
   $('#shareScores').checked=sharing();$('#claimName').hidden=season||local||scope==='week'||!!linked.name
   const info=$('#boardInfo');info.replaceChildren()
   if(season){renderSeason();rails();return}
   if(scope==='week'){renderWeekly();return}
   const board=online?.[active],near=board?.near??[],around=!local&&nearby&&near.length
   const here=ranking(data.profiles,active),rows=local?here:around?near:board?.top??[],known=local||online
   if(!local&&board){
     const mine=mineIn(near),jump=node('button',around?'Show top 50':'Jump to me')
     info.append(node('strong',board.bowlers+' bowlers'+(mine?' · '+mine.name+' #'+mine.place:'')))
     if(mine){
       jump.onclick=()=>{nearby=!around;render();$('#boardInfo button')?.focus({preventScroll:true});$('#boardInfo').scrollIntoView({block:'start'})}
       info.append(jump)
     }
   }
   const total=local?data.profiles.reduce((n,p)=>n+p.stats.reduce((m,s)=>m+s.games,0),0):online?.reduce((n,m)=>n+m.games,0)
   const bowlers=local?here.length:online?.[active].bowlers
   $('#signMode').replaceChildren(letters(modes[active].name))
   // Somebody who is not in the top 50 still sees their own best.
   const own=profiles[selector.selectedIndex],stats=own.stats[active]
   const selected=rows.find(r=>r.you&&normalize(r.name)===normalize(own.name))
   const me=local||!rows.length?null:selected??mineIn(near)??mineIn(rows)??(stats.games?{name:own.name,...stats,you:true,out:true}:null)
   list(rows,s=>{
     // Equal best scores share a place.
     const place=s.out?'-':s.place??rows.findIndex(o=>o.best===s.best)+1
     const li=node('li',''),row=node(local?'button':'div','',s.you?'you':'')
     row.append(...[place,s.name,s.games,Math.round(s.sum/s.games),highOf(s)].map(letters))
     if(s.guest===false)row.children[1].prepend(node('small','✓'))
     if(Number(place)>=100)row.children[0].style.fontSize=(40/String(place).length)+'px'
     const said=(s.out?'Not in the top 50':place)+', '+s.name+(s.you?' (you)':'')+(s.guest?' (guest)':'')+', high game '+s.best+(helped(s)?' with Assist':'')+', average '+Math.round(s.sum/s.games)+', '+s.games+(s.games===1?' game':' games')
     if(local){
       row.setAttribute('aria-label',said+'. Show stats')
       row.onclick=()=>{
         selector.selectedIndex=profiles.findIndex(p=>p.name===s.name)
         turn('stats')
       }
     }else li.append(node('span',said,'spoken'))
     li.append(row);return li
   },me)
   const star=rows.some(helped)?' A * means Assist was on.':''
   if(!rows.length)notices(known?['No scores yet','Be the first']:failed?['Sign is offline','Try again later']:['Loading'])
   rails()
   $('#signTotal').replaceChildren(node('span',known?total+' games bowled in all modes, '+bowlers+(bowlers===1?' bowler in ':' bowlers in ')+modes[active].name:'','spoken'),letters('Games bowled'),letters(known?total.toLocaleString('en'):'-'))
   $('#progressNote').textContent=temporary?'Storage unavailable. Scores last until you close this page.':local?'High game first. Counts every game finished on this device. Tap a name for their stats.'+star:(around?'Nearby scores. ':'Top 50, high game first. ')+'Your names are in red. Games bowled counts every mode since this sign went up. ✓ means the name belongs to that bowler’s card. Everyone else is a guest.'+(linked.name?'':' Make a card to claim yours.')+star
 }
 // A real board has empty rails waiting for more names.
 function rails(){
   for(let i=$('#ranks').children.length;i<8;i++){const li=node('li','');li.setAttribute('aria-hidden','true');$('#ranks').append(li)}
 }
 function render(){
   modal.dataset.day=today()
   const board=view!=='stats'
   visibleFaces?.disconnect()
   modal.classList.toggle('week',view==='scores'&&scope==='week')
   modal.classList.toggle('ranked',board);modal.classList.toggle('season',view==='season')
   bendText($('#neonSign'),{stats:'My Stats',scores:'High Scores',season:'Season'}[view])
   for(const b of $('#views').children)b.setAttribute('aria-pressed',String(b.dataset.view===view))
   Array.from($('#statModes').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(active===i)))
   if(board){
     renderBoard()
     // Before the first season, or without a way to play, there is nothing on the plate.
     $('#plate').hidden=view==='season'&&$('#seasons').hidden&&$('#seasonPlay').hidden
     fit();return
   }
   $('#plate').hidden=false
   $('#statModes').hidden=false
   const p=profiles[selector.selectedIndex],s=p.stats[active],daily=goal(),streak=streakOf(progressOf(p.name,data),today())
   modal.dataset.day=daily.day
   const amount=p.day===daily.day?Math.min(p.progress,daily.target):0
   $('#goalTitle').textContent=daily.title
   $('#goalText').textContent=daily.task
   $('#goalStatus').textContent=amount===daily.target?'Complete ✓':amount+' / '+daily.target
   $('#goalPins').innerHTML=Array.from({length:10},(_,i)=>'<svg viewBox="0 0 18 40"'+(amount*10>=daily.target*(i+1)?' class=down':'')+'><path d="M9 1c3 0 4 2 4 5 0 4-2 5-1.5 9 .7 4 5 8 5 14 0 5-2 8-3 10h-9c-1-2-3-5-3-10 0-6 4.3-10 5-14C7 11 5 10 5 6c0-3 1-5 4-5z"/><path d="M6 12h6M6 15h6"/></svg>').join('')
   $('#dailyPlay').hidden=!start
   $('#dailyPlay').textContent='Play '+modes[daily.mode].name
   $('#dailyPlay').onclick=start?()=>{modal.close();start(goal().mode,p.name)}:null
   $('#signMode').replaceChildren(node('h3',p.name,'spoken'),letters(p.name))
   const lines=[[modes[active].name+' games',s.games],['Average',s.games?(s.sum/s.games).toFixed(1):'-'],['High game',s.games?highOf(s):'-'],
     [active?'Racks cleared':'Strikes',s.racks?pct(s.strikes,s.racks):'-'],active?['Pins',s.sum.toLocaleString('en')]:['Spares',s.attempts?pct(s.spares,s.attempts):'-'],['Challenges won',p.days],['Day streak',streak.days],['Longest streak',streak.best],['Stars to spend',balance(progressOf(p.name,data))],['Pro shop',countOpen(progressOf(p.name,data))+'/'+allUnlocks]]
   $('#tally').replaceChildren(...lines.map(([label,value])=>{
     const li=node('li','');li.append(node('span',label+': '+(value==='-'?'none yet':value),'spoken'),letters(label),letters(value));return li
   }))
   $('#earnedCount').textContent=awards.filter(([code])=>p.earned.includes(code)).length+' / '+awards.length
   const felt=['#b3202c','#1d6d77','#c98312','#2c3f86','#7a2a6b','#2f7040']
   $('#badges').replaceChildren(...awards.map(([code,icon,title,desc],i)=>{
     const done=p.earned.includes(code),el=node('div','',done?'earned':'')
     el.style.setProperty('--felt',felt[i%felt.length]);el.style.setProperty('--tilt',(i*5%9-4)*2+'deg')
     const patch=node('b',icon);patch.setAttribute('aria-hidden','true')
     el.append(patch,node('strong',title),node('span',done?'Earned. ':'Not earned. ','spoken'),node('span',desc))
     return el
   }))
   $('#progressNote').textContent=temporary?'Storage unavailable. Progress lasts until you close this page.':(active?'A cleared rack is every pin down in one throw.':'Strikes are per fresh rack and spares per try, bonus rolls included.')+(helped(s)?' A * means Assist was on.':'')+' Counts games finished on '+(linked.parts.length&&normalize(linked.name)===normalize(p.name)?'all your linked devices':'this device')+'. Use a different name for each bowler. '+starRules.replace('here','in the pro shop')
 }
 $('#statModes').replaceChildren(...modes.map(({name},i)=>{
   const b=node('button',name)
   b.onclick=()=>{active=i;render()}
   return b
 }))
 function turn(to){
   view=to;wanted=undefined;if(view!=='stats')load()
   render();modal.scrollTop=0;focusView()
 }
 const focusView=()=>$('#views [data-view='+view+']').focus({preventScroll:true})
 for(const b of $('#views').children)b.onclick=()=>{if(b.dataset.view!==view)turn(b.dataset.view)}
 function browseWeek(previous){
   lastWeek=previous;render()
   $(lastWeek?'#newerWeek':'#olderWeek').focus({preventScroll:true})
 }
 $('#olderWeek').onclick=()=>browseWeek(true)
 $('#newerWeek').onclick=()=>browseWeek(false)
 const scopes=[['all','All time'],['week','Weekly'],['here','This device']]
 $('#scopes').replaceChildren(...scopes.map(([value,label])=>{
   const b=node('button',label)
   b.onclick=()=>{scope=value;nearby=false;lastWeek=false;if(value!=='here'&&(!online||failed))load();render()}
   return b
 }))
 const browse=by=>{if(!race)return;wanted=race.season+by;if(wanted===race.current)wanted=undefined;load();render()}
 $('#seasonBack').onclick=()=>browse(-1)
 $('#seasonOn').onclick=()=>browse(1)
 $('#claimName').onclick=()=>{
   const who=profiles[selector.selectedIndex].name
   // The bowler may have another name now, so start over with that one.
   claim(who,name=>{clearInterval(refresh);openProgress([name,...names.filter(n=>normalize(n)!==normalize(who))],modes[active],start,view,closed)})
 }
 $('#seasonPlay').onclick=()=>{modal.close();start(0,profiles[selector.selectedIndex].name,true)}
 $('#shareScores').onchange=async e=>{await share(e.target.checked);if(view!=='stats')load()}
 selector.onchange=render
 $('#careerClose').onclick=()=>modal.close()
 if(view!=='stats')load()
 render()
 if(!modal.open)modal.showModal()
 modal.scrollTop=0;focusView()
 const refresh=setInterval(()=>{if(+modal.dataset.day!==today()){modal.dataset.day=today();if(view!=='stats')load();render()}},30000)
 modal.onclose=()=>{visibleFaces?.disconnect();clearInterval(refresh);closed?.()}
}

// A score alone cannot distinguish a gutter from a miss, or identify a
// 7–10. Keep that evidence across reloads without changing room messages.
export function observe(id,seq,spare,gutter,cornerPair){
 const data=read()
 data.shots??=[]
 let game=data.shots.find(r=>r.id===id)
 if(!game&&!cornerPair&&!gutter)return
 if(!game){
   game={id,earned:[]};data.shots.unshift(game);data.shots=data.shots.slice(0,32)
 }
 if(spare&&game.seq===seq-1&&game.leave&&!game.earned.includes(game.leave))game.earned.push(game.leave)
 game.seq=seq
 game.leave=cornerPair?'split':gutter?'rescue':null
 save(data)
}
export function specials(id){
 return read().shots?.find(r=>r.id===id)?.earned??[]
}
