// Runs the TV broadcast: which camera is on, and how the bowler
// reacts while the ball rolls. The phone does the bowling, so the TV can cut away
// whenever nobody is changing the shot.
const waiting=[['behind',6.5],['front',3.8],['alley',4.5],['behind',6],['side',3.8],['behind',5],['bench',5],['alley',4]]
// Each roll is cut differently. The numbers are how far down the lane the ball
// is when the shot starts. The last shot stays on for the pins, and differs from
// the angle of the replay that follows.
const rolls=[
 [['behind',0],['chase',.2]],
 [['behind',0],['rail',.2],['rack',.72]],
 [['front',0],['toward',.2],['above',.76]],
 [['behind',0],['crane',.2],['above',.84]],
 [['side',0],['chase',.2],['deck',.8]],
 [['behind',0],['rail',.2],['deck',.78]]
]
const people=['behind','front','side','bench','alley']
const whole=waiting.reduce((sum,[,seconds])=>sum+seconds,0)

export function director(){
 let turn,touched=0,settled='',feeling,since=0
 // Returns the shot, whether the corner camera is on, and the mood on the lane.
 return ({now,key,roll,aim,busy,still,z,gate,gutter,cleared,dance})=>{
   if(key!==turn){turn=key;touched=now;feeling=null}
   // Go back to the aiming view while the phone is moving.
   if(aim!==settled||busy){
     if(aim!==settled&&now-touched>waiting[0][1]||busy)touched=now
     else touched=Math.max(touched,now-waiting[0][1]*.5)
     settled=aim
   }
   const mood=!busy?null:gutter?'Gutter':cleared?dance:z>gate+4?'idle':z>2.6?'Watch':null
   if(mood!==feeling){feeling=mood;since=now}
   let shot='behind'
   if(busy){
     const cuts=rolls[roll%rolls.length]
     for(const [name,from] of cuts)if(z/gate>=from)shot=name
     // The tracking shot cannot hold still, so stay with the bowler for longer.
     if(still&&shot==='chase'&&z<gate*.62)shot=cuts[0][0]
   }else{
     let t=(now-touched)%whole
     for(const [name,seconds] of waiting){shot=name;if(t<seconds)break;t-=seconds}
   }
   return {shot,inset:!people.includes(shot),mood,t:now-since}
 }
}
// Where the corner camera sits, in screen pixels from the top left.
export function corner(width,height,replay){
 const w=Math.round(Math.min(width*(width<height?.42:.27),height*.62)),h=Math.round(w*.72),gap=Math.round(Math.min(width,height)*.035)
 return {x:width-w-gap,y:height-h-Math.max(gap,replay?Math.ceil(height*.1):0),w,h}
}
