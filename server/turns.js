// Whose turn it is in a slow game, worked out from its rolls. The game does
// the same with `replayRolls`, so a change to one needs the other.
export function follow(rolls,players,mode){
 const frames=players.map(()=>[[]]),n=players.length,by=[]
 let current=0,played=0,over=false
 const out=p=>players[p].quit!==undefined&&players[p].quit<=played
 function pass(){
   for(let k=1;k<=n;k++){
     const i=(current+k)%n,wraps=current+k>=n
     if(out(i))continue
     if(frames[current].length+(wraps?1:0)>10)break
     if(wraps)frames.forEach((f,j)=>{if(!out(j))f.push([])})
     current=i;return
   }
   over=true
 }
 const skip=()=>{while(!over&&out(current))pass()}
 skip()
 for(const roll of rolls){
   if(over)break
   const card=frames[current],f=card.at(-1),full=mode.pins(card.length)
   f.push(roll.n);by.push(current);played++
   if(card.length<10?mode.single||f.length===2||roll.n===full:mode.single||f.length===3||f.length===2&&f[0]+f[1]<full)pass()
   skip()
 }
 let left=mode.pins(frames[current].length)
 const full=left
 for(const n of frames[current].at(-1)){left-=n;if(!left)left=full}
 return {by,frames,current,over,frame:frames[current].length,left}
}
