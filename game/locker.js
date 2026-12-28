// The pro shop's fitting room: change every part of a bowler on a live 3D stage.
import {parts,tabs,people,characters,randomLook,sameLook} from './looks.js'
import {stage,portrait} from './stage.js'
import {progressOf,buy} from './progress.js'
import {unlocked,balance,onSale,priceOf,tag,tagged,offer,affordable,title as nameOf,starRules} from './unlocks.js'

const $=s=>document.querySelector(s)
const heads=['kind','mood','glasses','beard','hair','hat']
export function openLocker(player,{title,name,done,sfx}){
 const who=name??title,note=$('#unlockNote'),till=$('#buy'),surprise=$('#shuffle')
 let record=progressOf(who),wanted
 const may=id=>unlocked(record)(id)
 // Whatever is being tried on takes the place of Surprise me with its price.
 function tally(id){
   const sales=onSale(record).length;wanted=id
   note.replaceChildren('★ '+balance(record)+' to spend'+(id||!sales?'':'  ·  '+sales+' on sale today'))
   till.hidden=!id;surprise.hidden=!!id
   if(!id)return
   const {full,sale}=priceOf(id)
   note.append('  ·  '+nameOf(id));if(sale){const old=document.createElement('s');old.textContent='★ '+full;note.append(' ',old)}
   till.textContent=offer(record,id);till.setAttribute('aria-disabled',String(!affordable(record,id)))
 }
 till.onclick=()=>{
   const id=wanted
   if(!id||!affordable(record,id))return
   if(!buy(who,id)){record=progressOf(who);tally(id);return}
   record=progressOf(who)
   const [part,item]=id.split(':');player.look={...player.look,[part]:item}
   changed();show.dance(player.look.move);sfx?.('gleam');tally()
   note.textContent='Yours: '+nameOf(id)+'  ·  ★ '+balance(record)+' left'
   $('#dressed').focus({preventScroll:true})
 }
 const why=$('#starWhy'),rules=$('#starRules')
 rules.hidden=true;why.setAttribute('aria-expanded','false')
 rules.textContent=starRules+' Tap something with a price to try it on.'
 why.onclick=()=>{rules.hidden=!rules.hidden;why.setAttribute('aria-expanded',String(!rules.hidden))}
 const box=$('#locker'),bar=$('#tabs'),options=$('#wardrobe'),show=stage()
 let tab=0,queue=[],timer,open=true
 const refresh=()=>show.solo(player)
 // Pictures are drawn one at a time so that the stage keeps moving.
 function paint(){
   if(!open)return
   const next=queue.shift()
   if(!next)return
   if(next.isConnected)next.style.backgroundImage='url('+portrait(...next.shot)+')'
   timer=setTimeout(paint,12)
 }
 function picture(look,view,move){
   const i=document.createElement('i');i.className=view
   i.shot=[look,{view,move,width:view==='head'?116:120,height:view==='head'?116:160}]
   queue.push(i)
   return i
 }
 function draw(){
   queue=[];clearTimeout(timer)
   const place=options.scrollTop
   if(!tab){
     options.replaceChildren(...[['Everyday people',people],['Characters',characters]].flatMap(([title,list])=>{
     const head=document.createElement('div'),grid=document.createElement('div')
     head.className='pickHead';head.textContent=title;grid.className='wear bodies'
     grid.append(...list.map(c=>{
       const b=button(c.name,()=>{tally();player.look={...c.look};changed();show.dance(c.look.move)},sameLook(player.look,c.look))
       b.prepend(picture(c.look,'body'));return b
     }))
     return [head,grid]
     }))
   }else options.replaceChildren(...tabs[tab].keys.flatMap(key=>{
     const {label,list}=parts[key],head=document.createElement('div'),grid=document.createElement('div'),swatch=list[0].color
     head.className='pickHead';head.textContent=label;head.id='wear-'+key
     grid.className=swatch?'swatches':heads.includes(key)?'wear':'wear bodies'
     grid.setAttribute('role','group');grid.setAttribute('aria-labelledby',head.id)
     grid.append(...list.map(o=>{
       const id=key+':'+o.name,locked=player.look[key]!==o.name&&!may(id)
       const b=button(swatch?'':o.label??o.name,()=>{
         if(locked){
           // Try it on without keeping it.
           show.solo({...player,look:{...player.look,[key]:o.name}});if(key==='move')show.dance(o.name)
           tally(id);return
         }
         tally()
         player.look={...player.look,[key]:o.name};changed()
         if(key==='move')show.dance(o.name)
       },player.look[key]===o.name)
       if(locked){b.classList.add('locked');b.classList.toggle('sale',priceOf(id).sale);b.dataset.stars=tag(id)}
       if(swatch){b.style.setProperty('--dye',o.color);b.setAttribute('aria-label',o.name);b.title=o.name}
       if(locked)b.setAttribute('aria-label',(o.label??o.name)+', '+tagged(id))
       if(!swatch)b.prepend(picture({...player.look,[key]:o.name},heads.includes(key)?'head':'body',key==='move'?o.name:undefined))
       return b
     }))
     return [head,grid]
   }))
   options.scrollTop=place
   timer=setTimeout(paint,60)
 }
 function button(text,action,pressed){
   const b=document.createElement('button');b.type='button';b.onclick=action
   const name=document.createElement('span');name.textContent=text;b.append(name)
   b.setAttribute('aria-pressed',String(pressed))
   return b
 }
 function changed(){
   // Redrawing replaces the buttons, so give the focus back to the same one.
   const all=()=>Array.from(options.querySelectorAll('button')),at=all().indexOf(document.activeElement)
   refresh();draw()
   if(at>=0)all()[at]?.focus({preventScroll:true})
 }
 function select(i){
   tab=i;options.scrollTop=0;refresh();tally()
   bar.replaceChildren(...tabs.map((t,n)=>{const b=button(t.name,()=>{select(n);bar.children[n].focus()},n===i);return b}))
   bar.children[i].scrollIntoView?.({block:'nearest',inline:'nearest'})
   draw()
 }
 $('#locker h2').textContent=title
 surprise.onclick=()=>{player.look=randomLook(may);changed();show.dance(player.look.move)}
 $('#dressed').onclick=()=>box.close()
 box.onclose=()=>{open=false;clearTimeout(timer);show.close();options.replaceChildren();done()}
 refresh();select(0);box.showModal();show.open($('#stage'));$('#dressed').focus({preventScroll:true})
}
