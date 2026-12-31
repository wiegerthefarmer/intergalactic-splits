// The prizes on the season board: a photo of the Bowler of the Month, the costume
// that this season is played for, and a wall with a frame for every month. The
// frames stay empty until a month has its winner. The lobby hangs the same twelve.
import {monthOf,tierOf} from './season.js'
import {prizeOf,costumeOf,months} from './costumes.js'
import {cleanLook} from './looks.js'

// Pictures need 3D, so the game says how they are taken. Without it there are names only.
let shoot
export const photographer=take=>{shoot=take}
export const photo=(look,width,height)=>shoot?.(look,{view:'body',move:costumeOf(look)?.move??look.move,width,height})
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
