// Reactions between friends on separate phones. Whoever waits can cheer, clap slowly,
// flex or throw a napkin. Their puppet does it in front of the bench, and in a small
// picture on everyone's screen, so whoever is up sees it too.
import {portrait} from './stage.js'
import {sfx,blip} from './effects.js'

export const reactions=[
 {name:'Cheer',emoji:'🎉',move:'Cheer',frames:[.02,.27],beat:260,says:['Let’s go!','You’ve got this!','Woo-hoo!']},
 {name:'Slow clap',emoji:'👏',move:'Applaud',frames:[.2,.5],beat:375,says:['Clap. Clap. Clap.','Bravo. Really.','Wow. Just wow.']},
 {name:'Flex',emoji:'💪',move:'Flex',frames:[1.6,2.3],beat:420,says:['Beat that!','Too easy.','Who’s next?']},
 {name:'Napkin',emoji:'🧻',move:'Toss',frames:[.4,.62],beat:430,says:['Catch!','Napkin!','You’ve got mustard on you.']}
]
const key='neon-lanes.reactions',$=s=>document.querySelector(s)
let on=true,changed=()=>{}
try{on=localStorage.getItem(key)!=='off'}catch{}
export const reacts=()=>on
export function setReacts(value){on=value;if(!on)$('#reacts').replaceChildren();try{localStorage.setItem(key,on?'on':'off')}catch{}changed()}
// Reactions from people who watch the broadcast stay out of the way: a small bubble with
// the emoji and who sent it, just above whatever is at the bottom of the screen. No sound.
let leaving,placing
export function whisper({player,kind}){
 const r=reactions[kind];if(!on||!r||document.hidden)return
 const bubble=$('#fanNote')
 // The instructions below can come, go or wrap while the bubble is up.
 const place=()=>{
   const tops=document.body.classList.contains('live')?[]:[...$('footer').children].map(e=>e.getBoundingClientRect()).filter(b=>b.width&&b.height&&b.top>innerHeight*.4&&b.right>innerWidth*.56).map(b=>b.top)
   bubble.style.bottom=tops.length?innerHeight-Math.min(...tops)+10+'px':''
 }
 bubble.textContent=r.emoji+' '+player.name;bubble.hidden=false;place()
 clearTimeout(leaving);clearInterval(placing);placing=setInterval(place,100)
 leaving=setTimeout(()=>{bubble.hidden=true;clearInterval(placing)},2600)
}
export const onReacts=action=>{changed=action}

function noise(kind,look){
 if(kind===0){sfx('cry',{kind:look?.kind,how:'joy'});for(const [i,n] of [0,4,7].entries())blip({f:523*2**(n/12),long:.12,level:.05,type:'triangle',delay:i*.08})}
 if(kind===1)for(let i=0;i<3;i++)blip({f:1500,long:.09,level:.32,type:'noise',delay:.3+i*.75})
 if(kind===2)for(const [i,n] of [0,5].entries())blip({f:196*2**(n/12),long:.2+i*.25,level:.09,type:'sawtooth',delay:i*.16})
 if(kind===3){blip({f:900,long:.3,level:.16,type:'noise',delay:.25});blip({f:420,long:.1,level:.3,type:'noise',delay:.72})}
}
const paper='<svg viewBox="0 0 60 60"><path fill="#fffdf6" d="M7 12l20-6 24 5 4 21-6 21-23 3-20-7-2-20z"/><path fill="#e4ddcd" d="M27 6l4 22-24-16zM31 28l24 4-6 21zM31 28l-5 28-20-7z"/><path fill="none" stroke="#ff7b9c" stroke-width="1.6" stroke-dasharray="3 3" d="M12 15l15-5 20 4 3 17-5 18-18 3-16-6-2-15z"/></svg>'
// `free` says whether nobody here has a finger on the ball. A reaction waits for that,
// so it never gets in the way of a throw. `still` is for when animations are off.
export function reactor({models,free,still}){
 const wait=action=>{let n=0;(function look(){if(free()||++n>30)action();else setTimeout(look,100)})()}
 // `target` is true on the phone of whoever is up.
 return function show({player,kind,turn=0,target=false}){
   const r=reactions[kind];if(!on||!r||document.hidden)return
   wait(()=>{
     const box=$('#reacts'),card=document.createElement('div'),bubble=document.createElement('p'),puppet=document.createElement('i'),name=document.createElement('b')
     bubble.textContent=r.says[turn%r.says.length];name.textContent=player.name;card.append(bubble)
     if(models){
       const shot=at=>'url('+portrait(player.look,{view:'body',move:r.move,at,width:140,height:176})+')'
       puppet.style.backgroundImage=shot(r.frames[0]);card.append(puppet)
       if(!still())setTimeout(()=>{const pictures=r.frames.map(shot);let n=1
         const flip=setInterval(()=>{if(!card.isConnected){clearInterval(flip);return}puppet.style.backgroundImage=pictures[n++%2]},r.beat)},r.beat)
     }
     card.append(name);while(box.children.length>2)box.firstChild.remove()
     box.append(card);setTimeout(()=>card.classList.add('off'),2600);setTimeout(()=>card.remove(),2950)
     noise(kind,player.look)
     if(kind===3&&!still()){
       const napkin=document.createElement('div'),from=card.getBoundingClientRect();napkin.className='napkin'+(target?' mine':'');napkin.innerHTML=paper
       napkin.style.setProperty('--x',from.x+from.width*.6+'px');napkin.style.setProperty('--y',from.y+from.height*.4+'px')
       box.parentElement.append(napkin);napkin.onanimationend=()=>napkin.remove();setTimeout(()=>napkin.remove(),2600)
     }
   })
 }
}
