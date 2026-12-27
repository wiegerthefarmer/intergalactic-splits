// Short synthesized impacts, motors and room sounds. No external audio files.
let audio,master,buffer,muted=false,waiting=[],clock=-1,checked=0,lastPin=0,pinLevel=0
// Phone speakers reproduce very little below 400 Hz.
const small=matchMedia('(pointer:coarse)').matches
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
   master.gain.value=muted?0:.64
   const limiter=audio.createDynamicsCompressor()
   master.connect(limiter).connect(audio.destination)
   buffer=audio.createBuffer(1,audio.sampleRate*4,audio.sampleRate)
   const samples=buffer.getChannelData(0)
   for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   audio.onstatechange=()=>{
     if(audio.state!=='running')return
     clock=-1
     const due=waiting.filter(v=>performance.now()-v.at<400)
     waiting=[]
     for(const v of due)voice(...v.args)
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
 if(master)master.gain.setTargetAtTime(value?0:.64,audio.currentTime,.012)
}
function voice(kind,f,end,len,vol,delay=0,pan=0){
 if(!audio||muted)return
 // Hold sounds briefly while the first tap or a return to the game wakes the audio.
 if(audio.state!=='running'){
   const at=performance.now()
   waiting=waiting.filter(v=>at-v.at<400)
   waiting.push({at,args:[kind,f,end,len,vol,delay,pan]})
   return
 }
 if(small&&Math.max(f,end)<300)voice(kind,f*4,end*4,len,vol*.6,delay,pan)
 const start=audio.currentTime+delay
 const src=kind==='noise'?audio.createBufferSource():audio.createOscillator()
 const env=audio.createGain(),filter=audio.createBiquadFilter(),side=audio.createStereoPanner()
 let pitch
 if(kind==='noise'){
   src.buffer=buffer;src.loop=true;filter.type='lowpass'
   src.connect(filter).connect(env);pitch=filter.frequency
 }else{
   src.type=kind;src.connect(env);pitch=src.frequency
 }
 pitch.setValueAtTime(f,start);pitch.exponentialRampToValueAtTime(end,start+len)
 side.pan.value=pan;env.connect(side).connect(master)
 env.gain.setValueAtTime(0,start);env.gain.linearRampToValueAtTime(vol,start+.008)
 if(len>.46)env.gain.setValueAtTime(vol*.73,start+len*.76)
 env.gain.exponentialRampToValueAtTime(.0001,start+len)
 src.start(start);src.stop(start+len+.01)
}
export function noise(len,f,vol){voice('noise',f,f*.57,len,vol)}
export function sfx(type,arg=0){
 if(!audio||muted||document.hidden)return
 const pan=Math.sign(arg)*.68
 function knock(f,level,delay=0,side=0){
   voice('noise',3400,430,.12,level,delay,side)
   voice('sine',f,f*.52,.14,level*.71,delay,side)
 }
 switch(type){
   case 'click':knock(770,.09);break
   case 'adjust':knock(510,.043);break
   case 'step':knock(110,.25);knock(130,.22,.24);voice('noise',450,1500,.42,.17,.23);break
   case 'land':knock(96,.7);voice('sine',110,44,.32,.48);voice('noise',190,80,.44,.56);break
   case 'pins':
     // One frame can report dozens of contacts. Keep only the louder ones.
     if(performance.now()-lastPin<20&&arg<=pinLevel)return
     lastPin=performance.now();pinLevel=arg
     knock(360+Math.random()*330,arg);break
   case 'rail':knock(220,.46,0,pan);voice('triangle',850,265,.21,.12,0,pan);break
   case 'motor':voice('triangle',arg?92:160,arg?160:92,.36,.09);knock(170,.25,.32);break
   case 'gutter':knock(145,.45,0,pan);voice('noise',700,120,.65,.36,.04,pan);break
   case 'rack':knock(171,.37,0,.66);knock(208,.24,.083,.66);break
   case 'return':voice('noise',130,620,1.16,.24,0,.67);voice('sine',62,103,1.09,.06,0,.67);break
   case 'sweep':voice('noise',870,185,.52,.17);knock(112,.23,.45);break
   case 'botRoll':knock(127,.083,0,pan);voice('noise',300,130,1.7,.085,0,pan);break
   case 'botHit':for(let i=0;i<6;i++)knock(260+Math.random()*360,.075/(1+Math.abs(arg)*.44),i*.052,pan);break
   case 'strike':case 'spare':case 'finish':
     for(let i=0;i<(type==='spare'?20:48);i++)voice('noise',2600,880,.09,.16,Math.random()*(type==='spare'?.55:1.1),Math.random()*2-1)
     voice('noise',750,1800,.65,.13);break
   case 'score':knock(970,.13);break
 }
}
