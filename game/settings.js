// The switches under the volume sliders: what other people see, what moves, the coach and the PA's sign.
import {sharing,share} from './leaderboard.js'
import {club,onClub,setLive} from './card.js'
import {coaching,setCoach} from './coach.js'
import {captions,setCaptions} from './captions.js'
import {reacts,setReacts} from './react.js'
import {animated,setAnimated} from './motion.js'

const switches=[
 ['Share my scores online','Finished games go on the public leaderboard. Turning this off removes yours.',sharing,share],
 ['Share the alley','People playing right now see your name, look and throws, and you see theirs.',()=>club.live!==false,setLive],
 ['Animations','Neon that flickers on, moving lights, dances and replays. Starts out the way your device is set.',animated,setAnimated],
 ['Coach','Tips and a line that turns green when you are lined up for a strike.',coaching,setCoach],
 ['PA on screen','A sign shows what the announcer says, also with the sound off.',captions,setCaptions],
 ['Reactions','Cheers, slow claps and napkins between friends on separate phones.',reacts,setReacts]
]
let changed=()=>{}
const rows=switches.map(([name,about,at,set])=>{
 const row=document.createElement('button');row.type='button';row.setAttribute('role','switch')
 const text=document.createElement('span'),title=document.createElement('b'),small=document.createElement('small')
 title.textContent=name;small.textContent=about;text.append(title,small);row.append(text,document.createElement('i'))
 row.onclick=()=>{set(!at());render();changed()}
 return {row,render:()=>row.setAttribute('aria-checked',String(at()))}
})
const render=()=>{for(const r of rows)r.render()}
document.querySelector('#prefs').prepend(...rows.map(r=>r.row))
onClub(render)
new MutationObserver(render).observe(document.querySelector('#mixer'),{attributeFilter:['open']})
render()
// Runs after a switch here was moved.
export const onSettings=action=>{changed=action}
