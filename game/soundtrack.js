// Loads just the chosen song and the alley.
import * as original from './theme.js'
import {announcements as calls} from './pa.js'
import {sound} from './sounds.js'
import {captions,hang,takeDown} from './captions.js'

const tracks={disco:'Disco-Double',orbit:'Orbit-Lanes',diner:'Diner-Jump',original:'original'}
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

// Each part of the sound goes out through its own volume.
// `canAnnounce` says whether this is a good moment, and `audible` whether anyone would hear it.
export function soundtrack(audio,out,canAnnounce,audible,duck){
 const decode=name=>sound(name+'.mp3').then(data=>audio.decodeAudioData(data)).catch(()=>null)
 const room=audio.createGain()
 room.gain.value=0
 room.connect(out.room)
 const under=audio.createGain()
 under.connect(out.music)
 let menu=false,record=false,started=false,music,ready=false,callAt
 // How loud the room is under the jukebox, on the title screen and in a game.
 const bustle=()=>record?.2:menu?.52:.26
 const nextCall=rotation()
 let speaking
 function play(buffer,output,loop=false){
   const src=audio.createBufferSource()
   src.buffer=buffer;src.loop=loop;src.connect(output)
   return src
 }
 function announce(){
   // Audio time pauses with the tab. Never catch up missed announcements.
   if(audio.currentTime<callAt||!canAnnounce()||!audible()&&!captions())return
   callAt=audio.currentTime+150+Math.random()*75
   say(calls[nextCall()])
 }
 function say([file,words],level){
   // With the sound off, the sign over the lanes still has the news.
   if(!audible()){hang(words,6);return}
   decode(file).then(buffer=>{
     if(!buffer||!canAnnounce())return
     hang(words,buffer.duration+.4)
     const gain=audio.createGain(),src=play(buffer,gain)
     // The PA is as loud as the room, except over a song, which goes down for it.
     gain.gain.value=level??(record?.8:bustle());gain.connect(out.pa);if(record)duck(buffer.duration)
     // The title song waits in the background, also when it starts halfway.
     const now=audio.currentTime
     under.gain.setTargetAtTime(.3,now,.07);under.gain.setTargetAtTime(1,now+buffer.duration,.5)
     speaking=gain.gain
     src.onended=()=>gain.disconnect()
     src.start()
   })
 }
 async function start(){
   const name=menu?choose():null
   const [song,bed]=await Promise.all([name?decode(tracks[name]):null,decode('alley')])
   const now=audio.currentTime
   ready=true
   // One continuous room from the doorway through the last frame.
   const underMusic=.38
   if(bed){
     play(bed,room,true).start(now)
     room.gain.setValueAtTime(.24,now)
     room.gain.linearRampToValueAtTime(menu&&song&&!record ? underMusic : bustle(),now+.8)
     callAt=now+9
     setInterval(announce,1000)
   }
   if(!menu||record||!song)return
   const offset=name==='original'?original.lead:0
   const duration=name==='original'?original.length:song.duration
   const gain=audio.createGain()
   gain.connect(under)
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
 // It is one PA, so a call to the bowlers cuts an announcement short.
 const hush=()=>{takeDown();speaking?.setTargetAtTime(0,audio.currentTime,.05)}
 function scene(on,jukebox){
   menu=on;record=jukebox
   if(!started){started=true;start();return}
   if(!ready)return // Still decoding. start() checks menu again.
   const now=audio.currentTime
   if((!menu||record)&&music){
     const {gain,src}=music
     const level=gain.gain.value
     gain.gain.cancelScheduledValues(now)
     gain.gain.setValueAtTime(level,now)
     gain.gain.linearRampToValueAtTime(0,now+1.2)
     src.stop(now+1.2);music=null
     callAt=now+9
   }
   const level=room.gain.value
   room.gain.cancelScheduledValues(now)
   room.gain.setValueAtTime(level,now)
   room.gain.linearRampToValueAtTime(bustle(),now+.8)
 }
 // The first bars of a title song, to try the volume of the music with.
 async function bars(){
   const song=await decode(tracks.disco);if(!song)return
   const {sampleRate:rate,numberOfChannels:n}=song,long=Math.floor(4.1*rate),fade=Math.floor(.7*rate),out=audio.createBuffer(n,long,rate)
   for(let c=0;c<n;c++){const from=song.getChannelData(c),to=out.getChannelData(c);for(let i=0;i<long;i++)to[i]=from[i]*Math.min(1,(long-i)/fade)}
   return out
 }
 return {scene,say,hush,bars,singing:()=>!!music}
}
