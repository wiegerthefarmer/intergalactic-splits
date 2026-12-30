// Music and voices are files next to the page in game/audio, so that the game opens
// before they arrive. A copy of the page on its own gets them from the live game.
const home=location.protocol==='file:'?'https://wiegerthefarmer.github.io/intergalactic-splits/':document.baseURI
const pending=new Map()
// The build puts in a mark that changes with the sounds.
const mark=typeof SOUNDS==='undefined'?'':'?v='+SOUNDS
export function sound(path){
 if(!pending.has(path)){
   const asked=fetch(new URL('game/audio/'+path+mark,home)).then(r=>{if(!r.ok)throw Error(path);return r.arrayBuffer()})
   pending.set(path,asked)
   // It can be asked for again, from the browser's own cache or after a lost connection.
   asked.catch(()=>{}).finally(()=>pending.delete(path))
 }
 return pending.get(path).then(data=>data.slice(0))
}
