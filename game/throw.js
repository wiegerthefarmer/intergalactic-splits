// Nobody repeats a throw exactly. Each release strays a little from the chosen
// aim, spin and speed, so the same settings do not always topple the same pins.
export const steady={aim:0,spin:0,speed:1}
export const spread={aim:1.5,spin:3,speed:.015}

// A bell curve cut off at two standard deviations, so no throw goes wild.
function stray(){
 for(;;){
   const n=Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random())
   if(Math.abs(n)<=2)return n
 }
}
// Two hands put more on the ball than anyone can fully steer, so it strays further.
export const unruly=1.5
export function release({two}={}){
 const far=two?unruly:1
 return {aim:stray()*spread.aim*far,spin:stray()*spread.spin*far,speed:1+stray()*spread.speed}
}
