import {modes,scores} from './modes.js'
import {submit,standings,sharing,share} from './leaderboard.js'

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
 ['daily','★','Daily winner','Complete a daily challenge.']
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
export const today=()=>Math.floor(Date.now()/86400000)
export function goal(day=today()){
 const [mode,metric,target,title,task]=goals[day%goals.length]
 return {day,mode,metric,target,title,task:task+' in one '+modes[mode].name+' game.'}
}

const key='neon-lanes.progress.v1'
const normalize=name=>name.trim().toLowerCase()
let memory,temporary=false
function read(){
 if(temporary)return memory
 try{
   const value=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(value?.profiles)&&Array.isArray(value?.recent))return value
 }catch{}
 return {profiles:[],recent:[]}
}
function save(data){
 memory=data
 try{localStorage.setItem(key,JSON.stringify(data))}
 catch{temporary=true}
}
const blank=()=>({games:0,sum:0,best:0,racks:0,strikes:0,attempts:0,spares:0})
function profile(name){
 return {name,stats:modes.map(blank),earned:[],days:0}
}
const find=(data,name)=>data.profiles.find(p=>normalize(p.name)===normalize(name))
export function record(id,name,frames,mode,special=[],day=today()){
 const result=summarize(frames,mode)
 if(!result)return
 const data=read()
 const prior=data.recent.find(row=>row.id===id)
 if(prior)return prior
 let player=find(data,name)
 if(!player){player=profile(name);data.profiles.push(player)}
 const index=modes.indexOf(mode),stats=player.stats[index],daily=goal(day)
 const row={id,name,earned:[],best:result.score>stats.best&&stats.games>0}
 stats.games++;stats.sum+=result.score;stats.best=Math.max(result.score,stats.best)
 for(const field of ['racks','strikes','attempts','spares'])stats[field]+=result[field]
 function award(code){
   if(!player.earned.includes(code)){player.earned.push(code);row.earned.push(code)}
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
   const before=player.progress
   player.progress=Math.max(before,result[daily.metric])
   row.progress=Math.min(daily.target,player.progress)
   row.target=daily.target
   if(before<daily.target&&player.progress>=daily.target){
     player.days++;row.daily=true;award('daily')
   }
 }
 data.recent.unshift(row)
 data.recent.length=Math.min(256,data.recent.length)
 save(data)
 submit(id,name,frames,mode.name)
 return row
}

const $=s=>document.querySelector(s)
const pct=(n,d)=>d?Math.round(n*100/d)+'%':'—'
function node(tag,text,cls){
 const el=document.createElement(tag)
 el.textContent=text
 if(cls)el.className=cls
 return el
}
export function showResults(rows,mode){
 const box=$('#highlights')
 box.replaceChildren()
 for(const r of rows.filter(Boolean)){
   const notes=[]
   if(r.best)notes.push('Personal best')
   if(r.daily)notes.push('Daily challenge complete')
   else if(r.target)notes.push('Daily best '+r.progress+' / '+r.target)
   for(const code of r.earned)if(code!=='daily')notes.push(awards.find(a=>a[0]===code)[2])
   if(notes.length)box.append(node('div',r.name+'  ·  '+notes.join('  ·  ')))
 }
 box.hidden=!rows.some(Boolean)
 const button=node('button','Stats & achievements')
 button.onclick=()=>openProgress(rows.filter(Boolean).map(r=>r.name),mode)
 box.append(button)
}

// Bowlers with a finished game in this mode, best score first.
export function ranking(profiles,index){
 return profiles.map(p=>({name:p.name,...p.stats[index]})).filter(s=>s.games)
   .sort((a,b)=>b.best-a.best||b.sum/b.games-a.sum/a.games||a.name.localeCompare(b.name))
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
export function openProgress(names,mode=modes[0],start){
 const modal=$('#career'),data=read(),selector=$('#profileName')
 const profiles=[...data.profiles]
 for(const name of names)if(!profiles.some(p=>normalize(p.name)===normalize(name)))profiles.push(profile(name))
 if(!profiles.length)profiles.push(profile('Player 1'))
 selector.replaceChildren(...profiles.map((p,i)=>new Option(p.name,i)))
 selector.selectedIndex=Math.max(0,profiles.findIndex(p=>normalize(p.name)===normalize(names[0]??'')))
 let active=modes.indexOf(mode),board=false,local=false,online=null,failed=false,asked=0
 function show(metrics){
   $('#metrics').replaceChildren(...metrics.map(([label,value])=>{
     const el=node('div','');el.append(node('strong',value),node('span',label));return el
   }))
 }
 async function load(){
   const turn=++asked
   online=null;failed=false
   try{const found=await standings();if(turn===asked)online=found}catch{if(turn===asked)failed=true}
   if(turn===asked&&modal.open&&board)render()
 }
 function renderBoard(){
   const here=ranking(data.profiles,active),rows=local?here:online?.[active].top??[],known=local||online
   const total=local?data.profiles.reduce((n,p)=>n+p.stats.reduce((m,s)=>m+s.games,0),0):online?.reduce((n,m)=>n+m.games,0)
   const bowlers=local?here.length:online?.[active].bowlers
   for(const [id,on] of [['#signModes',active],['#scopes',+local]])Array.from($(id).children).forEach((el,i)=>el.setAttribute('aria-pressed',String(on===i)))
   $('#shareScores').checked=sharing()
   $('#signMode').replaceChildren(letters(modes[active].name))
   $('#ranks').replaceChildren(...rows.map((s,i)=>{
     // Equal best scores share a place.
     const place=rows.findIndex(o=>o.best===s.best)+1
     const li=node('li',''),row=node(local?'button':'div','',s.you?'you':'')
     row.append(...[place,s.name,s.games,Math.round(s.sum/s.games),s.best].map(letters))
     const said=place+', '+s.name+(s.you?' (you)':'')+', high game '+s.best+', average '+Math.round(s.sum/s.games)+', '+s.games+(s.games===1?' game':' games')
     if(local){
       row.setAttribute('aria-label',said+'. Show stats')
       row.onclick=()=>{
         selector.selectedIndex=profiles.findIndex(p=>p.name===s.name)
         board=false;render();$('#views').children[0].focus()
       }
     }else li.append(node('span',said,'spoken'))
     li.append(row);return li
   }))
   if(!rows.length)$('#ranks').append(...(known?['No scores yet','Be the first']:failed?['Sign is offline','Try again later']:['Loading']).map(line=>{
     const li=node('li','','notice');li.append(node('span',line,'spoken'),letters(line));return li
   }))
   // A real board has empty rails waiting for more names.
   for(let i=$('#ranks').children.length;i<8;i++){const li=node('li','');li.setAttribute('aria-hidden','true');$('#ranks').append(li)}
   $('#signTotal').replaceChildren(node('span',known?total+' games bowled in all modes, '+bowlers+(bowlers===1?' bowler in ':' bowlers in ')+modes[active].name:'','spoken'),letters('Games bowled'),letters(known?total.toLocaleString('en'):'-'))
   $('#signNote').textContent=temporary?'Storage unavailable. Scores last until you close this page.':local?'High game first. Counts every game finished on this device. Tap a name for their stats.':'Top 50, high game first. Your names are in red. Games bowled counts every mode since this sign went up. A bowler who plays on two devices is listed twice.'
 }
 function render(){
   modal.classList.toggle('ranked',board)
   modal.setAttribute('aria-labelledby',board?'neonSign':'careerTitle')
   Array.from($('#views').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(board===!!i)))
   Array.from($('#statModes').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(active===i)))
   if(board){renderBoard();return}
   const p=profiles[selector.selectedIndex],s=p.stats[active],daily=goal()
   modal.dataset.day=daily.day
   const amount=p.day===daily.day?Math.min(p.progress,daily.target):0
   $('#goalTitle').textContent=daily.title
   $('#goalText').textContent=daily.task
   $('#goalStatus').textContent=amount===daily.target?'Complete ✓':amount+' / '+daily.target
   $('#goalBar').max=daily.target;$('#goalBar').value=amount
   $('#dailyPlay').hidden=!start
   $('#dailyPlay').textContent='Play '+modes[daily.mode].name
   $('#dailyPlay').onclick=start?()=>{modal.close();start(goal().mode,p.name)}:null
   const metrics=[['Games',s.games],['Average',s.games?(s.sum/s.games).toFixed(1):'—'],['Best',s.games?s.best:'—'],
     [active?'Rack clears':'Strikes',pct(s.strikes,s.racks)],active?['Pins',s.sum]:['Spares',pct(s.spares,s.attempts)],['Dailies',p.days]]
   show(metrics)
   $('#metricNote').textContent=active?'Rack clears count full racks knocked down in one throw.':'Strikes per fresh rack · Spares per attempt · Bonus rolls included'
   $('#earnedCount').textContent=p.earned.length+' / '+awards.length
   $('#badges').replaceChildren(...awards.map(([code,icon,title,desc])=>{
     const done=p.earned.includes(code),el=node('div','',done?'earned':'')
     const info=node('div','')
     info.append(node('strong',title),node('span',desc))
     el.append(node('b',icon),info,node('span',done?'✓':'○'))
     el.setAttribute('aria-label',title+(done?' earned':' not earned'))
     return el
   }))
   $('#progressNote').textContent=temporary?'Storage unavailable. Progress lasts until you close this page.':'Completed games on this device. Use a different name for each bowler. Dailies count across all modes.'
 }
 for(const id of ['#statModes','#signModes'])$(id).replaceChildren(...modes.map(({name},i)=>{
   const b=node('button',name)
   b.onclick=()=>{active=i;render()}
   return b
 }))
 $('#views').replaceChildren(...['Bowler','Leaderboard'].map((label,i)=>{
   const b=node('button',label)
   b.onclick=()=>{board=!!i;if(board)load();render();modal.scrollTop=0}
   return b
 }))
 $('#scopes').replaceChildren(...['Everyone','This device'].map((label,i)=>{
   const b=node('button',label)
   b.onclick=()=>{local=!!i;render()}
   return b
 }))
 $('#shareScores').onchange=async e=>{await share(e.target.checked);if(board)load()}
 selector.onchange=render
 $('#careerClose').onclick=$('#signClose').onclick=()=>modal.close()
 $('#signStats').onclick=()=>{board=false;render();$('#views').children[0].focus()}
 render()
 modal.showModal();modal.scrollTop=0
 const refresh=setInterval(()=>{if(+modal.dataset.day!==today())render()},30000)
 modal.onclose=()=>clearInterval(refresh)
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
