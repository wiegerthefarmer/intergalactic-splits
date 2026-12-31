// What a finished game was worth, on a screen of its own after the podium. Every badge
// gets a moment on stage, the streak moves on and the stars fly in. Then there is something to buy with them
// and one thing to go for next. A tap shows all of it at once.
import {awards,progressOf,buy,nextGoal,seasonOf,openProgress} from './progress.js'
import {modes} from './modes.js'
import {pickOffer,priceOf,balance,title,stars} from './unlocks.js'
import {seasonAt} from './season.js'
import {sharing} from './leaderboard.js'
import {wear} from './costumes.js'
import {worth,tomorrow,ahead} from './streak.js'
import {sparkle,fireworks,golden} from './sparkle.js'
import {portrait} from './stage.js'
import {skins,pictureUrl} from './skins.js'

const $=s=>document.querySelector(s),box=$('#rewards')
const offered='neon-lanes.card-offer'
const felt=['#b3202c','#1d6d77','#c98312','#2c3f86','#7a2a6b','#2f7040']
const el=(tag,text='',cls='')=>{const e=document.createElement(tag);e.textContent=text;if(cls)e.className=cls;return e}
// `rows` are what record() in progress.js returned, one for each bowler on this device.
// `offer` opens the page for a bowling card, for a device without one.
// `home` goes to the main menu. `who` finds a bowler by name, and `keep` saves what they put on.
const pinShape='<svg viewBox="0 0 18 40"><path d="M9 1c3 0 4 2 4 5 0 4-2 5-1.500 9 .7 4 5 8 5 14 0 5-2 8-3 10h-9c-1-2-3-5-3-10 0-6 4.300-10 5-14C7 11 5 10 5 6c0-3 1-5 4-5z"/></svg>'
const boxShape='<svg class=box viewBox="0 0 30 40"><path d="M3 20h24v18H3zM1 13h28v7H1zM15 13v25M15 13C6 12 5 3 10 4c3 1 5 5 5 9 0-4 2-8 5-9 5-1 4 8-5 9z"/></svg>'
export function openRewards(rows,{who,keep,mode,again,leave,home,play,sfx,still,models,offer}){
 let first=false
 // The first game asks for a card, and after that only a personal best does.
 if(offer)try{first=!localStorage.getItem(offered);localStorage.setItem(offered,'1')}catch{}
 let at=0,timers=[],rush=()=>{}
 const later=(ms,action)=>timers.push(setTimeout(action,ms))
 function page(){
   for(const t of timers.splice(0))clearTimeout(t)
   const r=rows[at],p=who(r.name),before=progressOf(r.name),purse=balance(before)
   const badges=r.earned.map(code=>awards.findIndex(a=>a[0]===code)).filter(i=>i>=0),games=1,extra=2*badges.length,run=r.streak?.stars??0,strikes=Math.max(0,r.stars-games-extra-run)
   $('#rewardsWho').textContent=rows.length>1?r.name:'Nice bowling!'
   $('#rewardsScore').replaceChildren(el('b',r.score+(r.assisted?'*':'')),el('span',r.best?'Personal best!':modes.indexOf(mode)?mode.name:'points'));$('#rewardsScore').classList.toggle('best',!!r.best)
   const sum=[['Game finished',games],strikes&&[strikes+(strikes===1?' strike':' strikes'),strikes],extra&&[badges.length+(badges.length===1?' badge':' badges'),extra],run&&['Day '+r.streak.days,run]].filter(Boolean)
   $('#starSum').replaceChildren(...sum.map(([text,n])=>{const li=el('li',text+' ');li.append(el('b','+'+n));return li}))
   const patches=badges.map((i,k)=>{
     const [,icon,name,about]=awards[i],li=el('li'),patch=el('b',icon);patch.setAttribute('aria-hidden','true')
     li.style.setProperty('--felt',felt[i%felt.length]);li.style.setProperty('--tilt',(i*5%9-4)*2+'deg');li.title=about;li.append(patch,el('strong',name));return li
   })
   $('#rewardsBadges').replaceChildren(...patches);$('#rewardsBadges').hidden=!patches.length
   const note=[r.assisted&&'* Bowled with Assist.',r.railed&&'Bumper games stay off the leaderboard.',!r.ranked&&!r.railed&&!modes.indexOf(mode)&&sharing()&&seasonAt(Date.now())&&'Not ranked. Season games are bowled on Pro lanes.'].filter(Boolean).join(' ')
   $('#rewardsNote').hidden=!note;$('#rewardsNote').textContent=note
   if(r.ranked)seasonOf(r.name).then(text=>{if(text&&rows[at]===r&&box.open){$('#rewardsNote').hidden=false;$('#rewardsNote').textContent=text}}).catch(()=>{})
   invite(r,p);shop(r,p);aim(r);streak(r,p)
   const last=at===rows.length-1
   $('#rewardsOn').textContent=last?again:'Next: '+rows[at+1].name
   $('#rewardsOn').onclick=()=>{if(last){box.close();return}at++;page()}
   $('#rewardsHome').onclick=()=>{leave=home;box.close()}
   $('#rewardsStats').onclick=()=>openProgress([r.name,...rows.filter(o=>o!==r).map(o=>o.name)],mode)
   // The show: first the badges, then the stars.
   const count=n=>{$('#starCount').textContent=n}
   const total=Math.max(0,r.stars),parts=[...patches,...$('#starSum').children,$('#rewardsStreak'),$('#rewardsScore'),$('#rewardsCard'),$('#rewardsShop'),$('#rewardsGoal')]
   box.scrollTop=0
   rush=()=>{for(const t of timers.splice(0))clearTimeout(t);clear();for(const e of parts)e.classList.add('in');count(total);rush=()=>{}}
   clear();for(const e of parts)e.classList.remove('in')
   if(still){rush();return}
   count(0)
   let t=350
   if(r.best)later(t,()=>{$('#rewardsScore').classList.add('in');sparkle($('#rewardsScore').lastChild,1)})
   else $('#rewardsScore').classList.add('in')
   if(r.best)t+=450
   // The more there are, the less time each one takes.
   const long=patches.length>2?850:1250
   badges.forEach((i,k)=>{later(t,()=>present(awards[i],patches[k],k,long));t+=long+330})
   if(r.streak){
     if(r.streak.gift){later(t,()=>unwrap(r.streak,p));t+=2700}
     later(t,()=>{
       const card=$('#rewardsStreak'),pin=card.querySelector('.now');clear();card.classList.add('in');sfx('badge',badges.length)
       if(card.offsetTop+card.offsetHeight>box.scrollTop+box.clientHeight-90)box.scrollTop=card.offsetTop-120
       pin.style.animation='none';void pin.offsetWidth;pin.style.animation='';later(260,()=>sparkle(pin,2,golden))
     });t+=950
     later(t-60,()=>{box.scrollTop=0})
   }
   const pills=[...$('#starSum').children],from=pills.flatMap(li=>Array(+li.lastChild.textContent).fill(li))
   for(const li of pills)later(t,()=>li.classList.add('in'))
   t+=200
   const pace=Math.min(110,900/Math.max(1,total))
   for(let n=1;n<=total;n++){
     t+=pace
     // A big win sends one star for every few it counts.
     if(n%Math.ceil(total/14)===0||n===total)later(t,()=>fly(from[n-1]))
     later(t+380,()=>{count(n);if(pace>60||n%3===0||n===total)sfx('star',n)})
   }
   t+=380
   later(t+=250,()=>{$('#starCount').parentElement.classList.remove('full');void box.offsetWidth;$('#starCount').parentElement.classList.add('full');sfx('gleam');sparkle($('#starBox'),total>7?3:total>3?2:1,golden);$('#rewardsCard').classList.add('in');$('#rewardsShop').classList.add('in')})
   later(t+=260,()=>{$('#rewardsGoal').classList.add('in');rush=()=>{}})
 }
 // Whatever is on stage or on its way goes at once.
 function clear(){$('#spot').hidden=true;$('#spotArt').replaceChildren();for(const s of box.querySelectorAll('.flyStar'))s.remove()}
 function show(name,text,...art){
   const spot=$('#spot');spot.hidden=true;spot.className='';$('#spotArt').replaceChildren(...art);$('#spotName').textContent=name;$('#spotText').textContent=text
   void spot.offsetWidth;spot.hidden=false
 }
 // A badge spins in, is held up for `long` and then flies to its place.
 function present([,icon,name,about],place,k,long){
   const big=el('b',icon);big.style.cssText=place.style.cssText
   show(name,about,big)
   later(330,()=>{sfx('badge',k);sparkle(big,3)})
   later(long,()=>{
     const a=big.getBoundingClientRect(),b=place.firstChild.getBoundingClientRect(),tilt=place.style.getPropertyValue('--tilt')
     $('#spot').className='going'
     big.animate({transform:`translate(${b.x+b.width/2-a.x-a.width/2}px,${b.y+b.height/2-a.y-a.height/2}px) scale(${b.width/a.width}) rotate(${tilt})`},{duration:280,easing:'cubic-bezier(.5,0,.8,.6)',fill:'forwards'})
   })
   later(long+285,()=>{clear();place.classList.add('in');sparkle(place.firstChild,1)})
 }
 // The present of the streak: a capsule that rattles, bursts and shows what was in it.
 function unwrap({days,gift},p){
   const capsule=el('div','','capsule');capsule.append(el('i'),el('i'))
   show(days+' days in a row!',gift.startsWith('skin:')&&worth(days).prize===gift?'Only a streak wins this one':'A present from the pro shop',capsule);sfx('rattle')
   later(680,()=>{
     const thing=el('div','','thing');thing.style.backgroundImage=art(gift,p)
     capsule.classList.add('open');capsule.style.animation='none';$('#spotArt').prepend(thing);$('#spotName').textContent=proper(title(gift))
     sfx('jackpot');fireworks(box,4)
   })
 }
 function fly(pill){
   if(!pill)return
   const a=pill.getBoundingClientRect(),b=$('#starBox').getBoundingClientRect(),star=el('i','★','flyStar'),x=a.x+a.width/2,y=a.y+a.height/2,to=[b.x+b.width/2,b.y+b.height/2]
   box.append(star);const side=(Math.random()-.5)*120
   star.animate([{transform:`translate(${x}px,${y}px) scale(.6)`},{transform:`translate(${(x+to[0])/2+side}px,${(y+to[1])/2+20}px) scale(1.5) rotate(140deg)`},{transform:`translate(${to[0]}px,${to[1]}px) scale(.8) rotate(300deg)`}],{duration:380,easing:'ease-in'}).onfinish=()=>star.remove()
 }
 // The seven days of this week, with today's pin the last one lit.
 function streak(r,p){
   const card=$('#rewardsStreak'),s=r.streak;card.hidden=!s;if(!s)return
   const day=(s.days-1)%7,start=s.days-1-day,use=$('#streakUse'),next=ahead(progressOf(r.name),s.days)
   $('#streakDays').textContent=s.days===1?'Your streak starts today':s.days+'-day streak'
   $('#streakNext').textContent='Bowl tomorrow for '+tomorrow(s.days)
   $('#streakPins').replaceChildren(...Array.from({length:7},(_,i)=>{
     const {stars}=worth(start+i+1),li=el('li','',(i<=day?'on':'')+(i===day?' now':''));li.innerHTML=stars?pinShape:boxShape;li.append(stars?'★'+stars:'Gift');return li
   }))
   const said=s.gift?'You won: '+title(s.gift)+'.':next&&s.days>1?next.left+(next.left===1?' day':' days')+' to the '+title(next.id)+'.':next?'Seven days in a row win the '+title(next.id)+'.':''
   $('#streakWon').textContent=said
   const image=s.gift?art(s.gift,p):next?art(next.id,p):'none';$('#streakArt').style.backgroundImage=image;$('#streakArt').hidden=image==='none'
   use.hidden=!s.gift||!p;use.disabled=false
   if(use.hidden)return
   use.textContent=s.gift.startsWith('skin:')?'Bowl with it':s.gift.startsWith('move:')?'Use it now':'Wear it now'
   use.onclick=()=>{rush();puton(p,s.gift);sfx('gleam');sparkle(use,2);use.textContent='Done!';use.disabled=true;$('#rewardsOn').focus({preventScroll:true})}
 }
 const split=id=>{const cut=id.indexOf(':');return [id.slice(0,cut),id.slice(cut+1)]}
 const proper=text=>text[0].toUpperCase()+text.slice(1)
 function art(id,p){
   const [key,item]=split(id),head=['hat','glasses'].includes(key)
   return key==='skin'?pictureUrl(skins.findIndex(s=>s.name===item)):models&&p?'url('+portrait(wear(p.look,key,item),{view:head?'head':'body',move:key==='move'?item:undefined,width:150,height:head?150:190})+')':'none'
 }
 function puton(p,id){
   const [key,item]=split(id)
   if(key==='skin')p.skin=skins.findIndex(s=>s.name===item);else p.look=wear(p.look,key,item)
   keep(p)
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
   const [key]=split(id),pay=$('#rewardsBuy'),{price}=priceOf(id),short=price-balance(record)
   const image=art(id,p)
   $('#offerArt').style.backgroundImage=image;$('#offerArt').className=key==='skin'?'ball':'';$('#offerArt').hidden=image==='none'
   $('#offerName').textContent=title(id)
   $('#offerText').textContent=short>0?'You have '+stars(balance(record))+', and it costs '+price+'.':'You have '+stars(balance(record))+' to spend.'
   pay.textContent=short>0?'Need '+short+' more ★':'Buy for ★ '+price;pay.disabled=short>0
   pay.onclick=()=>{
     rush()
     if(!buy(r.name,id)){shop(r,p);return}
     puton(p,id);sfx('gleam');sparkle($('#offerArt').hidden?pay:$('#offerArt'),2)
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
 box.onclose=()=>{for(const t of timers.splice(0))clearTimeout(t);clear();leave()}
 page();if(!box.open)box.showModal();$('#rewardsOn').focus({preventScroll:true})
}
