// A team league: up to four teams share a room, each on a lane of its own. This
// is what people see of it. The rooms in server/worker.js run it.
import css from './league.css'
import {portrait} from './stage.js'

document.head.append(Object.assign(document.createElement('style'),{textContent:css}))
export const teams=[{name:'Strikers',color:'#ff6fb1'},{name:'Gutter Gang',color:'#45d3ff'},{name:'Spare Parts',color:'#ffc24a'},{name:'Split Ends',color:'#86f59a'}]
const $=s=>document.querySelector(s),seats=4
function el(tag,text,name){
 const e=document.createElement(tag)
 if(text!==undefined)e.textContent=text
 if(name)e.className=name
 return e
}
const painted=(e,team)=>{e.style.setProperty('--team',teams[team].color);return e}
const plural=(n,word)=>n+' '+word+(n===1?'':'s')
const join=names=>names.length>1?names.slice(0,-1).join(', ')+' and '+names.at(-1):names[0]
export const averaged=n=>n===null?'–':n.toFixed(1)
// Best average first. A team with nobody left comes last.
export const ranked=lanes=>[...lanes].sort((a,b)=>(b.average??-1)-(a.average??-1))

// In the room: the host chooses how many teams, and everyone picks one.
export function showTeams(room,on,{playing,models,here}){
 const box=$('#teams'),host=room.running&&!room.role&&room.leagues>0,mine=room.members.find(m=>m.n===room.you)
 box.hidden=playing||!host&&!room.teams
 if(box.hidden)return
 const parts=[],people=here.reduce((s,m)=>s+m.players.length,0)
 if(host){
   const format=el('div');format.id='format';format.setAttribute('role','group');format.setAttribute('aria-label','Teams')
   format.append(...[0,2,3,4].map(n=>{
     const b=el('button',n?n+' teams':'No teams')
     b.type='button';b.setAttribute('aria-pressed',String(n===room.teams));b.disabled=!room.live||people>(n||1)*seats
     b.onclick=()=>room.send({type:'league',teams:n});return b
   }))
   const head=el('div','Team league','pickHead');parts.push(head,format)
 }
 if(room.teams){
   const sides=el('div');sides.id='sides'
   for(let team=0;team<room.teams;team++){
     const members=here.filter(m=>m.team===team),count=members.reduce((s,m)=>s+m.players.length,0),own=mine?.team===team&&room.mine.length>0
     const side=painted(el('div',undefined,'side'+(own?' mine':'')),team),head=el('h3',teams[team].name)
     if(room.table?.games)head.append(el('small',plural(room.table.teams[team].points,'point')))
     side.append(head,...members.flatMap(m=>m.players.map(p=>{
       const row=el('div'),note=m.n!==room.you&&!m.online?'Away':m.n===room.you?'You':m.n===room.boss?'Host':''
       if(models){const face=el('img');face.alt='';face.src=portrait(p.look,{width:72,height:72});row.append(face)}
       row.append(el('b',p.name),el('span',note));return row
     })))
     const spare=seats-count
     if(own)side.append(el('em','Your team'))
     else if(spare<Math.max(1,room.mine.length))side.append(el('em','Full'))
     else{
       const b=el('button','Join');b.type='button';b.disabled=!room.live;b.setAttribute('aria-label','Join '+teams[team].name)
       b.onclick=()=>{room.send({type:'team',team});if(!room.mine.length)on.edit()};side.append(b)
     }
     sides.append(side)
   }
   parts.push(sides)
 }
 box.replaceChildren(...parts)
}
export function teamNote(room,here,host){
 const filled=new Set(here.map(m=>m.team)).size
 if(!room.mine.length)return 'Join a team to bowl in the next game.'
 if(filled<2)return room.running?'Each team bowls on its own lane. You need at least two teams to start.':'Pick a team. '+host+' starts once there are two.'
 const played=room.table?.games?plural(room.table.games,'game')+' bowled tonight. ':''
 return played+(room.running?'Start when everyone is on a team.':'Waiting for '+host+' to start.')
}

// Beside the lane: how every team is doing. Tap one to look over at its lane.
export function showStandings(lanes,{own,average,frame,watch}){
 const box=$('#standings')
 box.hidden=!lanes
 if(!lanes)return
 box.replaceChildren(...lanes.map(l=>{
   const mine=l.team===own,look=!mine&&watch,row=painted(el(look?'button':'div',undefined,mine?'own':''),l.team)
   row.append(el('i'),el('b',teams[l.team].name),el('small',(mine?frame>10:l.over)?'Done':'Frame '+(mine?frame:l.frame)),el('span',averaged(mine?average:l.average)))
   if(look){row.type='button';row.setAttribute('aria-label','Watch '+teams[l.team].name+' bowl');row.onclick=()=>watch(l.team)}
   return row
 }))
}
// The teams still bowling, for whoever has finished.
export function stillBowling(lanes){
 const left=lanes.filter(l=>!l.over),gone=left.find(l=>!l.here)
 return {gone:gone?.team,text:gone?teams[gone.team].name+' lost connection':left.map(l=>teams[l.team].name+', frame '+l.frame).join('  ·  ')}
}
export function showRanking(lanes,own,results){
 const box=$('#ranking')
 box.hidden=!lanes
 if(!lanes)return
 box.replaceChildren(...ranked(lanes).map((l,i)=>{
   const row=painted(el('div',undefined,l.team===own?'own':''),l.team),points=results?.find(r=>r.team===l.team)?.points
   row.append(el('span',String(i+1)),el('i'),el('b',teams[l.team].name),el('span',averaged(l.average)),el('small',results?'+'+plural(points,'point'):l.over?'Done':'Frame '+l.frame))
   return row
 }))
}
export function headline(lanes){
 const order=ranked(lanes),best=order[0].average,top=order.filter(l=>l.average===best)
 return best===null?'Game over':top.length>1?join(top.map(l=>teams[l.team].name))+' tie':teams[top[0].team].name+' win!'
}
