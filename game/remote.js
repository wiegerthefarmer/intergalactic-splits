// The remote of a TV. It has arrows, OK, Back and sometimes four colors, and none of the
// letters a keyboard has. On the lane OK goes from standing to aiming to throwing.
// In menus the arrows move between the buttons on screen, like a controller does.
import {step} from './pad.js'

export const onTV=/web0s|webos.?tv|tizen|smart-?tv/i.test(navigator.userAgent)||new URLSearchParams(location.search).has('tv')
// Red, green, yellow and blue, as the keys of a keyboard.
const colors={403:'g',404:'b',405:'v',406:'l'}
export const remoteKeys='<div><span><b>← →</b> <span class=moveTip>Move</span><span class=aimTip>Aim</span></span><span><b>↑ ↓</b> <span class=moveTip>Hook</span><span class=aimTip>Power</span></span><span><b>OK</b> <span class=moveTip>Next</span><span class=aimTip>Throw</span></span><span><b>Back</b> <span class=moveTip>Quit</span><span class=aimTip>Move again</span></span></div>'
const backKeys=[461,10009]
const typing=el=>el?.matches?.('input:not([type=range]),textarea')

export function remote(game){
 if(!onTV)return
 document.body.classList.add('remote','keyboard')
 let sent=false
 // Press a key of the keyboard, so that the remote does exactly what the keyboard does.
 function press(key){
   if(document.activeElement!==document.body)document.activeElement?.blur()
   sent=true
   try{document.body.dispatchEvent(new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true}))}finally{sent=false}
 }
 // The keyboard of the TV covers half the screen as soon as a name has the focus, so it
 // waits for OK.
 addEventListener('focusin',e=>{if(typing(e.target)&&!e.target.dataset.write)e.target.readOnly=true})
 addEventListener('focusout',e=>{if(typing(e.target)){e.target.readOnly=false;delete e.target.dataset.write}})
 function write(el){
   if(el.dataset.write)return false
   el.blur();el.dataset.write=1;el.readOnly=false;el.focus()
   return true
 }
 addEventListener('pointerdown',e=>{if(typing(e.target)){e.target.dataset.write=1;e.target.readOnly=false}},true)
 function leave(){
   const system=window.webOSSystem??window.PalmSystem
   system?.platformBack?system.platformBack():window.close()
 }
 function back(){
   const menu=game.menu()
   if(menu?.id==='entrance'||menu?.id==='intro')leave()
   // A room asks for a second press before it lets go.
   else if(menu?.id==='lobby')document.querySelector('#leave').click()
   else if(document.querySelector('#duels').open)document.querySelector('#duels .exit').click()
   else if(menu||game.looking())game.back()
   else if(document.body.classList.contains('unfolded')||document.body.classList.contains('aiming'))press(document.body.classList.contains('unfolded')?'Escape':'Enter')
   // It asks first, and the game can be resumed later.
   else document.querySelector('#reset').click()
 }
 addEventListener('keydown',e=>{
   if(sent)return
   const code=e.keyCode,menu=game.menu(),swallow=()=>{e.preventDefault();e.stopImmediatePropagation()}
   if(backKeys.includes(code)){swallow();if(!e.repeat)back();return}
   if(menu?.id==='entrance')return
   const dx=(code===39)-(code===37),dy=(code===40)-(code===38),ok=code===13
   if(menu){
     // Walking around and the arcade machines read the arrows themselves.
     if(menu.id==='arcade'&&game.arcade()||menu.id==='hall'&&!game.strolling().picking())return
     const el=document.activeElement
     if(el?.matches('canvas')&&menu.contains(el)&&el.tabIndex>=0&&menu.id==='sheet')return
     if(dx&&typing(el)&&el.dataset.write)return
     if(dx||dy){swallow();step(menu,dy?0:dx,dy)}
     else if(ok&&typing(el)){if(write(el))swallow()}
     else if(ok&&(!menu.contains(el)||!el.matches('button,a,select,input'))){swallow();step(menu,0,1)}
     return
   }
   if(colors[code]){swallow();if(!e.repeat)press(colors[code]);return}
   if(ok){
     swallow();if(e.repeat)return
     if(game.looking())game.back()
     else press(game.ready()&&!document.body.classList.contains('aiming')?'Enter':' ')
   }else if(dy&&game.ready()&&!document.body.classList.contains('aiming')){swallow();press(dy<0?'d':'a')}
   else if((dx||dy)&&document.activeElement!==document.body){swallow();press(e.key)}
 },true)
}
