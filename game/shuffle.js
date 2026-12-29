// The order of a shuffled jukebox. Every song comes by once before any of them
// comes by again, and a song that was picked by hand counts too.
export function shuffler(size,random=Math.random){
 const all=Array.from({length:size},(_,i)=>i),trail=[]
 let left=[...all]
 return {
  // Call for every song that starts, however it was chosen.
  played(i){left=left.filter(n=>n!==i);if(trail.at(-1)!==i)trail.push(i);if(trail.length>size)trail.shift()},
  next(){
   if(!left.length)left=[...all]
   // A new round does not start with the song that just ended.
   const pool=left.length>1?left.filter(i=>i!==trail.at(-1)):left
   return pool[Math.floor(random()*pool.length)]
  },
  // The song before this one, or nothing at the start.
  back(){if(trail.length<2)return;trail.pop();return trail.at(-1)}
 }
}
