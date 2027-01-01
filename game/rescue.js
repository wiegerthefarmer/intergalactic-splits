// A browser can take the graphics away from a page, for example when the computer runs short
// of memory. The picture then stands still for good. Usually it comes back by itself. If it
// does not, this says so, and offers to load the page again. The game in progress is kept.
const patience=2500
export function rescue(canvas){
 const box=document.querySelector('#rescue');let waiting
 document.querySelector('#rescueGo').onclick=()=>location.reload()
 canvas.addEventListener('webglcontextlost',e=>{
   e.preventDefault()
   clearTimeout(waiting);waiting=setTimeout(()=>{if(!box.open)box.showModal()},patience)
 })
 canvas.addEventListener('webglcontextrestored',()=>{clearTimeout(waiting);if(box.open)box.close()})
}
