// Whether the game holds still: no replays, dances, chasing lights or flicker. It follows
// the reduced motion setting of the device until somebody moves the Animations switch.
const asked=matchMedia('(prefers-reduced-motion: reduce)'),key='neon-lanes.animations'
let own
try{own=localStorage.getItem(key)}catch{}
// Read it each time, because the answer can change while the game is open.
export const calm={get matches(){return own?own==='off':asked.matches}}
export const animated=()=>!calm.matches
// The rules of the page that ask the device follow the switch instead. A browser extension
// can add styles that a page is not allowed to read.
const read=sheet=>{try{return [...sheet.cssRules]}catch{return []}}
const rules=[...document.styleSheets].flatMap(read).filter(r=>r.media?.mediaText.includes('prefers-reduced-motion')).map(r=>({media:r.media,text:r.media.mediaText,still:r.media.mediaText.includes('reduce)')}))
function dress(){for(const {media,text,still} of rules)media.mediaText=own?still===calm.matches?'all':'not all':text}
export function setAnimated(on){
 // Back to what the device says is back to following it.
 own=on===!asked.matches?'':on?'on':'off'
 try{own?localStorage.setItem(key,own):localStorage.removeItem(key)}catch{}
 dress()
}
dress()
