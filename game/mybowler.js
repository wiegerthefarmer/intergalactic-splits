// My bowler: everything about one bowler in one place, straight from the main menu.
import {regulars,keepBowler,nameOf} from './setup.js'
import {openLocker,openBalls} from './locker.js'
import {portrait} from './stage.js'
import {skins,pictureUrl} from './skins.js'
import {styles,heldAs} from './shots.js'
import {dealLook} from './looks.js'
const $=s=>document.querySelector(s),box=$('#mybowler')
let who,models=true,closed=()=>{}
// Whoever bowled here last comes first. A new visitor gets a bowler to start from.
function people(){
 const list=regulars()
 if(list.length)return list
 const fresh={name:'',hand:1,bumpers:false,granny:false,two:false,skin:0,look:dealLook([])}
 keepBowler(fresh);return regulars()
}
const keep=()=>{keepBowler(who,who.seat,true);render()}
function choice(host,items,chosen,pick){
 host.replaceChildren(...items.map((name,i)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name
  b.setAttribute('aria-pressed',String(i===chosen));b.onclick=()=>{pick(i);keep();host.children[i].focus()}
  return b
 }))
}
function render(){
 const list=people(),pick=$('#bowlerWho')
 who=list.find(p=>p.called===who?.called)??list[0]
 who.skin??=0;who.look??=dealLook([])
 $('#bowlerName').textContent=who.called
 pick.parentNode.hidden=list.length<2
 pick.replaceChildren(...list.map(p=>new Option(p.called,p.called,false,p===who)))
 $('#bowlerLook').hidden=!models
 if(models)$('#bowlerLook i').style.backgroundImage='url('+portrait(who.look,{view:'body',width:200,height:300})+')'
 $('#bowlerBall i').style.backgroundImage=pictureUrl(who.skin);$('#bowlerBall small').textContent=skins[who.skin].name
 choice($('#bowlerHand'),['Left','Right'],who.hand===-1?0:1,i=>{who.hand=i?1:-1})
 choice($('#bowlerStyle'),styles.map(s=>s.name),styles.indexOf(heldAs(who)),i=>{const {granny=false,two=false}=styles[i];Object.assign(who,{granny,two})})
}
$('#bowlerWho').onchange=e=>{who={called:e.target.value};render()}
const shop=(open,title,button)=>()=>open(who,{title,name:nameOf(who,who.seat),models,done(){keep();$(button).focus()}})
$('#bowlerLook').onclick=shop(openLocker,'Pro Shop','#bowlerLook')
$('#bowlerBall').onclick=shop(openBalls,'Pick a ball','#bowlerBall')
$('#bowlerClose').onclick=()=>box.close()
box.addEventListener('close',()=>closed())
// `onClose` runs each time that it shuts.
export function openMyBowler(options){
 ;({models,closed}=options);who=null;render();box.showModal();box.scrollTop=0
}
