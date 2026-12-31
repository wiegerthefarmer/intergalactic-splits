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
// Open challenges. See duels.js.
let duelNews=()=>{}
export const onDuels=action=>{duelNews=action}
export function sendDuel(message){
 if(!ready||socket?.readyState!==1)return false
 socket.send(JSON.stringify({type:'duel',...message}));return true
}
// Strangers without a name, or with one nobody should read, go by a nickname.
const polite=p=>unnamed(p.name)||rude(p.name)?{...p,name:nickname(p.look)}:p
export const onNearby=action=>{watchers.add(action)}
const tell=(id,shot)=>{for(const action of watchers)action(id,shot)}
export const packed=p=>pack(p)
const pack=({name,hand,granny,two,skin,look})=>({name,hand,granny:!!granny,two:!!two,skin:skins[skin]?.name,look})
let onAir=false,airTold=false,cheered=()=>{}
// Reactions from people who watch the broadcast.
export const onCheer=action=>{cheered=action}
export function cheerFor(to,kind,player){
 if(!ready||socket?.readyState!==1)return false
 socket.send(JSON.stringify({type:'cheer',to,kind,player:pack(player)}));return true
}
// Asks for the lanes of whoever is bowling, without taking one.
export function tuneToAll(on){onAir=on;report()}
let hall=false,offer=null,visitor=null,lastMove=0,socket,ready=false,here=null,lane=null,watching=null,sent='',told=null,tries=0,retry,pulse,answered=0
const wanted=()=>club.live!==false&&!document.hidden
function close(){
 clearTimeout(retry);clearInterval(pulse)
 const old=socket;socket=null;hall=false;ready=false;sent='';told=null;airTold=false;old?.close();duelNews(null)
 if(nearby.size){nearby.clear();tell()}
}
function connect(){
 clearTimeout(retry)
 const ws=socket=new WebSocket(server)
 answered=Date.now()
 ws.onopen=()=>{
   ws.send(JSON.stringify({type:'hello',key:club.key,hall:true}))
   pulse=setInterval(()=>{if(Date.now()-answered>70000)lost();else if(ws.readyState===1)ws.send('ping')},30000)
 }
 ws.onmessage=({data})=>{
   if(ws!==socket)return
   answered=Date.now()
   if(data==='pong')return
   const m=JSON.parse(data)
   if(m.type==='ready'){hall=!!m.hall;ready=true;tries=0;report()}
   else if(m.type==='clear'){nearby.clear();tell()}
   else if(m.type==='at'){
     if(m.at)nearby.set(m.id,{...m.at,pal:m.pal,player:polite(unpack(m.at.player)),...m.at.sheet?{sheet:{...m.at.sheet,cast:m.at.sheet.cast.map(p=>polite(unpack(p)))}}:{}});else nearby.delete(m.id)
     tell(m.id)
   }else if(m.type==='walk'){
     const at=nearby.get(m.id)
     if(at?.walk)at.walk=m.walk
   }else if(m.type==='shot')tell(m.id,m.shot)
   else if(m.type==='cheer')cheered(polite(unpack(m.player)),m.kind)
   else if(m.type==='duels'||m.type==='duel')duelNews(m)
 }
 const lost=()=>{if(ws!==socket)return;close();retry=setTimeout(check,Math.min(60000,1500*2**tries++))}
 ws.onclose=lost
}
function check(){
 if(!wanted()){if(socket||nearby.size)close();return}
 if(!socket)connect()
}
function report(){
 const text=JSON.stringify({type:'at',at:hall?(visitor??offer??here):here,...lane?{room:lane}:{}})
 if(ready&&text!==sent&&socket.readyState===1){sent=text;socket.send(text)}
 if(ready&&watching!==told&&socket.readyState===1){told=watching;socket.send(JSON.stringify({type:'watch',room:watching}))}
 if(ready&&onAir!==airTold&&socket.readyState===1){airTold=onAir;socket.send(JSON.stringify({type:'air',on:onAir}))}
}
// What this phone's bowler is doing, or nothing when no game is under way. `room`
// is the code of its private room, so that the TV there can show the same alley.
// The TV itself has no bowler and names the room to `watch`.
export function standing(at,{room=null,watch=null}={}){here=at&&{...at,player:pack(at.player)};lane=room;watching=watch;report()}
export function shareShot(shot){if(ready&&socket.readyState===1)socket.send(JSON.stringify({type:'shot',shot}))}
onClub(()=>{if(!retry||socket||!wanted())check()})
document.addEventListener('visibilitychange',()=>{tries=0;check()})
addEventListener('online',()=>{tries=0;check()})
check()

// A walk temporarily replaces lane presence. Resend the last position on reconnect.
export const hallOnline=()=>ready&&hall
export function stroll(player,walk){
 if(!player){visitor=null;report();return}
 const now=performance.now()
 if(visitor&&now-lastMove<180)return
 lastMove=now
 const packed=pack(player)
 if(!visitor||JSON.stringify(packed)!==JSON.stringify(visitor.player)){
   visitor={player:packed,walk};report();return
 }
 if(JSON.stringify(visitor.walk)===JSON.stringify(walk)||hallOnline()&&socket.bufferedAmount>=4096)return
 visitor.walk=walk
 if(hallOnline()&&socket.readyState===1)socket.send(JSON.stringify({type:'walk',walk}))
}

// Room links stay private until the host explicitly lists a waiting lobby.
export function advertise(player,code){
 offer=player?{player:pack(player),offer:code}:null
 report()
}
