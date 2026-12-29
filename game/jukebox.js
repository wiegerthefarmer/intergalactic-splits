// The jukebox up close: a wall of title strips to pick a song from.
import {songs,shelves,play,pause,resume,skip,state,listen} from './songs.js'
import {songVolume,setSongVolume} from './effects.js'

const $=s=>document.querySelector(s),dialog=$('#jukebox'),clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const strips=songs.map((song,i)=>{
 const b=document.createElement('button');b.type='button'
 b.innerHTML='<i></i><b></b><span></span><u><s></s><s></s><s></s></u>'
 b.children[0].textContent=song.key;b.children[1].textContent=song.title;b.children[2].textContent=song.style+' · '+clock(song.long)
 b.onclick=()=>{const now=state();if(now.index===i)now.on?pause():resume();else play(i)}
 return b
})
let timer
function show(){
 if(!dialog.open)return
 const {index,on,wanted,trouble,at,long}=state(),song=songs[index]
 strips.forEach((b,i)=>{b.classList.toggle('playing',i===index&&wanted);b.setAttribute('aria-pressed',String(i===index&&on))})
 $('#jukeSong').textContent=trouble||(!song?'Pick a song':wanted&&!on?song.title+' …':song.title)
 $('#jukeSong').classList.toggle('trouble',!!trouble)
 $('#jukeTime').textContent=song&&!trouble?clock(at)+' / '+clock(long):''
 $('#jukeBar').style.transform='scaleX('+(song?Math.min(1,at/long):0)+')'
 $('#jukePlay').textContent=wanted?'Pause':'Play';$('#jukeNext').disabled=index<0
 dialog.classList.toggle('on',on)
}
listen(show)
// The strips hang under the name of their shelf.
$('#jukeList').replaceChildren(...shelves.flatMap(name=>{
 const head=Object.assign(document.createElement('h3'),{textContent:name}),own=strips.filter((_,i)=>songs[i].shelf===name)
 return [head,...own]
}))
const volume=$('#jukeVolume')
function level(){
 const v=songVolume();volume.value=v;volume.style.setProperty('--at',v*10+'%');volume.setAttribute('aria-valuetext',v?v+' of 10':'Off')
 $('#jukeLevel').textContent=v||'Off'
}
volume.oninput=()=>{setSongVolume(+volume.value);level()}
level()
$('#jukePlay').onclick=()=>state().wanted?pause():resume()
$('#jukeNext').onclick=()=>skip(1)
$('#jukeDone').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>clearInterval(timer)
export function openJukebox(){
 if(dialog.open)return
 dialog.showModal();show();clearInterval(timer);timer=setInterval(show,500)
 const strip=strips[Math.max(0,state().index)];strip.focus({preventScroll:true});strip.scrollIntoView({block:'nearest'})
}
