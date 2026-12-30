// Follow the device until the bowler chooses a setting. Apply it before the
// entrance lights up so the very first visit can be free of flicker too.
const key='neon-lanes.animations'
let still=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false
try{
 const saved=localStorage.getItem(key)
 if(saved==='on'||saved==='off')still=saved==='off'
}catch{}
const mark=()=>document.documentElement.classList.toggle('still',still)
// Read it each time, because the switch can move while the game is open.
export const calm={get matches(){return still}}
export const animated=()=>!still
export function setAnimated(on){
 still=!on;mark()
 try{localStorage.setItem(key,on?'on':'off')}catch{}
}
mark()
