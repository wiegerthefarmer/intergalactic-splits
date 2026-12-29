// The records in the jukebox. They are streamed from songs/ rather than packed
// into the page, and tools/jukebox/ records them.
import {deck,company,delay} from './effects.js'

export const shelves=['Dance floor','Reggae','Rock and country','Late night']
export const songs=[
 {file:'neon-lanes',title:'Neon Lanes',style:'Synthwave',bpm:116,long:203,shelf:shelves[0],key:'A1'},
 {file:'seven-ten-split',title:'Seven Ten Split',style:'Disco',bpm:117,long:218,shelf:shelves[0],key:'A2'},
 {file:'split-personality',title:'Split Personality',style:'Funk',bpm:103,long:177,shelf:shelves[0],key:'A3'},
 {file:'half-past-closing',title:'Half Past Closing',style:'House',bpm:122,long:194,shelf:shelves[0],key:'A4'},
 {file:'extra-life',title:'Extra Life',style:'8-bit',bpm:152,long:167,shelf:shelves[0],key:'A5'},
 {file:'island-spare',title:'Island Spare',style:'Reggae',bpm:78,long:191,shelf:shelves[1],key:'B1'},
 {file:'roots-of-the-rack',title:'Roots of the Rack',style:'Roots reggae',bpm:73,long:207,shelf:shelves[1],key:'B2'},
 {file:'lovers-lane',title:'Lovers Lane',style:'Lovers rock',bpm:76,long:206,shelf:shelves[1],key:'B3'},
 {file:'skank-you-very-much',title:'Skank You Very Much',style:'Ska',bpm:138,long:201,shelf:shelves[1],key:'B4'},
 {file:'dub-in-the-gutter',title:'Dub in the Gutter',style:'Dub',bpm:70,long:217,shelf:shelves[1],key:'B5'},
 {file:'sunday-spare',title:'Sunday Spare',style:'Rocksteady',bpm:92,long:185,shelf:shelves[1],key:'B6'},
 {file:'kingston-kingpin',title:'Kingston Kingpin',style:'Dancehall',bpm:94,long:210,shelf:shelves[1],key:'B7'},
 {file:'rack-em-up',title:'Rack ’Em Up',style:'Rock and roll',bpm:174,long:178,shelf:shelves[2],key:'C1'},
 {file:'thunder-alley',title:'Thunder Alley',style:'Arena rock',bpm:138,long:220,shelf:shelves[2],key:'C2'},
 {file:'hang-ten-pins',title:'Hang Ten Pins',style:'Surf',bpm:164,long:189,shelf:shelves[2],key:'C3'},
 {file:'two-step-approach',title:'Two-Step Approach',style:'Country',bpm:106,long:188,shelf:shelves[2],key:'C4'},
 {file:'last-frame',title:'Last Frame of the Night',style:'Slow dance',bpm:69,long:198,shelf:shelves[3],key:'D1'},
 {file:'swing-shift',title:'Swing Shift',style:'Big band',bpm:162,long:188,shelf:shelves[3],key:'D2'},
 {file:'gutterball-blues',title:'Gutterball Blues',style:'Slow blues',bpm:65,long:202,shelf:shelves[3],key:'D3'},
 {file:'lane-nine-bossa',title:'Lane Nine Bossa',style:'Bossa nova',bpm:132,long:209,shelf:shelves[3],key:'D4'}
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
