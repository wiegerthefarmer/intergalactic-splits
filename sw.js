// Keeps a copy of the game for when there is no connection, and shows a
// notification when it is someone's turn in a slow game.
const shelf='neon-lanes',front=new URL('./',self.location).href
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(Promise.all([self.clients.claim(),stock().catch(()=>{})])))
// The page that is open now came from the browser's own cache a moment ago.
async function stock(){
 if(await caches.match(front))return
 const reply=await fetch(front)
 if(reply.status===200)await keep(front,reply)
}
// Only the newest copy of a file is kept. The mark after the ? tells them apart.
async function keep(key,reply){
 const cache=await caches.open(shelf),{pathname}=new URL(key)
 for(const old of await cache.keys())if(new URL(old.url).pathname===pathname&&old.url!==key)await cache.delete(old)
 await cache.put(key,reply)
}
// The network comes first, so nobody is left on an old version. The copy steps in
// without a connection, or when nothing has arrived after a while.
async function fresh(e,key,patience){
 const gone=new AbortController(),timer=setTimeout(()=>gone.abort(),patience)
 try{
   const reply=await fetch(e.request,{signal:gone.signal})
   clearTimeout(timer)
   if(reply.status===200)e.waitUntil(keep(key,reply.clone()).catch(()=>{}))
   return reply
 }catch{
   clearTimeout(timer)
   return await caches.match(key)??fetch(e.request)
 }
}
async function kept(e,key){
 const copy=await caches.match(key)
 if(copy)return copy
 const reply=await fetch(e.request)
 if(reply.status===200)e.waitUntil(keep(key,reply.clone()).catch(()=>{}))
 return reply
}
self.addEventListener('fetch',e=>{
 const {request}=e,url=new URL(request.url)
 if(request.method!=='GET'||!url.href.startsWith(front))return
 const path=url.pathname.slice(new URL(front).pathname.length)
 if(request.mode==='navigate'&&['','index.html'].includes(path))e.respondWith(fresh(e,front,8000))
 else if(/^(icons\/|manifest)/.test(path))e.respondWith(fresh(e,request.url,8000))
 // Sounds carry a mark that changes with them. Jukebox songs are too big to keep.
 else if(path.startsWith('game/audio/')&&url.searchParams.has('v'))e.respondWith(kept(e,request.url))
})
self.addEventListener('push',e=>{
 let m={}
 try{m=e.data.json()}catch{}
 e.waitUntil((async()=>{
   // Shown before anything else, because Apple cancels sign-ups that are slow to
   // show one. Without a tag, because Safari may swap a tagged one in silently.
   const at=Date.now()
   await self.registration.showNotification(m.title||'Intergalactic Splits',{body:m.body||'Something happened in your game.',icon:'icons/ball-192.png',data:{game:m.game,duel:m.duel,tag:m.tag,at}})
   for(const n of await self.registration.getNotifications().catch(()=>[]))if(m.tag&&n.data?.tag===m.tag&&n.data.at!==at)n.close()
   for(const page of await pages())page.postMessage({changed:true})
   if(m.waiting)await self.navigator.setAppBadge?.(m.waiting).catch(()=>{})
 })())
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 const {game,duel}=e.notification.data??{}
 e.waitUntil((async()=>{
   const [page]=await pages()
   if(page){page.postMessage({open:true,game,duel});return page.focus()}
   return self.clients.openWindow('./?'+(duel?'duel='+duel:game?'game='+game:'friends'))
 })())
})
