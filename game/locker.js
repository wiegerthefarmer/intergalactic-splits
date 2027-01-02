// The pro shop: change every part of a bowler on a live 3D stage, or pick a ball.
import {parts,tabs,people,characters,randomLook,sameLook,itemOf,fitted,colorOf,shows} from './looks.js'
import {stage,portrait} from './stage.js'
import {closet,closetSize} from './closet.js'
import {skins,picture,pictureUrl,pictureReady} from './skins.js'
import {progressOf,buy} from './progress.js'
import {unlocked,wearable,balance,onSale,priceOf,tag,tagged,offer,affordable,wonOnly,daysFor,title as nameOf,starRules} from './unlocks.js'
import {costumes,costumeOf,wear,monthFor,months} from './costumes.js'
import {seasonAt} from './season.js'
import {sparkle} from './sparkle.js'

const $=s=>document.querySelector(s)
// The part of the bowler that each tab is about.
const nearest={Face:'head',Hair:'head',Shirt:'chest',Pants:'legs',Shoes:'feet'}
const heads=['kind','mood','glasses','beard','hair','hat'],views={shoes:'boots',footwear:'boots',top:'chest',pattern:'chest',bottom:'legs'}
// The till shows what a bowler can spend. Whatever is being tried on takes the
// place of Surprise me with its price. `bought` puts it on, as the part it was tried on for.
function till(who,hint,surprise,bought){
 const note=$('#unlockNote'),pay=$('#buy'),why=$('#starWhy'),rules=$('#starRules')
 let record=progressOf(who),wanted,place
 function tally(id,key){
   const sales=onSale(record).length;wanted=id;place=key;unask()
   note.replaceChildren('★ '+balance(record)+' to spend'+(id||!sales?'':'  ·  '+sales+' on sale today'))
   pay.hidden=!id;$('#shuffle').hidden=!surprise||!!id
   if(!id)return
   // Prizes are won on the season board or with a streak, and are never for sale.
   if(wonOnly(id)){pay.hidden=true;$('#shuffle').hidden=!surprise;note.append('  ·  '+nameOf(id)+(daysFor(id)?' is won by bowling '+daysFor(id)+' days in a row':' is won by the top 3 of the '+monthFor(id)+' season'));return}
   const {full,sale}=priceOf(id)
   note.append('  ·  '+nameOf(id));if(sale){const old=document.createElement('s');old.textContent='★ '+full;note.append(' ',old)}
   pay.textContent=offer(record,id);pay.setAttribute('aria-disabled',String(!affordable(record,id)))
 }
 pay.onclick=()=>{
   const id=wanted
   if(!id||wonOnly(id)||!affordable(record,id))return
   if(!buy(who,id)){record=progressOf(who);tally(id,place);return}
   record=progressOf(who);bought(id.slice(id.indexOf(':')+1),place);tally();sparkle($('#stage'),2)
   note.textContent='Yours: '+nameOf(id)+'  ·  ★ '+balance(record)+' left'
   $('#dressed').focus({preventScroll:true})
 }
 rules.hidden=true;why.setAttribute('aria-expanded','false')
 rules.textContent=starRules+' '+hint
 why.onclick=()=>{rules.hidden=!rules.hidden;why.setAttribute('aria-expanded',String(!rules.hidden))}
 return {tally,may:id=>unlocked(record)(id),fits:look=>wearable(record,look)}
}
function button(text,action,pressed){
 const b=document.createElement('button');b.type='button';b.onclick=action
 const name=document.createElement('span');name.textContent=text;b.append(name)
 b.setAttribute('aria-pressed',String(pressed))
 return b
}
function price(b,id,name){
 b.classList.add('locked');b.classList.toggle('sale',!!priceOf(id).sale);b.dataset.stars=tag(id);b.setAttribute('aria-label',name+', '+tagged(id))
}
// A question takes the place of the buttons at the bottom until it is answered, or
// until something else is tapped. The answer that loses nothing has the focus.
function ask(text,no,yes,drops){
 const box=$('#shopAsk'),[a,b]=box.querySelectorAll('button')
 $('#shopAskText').textContent=text
 for(const [el,[label,action]] of [[a,no],[b,yes]]){el.textContent=label;el.onclick=()=>{unask();action?.()}}
 b.className=drops?'drop':'primary'
 $('#shopKeep').hidden=true;box.hidden=false;(drops?a:b).focus({preventScroll:true})
}
function unask(){
 const box=$('#shopAsk'),had=box.contains(document.activeElement)
 box.hidden=true;$('#shopKeep').hidden=false
 if(had)$('#dressed').focus({preventScroll:true})
}
// Pick a ball from the shelf with the chosen one turning on a stand.
export function openBalls(player,{title,name,done,sfx,models=true}){
 const box=$('#locker'),shelf=$('#wardrobe'),host=$('#stage'),label=$('#ballName'),show=models&&stage()
 const {tally,may}=till(name,'Tap a ball with a price to see it up close.',false,item=>{sfx?.('gleam');keep(skins.findIndex(s=>s.name===item))})
 let seen,queue=[],timer
 // Pictures that are not ready are drawn one at a time so that the stand keeps turning.
 function fill(){
   const next=queue.shift();if(!next)return
   next[0].style.backgroundImage=pictureUrl(next[1]);timer=setTimeout(fill,12)
 }
 // Without 3D a large picture takes its place.
 function view(id){
   seen=id;label.firstChild.textContent=skins[id].name
   if(show){show.ball(id,player.hand);show.canvas.setAttribute('aria-label',skins[id].name+' ball. Drag it or use the arrow keys to turn it.')}
   else host.querySelector('canvas')?.remove(),host.append(flat(id))
   for(const [i,b] of [...shelf.querySelectorAll('button')].entries())b.classList.toggle('seen',i===id)
 }
 function flat(id){
   const from=picture(id,560),c=document.createElement('canvas');c.width=c.height=560;c.className='flatBall';c.getContext('2d').drawImage(from,0,0);return c
 }
 function keep(id){player.skin=id;tally();draw();view(id)}
 function draw(){
   const at=[...shelf.querySelectorAll('button')].indexOf(document.activeElement),grid=document.createElement('div')
   grid.className='wear orbs';queue=[];clearTimeout(timer)
   grid.append(...skins.map((s,id)=>{
     const item='skin:'+s.name,locked=id!==player.skin&&!may(item)
     const b=button(s.name,()=>{if(id===seen&&id===player.skin)return;sfx?.('click');if(locked){tally(item);view(id)}else keep(id)},id===player.skin),face=document.createElement('i')
     if(pictureReady(id))face.style.backgroundImage=pictureUrl(id);else queue.push([face,id])
     b.prepend(face)
     if(locked)price(b,item,s.name+' ball')
     return b
   }))
   const place=shelf.scrollTop;shelf.replaceChildren(grid);shelf.scrollTop=place;timer=setTimeout(fill,12)
   if(at>=0)grid.children[at].focus({preventScroll:true})
 }
 const keys=e=>{
   const [x,y]={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key]??[]
   if(x===undefined)return
   e.preventDefault();show.twist(x*.2,y*.2)
 }
 $('#locker h2').textContent=title;$('#tabs').hidden=true;label.hidden=false;label.lastChild.hidden=!show;box.classList.add('balls')
 shelf.scrollTop=0;tally();draw();view(player.skin)
 // A controller's right stick turns the ball. See pad.js.
 box.twist=(x,y)=>show&&show.twist(x,y)
 unask();$('#undress').hidden=true;$('#dressed').textContent='Done';$('#dressed').onclick=()=>box.close()
 box.oncancel=e=>{e.preventDefault();box.close()}
 box.onclose=()=>{
   clearTimeout(timer);box.classList.remove('balls');$('#tabs').hidden=false;label.hidden=true;box.twist=null;shelf.replaceChildren()
   if(show){show.canvas.removeEventListener('keydown',keys);show.canvas.removeAttribute('tabindex');show.canvas.removeAttribute('role');show.canvas.removeAttribute('aria-label');show.close()}
   else host.querySelector('canvas')?.remove()
   done()
 }
 box.showModal()
 if(show){show.open(host);show.canvas.tabIndex=0;show.canvas.setAttribute('role','img');show.canvas.addEventListener('keydown',keys)}
 const now=shelf.querySelectorAll('button')[player.skin];now.scrollIntoView({block:'nearest'});now.focus({preventScroll:true})
}
// `others` are more bowlers to dress, and `swap` hears which one was picked. The bowler
// goes back to what they came in with, unless whoever dresses them says to save it.
export function openLocker(player,{title,name,done,sfx,others=[],swap,start}){
 const surprise=$('#shuffle'),mine=closet(name??title,player.look)
 let before={...player.look},kept=false
 const change=(key,item)=>{player.look=wear(player.look,key,item);mine.change(player.look);changed()}
 const {tally,may,fits}=till(name??title,'Every bowler comes with their own outfit and move. Tap something with a price to try it on.',true,(item,part)=>{
   change(part,item);show.dance(player.look.move);sfx?.('gleam')
 })
 const box=$('#locker'),bar=$('#tabs'),options=$('#wardrobe'),show=stage()
 let tab=0,queue=[],timer,open=true
 const refresh=()=>show.solo(player)
 // Pictures are drawn one at a time so that the stage keeps moving.
 function paint(){
   if(!open)return
   // Those in sight come first.
   const view=options.getBoundingClientRect(),seen=queue.findIndex(i=>{const b=i.getBoundingClientRect();return b.bottom>view.top&&b.top<view.bottom}),[next]=queue.splice(Math.max(0,seen),1)
   if(!next)return
   if(next.isConnected)next.style.backgroundImage='url('+portrait(...next.shot)+')'
   timer=setTimeout(paint,12)
 }
 function shot(look,view,move){
   const i=document.createElement('i');i.className=view
   i.shot=[look,{view,move,width:view==='head'?116:120,height:{head:116,boots:96,chest:112,legs:128}[view]??160}]
   queue.push(i)
   return i
 }
 const called=i=>'Custom '+(i+1)
 // Everyone this bowler made. Whoever is on the stage and is not saved yet is there as well.
 function made(){
   const list=mine.list().map((look,i)=>({name:called(i),look:sameLook(player.look,look)?look:fitted(look,fits(look)),saved:look})),fresh={look:player.look,fresh:true}
   if(!mine.unsaved)return list
   if(mine.at<0)return [...list,{...fresh,name:'New'}]
   list[mine.at]={...fresh,name:called(mine.at)};return list
 }
 // What can be done with the saved bowler on the stage.
 function tools(head){
   head.classList.add('mine');const label=document.createElement('span'),at=mine.at;label.textContent=head.textContent;head.replaceChildren(label)
   if(at<0){if(mine.list().length)head.append(Object.assign(document.createElement('small'),{textContent:'Tap one to edit or delete it'}));return}
   const edit=button('Edit',()=>{mine.edit();select(1);bar.children[1].focus()}),drop=button('Delete',()=>ask('Delete '+called(at)+' for good?',['Keep it'],['Delete',remove],true))
   for(const [b,what] of [[edit,'Edit '],[drop,'Delete ']]){b.removeAttribute('aria-pressed');b.setAttribute('aria-label',what+called(at))}
   head.append(edit,drop)
 }
 function remove(){
   const gone=mine.remove()
   // Nobody can go back to it either.
   const was=sameLook(before,gone)?null:before,next=was??mine.list().at(-1)??people[0].look
   player.look=was?{...was}:fitted(next,fits(next));before={...player.look};mine.pick(next);sfx?.('click');tally();changed();show.dance(player.look.move)
   options.querySelector('.wear [aria-pressed=true]')?.focus({preventScroll:true})
 }
 // Save whoever is on the stage, then go on.
 function keep(go){
   const store=asNew=>{
     const save=()=>{mine.save(asNew);go()}
     if(mine.full(asNew))ask('There is room for '+closetSize+' characters. Replace '+called(0)+', your oldest?',['Go back'],['Replace it',save],true)
     else save()
   }
   if(mine.unsaved&&mine.at>=0&&!mine.editing)ask('Change '+called(mine.at)+', or keep it and save this as a new one?',['Save as new',()=>store(true)],['Change '+called(mine.at),()=>store(false)])
   else store(false)
 }
 // Before somebody else takes the place of a character that is not saved.
 function leave(go){
   if(mine.unsaved)ask('Save this character first?',['Don’t save',go],['Save',()=>keep(go)])
   else go()
 }
 function draw(){
   queue=[];clearTimeout(timer);unask()
   const place=options.scrollTop
   if(!tab){
     options.replaceChildren(...[['Made by you',made()],['Everyday people',people],['Characters',characters]].flatMap(([title,list])=>{
     if(!list.length)return []
     const head=document.createElement('div'),grid=document.createElement('div')
     head.className='pickHead';head.textContent=title;grid.className='wear bodies';if(list[0].saved||list[0].fresh)tools(head)
     grid.append(...list.map(c=>{
       const b=button(c.name,()=>{
         tally();if(c.fresh){show.dance(c.look.move);return}
         leave(()=>{player.look={...c.look};mine.pick(c.saved??c.look);changed();show.dance(c.look.move);options.querySelector('.wear [aria-pressed=true]')?.focus({preventScroll:true})})
       },sameLook(player.look,c.look))
       if(c.fresh){b.classList.add('fresh');b.append(Object.assign(document.createElement('small'),{textContent:'Not saved'}))}
       b.prepend(shot(c.look,'body'));return b
     }))
     return [head,grid]
     }))
   }else{const fit=fits(player.look),keys=tabs[tab].keys.filter(key=>shows(key,player.look));options.replaceChildren(...keys.length?[]:[Object.assign(document.createElement('p'),{className:'prizeNote',textContent:'A ghost floats, so there is nothing to put on down here.'})],...keys.flatMap(key=>{
     // This month's costume comes first, then the rest of the year.
     const now=Math.max(1,seasonAt(Date.now()))-1,list=key==='costume'?[parts[key].list[0],...costumes.map((_,i)=>parts[key].list[1+(now+i)%12])]:parts[key].list
     const {label}=parts[key],head=document.createElement('div'),grid=document.createElement('div'),swatch=key!=='shoes'&&!!list[1].color
     head.className='pickHead';head.textContent=label;head.id='wear-'+key
     const view=heads.includes(key)?'head':views[key]??'body'
     grid.className=swatch?'swatches':view==='body'?'wear bodies':'wear'
     grid.setAttribute('role','group');grid.setAttribute('aria-labelledby',head.id)
     grid.append(...list.map(o=>{
       const id=itemOf(key,o.name),locked=player.look[key]!==o.name&&!fit(id)
       const b=button(swatch?'':o.label??o.name,()=>{
         if(locked){
           // Try it on without keeping it.
           const look=wear(player.look,key,o.name);show.solo({...player,look});if(key==='move'||key==='costume')show.dance(look.move)
           tally(id,key);return
         }
         tally()
         change(key,o.name)
         if(key==='move'||key==='costume')show.dance(player.look.move)
       },player.look[key]===o.name)
       if(swatch){b.style.setProperty('--dye',o.color??colorOf(list.slice(1),player.look.trim));b.classList.toggle('match',!o.color);b.setAttribute('aria-label',o.label??o.name);b.title=o.label??o.name}
       if(locked)price(b,id,o.label??o.name)
       if(!swatch)b.prepend(shot(wear(player.look,key,o.name),view,key==='move'?o.name:key==='costume'?costumeOf({costume:o.name})?.move:undefined))
       if(key==='costume'&&o!==list[0]){const month=monthFor(id);b.append(Object.assign(document.createElement('small'),{className:'month',textContent:seasonAt(Date.now())&&month===months[now%12]?'This month':month}))}
       return b
     }))
     if(key!=='costume')return [head,grid]
     const how=document.createElement('p');how.className='prizeNote';how.textContent='Finish a ranked season in the top 3 to win its costume and move for good. The ranking is on the High Scores sign.'
     return [head,how,grid]
   }))}
   options.scrollTop=place
   timer=setTimeout(paint,60)
 }
 function changed(){
   // Redrawing replaces the buttons, so give the focus back to the same one.
   const all=()=>Array.from(options.querySelectorAll('button')),at=all().indexOf(document.activeElement)
   refresh();draw()
   if(at>=0)all()[at]?.focus({preventScroll:true})
 }
 function select(i){
   tab=i;show.watch(nearest[tabs[i].name]??'head');options.scrollTop=0;refresh();tally()
   bar.replaceChildren(...tabs.map((t,n)=>{const b=button(t.name,()=>{select(n);bar.children[n].focus()},n===i);return b}))
   bar.children[i].scrollIntoView?.({block:'nearest',inline:'nearest'})
   draw()
 }
 $('#locker h2').textContent=title
 const who=$('#shopWho');who.hidden=!others.length;who.replaceChildren(...others.map((n,i)=>new Option(n,i)));who.selectedIndex=others.indexOf(name);$('#locker h2').hidden=!!others.length
 const finish=()=>{kept=true;box.close()},same=()=>sameLook(player.look,before)
 let next=-1;who.onchange=()=>{
   const to=who.selectedIndex,go=()=>{next=to;box.close()}
   if(same())return go()
   who.selectedIndex=others.indexOf(name);ask('Save the new look for '+name+' first?',['Don’t save',go],['Save',()=>keep(()=>{kept=true;go()})])
 }
 surprise.onclick=()=>{
   const go=()=>{player.look=randomLook(may);mine.surprise(player.look);changed();show.dance(player.look.move)}
   if(mine.rolled)go();else leave(go)
 }
 unask();$('#undress').hidden=false;$('#undress').onclick=()=>box.close()
 $('#dressed').textContent='Save';$('#dressed').onclick=()=>same()?finish():keep(finish)
 // Back puts a question away first.
 box.oncancel=e=>{e.preventDefault();if($('#shopAsk').hidden)box.close();else unask()}
 box.onclose=()=>{open=false;zoom.hidden=true;box.twist=null;view.removeEventListener('keydown',keys);for(const a of ['tabindex','role','aria-label'])view.removeAttribute(a);if(!kept)player.look=before;clearTimeout(timer);show.close();options.replaceChildren();who.hidden=true;$('#locker h2').hidden=false;done();if(next>=0)swap(next)}
 // Closer and back, for whoever has no second finger or wheel.
 const zoom=$('#zoom'),[nearer,further]=zoom.children,view=show.canvas
 nearer.onclick=()=>show.closer(1);further.onclick=()=>show.closer(-1)
 const keys=e=>{
   const go={ArrowLeft:()=>show.spin(-.2),ArrowRight:()=>show.spin(.2),ArrowUp:()=>show.slide(.2),ArrowDown:()=>show.slide(-.2),'+':()=>show.closer(1),'=':()=>show.closer(1),'-':()=>show.closer(-1)}[e.key]
   if(!go||e.ctrlKey||e.metaKey||e.altKey)return
   e.preventDefault();go()
 }
 zoom.hidden=false;view.tabIndex=0;view.setAttribute('role','img');view.setAttribute('aria-label','Your bowler. Use the left and right arrow keys to turn, plus and minus to zoom, and up and down to look around up close.');view.addEventListener('keydown',keys)
 // A controller's right stick turns the bowler, and looks up and down when close.
 box.twist=(x,y)=>{if(x)show.spin(x);if(y)show.slide(-y)}
 show.hear(({closer,back})=>{nearer.setAttribute('aria-disabled',String(!closer));further.setAttribute('aria-disabled',String(!back))})
 refresh();select(Math.max(0,tabs.findIndex(t=>t.name===start)));box.showModal();show.open($('#stage'));$('#dressed').focus({preventScroll:true})
}
