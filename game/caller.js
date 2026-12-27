// Calls players up by name with the device's own voice, since names cannot be
// recorded ahead of time. Devices without speech stay silent.
import {unlock} from './effects.js'
const speech=window.speechSynthesis,Line=window.SpeechSynthesisUtterance
let primed=false,muted=false,line
// iOS only speaks between taps once a tap has started some speech.
function prime(){
 if(primed||!speech||!Line)return
 primed=true
 const quiet=new Line(' ')
 quiet.volume=0;speech.speak(quiet)
}
for(const type of ['touchend','click','keydown'])document.addEventListener(type,prime,true)
export function callUp(name){
 if(!speech||!Line||muted)return
 // Held in a variable because browsers can drop a line that nothing refers to.
 line=new Line(name+", you're up!")
 line.lang='en-US'
 // iOS can pause the game's own sound while it speaks.
 line.onend=line.onerror=unlock
 speech.speak(line)
}
export function hush(){if(speech?.speaking||speech?.pending)speech.cancel()}
export function muteCaller(value){muted=value;if(value)hush()}
