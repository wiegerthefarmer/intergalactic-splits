// Player setup: who is bowling, plus the bowlers saved on this device.
import {skins,picture} from './skins.js'
import {cleanLook,dealLook} from './looks.js'
import {openLocker} from './locker.js'
import {portrait} from './stage.js'
import {progressOf,grant,buy} from './progress.js'
import {unlocked,worn,balance,priceOf,tag,tagged,offer,affordable} from './unlocks.js'
const key='neon-lanes.players',limit=12,seats=4
const $=s=>document.querySelector(s)
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase()
const isDefault=name=>/^(Player [1-4])?$/i.test(name.trim())
const blank=()=>({name:'',hand:1,bumpers:false,granny:false,skin:null,look:null})
const skinId=name=>{const i=skins.findIndex(s=>s.name===name);return i<0?null:i}
function clean(list,max){
 return (Array.isArray(list)?list:[]).filter(p=>typeof p?.name==='string').slice(0,max)
  .map(p=>({name:p.name.trim().slice(0,12),hand:p.hand===-1?-1:1,bumpers:p.bumpers===true,granny:p.granny===true,skin:skinId(p.skin),look:cleanLook(p.look)}))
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
// Once per device: whoever played before there were unlocks keeps what they wear.
try{
 if(!localStorage.getItem('neon-lanes.unlocks')){
  const {known,lineup}=load()
  for(const [i,p] of [...lineup,...known].entries()){
   const had=worn(p);if(had.length&&(p.name||i<lineup.length))grant(p.name||'Player '+(i+1),had)
  }
  localStorage.setItem('neon-lanes.unlocks','1')
 }
}catch{}
export const lastLineup=()=>load().lineup
export function savedBowler(name){
 const {lineup,known}=load()
 return lineup.find((p,i)=>same(p.name||'Player '+(i+1),name))??known.find(p=>same(p.name,name))
}
// A button for every ball. One that is not theirs yet shows its price, and takes
// one tap to ask and another to buy.
export function ballButtons({who,skin,face,pick}){
 const record=progressOf(who),open=unlocked(record),all=[]
 skins.forEach((s,id)=>{
  const b=document.createElement('button'),item='skin:'+s.name,locked=id!==skin&&!open(item),label=document.createElement('span')
  const quiet=()=>{label.textContent=locked?tag(item):s.name;b.classList.remove('asking')}
  b.type='button';b.append(face(id),label);b.setAttribute('aria-pressed',String(id===skin));quiet()
  if(locked){b.classList.add('locked');b.classList.toggle('sale',priceOf(item).sale);b.setAttribute('aria-label',s.name+' ball, '+tagged(item)+'. You have '+balance(record))}
  b.onclick=()=>{
   if(!locked){pick(id);return}
   if(b.classList.contains('asking')&&affordable(record,item)){if(buy(who,item))pick(id);return}
   all.forEach(other=>other.quiet())
   b.classList.add('asking');label.textContent=offer(record,item);b.setAttribute('aria-label',s.name+' ball. '+offer(record,item)+(affordable(record,item)?'. Tap again to buy':''))
  }
  b.quiet=quiet;all.push(b)
 })
 return all
}
let noticed=()=>{}
export const onRemember=action=>{noticed=action}
// A bowler changed on another device. Keep the change here too.
export function storeBowler(bowler,was=bowler.name){
 const data=load(),swap=p=>same(p.name,was)||same(p.name,bowler.name)?{...bowler}:p
 data.lineup=data.lineup.some(p=>p.name)?data.lineup.map(swap):[bowler]
 data.known=[bowler,...data.known.filter(p=>!same(p.name,was)&&!same(p.name,bowler.name))].slice(0,limit)
 save(data)
}
export function remember(players){
 const lineup=players.map(({name,hand,bumpers,granny,skin,look})=>({name:isDefault(name)?'':name,hand,bumpers,granny,skin,look}))
 const known=[]
 for(const p of [...lineup,...load().known])
  if(p.name&&!known.some(k=>same(k.name,p.name)))known.push(p)
 save({known:known.slice(0,limit),lineup})
 noticed(lineup)
}
// The lobby changes one bowler's look or ball without a trip through setup.
export function keepBowler(p){
 const data=load(),like=o=>p.name?same(o.name,p.name):!o.name
 const at=data.lineup.findIndex(like)
 if(at>=0)Object.assign(data.lineup[at],{skin:p.skin,look:p.look})
 else if(!data.lineup.length)data.lineup=[p]
 for(const o of data.known)if(p.name&&like(o))Object.assign(o,{skin:p.skin,look:p.look})
 save(data)
 noticed([...data.lineup,...data.known])
}
function forget(name){
 const data=load()
 data.known=data.known.filter(p=>!same(p.name,name))
 save(data)
}
const art=id=>'url('+(pictureUrls[id]??=picture(id).toDataURL())+')',pictureUrls=[]
function button(text,action){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=action
 return b
}
// Fills the setup form and returns a function that reads the chosen players.
// `room` says how many of the four spots are open to this device.
export function playerSetup(lineup,start,models,room=()=>seats){
 const rows=Array.from({length:seats},(_,i)=>{
  const p=lineup[i]
  return p?{name:isDefault(p.name)?'':p.name,hand:p.hand,bumpers:p.bumpers,granny:p.granny??false,skin:p.skin??null,look:p.look??null}:blank()
 })
 let count=Math.max(1,lineup.length),editing=false,choosing=-1
 // Players who have not chosen a ball or a look each get a different one.
 function deal(){
  const seated=rows.slice(0,count)
  for(const p of seated){
   p.skin??=skins.findIndex((_,i)=>!seated.some(o=>o.skin===i))
   p.look??=dealLook(seated.map(o=>o.look))
  }
 }
 const names=$('#names'),counts=$('#counts'),previous=$('#previous'),chips=$('#chips'),edit=$('#edit')
 const seat=name=>rows.slice(0,count).findIndex(p=>same(p.name,name))
 function select(n){
  for(let i=count;i<n;i++)if(rows.slice(0,i).some(p=>p.name&&same(p.name,rows[i].name)))rows[i]=blank()
  count=n;choosing=-1;render()
 }
 function choose(p){
  const taken=seat(p.name)
  choosing=-1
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
  names.replaceChildren(...rows.slice(0,count).flatMap((p,i)=>{
   const row=document.createElement('div'),input=document.createElement('input'),hand=document.createElement('select')
   row.className='playerRow'
   input.placeholder='Player '+(i+1);input.maxLength=12;input.value=p.name
   input.autocomplete='off';input.enterKeyHint=i<count-1?'next':'go'
   input.setAttribute('aria-label',input.placeholder)
   hand.setAttribute('aria-label',input.placeholder+' throwing hand')
   hand.add(new Option('Right','1'));hand.add(new Option('Left','-1'))
   const style=button('',()=>{p.granny=!p.granny;show()})
   style.setAttribute('aria-label',input.placeholder+' granny style')
   const rails=button('',()=>{p.bumpers=!p.bumpers;show()})
   rails.setAttribute('aria-label',input.placeholder+' bumpers')
   const ball=button('',()=>{choosing=choosing===i?-1:i;render();names.querySelectorAll('.ball')[i].focus()})
   const avatar=button('',()=>openLocker(p,{title:'Pro Shop · '+(p.name.trim()||input.placeholder),name:p.name.trim()||input.placeholder,done(){render();names.querySelectorAll('.avatar')[i]?.focus()}}))
   avatar.className='avatar'
   ball.className='ball';ball.setAttribute('aria-expanded',String(choosing===i))
   function show(){
    hand.value=String(p.hand)
    if(models)avatar.style.backgroundImage='url('+portrait(p.look,{width:176,height:176})+')'
    ball.style.backgroundImage=art(p.skin)
    ball.setAttribute('aria-label',input.placeholder+' ball: '+skins[p.skin].name)
    style.textContent=p.granny?'Granny':'Classic'
    style.setAttribute('aria-pressed',String(p.granny))
    rails.textContent=p.bumpers?'Bumpers on':'Bumpers off'
    rails.setAttribute('aria-pressed',String(p.bumpers))
   }
   show()
   input.onfocus=()=>input.select()
   input.oninput=()=>{
    p.name=input.value
    // Typing a saved name brings back that bowler's settings.
    const saved=load().known.find(k=>same(k.name,p.name))
    if(saved){p.hand=saved.hand;p.bumpers=saved.bumpers;p.granny=saved.granny;p.skin=saved.skin??p.skin;p.look=saved.look??p.look;show()}
    renderChips()
   }
   input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    if(i<count-1)names.querySelectorAll('input')[i+1].focus()
    else start()
   }
   hand.onchange=()=>p.hand=+hand.value
   avatar.setAttribute('aria-label','Change the look of '+input.placeholder)
   const tag=document.createElement('span');tag.textContent='Edit look';avatar.append(tag)
   const card=document.createElement('div'),gear=document.createElement('div')
   card.className='card';gear.className='gear'
   gear.append(hand,style,rails);card.append(ball,input,gear)
   row.append(...(models?[avatar]:[]),card)
   if(choosing!==i)return row
   const picker=document.createElement('div');picker.className='skins'
   const who=p.name.trim()||input.placeholder
   picker.append(...ballButtons({who,skin:p.skin,face:id=>{const f=document.createElement('i');f.style.backgroundImage=art(id);return f},
    pick(id){p.skin=id;choosing=-1;render();names.querySelectorAll('.ball')[i].focus()}}))
   return [row,picker]
  }))
  renderChips()
 }
 edit.onclick=()=>{editing=!editing;renderChips()}
 render()
 const read=()=>rows.slice(0,count).map((p,i)=>({...p,name:p.name.trim()||'Player '+(i+1)}))
 // Others came or went, so the number of open spots changed.
 read.refresh=()=>{const at=[...counts.children].indexOf(document.activeElement);renderCounts();renderChips();counts.children[at]?.focus()}
 return read
}
