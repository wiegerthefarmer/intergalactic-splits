// Speaks player names in the announcer's voice. The recorded calls come from
// tools/announcer.py; this is the same speech engine and the same treatment,
// run on the device because names are not known ahead of time.
import {engine,words,sound} from './speech.js'
export const rate=22050
const chord=[130.81,196,261.63,329.63,392]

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
// 16 kHz speech, trimmed and stretched to the output rate.
function speak(pico,line){
 const text=new TextEncoder().encode(`<pitch level="112"><speed level="88">${line}</speed></pitch>\0`)
 new Uint8Array(pico.memory.buffer).set(text,pico.text())
 const n=pico.speak(),x=Float32Array.from(new Int16Array(pico.memory.buffer,pico.samples(),n),v=>v/32768)
 const loud=v=>Math.abs(v)>.012
 const from=Math.max(0,x.findIndex(loud)-80),to=Math.min(n,x.findLastIndex(loud)+400),step=16000/rate
 return Float32Array.from({length:Math.max(0,Math.ceil((to-from)/step))},(_,i)=>{
   const at=from+i*step,k=Math.floor(at),a=x[Math.min(k,to-1)],b=x[Math.min(k+1,to-1)]
   return a+(b-a)*(at-k)
 })
}
const size=512,hop=64,half=size/2+1
const hanning=n=>Float64Array.from({length:n},(_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)))
const window=hanning(size),smooth=hanning(9).map(v=>v/4)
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
function levels(re,im){
 const out=new Float64Array(half)
 for(let i=0;i<half;i++)for(let k=-4;k<=4;k++){const j=i+k;if(j>=0&&j<half)out[i]+=Math.hypot(re[j],im[j])*smooth[k+4]}
 return out
}
// Works in short stretches so that the picture keeps moving.
let began=0
async function breathe(){
 if(performance.now()-began<6)return
 await new Promise(done=>setTimeout(done))
 began=performance.now()
}
// Sings the speech on the fanfare's chord.
async function vocode(x){
 const n=x.length+size,carrier=new Float64Array(n),out=new Float64Array(n)
 for(let i=0;i<n;i++){
   if(i%2048===0)await breathe()
   for(const f of chord)for(const [d,p] of [[.996,.1],[1.004,.6]])carrier[i]+=2*((f*d*i/rate+p)%1)-1
   carrier[i]+=.6*Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random())
 }
 for(let at=0;at<x.length;at+=hop){
   await breathe()
   const re=window.map((w,i)=>w*(x[at+i]??0)),im=new Float64Array(size)
   transform(re,im);const voice=levels(re,im)
   const tone=window.map((w,i)=>w*carrier[at+i]),toneIm=new Float64Array(size)
   transform(tone,toneIm);const level=levels(tone,toneIm)
   for(let i=0;i<size;i++){const k=Math.min(i,size-i),g=voice[k]/(level[k]+1e-3);tone[i]*=g;toneIm[i]*=g}
   transform(tone,toneIm,true)
   for(let i=0;i<size;i++)out[at+i]+=tone[i]/size*window[i]
 }
 return out
}
const loudness=x=>Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length)
async function treat(dry){
 const sung=await vocode(dry),a=.85/loudness(dry),b=.42/loudness(sung)
 const mix=new Float32Array(sung.length+Math.floor(.3*rate))
 sung.forEach((v,i)=>mix[i]=b*v+a*(dry[i]??0))
 const body=mix.slice()
 for(const [delay,level] of [[.11,.22],[.22,.1]]){const d=Math.floor(delay*rate);for(let i=d;i<mix.length;i++)mix[i]+=level*body[i-d]}
 const fade=Math.floor(.08*rate)
 let peak=0
 for(let i=0;i<mix.length;i++){mix[i]=Math.tanh(mix[i]*.55)*Math.min(1,(mix.length-1-i)/(fade-1));peak=Math.max(peak,Math.abs(mix[i]))}
 return mix.map(v=>v/peak*.9155)
}
// Letters and digits in any script stay. The rest could confuse the engine.
const spoken=name=>name.replace(/&/g,' and ').replace(/[^\p{L}\p{M}\p{N}'’. -]/gu,' ').trim()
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
