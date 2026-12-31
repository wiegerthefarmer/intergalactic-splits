// Watches how long each picture takes and asks for lighter ones on a device that falls
// behind. The beams of the black light go first, then pixels, then scenery. If fewer
// pixels do not help, something else is holding the picture back, so everything comes
// back and it tries again later, waiting twice as long after every failure.
// `apply(tier,beams)` changes the picture, and `black()` says whether there are beams.
export function governor({last,apply,black=()=>false}){
 const usual=16,late=25,patience=2500
 let tier=0,beams=true,fixed=false,pace=usual,slow=0,tried=null,before=0,rest=0,wait=30000
 const change=()=>apply(tier,beams)
 return {
   get tier(){return tier},
   set(n){tier=n;fixed=true;change()},
   // Call for every picture. `full` says that they are meant to follow each other at once:
   // while a bowler lines up the game only draws every other one.
   frame(now,full=true){
     const gap=now-before;before=now
     // Past a second the page was hidden, not slow.
     if(fixed||!full||gap<4||gap>1000||now<rest)return
     const dt=Math.min(250,gap)
     pace+=(dt-pace)*(1-Math.exp(-dt/400))
     if(pace<=late){slow=0;if(pace<20)tried=null;return}
     slow+=dt
     if(slow<patience)return
     slow=0
     if(tried!==null&&pace>tried*.92){
       tier--;if(!tier)beams=true
       tried=null;pace=usual;rest=now+wait;wait=Math.min(wait*2,960000)
     }else if(black()&&beams)beams=false
     else if(tier<last){tried=pace;tier++}
     else return
     change()
   }
 }
}
