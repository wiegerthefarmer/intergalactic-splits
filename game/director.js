// Runs the TV broadcast: which camera is on, and how the bowler
// reacts while the ball rolls. The phone does the bowling, so the TV can cut away
// whenever nobody is changing the shot.
const waiting=[['behind',6.5],['front',3.8],['behind',6],['side',3.8],['behind',6],['bench',5]]
const whole=waiting.reduce((sum,[,seconds])=>sum+seconds,0)

export function director(){
 let turn,touched=0,settled='',feeling,since=0
 // Returns the shot, whether the corner camera is on, and the mood on the lane.
 return ({now,key,aim,busy,still,z,gate,gutter,down,total,full})=>{
   if(key!==turn){turn=key;touched=now;feeling=null}
   // Go back to the aiming view while the phone is moving.
   if(aim!==settled||busy){
     if(aim!==settled&&now-touched>waiting[0][1]||busy)touched=now
     else touched=Math.max(touched,now-waiting[0][1]*.5)
     settled=aim
   }
   const mood=!busy?null:gutter?'Gutter':z>gate&&down&&(down===total||down>=full*.8)?'Cheer':z>gate+4?'idle':z>2.6?'Watch':null
   if(mood!==feeling){feeling=mood;since=now}
   let shot='behind'
   if(busy){
     // A steady camera stays with the bowler, then cuts to the pins.
     if(still?z>gate*.62:z>=2.6)shot='chase'
   }else{
     let t=(now-touched)%whole
     for(const [name,seconds] of waiting){shot=name;if(t<seconds)break;t-=seconds}
   }
   return {shot,inset:shot==='chase',mood,t:now-since}
 }
}
// Where the corner camera sits, in screen pixels from the top left.
export function corner(width,height){
 const w=Math.round(Math.min(width*(width<height?.42:.27),height*.62)),h=Math.round(w*.72),gap=Math.round(Math.min(width,height)*.035)
 return {x:width-w-gap,y:height-h-gap,w,h}
}
