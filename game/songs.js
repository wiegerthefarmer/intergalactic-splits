// The records in the jukebox. They are streamed from songs/ rather than packed
// into the page, and tools/jukebox/ records them.
import {deck,company,delay} from './effects.js'

export const songs=[
 {file:'neon-lanes',title:'Neon Lanes',style:'Synthwave',bpm:116,long:203},
 {file:'rack-em-up',title:'Rack ’Em Up',style:'Rock and roll',bpm:174,long:178},
 {file:'seven-ten-split',title:'Seven Ten Split',style:'Disco',bpm:117,long:218},
 {file:'thunder-alley',title:'Thunder Alley',style:'Arena rock',bpm:138,long:220},
 {file:'hang-ten-pins',title:'Hang Ten Pins',style:'Surf',bpm:164,long:189},
 {file:'last-frame',title:'Last Frame of the Night',style:'Slow dance',bpm:69,long:198},
 {file:'swing-shift',title:'Swing Shift',style:'Big band',bpm:162,long:188},
 {file:'extra-life',title:'Extra Life',style:'8-bit',bpm:152,long:167},
 {file:'island-spare',title:'Island Spare',style:'Reggae',bpm:78,long:191},
 {file:'gutterball-blues',title:'Gutterball Blues',style:'Slow blues',bpm:65,long:202}
]
const heard=new Set(),tell=()=>{for(const f of heard)f()}
export const listen=f=>{heard.add(f);return ()=>heard.delete(f)}
let tape,index=-1,trouble='',wanted=false,seen=0,seenAt=0
export const on=()=>!!tape&&!tape.paused&&!tape.ended
export const state=()=>({index,on:on(),wanted,trouble,at:tape?.currentTime||0,long:songs[index]?.long??0})
// How many beats into the song we are, or less than 0 when nothing plays.
export const beats=()=>on()?seconds()*songs[index].bpm/60:-1
export function seconds(){
 if(!on()||tape.readyState<3)return -1
 // Some browsers move the clock of a song in steps.
 const now=performance.now()
 if(tape.currentTime!==seen){seen=tape.currentTime;seenAt=now}
 return Math.max(0,seen+Math.min(.4,(now-seenAt)/1000)-delay())
}
function build(){
 tape=new Audio();tape.preload='auto'
 deck(tape)
 for(const type of ['playing','pause','ended','waiting'])tape.addEventListener(type,()=>{company(on());tell()})
 tape.addEventListener('playing',()=>{trouble=''})
 tape.addEventListener('ended',()=>play((index+1)%songs.length))
 tape.addEventListener('error',()=>fail())
 const media=navigator.mediaSession
 if(media)for(const [what,act] of [['play',resume],['pause',pause],['nexttrack',()=>skip(1)],['previoustrack',()=>skip(-1)]])try{media.setActionHandler(what,act)}catch{}
}
function fail(){
 if(!wanted)return
 wanted=false;trouble=/^http/.test(location.protocol)?'That record won’t play right now. Check your connection and try again.':'The jukebox needs the songs folder next to this page, or the online version of the game.'
 company(false);tell()
}
export function play(i){
 if(!tape)build()
 index=(i+songs.length)%songs.length;wanted=true;trouble=''
 const song=songs[index];tape.src=new URL('songs/'+song.file+'.mp3',document.baseURI).href
 if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:song.title,artist:'The Neon Lanes House Band',album:'Jukebox'})
 start()
}
// A newer choice interrupts an older one, and that is not a failure.
function start(){tape.play().catch(e=>{if(e.name!=='AbortError')fail()});tell()}
export function resume(){if(index<0)play(0);else if(tape.error)play(index);else{wanted=true;start()}}
export function pause(){wanted=false;tape?.pause();tell()}
export const skip=by=>play(index+by)
// The music waits while the game is out of sight.
document.addEventListener('visibilitychange',()=>{
 if(!tape||!wanted)return
 if(document.hidden)tape.pause();else start()
})
