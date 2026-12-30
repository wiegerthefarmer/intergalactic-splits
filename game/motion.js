// The Animations switch in the settings. It is on for everyone until somebody turns it off,
// also on a device that asks for reduced motion. While it is off the game holds still: no
// flicker, moving lights, dances, camera moves or replays. The style sheet has `.still`.
const key='neon-lanes.animations'
let still=false
try{still=localStorage.getItem(key)==='off'}catch{}
const mark=()=>document.documentElement.classList.toggle('still',still)
// Read it each time, because the switch can move while the game is open.
export const calm={get matches(){return still}}
export const animated=()=>!still
export function setAnimated(on){
 still=!on;mark()
 try{localStorage.setItem(key,on?'on':'off')}catch{}
}
mark()
