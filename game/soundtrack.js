// The build embeds all MP3s. Decode just the selected song and the alley.
import * as original from './theme.js'
import disco from './audio/Disco-Double.mp3'
import orbit from './audio/Orbit-Lanes.mp3'
import diner from './audio/Diner-Jump.mp3'
import alley from './audio/alley.mp3'
import fries from './audio/fries.mp3'
import pizza from './audio/pizza.mp3'
import cake from './audio/cake.mp3'

const tracks={disco,orbit,diner,original:original.theme}
const calls=[fries,pizza,cake]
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
 let menu=false,started=false,music,ready=false,callAt,which=0
 const messages=[]
 function play(buffer,output,loop=false){
   const src=audio.createBufferSource()
   src.buffer=buffer;src.loop=loop;src.connect(output)
   return src
 }
 function announce(){
   // Audio time pauses with the tab. Never catch up missed announcements.
   if(audio.currentTime<callAt||!canAnnounce())return
   const index=which
   which=(which+1)%calls.length
   callAt=audio.currentTime+75+Math.random()*45
   messages[index]??=decode(calls[index])
   messages[index].then(buffer=>{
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
