// The online leaderboard: sends finished games to the server and reads the
// ranking. Games wait on this device until the server has them.
const server='https://neon-lanes-rooms.aaron-visser.workers.dev',key='neon-lanes.online.v1'
// Only the published game counts, so previews and test copies stay out.
const published=location.origin==='https://wiegerthefarmer.github.io'
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
if(!state||typeof state.id!=='string'||!Array.isArray(state.waiting))
 state={id:Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join(''),off:false,forget:false,waiting:[]}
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
   while(!state.off&&state.waiting.length){
     const batch=state.waiting.slice(0,20)
     await post('/scores',{games:batch})
     state.waiting=state.waiting.filter(g=>!batch.includes(g));save()
   }
 }).catch(()=>{})
}
// Linked devices share one line per bowler on the board, so the key has to last.
export const boardKey=()=>{save();return state.id}
export function adoptBoard(id){state.id=id;save()}
export const sharing=()=>!state.off
export function share(on){
 state.off=!on
 if(!on){state.waiting=[];state.forget=true}
 save();return sync()
}
export function clearPending(name){
 state.waiting=state.waiting.filter(g=>g.name.trim().toLowerCase()!==name.trim().toLowerCase())
 save()
}
export function submit(id,name,frames,mode,generation){
 if(state.off||!published)return
 state.waiting.push({id,name,mode,generation,frames:frames.map(f=>[...f])})
 state.waiting=state.waiting.slice(-100);save();sync()
}
export async function standings(){
 await sync()
 const reply=await post('/leaderboard',{})
 if(!reply.ok)throw Error('No leaderboard')
 return reply.json()
}
sync()
