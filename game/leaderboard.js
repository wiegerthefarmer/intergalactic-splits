// The online leaderboard: sends finished games to the server and reads the
// ranking. Games wait on this device until the server has them.
import {rude} from './names.js'
import {modes} from './modes.js'
const server='https://neon-lanes-rooms.aaron-visser.workers.dev',key='neon-lanes.online.v1'
// Only the published game counts, so previews and test copies stay out.
const published=location.origin==='https://wiegerthefarmer.github.io'
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
if(!state||typeof state.id!=='string'||!Array.isArray(state.waiting))
 state={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),off:false,forget:false,waiting:[]}
// Arcade scores: the best of each player on each machine, and whether the server has it.
if(!Array.isArray(state.arcade))state.arcade=[]
// Games from before there were seasons do not say when they were finished.
for(const g of state.waiting)g.at??=0
if(!Array.isArray(state.renames))state.renames=[]
let ranks={}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{}}
async function post(path,body){
 const reply=await fetch(server+path,{method:'POST',body:JSON.stringify({key:state.id,...body}),signal:AbortSignal.timeout?.(10000)})
 // A refused game would be refused again, so only busy or broken servers count as failures.
 if(reply.status===429||reply.status>=500)throw Error('Busy')
 return reply
}
// One request at a time, so removing scores cannot overtake adding them.
let queue=Promise.resolve()
function sync(){
 return queue=queue.then(async()=>{
   if(!published)return
   if(state.forget){
     if(!(await post('/scores/forget',{})).ok)return
     state.forget=false;save()
   }
   // New names go before new scores. A server that cannot do this yet gets them later.
   while(state.renames.length){
     const [first]=state.renames
     if((await post('/scores/rename',first)).status===404)break
     state.renames=state.renames.filter(r=>r!==first);save()
   }
   // Games with Assist go to a path of their own. A server from before it does not know
   // that path, and would show them without their *. They wait for a newer one.
   for(const [path,helped] of [['/scores',false],['/scores/assisted',true]])for(;;){
     const batch=state.off?[]:state.waiting.filter(g=>!!g.assisted===helped).slice(0,6)
     if(!batch.length)break
     // How long ago, because the clock of a device can be wrong.
     const reply=await post(path,{games:batch.map(({at,assisted,...g})=>({...g,age:Date.now()-at}))})
     if(helped&&reply.status===404)break
     state.waiting=state.waiting.filter(g=>!batch.includes(g));save()
   }
   const fresh=state.off?[]:state.arcade.filter(s=>!s.sent).slice(0,20)
   if(fresh.length){
     const reply=await post('/arcade',{scores:fresh.map(({game,name,score,generation})=>({game,name,score,generation}))})
     // A server from before the arcade does not know this path. The scores wait for a newer one.
     if(reply.status===404)return
     if(reply.ok)ranks=await reply.json()
     for(const s of fresh)s.sent=true
     save()
   }
 }).catch(()=>{})
}
// Linked devices share one line per bowler on the board, so the key has to last.
export const boardKey=()=>{save();return state.id}
export function adoptBoard(id){state.id=id;save()}
export const sharing=()=>!state.off
export function share(on){
 state.off=!on
 if(!on){state.waiting=[];state.arcade=[];state.renames=[];state.forget=true}
 save();return sync()
}
// Adds to the anonymous counts. It goes without this device's key, and a count that
// does not arrive is not sent again.
export function count(mode,kind,steps){
 if(state.off||!published)return
 fetch(server+'/counts',{method:'POST',body:JSON.stringify({mode,kind,steps}),keepalive:true}).catch(()=>{})
}
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase()
// A nickname on this device changed, and what it scored goes along.
export function renameScores(from,to){
 for(const row of [...state.waiting,...state.arcade])if(same(row.name,from))row.name=to
 if(!state.off)state.renames.push({from,to})
 save();sync()
}
export function clearPending(name){
 state.waiting=state.waiting.filter(g=>!same(g.name,name));state.arcade=state.arcade.filter(s=>!same(s.name,name))
 save()
}
// `look` is what they wear, for the photo if they win a season. `lane` is the oil and
// the throws of a ranked game, so the server can bowl it again. `assisted` puts a * by it.
export function submit(id,name,frames,mode,generation,look,lane,assisted){
 if(state.off||!published)return
 state.waiting.push({id,name,mode,slot:modes.find(m=>m.name===mode)?.slot,generation,look,...lane&&{lane},...assisted&&{assisted},at:Date.now(),frames:frames.map(f=>[...f])})
 state.waiting=state.waiting.slice(-100);save();sync()
}
// Sends an arcade score if it is this player's best, and returns its place in the
// world, or nothing when it stays here for now.
export async function submitScore(game,name,score,generation){
 if(state.off||!published||score<=0)return
 const old=state.arcade.find(s=>s.game===game&&same(s.name,name));if(old&&old.score>=score)return
 const row={game,name,score,generation,sent:false}
 state.arcade=[...state.arcade.filter(s=>s!==old),row].slice(-200);save();await sync()
 return row.sent?ranks[game]:undefined
}
// Names nobody should read are left off the boards.
const polite=boards=>{for(const b of boards)for(const row of [b.top,b.near,b.weekly,b.previous].flatMap(rows=>rows??[]))if(rude(row.name))row.name='Bowler';return boards}
export async function worldScores(){
 await sync()
 const reply=await post('/arcade/top',{})
 if(!reply.ok)throw Error('No arcade scores')
 return polite(await reply.json())
}
// A ranked season: the running one, or an earlier one by its number.
export async function seasonBoard(season){
 await sync()
 const reply=await post('/season',{season})
 if(!reply.ok)throw Error('No season')
 const board=await reply.json()
 polite([board,...board.champions??[]]);return board
}
export async function standings(name){
 await sync()
 const reply=await post('/leaderboard',{name})
 if(!reply.ok)throw Error('No leaderboard')
 return polite(await reply.json())
}
sync()
