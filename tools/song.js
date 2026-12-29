// The intro song: sixteen bars of synthwave in A minor. song.mjs renders it into
// game/audio/original.mp3, because a phone would need several seconds to do it.
const bpm=116,beat=60/bpm,bars=16,rate=44100
const hz=note=>440*2**((note-69)/12)
// Root and chord notes for each bar.
const chords={Am:[45,57,60,64],F:[41,57,60,65],C:[48,55,60,64],G:[43,55,59,62],Dm:[50,57,62,65],E:[40,56,59,64]}
const plan='Am F C G Am F Dm E Am F C G F G Am Am'.split(' ')
// Lead melody as [beat, note, length] over the second half, and a hint of it before.
const hook=[
 [16,76,1.5],[17.5,74,.5],[18,72,1],[19,74,1],[20,72,1.5],[21.5,69,.5],[22,69,2],
 [24,69,1],[25,72,1],[26,74,1.5],[27.5,72,.5],[28,71,1.5],[29.5,72,.5],[30,71,1],[31,68,1],
 [32,76,1.5],[33.5,79,.5],[34,76,1],[35,74,1],[36,72,1.5],[37.5,74,.5],[38,72,1],[39,69,1],
 [40,67,1],[41,72,1],[42,76,1.5],[43.5,77,.5],[44,74,2],[46,71,1],[47,74,1],
 [48,77,1.5],[49.5,76,.5],[50,72,1],[51,77,1],[52,79,1.5],[53.5,77,.5],[54,74,1],[55,79,1],
 [56,81,3],[59,79,.5],[59.5,76,.5],[60,81,2.5]
]
export async function renderSong(){
 const length=bars*4*beat,tail=2.5,frames=Math.round(length*rate)
 const ctx=new OfflineAudioContext(2,frames+Math.round(tail*rate),rate)
 const mix=ctx.createGain();mix.connect(ctx.destination)
 // Dotted-eighth echo for the arpeggio and the lead.
 const echo=ctx.createDelay(1),again=ctx.createGain(),wet=ctx.createGain(),soft=ctx.createBiquadFilter()
 echo.delayTime.value=beat*.75;again.gain.value=.36;wet.gain.value=.34;soft.type='lowpass';soft.frequency.value=2600
 echo.connect(soft).connect(again).connect(echo);soft.connect(wet).connect(mix)
 const noise=ctx.createBuffer(1,rate,rate),n=noise.getChannelData(0)
 for(let i=0;i<rate;i++)n[i]=Math.random()*2-1
 function voice(at,note,long,{type='sawtooth',level,cut,open=cut,pan=0,detune=[0],attack=.005,release=.08,send=0}){
   const gain=ctx.createGain(),filter=ctx.createBiquadFilter(),side=ctx.createStereoPanner()
   filter.type='lowpass';filter.Q.value=1.5
   filter.frequency.setValueAtTime(open,at);filter.frequency.exponentialRampToValueAtTime(cut,at+Math.min(long,.22))
   // Silent until its time, or a note that lands exactly on a sample clicks.
   gain.gain.value=0;gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(level,at+attack)
   gain.gain.setValueAtTime(level,Math.max(at+attack,at+long-release));gain.gain.linearRampToValueAtTime(0,at+long+release)
   side.pan.value=pan;filter.connect(gain).connect(side).connect(mix)
   if(send){const s=ctx.createGain();s.gain.value=send;side.connect(s).connect(echo)}
   for(const cents of detune){
     const o=ctx.createOscillator();o.type=type;o.frequency.value=hz(note);o.detune.value=cents
     o.connect(filter);o.start(at);o.stop(at+long+release+.02)
   }
 }
 function hiss(at,long,level,low,pan=0){
   const s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner()
   s.buffer=noise;f.type='highpass';f.frequency.value=low;p.pan.value=pan
   g.gain.setValueAtTime(level,at);g.gain.exponentialRampToValueAtTime(.0005,at+long)
   s.connect(f).connect(g).connect(p).connect(mix);s.start(at,Math.random()*.5);s.stop(at+long)
 }
 plan.forEach((name,bar)=>{
   const [root,...notes]=chords[name],from=bar*4*beat,full=bar>=4
   for(let i=0;i<8;i++)voice(from+i*beat/2,root-(i%4===3?0:12)+(i===7?7:0),beat*.42,{level:.125,cut:340,open:full?1500:900,detune:[-5,6]})
   for(const note of notes)voice(from,note,beat*4,{level:.028,cut:full?1500:900,open:700,detune:[-11,0,12],attack:.35,release:.3,pan:(note%3-1)*.5})
   // Up and over the chord in sixteenths.
   const climb=[0,1,2,3,2,1,2,3],tones=[...notes,notes[0]+12]
   for(let i=0;i<16;i++)voice(from+i*beat/4,tones[climb[i%8]]+12,beat*.16,{type:'square',level:(i%4?.028:.042)*(bar<2?.7:1),cut:900,open:3400,pan:i%2?.42:-.42,send:.55})
   if(bar>=2)for(let i=0;i<8;i++)hiss(from+i*beat/2,i%2?.09:.04,i%2?.05:.026,8200,.2)
   if(full)for(const b of [1,3])hiss(from+b*beat,.17,.085,1900)
 })
 for(const [at,note,long] of hook)voice(at*beat,note,long*beat*.94,{level:.075,cut:2300,open:4200,detune:[-7,7],attack:.018,release:.12,send:.6})
 // Fold the tail back over the start so that the loop has no seam.
 const raw=await new Promise((done,fail)=>{ctx.oncomplete=e=>done(e.renderedBuffer);ctx.startRendering()?.catch?.(fail)})
 const out=ctx.createBuffer(2,frames,rate)
 let peak=0
 for(const c of [0,1]){
   const a=raw.getChannelData(c),b=out.getChannelData(c)
   for(let i=0;i<frames;i++){b[i]=a[i]+(i+frames<a.length?a[i+frames]:0);peak=Math.max(peak,Math.abs(b[i]))}
 }
 for(const c of [0,1]){const b=out.getChannelData(c);for(let i=0;i<frames;i++)b[i]*=.85/peak}
 return out
}
