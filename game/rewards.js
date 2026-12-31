// What a finished game was worth, on a screen of its own after the podium. The badges
// land one at a time and the stars count up. Then there is something to buy with them
// and one thing to go for next. A tap shows all of it at once.
import {awards,progressOf,buy,nextGoal,seasonOf,openProgress} from './progress.js'
import {modes} from './modes.js'
import {pickOffer,priceOf,balance,title,stars} from './unlocks.js'
import {seasonAt} from './season.js'
import {sharing} from './leaderboard.js'
import {wear} from './costumes.js'
import {portrait} from './stage.js'
import {skins,pictureUrl} from './skins.js'

const $=s=>document.querySelector(s),box=$('#rewards')
const offered='neon-lanes.card-offer'
const felt=['#b3202c','#1d6d77','#c98312','#2c3f86','#7a2a6b','#2f7040']
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
// `rows` are what record() in progress.js returned, one for each bowler on this device.
// `offer` opens the page for a bowling card, for a device without one.
// `home` goes to the main menu. `who` finds a bowler by name, and `keep` saves what they put on.
export function openRewards(rows,{who,keep,mode,again,leave,home,play,sfx,still,models,offer}){
 let first=false
 // The first game asks for a card, and after that only a personal best does.
 if(offer)try{first=!localStorage.getItem(offered);localStorage.setItem(offered,'1')}catch{}
 let at=0,timers=[],rush=()=>{}
 const later=(ms,action)=>timers.push(setTimeout(action,ms))
 function page(){
   for(const t of timers.splice(0))clearTimeout(t)
   const r=rows[at],p=who(r.name),before=progressOf(r.name),purse=balance(before)
   const badges=r.earned.map(code=>awards.findIndex(a=>a[0]===code)).filter(i=>i>=0),games=1,extra=2*badges.length,strikes=Math.max(0,r.stars-games-extra)
   $('#rewardsWho').textContent=rows.length>1?r.name:'Nice bowling!'
   $('#rewardsScore').replaceChildren(el('b',r.score+(r.assisted?'*':'')),el('span',r.best?'Personal best!':modes.indexOf(mode)?mode.name:'points'));$('#rewardsScore').classList.toggle('best',!!r.best)
   const sum=[['Game finished',games],strikes&&[strikes+(strikes===1?' strike':' strikes'),strikes],extra&&[badges.length+(badges.length===1?' badge':' badges'),extra]].filter(Boolean)
   $('#starSum').replaceChildren(...sum.map(([text,n])=>{const li=el('li',text+' ');li.append(el('b','+'+n));return li}))
   const patches=badges.map((i,k)=>{
     const [,icon,name,about]=awards[i],li=el('li'),patch=el('b',icon);patch.setAttribute('aria-hidden','true')
     li.style.setProperty('--felt',felt[i%felt.length]);li.style.setProperty('--tilt',(i*5%9-4)*2+'deg');li.title=about;li.append(patch,el('strong',name));return li
   })
   $('#rewardsBadges').replaceChildren(...patches);$('#rewardsBadges').hidden=!patches.length
   const note=[r.assisted&&'* Bowled with Assist.',r.railed&&'Bumper games stay off the leaderboard.',!r.ranked&&!r.railed&&!modes.indexOf(mode)&&sharing()&&seasonAt(Date.now())&&'Not ranked. Season games are bowled on Pro lanes.'].filter(Boolean).join(' ')
   $('#rewardsNote').hidden=!note;$('#rewardsNote').textContent=note
   if(r.ranked)seasonOf(r.name).then(text=>{if(text&&rows[at]===r&&box.open){$('#rewardsNote').hidden=false;$('#rewardsNote').textContent=text}}).catch(()=>{})
   invite(r,p);shop(r,p);aim(r)
   const last=at===rows.length-1
   $('#rewardsOn').textContent=last?again:'Next: '+rows[at+1].name
   $('#rewardsOn').onclick=()=>{if(last){box.close();return}at++;page()}
   $('#rewardsHome').onclick=()=>{leave=home;box.close()}
   $('#rewardsStats').onclick=()=>openProgress([r.name,...rows.filter(o=>o!==r).map(o=>o.name)],mode)
   // The show: first the badges, then the stars.
   const steps=[...patches.map(li=>()=>{li.classList.add('in');sfx('gleam')})],count=n=>{$('#starCount').textContent=n}
   const total=Math.max(0,r.stars),parts=[...patches,...$('#starSum').children,$('#rewardsCard'),$('#rewardsShop'),$('#rewardsGoal')]
   box.scrollTop=0
   rush=()=>{for(const t of timers.splice(0))clearTimeout(t);for(const e of parts)e.classList.add('in');count(total);rush=()=>{}}
   for(const e of parts)e.classList.remove('in')
   if(still){rush();return}
   count(0)
   let t=350
   for(const step of steps){later(t,step);t+=420}
   for(const li of $('#starSum').children)later(t,()=>li.classList.add('in'))
   const pace=Math.min(110,900/Math.max(1,total))
   for(let n=1;n<=total;n++)later(t+=pace,()=>{count(n);if(pace>60||n%3===0||n===total)sfx('adjust')})
   later(t+=250,()=>{$('#starCount').parentElement.classList.remove('full');void box.offsetWidth;$('#starCount').parentElement.classList.add('full');sfx('score');$('#rewardsCard').classList.add('in');$('#rewardsShop').classList.add('in')})
   later(t+=260,()=>{$('#rewardsGoal').classList.add('in');rush=()=>{}})
 }
 function invite(r,p){
   const card=$('#rewardsCard'),go=$('#rewardsCardGo');card.hidden=!offer||!p||!(first&&!at||r.best);if(card.hidden)return
   $('#cardArt').style.backgroundImage=models?'url('+portrait(p.look,{width:150,height:150})+')':'none';$('#cardArt').hidden=!models
   $('#cardTitle').textContent=r.best?'Keep your personal best':'Keep this score'
   $('#cardText').textContent='A bowling card keeps your scores, stars and look on every device you use. No account needed.'
   go.hidden=false
   go.onclick=()=>{rush();offer(r.name,name=>{
     offer=null;r.name=p.name=name;go.hidden=true
     $('#cardTitle').textContent='It’s on your card';$('#cardText').textContent='From now on you bowl as '+name+'.'
     if(rows.length>1)$('#rewardsWho').textContent=name
   })}
 }
 function shop(r,p){
   const card=$('#rewardsShop'),record=progressOf(r.name),id=p&&pickOffer(record,p.look,r.id);card.hidden=!id
   if(!id)return
   const cut=id.indexOf(':'),key=id.slice(0,cut),item=id.slice(cut+1),pay=$('#rewardsBuy'),{price}=priceOf(id),short=price-balance(record)
   const art=key==='skin'?pictureUrl(skins.findIndex(s=>s.name===item)):models?'url('+portrait(wear(p.look,key,item),{view:['hat','glasses'].includes(key)?'head':'body',move:key==='move'?item:undefined,width:150,height:['hat','glasses'].includes(key)?150:190})+')':'none'
   $('#offerArt').style.backgroundImage=art;$('#offerArt').className=key==='skin'?'ball':'';$('#offerArt').hidden=art==='none'
   $('#offerName').textContent=title(id)
   $('#offerText').textContent=short>0?'You have '+stars(balance(record))+', and it costs '+price+'.':'You have '+stars(balance(record))+' to spend.'
   pay.textContent=short>0?'Need '+short+' more ★':'Buy for ★ '+price;pay.disabled=short>0
   pay.onclick=()=>{
     rush()
     if(!buy(r.name,id)){shop(r,p);return}
     if(key==='skin')p.skin=skins.findIndex(s=>s.name===item);else p.look=wear(p.look,key,item)
     keep(p);sfx('gleam')
     $('#offerText').textContent=(key==='skin'?'You bowl with it next.':key==='move'?'You do it at the next strike.':'You are wearing it now.')+' '+stars(balance(progressOf(r.name)))+' left.'
     pay.textContent='Yours!';pay.disabled=true;$('#rewardsOn').focus({preventScroll:true})
   }
 }
 function aim(r){
   const goal=nextGoal(r.name),card=$('#rewardsGoal')
   $('#goalName').textContent=goal.title+(goal.target?' · '+goal.at+' / '+goal.target:'');$('#goalWhat').textContent=goal.text
   const bar=$('#goalBar');bar.hidden=!goal.target;if(goal.target)bar.firstChild.style.width=Math.round(100*goal.at/goal.target)+'%'
   // Another game than this one needs a way there.
   const go=$('#goalPlay');go.hidden=!play||goal.mode===undefined||modes[goal.mode]===mode;go.textContent='Play '+(modes[goal.mode]?.name??'')
   go.onclick=()=>{leave=()=>play(goal.mode);box.close()}
   card.hidden=false
 }
 box.onclick=e=>{if(!e.target.closest('button'))rush()}
 box.onclose=()=>{for(const t of timers.splice(0))clearTimeout(t);leave()}
 page();if(!box.open)box.showModal();$('#rewardsOn').focus({preventScroll:true})
}
