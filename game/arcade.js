// Stepping up to a machine in the arcade: the cabinet, its controls and the
// high scores. The games themselves are in cabinets.js and rides.js.
import {invaders,gobble,breaker,stack,boxing,strikes} from './cabinets.js'
import {racing,dancing,ramp,hockey} from './rides.js'
import {print} from './pixels.js'
import {blip,sfx} from './effects.js'
import {submitScore,worldScores,sharing} from './leaderboard.js'
import {bowlers} from './progress.js'

export const machines=[invaders,gobble,breaker,stack,boxing,strikes,racing,dancing,ramp,hockey]
const $=s=>document.querySelector(s),dialog=$('#arcade'),screen=$('#crt'),deck=$('#deck'),key='neon-lanes.best'
const load=()=>{try{return JSON.parse(localStorage.getItem(key))??{}}catch{return {}}}
export const bestOf=machine=>load()[machine.name]??0
function keep(machine,score){
 const all=load(),old=all[machine.name]??0;if(score<=old)return false
 all[machine.name]=score;try{localStorage.setItem(key,JSON.stringify(all))}catch{}
 return true
}
// The world list: ten names for every machine. It is read again when it is old or
// when a score went out.
let world=null,worldAt=-1e9,lost=false,asking=null
const tableOf=m=>world?.find(g=>g.game===m?.name),nth=n=>n+(['th','st','nd','rd'][n%100>10&&n%100<14?0:n%10]??'th')
function ask(now=false){
 if(asking)return now?asking.then(()=>ask(true)):asking
 if(!now&&performance.now()-worldAt<60000)return
 return asking=worldScores().then(list=>{world=list;worldAt=performance.now();lost=false},()=>{lost=true}).then(()=>{asking=null;showHighs();fillList()})
}
// Whose name goes with a score: the bowler who walked up, unless another is picked.
let host='',who=''
function sit(name){if(name&&name!==host)host=who=name}
// What the player does: a stick from -1 to 1, buttons that are down, buttons
// pressed since the last step, and a finger or mouse on the screen.
const io={x:0,y:0,down:new Set(),hit:new Set(),point:null,points:new Map(),swipe:null}
const ways={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down',a:'left',d:'right',w:'up',s:'down',' ':'a',Enter:'a',z:'a',x:'b',Shift:'b'}
const stick=[0,0]
function press(name,on){
 if(on&&!io.down.has(name)){io.down.add(name);io.hit.add(name)}else if(!on)io.down.delete(name)
}
let machine=null,game=null,c=null,ratio=1,state='off',last=0,stay=null,clock=0,record=false,final=0,rank=0,run=0
const sound={
 beep:(f=880,long=.06,level=.1,type='square')=>blip({f,long,level,type}),
 slide:(f,to,long=.2,level=.1,type='square')=>blip({f,to,long,level,type}),
 noise:(long=.2,level=.14,f=1800)=>blip({f,long,level,type:'noise'}),
 tune:(notes,long=.09,level=.1,type='square')=>notes.forEach((n,i)=>n&&blip({f:440*2**((n-69)/12),long:long*1.1,level,type,delay:i*long})),
 sfx
}
function fit(){
 if(!machine)return
 const [w,h]=machine.size,room=$('#crtBox').getBoundingClientRect(),d=devicePixelRatio||1
 let scale=Math.min(room.width/w,room.height/h)
 if(machine.pixel){const whole=Math.floor(scale*d)/d;if(whole>scale*.82)scale=whole}
 screen.style.width=w*scale+'px';screen.style.height=h*scale+'px'
 ratio=machine.pixel?1:Math.min(3,Math.max(1,scale*Math.min(2,d)))
 screen.width=Math.round(w*ratio);screen.height=Math.round(h*ratio);c=screen.getContext('2d');c.imageSmoothingEnabled=false
 draw()
}
// The buttons under the screen. Each kind of machine has its own.
const button=(text,name,label,kind='')=>{
 const b=document.createElement('button');b.type='button';b.tabIndex=-1;b.className=kind;b.textContent=text;b.setAttribute('aria-label',label)
 const set=on=>{press(name,on);b.classList.toggle('held',on)}
 b.onpointerdown=e=>{e.preventDefault();try{b.setPointerCapture(e.pointerId)}catch{}set(true)}
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(false);b.oncontextmenu=e=>e.preventDefault()
 return b
}
function controls(){
 const {deck:kind,act=['A']}=machine,parts=[]
 const group=(name,...list)=>{const g=document.createElement('div');g.className=name;g.append(...list);parts.push(g)}
 const l=button('◀','left','Left'),r=button('▶','right','Right'),u=button('▲','up','Up'),d=button('▼','down','Down')
 if(kind==='sides')group('sides',l,r)
 else if(kind==='cross')group('cross',l,u,d,r)
 else if(kind==='steps')group('steps',l,d,u,r)
 if(kind!=='steps'&&kind!=='screen')group('acts',...act.map((text,i)=>button(text,'ab'[i],text,'round r'+i)))
 deck.className=kind;deck.replaceChildren(...parts);deck.hidden=!parts.length
 $('#cabinetTip').textContent=matchMedia('(hover: hover) and (pointer: fine)').matches?machine.keys:machine.touch
}
const spot=e=>{const b=screen.getBoundingClientRect();return {x:(e.clientX-b.left)/b.width*machine.size[0],y:(e.clientY-b.top)/b.height*machine.size[1]}}
screen.onpointerdown=e=>{
 if(state!=='on'){if(state==='title'||state==='over'&&performance.now()-stay>700)begin();return}
 try{screen.setPointerCapture(e.pointerId)}catch{}
 const p={...spot(e),t:performance.now()};p.from={x:p.x,y:p.y,t:p.t};p.trail=[p.from];io.points.set(e.pointerId,p);io.point=p;io.hit.add('tap');io.down.add('tap')
}
screen.onpointermove=e=>{
 const p=io.points.get(e.pointerId);if(!p)return
 Object.assign(p,spot(e),{t:performance.now()});p.trail.push({x:p.x,y:p.y,t:p.t});if(p.trail.length>24)p.trail.shift()
}
screen.onpointerup=screen.onpointercancel=e=>{
 const p=io.points.get(e.pointerId);if(!p)return
 io.points.delete(e.pointerId);if(io.point===p)io.point=[...io.points.values()][0]??null;if(!io.points.size)io.down.delete('tap')
 // How fast the finger moved in its last tenth of a second.
 const now=performance.now(),first=p.trail.find(q=>now-q.t<130)??p.trail.at(-1),dt=Math.max(.016,(p.t-first.t)/1000)
 if(e.type==='pointerup')io.swipe={from:p.from,to:{x:p.x,y:p.y},vx:(p.x-first.x)/dt,vy:(p.y-first.y)/dt,long:(now-p.from.t)/1000}
}
function clear(){io.down.clear();io.hit.clear();io.points.clear();io.point=io.swipe=null;io.x=io.y=0;stick[0]=stick[1]=0}
function begin(){
 clear();closeHighs();state='on';record=false;rank=0;run++;$('#cabinet').dataset.state=state
 game=machine.make({io,sound,best:bestOf(machine),over(score){
   if(state!=='on')return
   final=Math.round(score);state='over';stay=performance.now();record=keep(machine,final);$('#cabinet').dataset.state=state;$('#cabinetSay').textContent='Game over. Score '+final+(record?'. New high score!':'. High score '+bestOf(machine))
   sound.tune(record?[60,64,67,72,67,72,76]:[60,56,53,48],record?.09:.14,.1);game.stop?.();$('#startGame').textContent='Play again'
   send(machine,final)
 }})
 $('#cabinetSay').textContent='';sound.tune([72,76,79,84],.06,.08);screen.focus({preventScroll:true})
}
function send(m,score){
 const turn=run
 submitScore(m.name,who||'Bowler',score,bowlers().find(b=>b.name===who)?.generation).then(place=>{
   if(!place)return
   ask(true);if(turn!==run||state!=='over')return
   rank=place;$('#cabinetSay').textContent+='. '+nth(place)+' in the world';if(place<=10)sound.tune([72,76,79,84,88],.07,.1)
 })
}
// The world list of this machine, over its screen.
const highs=$('#highs')
function showHighs(){
 if(highs.hidden||!machine)return
 const table=tableOf(machine),rows=table?.top??[]
 $('#highsList').replaceChildren(...rows.map((r,i)=>{
   const li=document.createElement('li'),place=rows.findIndex(o=>o.best===r.best)+1;li.className=r.you?'you':''
   li.append(...[place,(r.guest===false?'✓ ':'')+r.name,r.best].map(v=>Object.assign(document.createElement('span'),{textContent:v})));return li
 }))
 const mine=table?.mine
 $('#highsNote').textContent=!world?(lost?'The world scores are out of reach right now.'+(bestOf(machine)?' Your best here is '+bestOf(machine)+'.':''):'Loading…'):!sharing()?'Scores from this device are not shared. You can turn that on at the High Scores board.':!rows.length?'Nobody has a score here yet. Be the first!':mine&&mine.place>rows.length?mine.name+' is '+nth(mine.place)+' with '+mine.best:''
}
function openHighs(){
 if(state==='on')return
 const names=[...new Set([host||'Bowler',...bowlers().map(b=>b.name)])],pick=$('#highsWho')
 pick.replaceChildren(...names.map(n=>new Option(n)));pick.value=who||names[0];pick.onchange=()=>{who=pick.value}
 $('#highsName').textContent='World top ten';highs.hidden=false;$('#showHighs').setAttribute('aria-expanded','true');showHighs();ask()
}
function closeHighs(){highs.hidden=true;$('#showHighs').setAttribute('aria-expanded','false')}
$('#showHighs').onclick=()=>highs.hidden?openHighs():closeHighs()
// Runs the clock. Long gaps are cut short, and big steps are split up.
function advance(dt){
 clock+=dt
 if(state!=='on')return
 for(let left=dt;left>1e-4&&state==='on';left-=1/60){
   const part=Math.min(left,1/60),d=io.down
   io.x=stick[0]||(d.has('right')?1:0)-(d.has('left')?1:0);io.y=stick[1]||(d.has('down')?1:0)-(d.has('up')?1:0)
   game.step(part);io.hit.clear();io.swipe=null
 }
}
function draw(){
 if(!c||!machine)return
 const [w,h]=machine.size;c.setTransform(ratio,0,0,ratio,0,0)
 if(state==='on'||state==='over'&&game){game.draw(c);if(state==='over')shade(w,h)}
 else title(w,h)
}
const big=(w,text)=>Math.max(1,Math.min(4,Math.floor(w*.94/(text.length*6))))
function title(w,h){
 const [glow,deep]=machine.color;c.fillStyle='#07041a';c.fillRect(0,0,w,h)
 // Like any machine that waits for a coin, it shows its game and its best players in turn.
 const top=tableOf(machine)?.top??[],table=top.length&&clock%13>7
 if(table){
   const rows=top.slice(0,Math.min(8,Math.floor((h-150)/15))),left=w/2-84
   print(c,'World top '+(rows.length>1?rows.length:'score'),w/2,60,'#fff',{align:1})
   rows.forEach((r,i)=>{const y=80+i*15,color=r.you?'#ffe04a':i?'#b9b0de':glow;print(c,i+1,left,y,color);print(c,r.name,left+20,y,color);print(c,r.best,w/2+84,y,color,{align:2})})
 }else machine.poster(c,clock)
 const s=big(w,machine.name);c.fillStyle=deep;c.fillRect(0,14,w,s*7+16);print(c,machine.name,w/2+s,22+s,'#0009',{size:s,align:1});print(c,machine.name,w/2,22,glow,{size:s,align:1})
 c.fillStyle='#07041ad0';c.fillRect(0,h-64,w,64)
 machine.how.forEach((line,i)=>print(c,line,w/2,h-58+i*11,'#d9d4f5',{align:1}))
 print(c,'High score '+bestOf(machine),w/2,h-32,'#ffcf3f',{align:1});if(clock%1.1<.75)print(c,'Press start',w/2,h-16,'#fff',{align:1})
}
function shade(w,h){
 c.fillStyle='#07041ac0';c.fillRect(0,h/2-54,w,104);const s=Math.min(3,big(w,'Game over'))
 print(c,'Game over',w/2,h/2-44,'#ff4f6d',{size:s,align:1});print(c,final,w/2,h/2-12,'#fff',{size:3,align:1})
 print(c,record?'New high score!':'High score '+bestOf(machine),w/2,h/2+18,record&&clock%.5<.25?'#fff':'#ffcf3f',{align:1});print(c,rank&&clock%4<2.6?nth(rank)+' in the world':'Press start',w/2,h/2+35,rank&&clock%4<2.6?'#6ff3ff':clock%1.1<.75?'#d9d4f5':'#0000',{align:1})
}
function frame(now){
 if(!dialog.open||!machine)return
 requestAnimationFrame(frame)
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(document.hidden)return
 advance(dt);draw()
}
let listed=null
export function openMachine(which,from=null,name=host){
 sit(name);closeHighs();ask();leave();listed=from;machine=typeof which==='string'?machines.find(m=>m.name===which):machines[which];state='title';game=null;clear()
 dialog.classList.remove('list');const [glow,deepest]=machine.color;dialog.style.setProperty('--glow',glow);dialog.style.setProperty('--deep',deepest)
 $('#machineName').textContent=machine.name;$('#startGame').textContent='Start';$('#cabinet').dataset.state=state;$('#cabinetSay').textContent='';screen.setAttribute('aria-label',machine.name+'. '+machine.how.join(' '))
 controls();if(!dialog.open)dialog.showModal();fit();$('#startGame').focus({preventScroll:true});last=performance.now();clock=0;requestAnimationFrame(frame)
}
const label=(b,name,text)=>b.append(Object.assign(document.createElement('b'),{textContent:name}),Object.assign(document.createElement('span'),{textContent:text}))
// Every machine in the room, with its high score.
export function openArcade(more,name=host){
 sit(name);ask();leave();listed=null;dialog.classList.add('list')
 $('#machines').replaceChildren(...machines.map(m=>{
   const b=document.createElement('button');b.type='button';b.style.setProperty('--glow',m.color[0]);b.style.setProperty('--deep',m.color[1]);label(b,m.name,'')
   b.onclick=()=>openMachine(m.name,()=>openArcade(more));return b
 }))
 if(more){const b=document.createElement('button');b.type='button';b.className='wide';label(b,more.name,more.about);b.onclick=()=>{dialog.close();more.open()};$('#machines').append(b)}
 fillList()
 if(!dialog.open)dialog.showModal();$('#machines button').focus({preventScroll:true})
}
function fillList(){
 if(!dialog.classList.contains('list'))return
 machines.forEach((m,i)=>{
   const best=bestOf(m),first=tableOf(m)?.top[0],line=$('#machines').children[i]?.lastChild;if(!line)return
   line.textContent=[best?'Best '+best:first?'':m.about,first&&'World '+first.best+' '+first.name].filter(Boolean).join(' · ')
 })
}
function leave(){if(state==='on')game?.stop?.();machine=game=null;state='off';clear()}
export const playing=()=>dialog.open&&machine&&{
 steer(x,y){stick[0]=x;stick[1]=y},
 press(name,on){if(on&&state!=='on'){if(name==='a')begin();else if(name==='b')$('#showHighs').click();return}press(name,on)}
}
// A game picked from the list goes back to the list.
export function stepBack(){!highs.hidden?closeHighs():listed?listed():dialog.close()}
dialog.oncancel=e=>{if((listed||!highs.hidden)&&e.cancelable){e.preventDefault();stepBack()}}
$('#startGame').onclick=begin;$('#leaveCabinet').onclick=$('#leaveArcade').onclick=()=>{closeHighs();stepBack()}
dialog.onclose=()=>leave()
// A key goes up where it went down, also when Shift or the focus changed in between.
const held=new Map(),nameOf=e=>ways[e.key.length===1?e.key.toLowerCase():e.key]
addEventListener('keydown',e=>{
 const name=nameOf(e);if(!dialog.open||!machine||!name||e.metaKey||e.ctrlKey||e.altKey)return
 // Enter and space start the game from the button, which has the focus then.
 if(state!=='on'){if(name==='a'&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)begin()}return}
 e.preventDefault();if(!e.repeat){held.set(e.code||e.key,name);press(name,true)}
})
addEventListener('keyup',e=>{
 const id=e.code||e.key,name=held.get(id);if(name){held.delete(id);press(name,false)}
 if(e.key==='Meta')io.down.clear()
})
addEventListener('blur',()=>{io.down.clear();held.clear()});addEventListener('resize',()=>{if(dialog.open)fit()})
// For tests: run the clock by hand.
export const bench={advance,draw,io,press,begin,peek:()=>({state,name:machine?.name,final,...game?.peek?.()})}

// Only a cabinet number and points go to the alley. Keep controls local.
export function cabinetRun(){
 if(!dialog.open||!machine)return {}
 const score=state==='over'?final:state==='on'?game?.peek?.().score:undefined
 return {machine:machines.indexOf(machine),score:sharing()?score:undefined}
}
