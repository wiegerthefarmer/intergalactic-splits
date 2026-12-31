// The prizes on the season board: a photo of the Bowler of the Month, the costume
// that this season is played for, and a wall with a frame for every month. The
// frames stay empty until a month has its winner. The lobby hangs the same twelve.
import {monthOf,tierOf} from './season.js'
import {prizeOf,costumeOf,months} from './costumes.js'
import {cleanLook,cast} from './looks.js'

// Pictures need 3D, so the game says how they are taken. Without it there are names only.
let shoot
export const photographer=take=>{shoot=take}
export const photo=(look,width,height)=>shoot?.(look,{view:'body',move:costumeOf(look)?.move??look.move,width,height})
// Weekly portraits use the same head shot in the alley and on the sign.
export const portraitScale=look=>['Dinosaur','Fishbowl'].includes(look?.kind)?1.18:1
export function headshot(look){
 try{return shoot?.(cleanLook(look??{}),{width:224,height:224,turn:-.13})}
 catch{return null}
}
// Winners pose in the costume they won, as the bowler they were in their last game.
export const winner=({season,top})=>({...cleanLook(top[0].look??{}),costume:prizeOf(season).name})
// The latest winner of every month, from January to December.
export const calendar=champions=>months.map((_,i)=>champions.find(c=>(c.season-1)%12===i))

const $=s=>document.querySelector(s)
function node(tag,text,cls){const el=document.createElement(tag);el.textContent=text;if(cls)el.className=cls;return el}
// Pictures are taken one at a time so that the board stays quick.
let queue=[],timer,last=''
function develop(){
 const next=queue.shift();if(!next)return
 if(next[0].isConnected){const url=photo(...next.slice(1));if(url)next[0].style.backgroundImage='url('+url+'),radial-gradient(circle at 50% 40%,#8a63d8,#2c1b57 78%)'}
 timer=setTimeout(develop,12)
}
function framed(look,w,h,cls=''){
 const el=node('div','','photo '+cls);el.setAttribute('aria-hidden','true')
 if(look)queue.push([el,look,w,h])
 return el
}
const nth=['','1st','2nd','3rd']
// `shown` is the season on the board and `current` the running one, or 0 before the first.
export function honors(champions,shown,current){
 const key=JSON.stringify([champions,shown,current]);if(key===last&&$('#honors').children.length)return
 last=key;queue=[];clearTimeout(timer)
 // The running season shows who won the last one. An earlier season shows its own winner.
 const month=shown<current?shown:shown-1,best=champions.find(c=>c.season===month),prize=prizeOf(shown)
 const left=node('figure',''),words=node('figcaption','')
 left.append(framed(best&&winner(best),300,360,best?'':'empty'),words)
 words.append(node('small','Bowler of the month'),node('strong',best?best.top[0].name:month<1?'Could be you':'Nobody'))
 words.append(node('span',best?monthOf(month)+'. '+tierOf(best.top[0].rating).name+', rating '+best.top[0].rating+(best.final?'':'. Late games can still change this for two days'):month<1?'The first one is named when '+monthOf(1)+' is over':'Nobody finished five games in '+monthOf(month)))
 if(best?.top.length>1)words.append(node('span',best.top.slice(1).map(r=>nth[r.place]+' '+r.name+', '+r.rating).join('  ·  '),'next'))
 const right=node('figure',''),about=node('figcaption','')
 right.append(framed({...cleanLook({}),costume:prize.name},300,360),about)
 about.append(node('small',shown<current?'The prize was':'Play for this'),node('strong',prize.name),node('span',prize.about+'. Comes with the '+prize.move+' move. The top 3 of '+monthOf(shown)+(shown<current?' won it.':' win it.')))
 $('#honors').replaceChildren(left,right)
 $('#frames').replaceChildren(...calendar(champions).map((c,i)=>{
   const li=node('li','',c?c.season===current-1?'latest':'':'empty')
   li.append(framed(c&&winner(c),150,180),node('b',months[i]),node('span',c?c.top[0].name:'Empty',c?'':'spoken'))
   return li
 }))
 develop()
}

// A starry stage for the monthly prize, with snow for Frost Monarch.
export function prizeStage(n,player){
 const prize=prizeOf(n),frost=prize.name==='Frost Monarch'
 const model=frost?cast.find(p=>p.name==='Brrnard').look:player??cast[0].look
 const stage=$('#seasonStage'),img=$('#seasonPhoto')
 let art
 try{art=shoot?.({...model,costume:prize.name,move:prize.move},{view:'body',width:800,height:690,move:prize.move,turn:-.1})}catch{}
 stage.hidden=!art
 if(!art)return
 img.src=art
 stage.classList.toggle('frost',frost)
 stage.querySelector('svg')?.remove()
 let sky='<svg viewBox="0 0 312 220" preserveAspectRatio="none">'
 for(let i=0;i<135;i++){
   const x=Math.random()*312,y=Math.random()*200,r=.3+Math.random()*1.2
   sky+='<circle cx="'+x+'" cy="'+y+'" fill="white" opacity="'+(.24+Math.random()*.72)+'" r="'+r+'"/>'
 }
 const flake=Array.from({length:6},(_,i)=>'<path transform="rotate('+60*i+')" d="M0 0V-21 M-6 -16 L0 -11 L6 -16 M-4 -8 L0 -6 L4 -8"/>').join('')
 if(frost)for(const [x,y,k] of [[44,42,.75],[83,66,.35],[268,58,.65],[278,146,.45],[50,138,.55]])
   sky+='<g transform="translate('+x+' '+y+') scale('+k+')" stroke="#d3fcff" fill="none">'+flake+'</g>'
 stage.insertAdjacentHTML('afterbegin',sky+'</svg>')
}
