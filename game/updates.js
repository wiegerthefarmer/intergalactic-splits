// Keeps a copy of the game on the device, so it opens without a connection.
if(isSecureContext&&/^https?:$/.test(location.protocol))setTimeout(()=>navigator.serviceWorker?.register('sw.js').catch(()=>{}),3000)
// A shortcut can reopen a suspended tab long after its HTML cache expires.
export function watchBuild(title){
 const build=document.querySelector('meta[name=game-build]').content
 let checking=false
 const idle=()=>title.open&&!document.hidden&&!document.querySelector('dialog[open]:not(#intro)')&&!document.querySelector('#bigScreen').disabled
 async function check(){
   if(checking||!idle()||!/^https?:$/.test(location.protocol))return
   checking=true
   try{
     const response=await fetch('./version.txt?t='+Date.now(),{cache:'no-store',signal:AbortSignal.timeout?.(8000)})
     if(!response.ok)return
     const latest=(await response.text()).trim()
     if(!/^[a-f0-9]{16}$/.test(latest)||latest===build||!idle())return
     const url=new URL(location.href)
     // The version marker can reach the CDN before the HTML. Avoid reload loops.
     if(url.searchParams.get('v')===latest)return
     url.searchParams.set('v',latest)
     location.replace(url)
   }catch{
     // The current game still works offline.
   }finally{checking=false}
 }
 for(const event of ['pageshow','focus','online'])window.addEventListener(event,check)
 document.addEventListener('visibilitychange',check)
 return check
}
