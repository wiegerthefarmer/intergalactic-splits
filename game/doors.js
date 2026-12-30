// The front doors, which are also the loading screen. This small script comes long before
// the rest of the game: it puts a tagline under the sign and moves the loading bar.
import {bendText} from './letters.js'

// One of these hangs under the sign, a different one than last time.
const taglines=[
 'It’s Bowling Night.',
 'All species welcome.',
 'Strikes across the universe.',
 'Shoes required. Feet optional.',
 'Open till the stars go out.',
 'Gravity not included.',
 'Mind the gutter, and the black hole.'
]
const $=s=>document.querySelector(s),key='neon-lanes.tagline'
let last
try{last=localStorage.getItem(key)}catch{}
const fresh=taglines.filter(t=>t!==last),tagline=fresh[Math.floor(Math.random()*fresh.length)]
try{localStorage.setItem(key,tagline)}catch{}
bendText($('#entrance em'),tagline)

// While the page downloads, the bar follows how much of the game's own script has arrived,
// up to 70%. Starting the game then keeps the page too busy to draw, so the rest is one slow
// slide, set off before that, which the browser moves on its own.
const bar=$('#gauge i').style
const timer=setInterval(()=>{bar.transform=`translateX(${70*Math.min(1,($('#code')?.textContent.length??0)/CODE_SIZE)-100}%)`},100)
// The page calls this at its end, when all of the game is there.
window.openAlley=()=>{
 clearInterval(timer)
 bar.transition='transform 6s cubic-bezier(0,.75,.2,1)';bar.transform='translateX(-3%)'
 let started
 const start=()=>{if(!started){started=true;playGame()}}
 // A tab in the background draws no frames.
 requestAnimationFrame(()=>requestAnimationFrame(start));setTimeout(start,document.hidden?0:250)
}
