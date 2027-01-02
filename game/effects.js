// The throw and pins are recordings from clips.js.
import {clips,clipRate} from './clips.js'
import {calls} from './calls.js'
import {cues} from './music.js'
import {soundtrack} from './soundtrack.js'
import {noises,cries} from './cries.js'
import {call,prepare as fetchVoice,rate as callRate} from './caller.js'
import {sound} from './sounds.js'
const rate=44100,recorded={}
const ownKey='neon-lanes.own-music'
let own=false
try{own=localStorage.getItem(ownKey)==='on'}catch{}
let audio,master,muted=false,waiting=[],clock=-1,checked=0,lastPin=0,contacts=0,rolling
// By default iOS silences Web Audio with the ringer switch. The game has its
// own mute button, so ask for playback and hand the speaker back when muted.
// Playback also stops the music of other apps. A bowler who brings their own gets
// the ambient kind, which plays along with it, until a record goes on.
function session(){
 try{if(navigator.audioSession)navigator.audioSession.type=muted||own&&!record?'ambient':'playback'}catch{}
}
// Call from a tap or key press. iOS leaves the context suspended or
// "interrupted" after a call, a lock or an app switch.
export function unlock(){
 if(!window.AudioContext)return
 if(!audio){
   session()
   audio=new AudioContext()
   master=audio.createGain()
   master.gain.value=whole()
   const limiter=audio.createDynamicsCompressor()
   // Only catch overloads. Heavier settings flatten the crack of the pins.
   limiter.threshold.value=-2;limiter.knee.value=0;limiter.ratio.value=20
   limiter.attack.value=.002;limiter.release.value=.08
   master.connect(limiter).connect(audio.destination)
   for(const part of [...Object.keys(levels),'music']){bus[part]=audio.createGain();bus[part].gain.value=strength(level(part));bus[part].connect(master)}
   for(const name in clips){
     const bytes=atob(clips[name]),buffer=audio.createBuffer(1,bytes.length/2,clipRate)
     const out=buffer.getChannelData(0)
     for(let i=0;i<out.length;i++)
       out[i]=((bytes.charCodeAt(2*i)|bytes.charCodeAt(2*i+1)<<8)<<16>>16)/32768
     recorded[name]=buffer
   }
   for(const kind in calls)for(let i=0;i<calls[kind];i++)
     sound('calls/'+kind+(i+1)+'.mp3').then(data=>audio.decodeAudioData(data)).then(buffer=>{recorded['say-'+kind+i]=buffer}).catch(()=>{})
   audio.onstatechange=()=>{
     if(audio.state!=='running')return
     clock=-1
     const due=waiting.filter(v=>performance.now()-v.at<400)
     waiting=[]
     for(const v of due)play(...v.args)
   }
   background=soundtrack(audio,bus,()=>!document.hidden&&audio.state==='running'&&
     // The PA leaves the beat alone on the dance machine.
     !document.body.matches('.busy,.acting,.replaying')&&!document.querySelector('#arcade[open] #deck.steps')&&audio.currentTime>=quietUntil,()=>!muted&&levels.pa>0,duck)
   background.scene(tuneOn,record||own)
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
// The title, player setup and lobby share one intro per page load.
let tuneOn=false,record=false,background,quietUntil=0
export function theme(on){
 if(on===tuneOn)return
 tuneOn=on
 background?.scene(on,record||own)
}
// Every part of the alley has its own volume from 0 to 10. At 5 a part is as loud
// as the game was mixed, and at 10 it is twice that.
const levels={ball:5,pa:5,room:5,extra:5},levelsKey='neon-lanes.levels',bus={},heard=new Set()
const fits=v=>Number.isInteger(v)&&v>=0&&v<=10,strength=v=>v>5?2**((v-5)/5):(v/5)**2
try{const kept=JSON.parse(localStorage.getItem(levelsKey));for(const part in levels)if(fits(kept?.[part]))levels[part]=kept[part]}catch{}
export const level=part=>part==='music'?volume:part==='game'?under:levels[part],hushed=()=>muted
// Tells the panels when a volume changes or the sound goes on or off.
export const onLevels=f=>{heard.add(f);f()}
export function setLevel(part,value){
 value=Math.max(0,Math.min(10,Math.round(value)))
 if(part==='game'){under=value;try{localStorage.setItem(underKey,value)}catch{}settle()}else if(part==='music')setSong(value);else{levels[part]=value;try{localStorage.setItem(levelsKey,JSON.stringify(levels))}catch{}}
 if(audio&&bus[part]){bus[part].gain.cancelScheduledValues(audio.currentTime);bus[part].gain.setTargetAtTime(strength(value),audio.currentTime,.03)}
 for(const f of heard)f()
}
// The page cannot turn down another app. So over a bowler's own music, one more volume
// turns the whole game down or up against it.
const underKey='neon-lanes.own-level'
let under=5
try{const kept=JSON.parse(localStorage.getItem(underKey));if(fits(kept))under=kept}catch{}
const whole=()=>muted?0:.52*(own&&!record?strength(under):1)
function settle(){if(master)master.gain.setTargetAtTime(whole(),audio.currentTime,.03)}
// Lets you hear a part at its new volume. Music that is on already is its own sample.
let tasting=[],turn=0
function spit(){for(const voice of tasting)voice?.gain.setTargetAtTime(0,audio.currentTime,.03);tasting=[]}
export async function taste(part){
 const mine=++turn
 spit()
 if(!audio||muted||!level(part)||document.hidden)return
 if(part==='ball'||part==='game')tasting=[play('strike',2.2,{to:'ball'})]
 else if(part==='extra')tasting=[play('lift',.55)]
 // A ball on the next lane rolls up and hits.
 else if(part==='room')tasting=[play('roll',.3,{to:'room',pan:.5,cut:900,offset:Math.max(0,(recorded.roll?.duration??0)-.8)}),play('strike',.2,{to:'room',pan:.5,cut:2400,delay:.8})]
 else if(part==='pa')tasting=[shout('spare',.95,0,true)]
 else if(!own&&!record&&!background.singing()){
   recorded.tune??=await background.bars()
   if(mine===turn&&!record&&!background.singing()&&volume)tasting=[play('tune',loud()/strength(volume),{to:'music'})]
 }
}
// The jukebox plays through the same speakers. Opened as a file, the page may not
// touch the sound of another file, so there the song plays by itself.
const decks=[],volumeKey='neon-lanes.music'
// The jukebox's own volume runs from 0 to 10. Equal steps sound equal, and 10 is
// as loud as the speakers go.
let volume=5
try{const kept=JSON.parse(localStorage.getItem(volumeKey));if(fits(kept))volume=kept}catch{}
const loud=()=>(volume/10)**2*.85,alone=()=>(volume/10)**2*.36
function setSong(value){
 volume=value
 try{localStorage.setItem(volumeKey,volume)}catch{}
 for(const element of decks)if(element.level){element.level.gain.cancelScheduledValues(audio.currentTime);element.level.gain.setTargetAtTime(loud(),audio.currentTime,.03)}else element.volume=alone()
}
export function deck(element){
 decks.push(element);element.muted=muted
 if(!audio||!/^http/.test(location.protocol)){element.volume=alone();return}
 const level=element.level=audio.createGain();level.gain.value=loud()
 audio.createMediaElementSource(element).connect(level).connect(master)
}
// The song goes down while the PA speaks, unless it is quiet already.
function duck(seconds,wait=0){
 for(const element of decks){
   if(!element.level){element.volume=Math.min(alone(),.08);clearTimeout(element.rise);element.rise=setTimeout(()=>{element.volume=alone()},(wait+seconds)*1000);continue}
   const {gain}=element.level,now=audio.currentTime
   gain.cancelScheduledValues(now)
   gain.setTargetAtTime(Math.min(loud(),.1),now+Math.max(0,wait-.2),.07);gain.setTargetAtTime(loud(),now+wait+seconds,.4)
 }
}
// How far the speakers are behind.
export const delay=()=>audio?.outputLatency||audio?.baseLatency||0
// While a song plays, the title music stops and the room gets quieter.
export function company(on){
 if(on===record)return
 if(on){turn++;spit()}
 record=on;session();settle();background?.scene(tuneOn,record||own)
}
// Music from another app on the same device, like YouTube Music. The title music
// makes room for it, as it does for a record.
export const ownMusic=()=>own
export function setOwnMusic(value){
 if(value===own)return
 own=value
 try{localStorage.setItem(ownKey,value?'on':'off')}catch{}
 if(own){turn++;spit()}
 session();settle();background?.scene(tuneOn,record||own)
}
export function mute(value){
 muted=value
 for(const element of decks)element.muted=value
 session()
 settle()
 for(const f of heard)f()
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
// Noise through one narrow band. `band(p)` is its middle and `loud(p)` its level, for p from 0 to 1.
function rush(seconds,width,band,loud){
 const out=empty(seconds);let low=0,mid=0
 for(let i=0;i<out.length;i++){
   const p=i/out.length,f=2*Math.sin(Math.PI*band(p)/rate)
   low+=f*mid;mid+=f*(rand(-1,1)-low-width*mid);out[i]=mid*loud(p)
 }
 return out
}
const recipes={
 ...cues(rate),
 // Hard, heavy and hollow: a dull knock with a short click on top.
 clunk(){const out=empty(.3);strike(out,0,[[168,1,.034],[342,.7,.022],[735,.42,.011],[1480,.26,.005],[2650,.12,.003]],.62);return out},
 // A bite is a handful of small cracks that come quickly and die away.
 bite(){
   const cracks=Array.from({length:9},(_,i)=>[(i*.09+rand(0,.05)),rand(.5,1)*(1-i*.085)])
   const out=rush(.2,.9,p=>1500-700*p,p=>.55*cracks.reduce((sum,[at,k])=>p<at?sum:sum+k*Math.exp(-(p-at)*34),0))
   strike(out,.004,[[170,1,.022],[320,.5,.012]],.22);return out
 },
 // Lightning: a sharp crack, then sparks that come further and further apart.
 crackle(){
   const hits=[[0,1],...Array.from({length:16},(_,i)=>[.05+(i/16)**1.4*.75+rand(0,.03),rand(.25,.7)*(1-i*.045)])]
   return rush(.95,.55,p=>5200-3300*p,p=>.5*hits.reduce((sum,[at,k])=>p*.95<at?sum:sum+k*Math.exp(-(p*.95-at)*46),0)*Math.min(1,(1-p)*8))
 },
 // The last of a drink through a straw: a rising hiss that bubbles.
 slurp(){return rush(.55,.32,p=>620+900*p+160*Math.sin(p*70),p=>.3*Math.min(1,p*9,(1-p)*7)*(.55+.45*Math.sin(p*92+3*Math.sin(p*23))))},
 // The tubes of the sign catch one after the other: a click, a buzz that breaks off
 // twice and then stays. `ignite` in template.html flickers with it.
 neon(){
   const out=empty(2.2),burst=[];for(const start of [0,.12,.5,.62,.92])for(const [at,long,loud] of [[.031,.05,.5],[.112,.043,.6],[.198,1.1,1]]){
     burst.push([start+at,long,loud]);strike(out,start+at,[[2150,.5,.006],[4900,.35,.003],[780,.4,.008]],.16*loud)
   }
   for(let i=0;i<out.length;i++){
     const t=i/rate;let loud=0;for(const [at,long,k] of burst)if(t>at&&t<at+long)loud+=k*(.16+.84*Math.exp(-(t-at)*13))*Math.min(1,(at+long-t)*60)
     if(!loud)continue
     let hum=0;for(let k=1;k<10;k++)hum+=Math.sin(tau*120*k*t+k*k)/(k**.7)
     out[i]+=loud*(.055*hum+.03*rand(-1,1)*Math.abs(Math.sin(tau*60*t)))*Math.min(1,(2.2-t)*2.2)
   }
   return out
 },
 tick(){const out=empty(.08);strike(out,0,[[1250,1,.007],[2300,.4,.004]],.3);return out}
}
const made={},throats=noises(rate)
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
// Build the sounds between frames so that the first throw does not stall. What one
// kind of bowler has to say waits until one of them throws.
const queue=Object.keys(recipes);Object.assign(recipes,throats)
function prepare(){
 const name=queue.shift()
 if(!name)return
 made[name]??=recipes[name]()
 setTimeout(prepare,12)
}
setTimeout(prepare,60)

// cut is a low-pass for distant lanes. hold is a length in seconds for a loop.
// to is the part of the alley whose volume it follows.
function play(name,level,{delay=0,pan=0,pitch=1,cut=0,hold=0,offset=0,to='extra'}={}){
 if(!audio||muted)return
 // Hold sounds briefly while the first tap or a return to the game wakes the audio.
 if(audio.state!=='running'){
   const at=performance.now()
   waiting=waiting.filter(v=>at-v.at<400)
   waiting.push({at,args:[name,level,{delay,pan,pitch,cut,hold,offset,to}]})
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
 end.connect(gain).connect(side).connect(bus[to])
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
 const level=1.6,voice=play('roll',level,{pitch,to:'ball'})
 if(!voice)return
 rolling=voice
 if(skip>.05){
   const {gain,start}=voice
   gain.setValueAtTime(level,start+.14)
   gain.linearRampToValueAtTime(0,start+.26)
   rolling=play('roll',0,{pitch,offset:skip,to:'ball'})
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
function pinContact({few,first}={}){
 if(few){if(first)knock();return}
 const now=performance.now()
 if(now-lastPin>1500){
   contacts=0
   stopRoll(.02)
   const voice=play('strike',2.2,{to:'ball'})
   if(voice)setTimeout(()=>{
     if(contacts>=9)return
     const time=audio.currentTime
     voice.gain.setTargetAtTime(1.45,time,.05)
     voice.gain.setTargetAtTime(0,time+.12+contacts*.05,.14)
   },110)
 }
 lastPin=now;contacts++
}
// Fewer than five pins get no strike. Each pin that is hit has a knock of its own, cut from
// where one rings out by itself in the same recording: where it starts, and how loud.
const knocks=[[.331,1.7],[.566,2],[.213,1.5],[.331,1.3]]
let knocked=0
function knock(){
 const now=performance.now()
 if(now-lastPin>1500){
   knocked=0;stopRoll(.02)
   // The pin and the ball come to rest in the pit.
   play('strike',1.6,{offset:.88,delay:.2,to:'ball'})
 }
 lastPin=now
 const [offset,level]=knocks[knocked++%knocks.length]
 ring(play('strike',level,{offset,to:'ball'}),level,.085)
}
// Fades one knock out before the next one in the recording.
function ring(voice,level,long){
 if(!voice)return
 const {gain,start}=voice
 gain.setValueAtTime(0,start);gain.linearRampToValueAtTime(level,start+.003)
 gain.setTargetAtTime(0,start+long,.04)
}
// In a big rack the recorded crash rolls on as more pins go down.
let lastCrash=0
function bigCrash({count,total}){
 if(!audio||total<=10||count<=12||audio.currentTime-lastCrash<=.32)return
 lastCrash=audio.currentTime
 play('strike',.8,{offset:.05,pan:Math.random()*.8-.4,to:'ball'})
}
// One of the PA's calls for a shot, never the same one twice running. The live
// event on the menu goes without, as it does without names.
const lastCall={}
let callsEnd=0
function shout(kind,level,delay,always=false){
 if(!always&&document.body.matches('.live'))return
 const count=calls[kind],last=lastCall[kind]
 const pick=last===undefined?Math.floor(Math.random()*count):(last+1+Math.floor(Math.random()*(count-1)))%count
 lastCall[kind]=pick
 const key='say-'+kind+pick
 const voice=play(key,level,{delay,to:'pa'}),seconds=delay+(recorded[key]?.duration??0)
 callsEnd=audio.currentTime+seconds
 hold(seconds,delay)
 return voice
}
// The PA's welcome, for when the front doors open. It is fetched while they are still shut.
export function welcome(line){
 sound(line[0]+'.mp3').catch(()=>{})
 return ()=>background?.say(line,.8)
}
// Keeps announcements out of the way of a call to the bowlers.
function hold(seconds,wait=0){
 if(!levels.pa)return
 background?.hush();duck(seconds-wait,wait)
 quietUntil=audio.currentTime+seconds+.5
}
// Each strike in a row lifts the fanfare a whole tone, up to three times.
// `feat` says how hard the shot was and what the PA calls it. See feats.js.
export function celebrate(kind,streak=1,feat){
 if(!audio||muted||document.hidden)return
 if(kind==='strike'){
   play('fanfare',.62,{pitch:2**(Math.min(3,streak-1)/6)})
   shout(feat.call,.95,.3)
 }else if(kind==='spare'){
   // A split crackles as the lightning goes from pin to pin.
   if(feat.tier&&feat.left.length)play('crackle',.3+.12*feat.tier)
   if(feat.tier===3)play('finale',.62,{delay:.35});else play(feat.tier===2?'fanfare':'lift',.58,{delay:feat.tier===2?.2:0})
   shout(feat.call,.95,[.16,.3,.7,.9][feat.tier])
 }else if(kind==='good'){
   play('good',.45)
 }else{
   play('finale',.6)
   if(kind==='perfect')shout('perfect',1,1.05)
 }
}
// The voice waits until the title is up, and is not fetched for a silent announcer.
setTimeout(()=>{if(levels.pa&&!muted)fetchVoice()},4000)
// Calls a player up by name.
export async function callUp(name){
 const asked=performance.now(),key='call-'+name,data=levels.pa&&await call(name)
 // On a slow connection the voice can arrive after the moment has passed.
 if(!data||performance.now()-asked>4000||!audio||document.hidden||document.body.matches('.title,.live'))return
 if(!recorded[key]){
   recorded[key]=audio.createBuffer(1,data.length,callRate)
   recorded[key].getChannelData(0).set(data)
 }
 // Let the call for the last shot finish.
 const delay=Math.max(0,callsEnd-audio.currentTime)
 hold(delay+recorded[key].duration,delay)
 play(key,.8,{delay,to:'pa'})
}
// The same crash at half speed for the replay, or one knock for a few pins. Returns a way
// to cut it short.
export function slowCrash(few){
 if(!audio||muted||document.hidden)return
 const voice=play('strike',1.5,{pitch:.5,cut:2600,offset:few?.331:0,to:'ball'})
 if(few)ring(voice,1.5,.17)
 return ()=>voice?.gain.setTargetAtTime(0,audio.currentTime,.06)
}
// A plain tone for the arcade, or a hiss.
let hiss
export function blip({f=880,to=f,long=.08,level=.1,type='square',delay=0}){
 if(!audio||muted||audio.state!=='running')return
 const at=audio.currentTime+delay,gain=audio.createGain();let src
 gain.gain.setValueAtTime(level,at);gain.gain.exponentialRampToValueAtTime(.0008,at+long);gain.connect(bus.extra)
 if(type==='noise'){
   if(!hiss){hiss=audio.createBuffer(1,rate,rate);const d=hiss.getChannelData(0);for(let i=0;i<rate;i++)d[i]=Math.random()*2-1}
   src=audio.createBufferSource();src.buffer=hiss;src.loop=true;const cut=audio.createBiquadFilter();cut.type='lowpass';cut.frequency.value=f;src.connect(cut).connect(gain)
 }else{src=audio.createOscillator();src.type=type;src.frequency.setValueAtTime(f,at);if(to!==f)src.frequency.exponentialRampToValueAtTime(to,at+long);src.connect(gain)}
 src.start(at,...(type==='noise'?[Math.random()*.5]:[]));src.stop(at+long+.02);src.onended=()=>gain.disconnect()
}
export function sfx(type,arg=0){
 if(!audio||muted||document.hidden)return
 const pan=Math.sign(arg)*.68,far=1/(1+Math.abs(arg)*.3)
 switch(type){
   case 'click':play('tick',.5);break
   case 'neon':play('neon',.85);break
   case 'adjust':play('tick',.25,{pitch:.8});break
   case 'roll':rollBall(arg);break
   case 'pins':pinContact(arg);break
   case 'pinDown':bigCrash(arg);break
   case 'gutter':stopRoll(.35);break
   // Fallen pins knock together: the loose end of the strike recording.
   case 'sweep':play('strike',1.1,{offset:.7,to:'ball'});break
   case 'botRoll':play('roll',.2*far,{pan,cut:900,to:'room'});break
   // Two bowling balls meet on the ball return.
   case 'clunk':play('clunk',.75,{to:'ball'});play('clunk',.2,{delay:.055,pitch:1.12,to:'ball'});break
   case 'botClunk':play('clunk',.16*far,{pan,cut:1800,to:'room'});break
   case 'botHit':play('strike',.12*far,{pan,cut:2400,to:'room'});break
   case 'bite':play('bite',.5,{pitch:rand(.9,1.1)});break
   case 'slurp':play('slurp',.45,{pitch:rand(.92,1.06)});break
   case 'pop':play('ping',.22,{pitch:1.5});break
   case 'gleam':for(const [i,n] of [0,4,7,12].entries())play('ping',.2,{delay:i*.07,pitch:2**(n/12)});break
   // A badge comes down with a thud, a present rattles, and what is in it gets the fanfare.
   case 'badge':play('clunk',.45,{pitch:.8});for(const [i,n] of [0,7,12].entries())play('ping',.2,{delay:.05+i*.06,pitch:2**((n+arg*2)/12)});break
   case 'rattle':for(let i=0;i<4;i++)play('clunk',.22,{delay:i*.13,pitch:1.5+i*.12});break
   case 'jackpot':play('fanfare',.5,{pitch:1.12});for(const [i,n] of [0,4,7,12,16].entries())play('ping',.18,{delay:.1+i*.07,pitch:2**(n/12)});break
   case 'star':play('ping',.13,{pitch:2**(Math.min(24,arg)/12)});break
   case 'score':play('tick',.4,{pitch:.7});break
   // What this kind of bowler has to say about it.
   case 'cry':{
     const own=cries[arg.kind]??{},[name,level]=own[arg.how]??[]
     if(arg.how==='throw'){if(!queue.length)setTimeout(prepare,60);queue.push(...Object.values(own).map(([name])=>name).filter(name=>!made[name]))}
     if(name)play(name,level,{pitch:rand(.95,1.05),delay:arg.delay??0});break
   }
 }
}
