// The bowling card: one person on any number of devices. It carries the name and
// look, this device's share of the progress, the friends and the slow games.
// Everything is kept here too, so the game never waits for the server.
import {skins} from './skins.js'
import {cleanLook,dealLook,people} from './looks.js'
import {rude} from './names.js'
import {savedBowler,storeBowler,onRemember} from './setup.js'
import {renameCloset} from './closet.js'
import {keepOpened,linkProgress,onProgress,shareOf,renameProgress,clearRecord,freshShare} from './progress.js'
import {boardKey,adoptBoard,clearPending} from './leaderboard.js'

const server='https://neon-lanes-rooms.aaron-visser.workers.dev',slot='neon-lanes.card.v1'
const secret=()=>Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
let state
try{state=JSON.parse(localStorage.getItem(slot))}catch{}
if(typeof state?.key!=='string')state={key:secret(),device:secret(),card:null,code:'',push:'',buzz:false,sent:'',friends:[],games:[],parts:[],out:[]}
const watchers=new Set()
export const club=state
export const onClub=action=>{watchers.add(action)}
// Hears about a card's bowler who goes by another name from now on.
let renamed=()=>{}
export const onRenamed=action=>{renamed=action}
// Who a new card is for, by the name they had on this device until now.
let maker=''
function save(){
 try{localStorage.setItem(slot,JSON.stringify(state))}catch{}
 for(const action of watchers)action()
}
// Skins travel by name.
const pack=({name,hand,bumpers,granny,two,skin,look})=>({name,hand:hand===-1?-1:1,bumpers:!!bumpers,granny:!!granny,two:!!two,skin:skins[skin]?.name??skin??skins[0].name,look})
const unpack=c=>({...c,skin:Math.max(0,skins.findIndex(s=>s.name===c.skin)),look:cleanLook(c.look)??dealLook([])})
export const bowlerFor=name=>({hand:1,bumpers:false,granny:false,skin:0,look:dealLook([]),...Object.fromEntries(Object.entries(savedBowler(name)??{}).filter(([,v])=>v!==null)),name})
export const cardBowler=()=>state.card&&unpack(state.card)
const version=p=>Number.isSafeInteger(p?.generation)?p.generation:0
function link(){
 const name=state.card?.name??''
 const current=version(shareOf(name))
 linkProgress(name,state.parts.filter(p=>version(p)===current),!!state.claimed)
}
function applyReset(name,generation,starter){
 clearRecord(name,generation)
 clearPending(name)
 state.sent=''
 if(starter){
   state.card={...starter,at:Math.max(Date.now(),state.card.at+1)}
   storeBowler(unpack(state.card))
 }
 link();save()
}
link();keepOpened()

async function post(action,more={}){
 const reply=await fetch(server+'/club',{method:'POST',body:JSON.stringify({do:action,key:state.key,device:state.device,...more}),signal:AbortSignal.timeout?.(12000)})
 if(!reply.ok)throw Error('Busy')
 const found=await reply.json()
 if(found.me)take(found)
 return found
}
function take({me,friends,games,push,parts,buzz,resetGeneration=0}){
 const {id,code,at,claimed,...card}=me
 Object.assign(state,{code,claimed,friends,games,push,parts,heard:buzz})
 // The server decides the name, because no two cards can share one.
 if(!state.card||at>state.card.at||card.name!==state.card.name){
   const was=state.card?.name??(maker||card.name)
   state.card={...card,at}
   if(was!==card.name){renameProgress(was,card.name);renameCloset(was,card.name)}
   storeBowler(unpack(card),was)
   if(was!==card.name)renamed(was,card.name)
 }
 // Ignore old contributions before they can be added back to a fresh profile.
 const latest=Math.max(resetGeneration,...parts.map(version))
 if(claimed&&latest>version(shareOf(card.name))){
   applyReset(card.name,latest,null)
   state.card={...card,at}
   storeBowler(unpack(state.card))
 }
 link();save()
 // The number on the Home Screen icon.
 const waiting=waitingGames()
 ;(waiting?navigator.setAppBadge?.(waiting):navigator.clearAppBadge?.())?.catch(()=>{})
}
export const waitingGames=()=>state.games.filter(g=>g.yours||g.fresh).length
// One request at a time, so an old answer never replaces a newer one.
let queue=Promise.resolve()
function next(action){
 const done=queue.then(action)
 queue=done.catch(()=>{})
 return done
}
// Sends what changed here and fetches what changed elsewhere. Throws offline.
async function exchange(){
 if(!state.card)return
 while(state.out.length){
   const [first]=state.out
   await post('bowl',first)
   state.out=state.out.filter(o=>o!==first);save()
 }
 await post('enter',{card:state.card,board:boardKey()})
 const share=JSON.stringify(shareOf(state.card.name))
 if(share!=='null'&&share!==state.sent&&!(await post('part',{part:JSON.parse(share)})).error){state.sent=share;save()}
 await refreshBuzz()
}
export const sync=()=>next(exchange).then(()=>true,()=>false)
// Confirm against a fresh authenticated response, never a selected local name.
export function resetCard(){
 return next(async()=>{
   const expected=state.card?.name
   if(!expected||!state.claimed)return 'Only the owner of a linked bowling card can reset it.'
   const {me,canResetBoard}=await post('state')
   if(!me?.claimed||me.name!==expected)return 'Card changed. Reopen My Card & Friends and try again.'
   const board=canResetBoard?'Your published leaderboard scores will also be removed.':'Published leaderboard scores will remain on this server.'
   const answer=prompt('Reset '+expected+' on all linked devices? This permanently clears scores, daily progress, achievements, stars, purchases, prizes, equipment and your solo save. Your card, friends and shared games stay. '+board+' Type '+expected+' to confirm.')
   if(answer===null)return ''
   if(answer.trim()!==expected)return 'Name did not match. Nothing changed.'
   const generation=Math.max(Date.now(),version(shareOf(expected))+1)
   const starter={name:expected,hand:1,granny:false,bumpers:false,skin:skins[0].name,
     look:{...people.find(p=>p.name==='James').look}}
   const reply=await post('part',{part:freshShare(generation),resetName:expected,clearBoard:!!canResetBoard})
   if(!reply.me?.claimed||reply.me.name!==expected||reply.error)return 'Reset was not accepted. Check your card and connection.'
   applyReset(expected,generation,starter)
   await exchange()
   return 'Progress reset. Friends kept. '+(reply.boardCleared?'Leaderboard cleared.':'Published scores unchanged.')
 }).catch(()=> 'Could not verify the reset. Reconnect and check your stats before trying again.')
}
// Anything a person presses. Gives back the answer, or an error to show.
export const ask=(action,more)=>next(()=>post(action,more)).catch(()=>({error:'offline'}))
// Makes a card or changes it. Gives back what went wrong, if anything. The games,
// stars and closet of `from` go with a new card, also when it was only a nickname.
export async function makeCard(bowler,from=''){
 const card={...pack(bowler),at:Math.max(Date.now(),(state.card?.at??0)+1)}
 // A new name only counts once the server says nobody else has it.
 if(card.name!==state.card?.name){
   if(rude(card.name))return 'rude'
   const {error}=await next(async()=>{
     maker=from
     try{return await post('enter',{card,rename:true,board:boardKey()})}finally{maker=''}
   }).catch(()=>({error:'offline'}))
   if(!error)sync()
   return error
 }
 state.card=card
 storeBowler(unpack(card),card.name);link();save()
 if(!await sync())return 'offline'
}
onRemember(list=>{
 const p=state.card&&list.find(p=>p.name.toLowerCase()===state.card.name.toLowerCase())
 if(!p||!p.look)return
 const now=pack({...p,name:state.card.name}),{at,...before}=state.card
 if(Object.keys(now).every(k=>JSON.stringify(now[k])===JSON.stringify(before[k])))return
 state.card={...now,at:Math.max(Date.now(),at+1)};save();sync()
})
onProgress(()=>{if(state.card)sync()})
// Another device's card, by the short code that device shows.
export const shareCard=()=>ask('move',{board:boardKey()})
export const claimCard=code=>next(async()=>{
 const found=await post('claim',{code,board:boardKey()})
 if(!found.secret)return found
 // The old card's name stays on this device as an ordinary bowler.
 Object.assign(state,{key:found.secret,card:null,claimed:false,parts:[],sent:'',out:[],friends:[],games:[]})
 adoptBoard(found.board);save()
 const {me}=await post('state')
 if(state.buzz)state.buzzed=''
 save()
 return me?{claimed:me.name}:{error:'offline'}
}).then(found=>{if(found.claimed)sync();return found},()=>({error:'offline'}))

// A frame bowled in a slow game. It waits here until the server has it.
export function sendRoll(roll){
 state.out.push(roll);save()
 return sync()
}

// Notifications.
const bytes=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0))
const apple=/iPad|iPhone|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
const installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches
// 'home' means an iPhone or iPad where only a Home Screen app may notify.
export function buzzState(){
 if(!isSecureContext||!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return apple&&!installed?'home':'none'
 if(Notification.permission==='denied')return 'blocked'
 return state.buzz&&Notification.permission==='granted'?'on':'off'
}
async function subscribe(fresh){
 const worker=await navigator.serviceWorker.register('sw.js'),key=bytes(state.push)
 await navigator.serviceWorker.ready
 let sub=await worker.pushManager.getSubscription()
 const used=sub?.options.applicationServerKey
 if(sub&&(fresh||used&&new Uint8Array(used).some((n,i)=>n!==key[i]))){await sub.unsubscribe();sub=null}
 return sub??await worker.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key})
}
// Browsers replace subscriptions now and then, so check on every visit.
async function refreshBuzz(){
 if(buzzState()!=='on')return
 try{
   // The server drops a sign-up once its push service refuses it.
   const lost=state.heard===false,sub=await subscribe(lost&&!!state.buzzed)
   if((lost||sub.endpoint!==state.buzzed)&&!(await post('buzz',{sub})).error){state.buzzed=sub.endpoint;save()}
 }catch{}
}
export async function setBuzz(on){
 if(!on){
   state.buzz=false;state.buzzed='';save()
   navigator.serviceWorker.getRegistration().then(w=>w?.pushManager.getSubscription()).then(s=>s?.unsubscribe()).catch(()=>{})
   return !(await ask('buzz',{sub:null})).error
 }
 if(await Notification.requestPermission()!=='granted')return false
 try{
   const sub=await subscribe(true)
   if((await ask('buzz',{sub})).error)return false
   state.buzz=true;state.buzzed=sub.endpoint;save()
   return true
 }catch{return false}
}
// Whether this device shares the alley with everyone else who is playing.
export function setLive(on){state.live=on;save()}
// Sends a notification to this device and gives back how that went.
export const testBuzz=()=>ask('test')
if(state.card){
 sync()
 for(const event of ['online','focus'])addEventListener(event,()=>sync())
}
