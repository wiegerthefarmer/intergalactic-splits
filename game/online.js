// Playing on separate devices: the connection to a room, and the invite screen.
import qrcode from 'qrcode-generator'
import {skins} from './skins.js'
import {cleanLook,cast} from './looks.js'
import {portrait} from './stage.js'

const server='https://neon-lanes-rooms.aaron-visser.workers.dev',home='https://wiegerthefarmer.github.io/neon-lanes/',version=1
const $=s=>document.querySelector(s)
const page=/^https?:$/.test(location.protocol)?location.origin+location.pathname:home
const linkTo=code=>page+'?join='+code
export const invited=()=>new URLSearchParams(location.search).get('join')?.toUpperCase().match(/^[A-Z2-9]{5}$/)?.[0]
function mark(code){
 try{history.replaceState(null,'',code?'?join='+code:location.pathname)}catch{}
}
// A secret that lets this device take its place back after a reload.
function keyFor(code){
 const slot='neon-lanes.room'
 try{const saved=JSON.parse(localStorage.getItem(slot));if(saved?.code===code)return saved.key}catch{}
 const key=Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 try{localStorage.setItem(slot,JSON.stringify({code,key}))}catch{}
 return key
}
// Skins travel by name, and everything from another device is checked.
const pack=list=>list.map(({name,hand,bumpers,granny,skin,look})=>({name,hand,bumpers,granny:!!granny,skin:skins[skin].name,look}))
const unpack=p=>({...p,name:String(p.name).slice(0,12),hand:p.hand===-1?-1:1,bumpers:p.bumpers===true,granny:p.granny===true,skin:Math.max(0,skins.findIndex(s=>s.name===p.skin)),look:cleanLook(p.look)??cast[0].look})

export async function createRoom(){
 const reply=await fetch(server+'/rooms',{method:'POST',signal:AbortSignal.timeout?.(10000)})
 if(!reply.ok)throw Error('No room')
 return (await reply.json()).code
}
// `heard` gets every message. The connection repairs itself until it is closed.
export function joinRoom(code,players,heard){
 const key=keyFor(code)
 let socket,closed=false,tries=0,retry,pulse,answered=0
 const room={code,link:linkTo(code),live:false,you:undefined,boss:undefined,members:[],game:null,
   get running(){return room.you===room.boss},
   get mine(){return room.members.find(m=>m.n===room.you)?.players??[]},
   send(message){if(socket?.readyState!==1)return false;socket.send(JSON.stringify(message));return true},
   lineup(list){room.send({type:'lineup',players:pack(list)})},
   leave(){room.send({type:'leave'});end();mark()}}
 function end(){
   closed=true;clearTimeout(retry);clearInterval(pulse)
   document.removeEventListener('visibilitychange',wake);removeEventListener('online',wake);socket?.close()
 }
 function connect(){
   clearTimeout(retry);clearInterval(pulse)
   const ws=socket=new WebSocket(server.replace(/^http/,'ws')+'/rooms/'+code)
   answered=Date.now()
   ws.onopen=()=>{
     ws.send(JSON.stringify({type:'hello',v:version,key,players:pack(players)}))
     pulse=setInterval(()=>{if(Date.now()-answered>40000)drop();else if(ws.readyState===1)ws.send('ping')},15000)
   }
   ws.onmessage=({data})=>{
     if(ws!==socket)return
     answered=Date.now()
     if(data==='pong')return
     const m=JSON.parse(data)
     if(['gone','full','old'].includes(m.type)){end();if(m.type==='gone')mark();heard(m);return}
     if(m.type==='room'){
       tries=0;room.live=true
       Object.assign(room,{you:m.you,boss:m.boss,members:m.members.map(o=>({...o,players:o.players.map(unpack)})),game:m.game&&{...m.game,players:m.game.players.map(unpack)}})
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
 mark(code);connect()
 return room
}

function drawCode(canvas,link){
 const qr=qrcode(0,'M');qr.addData(link);qr.make()
 const n=qr.getModuleCount(),quiet=4,size=8
 canvas.width=canvas.height=(n+quiet*2)*size
 const c=canvas.getContext('2d')
 c.fillStyle='#fff';c.fillRect(0,0,canvas.width,canvas.height);c.fillStyle='#100a24'
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))c.fillRect((x+quiet)*size,(y+quiet)*size,size,size)
}
// The invite screen. `on` holds what its buttons do.
export function showLobby(room,on,{playing,about,models}){
 const box=$('#lobby')
 if($('#qr').dataset.link!==room.link){drawCode($('#qr'),room.link);$('#qr').dataset.link=room.link}
 $('#address').textContent=room.link.replace(/^https?:\/\//,'')
 const here=room.members.filter(m=>m.players.length&&(m.online||m.n===room.you)),count=here.reduce((s,m)=>s+m.players.length,0)
 $('#guests').replaceChildren(...here.flatMap(m=>m.players.map(p=>{
   const row=document.createElement('div'),name=document.createElement('b'),note=document.createElement('span')
   if(models){const face=document.createElement('img');face.alt='';face.src=portrait(p.look,{width:72,height:72});row.append(face)}
   name.textContent=p.name;note.textContent=m.n===room.you?'You':m.n===room.boss?'Host':''
   row.append(name,note);return row
 })))
 const host=room.members.find(m=>m.n===room.boss)?.players[0]?.name??'the host',watching=!room.mine.length
 $('#lobbyNote').textContent=!room.live?'Connecting…':playing?'A game is under way.'
   :room.running?(count<2?'Waiting for friends to scan the code or open the link.':count>=4?'All four spots are taken.':'Start when everyone is here.')
   :watching?'All four spots are taken, so you’ll watch this one.':'Waiting for '+host+' to start.'
 $('#lobbyGame').textContent=about??'';$('#lobbyGame').hidden=!about||playing||!room.running
 $('#begin').hidden=!playing&&!room.running
 $('#begin').disabled=!playing&&(!room.live||!count)
 $('#begin').textContent=playing?'Back to game':'Start game'
 $('#begin').onclick=()=>playing?box.close():on.start()
 $('#change').hidden=playing;$('#change').textContent=room.running?'Players & game':'Change players';$('#change').onclick=on.edit
 $('#leave').onclick=on.leave
 $('#share').hidden=!navigator.share
 $('#share').onclick=()=>navigator.share({title:'Neon Lanes',text:'Bowl with me in Neon Lanes',url:room.link}).catch(()=>{})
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
