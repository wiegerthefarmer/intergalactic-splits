// The sign over the lanes that shows what the PA says, for anyone who plays with the
// sound off or cannot hear it. It covers part of the lanes, so it only hangs there for
// who asks for it in the settings. It is above every screen, and never takes a tap.
const key='neon-lanes.captions'
let on=false
try{on=localStorage.getItem(key)==='on'}catch{}
export const captions=()=>on
export function setCaptions(value){
 on=value;if(!on)takeDown()
 try{localStorage.setItem(key,on?'on':'off')}catch{}
}
const sign=document.querySelector('#paSign'),words=sign.querySelector('span')
let timer
export function hang(text,seconds){
 if(!on)return
 clearTimeout(timer);words.textContent=text
 // Popovers go over open dialogs. Older browsers show it under them.
 try{if(sign.matches(':popover-open'))sign.hidePopover();sign.showPopover()}catch{}
 // Out of the way of the buttons on a menu.
 const high=document.querySelector('dialog[open]')?' high':''
 sign.className='';void sign.offsetWidth;sign.className='on'+high
 timer=setTimeout(takeDown,seconds*1000)
}
export function takeDown(){
 clearTimeout(timer);if(!sign.classList.contains('on'))return
 sign.classList.replace('on','off')
 timer=setTimeout(()=>{sign.className='';try{sign.hidePopover()}catch{}},400)
}
