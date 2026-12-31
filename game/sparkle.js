// Sparks over a screen when somebody earns something. A dialog covers the canvas of the
// lane, so this one moves into whichever dialog is asking, and it leaves the page once the
// last spark is out. Nothing happens with Animations off.
import {flair} from './flair.js'
import {calm} from './motion.js'
let canvas,sparks
function over(el){
 if(calm.matches||!el?.isConnected)return
 if(!canvas){
   canvas=document.createElement('canvas');canvas.id='sparkle';canvas.setAttribute('aria-hidden','true')
   sparks=flair(canvas,{most:1.5,done(){canvas.remove();canvas.width=canvas.height=0}})
 }
 const home=el.closest('dialog')??document.body
 if(canvas.parentNode!==home){home.append(canvas);sparks.resize()}
 return sparks
}
export const golden=['#ffd45a','#fff1b8','#ff9320','#ffffff']
// Sparks from the middle of an element. The bigger the power, the more of them.
export function sparkle(el,power=1,tints){
 const s=over(el);if(!s)return
 const b=el.getBoundingClientRect();s.pop(b.x+b.width/2,b.y+b.height/2,power,Math.max(90,Math.min(240,b.width*1.3)),tints)
}
// The full burst over the whole screen.
export function fireworks(el,power=4){over(el)?.burst(power)}
