// The sound panel: a fader for each part of the alley, and one switch for all of it.
import {level,setLevel,taste,mute,hushed,onLevels} from './effects.js'

const $=s=>document.querySelector(s),dialog=$('#mixer')
const channels=[
 ['music','Jukebox','Songs and the title music','<path d="M9 18V5l11-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2.6"/><ellipse cx="17" cy="16" rx="3" ry="2.6"/>'],
 ['pa','PA announcer','News, names, strikes, spares','<path d="M3 10v4h4l9 5V5l-9 5zM8 14l1.5 6H12l-1-4.5M19.5 9q2 3 0 6"/>'],
 ['ball','Your ball and pins','The roll, the crash, the sweep','<circle cx="12" cy="12" r="9"/><circle cx="10" cy="7.5" r=".9"/><circle cx="14" cy="8" r=".9"/><circle cx="11.5" cy="11" r=".9"/>'],
 ['room','Ambient','The crowd and the other lanes','<circle cx="8" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M2.5 20q0-6.5 5.5-6.5t5.5 6.5M16 14.5q5.5-.8 5.5 5.5"/>'],
 ['extra','Chimes and arcade','Fanfares, buttons, machines','<path d="M6 17V11a6 6 0 0 1 12 0v6l1.5 2h-15zM10 21.5h4"/>']
]
// Shows a volume on its slider and next to it.
export function show(slider,number,part){
 const v=level(part);slider.value=v;slider.style.setProperty('--v',v);slider.setAttribute('aria-valuetext',v?v+' of 10':'Off');number.textContent=v||'Off'
}
// Moving a slider means you want to hear it.
let soon
export function slide(part,value){
 setLevel(part,value);if(hushed())mute(false)
 clearTimeout(soon);soon=setTimeout(taste,220,part)
}
const rows=channels.map(([part,name,about,icon])=>{
 const row=document.createElement('label');row.className=part
 row.innerHTML=`<svg viewBox="0 0 24 24">${icon}</svg><span><b>${name}</b><small>${about}</small></span><i></i><input class=fader type=range min=0 max=10 step=1>`
 const slider=row.querySelector('input'),number=row.querySelector('i');slider.setAttribute('aria-label',name)
 slider.oninput=()=>slide(part,+slider.value)
 return {row,update(){show(slider,number,part)}}
})
$('#faders').replaceChildren(...rows.map(r=>r.row))
onLevels(()=>{
 const off=hushed()
 for(const r of rows)r.update()
 dialog.classList.toggle('off',off);$('#allSound').setAttribute('aria-checked',String(!off))
 $('#levelsReset').disabled=channels.every(([part])=>level(part)===5)
 for(const el of document.querySelectorAll('.waves'))el.style.opacity=off?0:1
 for(const el of document.querySelectorAll('.speaker'))el.setAttribute('aria-label',off?'Settings, sound off':'Settings and sound')
})
export const toggleSound=()=>mute(!hushed())
$('#allSound').onclick=toggleSound
$('#levelsReset').onclick=()=>{for(const [part] of channels)setLevel(part,5)}
$('#levelsDone').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
export function openMixer(){if(!dialog.open){dialog.showModal();$('#dials').scrollTop=0;$('#allSound').focus({preventScroll:true})}}
