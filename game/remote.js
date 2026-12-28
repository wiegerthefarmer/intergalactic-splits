// Raw sensor samples stay on this device. Only normal aim and throw messages leave it.
import {slowest,fastest} from './shots.js'

export function handset(ready,hook,bowl){
 const tilt=document.querySelector('#tilt'),swing=document.querySelector('#swing'),hint=document.querySelector('#sensorHint')
 let motionAllowed=false,active=false,enabled=false,held=null,start,peak,zero,angle,timeout,session=0
 const explain=text=>hint.textContent=text
 const grip='Grip firmly. Hold Swing and swing gently. Never let go of the phone.'
 // Some mobile browsers grant motion only on a completed tap.
 const needsTap=()=>!!window.DeviceMotionEvent?.requestPermission&&!motionAllowed
 function cancel(){
   held=null;swing.textContent=needsTap()?'Enable swing':'Hold Swing';clearTimeout(timeout)
 }
 function orient(e){
   if(!enabled||!ready()||!Number.isFinite(e.gamma))return
   const direction=screen.orientation?.angle??window.orientation
   const sample=direction===90?-e.beta:direction===270||direction===-90?e.beta:e.gamma
   if(!Number.isFinite(sample))return
   zero??=sample
   angle=.72*angle+.28*(sample-zero)
   if(held===null)hook(Math.abs(angle)<2?0:Math.round(angle*4))
 }
 function motion(e){
   if(held===null)return
   if(!ready()){cancel();return}
   const a=e.acceleration
   if(![a?.x,a?.y,a?.z].every(Number.isFinite))return
   const age=performance.now()-start
   if(age<180)return
   const force=Math.hypot(a.x,a.y,a.z)
   peak=Math.max(peak,force)
   if(peak>3&&force<peak*.55){
     cancel()
     bowl(Math.min(fastest,slowest+(peak-3)*.8))
   }
 }
 async function allow(api){
   if(!api||!window.isSecureContext)return false
   try{return !api.requestPermission||await api.requestPermission()==='granted'}catch{return false}
 }
 tilt.onclick=async()=>{
   const token=session
   if(!enabled&&!await allow(window.DeviceOrientationEvent)){
     explain('Tilt unavailable. Curve your swipe to hook.');return
   }
   if(token!==session)return
   enabled=!enabled;zero=null;angle=0
   tilt.setAttribute('aria-pressed',enabled)
   hook(0)
   explain(enabled?'Tilt left or right for hook. Tap Tilt again to turn off.':grip)
   if(enabled)setTimeout(()=>{
     if(token===session&&enabled&&zero===null)explain('No tilt readings yet. Curve your swipe to hook.')
   },2500)
 }
 swing.onclick=async()=>{
   if(!needsTap()||!ready())return
   motionAllowed=await allow(window.DeviceMotionEvent)
   cancel()
   explain(motionAllowed?grip:'Motion unavailable. Swipe up to bowl.')
 }
 swing.onpointerdown=async e=>{
   if(needsTap())return
   if(!ready()||held!==null||e.button!==0)return
   swing.setPointerCapture(e.pointerId)
   const token=session
   held=e.pointerId;start=Infinity;peak=0
   const granted=await allow(window.DeviceMotionEvent)
   if(token!==session)return
   if(!granted){cancel();explain('Motion unavailable. Swipe up to bowl.');return}
   explain(grip)
   if(held!==e.pointerId)return
   swing.textContent='Swing now';start=performance.now()
   timeout=setTimeout(()=>{cancel();explain('No swing detected. Hold to retry or swipe up.')},4500)
 }
 swing.onlostpointercapture=swing.onpointerup=swing.onpointercancel=e=>{if(held===e.pointerId)cancel()}
 document.addEventListener('visibilitychange',cancel)
 return {
   set(on){
     session++;cancel();active=on;enabled=false;tilt.setAttribute('aria-pressed','false')
     document.querySelector('#handset').hidden=!on
     explain(grip)
     const listen=on?window.addEventListener:window.removeEventListener
     listen.call(window,'deviceorientation',orient);listen.call(window,'devicemotion',motion)
   },
   pulse(hit){if(active)navigator.vibrate?.(hit?[35,40,55]:22)}
 }
}
