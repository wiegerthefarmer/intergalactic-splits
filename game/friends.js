// My Card & Friends: the bowling card on one tab, slow games and friends on the other.
import page from './friends.html'
import css from './friends.css'
import {club,onClub,sync,ask,resetCard,makeCard,cardBowler,bowlerFor,shareCard,claimCard,buzzState,setBuzz,testBuzz,setLive,waitingGames} from './card.js'
import {home,drawCode,sure} from './online.js'
import {lastLineup,nameOf,isDefault} from './setup.js'
import {progressOf,career} from './progress.js'
import {openLocker} from './locker.js'
import {portrait} from './stage.js'
import {modes} from './modes.js'
import {themes,alleyName} from './themes.js'
import {pals,onNearby} from './live.js'
import {cleanLook,sameLook} from './looks.js'

document.head.append(Object.assign(document.createElement('style'),{textContent:css}))
document.body.insertAdjacentHTML('beforeend',page)
const $=s=>document.querySelector(s),box=$('#clubhouse')
const dash=code=>code.slice(0,4)+'-'+code.slice(4),undash=code=>code.toUpperCase().replace(/[^A-Z2-9]/g,'')
const link=()=>home+'?friend='+club.code
const why={rude:'That name won’t do. Friends and strangers can see it, so pick another one.',taken:'Someone already has that name. Try another one.',plain:'Pick a name of your own, so friends know it’s you.',later:'Go back to the main menu to play this game.',offline:'No connection. Try again in a moment.',busy:'Too many tries. Wait a while and try again.',code:'That code doesn’t work. Check it and try again.',self:'That’s your own code. Send it to a friend.',
 friends:'One of you already has 50 friends.',games:'You have 20 games going. Finish one first.',early:'Give them a little more time.',turn:'That frame was already bowled.',devices:'This card is on eight devices already.'}
function el(tag,text,action,cls){
 const e=document.createElement(tag);e.textContent=text
 if(action){e.type='button';e.onclick=action}
 if(cls)e.className=cls
 return e
}
const names=list=>list.length<2?list[0]??'':list.slice(0,-1).join(', ')+' and '+list.at(-1)
let on,models=false,draft=null,from='',tab='card',claiming=false,editing=false,mode=0,invite=null,poll,noteTimer
const chosen=new Set()
const face=(look,size=168)=>models?portrait(look,{width:size,height:size}):'icons/ball-192.png'
function note(text,keep){
 clearTimeout(noteTimer);$('#clubNote').textContent=text
 if(text&&!keep)noteTimer=setTimeout(()=>$('#clubNote').textContent='',6000)
}
// Runs something on the server and shows what went wrong, if anything.
async function press(button,action,more){
 if(button)button.disabled=true
 const found=await ask(action,more)
 if(button)button.disabled=false
 if(found.error)note(why[found.error]??'That didn’t work. Try again.')
 return found.error?null:found
}
async function start(friends,mode,button){
 const found=await press(button,'challenge',{friends,mode,theme:alleyName(themes[Math.floor(Math.random()*themes.length)],Math.random()<.3)})
 if(found?.started){chosen.clear();play(found.started)}
}
async function play(game,button){
 if(button)button.disabled=true
 note('Setting the pins…',true)
 const ready=await on.play(game)
 if(button)button.disabled=false
 note(ready===true?'':why[ready]??why.offline)
}
function ago(time){
 const h=Math.floor((Date.now()-time)/3600000)
 return h<1?'':h<24?' for '+h+(h===1?' hour':' hours'):' for '+Math.floor(h/24)+(h<48?' day':' days')
}
function slip(g){
 const s=el('article','',null,'slip'),head=el('header',''),list=el('ol',''),foot=el('footer','')
 const others=g.players.filter((_,i)=>i!==g.you),up=g.players[g.turn],me=g.players[g.you]
 head.append(el('span',g.mode+' · '+(g.over?'Final':'Frame '+g.frame)))
 const leave=el('button',g.over||me.out?'Take down':'Give up')
 if(g.over||me.out)leave.onclick=()=>press(leave,'quit',{game:g.id})
 else sure(leave,'Give up?',()=>press(leave,'quit',{game:g.id}))
 head.append(leave)
 g.players.forEach((p,i)=>{
   const li=el('li','',null,p.out?'out':!g.over&&i===g.turn?'up':''),img=el('img','')
   img.alt='';img.src=face(p.look,72)
   li.append(img,el('span',i===g.you?p.name+' (you)':p.name),el('b',p.score));list.append(li)
 })
 const again=()=>{
   const ids=others.map(p=>club.friends.find(f=>f.name===p.name&&sameLook(cleanLook(f.look),cleanLook(p.look)))?.id)
   if(ids.every(Boolean)){const b=el('button','Rematch',()=>start(ids,g.mode,b),'go');foot.append(b)}
 }
 if(me.out)foot.append(el('p','You left this game.'))
 else if(g.over===2)foot.append(el('p',names(others.map(p=>p.name))+' left the game.'))
 else if(g.fresh){const b=el('button','Watch the finish',()=>play(g.id,b),'go');foot.append(b)}
 else if(g.over){
   const best=Math.max(...g.players.filter(p=>!p.out).map(p=>p.score)),top=g.players.filter(p=>!p.out&&p.score===best)
   foot.append(el('p',top.length>1?'Tie game':top[0]===me?'You won!':top[0].name+' won'));again()
 }else if(g.yours){
   const b=el('button',g.started?'Bowl frame '+g.frame:'Accept & bowl',()=>play(g.id,b),'go');foot.append(b)
 }else{
   foot.append(el('p','Waiting for '+up.name+ago(g.moved)))
   if(g.nudge){const b=el('button','Remind',async()=>{if(await press(b,'nudge',{game:g.id}))note('Reminder sent to '+up.name+'.')});foot.append(b)}
   if(g.kick){const b=el('button','Remove');sure(b,'Remove '+up.name+'?',()=>press(b,'kick',{game:g.id}));foot.append(b)}
 }
 s.append(head,list,foot)
 return s
}
function tag(f){
 const t=el('button','',null,editing?'tag gone':pals().has(f.id)?'tag live':'tag'),img=el('img','')
 img.alt='';img.src=face(f.look)
 t.append(el('i',editing?'Remove':pals().has(f.id)?'Bowling now':'My name is'),img,el('strong',f.name),el('span',f.won||f.lost?'You '+f.won+' – '+f.lost+' them':'No games yet'))
 t.type='button';t.classList.toggle('long',f.name.length>11)
 if(editing){
   const label=t.firstChild;let armed=false
   t.onclick=()=>{
     if(armed){press(t,'remove',{id:f.id});return}
     armed=true;label.textContent='Tap again';setTimeout(()=>{armed=false;label.textContent='Remove'},3500)
   }
 }else{
   t.setAttribute('aria-pressed',String(chosen.has(f.id)))
   t.onclick=()=>{
     if(!chosen.delete(f.id)){if(chosen.size>2){note('Four can play, so pick up to three friends.');return}chosen.add(f.id)}
     render()
     Array.from($('#tags').children)[club.friends.indexOf(club.friends.find(o=>o.id===f.id))]?.focus({preventScroll:true})
   }
 }
 return t
}
let drawn=''
function render(){
 const waiting=waitingGames()
 for(const door of [$('#club b'),$('#play b'),$('#clubTabs b')]){
   door.hidden=!waiting;door.textContent=waiting;door.setAttribute('aria-label',waiting+(waiting===1?' game is waiting for you':' games are waiting for you'))
 }
 if(!box.open)return
 const has=!!club.card&&!draft
 for(const f of [...chosen])if(!club.friends.some(o=>o.id===f))chosen.delete(f)
 $('#signup').hidden=has||claiming;$('#claim').hidden=!claiming
 const mine=has&&!claiming&&tab==='card',social=has&&!claiming&&tab==='friends'
 $('#clubSign').textContent=social?'Friends':'My Card'
 $('#clubTabs').hidden=!has||claiming
 for(const b of $('#clubTabs').children)b.setAttribute('aria-pressed',String(b.dataset.tab===tab))
 $('#member').hidden=$('#cardPlate').hidden=!mine
 $('#slips').hidden=$('#tags').hidden=$('#invitePaper').hidden=$('#friendPlate').hidden=!social
 $('#noFriends').hidden=!social||!!club.friends.length||!!club.games.length
 $('#tagsHead').hidden=!social||!club.friends.length
 $('#start').hidden=!social||editing||!chosen.size
 $('#flyer').hidden=!invite||claiming||!has&&!invite.name
 if(invite){
   $('#flyerTitle').textContent=(invite.name??'A friend')+' wants to bowl'
   $('#flyerText').textContent=has?'Add '+(invite.name??'them')+' as a friend and play a frame whenever you have a minute.':'Make your bowling card below and you’ll be friends right away.'
   $('#flyer button').hidden=!has;$('#flyer button').textContent='Add '+(invite.name??'friend')
 }
 if(!has){
   if(draft)$('#signFace').style.backgroundImage='url('+face(draft.look)+')'
   const games=club.card||!from?0:progressOf(from).stats.reduce((n,s)=>n+s.games,0)
   $('#signKeep').hidden=!games;$('#signKeep').textContent='Your '+(games===1?'game':games+' games')+' as '+from+' will be on it.'
   $('#signGo').textContent=club.card?'Save my card':'Make my card';$('#signOld').hidden=!!club.card
   return
 }
 // Leave the board alone while nothing changed, so buttons keep their focus.
 const now=JSON.stringify([club.games,club.friends,[...chosen],editing,mode,[...pals()]])
 if(now!==drawn){
   drawn=now
   $('#slips').replaceChildren(...club.games.map(slip))
   $('#tagsEdit').textContent=editing?'Done':'Edit'
   $('#tags').replaceChildren(...club.friends.map(tag))
   $('#startWho').textContent='You and '+names(club.friends.filter(f=>chosen.has(f.id)).map(f=>f.name))
   $('#startModes').replaceChildren(...modes.map((m,i)=>{
     const b=el('button',m.name,()=>{mode=i;render();$('#startModes').children[i].focus()});b.setAttribute('aria-pressed',String(i===mode));return b
   }))
 }
 const me=cardBowler()
 $('#cardMore').hidden=!club.claimed
 $('#memberFace').style.backgroundImage='url('+face(me.look)+')'
 $('#memberName').textContent=me.name;$('#memberName').classList.toggle('long',me.name.length>9)
 $('#memberClaim').textContent=club.claimed?'This name is yours.':'Someone else has this name. Change yours below.'
 $('#memberStats').replaceChildren(...career(me.name).map(([label,value])=>{const d=el('div','');d.append(el('dt',label),el('dd',value));return d}))
 $('#memberCode b').textContent=dash(club.code)
 const qr=$('#memberQr');if(qr.dataset.link!==link()){drawCode(qr,link());qr.dataset.link=link()}
 $('#inviteLink').textContent=navigator.share?'Invite a friend':'Copy invite link'
 $('#sideBySide').checked=club.live!==false
 const buzz=buzzState()
 $('#buzzHome').hidden=buzz!=='home'
 $('#buzzTest').hidden=buzz!=='on'
 $('#buzz').checked=buzz==='on';$('#buzz').disabled=['home','none','blocked'].includes(buzz)
 $('#buzzRow small').textContent={home:'iPhone and iPad only allow this when the game is on your Home Screen.',none:'This browser can’t show notifications. Your turn also shows on the main menu.',blocked:'Notifications are blocked for this site. Allow them in your browser’s settings.'}[buzz]??''
}
onClub(render);onNearby(render);render()
async function refresh(){
 const online=await sync()
 if(box.open&&club.card&&!online)note(why.offline)
}
// `actions.who` is the bowler a new card is for. Without one it is whoever bowled last.
export async function openFriends(actions,code){
 on=actions;models=actions.models
 claiming=editing=false;drawn='';draft=null;from=''
 if(!club.card){
   const lineup=lastLineup()
   from=on.who??lineup.find(p=>p.name)?.name??(lineup.length?nameOf(lineup[0]):'')
   draft={...bowlerFor(from),name:isDefault(from)?'':from};$('#signName').value=draft.name
 }
 // Friends first when there is something to do there.
 tab=club.card&&(code||club.friends.length||club.games.length)?'friends':'card'
 note('')
 if(!box.open){$('#cardMore').open=false;box.showModal();box.focus();box.scrollTop=0}
 if(code&&code!==club.code){
   invite={code};render()
   ask('peek',{code}).then(found=>{
     if(found.error){invite=null;note(found.error==='code'?'This invite no longer works. Ask your friend for a new one.':why[found.error])}
     else if(club.friends.some(f=>f.name===found.name&&sameLook(cleanLook(f.look),cleanLook(found.look))))invite=null
     else invite={code,name:found.name}
     render()
   })
 }
 render()
 clearInterval(poll);poll=setInterval(()=>{if(!document.hidden&&club.card)sync()},20000)
 if(club.card)refresh()
}
export const closeFriends=()=>{if(box.open)box.close()}
box.onclose=()=>{clearInterval(poll);chosen.clear();on.closed()}
$('#clubClose').onclick=()=>box.close()
for(const b of $('#clubTabs').children)b.onclick=()=>{tab=b.dataset.tab;note('');render();box.scrollTop=0}
async function befriend(code){
 const found=await press(null,'add',{code})
 if(!found)return false
 tab='friends';invite=null;chosen.clear();chosen.add(found.added);render()
 note(club.friends.find(f=>f.id===found.added)?.name+' is your friend. Challenge them now?')
 return true
}
$('#flyer').onsubmit=e=>{e.preventDefault();befriend(invite.code)}
$('#signName').oninput=e=>{draft.name=e.target.value}
$('#signup').onsubmit=async e=>{
 e.preventDefault()
 const name=$('#signName').value.trim(),go=$('#signGo')
 if(!name){note('Write your name on the card first.');$('#signName').focus();return}
 go.disabled=true
 const fresh=!club.card,error=await makeCard({...draft,name},from)
 go.disabled=false
 if(error){note(why[error]??'That didn’t work. Try again.');box.scrollTop=0;$('#signName').focus();return}
 tab='card';note('');draft=null;drawn='';render();box.scrollTop=0
 if(fresh)on.made?.(cardBowler().name)
 if(invite)befriend(invite.code)
}
const dressUp=(bowler,done)=>{if(models)openLocker(bowler,{title:bowler.name||'Your look',name:bowler===draft&&!club.card&&from||nameOf(bowler),done})}
$('#signFace').onclick=()=>dressUp(draft,render)
$('#memberFace').onclick=()=>{const me=cardBowler();dressUp(me,()=>makeCard(me).then(()=>{drawn='';render()}))}
$('#rename').onclick=()=>{draft=cardBowler();$('#signName').value=draft.name;render();box.scrollTop=0;$('#signName').focus()}
$('#tagsEdit').onclick=()=>{editing=!editing;chosen.clear();render()}
$('#start').onsubmit=e=>{e.preventDefault();start([...chosen],modes[mode].name,$('#startGo'))}
$('#inviteLink').onclick=async()=>{
 if(navigator.share){navigator.share({title:'Intergalactic Splits',text:'Bowl with me in Intergalactic Splits, one frame at a time',url:link()}).catch(()=>{});return}
 try{await navigator.clipboard.writeText(link());note('Invite link copied.')}catch{note(link(),true)}
}
$('#addFriend').onsubmit=async e=>{e.preventDefault();if(await befriend(undash($('#friendCode').value)))$('#friendCode').value='';box.scrollTop=0}
$('#buzz').onchange=async e=>{
 const want=e.target.checked,done=await setBuzz(want)
 if(want)note(done?'You’ll get a notification when it’s your turn.':'Notifications are still off.')
 render()
}
$('#sideBySide').onchange=e=>setLive(e.target.checked)
$('#buzzTest').onclick=async()=>{
 const {test,error}=await testBuzz()
 note(error?why[error]??why.offline:test>=200&&test<300?'Sent. If nothing pops up within a minute, open your phone’s Settings, then Notifications, then the game, and allow banners and sounds. Check that no Focus is on.':'The notification didn’t go out (code '+(test??'none')+'). Turn the switch off and on, then try again.',true)
 box.scrollTop=0
}
$('#resetCard').onclick=async e=>{
 const button=e.currentTarget
 button.disabled=true
 const message=await resetCard()
 button.disabled=false
 if(message){note(message,true);box.scrollTop=0}
 render()
}
$('#linkOut').onclick=async()=>{
 const found=await shareCard()
 note(found.link?'On your other device, open My Card & Friends, tap “I have a card on another device” and enter '+dash(found.link)+'. The code works once, for 15 minutes.':why[found.error]??why.offline,!!found.link)
 box.scrollTop=0
}
$('#signOld').onclick=()=>{claiming=true;note('');render();$('#cardCode').focus()}
$('#claimBack').onclick=()=>{claiming=false;render()}
$('#claim').onsubmit=async e=>{
 e.preventDefault()
 const found=await claimCard(undash($('#cardCode').value))
 if(!found.claimed){note(why[found.error]??why.offline);box.scrollTop=0;return}
 claiming=false;tab='card';draft=null;drawn='';$('#cardCode').value='';render();box.scrollTop=0
 note('Welcome back, '+found.claimed+'. Games you bowl under this name now count on all your devices.')
 if(invite)befriend(invite.code)
}
