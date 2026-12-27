// Game controllers. On the lane the sticks and buttons set up and throw a shot.
// In menus they move between the buttons on screen.
const dead=.18,trim=v=>Math.abs(v)<dead?0:(v-Math.sign(v)*dead)/(1-dead)
const usable=el=>!el.disabled&&el.offsetParent!==null&&getComputedStyle(el).visibility!=='hidden'
// Focus the nearest control in a direction.
function step(menu,dx,dy){
 const all=[...menu.querySelectorAll('button,input,select')].filter(usable),now=document.activeElement
 if(!all.includes(now)){(all.find(e=>e.classList.contains('primary'))??all[0])?.focus();return}
 if(now.tagName==='SELECT'&&dx){now.selectedIndex=Math.max(0,Math.min(now.options.length-1,now.selectedIndex+dx));now.dispatchEvent(new Event('change'));return}
 const mid=e=>{const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},[x,y]=mid(now)
 let best,least=1e9
 for(const e of all)if(e!==now){
   const [a,b]=mid(e),along=(a-x)*dx+(b-y)*dy,off=Math.abs((a-x)*dy)+Math.abs((b-y)*dx)
   if(along>4&&along+off*2.2<least){least=along+off*2.2;best=e}
 }
 if(best){best.focus();best.scrollIntoView({block:'nearest'})}
}
export function controller(game){
 let held=[],repeat=0,swing=null,running=false,last=0
 function poll(now){
   const pad=[...navigator.getGamepads?.()??[]].find(p=>p?.connected)
   if(!pad){running=false;document.body.classList.remove('pad');return}
   requestAnimationFrame(poll)
   const dt=Math.min(.05,(now-last)/1000);last=now
   if(document.hidden)return
   const down=pad.buttons.map(b=>b.pressed||b.value>.5),tap=i=>down[i]&&!held[i]
   const [lx,ly,rx,ry]=[0,1,2,3].map(i=>pad.axes[i]??0)
   if(down.some((d,i)=>d&&!held[i]))game.used()
   const menu=game.menu()
   if(menu){
     swing=null
     const dx=(down[15]||lx>.6?1:0)-(down[14]||lx<-.6?1:0),dy=(down[13]||ly>.6?1:0)-(down[12]||ly<-.6?1:0)
     if(!dx&&!dy)repeat=0
     else if(now>repeat){repeat=now+(repeat?170:380);step(menu,dy?0:dx,dy)}
     if(tap(0)){const el=document.activeElement;if(menu.contains(el)&&el.matches('button'))el.click();else step(menu,0,1)}
     if(tap(1))game.back()
   }else{
     if(tap(8))game.look()
     if(tap(9))game.pause()
     if(tap(1))game.back()
     if(game.looking()){game.turn(-trim(Math.abs(rx)>Math.abs(lx)?rx:lx)*dt*2.4,-trim(Math.abs(ry)>Math.abs(ly)?ry:ly)*dt*1.6)}
     else if(game.ready()){
       // The left stick does one thing at a time: sideways moves the ball, and
       // up or down turns the angle right or left.
       if(Math.abs(lx)>=Math.abs(ly)){if(trim(lx))game.move(trim(lx)*dt*.9)}
       else if(trim(ly))game.aim(-trim(ly)*dt*45)
       const bend=(down[5]?1:0)-(down[4]?1:0);if(bend)game.hook(bend*dt*70)
       const pace=(down[12]?1:0)-(down[13]?1:0);if(pace)game.pace(pace*dt*4)
       if(tap(2))game.rails();if(tap(3))game.style()
       const loft=pad.buttons[6]?.value??0,whirl=down[7]
       if(tap(0)){game.throwNow(loft,whirl);swing=null}
       // Pull the right stick back, then flick it forward like a swipe.
       else if(ry>.55){swing={points:[],from:0};game.pull(Math.min(1,ry),loft)}
       else if(swing){
         if(!swing.from&&ry<.4)swing.from=now
         if(swing.from){
           const y=Math.max(1,(1-ry)*150),end=swing.points.at(-1)
           if(!end||y>end.y+3)swing.points.push({x:rx*105,y})
           if(ry<-.55)swing.top??=now
           if(swing.top&&(now-swing.top>45||ry>-.5)){
             // A fast flick reaches the top in about 50 ms.
             const time=swing.top-swing.from,first=swing.points[0]
             const points=[{x:0,y:0},...swing.points.map(p=>({x:p.x-first.x,y:p.y-first.y})).filter(p=>p.y>0)]
             swing=null
             if(points.length>1)game.fling(points,Math.max(0,Math.min(1,1.15-time/300)),loft,whirl)
           }else if(now-swing.from>700){swing=null;game.pull(0,0)}
         }
       }
     }else swing=null
   }
   held=down
 }
 const start=()=>{if(!running){running=true;last=performance.now();document.body.classList.add('pad');requestAnimationFrame(poll)}}
 addEventListener('gamepadconnected',start)
 if([...navigator.getGamepads?.()??[]].some(Boolean))start()
}
