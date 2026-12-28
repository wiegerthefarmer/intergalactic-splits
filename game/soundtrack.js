// The build embeds all MP3s. Decode just the selected song and the alley.
import * as original from './theme.js'
import disco from './audio/Disco-Double.mp3'
import orbit from './audio/Orbit-Lanes.mp3'
import diner from './audio/Diner-Jump.mp3'
import alley from './audio/alley.mp3'
import fries from './audio/fries.mp3'
import pizza from './audio/pizza.mp3'
import cake from './audio/cake.mp3'

import shoes from './audio/pa/shoes.mp3'
import spinner from './audio/pa/spinner.mp3'
import special from './audio/pa/special.mp3'
import challenge from './audio/pa/challenge.mp3'
import proshop from './audio/pa/proshop.mp3'
import claw from './audio/pa/claw.mp3'
import lostshoe from './audio/pa/lostshoe.mp3'
import latehook from './audio/pa/latehook.mp3'
import nachos from './audio/pa/nachos.mp3'
import tables from './audio/pa/tables.mp3'
import turkey from './audio/pa/turkey.mp3'
import slow from './audio/pa/slow.mp3'
import cakeparty from './audio/pa/cakeparty.mp3'
import rentals from './audio/pa/rentals.mp3'
import loft from './audio/pa/loft.mp3'
import shakes from './audio/pa/shakes.mp3'
import dinosaur from './audio/pa/dinosaur.mp3'
import perfect from './audio/pa/perfect.mp3'
import bigrack from './audio/pa/bigrack.mp3'
import ballReturn from './audio/pa/return.mp3'
import prizes from './audio/pa/prizes.mp3'
import pepperoni from './audio/pa/pepperoni.mp3'
import courtesy from './audio/pa/courtesy.mp3'
import welcome from './audio/pa/welcome.mp3'

const tracks={disco,orbit,diner,original:original.theme}
const calls=[fries,pizza,cake,shoes,spinner,special,challenge,proshop,claw,lostshoe,latehook,nachos,tables,turkey,
  slow,cakeparty,rentals,loft,shakes,dinosaur,perfect,bigrack,ballReturn,prizes,pepperoni,courtesy,welcome]
// Remember the remaining announcements even across short visits.
function rotation(){
 const key='neon-lanes.pa-v1'
 let remaining=[],last=-1
 try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(saved?.size===calls.length&&Array.isArray(saved.remaining)&&
      saved.remaining.every(i=>Number.isInteger(i)&&i>=0&&i<calls.length)){
     remaining=saved.remaining
     last=saved.last
   }
 }catch{}
 return ()=>{
   if(!remaining.length)remaining=calls.map((_,i)=>i)
   let pos=Math.floor(Math.random()*remaining.length)
   if(remaining[pos]===last&&remaining.length>1)pos=(pos+1)%remaining.length
   last=remaining.splice(pos,1)[0]
   try{localStorage.setItem(key,JSON.stringify({size:calls.length,remaining,last}))}catch{}
   return last
 }
}
function choose(){
 const requested=new URLSearchParams(location.search).get('intro')
 if(Object.prototype.hasOwnProperty.call(tracks,requested))return requested
 const names=Object.keys(tracks)
 try{
   const key='neon-lanes.last-intro'
   const next=names[(names.indexOf(localStorage.getItem(key))+1)%names.length]
   localStorage.setItem(key,next)
   return next
 }catch{return names[Math.floor(Math.random()*names.length)]}
}

export function soundtrack(audio,master,canAnnounce){
 const decode=data=>audio.decodeAudioData(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer).catch(()=>null)
 const room=audio.createGain()
 room.gain.value=0
 room.connect(master)
 let menu=false,started=false,music,ready=false,callAt
 const nextCall=rotation()
 function play(buffer,output,loop=false){
   const src=audio.createBufferSource()
   src.buffer=buffer;src.loop=loop;src.connect(output)
   return src
 }
 function announce(){
   // Audio time pauses with the tab. Never catch up missed announcements.
   if(audio.currentTime<callAt||!canAnnounce())return
   callAt=audio.currentTime+55+Math.random()*40
   decode(calls[nextCall()]).then(buffer=>{
     if(buffer&&canAnnounce())play(buffer,room).start()
   })
 }
 async function start(){
   const name=menu?choose():null
   const [song,bed]=await Promise.all([name?decode(tracks[name]):null,decode(alley)])
   const now=audio.currentTime
   ready=true
   // One continuous room from the doorway through the last frame.
   const underMusic=.38
   if(bed){
     play(bed,room,true).start(now)
     room.gain.setValueAtTime(.24,now)
     room.gain.linearRampToValueAtTime(menu&&song ? underMusic : menu ? .52 : .26,now+.8)
     callAt=now+9
     setInterval(announce,1000)
   }
   if(!menu||!song)return
   const offset=name==='original'?original.lead:0
   const duration=name==='original'?original.length:song.duration
   const gain=audio.createGain()
   gain.connect(master)
   const src=play(song,gain)
   music={src,gain}
   src.onended=()=>{music=null;gain.disconnect()}
   const firstBeat=now+1.2
   src.start(firstBeat,offset,duration)
   const fade=Math.min(3.5,duration/2),at=firstBeat+duration-fade
   gain.gain.setValueAtTime(.47,now)
   gain.gain.setValueAtTime(.47,at)
   gain.gain.linearRampToValueAtTime(0,firstBeat+duration)
   room.gain.setValueAtTime(underMusic,at)
   room.gain.linearRampToValueAtTime(.52,at+fade)
   callAt=at+fade+8
 }
 return on=>{
   menu=on
   if(!started){started=true;start();return}
   if(!ready)return // Still decoding. start() checks menu again.
   const now=audio.currentTime
   if(!menu&&music){
     const {gain,src}=music
     const level=gain.gain.value
     gain.gain.cancelScheduledValues(now)
     gain.gain.setValueAtTime(level,now)
     gain.gain.linearRampToValueAtTime(0,now+1.2)
     src.stop(now+1.2)
     callAt=now+9
   }
   const level=room.gain.value
   room.gain.cancelScheduledValues(now)
   room.gain.setValueAtTime(level,now)
   room.gain.linearRampToValueAtTime(menu ? .52 : .26,now+.8)
 }
}
