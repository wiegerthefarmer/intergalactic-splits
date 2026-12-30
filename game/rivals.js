// The bots in game setup: how good they are, how many and who. What was
// picked last stays on this device.
import {levels,levelOf,dealBot,seatBots} from './bots.js'
import {cast} from './looks.js'
import {skins} from './skins.js'
import {portrait} from './stage.js'
const $=s=>document.querySelector(s),key='neon-lanes.bots',seats=4
function load(){
 try{
   const {level,names}=JSON.parse(localStorage.getItem(key))
   return {level:levelOf(level)?.name??'',names:names.filter(n=>cast.some(c=>c.name===n)).slice(0,seats-1)}
 }catch{return {level:'',names:[]}}
}
// `people` reads the players chosen so far. Returns a function that reads the bots.
export function botSetup({people,models,solo}){
 let {level,names}=load()
 // Solo never silently adds opponents from the last group.
 if(solo)level=''
 const open=()=>seats-people().length
 // Who bowls, after leaving room for the people and swapping anyone they look like.
 const seated=()=>level?seatBots(names.slice(0,open()),level,people(),skins.length):[]
 function save(){try{localStorage.setItem(key,JSON.stringify({level,names}))}catch{}}
 const deal=()=>dealBot([...people(),...names.map(name=>cast.find(c=>c.name===name))])
 function button(text,label,action){
   const b=document.createElement('button')
   b.type='button';b.textContent=text;if(label)b.setAttribute('aria-label',label);b.onclick=action
   return b
 }
 function render(focus){
   const free=open(),picks=$('#botLevels'),row=$('#botRow')
   picks.replaceChildren(...['',...levels.map(l=>l.name)].map(name=>{
     const b=button(name||'None','',()=>{level=name;if(level&&!names.length)names=[deal()];save();render(()=>picks.children[name?levels.findIndex(l=>l.name===name)+1:0])})
     b.setAttribute('aria-pressed',String(name===(free?level:'')));b.disabled=!!name&&!free
     return b
   }))
   const bots=seated()
   $('#rivalsSummary').textContent=bots.length?bots.length+' · '+level:'None'
   $('#botAbout').textContent=!free?'All four spots are taken.':level?levelOf(level).about+' Tap a bot to swap them.':'Bowl against up to three of the regulars.'
   row.hidden=!bots.length
   row.replaceChildren(...bots.map((bot,i)=>{
     const b=button('','Swap '+bot.name+' for another bot',()=>{names=bots.map(o=>o.name);names[i]=deal();save();render(()=>row.children[i])})
     if(models){const face=document.createElement('img');face.alt='';face.src=portrait(bot.look,{width:176,height:176});b.append(face)}
     const name=document.createElement('span');name.textContent=bot.name;b.append(name)
     return b
   }))
   if(bots.length&&bots.length<free)row.append(button('+','Add a bot',()=>{names=[...bots.map(o=>o.name)];names.push(deal());save();render(()=>row.children[names.length-1])}))
   if(bots.length>1)row.append(button('−','Remove a bot',()=>{names=bots.slice(0,-1).map(o=>o.name);save();render(()=>row.lastChild)}))
   focus?.()?.focus()
 }
 render()
 return {refresh:()=>render(),read:()=>({names:seated().map(b=>b.name),level})}
}
