// Short synth cues in C major. Each function renders mono samples.
const tau=Math.PI*2
const hz=note=>440*2**((note-69)/12)
// A bright pluck or, with a longer decay, a chord that blooms and fades. Three
// slightly detuned copies give it width. Higher harmonics fade first.
function tone(out,rate,at,note,level,decay,attack=.004){
 const first=Math.floor(at*rate),n=Math.min(out.length-first,Math.ceil(decay*6*rate))
 for(const detune of [.9965,1,1.0035])for(let k=1;k<=7;k++){
   const w=tau*hz(note)*detune*k/rate
   if(w>2.2)break
   const fall=Math.exp(-1/(decay/k**.6*rate)),c=2*Math.cos(w)*fall,d=fall*fall
   let y1=Math.sin(w)*level/k/3,y2=0
   for(let i=0;i<n;i++){
     out[first+i]+=y1*Math.min(1,i/(attack*rate))
     const y=c*y1-d*y2;y2=y1;y1=y
   }
 }
}
function render(rate,seconds,score,echo=.24){
 const out=new Float32Array(Math.ceil(seconds*rate))
 score((at,notes,level,decay,attack)=>{for(const note of notes)tone(out,rate,at,note,level,decay,attack)})
 // Two quick repeats, like an arcade cabinet in a big room.
 const gap=Math.floor(.13*rate)
 for(let i=out.length-1;i>=gap;i--)out[i]+=echo*out[i-gap]+(i>=2*gap?echo*.45*out[i-2*gap]:0)
 let peak=0
 for(const v of out)peak=Math.max(peak,Math.abs(v))
 const fade=Math.floor(.15*rate)
 for(let i=0;i<out.length;i++)out[i]*=.8/peak*Math.min(1,(out.length-i)/fade)
 return out
}
const Ab=[56,63,68,72],Bb=[58,65,70,74],C=[60,67,72,76,79]
export const cues=rate=>({
 // One bell per falling pin, climbing a pentatonic scale through pitch.
 ping:()=>render(rate,.7,play=>{play(0,[84],1,.11);play(0,[96],.35,.05)},.12),
 // Three rising chords and a shower of high notes.
 fanfare:()=>render(rate,2.3,play=>{
   play(0,Ab,.5,.11);play(0,[80],.7,.1)
   play(.15,Bb,.5,.11);play(.15,[82],.7,.1)
   play(.3,C,.6,.5,.008);play(.3,[84,48],.7,.42)
   ;[88,91,96,91,96,100,103,108].forEach((note,i)=>play(.42+i*.075,[note],.34-i*.02,.12))
 }),
 lift:()=>render(rate,1.5,play=>{
   play(0,[70,74,77],.5,.1);play(0,[82],.6,.09)
   play(.14,C,.5,.3,.006);play(.14,[84],.7,.26)
   ;[91,96].forEach((note,i)=>play(.28+i*.08,[note],.3,.12))
 }),
 good:()=>render(rate,1,play=>{play(0,[72,76],.5,.1);play(.11,[79,84],.6,.2)}),
 finale:()=>render(rate,3.6,play=>{
   ;[60,64,67,72].forEach((note,i)=>play(i*.1,[note,note+12],.5,.12))
   play(.42,Ab,.5,.22);play(.42,[80],.6,.2)
   play(.72,Bb,.5,.22);play(.72,[82],.6,.2)
   play(1.02,C,.6,.75,.008);play(1.02,[84,48],.7,.6)
   ;[88,91,96,100,103,100,103,108].forEach((note,i)=>play(1.2+i*.09,[note],.3,.13))
 })
})
