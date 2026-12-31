// Open challenges: put one up, carry on bowling or playing the arcade, and get
// called when somebody accepts. The server side is in server/duels.js.
import {club} from './card.js'
import {onDuels,sendDuel,packed,nearby,onNearby} from './live.js'
import {cleanLook,cast,sameLook} from './looks.js'
import {portrait} from './stage.js'
import {modes} from './modes.js'
import {sfx} from './effects.js'

const $=s=>document.querySelector(s),box=$('#duels'),call=$('#duelCall')
const none=()=>({known:false,list:[],mine:null,taken:null})
let now=none(),on,picked=modes[0].name,busy='',room=null,wanted='',rung='',timer,trying,giveUp
const watchers=new Set()
export const duelsNow=()=>now
export const onDuelChange=action=>{watchers.add(action)}
export function initDuels(options){on=options;refresh()}

onDuels(m=>{
 if(m?.type==='duel'){
   busy=''
   if(m.accepted){box.close();on.enter({...m.accepted})}
   else say(m.error==='gone'?'Somebody else was first, or the challenge was taken down.':'That didn’t work. Try again in a moment.')
   refresh();return
 }
 if(m){
   const until=o=>o&&{...o,until:Date.now()+o.left}
   now={known:true,list:m.list.map(until),mine:until(m.mine),taken:until(m.taken)}
   if(now.mine)picked=now.mine.mode
 }else now=none()
 busy='';refresh()
})
// Everything here has an end, also when the server has nothing new to say.
function refresh(){
 const t=Date.now(),ends=[...now.list,now.mine,now.taken].filter(Boolean).map(o=>o.until)
 if(ends.some(e=>e<=t)){const live=o=>o&&o.until>t?o:null;now={...now,list:now.list.filter(live),mine:live(now.mine),taken:live(now.taken)}}
 clearTimeout(timer)
 const next=Math.min(...ends.filter(e=>e>t));if(next<Infinity)timer=setTimeout(refresh,next-t+50)
 if(!on)return
 // Already on the way, but the server missed it.
 if(room&&room.code===now.mine?.room){sendDuel({do:'go',id:now.mine.id});now={...now,mine:null}}
 follow()
 if(wanted&&now.known){
   const code=wanted;wanted='';clearTimeout(giveUp)
   if(now.mine?.room===code)start();else openDuels('That game is off. '+(now.mine?'Your challenge is still up.':'You can post a new challenge.'))
 }
 ring();render();mark()
 for(const action of watchers)action()
}

// Marks who has a challenge up among the people around, for the badge over their
// name. Someone may have changed clothes since, so then the name has to do.
function mark(){
 const here=[...nearby.values()]
 for(const at of here){
   const same=now.list.filter(d=>d.name===at.player.name)
   const d=same.find(d=>sameLook(cleanLook(d.look),at.player.look))??(same.length===1&&here.filter(o=>o.player.name===at.player.name).length===1?same[0]:null)
   at.duel=d?.id
 }
}
onNearby((id,shot)=>{if(!shot)mark()})
// While one waits for the other in their room.
export function watchDuel(to){room=to;if(to)follow()}
function follow(){
 if(!room||room.game||!now.known)return
 const {taken}=now
 // A phone that reloaded finds out again what its room was for.
 if(!room.duel&&!room.role&&taken?.room===room.code)room.duel={...taken}
 if(!room.duel)return
 if(taken?.id===room.duel.id)room.duel.seen=true
 else if(room.duel.seen){const {name}=room.duel;room.duel=null;on.off(name+' can’t play right now.')}
}
export const leaveDuel=id=>sendDuel({do:'leave',id})
export function withdrawDuel(){if(now.mine)leaveDuel(now.mine.id)}

// The call. It sits in whichever screen is on top, because the ones under it
// cannot be pressed.
const stack=[...document.querySelectorAll('dialog[open]')]
new MutationObserver(changes=>{
 for(const {target} of changes){
   if(target.tagName!=='DIALOG')continue
   const at=stack.indexOf(target);if(at>=0)stack.splice(at,1)
   if(target.open)stack.push(target)
 }
 if(!call.hidden)hang()
}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
call.hidden=true
function hang(){
 const under=stack.at(-1)??document.body
 if(call.parentNode!==under)under.append(call)
 try{if(!call.matches(':popover-open'))call.showPopover()}catch{}
}
function ring(){
 const {mine}=now
 if(!mine?.room){
   clearInterval(trying);trying=null
   if(!call.hidden){try{call.hidePopover()}catch{};call.hidden=true}
   // Whoever accepted has left again.
   if(rung&&mine&&now.known){rung='';say('They had to go. Your challenge is still up.')}
   return
 }
 if(rung!==mine.room){rung=mine.room;sfx('gleam');navigator.vibrate?.([60,60,60])}
 const face=call.querySelector('img')
 face.hidden=!on.models;if(on.models)face.src=faceOf(mine.guest.look)
 $('#duelWho').textContent=mine.guest.name+' accepted your challenge'
 call.querySelector('span').textContent=mine.mode+'. '+mine.guest.name+' is waiting for you.'
 $('#duelGo').disabled=!!trying;$('#duelGo').textContent=trying?'After this ball…':'Start game'
 call.hidden=false;hang()
}
const faceOf=look=>portrait(cleanLook(look)??cast[0].look,{width:88,height:88})
function start(){
 if(trying||!now.mine?.room)return
 if(!on.free()){trying=setInterval(()=>{if(on.free()){clearInterval(trying);trying=null;start()}},200);ring();return}
 const {id,room:code,mode,guest}=now.mine
 sendDuel({do:'go',id})
 now={...now,mine:null};rung='';ring()
 on.enter({id,room:code,mode,name:guest.name})
}
$('#duelGo').onclick=start
$('#duelNo').onclick=()=>{rung='';withdrawDuel();now={...now,mine:null};refresh()}
// From a notification, which can arrive before the connection is back.
export function answerDuel(code){
 wanted=String(code);clearTimeout(giveUp)
 giveUp=setTimeout(()=>{if(wanted){wanted='';openDuels()}},12000)
 refresh()
}

// The board of challenges.
const say=text=>{$('#duelsNote').textContent=text}
export function openDuels(why=''){say(why);render();if(!box.open){box.showModal();box.scrollTop=0}}
$('#duelsClose').onclick=()=>box.close()
export function takeDuel(id){
 if(busy)return
 busy=id;say('')
 if(!sendDuel({do:'accept',id,player:packed(on.player())})){busy='';say('No connection right now.')}
 render()
}
$('#duelPost').onclick=()=>{
 say('')
 if(now.mine)withdrawDuel()
 else if(!sendDuel({do:'post',mode:picked,player:packed(on.player())}))say('No connection right now.')
}
const el=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e}
function render(){
 const {known,mine,list}=now,off=club.live===false,n=list.length
 $('#openDuels small').textContent=mine?'Yours is up':n?n+(n===1?' player is':' players are')+' waiting':'Play whoever accepts'
 $('#duelModes').replaceChildren(...modes.map(m=>{
   const b=el('button',m.name);b.type='button';b.disabled=!known||!!mine;b.setAttribute('aria-pressed',String(m.name===picked))
   b.onclick=()=>{picked=m.name;render()};return b
 }))
 $('#duelPost').textContent=mine?'Take your challenge down':'Post a challenge';$('#duelPost').disabled=!known
 $('#duelHint').textContent=off?'Switch on Share the alley in Settings to post or accept challenges.':!known?'Challenges need a connection. They show here once the game is online.'
   :!mine?'Everyone who is online can see it and accept. You carry on with whatever you like until somebody does.'
   :'Your challenge is up for an hour. Go bowl or play the arcade, and '+(club.heard?'you’ll be called when somebody accepts, also with the game closed.':'you’ll be called when somebody accepts. It is hidden while the game is closed or in the background, unless you turn on notifications in Me & Friends.')
 $('#duelList').replaceChildren(...list.map(d=>{
   const row=el('div'),text=el('p'),b=el('button',busy===d.id?'Joining…':'Accept')
   if(on?.models){const face=el('img');face.alt='';face.src=faceOf(d.look);row.append(face)}
   text.append(el('b',d.name),el('span',d.mode+(d.pal?' · Friend':'')))
   b.type='button';b.disabled=!!busy;b.setAttribute('aria-label','Accept '+d.name+'’s challenge');b.onclick=()=>takeDuel(d.id)
   row.append(text,b);return row
 }),...n?[]:[el('p',known?'No other challenges are up right now.':'')])
}
