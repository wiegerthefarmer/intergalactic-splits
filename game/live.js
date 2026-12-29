// Everyone playing at the same time shares the alley. Each phone sends what its
// bowler just threw, and the server passes it to the others there.
import {club,onClub} from './card.js'
import {unpack} from './online.js'
import {skins} from './skins.js'
import {rude,unnamed,nickname} from './names.js'

const server='wss://neon-lanes-rooms.aaron-visser.workers.dev/club/live'
// Who is bowling right now. `pal` is the card id of a friend.
export const nearby=new Map()
export const pals=()=>new Set([...nearby.values()].map(o=>o.pal).filter(Boolean))
const watchers=new Set()
// Strangers without a name, or with one nobody should read, go by a nickname.
const polite=p=>unnamed(p.name)||rude(p.name)?{...p,name:nickname(p.look)}:p
export const onNearby=action=>{watchers.add(action)}
const tell=(id,shot)=>{for(const action of watchers)action(id,shot)}
const pack=({name,hand,granny,two,skin,look})=>({name,hand,granny:!!granny,two:!!two,skin:skins[skin]?.name,look})
let socket,ready=false,here=null,sent='',tries=0,retry,pulse,answered=0
const wanted=()=>club.live!==false&&!document.hidden
function close(){
 clearTimeout(retry);clearInterval(pulse)
 const old=socket;socket=null;ready=false;sent='';old?.close()
 if(nearby.size){nearby.clear();tell()}
}
function connect(){
 clearTimeout(retry)
 const ws=socket=new WebSocket(server)
 answered=Date.now()
 ws.onopen=()=>{
   ws.send(JSON.stringify({type:'hello',key:club.key}))
   pulse=setInterval(()=>{if(Date.now()-answered>70000)lost();else if(ws.readyState===1)ws.send('ping')},30000)
 }
 ws.onmessage=({data})=>{
   if(ws!==socket)return
   answered=Date.now()
   if(data==='pong')return
   const m=JSON.parse(data)
   if(m.type==='ready'){ready=true;tries=0;report()}
   else if(m.type==='clear'){nearby.clear();tell()}
   else if(m.type==='at'){
     if(m.at)nearby.set(m.id,{...m.at,pal:m.pal,player:polite(unpack(m.at.player))});else nearby.delete(m.id)
     tell(m.id)
   }else if(m.type==='shot')tell(m.id,m.shot)
 }
 const lost=()=>{if(ws!==socket)return;close();retry=setTimeout(check,Math.min(60000,1500*2**tries++))}
 ws.onclose=lost
}
function check(){
 if(!wanted()){if(socket||nearby.size)close();return}
 if(!socket)connect()
}
function report(){
 const text=JSON.stringify({type:'at',at:here})
 if(ready&&text!==sent&&socket.readyState===1){sent=text;socket.send(text)}
}
// What this phone's bowler is doing, or nothing when no game is under way.
export function standing(at){here=at&&{...at,player:pack(at.player)};report()}
export function shareShot(shot){if(ready&&socket.readyState===1)socket.send(JSON.stringify({type:'shot',shot}))}
onClub(()=>{if(!retry||socket||!wanted())check()})
document.addEventListener('visibilitychange',()=>{tries=0;check()})
addEventListener('online',()=>{tries=0;check()})
check()
