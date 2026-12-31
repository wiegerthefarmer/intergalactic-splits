// How a lesson looks: the board with all lessons, the pro's card over the lane, and the
// movement to make, drawn where it has to happen. What she teaches is in training.js.
import {chapters,drills,needed,ways,pro,look,steps,proShot,shapeOf,standing,ownRack,tell} from './training.js'
import {route,spots} from './lessons.js'
import {styles,heldAs} from './shots.js'
import {portrait} from './stage.js'

const $=s=>document.querySelector(s),key='neon-lanes.lessons'
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=q=>q*q*(3-2*q)
// The lessons that are done, kept on this device.
let done=[]
try{const list=JSON.parse(localStorage.getItem(key));if(Array.isArray(list))done=list.filter(id=>drills.some(d=>d.id===id))}catch{}
export const finished=id=>done.includes(id)
export function finish(id){
 if(done.includes(id)||!drills.some(d=>d.id===id))return
 done.push(id);try{localStorage.setItem(key,JSON.stringify(done))}catch{}
}
// The lesson after this one that still has to be done, or simply the next.
export function after(drill){
 const at=drills.indexOf(drill),rest=[...drills.slice(at+1),...drills.slice(0,Math.max(0,at))]
 return rest.find(d=>!finished(d.id))??drills[at+1]
}
const face=(models,size)=>models?'url('+portrait(look,{width:size,height:size})+')':''

// The rack from above, with the pins that stand, and the way a throw goes down the lane.
const pinArt=up=>'<svg viewBox="0 0 48 42" aria-hidden="true">'+spots.map((p,i)=>'<circle cx="'+(24+p.x*21).toFixed(1)+'" cy="'+(36-(p.z-14)*21).toFixed(1)+'" r="4" class="'+(up.includes(i+1)?'up':'')+'"/>').join('')+'</svg>'
function throwArt({like},hand){
 const path=route(like,hand),x=t=>(24+path(t)*18).toFixed(1),y=t=>(40-t*2.7).toFixed(1),line=(from,to)=>Array.from({length:15},(_,i)=>from+(to-from)*i/14).map((t,i)=>(i?'L':'M')+x(t)+' '+y(t)).join('')
 return '<svg viewBox="0 0 48 42" aria-hidden="true"><path class="lane" d="M8 42V1M40 42V1"/>'+(like.loft?'<path class="air" d="'+line(0,4.6)+'"/>':'')+'<path class="way" d="'+line(like.loft?4.6:0,13.4)+'"/><circle class="up" cx="'+x(0)+'" cy="'+y(0)+'" r="4"/>'+(like.granny?'<path class="way" d="M15 40q-5-3-2-8M33 40q5-3 2-8"/>':'')+(like.two?'<path class="way" d="M'+(+x(0)-7)+' 36q-3 4 0 8m14-8q3 4 0 8"/>':'')+(like.name==='Spinner'?'<path class="air" d="M16 24q8-7 16 0M32 18q-8 7-16 0"/>':'')+'</svg>'
}
let own=[2,4,10]
// The board. `start` begins a lesson and `leave` is what closing the board does.
export function openLessons({hand,models,sfx,start,leave}){
 const box=$('#training');let going=leave
 const pick=drill=>{going=()=>start(drill);box.close()}
 const next=drills.find(d=>!finished(d.id))
 $('#trainingFace').style.backgroundImage=face(models,160);$('#trainingFace').hidden=!models
 $('#trainingSum').textContent=done.length+' / '+drills.length
 $('#trainingNote').textContent=!done.length?'Hi, I’m '+pro+'. I bowl for a living. Pick a lesson and I’ll show you how it’s done.':next?'Good to see you again. Next up: '+next.name+'.':'You’ve done every lesson. There’s nothing left but practice.'
 $('#courses').replaceChildren(...chapters.map(({name,about,drills})=>{
   const part=el('div'),head=el('h3',name),grid=el('div','','tiles')
   head.append(el('small',about))
   grid.append(...drills.map(drill=>{
     const b=el('button','',finished(drill.id)?'done':drill===next?'next':'');b.type='button'
     b.innerHTML=drill.like?throwArt(drill,hand):pinArt(drill.pins)
     b.append(el('span',drill.name));if(finished(drill.id))b.append(el('span','Done','spoken'))
     b.onclick=()=>pick(drill);return b
   }))
   part.append(head,grid);return part
 }))
 const go=$('#ownGo'),show=()=>{go.disabled=!own.length;go.textContent=own.length?'Practise '+(own.length===1?'this pin':'these '+own.length+' pins'):'Pick some pins'}
 $('#ownPins').replaceChildren(...spots.map((p,i)=>{
   const b=el('button',i+1);b.type='button';b.setAttribute('aria-label','Pin '+(i+1));b.setAttribute('aria-pressed',String(own.includes(i+1)))
   b.style.left=50+p.x*48+'%';b.style.top=88-(p.z-14)*50+'%'
   b.onclick=()=>{own=own.includes(i+1)?own.filter(n=>n!==i+1):[...own,i+1].sort((a,b)=>a-b);b.setAttribute('aria-pressed',String(own.includes(i+1)));show()}
   return b
 }))
 go.onclick=()=>own.length&&pick(ownRack(own));show()
 $('#trainingBack').onclick=()=>box.close()
 box.onclose=()=>going()
 box.showModal();box.scrollTop=0;($('#courses .next')??$('#courses button')).focus({preventScroll:true});sfx('gleam')
}

const icons={
 touch:'<path d="M7 13V6.500a1.6 1.6 0 0 1 3.2 0V11V4a1.6 1.6 0 0 1 3.2 0v7V5.500a1.6 1.6 0 0 1 3.2 0V14c0 5-2 8-6 8-3.5 0-5-2-7.5-7.500a1.6 1.6 0 0 1 2.9-1.3"/>',
 mouse:'<rect x="6" y="2" width="12" height="20" rx="6"/><path d="M12 6v4"/>',
 keys:'<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.1M10 10h.1M14 10h.1M18 10h.1M8 15h8"/>',
 pad:'<path d="M7 7h10a5 5 0 0 1 5 5.500c0 3-1 5.5-3 5.500s-2.5-3-4-3H9c-1.5 0-2 3-4 3s-3-2.5-3-5.500A5 5 0 0 1 7 7zM7 10v3M5.5 11.500h3M16 11h.1M18 13h.1"/>'
}
// The card over the lane and the drawing of the movement. `ask` holds what its buttons do.
export function desk({models,ask,still}){
 const box=$('#tutor'),list=$('#moves ol'),stick=$('#moves canvas'),cv=$('#pattern'),c=cv.getContext('2d'),s=stick.getContext('2d')
 let drill,hand=1,way='touch',told='',from=0,clean=true
 $('#proWays').replaceChildren(...ways.map(({id,name})=>{
   const b=el('button');b.type='button';b.title=name;b.setAttribute('aria-label',name);b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+icons[id]+'</svg>'
   b.onclick=()=>{use(id);ask.changed()};return b
 }))
 $('#proShow').onclick=()=>ask.show();$('#proList').onclick=()=>ask.list();$('#proNext').onclick=()=>ask.next()
 // Show the throw for another way of playing.
 function use(id){
   if(way===id&&told)return false
   way=id;told='';from=performance.now()
   document.body.dataset.way=id
   ;[...$('#proWays').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(ways[i].id===id)))
   return true
 }
 function say(text){const p=$('#proSays');if(p.textContent===text)return;p.textContent=text;box.classList.remove('talks');void box.offsetWidth;box.classList.add('talks')}
 function count(n,next){
   $('#proCount').innerHTML=Array.from({length:needed},(_,i)=>'<i class="'+(i<n?'on':'')+'"></i>').join('')+'<span class="spoken">'+Math.min(n,needed)+' of '+needed+' done</span>'
   const on=$('#proNext');on.hidden=!next;if(next)on.textContent='Next: '+next.name
 }
 // What to teach, for the right or the left hand. In a normal game that is all there is.
 function teach(what,side){drill=what;hand=side;told='';use(way);from=performance.now()}
 function open(what,side){
   teach(what,side)
   $('#proFace').style.backgroundImage=face(models,144);$('#proFace').hidden=!models
   $('#proTitle').firstChild.textContent=drill.name
   box.hidden=false;hint(false);say(tell(drill.says,hand))
 }
 function rest(){drill=null;$('#moves').hidden=true;wipe();delete document.body.dataset.way;told=''}
 function close(){box.hidden=true;rest()}
 const hint=on=>$('#proShow').classList.toggle('hint',on)
 function wipe(){if(!clean){c.clearRect(0,0,innerWidth,innerHeight);clean=true}}
 function fresh(){
   const d=Math.min(2,devicePixelRatio),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d)
   if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
   c.setTransform(d,0,0,d,0,0);c.clearRect(0,0,innerWidth,innerHeight);clean=false;c.lineCap=c.lineJoin='round'
 }
 // The list of keys and buttons follows what the bowler has set up so far.
 function tick(todo,at){
   const now=todo.map(o=>[o.id,o.done,o.text,o===at].join()).join('|')+way
   if(now===told)return
   told=now
   list.replaceChildren(...todo.map(o=>{
     const li=el('li','',(o.done?'done':'')+(o===at?' now':'')+(o.held?' held':'')),marks=el('span','','caps')
     const caps=way==='keys'?o.keys:o.id==='style'?o.keys:[...o.press?[o.press]:[],...o.hold?[o.hold]:[],o.stick[0]]
     marks.append(...caps.map(k=>el('kbd',k,k==='Space'?'wide':k.length>2?'word':'')))
     li.append(marks,el('span',o.text));return li
   }))
 }
 const dot=(c,x,y,r,fill)=>{c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fillStyle=fill;c.fill()}
 const line=(c,points,width,color,dash=[])=>{c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.setLineDash(dash);c.lineWidth=width;c.strokeStyle=color;c.stroke();c.setLineDash([])}
 // The finger, or the arrow of a mouse with a ring where it clicks.
 function tip(x,y,down,press=0){
   if(press>0&&press<1){c.beginPath();c.arc(x,y,10+press*26,0,7);c.lineWidth=3;c.strokeStyle='rgba(255,255,255,'+(1-press)+')';c.stroke()}
   if(way==='touch'){dot(c,x,y,22,down?'#ffffff4d':'#ffffff1c');dot(c,x,y,12,down?'#fff':'#ffffff90');return}
   c.save();c.translate(x,y);c.beginPath();for(const [a,b] of [[0,0],[0,23],[6,18],[10,27],[14,25],[10,16],[17,16]])c.lineTo(a,b);c.closePath()
   c.fillStyle=down?'#fff':'#e6e0ff';c.fill();c.lineWidth=2;c.strokeStyle='#170b33';c.stroke();c.restore()
 }
 const arrow=(x,y,d)=>{c.beginPath();c.moveTo(x+d*10,y);c.lineTo(x-d*4,y-9);c.lineTo(x-d*4,y+9);c.closePath();c.fillStyle='#ffc04a';c.fill()}
 function slide(x,y,to,t){
   const q=still()?.6:t%2.1/2.1,go=ease(clamp((q-.18)/.5,0,1)),x2=x+(to-x)*go,d=Math.sign(to-x)||1
   line(c,[[x,y],[to-d*8,y]],4,'#ffc04a99',[3,9]);arrow(to,y,d);tip(x2,y,q>.12&&q<.76,(q-.08)/.16)
 }
 // The shape of the throw, up from the ball. All of it shows faintly, to trace.
 function swing(x,y,t,{q,tracing,loft}){
   const points=shapeOf(drill,hand),tall=Math.min(300,innerHeight*.34,y-innerHeight*.2),k=tall/300,back=loft?Math.min(110,innerHeight-y-24):0
   const at=p=>[x+p.x*k,y-p.y*k+(back?back*(1-p.y/300):0)],all=points.map(at)
   line(c,all,15,'#ffb02e2e');line(c,all,3,'#ffd27acc',[2,8])
   const [ex,ey]=all.at(-1),[fx,fy]=all.at(-6),turn=Math.atan2(ey-fy,ex-fx)
   c.save();c.translate(ex,ey);c.rotate(turn);arrow(4,0,1);c.restore()
   if(back)line(c,[[x,y],[x,y+back]],3,'#ffd27acc',[2,8])
   if(tracing)return
   const lead=loft?.42:.16,time=q??(still()?.99:t%2.7/2.2),pull=clamp((time-.1)/(lead-.1),0,1),go=clamp((time-lead)/(.86-lead),0,1)
   if(time>1.1)return
   const done=all.slice(0,Math.round(ease(go)*60)+1),[a,b]=go?done.at(-1):[x,y+back*ease(pull)]
   if(go){for(const [w,color] of [[17,'#ff8a0050'],[8,'#ffb83d'],[2.5,'#fff']])line(c,done,w,color)}
   tip(a,b,time>.06&&time<.9,(time-.04)/.18)
   if(loft&&pull>.9&&!go){c.font='700 15px bar';c.textAlign='center';c.fillStyle='#ffd27a';c.fillText('LOFT',x,y+back+34)}
 }
 // The stick on a controller: where to push it, or the flick that throws.
 function thumb(at,t,q){
   const d=Math.min(2,devicePixelRatio),size=112
   if(stick.width!==size*d){stick.width=stick.height=size*d}
   s.setTransform(d,0,0,d,0,0);s.clearRect(0,0,size,size);s.lineCap=s.lineJoin='round'
   const mid=size/2,r=46;dot(s,mid,mid,r,'#ffffff12');s.beginPath();s.arc(mid,mid,r,0,7);s.lineWidth=2;s.strokeStyle='#ffffff55';s.stroke()
   const [,dx]=at.stick;let x=mid,y=mid
   if(at.id==='throw'){
     const time=q??(still()?.9:t%2.3/2),back=ease(clamp(time/.4,0,1)),go=clamp((time-.46)/.3,0,1)
     const shape=at.hold==='Right trigger'?shapeOf({}):shapeOf(drill,hand),spot=p=>[mid+clamp(p.x/300*2.2,-1,1)*(r-6),mid+(r-8)*(1-2*p.y/300)],all=shape.map(spot)
     line(s,all,2.5,'#ffd27a99',[2,6])
     if(time>.46){const drawn=all.slice(0,Math.round(go*60)+1);line(s,drawn,6,'#ffb83d');[x,y]=time>1.05?[mid,mid]:drawn.at(-1)}else y=mid+back*(r-8)
   }else x=mid+dx*(r-14)*(still()?1:Math.sin(Math.PI*clamp(t%1.8/1.3,0,1)))
   dot(s,x,y+2,18,'#0009');dot(s,x,y,16,'#ffc04a');dot(s,x,y,10,'#b9731a')
 }
 // Draws what comes next. `ball`, `ring` and `lane` are places on the screen, and `wide`
 // is how many pixels one unit across the lane is for a finger.
 function follow({now,ball,ring,lane,wide,idle,tracing,demo}){
   if(!drill)return
   const t=(performance.now()-from)/1000,todo=steps(drill,way,now,hand),at=demo?.stage?todo.find(o=>o.id===demo.stage)??todo.at(-1):todo.find(o=>!o.done),listed=way==='keys'||way==='pad'
   $('#moves').hidden=!listed||!idle&&!demo?.stage
   if(listed){
     wipe();if($('#moves').hidden)return
     tick(todo,at);stick.hidden=way==='keys'||!at.stick;if(!stick.hidden)thumb(at,t,demo?.q)
     return
   }
   const want=proShot(drill,hand)
   if(tracing){fresh();swing(...tracing,0,{tracing:true,loft:0});return}
   if(!idle&&demo?.stage!=='throw'){wipe();return}
   fresh()
   if(demo||at.id==='throw')swing(...ball,t,{q:demo?.q,loft:want.loft>.2})
   else if(at.id==='place')slide(ball[0],ball[1],ring[0],t)
   else if(at.id==='angle')slide(lane[0],lane[1],lane[0]+clamp((want.aim-now.aim)/165*wide,-innerWidth*.36,innerWidth*.36),t)
   else{const pick=document.querySelectorAll('.styles button')[styles.indexOf(heldAs(want))],b=(pick.offsetWidth?pick:document.querySelector('#more')).getBoundingClientRect(),q=t%1.5/1.5;tip(b.x+b.width/2,b.y+b.height/2+(still()?0:6*Math.sin(q*Math.PI*2)),q>.5,(q-.5)*2)}
 }
 // The next thing to do in words, for the line under the ball.
 function next(now){
   if(!drill)return ''
   const todo=steps(drill,way,now,hand),at=todo.findIndex(o=>!o.done)
   return (todo.length>1?'<b>'+(at+1)+' of '+todo.length+'</b> ':'')+todo[at].text+(/[.!]$/.test(todo[at].text)?'':'.')
 }
 return {open,close,teach,rest,say,count,hint,use,follow,next,way:()=>way,hush:wipe}
}
