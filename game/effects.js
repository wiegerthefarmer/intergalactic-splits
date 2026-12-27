// The throw and pins are recordings from clips.js.
import {clips,clipRate} from './clips.js'
import {voices,voiceRate} from './voices.js'
import {cues} from './music.js'
import * as intro from './theme.js'
import {call,rate as callRate} from './caller.js'
const rate=44100,recorded={}
let audio,master,muted=false,waiting=[],clock=-1,checked=0,lastPin=0,contacts=0,rolling
// By default iOS silences Web Audio with the ringer switch. The game has its
// own mute button, so ask for playback and hand the speaker back when muted.
function session(){
 try{if(navigator.audioSession)navigator.audioSession.type=muted?'ambient':'playback'}catch{}
}
// Call from a tap or key press. iOS leaves the context suspended or
// "interrupted" after a call, a lock or an app switch.
export function unlock(){
 if(!window.AudioContext)return
 if(!audio){
   session()
   audio=new AudioContext()
   master=audio.createGain()
   master.gain.value=muted?0:.52
   const limiter=audio.createDynamicsCompressor()
   // Only catch overloads. Heavier settings flatten the crack of the pins.
   limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=20
   limiter.attack.value=.002;limiter.release.value=.08
   master.connect(limiter).connect(audio.destination)
   for(const [set,setRate,prefix] of [[clips,clipRate,''],[voices,voiceRate,'say-']])for(const name in set){
     const bytes=atob(set[name]),buffer=audio.createBuffer(1,bytes.length/2,setRate)
     const out=buffer.getChannelData(0)
     for(let i=0;i<out.length;i++)
       out[i]=((bytes.charCodeAt(2*i)|bytes.charCodeAt(2*i+1)<<8)<<16>>16)/32768
     recorded[prefix+name]=buffer
   }
   audio.onstatechange=()=>{
     if(audio.state!=='running')return
     clock=-1
     const due=waiting.filter(v=>performance.now()-v.at<400)
     waiting=[]
     for(const v of due)play(...v.args)
   }
   if(tuneOn)startTune()
 }
 if(audio.state!=='running'){audio.resume().catch(()=>{});return}
 // Safari can also report "running" with a stopped clock. Restart it.
 const now=performance.now()
 if(now-checked<250)return
 if(audio.currentTime===clock)audio.suspend().then(()=>audio.resume()).catch(()=>{})
 clock=audio.currentTime;checked=now
}
document.addEventListener('visibilitychange',()=>{
 if(audio)(document.hidden?audio.suspend():audio.resume()).catch(()=>{})
})
// The intro song loops on the title and player screens. Phones only allow sound
// after a tap, so it starts with the first one.
let tuneOn=false,tune,song
export function theme(on){
 if(on===tuneOn)return
 tuneOn=on
 if(on)startTune()
 else if(tune){
   const {gain,src}=tune,now=audio.currentTime
   tune=null
   gain.gain.cancelScheduledValues(now);gain.gain.setTargetAtTime(0,now,.35);src.stop(now+2)
 }
}
async function startTune(){
 if(!audio||tune)return
 song??=audio.decodeAudioData(Uint8Array.from(atob(intro.theme),c=>c.charCodeAt(0)).buffer).catch(()=>null)
 const buffer=await song
 if(!buffer||!tuneOn||tune)return
 const src=audio.createBufferSource(),gain=audio.createGain()
 src.buffer=buffer;src.loop=true;src.loopStart=intro.lead;src.loopEnd=intro.lead+intro.length
 gain.gain.value=.55
 src.connect(gain).connect(master);src.start(0,intro.lead)
 tune={src,gain}
}
export function mute(value){
 muted=value
 session()
 if(master)master.gain.setTargetAtTime(value?0:.52,audio.currentTime,.012)
}

// A tap is a sum of decaying modes: [frequency, level, decay].
const tau=Math.PI*2,rand=(a,b)=>a+Math.random()*(b-a)
function empty(seconds){return new Float32Array(Math.ceil(seconds*rate))}
function strike(out,at,modes,level=1,pitch=1){
 const first=Math.floor(at*rate)
 for(const [f,amp,decay] of modes){
   const w=tau*f*pitch*rand(.97,1.03)/rate,fall=Math.exp(-1/(decay*rate))
   const n=Math.min(out.length-first,Math.ceil(decay*7*rate))
   const k=2*Math.cos(w)*fall,q=fall*fall
   let y1=Math.sin(w)*amp*level,y2=0
   for(let i=0;i<n;i++){out[first+i]+=y1;const y=k*y1-q*y2;y2=y1;y1=y}
 }
}
const recipes={
 ...cues(rate),
 tick(){const out=empty(.08);strike(out,0,[[1250,1,.007],[2300,.4,.004]],.3);return out}
}
const made={}
function stereo(channels){
 const buffer=audio.createBuffer(channels.length,channels[0].length,rate)
 channels.forEach((data,i)=>buffer.getChannelData(i).set(data))
 return buffer
}
function sample(name){
 if(!recipes[name])return recorded[name]
 let entry=made[name]??=recipes[name]()
 if(entry instanceof Float32Array)entry=made[name]=stereo([entry])
 return entry
}
// Build the sounds between frames so that the first throw does not stall.
const queue=Object.keys(recipes)
function prepare(){
 const name=queue.shift()
 if(!name)return
 made[name]??=recipes[name]()
 setTimeout(prepare,12)
}
setTimeout(prepare,60)

// cut is a low-pass for distant lanes. hold is a length in seconds for a loop.
function play(name,level,{delay=0,pan=0,pitch=1,cut=0,hold=0,offset=0}={}){
 if(!audio||muted)return
 // Hold sounds briefly while the first tap or a return to the game wakes the audio.
 if(audio.state!=='running'){
   const at=performance.now()
   waiting=waiting.filter(v=>at-v.at<400)
   waiting.push({at,args:[name,level,{delay,pan,pitch,cut,hold,offset}]})
   return
 }
 const buffer=sample(name)
 if(!buffer)return
 const start=audio.currentTime+delay
 const src=audio.createBufferSource(),gain=audio.createGain(),side=audio.createStereoPanner()
 src.buffer=buffer;src.playbackRate.value=pitch
 gain.gain.value=level;side.pan.value=pan
 let end=src
 if(cut){end=audio.createBiquadFilter();end.type='lowpass';end.frequency.value=cut;src.connect(end)}
 end.connect(gain).connect(side).connect(master)
 src.onended=()=>{side.disconnect()}
 src.start(start,offset)
 if(hold){src.loop=true;src.stop(start+hold)}
 return {gain:gain.gain,src,start}
}
// The recording starts as the ball lands and ends as it reaches the pins. Its
// end is lined up with the impact, so a fast ball skips part of the middle.
function rollBall(speed){
 const length=recorded.roll?.duration
 if(!length)return
 // Aim for the back row. An earlier impact cuts the roll short.
 const time=16.1/speed,pitch=Math.max(.85,Math.min(1,length/time))
 const skip=length-time*pitch
 const level=1.6,voice=play('roll',level,{pitch})
 if(!voice)return
 rolling=voice
 if(skip>.05){
   const {gain,start}=voice
   gain.setValueAtTime(level,start+.14)
   gain.linearRampToValueAtTime(0,start+.26)
   rolling=play('roll',0,{pitch,offset:skip})
   rolling.gain.setValueAtTime(0,start+.14)
   rolling.gain.linearRampToValueAtTime(level,start+.26)
 }
}
function stopRoll(seconds){
 if(!rolling)return
 rolling.gain.cancelScheduledValues(audio.currentTime)
 rolling.gain.setTargetAtTime(0,audio.currentTime,seconds)
 rolling=null
}
// The recorded strike plays untouched. A shot that only clips a few pins is
// quieter and dies away early; it is never pitched, restarted or echoed.
function pinContact(){
 const now=performance.now()
 if(now-lastPin>1500){
   contacts=0
   stopRoll(.02)
   const voice=play('strike',2.2)
   if(voice)setTimeout(()=>{
     if(contacts>=9)return
     const time=audio.currentTime
     voice.gain.setTargetAtTime(1.45,time,.05)
     voice.gain.setTargetAtTime(0,time+.12+contacts*.05,.14)
   },110)
 }
 lastPin=now;contacts++
}
// In a big rack the recorded crash rolls on as more pins go down.
let lastCrash=0
function bigCrash({count,total}){
 if(!audio||total<=10||count<=12||audio.currentTime-lastCrash<=.32)return
 lastCrash=audio.currentTime
 play('strike',.8,{offset:.05,pan:Math.random()*.8-.4})
}
// Each strike in a row lifts the fanfare a whole tone, up to three times. The
// announcer speaks only for special shots.
export function celebrate(kind,streak=1,special=false){
 if(!audio||muted||document.hidden)return
 if(kind==='strike'){
   play('fanfare',.62,{pitch:2**(Math.min(3,streak-1)/6)})
   if(special)play('say-'+(['strike','double','turkey'][streak-1]??'fire'),.95,{delay:.3})
 }else if(kind==='spare'){
   play('lift',.55);if(special)play('say-spare',.95,{delay:.16})
 }else if(kind==='good'){
   play('good',.45)
 }else{
   play('finale',.6)
   if(kind==='perfect')play('say-perfect',1,{delay:1.05})
 }
}
// Calls a player up by name.
export async function callUp(name){
 const key='call-'+name,data=await call(name)
 if(!data||!audio||document.hidden)return
 if(!recorded[key]){
   recorded[key]=audio.createBuffer(1,data.length,callRate)
   recorded[key].getChannelData(0).set(data)
 }
 play(key,.95)
}
// The same crash at half speed for the replay. Returns a way to cut it short.
export function slowCrash(){
 if(!audio||muted||document.hidden)return
 const voice=play('strike',1.5,{pitch:.5,cut:2600})
 return ()=>voice?.gain.setTargetAtTime(0,audio.currentTime,.06)
}
export function sfx(type,arg=0){
 if(!audio||muted||document.hidden)return
 const pan=Math.sign(arg)*.68,far=1/(1+Math.abs(arg)*.3)
 switch(type){
   case 'click':play('tick',.5);break
   case 'adjust':play('tick',.25,{pitch:.8});break
   case 'roll':rollBall(arg);break
   case 'pins':pinContact();break
   case 'pinDown':bigCrash(arg);break
   case 'gutter':stopRoll(.35);break
   // Fallen pins knock together: the loose end of the strike recording.
   case 'sweep':play('strike',1.1,{offset:.7});break
   case 'botRoll':play('roll',.2*far,{pan,cut:900});break
   case 'botHit':play('strike',.12*far,{pan,cut:2400});break
   case 'pop':play('ping',.22,{pitch:1.5});break
   case 'gleam':for(const [i,n] of [0,4,7,12].entries())play('ping',.2,{delay:i*.07,pitch:2**(n/12)});break
   case 'score':play('tick',.4,{pitch:.7});break
 }
}
