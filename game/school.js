// The techniques page: every throw with a moving demo of the hand and the lane.
import {lessons,shot,route,film,swipePoints} from './lessons.js'
import {freshRack} from './physics.js'
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion: reduce)')
const tall=320,aqua='#32e1d6',gold='#ffb443'
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=q=>q*q*(3-2*q)
let way=0,hand=1,paused=false,cards=[],running=false,last=0,onclose
// The pins get more room than the long bare lane, so both fit on a card.
const depth=(()=>{
 const steps=[0]
 for(let z=0;z<16.4;z+=.05)steps.push(steps.at(-1)+(.3+.7*ease(clamp((z-11)/2.4,0,1))))
 const all=steps.at(-1)
 return z=>{const i=clamp(z/.05,0,steps.length-1.001),n=Math.floor(i);return (steps[n]+(steps[n+1]-steps[n])*(i-n))/all}
})()
function words(text){
 const [inward,outward]=hand>0?['left','right']:['right','left'],key=side=>side==='left'?'A':'D'
 return text.replace('{inKey}',key(inward)).replace('{outKey}',key(outward)).replace('{inBumper}','the '+inward+' bumper').replace('{outBumper}','the '+outward+' bumper').replaceAll('{in}',inward).replaceAll('{out}',outward)
}
// What happens when: slide into place, set the angle, throw, then watch it roll.
function plan(lesson){
 const parts=[],add=(what,length)=>parts.push({what,from:parts.at(-1)?.to??.5,to:(parts.at(-1)?.to??.5)+length})
 if(lesson.first)add('first',.8)
 if(lesson.setup&&lesson.place)add('place',1.1)
 if(lesson.setup&&lesson.angle&&way===1)add('aimMode',.65)
 if(lesson.setup&&lesson.angle)add('angle',1.1)
 if(lesson.pair&&way===2)add('power',1.6)
 if(lesson.swipe){
   if(lesson.loft&&way===0)add('pull',.9)
   add('swipe',lesson.pair?1.5:way===1?.55*lesson.keys.length+.2:1.1)
 }
 return parts
}
function line(c,points,width,color){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y)
 c.lineWidth=width;c.strokeStyle=color;c.stroke()
}
function dot(c,x,y,r,color){c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fillStyle=color;c.fill()}
function label(c,text,x,y,color='#cec9ee',size=12){c.font='700 '+size+'px bar';c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;c.fillText(text,x,y)}
function bowl(c,x,y,r){
 const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r)
 g.addColorStop(0,'#fff');g.addColorStop(.3,'#ff58ad');g.addColorStop(1,'#6b1173');dot(c,x,y,r,g)
}
const trail=(c,points)=>{line(c,points,9,'#a63cff55');line(c,points,4,'#38e8f2');line(c,points,1.4,'#fff')}
function finger(c,x,y,down){dot(c,x,y,15,down?'#ffffff40':'#ffffff18');dot(c,x,y,9,down?'#fff':'#ffffff80')}
function key(c,name,x,y,lit,w=name.length>1?66:40){
 c.beginPath();c.roundRect(x-w/2,y-18,w,36,9)
 c.fillStyle=lit?aqua:'#ffffff14';c.fill();c.lineWidth=1.5;c.strokeStyle=lit?aqua:'#ffffff45';c.stroke()
 label(c,name,x,y+1,lit?'#101027':'#fff',15)
}
// Draw one card at time t. Returns the time it wants to end.
function paint(card,t){
 const {c,lesson,w}=card,parts=plan(lesson),at=what=>{const p=parts.find(p=>p.what===what);return p?clamp((t-p.from)/(p.to-p.from),0,1):null}
 const doing=what=>parts.some(p=>p.what===what&&t>=p.from&&t<p.to)
 c.clearRect(0,0,w,tall);c.lineCap=c.lineJoin='round'
 const placed=ease(at('place')??1),angled=ease(at('angle')??1),s=shot(lesson,hand)
 const side=Math.round(w*.5),now={...lesson,place:(lesson.place??0)*placed,angle:(lesson.angle??0)*angled}
 if(way===0)phone(c,side,lesson,now,at,doing)
 else if(way===1)keyboard(c,side,lesson,at,doing)
 else gamepad(c,side,lesson,at,doing)
 // The lane, seen from above.
 const mid=side+(w-side)/2,ux=Math.min(56,(w-side-22)/2.5),top=12,foot=tall-34
 const px=x=>mid+x*ux,py=z=>foot-depth(z)*(foot-top)
 c.fillStyle='#080617';c.fillRect(px(-1.25),top,2.5*ux,foot-top+22)
 const wood=c.createLinearGradient(0,top,0,foot);wood.addColorStop(0,'#75479f');wood.addColorStop(.35,'#4a2f86');wood.addColorStop(1,'#33246a')
 c.fillStyle=wood;c.fillRect(px(-1),top,2*ux,foot-top+22)
 for(let i=-3;i<=3;i++)line(c,[[px(i/4),top],[px(i/4),foot+22]],1,'#ffffff12')
 line(c,[[px(-1),foot],[px(1),foot]],2,'#ff4f9a')
 for(let i=-2;i<=2;i++)dot(c,px(i*.33),py(4.6-Math.abs(i)*.5),2.2,'#ffb44399')
 if(lesson.bumpers){const on=(at('first')??1)>.5;for(const n of [-1,1])line(c,[[px(n*1.06),top],[px(n*1.06),foot]],5,on?aqua:'#ffffff20')}
 const start=parts.at(-1).to
 if(lesson.pair){
   lesson.pair.forEach((power,i)=>{
     const one={...lesson,power,place:i?.15:.9},path=route(one,hand),v=shot(one,hand).pace*.895,z=Math.min(13.2,Math.max(0,t-start)*v)
     const points=[];for(let d=0;d<=z;d+=.2)points.push([px(path(d)),py(d)])
     if(points.length>1){line(c,points,7,i?'#ffb44340':'#32e1d640');line(c,points,3,i?gold:aqua)}
     bowl(c,px(path(z)),py(z),.185*ux)
   })
   for(const p of freshRack())dot(c,px(p.x),py(p.z),.1*ux,'#ffffffb0')
   label(c,'Fast',px(.7*hand),foot+20,aqua);label(c,'Slow',px(.12*hand),foot+20,gold)
   return start+3.2
 }
 const path=route(now,hand)
 const frames=card.film?.frames??[],turn=lesson.swipe?Math.floor((t-start)*60):-1
 const f=turn>=0?frames[Math.min(turn,frames.length-1)]:null
 for(let z=.4;z<13.2;z+=.62)dot(c,px(path(z)),py(z),1.7,f?'#ffffff30':'#ffffffc0')
 if(!f){const a=path(13.2),y=py(13.2);c.beginPath();c.moveTo(px(a),y-8);c.lineTo(px(a)-6,y+3);c.lineTo(px(a)+6,y+3);c.fillStyle='#fff';c.fill()}
 const pins=f?.pins??frames[0]?.pins??freshRack()
 if(f){
   const done=frames.slice(0,turn+1).filter(p=>!p.gone&&p.z<16),flying=done.filter(p=>p.lift>.01),rolling=done.filter(p=>p.lift<=.01&&(!s.loft||p.z>1))
   const dots=list=>list.map(p=>[px(p.x),py(p.z)])
   if(flying.length>1){c.setLineDash([2,7]);line(c,dots(flying),3,gold);c.setLineDash([])}
   if(rolling.length>1)trail(c,dots(rolling))
 }
 for(const p of pins){
   if(p.gone)continue
   const x=px(p.x),y=py(p.z),lean=Math.hypot(p.dx??0,p.dz??0)
   if(lean<.35){dot(c,x,y,.13*ux,'#150b2f70');dot(c,x,y,.115*ux,'#fff');dot(c,x,y,.05*ux,'#ff4f7b')}
   else{line(c,[[x-p.dx*.22*ux,y+p.dz*.2*ux],[x+p.dx*.34*ux,y-p.dz*.3*ux]],.13*ux,'#ffffffb8');dot(c,x+p.dx*.3*ux,y-p.dz*.27*ux,.045*ux,'#ff4f7b')}
 }
 if(!f?.gone){
   const x=px(f?.x??path(0)),y=py(f?.z??0),up=f?.lift??0
   if(up)dot(c,x,y,.19*ux,'#0007')
   bowl(c,x,y-up*ux*.5,.185*ux*(1+up*.45))
   if(f&&s.whirl){c.save();c.translate(x,y);c.rotate(t*14*s.whirl);c.beginPath();c.arc(0,0,.27*ux,0,4.2);c.lineWidth=2;c.strokeStyle=gold;c.stroke();c.restore()}
 }
 if(!lesson.swipe)return start+1
 // Let slow devices finish working out the throw before it starts over.
 if(!card.film?.done)return Infinity
 return start+frames.length/60+.9
}
// A phone, with the finger that makes the throw.
function phone(c,side,lesson,now,at,doing){
 const mid=side/2,half=Math.min(66,side/2-8),top=12,foot=tall-12,foul=tall*.56,ball=tall*.73
 c.beginPath();c.roundRect(mid-half,top,half*2,foot-top,17);c.fillStyle='#0c0922';c.fill();c.lineWidth=2;c.strokeStyle='#ffffff40';c.stroke()
 c.save();c.clip()
 c.beginPath();c.moveTo(mid-12,top+26);c.lineTo(mid+12,top+26);c.lineTo(mid+half*1.3,foot);c.lineTo(mid-half*1.3,foot);c.fillStyle='#3a2874';c.fill()
 const wide=y=>12+(half*1.3-12)*(y-top-26)/(foot-top-26)
 line(c,[[mid-wide(foul),foul],[mid+wide(foul),foul]],2,'#ff4f9a')
 const path=route(now,hand),reach=wide(ball)*.8,bx=mid+path(0)*reach*.8
 if(!lesson.pair)for(let z=.6;z<14;z+=.7){const y=ball+(top+32-ball)*(1-1/(1+z*.32))/(1-1/(1+14*.32));dot(c,mid+path(z)*wide(y)*.8,y,1.4,'#ffffffa0')}
 const pull=at('pull'),swipe=at('swipe')??0,low=pull===null?0:ease(pull)*40
 if(!lesson.pair)bowl(c,bx,ball+(swipe>0?0:low),17)
 c.restore()
 if(lesson.first){
   const name=lesson.granny?'Granny':lesson.two?'2 hands':'Bumpers',on=at('first')>.5,y=foot-20
   c.beginPath();c.roundRect(mid-36,y-12,72,24,12);c.fillStyle=on?aqua:'#24213e';c.fill();label(c,name,mid,y+1,on?'#101027':'#fff')
   if(doing('first'))finger(c,mid+16,y+4,on)
 }
 if(doing('place')){finger(c,bx,ball,true);return}
 if(doing('angle')){const q=ease(at('angle'))-.5;finger(c,mid+q*(lesson.angle??0)/100*hand*70,foul-44,true);return}
 if(!lesson.swipe){finger(c,lesson.place?bx:mid+(lesson.angle??0)/200*hand*70,lesson.place?ball:foul-44,false);return}
 if(doing('pull')){line(c,[[bx,ball],[bx,ball+low]],4,gold);finger(c,bx,ball+low,true);label(c,'LOFT '+Math.round(at('pull')*100)+'%',mid,foul+16,gold,14);return}
 const points=swipePoints(lesson,hand),size=.5,trace=(q,x,color)=>{
   const shown=points.slice(0,Math.max(1,Math.round(q*60)+1)).map(p=>[x+p.x*size,ball+low-p.y*(size+low/300)])
   if(shown.length>1){if(color){line(c,shown,8,color+'50');line(c,shown,3.5,color)}else trail(c,shown)}
   return shown.at(-1)
 }
 if(lesson.pair){
   const fast=mid+38*hand,slow=mid+2*hand
   bowl(c,fast,ball,14);bowl(c,slow,ball,14)
   const a=trace(clamp(swipe*4,0,1),fast,aqua),b=trace(swipe,slow,gold)
   finger(c,...a,swipe>0&&swipe<.25);finger(c,...b,swipe>0&&swipe<1)
   return
 }
 finger(c,...trace(swipe,bx),swipe>0&&swipe<1)
}
// The keys to press, lighting up in order.
function keyboard(c,side,lesson,at,doing){
 const arrow=v=>v*hand>0?'→':'←',rows=[]
 if(lesson.first)rows.push([[lesson.first],at('first')])
 if(lesson.setup&&lesson.place)rows.push([[arrow(lesson.place)],at('place')])
 if(lesson.setup&&lesson.angle)rows.push([['Enter'],at('aimMode')],[[arrow(lesson.angle)],at('angle')])
 const swipe=at('swipe')
 lesson.keys?.forEach((name,i,all)=>rows.push([[words(name)],swipe===null?null:clamp(swipe*all.length-i,0,1)]))
 const step=Math.min(62,(tall-40)/rows.length),y0=tall/2-step*(rows.length-1)/2
 rows.forEach(([names,q],i)=>{
   const y=y0+i*step,lit=q>0&&q<1
   if(i)line(c,[[side/2,y-step/2-3],[side/2,y-step/2+3]],2,'#ffffff50')
   if(names.length>1){key(c,names[0],side/2-26,y,lit,60);key(c,names[1],side/2+32,y,lit,40)}
   else key(c,names[0],side/2,y,lit)
 })
}
function gamepad(c,side,lesson,at,doing){
 const mid=side/2,y=tall/2+8,r=Math.min(54,side/2-16)
 const button=(text,lit)=>{c.font='700 13px bar';const w=c.measureText(text).width+24;c.beginPath();c.roundRect(mid-w/2,34,w,30,15);c.fillStyle=lit?aqua:'#ffffff14';c.fill();label(c,text,mid,50,lit?'#101027':'#fff',13)}
 const ring=name=>{dot(c,mid,y,r,'#ffffff10');c.beginPath();c.arc(mid,y,r,0,7);c.lineWidth=2;c.strokeStyle='#ffffff45';c.stroke();label(c,name,mid,y+r+24,'#fff',14)}
 const stick=(x,h)=>{dot(c,mid+x,y+h,19,'#0008');dot(c,mid+x,y+h,17,aqua);dot(c,mid+x,y+h,11,'#1b8f8c')}
 const setting=['angle','power'].find(doing)
 if(setting)button('Press A',at(setting)<.35)
 else if(lesson.pad)button('Press '+lesson.pad,at('first')>0&&at('first')<1)
 if(lesson.hold)button('Hold '+lesson.hold.toLowerCase(),at('swipe')>0&&at('swipe')<1)
 const still=!lesson.swipe
 if(doing('place')||still&&lesson.place){ring('Left stick');stick(doing('place')?Math.sin(Math.PI*at('place'))*Math.sign(lesson.place)*hand*(r-14):0,0);return}
 if(doing('angle')||still){ring('Left stick');stick(doing('angle')?Math.sin(Math.PI*at('angle'))*Math.sign(lesson.angle)*hand*(r-14):0,0);return}
 if(doing('power')){ring('Left stick');stick(0,-Math.sin(2*Math.PI*at('power'))*(r-14));return}
 ring('Right stick')
 const flick=q=>{
   // Pull back for the first half, then flick forward along the shape.
   const back=ease(clamp(q/.45,0,1)),go=clamp((q-.5)/.3,0,1),points=swipePoints(lesson.hold==='Right trigger'?{}:lesson,hand)
   const spot=p=>[p.x/300*r*2.2,(r-12)*(1-2*p.y/300)]
   if(q<=.5){stick(0,back*(r-12));return}
   const shown=points.slice(0,Math.round(go*60)+1).map(p=>{const [x,h]=spot(p);return [mid+x,y+h]})
   if(shown.length>1)trail(c,shown)
   if(q<.95){const [x,h]=shown.at(-1);stick(x-mid,h-y)}else stick(0,0)
 }
 flick(at('swipe')??0)
}
function tick(now){
 if(!running)return
 requestAnimationFrame(tick)
 const dt=Math.min(.05,(now-last)/1000);last=now
 const seen=cards.filter(card=>card.seen&&fit(card))
 // Work out the throws ahead of time, a few milliseconds per frame.
 const deadline=performance.now()+5
 for(const card of seen){
   if(!card.lesson.swipe||card.lesson.pair||card.film.done)continue
   while(!card.film.done&&performance.now()<deadline)card.film.done=card.film.reel.next().done
   break
 }
 for(const card of seen){
   const frozen=calm.matches||paused
   if(frozen&&!card.stale)continue
   card.stale=frozen&&card.film&&!card.film.done
   if(calm.matches)card.t=99
   else if(!paused)card.t+=dt
   if(card.t>=paint(card,card.t)&&!frozen)card.t=0
 }
}
function fit(card){
 const w=Math.round(card.canvas.clientWidth),d=Math.min(2,devicePixelRatio)
 if(!w)return false
 if(card.w!==w){card.w=w;card.canvas.width=w*d;card.canvas.height=tall*d;card.stale=true}
 card.c.setTransform(d,0,0,d,0,0)
 return true
}
let watcher
function build(){
 watcher?.disconnect()
 watcher=new IntersectionObserver(list=>{for(const e of list){const card=cards.find(k=>k.canvas===e.target);if(card)card.seen=e.isIntersecting}},{root:$('#school')})
 cards=[]
 let grid
 const list=$('#lessons');list.replaceChildren()
 for(const lesson of lessons){
   if(lesson.group){
     const head=document.createElement('div');head.className='chapter'
     const h=document.createElement('h3'),p=document.createElement('p');h.textContent=lesson.group;p.textContent=lesson.about
     grid=document.createElement('div');grid.className='lessonGrid';head.append(h,p);list.append(head,grid);continue
   }
   const box=document.createElement('article'),canvas=document.createElement('canvas'),h=document.createElement('h4'),when=document.createElement('p'),how=document.createElement('p')
   canvas.setAttribute('aria-hidden','true');h.textContent=lesson.name;when.textContent=lesson.when;how.className='how'
   box.append(canvas,h,when,how);grid.append(box)
   const card={lesson,canvas,how,c:canvas.getContext('2d'),t:0,w:0,seen:false,stale:true}
   cards.push(card);watcher.observe(canvas)
 }
 retell()
}
// The controls or the hand changed, so tell it again from the start.
function retell(){
 Array.from($('#controlTips').children).forEach((tip,i)=>tip.hidden=i!==way)
 for(const card of cards){
   card.how.textContent=words(card.lesson.does[way]);card.t=0;card.stale=true
   const frames=[];card.film={frames,reel:film(card.lesson,hand,frames),done:false}
   // The first frame sets the pins.
   if(card.lesson.swipe)card.film.reel.next()
 }
 $('#ways').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===way)))
 $('#hands').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(hand===(i?1:-1))))
}
$('#ways').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{way=i;retell()})
$('#hands').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{hand=i?1:-1;retell()})
$('#still').onclick=()=>{paused=!paused;$('#still').textContent=paused?'Play demos':'Pause demos'}
$('#schoolClose').onclick=()=>$('#school').close()
$('#school').onclose=()=>{running=false;watcher?.disconnect();cards=[];$('#lessons').replaceChildren();onclose?.()}
export const schoolOpen=()=>$('#school').open
// Opens on the way this person is playing right now.
export function openSchool(throwing,done){
 hand=throwing<0?-1:1;onclose=done
 way=document.body.classList.contains('pad')?2:document.body.classList.contains('keyboard')?1:0
 $('#still').hidden=calm.matches
 $('#school').showModal();build();$('#school').scrollTop=0;$('#school').focus({preventScroll:true})
 running=true;last=performance.now();requestAnimationFrame(tick)
}
