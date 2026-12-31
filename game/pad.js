// Game controllers. On the lane the left stick picks the spot, then after A the
// angle and the power. A flick of the right stick throws.
// In menus they move between the buttons on screen.
const dead=.18,trim=v=>Math.abs(v)<dead?0:(v-Math.sign(v)*dead)/(1-dead)
const usable=el=>!el.disabled&&el.offsetParent!==null&&getComputedStyle(el).visibility!=='hidden'
// Focus the nearest control in a direction.
export function step(menu,dx,dy){
 const all=[...menu.querySelectorAll('button,input,select')].filter(usable),now=document.activeElement
 if(!all.includes(now)){(all.find(e=>e.classList.contains('primary'))??all[0])?.focus();return}
 if(now.tagName==='SELECT'&&dx){now.selectedIndex=Math.max(0,Math.min(now.options.length-1,now.selectedIndex+dx));now.dispatchEvent(new Event('change'));return}
 if(now.type==='range'&&dx){dx>0?now.stepUp():now.stepDown();now.dispatchEvent(new Event('input',{bubbles:true}));return}
 const mid=e=>{const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]},[x,y]=mid(now)
 let best,least=1e9
 for(const e of all)if(e!==now){
   const [a,b]=mid(e),along=(a-x)*dx+(b-y)*dy,off=Math.abs((a-x)*dy)+Math.abs((b-y)*dx)
   if(along>4&&along+off*2.2<least){least=along+off*2.2;best=e}
 }
 if(best){best.focus();best.scrollIntoView({block:'nearest'})}
 // With nothing further that way, scroll what is left of the page into view.
 else if(dy)[...menu.querySelectorAll('*'),menu].find(e=>e.contains(now)&&e.scrollHeight>e.clientHeight+4&&/auto|scroll/.test(getComputedStyle(e).overflowY))?.scrollBy({top:dy*160,behavior:'smooth'})
}
export function controller(game){
 let held=[],repeat=0,swing=null,aiming=false,running=false,last=0
 function step2(on){aiming=on;swing=null;game.hint(on)}
 function poll(now){
   const pad=[...navigator.getGamepads?.()??[]].find(p=>p?.connected)
   if(!pad){running=false;document.body.classList.remove('pad');return}
   requestAnimationFrame(poll)
   const dt=Math.min(.05,(now-last)/1000);last=now
   if(document.hidden)return
   const down=pad.buttons.map(b=>b.pressed||b.value>.5),tap=i=>down[i]&&!held[i]
   const [lx,ly,rx,ry]=[0,1,2,3].map(i=>pad.axes[i]??0)
   const pressed=down.some((d,i)=>d&&!held[i])
   if((pressed||[lx,ly,rx,ry].some(v=>Math.abs(v)>.6))&&game.stirred()){held=down;repeat=now+500;return}
   if(pressed)game.used()
   const menu=game.menu()
   const lobby=menu?.id==='hall'&&game.strolling(),cabinet=menu?.id==='arcade'&&game.arcade()
   if(cabinet){
     // The stick and the D-pad drive the machine, and the other buttons play.
     swing=null;cabinet.steer(trim(lx),trim(ly));for(const [i,name] of [[0,'a'],[7,'a'],[2,'b'],[12,'up'],[13,'down'],[14,'left'],[15,'right']])if(down[i]!==!!held[i])cabinet.press(name,down[i])
     if(tap(1))game.back()
   }else if(lobby&&!lobby.picking()){
     swing=null;lobby.steer(trim(lx),trim(ly),trim(rx),trim(ry))
     if(tap(0))lobby.use();if(tap(2))lobby.eat();if(tap(3)||tap(8))lobby.flip();if(tap(9))lobby.pick();if(tap(1))game.back()
   }else if(menu){
     swing=null;if(lobby)lobby.steer(0,0,trim(rx),trim(ry))
     const dx=(down[15]||lx>.6?1:0)-(down[14]||lx<-.6?1:0),dy=(down[13]||ly>.6?1:0)-(down[12]||ly<-.6?1:0)
     if(!dx&&!dy)repeat=0
     else if(now>repeat){repeat=now+(repeat?170:380);step(menu,dy?0:dx,dy)}
     if(tap(0)){const el=document.activeElement;if(menu.contains(el)&&el.matches('button'))el.click();else step(menu,0,1)}
     menu.twist?.(trim(rx)*dt*4,trim(ry)*dt*4)
     if(tap(1))game.back()
   }else{
     if(tap(8))game.look()
     if(tap(9))game.pause()
     if(tap(1)){if(aiming&&game.ready())step2(false);else game.back()}
     if(game.looking()){game.turn(-trim(Math.abs(rx)>Math.abs(lx)?rx:lx)*dt*2.4,-trim(Math.abs(ry)>Math.abs(ly)?ry:ly)*dt*1.6)}
     else if(game.ready()){
       if(tap(0))step2(!aiming)
       if(!aiming){if(trim(lx))game.move(trim(lx)*dt*.9)}
       // One at a time, so setting the power does not nudge the angle.
       else if(Math.abs(lx)>=Math.abs(ly)){if(trim(lx))game.aim(trim(lx)*dt*45)}
       else if(trim(ly))game.pace(-trim(ly)*dt*5)
       const bend=(down[5]?1:0)-(down[4]?1:0);if(bend)game.hook(bend*dt*70)
       if(tap(2))game.rails();if(tap(3))game.style();if(tap(11))game.person()
       const loft=pad.buttons[6]?.value??0,whirl=down[7]
       // Pull the right stick back, then flick it forward like a swipe.
       if(ry>.55){swing={points:[],from:0};game.pull(Math.min(1,ry),loft)}
       else if(swing){
         if(!swing.from&&ry<.4)swing.from=now
         if(swing.from){
           const y=Math.max(1,(1-ry)*150),end=swing.points.at(-1)
           if(!end||y>end.y+3)swing.points.push({x:rx*105,y})
           if(ry<-.55)swing.top??=now
           if(swing.top&&(now-swing.top>45||ry>-.5)){
             const first=swing.points[0]
             const points=[{x:0,y:0},...swing.points.map(p=>({x:p.x-first.x,y:p.y-first.y})).filter(p=>p.y>0)]
             swing=null
             if(points.length>1){step2(false);game.fling(points,loft,whirl)}
           }else if(now-swing.from>700){swing=null;game.pull(0,0)}
         }
       }
     }else swing=null
   }
   held=down
 }
 const start=()=>{if(!running){running=true;last=performance.now();document.body.classList.add('pad');game.plugged();requestAnimationFrame(poll)}}
 addEventListener('gamepadconnected',start)
 if([...navigator.getGamepads?.()??[]].some(Boolean))start()
}
