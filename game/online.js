// Playing on separate devices: the connection to a room, and the invite screen.
import qrcode from 'qrcode-generator'
import {skins} from './skins.js'
import {nameLimit} from './names.js'
import {cleanLook,cast} from './looks.js'
import {portrait} from './stage.js'
import {showTeams,teamNote} from './league.js'

const server='https://neon-lanes-rooms.aaron-visser.workers.dev',live='https://wiegerthefarmer.github.io/intergalactic-splits/',version=1
const $=s=>document.querySelector(s)
const page=/^https?:$/.test(location.protocol)?location.origin+location.pathname:live
export const home=page
const linkTo=code=>page+'?join='+code
export const invited=()=>new URLSearchParams(location.search).get('join')?.toUpperCase().match(/^[A-Z2-9]{5}$/)?.[0]
function mark(code){
 try{history.replaceState(null,'',code?'?join='+code:location.pathname)}catch{}
}
// A secret that lets this device take its place back after a reload.
const slot='neon-lanes.room'
// A display must never reclaim a player's seat, even in the same browser.
const storageFor=role=>role==='screen'?sessionStorage:localStorage
const forget=role=>{try{storageFor(role).removeItem(slot)}catch{}}
// The room this device was last in, if there is still something to return to.
export async function lastRoom(){
 try{
   const {code,key,role}=JSON.parse(localStorage.getItem(slot))
   const reply=await fetch(server+'/rooms/'+code+'/peek',{method:'POST',body:key,signal:AbortSignal.timeout?.(8000)})
   if(!reply.ok)return null
   const found=await reply.json()
   if(!found)forget()
   return found&&(found.playing||found.others.length)?{code,role,...found}:null
 }catch{return null}
}
function keyFor(code,role){
 try{const saved=JSON.parse(storageFor(role).getItem(slot));if(saved?.code===code)return saved.key}catch{}
 const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 try{storageFor(role).setItem(slot,JSON.stringify({code,key,role}))}catch{}
 return key
}
// Skins travel by name, and everything from another device is checked.
const pack=list=>list.map(({name,hand,bumpers,granny,two,skin,look})=>({name,hand,bumpers,granny:!!granny,two:!!two,skin:skins[skin].name,look}))
export const unpack=p=>({...p,name:String(p.name).slice(0,nameLimit),hand:p.hand===-1?-1:1,bumpers:p.bumpers===true,granny:p.granny===true,two:p.two===true,skin:Math.max(0,skins.findIndex(s=>s.name===p.skin)),look:cleanLook(p.look)??cast[0].look})

export async function createRoom(){
 const reply=await fetch(server+'/rooms',{method:'POST',signal:AbortSignal.timeout?.(10000)})
 if(!reply.ok)throw Error('No room')
 return (await reply.json()).code
}
// `heard` gets every message. The connection repairs itself until it is closed.
export function joinRoom(code,players,heard,role){
 const key=keyFor(code,role),display=role==='screen'
 let socket,closed=false,tries=0,retry,pulse,answered=0
 const room={code,role,link:linkTo(code)+(role?'&remote=1':''),live:false,you:undefined,boss:undefined,members:[],game:null,teams:0,lanes:null,
   get running(){return !display&&room.you===room.boss},
   get mine(){return room.members.find(m=>m.n===room.you)?.players??[]},
   send(message){
     if(socket?.readyState!==1||display&&message.type!=='leave')return false
     socket.send(JSON.stringify(message));return true
   },
   lineup(list){room.send({type:'lineup',players:pack(list)})},
   leave(){room.send({type:'leave'});end();mark();forget(role)},
   // Step out without giving up the seat.
   drop(){end();mark()}}
 function end(){
   closed=true;clearTimeout(retry);clearInterval(pulse)
   document.removeEventListener('visibilitychange',wake);removeEventListener('online',wake);socket?.close()
 }
 function connect(){
   clearTimeout(retry);clearInterval(pulse)
   const ws=socket=new WebSocket(server.replace(/^http/,'ws')+'/rooms/'+code)
   answered=Date.now()
   ws.onopen=()=>{
     ws.send(JSON.stringify({type:'hello',v:version,key,players:display?[]:pack(players)}))
     pulse=setInterval(()=>{if(Date.now()-answered>40000)drop();else if(ws.readyState===1)ws.send('ping')},15000)
   }
   ws.onmessage=({data})=>{
     if(ws!==socket)return
     answered=Date.now()
     if(data==='pong')return
     const m=JSON.parse(data)
     if(['gone','full','old'].includes(m.type)){end();if(m.type==='gone'){mark();forget(role)};heard(m);return}
     const team=l=>({...l,players:l.players.map(unpack)})
     if(m.type==='lane'){if(m.game===room.game?.id)room.lanes=room.lanes?.map(l=>l.team===m.lane.team?team(m.lane):l)}
     if(m.type==='room'){
       tries=0;room.live=true
       // Servers from before there were leagues say nothing about teams.
       Object.assign(room,{leagues:m.leagues??0,teams:m.teams??0,table:m.table??null,lanes:m.lanes?.map(team)??null,you:m.you,boss:m.boss,members:m.members.map(o=>({...o,players:o.players.map(unpack)})),game:m.game&&{...m.game,players:m.game.players.map(unpack)}})
     }
     heard(m)
   }
   ws.onclose=e=>{
     if(ws!==socket||closed)return
     // The same game opened in another tab, which now has this seat.
     if(e.code===4007){end();room.live=false;heard({type:'moved'});return}
     drop()
   }
   function drop(){
     if(ws!==socket||closed)return
     clearInterval(pulse);socket=null;ws.close()
     if(room.live){room.live=false;heard({type:'lost'})}
     else if(room.you===undefined&&tries===3)heard({type:'unreachable'})
     retry=setTimeout(connect,Math.min(8000,400*2**tries++))
   }
 }
 // Phones cut connections in the background. Return at once when they wake.
 function wake(){
   if(document.hidden||closed)return
   if(socket?.readyState===1&&Date.now()-answered<20000)return
   const old=socket;socket=null;old?.close();tries=0;connect()
 }
 document.addEventListener('visibilitychange',wake);addEventListener('online',wake)
 mark(code)
 if(role)try{history.replaceState(null,'','?join='+code+'&'+role+'=1')}catch{}
 connect()
 return room
}

export function drawCode(canvas,link){
 const qr=qrcode(0,'M');qr.addData(link);qr.make()
 const n=qr.getModuleCount(),quiet=4,size=8
 canvas.width=canvas.height=(n+quiet*2)*size
 const c=canvas.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#100a24'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+quiet)*size,(y+quiet)*size,size,size)
}
// Ask for a second tap before something that cannot be undone.
export function sure(button,question,action){
 const label=button.textContent
 let armed=false
 button.onclick=()=>{
   if(armed){action();return}
   armed=true;button.textContent=question
   setTimeout(()=>{if(armed&&button.textContent===question)button.textContent=label;armed=false},3500)
 }
}
// The invite screen. `on` holds what its buttons do. During a game `bowlers`
// lists who is in it, and which of them can quit from this device.
export function showLobby(room,on,{playing,about,models,bowlers}){
 const box=$('#lobby'),tv=room.role==='screen'
 $('#ticketCode').textContent=(tv?'':'Room ')+(room.role?'TV-':'')+room.code
 $('#lobbyTitle').textContent=tv?'Scan to bowl':room.role?'Phone controller':'Invite friends'
 $('#begin').classList.toggle('back',playing)
 // In a challenge the game starts by itself once both are here.
 const duel=!playing&&!room.game&&room.duel
 box.classList.toggle('duel',!!duel);if(duel)$('#lobbyTitle').textContent='Challenge'
 if($('#qr').dataset.link!==room.link){drawCode($('#qr'),room.link);$('#qr').dataset.link=room.link}
 $('#address').textContent=tv?page:room.link.replace(/^https?:\/\//,'')
 const here=room.members.filter(m=>m.players.length&&(m.online||m.near||m.n===room.you)),count=here.reduce((s,m)=>s+m.players.length,0)
 function row(p,text){
   const row=document.createElement('div'),name=document.createElement('b'),note=document.createElement('span')
   if(models){const face=document.createElement('img');face.alt='';face.src=portrait(p.look,{width:72,height:72});row.append(face)}
   name.textContent=p.name;note.textContent=text
   row.append(name,note);return row
 }
 $('#guestsHead').textContent=playing?'Bowling now':'Who’s here'
 $('#guests').replaceChildren(...playing?bowlers.map(({player,out,quit})=>{
   const el=row(player,out?'Quit':'')
   if(quit){
     const b=document.createElement('button');b.textContent='Quit';b.setAttribute('aria-label',player.name+' quits');b.disabled=!room.live
     sure(b,'Quit for good?',quit);el.append(b)
   }
   return el
 }):here.flatMap(m=>m.players.map(p=>row(p,m.n!==room.you&&!m.online?'Away':m.n===room.you?'You':m.n===room.boss?'Host':''))))
 const host=room.members.find(m=>m.n===room.boss)?.players[0]?.name??'the host',watching=!room.mine.length,league=!!room.teams&&!playing
 $('#guests').hidden=$('#guestsHead').hidden=league
 showTeams(room,on,{playing,models,here})
 const late=room.game&&!playing?here.filter(m=>m.online&&m.n!==room.you&&m.ready!==room.game.id).flatMap(m=>m.players.map(p=>p.name)):[]
 $('#lobbyNote').textContent=!room.live?'Connecting…':duel?(count>1?'Starting the game…':'Waiting for '+duel.name+'. The game starts as soon as you’re both here.'):playing?'A game is under way.'
   :tv?count?'Start the game on '+host+'’s phone.':'On your phone, select Go Bowling → Join game and scan the QR code or enter the room code. Up to four players can join.'
   :room.role&&room.running?'Choose Players & game to set the alley. Start when everyone is ready.'
   :late.length&&room.running?late.join(' and ')+(late.length>1?' are':' is')+' still looking at the scores.'
   :league?teamNote(room,here,host)
   :room.running?(count<2?'Waiting for friends to scan the code or open the link.':count>=4?'All four spots are taken.':'Start when everyone is here.')
   :watching?'All four spots are taken, so you’ll watch this one.':'Waiting for '+host+' to start.'
 $('#lobbyGame').textContent=duel?duel.mode:about??'';$('#lobbyGame').hidden=!duel&&(tv||!about||playing||!room.running)
 $('#begin').hidden=!playing&&!room.running||!!duel
 $('#begin').disabled=!playing&&(!room.live||!count||league&&new Set(here.map(m=>m.team)).size<2)
 $('#begin').textContent=playing?'Back to game':'Start game'
 $('#begin').onclick=()=>playing?box.close():on.start()
 $('#change').hidden=playing||tv||!!duel;$('#change').textContent=room.running?'Players & game':'Change players';$('#change').onclick=on.edit
 $('#leave').textContent=playing?'Quit & leave':'Leave'
 if(playing&&bowlers.some(b=>b.quit))sure($('#leave'),'Quit for good?',on.leave);else $('#leave').onclick=on.leave
 $('#share').hidden=!navigator.share
 $('#share').onclick=()=>navigator.share({title:'Intergalactic Splits',text:'Bowl with me in Intergalactic Splits',url:room.link}).catch(()=>{})
 $('#copy').onclick=async()=>{
   let done=true
   try{await navigator.clipboard.writeText(room.link)}
   catch{
     // Without clipboard access, select the address so it can be copied by hand.
     getSelection().selectAllChildren($('#address'));done=false
   }
   $('#copy').textContent=done?'Copied':'Press copy';setTimeout(()=>$('#copy').textContent='Copy link',1600)
 }
 box.oncancel=e=>{if(!playing)e.preventDefault()}
 if(!box.open){box.showModal();$('#begin').hidden||$('#begin').disabled?$('#copy').focus({preventScroll:true}):$('#begin').focus({preventScroll:true})}
}
export const hideLobby=()=>{if($('#lobby').open)$('#lobby').close()}
