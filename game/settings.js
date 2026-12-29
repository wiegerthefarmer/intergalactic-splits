// The switches under the volume sliders: what other people see, and the coach.
import {sharing,share} from './leaderboard.js'
import {club,onClub,setLive} from './card.js'
import {coaching,setCoach} from './coach.js'

const switches=[
 ['Share my scores online','Finished games go on the public leaderboard. Turning this off removes yours.',sharing,share],
 ['Bowl alongside others','People playing right now see your name, look and throws, and you see theirs.',()=>club.live!==false,setLive],
 ['Coach','Tips and a line that turns green when you are lined up for a strike.',coaching,setCoach]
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
