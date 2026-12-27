// Pins use recordings from clips.js. The ball, lane and machinery are modelled.
import {clips} from './clips.js'
const rate=44100,recorded={}
let audio,master,hall,muted=false,waiting=[],clock=-1,checked=0,lastPin=0,contacts=0,crash,rolling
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
   limiter.threshold.value=-16;limiter.ratio.value=8
   limiter.attack.value=.001;limiter.release.value=.16
   master.connect(limiter).connect(audio.destination)
   hall=audio.createConvolver()
   hall.buffer=stereo(room())
   hall.connect(master)
   for(const name in clips){
     const bytes=Uint8Array.from(atob(clips[name]),c=>c.charCodeAt(0))
     audio.decodeAudioData(bytes.buffer,buffer=>{recorded[name]=buffer},()=>{})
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

// Each struck object is a sum of decaying modes: [frequency, level, decay].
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
const fade=(level,decay)=>t=>level*Math.min(1,t/.0008)*Math.exp(-t/decay)
const boards=[[88,1,.075],[163,.8,.055],[287,.6,.04],[455,.45,.026],[760,.22,.015]]
const steel=[[310,.5,.05],[742,.6,.04],[1370,.4,.035],[2290,.25,.03]]
function thud(out,at,level,pitch=1){
 strike(out,at,boards,level,pitch)
 hiss(out,at,.12,60,900,fade(level*1.5,.022))
}
// A ball turning over lane boards. The level surges unevenly as it crosses
// them, and most of the energy sits around the lane's 270 Hz resonance.
function rumble(seconds,low,high,level,mid,turns){
 const out=empty(seconds),bumps=[]
 for(let i=0;i<=seconds*22+2;i++)bumps.push(10**(rand(-13,3)/20))
 const surge=t=>{
   const at=t*22,i=Math.floor(at),q=(at-i)**2*(3-2*(at-i))
   return (bumps[i]*(1-q)+bumps[i+1]*q)*(.85+.15*Math.sin(tau*turns*t))
 }
 hiss(out,0,seconds,low,high,t=>level*surge(t))
 hiss(out,0,seconds,420,900,t=>mid*surge(t))
 for(let t=.03;t<seconds-.1;t+=rand(.03,.09))
   strike(out,t,[[272,1,.035],[415,.35,.02],[690,.16,.012]],rand(.02,.13)*level*surge(t)/2,rand(.85,1.18))
 // Blend the tail into the start so the buffer loops cleanly.
 const n=Math.floor(.08*rate),m=out.length-n
 for(let i=0;i<n;i++)out[i]=out[i]*Math.sqrt(i/n)+out[m+i]*Math.sqrt(1-i/n)
 return out.subarray(0,m)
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
 land(){const out=empty(.6);thud(out,0,.75);thud(out,.085,.2,1.12);thud(out,.15,.09,1.2);return out},
 // The ball drops against the padded cushion behind the pins.
 pit(){
   const out=empty(.8)
   thud(out,0,.65,.72);hiss(out,0,.4,50,420,fade(2,.075))
   return out
 },
 step(){const out=empty(.3);thud(out,0,.32,1.3);hiss(out,.02,.09,700,2600,fade(.16,.03));return out},
 roll(){return rumble(3.1,130,330,3.4,.5,8.6)},
 channel(){return rumble(1.7,190,520,3.2,1.1,11)},
 rail(){const out=empty(.35);strike(out,0,[[205,1,.05],[395,.7,.035],[690,.4,.02]],.6);hiss(out,0,.05,200,1800,fade(.7,.009));return out},
 motor(){
   const out=empty(1.1)
   const shape=t=>Math.min(1,t/.12,(1.1-t)/.2)
   for(let i=0;i<out.length;i++){
     const t=i/rate,p=tau*(96*t+3*Math.sin(t*4))
     out[i]=shape(t)*.07*(Math.sin(p)+.7*Math.sin(p*2)+.5*Math.sin(p*5)+.3*Math.sin(p*9))
   }
   hiss(out,0,1.1,350,1900,t=>.2*shape(t)*(.6+.4*Math.sin(tau*24*t)))
   strike(out,.03,steel,.16);strike(out,.9,steel,.2,.85)
   return out
 },
 rack(){
   const out=empty(.75)
   strike(out,0,steel,.2,.8)
   thud(out,.07,.35,1.15);strike(out,.42,steel,.14)
   return out
 },
 back(){
   const out=empty(1.5)
   hiss(out,0,1.3,70,520,t=>1.3*Math.min(1,t/.7)*Math.min(1,(1.3-t)/.08))
   thud(out,1.27,.3,1.5)
   return out
 },
 tick(){const out=empty(.08);strike(out,0,[[1250,1,.007],[2300,.4,.004]],.3);return out},
 clap(){const out=empty(.12);hiss(out,0,.1,650,2600,fade(1.3,.012));hiss(out,.009,.1,800,2400,fade(.7,.02));return out}
}
const variants={step:2,clap:5},made={}
function stereo(channels){
 const buffer=audio.createBuffer(channels.length,channels[0].length,rate)
 channels.forEach((data,i)=>buffer.getChannelData(i).set(data))
 return buffer
}
function sample(name){
 if(!recipes[name])return recorded[name]
 const set=made[name]??=[],i=Math.floor(Math.random()*(variants[name]??1))
 let entry=set[i]??=recipes[name]()
 if(entry instanceof Float32Array)entry=set[i]=stereo([entry])
 return entry
}
// Build the sounds between frames so that the first throw does not stall.
const queue=Object.keys(recipes).flatMap(name=>Array.from({length:variants[name]??1},(_,i)=>[name,i]))
function prepare(){
 const next=queue.shift()
 if(!next)return
 const set=made[next[0]]??=[]
 set[next[1]]??=recipes[next[0]]()
 setTimeout(prepare,12)
}
setTimeout(prepare,60)

// wet is the share sent to the room, cut a low-pass for distant lanes, and
// hold a length in seconds for looped sounds.
function play(name,level,{delay=0,pan=0,pitch=1,wet=.22,cut=0,hold=0,offset=0}={}){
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
// The ball recedes down the lane, then falls into the pit behind the pins.
function rollBall(speed){
 const time=16.8/speed,voice=play('roll',.5,{hold:time,pitch:.84+speed/60,wet:.15,cut:1000})
 if(!voice)return
 voice.gain.setValueAtTime(1.25,voice.start)
 voice.gain.linearRampToValueAtTime(.95,voice.start+time*.93)
 voice.gain.linearRampToValueAtTime(0,voice.start+time)
 rolling={...voice,end:voice.start+time}
 play('pit',.6,{delay:time,wet:.4})
}
function dropInGutter(pan){
 play('land',.6,{pan,pitch:1.35,wet:.3})
 if(!rolling)return
 const now=audio.currentTime,left=rolling.end-now
 rolling.gain.cancelScheduledValues(now)
 rolling.gain.setTargetAtTime(0,now,.03)
 if(left>.1)play('channel',1.3,{pan,hold:left,wet:.25})
 rolling=null
}
// One recorded strike follows the shot. Every contact raises it and keeps it
// going, so a single pin gives a short knock and a full rack the whole crash.
function pinContact(force){
 const now=performance.now()
 if(now-lastPin>1500){contacts=0;crash=null}
 if(now-lastPin<11&&contacts)return
 lastPin=now;contacts++
 const time=audio.currentTime
 if(!crash||time>crash.end){
   // Stragglers reuse a quieter moment from later in the recording.
   const late=contacts>1
   const voice=play('strike',0,{offset:late?rand(.3,.7):0,pitch:rand(.96,1.04),wet:.12})
   if(!voice)return
   crash={...voice,end:0,level:late?.3:.5}
   voice.gain.setValueAtTime(crash.level*1.9,time)
 }
 crash.level=Math.min(1,crash.level+.02+force*.12)
 crash.end=Math.max(crash.end,time+Math.min(1.7,.16+contacts*.09))
 const {gain,level,end}=crash
 gain.cancelScheduledValues(time)
 gain.setTargetAtTime(level*1.9,time,.012)
 gain.setTargetAtTime(0,end-.08,.06)
}
function applause(people,seconds){
 for(let p=0;p<people;p++){
   const pace=rand(.17,.27),pan=rand(-.8,.8),level=rand(.08,.2),pitch=rand(.8,1.2)
   for(let t=rand(.1,.35);t<seconds*rand(.65,1);t+=pace*rand(.92,1.08))
     play('clap',level*(1-.6*t/seconds),{delay:t,pan,pitch,wet:.5})
 }
}
export function sfx(type,arg=0){
 if(!audio||muted||document.hidden)return
 const pan=Math.sign(arg)*.68,far=1/(1+Math.abs(arg)*.3)
 switch(type){
   case 'click':play('tick',.5,{wet:.05});break
   case 'adjust':play('tick',.25,{pitch:.8,wet:.05});break
   case 'step':play('step',.5);play('step',.45,{delay:.24,pitch:1.08});play('step',.4,{delay:.47,pitch:.95});break
   case 'land':play('land',.8,{wet:.3});break
   case 'roll':rollBall(arg);break
   case 'pins':pinContact(arg);break
   case 'rail':play('rail',.7,{pan});break
   case 'motor':play('motor',.5,{pitch:arg?1:.86});break
   case 'gutter':dropInGutter(pan);break
   case 'rack':play('rack',.7,{pan:.1,wet:.35});break
   case 'return':play('back',.6,{pan:.6});break
   case 'sweep':play('sweep',.55,{wet:.12});break
   case 'botRoll':play('roll',.3*far,{hold:1.9,pan,cut:900,wet:.5});break
   case 'botHit':play('strike',.16*far,{pan,cut:2400,wet:.6,pitch:rand(.9,1.05)});break
   case 'strike':applause(7,1.7);break
   case 'spare':applause(4,1.1);break
   case 'finish':applause(9,2.6);break
   case 'score':play('tick',.4,{pitch:.7,wet:.3});break
 }
}
