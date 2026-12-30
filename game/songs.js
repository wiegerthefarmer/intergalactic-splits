// The records in the jukebox. They are streamed from songs/ rather than packed
// into the page, and tools/jukebox/ records them.
import {deck,company,delay} from './effects.js'
import {shuffler} from './shuffle.js'

// Every shelf of the jukebox, in the order the songs play.
const wall={
 'Dance floor':[
  {file:'neon-lanes',title:'Intergalactic Splits',style:'Synthwave',bpm:116,long:204},
  {file:'seven-ten-split',title:'Seven Ten Split',style:'Disco',bpm:117,long:218},
  {file:'split-personality',title:'Split Personality',style:'Funk',bpm:103,long:177},
  {file:'half-past-closing',title:'Half Past Closing',style:'House',bpm:122,long:194},
  {file:'extra-life',title:'Extra Life',style:'8-bit',bpm:152,long:167},
  {file:'electric-approach',title:'Electric Approach',style:'Electro funk',bpm:114,long:190},
  {file:'fast-lane',title:'Fast Lane',style:'Drum and bass',bpm:172,long:173}
 ],
 'Reggae':[
  {file:'island-spare',title:'Island Spare',style:'Reggae',bpm:78,long:191},
  {file:'roots-of-the-rack',title:'Roots of the Rack',style:'Roots reggae',bpm:73,long:207},
  {file:'lovers-lane',title:'Lovers Lane',style:'Lovers rock',bpm:76,long:206},
  {file:'skank-you-very-much',title:'Skank You Very Much',style:'Ska',bpm:138,long:201},
  {file:'dub-in-the-gutter',title:'Dub in the Gutter',style:'Dub',bpm:70,long:217},
  {file:'sunday-spare',title:'Sunday Spare',style:'Rocksteady',bpm:92,long:185},
  {file:'kingston-kingpin',title:'Kingston Kingpin',style:'Dancehall',bpm:94,long:210},
  {file:'easy-rolling',title:'Easy Rolling',style:'One drop',bpm:82,long:208},
  {file:'steady-steppers',title:'Steady Steppers',style:'Steppers',bpm:76,long:195},
  {file:'trouble-in-the-tenth',title:'Trouble in the Tenth',style:'Rockers',bpm:86,long:221},
  {file:'boardwalk-breeze',title:'Boardwalk Breeze',style:'Lovers rock',bpm:74,long:211},
  {file:'count-your-strikes',title:'Count Your Strikes',style:'Early reggae',bpm:96,long:205},
  {file:'two-tone-shoes',title:'Two-Tone Shoes',style:'Two-tone ska',bpm:156,long:171},
  {file:'echo-on-lane-ten',title:'Echo on Lane Ten',style:'Dub',bpm:66,long:220},
  {file:'sound-system-sunday',title:'Sound System Sunday',style:'Digital reggae',bpm:90,long:198}
 ],
 'Carnival':[
  {file:'carnival-of-pins',title:'Carnival of Pins',style:'Soca',bpm:126,long:217},
  {file:'steel-pin-alley',title:'Steel Pin Alley',style:'Calypso',bpm:104,long:189},
  {file:'cha-cha-strike',title:'Cha-Cha Strike',style:'Cha-cha',bpm:122,long:190},
  {file:'lagos-lanes',title:'Lagos Lanes',style:'Afrobeat',bpm:112,long:201},
  {file:'lane-nine-bossa',title:'Lane Nine Bossa',style:'Bossa nova',bpm:132,long:209},
  {file:'last-tango',title:'Last Tango on Lane Six',style:'Tango',bpm:118,long:198}
 ],
 'Rock':[
  {file:'rack-em-up',title:'Rack ’Em Up',style:'Rock and roll',bpm:174,long:178},
  {file:'thunder-alley',title:'Thunder Alley',style:'Arena rock',bpm:138,long:220},
  {file:'hang-ten-pins',title:'Hang Ten Pins',style:'Surf',bpm:164,long:189},
  {file:'two-step-approach',title:'Two-Step Approach',style:'Country',bpm:106,long:188},
  {file:'gutter-punk',title:'Gutter Punk',style:'Pop punk',bpm:184,long:172},
  {file:'rental-shoes',title:'Rental Shoes',style:'Beat pop',bpm:134,long:177},
  {file:'blue-lane-breakdown',title:'Blue Lane Breakdown',style:'Bluegrass',bpm:140,long:179}
 ],
 'Late night':[
  {file:'last-frame',title:'Last Frame of the Night',style:'Slow dance',bpm:69,long:198},
  {file:'swing-shift',title:'Swing Shift',style:'Big band',bpm:162,long:188},
  {file:'gutterball-blues',title:'Gutterball Blues',style:'Slow blues',bpm:65,long:202},
  {file:'after-hours-oil',title:'After Hours Oil',style:'Lo-fi',bpm:80,long:199},
  {file:'walk-me-to-my-lane',title:'Walk Me to My Lane',style:'Soul',bpm:74,long:189}
 ]
}
export const shelves=Object.keys(wall)
// A song's key is the letter of its shelf and its place there.
export const songs=shelves.flatMap((shelf,s)=>wall[shelf].map((song,i)=>({...song,shelf,key:'ABCDEFG'[s]+(i+1)})))
const heard=new Set(),tell=()=>{for(const f of heard)f()}
export const listen=f=>{heard.add(f);return ()=>heard.delete(f)}
const order=shuffler(songs.length),shuffleKey='neon-lanes.shuffle'
let shuffled=false
try{shuffled=localStorage.getItem(shuffleKey)==='on'}catch{}
export const shuffling=()=>shuffled
export function shuffle(value){
 shuffled=value
 try{localStorage.setItem(shuffleKey,value?'on':'off')}catch{}
 tell()
}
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
 tape.addEventListener('ended',()=>skip(1))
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
 index=(i+songs.length)%songs.length;order.played(index);wanted=true;trouble=''
 const song=songs[index];tape.src=new URL('songs/'+song.file+'.mp3',document.baseURI).href
 if(navigator.mediaSession&&window.MediaMetadata)navigator.mediaSession.metadata=new MediaMetadata({title:song.title,artist:'The Intergalactic House Band',album:'Jukebox'})
 start()
}
// A newer choice interrupts an older one, and that is not a failure.
function start(){tape.play().catch(e=>{if(e.name!=='AbortError')fail()});tell()}
export function resume(){if(index<0)play(shuffled?order.next():0);else if(tape.error)play(index);else{wanted=true;start()}}
export function pause(){wanted=false;tape?.pause();tell()}
// Back returns to the song that played before, when the songs are shuffled.
export const skip=by=>play(!shuffled?index+by:by>0?order.next():order.back()??index)
// The music waits while the game is out of sight.
document.addEventListener('visibilitychange',()=>{
 if(!tape||!wanted)return
 if(document.hidden)tape.pause();else start()
})
