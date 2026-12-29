// Speaks player names over the PA. The other calls are recordings, but names are
// not known ahead of time, so a small speech engine on the device reads them.
import {engine,words,sound} from './speech.js'
export const rate=16000

const unpack=async text=>new Response(new Blob([Uint8Array.from(atob(text),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
let loading
function load(){
 return loading??=(async()=>{
   const [code,...voice]=await Promise.all([engine,words,sound].map(unpack))
   // The engine never touches real files, so the system calls can all fail.
   const fail=()=>8,wasi={fd_close:fail,fd_seek:fail,fd_write:fail}
   const {exports}=(await WebAssembly.instantiate(code,{wasi_snapshot_preview1:wasi})).instance
   exports._initialize()
   voice.forEach((data,i)=>{const at=exports.room(i,data.byteLength);new Uint8Array(exports.memory.buffer).set(new Uint8Array(data),at)})
   if(exports.load())throw Error('No voice')
   return exports
 })()
}
// Speech, trimmed.
function speak(pico,line){
 const text=new TextEncoder().encode(`<pitch level="112"><speed level="88">${line}</speed></pitch>\0`)
 new Uint8Array(pico.memory.buffer).set(text,pico.text())
 const n=pico.speak(),x=Float32Array.from(new Int16Array(pico.memory.buffer,pico.samples(),n),v=>v/32768)
 const loud=v=>Math.abs(v)>.012
 return x.slice(Math.max(0,x.findIndex(loud)-80),x.findLastIndex(loud)+400)
}
const size=512,hop=128
const window=Float64Array.from({length:size},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/size))
// In-place Fourier transform. Running it backwards leaves out the 1/size.
function transform(re,im,back){
 for(let i=1,j=0;i<size;i++){
   let bit=size>>1
   for(;j&bit;bit>>=1)j^=bit
   j^=bit
   if(i<j){[re[i],re[j]]=[re[j],re[i]];[im[i],im[j]]=[im[j],im[i]]}
 }
 for(let span=2;span<=size;span*=2){
   const turn=(back?2:-2)*Math.PI/span
   for(let k=0;k<span/2;k++){
     const c=Math.cos(turn*k),s=Math.sin(turn*k)
     for(let i=k;i<size;i+=span){
       const j=i+span/2,x=re[j]*c-im[j]*s,y=re[j]*s+im[j]*c
       re[j]=re[i]-x;im[j]=im[i]-y;re[i]+=x;im[i]+=y
     }
   }
 }
}
// The engine sounds muffled. This brings it to the tone of the recorded
// announcements, where the consonants stand out: [frequency, decibels].
const tone=[[0,-46],[120,-28],[220,-10],[450,0],[900,9],[1800,14],[3000,15],[4300,16],[6000,9],[8000,2]]
const gains=Float64Array.from({length:size/2+1},(_,k)=>{
 const f=k*rate/size,i=Math.max(1,tone.findIndex(([at])=>at>=f)),[a,x]=tone[i-1],[b,y]=tone[i]
 return 10**((x+(y-x)*(f-a)/(b-a))/20)
})
// A little of the hall, as [seconds, level].
const echoes=[[.023,.1],[.037,.08],[.061,.06],[.089,.04]]
function treat(dry){
 const out=new Float32Array(dry.length+size+Math.floor(.1*rate))
 for(let at=hop-size;at<dry.length;at+=hop){
   const re=window.map((w,i)=>w*(dry[at+i]??0)),im=new Float64Array(size)
   transform(re,im)
   for(let i=0;i<size;i++){const g=gains[Math.min(i,size-i)];re[i]*=g;im[i]*=g}
   transform(re,im,true)
   for(let i=0;i<size;i++)if(at+i>=0)out[at+i]+=re[i]/size/2
 }
 const loudness=Math.sqrt(out.reduce((s,v)=>s+v*v,0)/dry.length),body=out.slice()
 for(const [delay,level] of echoes){const d=Math.floor(delay*rate);for(let i=d;i<out.length;i++)out[i]+=level*body[i-d]}
 // Soft clipping evens out the syllables so the call cuts through the pins.
 let peak=0
 for(let i=0;i<out.length;i++){out[i]=Math.tanh(out[i]/loudness*.4);peak=Math.max(peak,Math.abs(out[i]))}
 return out.map(v=>v/peak*.9155)
}
// Letters and digits in any script stay. The rest could confuse the engine.
// Usernames are split into words: xX_BowlKing42_Xx is "Bowl King 42".
export const spoken=who=>{
 const name=who.replace(/^x{2,}_+(?=.)|_+x{2,}$/gi,'').replace(/&/g,' and ')
 return name.replace(/\p{Ll}(?=\p{Lu})/gu,(c,at)=>/\bMa?c$/.test(name.slice(0,at+1))?c:c+' ')
 .replace(/\p{L}(?=\p{N})|\p{N}(?=\p{Lu})/gu,'$& ')
 .replace(/[^\p{L}\p{M}\p{N}'’. -]/gu,' ').replace(/ +/g,' ').trim()
}
const lines=new Map()
let last=Promise.resolve()
// Resolves to samples, or to nothing on a browser that cannot run the engine.
export function call(name){
 if(!lines.has(name))lines.set(name,last=last.then(load).then(pico=>{
   const who=spoken(name)
   return treat(speak(pico,who?who+", you're up!":"You're up!"))
 }).catch(()=>null))
 return lines.get(name)
}
// Unpack the engine early so that the first call is not late.
setTimeout(()=>load().catch(()=>{}),1500)
