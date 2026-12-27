// The throw and pins are recordings from clips.js.
import {clips,clipRate} from './clips.js'
const rate=44100,recorded={}
let audio,master,hall,muted=false,waiting=[],clock=-1,checked=0,lastPin=0,contacts=0,rolling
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
   hall=audio.createConvolver()
   hall.buffer=stereo(room())
   hall.connect(master)
   for(const name in clips){
     const bytes=atob(clips[name]),buffer=audio.createBuffer(1,bytes.length/2,clipRate)
     const out=buffer.getChannelData(0)
     for(let i=0;i<out.length;i++)
       out[i]=((bytes.charCodeAt(2*i)|bytes.charCodeAt(2*i+1)<<8)<<16>>16)/32768
     recorded[name]=buffer
   }
   audio.onstatechange=()=>{
     if(audio.state!=='running')return
     clock=-1
     const due=waiting.filter(v=>performance.now()-v.at<400)
     waiting=[]
     for(const v of due)play(...v.args)
   }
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
// Filtered noise. low and high are one-pole corner frequencies.
function hiss(out,at,seconds,low,high,shape){
 const first=Math.floor(at*rate),n=Math.min(out.length-first,Math.ceil(seconds*rate))
 const a=1-Math.exp(-tau*high/rate),b=1-Math.exp(-tau*low/rate)
 let x=0,y=0,d=0
 for(let i=0;i<n;i++){
   x+=a*(Math.random()*2-1-x);y+=a*(x-y);d+=b*(y-d)
   out[first+i]+=(y-d)*shape(i/rate)
 }
}
function room(){
 return [0,1].map(()=>{
   const out=empty(1.25)
   for(let i=0;i<9;i++)out[Math.floor(rand(.007,.075)*rate)]+=rand(-.5,.5)
   hiss(out,.012,1.2,160,3600,t=>.42*Math.exp(-t/.32))
   return out
 })
}
const recipes={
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

// wet is the share sent to the room, cut a low-pass for distant lanes, and
// hold a length in seconds for looped sounds.
function play(name,level,{delay=0,pan=0,pitch=1,wet=.08,cut=0,hold=0,offset=0}={}){
 if(!audio||muted)return
 // Hold sounds briefly while the first tap or a return to the game wakes the audio.
 if(audio.state!=='running'){
   const at=performance.now()
   waiting=waiting.filter(v=>at-v.at<400)
   waiting.push({at,args:[name,level,{delay,pan,pitch,wet,cut,hold,offset}]})
   return
 }
 const buffer=sample(name)
 if(!buffer)return
 const start=audio.currentTime+delay
 const src=audio.createBufferSource(),gain=audio.createGain(),side=audio.createStereoPanner(),send=audio.createGain()
 src.buffer=buffer;src.playbackRate.value=pitch
 gain.gain.value=level;side.pan.value=pan;send.gain.value=wet
 let end=src
 if(cut){end=audio.createBiquadFilter();end.type='lowpass';end.frequency.value=cut;src.connect(end)}
 end.connect(gain).connect(side).connect(master)
 side.connect(send).connect(hall)
 src.onended=()=>{side.disconnect();send.disconnect()}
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
 const level=1.6,voice=play('roll',level,{pitch,wet:0})
 if(!voice)return
 rolling=voice
 if(skip>.05){
   const {gain,start}=voice
   gain.setValueAtTime(level,start+.14)
   gain.linearRampToValueAtTime(0,start+.26)
   rolling=play('roll',0,{pitch,offset:skip,wet:0})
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
   const voice=play('strike',2.2,{wet:0})
   if(voice)setTimeout(()=>{
     if(contacts>=9)return
     const time=audio.currentTime
     voice.gain.setTargetAtTime(1.45,time,.05)
     voice.gain.setTargetAtTime(0,time+.12+contacts*.05,.14)
   },110)
 }
 lastPin=now;contacts++
}
export function sfx(type,arg=0){
 if(!audio||muted||document.hidden)return
 const pan=Math.sign(arg)*.68,far=1/(1+Math.abs(arg)*.3)
 switch(type){
   case 'click':play('tick',.5,{wet:.05});break
   case 'adjust':play('tick',.25,{pitch:.8,wet:.05});break
   case 'roll':rollBall(arg);break
   case 'pins':pinContact();break
   case 'gutter':stopRoll(.35);break
   // Fallen pins knock together: the loose end of the strike recording.
   case 'sweep':play('strike',1.1,{offset:.7,wet:0});break
   case 'botRoll':play('roll',.2*far,{pan,cut:900,wet:.15});break
   case 'botHit':play('strike',.12*far,{pan,cut:2400,wet:.15});break
   case 'score':play('tick',.4,{pitch:.7,wet:.3});break
 }
}
