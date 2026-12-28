// Shows a notification when it is someone's turn in a slow game. It handles no
// requests, so the page always comes from the network. Offline play could be
// added here later with a `fetch` handler and a cache named after version.txt.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
const pages=()=>self.clients.matchAll({type:'window',includeUncontrolled:true})
self.addEventListener('push',e=>{
 let m={}
 try{m=e.data.json()}catch{}
 e.waitUntil((async()=>{
   // Shown before anything else, because Apple cancels sign-ups that are slow to
   // show one. Without a tag, because Safari may swap a tagged one in silently.
   const at=Date.now()
   await self.registration.showNotification(m.title||'Neon Lanes',{body:m.body||'Something happened in your game.',icon:'icons/ball-192.png',data:{game:m.game,tag:m.tag,at}})
   for(const n of await self.registration.getNotifications().catch(()=>[]))if(m.tag&&n.data?.tag===m.tag&&n.data.at!==at)n.close()
   for(const page of await pages())page.postMessage({changed:true})
   if(m.waiting)await self.navigator.setAppBadge?.(m.waiting).catch(()=>{})
 })())
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 const {game}=e.notification.data??{}
 e.waitUntil((async()=>{
   const [page]=await pages()
   if(page){page.postMessage({open:true,game});return page.focus()}
   return self.clients.openWindow('./?'+(game?'game='+game:'friends'))
 })())
})
