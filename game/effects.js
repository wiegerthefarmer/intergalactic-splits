// Modelled wood, ball and machinery sounds. No external audio files.
const rate=44100
let audio,master,hall,muted=false,waiting=[],clock=-1,checked=0,live=0,lastPin=0,pinLevel=0,contacts=0,rolling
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
// Plastic-coated maple: a hollow knock near 1 kHz with a short bright edge.
const maple=[[610,.4,.03],[1040,1,.024],[1690,.7,.017],[2580,.42,.011],[3870,.22,.006]]
const boards=[[88,1,.075],[163,.8,.055],[287,.6,.04],[455,.45,.026],[760,.22,.015]]
const steel=[[310,.5,.05],[742,.6,.04],[1370,.4,.035],[2290,.25,.03]]
function clack(out,at,level,pitch){
 strike(out,at,maple,level,pitch)
 hiss(out,at,.02,900,6500,fade(level*1.6,.0022))
}
// Falling pins drum on the hollow pin deck.
function deck(out,at,level,decay){
 hiss(out,at,decay*5,170,360,fade(level,decay))
}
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
 pin(){const out=empty(.24);clack(out,0,.55,rand(.86,1.16));return out},
 // The ball meets the head pin: a heavy crack over the lane's own thump.
 crack(){
   const out=empty(.5)
   thud(out,0,.45,1.25);clack(out,0,.6,.82);clack(out,.004,.45,1.1);clack(out,.013,.35,.95)
   hiss(out,0,.09,300,4200,fade(1.1,.013))
   deck(out,0,5,.11)
   return out
 },
 crash(){
   const out=empty(1.9)
   thud(out,0,.3,1.2);deck(out,0,5,.22)
   for(let i=0;i<44;i++){
     const t=1.4*Math.random()**1.7,level=rand(.1,.4)*(1-t*.55)
     clack(out,t,level,rand(.8,1.2))
     if(i%3===0)deck(out,t,level*9,.07)
   }
   return out
 },
 land(){const out=empty(.6);thud(out,0,.75);thud(out,.085,.2,1.12);thud(out,.15,.09,1.2);return out},
 // The ball drops against the padded cushion behind the pins.
 pit(){
   const out=empty(.8)
   thud(out,0,.65,.72);hiss(out,0,.4,50,420,fade(2,.075))
   for(const t of [.09,.17,.29])clack(out,t+rand(0,.03),rand(.05,.13),rand(.75,.95))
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
 // The sweep bar drags fallen pins back across the deck.
 sweep(){
   const out=empty(1.1)
   strike(out,0,steel,.22,.7);thud(out,0,.25,1.4)
   hiss(out,.06,.85,250,1700,t=>.42*Math.sin(Math.PI*Math.min(1,t/.85)))
   for(let i=0;i<13;i++)clack(out,rand(.1,.9),rand(.05,.2),rand(.72,1.05))
   return out
 },
 rack(){
   const out=empty(.75)
   strike(out,0,steel,.2,.8)
   for(let i=0;i<10;i++)clack(out,.06+rand(0,.06),rand(.09,.2),rand(.68,.86))
   thud(out,.07,.35,1.15);strike(out,.42,steel,.14)
   return out
 },
 back(){
   const out=empty(1.5)
   hiss(out,0,1.3,70,520,t=>1.3*Math.min(1,t/.7)*Math.min(1,(1.3-t)/.08))
   thud(out,1.27,.3,1.5);clack(out,1.28,.14,.6)
   return out
 },
 tick(){const out=empty(.08);strike(out,0,[[1250,1,.007],[2300,.4,.004]],.3);return out},
 clap(){const out=empty(.12);hiss(out,0,.1,650,2600,fade(1.3,.012));hiss(out,.009,.1,800,2400,fade(.7,.02));return out}
}
const variants={pin:7,crash:2,step:2,clap:5},made={}
function stereo(channels){
 const buffer=audio.createBuffer(channels.length,channels[0].length,rate)
 channels.forEach((data,i)=>buffer.getChannelData(i).set(data))
 return buffer
}
function sample(name){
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
function play(name,level,{delay=0,pan=0,pitch=1,wet=.22,cut=0,hold=0}={}){
 if(!audio||muted)return
 // Hold sounds briefly while the first tap or a return to the game wakes the audio.
 if(audio.state!=='running'){
   const at=performance.now()
   waiting=waiting.filter(v=>at-v.at<400)
   waiting.push({at,args:[name,level,{delay,pan,pitch,wet,cut,hold}]})
   return
 }
 const start=audio.currentTime+delay
 const src=audio.createBufferSource(),gain=audio.createGain(),side=audio.createStereoPanner(),send=audio.createGain()
 src.buffer=sample(name);src.playbackRate.value=pitch
 gain.gain.value=level;side.pan.value=pan;send.gain.value=wet
 let end=src
 if(cut){end=audio.createBiquadFilter();end.type='lowpass';end.frequency.value=cut;src.connect(end)}
 end.connect(gain).connect(side).connect(master)
 side.connect(send).connect(hall)
 live++
 src.onended=()=>{live--;side.disconnect();send.disconnect()}
 src.start(start)
 if(hold){src.loop=true;src.stop(start+hold)}
 return {gain:gain.gain,src,start}
}
// The ball recedes down the lane, then falls into the pit behind the pins.
function rollBall(speed){
 const time=16.8/speed,voice=play('roll',.5,{hold:time,pitch:.84+speed/60,wet:.15,cut:1000})
 if(!voice)return
 voice.gain.setValueAtTime(1.9,voice.start)
 voice.gain.linearRampToValueAtTime(1.45,voice.start+time*.93)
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
   case 'pins':{
     const now=performance.now()
     // The first contact of a shot is the ball striking the rack.
     if(now-lastPin>1500){play('crack',.35+arg*.7,{wet:.35});contacts=0}
     // One frame can report dozens of contacts. Keep the louder ones.
     else if(now-lastPin<11&&arg<=pinLevel||live>48)return
     lastPin=now;pinLevel=arg
     // A busy rack keeps clattering in the pit after the pins leave view.
     contacts++
     if(contacts===6||contacts===15)play('crash',.6,{pitch:rand(.92,1.06),wet:.4})
     play('pin',.1+arg*1.1,{delay:rand(0,.014),pan:rand(-.35,.35),pitch:rand(.93,1.07),wet:.35});break
   }
   case 'rail':play('rail',.7,{pan});break
   case 'motor':play('motor',.5,{pitch:arg?1:.86});break
   case 'gutter':dropInGutter(pan);break
   case 'rack':play('rack',.7,{pan:.1,wet:.35});break
   case 'return':play('back',.6,{pan:.6});break
   case 'sweep':play('sweep',.6,{wet:.35});break
   case 'botRoll':play('roll',.3*far,{hold:1.9,pan,cut:900,wet:.5});break
   case 'botHit':play('crash',.24*far,{pan,cut:2400,wet:.8});break
   case 'strike':applause(7,1.7);break
   case 'spare':applause(4,1.1);break
   case 'finish':applause(9,2.6);break
   case 'score':play('tick',.4,{pitch:.7,wet:.3});break
 }
}
