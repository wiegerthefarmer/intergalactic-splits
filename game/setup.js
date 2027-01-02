// Player setup: who is bowling, plus the bowlers saved on this device.
import {skins,pictureUrl} from './skins.js'
import {cleanLook,dealLook,cast,sameLook} from './looks.js'
import {unnamed,randomName,nameLimit} from './names.js'
import {openLocker,openBalls} from './locker.js'
import {portrait} from './stage.js'
import {grant,progressOf,renameProgress} from './progress.js'
import {worn} from './unlocks.js'
import {renameScores} from './leaderboard.js'
import {looksOf,renameCloset} from './closet.js'
import {styles,heldAs} from './shots.js'
const key='neon-lanes.players',limit=12,seats=4
const $=s=>document.querySelector(s)
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase()
// Whoever types no name goes by a nickname, the same one every time. It belongs to
// the seat, and comes from the first look that somebody bowled there with.
const nickKey='neon-lanes.nicknames'
function nicknames(){
 try{const list=JSON.parse(localStorage.getItem(nickKey));return Array.from({length:seats},(_,i)=>typeof list?.[i]==='string'?list[i].slice(0,nameLimit):'')}
 catch{return Array(seats).fill('')}
}
export const isDefault=name=>unnamed(name)||nicknames().some(n=>n&&same(n,name))
// The seat keeps the name it was dealt while the setup is open, and for good once it bowls.
const dealt=[]
function nickFor(i,others=[]){
 const list=nicknames()
 if(list[i])return list[i]
 const taken=[...list,...others,...load().known.map(p=>p.name)].filter(Boolean)
 if(!dealt[i]||taken.some(n=>same(n,dealt[i])))dealt[i]=randomName([...taken,...dealt.filter(Boolean)])
 return dealt[i]
}
function keepNick(i,name){
 const list=nicknames()
 if(list[i])return
 list[i]=name
 try{localStorage.setItem(nickKey,JSON.stringify(list))}catch{return}
 // The record and the closet from before there were nicknames come along.
 renameProgress('Player '+(i+1),name);renameCloset('Player '+(i+1),name)
}
// What to call the bowler in a seat.
export function nameOf(p,i=0){
 if(p?.name&&!unnamed(p.name))return p.name
 const name=nickFor(i);keepNick(i,name);return name
}
const blank=()=>({name:'',hand:1,bumpers:false,granny:false,skin:null,look:null})
const skinId=name=>{const i=skins.findIndex(s=>s.name===name);return i<0?null:i}
function clean(list,max){
 return (Array.isArray(list)?list:[]).filter(p=>typeof p?.name==='string').slice(0,max)
  .map(p=>({name:p.name.trim().slice(0,nameLimit),hand:p.hand===-1?-1:1,bumpers:p.bumpers===true,granny:p.granny===true,two:p.two===true,skin:skinId(p.skin),look:cleanLook(p.look)}))
}
// Storage can be blocked or hold bad data. The game still starts, without saved players.
function load(){
 let data
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 return {known:clean(data?.known,limit).filter(p=>p.name),lineup:clean(data?.lineup,seats)}
}
function save(data){
 // Skins are saved by name so that the list can change.
 const named=list=>list.map(p=>({...p,skin:skins[p.skin]?.name}))
 try{localStorage.setItem(key,JSON.stringify({known:named(data.known),lineup:named(data.lineup)}))}catch{}
}
// Once per device: whoever played before all of this had a price keeps what they wear
// and what is in the bowlers they made, unless they started over since.
try{
 if(localStorage.getItem('neon-lanes.unlocks')!=='2'){
  const {known,lineup}=load()
  for(const [i,p] of [...lineup,...known].entries()){
   const name=p.name||i<lineup.length&&(nicknames()[i]||'Player '+(i+1));if(!name||progressOf(name).generation)continue
   const had=[p,...looksOf(name).map(look=>({look}))].flatMap(worn);if(had.length)grant(name,had)
  }
  localStorage.setItem('neon-lanes.unlocks','2')
 }
}catch{}
// Nicknames used to be those of the regulars, so half the board was called Duke. Whoever
// still has one gets a name of their own, and their scores go along.
const renamedKey='neon-lanes.renamed'
let renamed={}
try{renamed=JSON.parse(localStorage.getItem(renamedKey))??{}}catch{}
for(const [i,old] of nicknames().entries())if(old&&cast.some(c=>same(c.name,old)))try{
 const {lineup,known}=load(),list=nicknames(),name=randomName([...list,...lineup,...known].map(p=>p.name??p).filter(Boolean))
 list[i]=name;renamed[old.toLowerCase()]=name
 localStorage.setItem(nickKey,JSON.stringify(list));localStorage.setItem(renamedKey,JSON.stringify(renamed))
 // Somebody here who typed that name keeps the record that goes with it.
 if(![...lineup,...known].some(p=>p.name&&same(p.name,old))){renameProgress(old,name);renameCloset(old,name);renameScores(old,name)}
}catch{}
// What somebody in a game from before that is called now.
export function nameNow(name){
 const now=renamed[name.toLowerCase()],{lineup,known}=load()
 return now&&![...lineup,...known].some(p=>p.name&&same(p.name,name))?now:name
}
try{for(const [i,p] of load().lineup.entries())if(!p.name&&p.look)nameOf(p,i)}catch{}
export const lastLineup=()=>load().lineup
// Saved bowlers for the Alley Tour, with the last lineup first.
export function regulars(){
 const {lineup,known}=load(),all=lineup.map((p,i)=>({...p,seat:i,called:nameOf(p,i)}))
 for(const p of known)if(!all.some(o=>same(o.called,p.name)))all.push({...p,called:p.name})
 return all
}
export function savedBowler(name){
 const {lineup,known}=load()
 return lineup.find((p,i)=>same(p.name||nameOf(p,i),name))??known.find(p=>same(p.name,name))
}
let noticed=()=>{}
export const onRemember=action=>{noticed=action}
// A bowler changed on another device. Keep the change here too.
export function storeBowler(bowler,was=bowler.name){
 const data=load(),nicks=nicknames(),mine=name=>!!name&&(same(name,was)||same(name,bowler.name))
 const seated=data.lineup.map((p,i)=>mine(p.name||nicks[i]))
 data.lineup=seated.includes(true)||data.lineup.some(p=>p.name)?data.lineup.map((p,i)=>seated[i]?{...bowler}:p):[bowler]
 // A nickname that became a card is a name now. Whoever sits there next gets another one.
 if(nicks.some(mine))try{localStorage.setItem(nickKey,JSON.stringify(nicks.map(n=>mine(n)?'':n)))}catch{}
 data.known=[bowler,...data.known.filter(p=>!same(p.name,was)&&!same(p.name,bowler.name))].slice(0,limit)
 save(data)
}
export function remember(players){
 for(const [i,p] of players.entries())if(p.nick&&i<seats)keepNick(i,p.name)
 const lineup=players.map(({name,hand,bumpers,granny,two,skin,look})=>({name:isDefault(name)?'':name,hand,bumpers,granny,two,skin,look}))
 const known=[],before=load().known
 // Whoever dressed up before typing a name keeps what they made.
 for(const [i,p] of lineup.entries())if(p.name&&!before.some(k=>same(k.name,p.name)))renameCloset(nicknames()[i]||'Player '+(i+1),p.name)
 for(const p of [...lineup,...before])
  if(p.name&&!known.some(k=>same(k.name,p.name)))known.push(p)
 save({known:known.slice(0,limit),lineup})
 noticed(lineup)
}
// Changes one bowler's look or ball without a trip through setup, and with `habits` also
// how they throw.
export function keepBowler(p,seat,habits=false){
 const data=load(),like=o=>p.name?same(o.name,p.name):!o.name
 const change={skin:p.skin,look:p.look,...habits?{hand:p.hand,granny:!!p.granny,two:!!p.two}:{}}
 const at=seat??data.lineup.findIndex(like)
 if(at>=0)Object.assign(data.lineup[at],change)
 else if(!data.lineup.length)data.lineup=[p]
 for(const o of data.known)if(p.name&&like(o))Object.assign(o,change)
 save(data)
 noticed([...data.lineup,...data.known])
}
function forget(name){
 const data=load()
 data.known=data.known.filter(p=>!same(p.name,name))
 save(data)
}
function button(text,action){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=action
 return b
}
// Fills the setup form and returns a function that reads the chosen players.
// `room` says how many of the four spots are open to this device, and `changed`
// hears about every change to who is playing.
export function playerSetup(lineup,start,models,room=()=>seats,changed=()=>{}){
 const rows=Array.from({length:seats},(_,i)=>{
  const p=lineup[i]
  return p?{name:isDefault(p.name)?'':p.name,hand:p.hand,bumpers:p.bumpers,granny:p.granny??false,two:p.two??false,skin:p.skin??null,look:p.look??null}:blank()
 })
 let count=Math.max(1,lineup.length),editing=false
 // Players who have not chosen a ball or a look each get a different one.
 function deal(){
  const seated=rows.slice(0,count)
  for(const p of seated){
   p.skin??=skins.findIndex((_,i)=>!seated.some(o=>o.skin===i))
   p.look??=dealLook(seated.map(o=>o.look))
  }
 }
 // The name of a player who has not typed one.
 const nick=i=>nickFor(i,rows.slice(0,count).flatMap((p,j)=>j===i?[]:p.name.trim()||(j<i?nick(j):[])))
 const names=$('#names'),counts=$('#counts'),previous=$('#previous'),chips=$('#chips'),edit=$('#edit')
 const seat=name=>rows.slice(0,count).findIndex(p=>same(p.name,name))
 function select(n){
  for(let i=count;i<n;i++)if(rows.slice(0,i).some(p=>p.name&&same(p.name,rows[i].name)))rows[i]=blank()
  count=n;render()
 }
 function choose(p){
  const taken=seat(p.name)
  if(taken>=0){
   rows.splice(taken,1);rows.push(blank())
   count=Math.max(1,count-1)
  }else{
   let i=seat('')
   if(i<0)i=count++
   rows[i]={...p}
  }
  render()
 }
 function renderChips(){
  const {known}=load()
  previous.hidden=!known.length
  edit.textContent=editing?'Done':'Edit'
  const full=count>=room()&&seat('')<0
  chips.replaceChildren(...known.map(p=>{
   if(editing){
    const b=button(p.name+' ×',()=>{forget(p.name);renderChips();(chips.firstChild??names.querySelector('input')).focus()})
    b.setAttribute('aria-label','Forget '+p.name)
    return b
   }
   const playing=seat(p.name)>=0
   const b=button(p.name,()=>{
    choose(p)
    Array.from(chips.children).find(el=>el.textContent===p.name)?.focus()
   })
   b.setAttribute('aria-pressed',String(playing))
   b.disabled=full&&!playing
   return b
  }))
 }
 function renderCounts(){
  counts.replaceChildren(...rows.map((_,i)=>{
   const b=button(i+1,()=>{select(i+1);counts.children[i].focus()})
   b.setAttribute('aria-label',i?i+1+' players':'1 player')
   b.setAttribute('aria-pressed',String(i+1===count))
   b.disabled=i>=Math.max(1,room())&&i+1!==count
   return b
  }))
 }
 function render(){
  deal()
  renderCounts()
  names.replaceChildren(...rows.slice(0,count).map((p,i)=>{
   const row=document.createElement('div'),input=document.createElement('input'),hand=document.createElement('select')
   row.className='playerRow'
   input.placeholder=nick(i);input.maxLength=nameLimit;input.value=p.name
   input.autocomplete='off';input.enterKeyHint=i<count-1?'next':'go'
   const seated='Player '+(i+1);input.setAttribute('aria-label',seated+' name')
   hand.setAttribute('aria-label',seated+' throwing hand')
   hand.add(new Option('Right','1'));hand.add(new Option('Left','-1'))
   const style=button('',()=>{const {granny=false,two=false}=styles[(styles.indexOf(heldAs(p))+1)%styles.length];Object.assign(p,{granny,two});show()})
   const rails=button('',()=>{p.bumpers=!p.bumpers;show()})
   rails.setAttribute('aria-label',seated+' bumpers')
   const ball=button('',()=>openBalls(p,{title:'Pick a ball · '+(p.name.trim()||input.placeholder),name:p.name.trim()||input.placeholder,models,done(){render();names.querySelectorAll('.ball')[i]?.focus()}}))
   const avatar=button('',()=>openLocker(p,{title:'Pro Shop · '+(p.name.trim()||input.placeholder),name:p.name.trim()||input.placeholder,done(){render();names.querySelectorAll('.avatar')[i]?.focus()}}))
   avatar.className='avatar'
   ball.className='ball'
   function show(){
    hand.value=String(p.hand)
    if(models)avatar.style.backgroundImage='url('+portrait(p.look,{width:176,height:176})+')'
    ball.style.backgroundImage=pictureUrl(p.skin)
    ball.setAttribute('aria-label',seated+' ball: '+skins[p.skin].name)
    style.textContent=heldAs(p).name
    style.setAttribute('aria-label',seated+' throw style: '+heldAs(p).name)
    rails.textContent=p.bumpers?'Bumpers on':'Bumpers off'
    rails.setAttribute('aria-pressed',String(p.bumpers))
   }
   show()
   input.onfocus=()=>input.select()
   input.oninput=()=>{
    p.name=input.value
    // Typing a saved name brings back that bowler's settings.
    const saved=load().known.find(k=>same(k.name,p.name))
    if(saved){p.hand=saved.hand;p.bumpers=saved.bumpers;p.granny=saved.granny;p.two=saved.two;p.skin=saved.skin??p.skin;p.look=saved.look??p.look;show()}
    renderChips()
   }
   input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    if(i<count-1)names.querySelectorAll('input')[i+1].focus()
    else start()
   }
   hand.onchange=()=>p.hand=+hand.value
   avatar.setAttribute('aria-label','Change the look of '+seated)
   const tag=document.createElement('span');tag.textContent='Edit look';avatar.append(tag)
   const card=document.createElement('div'),gear=document.createElement('div')
   card.className='card';gear.className='gear'
   gear.append(hand,style,rails);card.append(ball,input,gear)
   row.append(...(models?[avatar]:[]),card)
   return row
  }))
  renderChips();changed()
 }
 edit.onclick=()=>{editing=!editing;renderChips()}
 render()
 const read=()=>rows.slice(0,count).map((p,i)=>p.name.trim()?{...p,name:p.name.trim()}:{...p,name:nick(i),nick:true})
 // Others came or went, so the number of open spots changed.
 read.refresh=()=>{const at=[...counts.children].indexOf(document.activeElement);renderCounts();renderChips();counts.children[at]?.focus()}
 return read
}
