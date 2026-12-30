// The jukebox up close: a wall of title strips to pick a song from.
import {songs,shelves,play,pause,resume,skip,state,listen,shuffling,shuffle} from './songs.js'
import {onLevels,ownMusic,setOwnMusic} from './effects.js'
import {openMixer,slide,show as showLevel} from './mixer.js'
import {calm} from './motion.js'

const $=s=>document.querySelector(s),dialog=$('#jukebox'),clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const strips=songs.map((song,i)=>{
 const b=document.createElement('button');b.type='button'
 b.innerHTML='<i></i><b></b><span></span><u><s></s><s></s><s></s></u>'
 b.children[0].textContent=song.key;b.children[1].textContent=song.title;b.children[2].textContent=song.style+' · '+clock(song.long)
 b.onclick=()=>{setOwnMusic(false);const now=state();if(now.index===i)now.on?pause():resume();else play(i)}
 return b
})
// The first strip is for music from another app. A web page cannot play YouTube Music
// itself and Spotify allows no games, so this opens the one the bowler uses and lets it
// play along with the game. The choice stays on this device.
const apps=[
 {name:'YouTube Music',home:'https://music.youtube.com/',find:'https://music.youtube.com/search?q='},
 {name:'Spotify',home:'https://open.spotify.com/',find:'https://open.spotify.com/search/'}
],appKey='neon-lanes.musicApp'
let app=apps[0]
try{app=apps.find(a=>a.name===localStorage.getItem(appKey))??app}catch{}
const own=document.createElement('div'),plug=document.createElement('button'),desk=document.createElement('div')
own.id='jukeOwn';plug.type='button'
plug.innerHTML='<i>♫</i><b>Your own music</b><span>YouTube Music, Spotify or another app</span>'
desk.innerHTML='<p>Open or search in a new tab or app. Start a song there, then come back and bowl. The slider below sets the game, and the buttons of your phone set both. On an iPhone, turn silent mode off to hear the game.</p><div role=group aria-label="Music app"></div><input type=search enterkeyhint=search maxlength=80 autocomplete=off placeholder="Song or artist"><a target=_blank rel="noopener noreferrer"></a>'
own.append(plug,desk)
const [,pick,wish,door]=desk.children
function aim(){
 const words=wish.value.trim()
 door.textContent=words?'Search':'Open';door.href=words?app.find+encodeURIComponent(words):app.home
 door.setAttribute('aria-label',(words?'Search in ':'Open ')+app.name+' (new tab or app)');wish.setAttribute('aria-label','Search '+app.name)
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(apps[i]===app)))
}
const buttons=apps.map(a=>{
 const b=document.createElement('button');b.type='button';b.textContent=a.name
 b.onclick=()=>{app=a;try{localStorage.setItem(appKey,a.name)}catch{};aim()}
 return b
})
pick.append(...buttons)
aim();wish.oninput=aim
wish.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();door.click()}}
plug.onclick=()=>{setOwnMusic(!ownMusic());if(ownMusic())pause();show()}
// The slider is for the jukebox. Over your own music it is for the game, because the
// page cannot reach the volume of another app.
const volume=$('#jukeVolume'),part=()=>ownMusic()&&!state().wanted?'game':'music'
function gauge(){$('#jukeSound label').textContent=part()==='game'?'Game':'Volume';showLevel(volume,$('#jukeLevel'),part())}
let timer
function show(){
 if(!dialog.open)return
 const {index,on,wanted,trouble,at,long}=state(),mine=ownMusic()&&!wanted,song=mine?null:songs[index]
 strips.forEach((b,i)=>{b.classList.toggle('playing',i===index&&wanted);b.setAttribute('aria-pressed',String(i===index&&on))})
 $('#jukeSong').textContent=trouble||(mine?'Your own music':!song?shuffling()?'Press Play for a surprise':'Pick a song':wanted&&!on?song.title+' …':song.title)
 $('#jukeSong').classList.toggle('trouble',!!trouble)
 $('#jukeTime').textContent=song&&!trouble?clock(at)+' / '+clock(long):''
 $('#jukeBar').style.transform='scaleX('+(song?Math.min(1,at/long):0)+')'
 $('#jukePlay').textContent=wanted?'Pause':'Play';$('#jukeNext').disabled=index<0||mine
 $('#jukeShuffle').setAttribute('aria-pressed',String(shuffling()))
 plug.setAttribute('aria-pressed',String(ownMusic()));plug.classList.toggle('playing',mine);desk.hidden=!ownMusic()
 dialog.classList.toggle('on',on)
 gauge()
}
listen(show)
// The strips hang under the name of their shelf. A tab for each shelf jumps there.
const list=$('#jukeList'),heads=shelves.map(name=>Object.assign(document.createElement('h3'),{textContent:name}))
list.replaceChildren(own,...shelves.flatMap((name,n)=>[heads[n],...strips.filter((_,i)=>songs[i].shelf===name)]))
const tabs=heads.map(head=>{
 const b=document.createElement('button');b.type='button';b.textContent=head.textContent
 b.onclick=()=>list.scrollTo({top:head.offsetTop-8,behavior:calm.matches?'auto':'smooth'})
 return b
})
$('#jukeShelves').replaceChildren(...tabs)
// The tab of the shelf in view is lit. At the very end that is the last one.
function shelve(){
 const at=list.scrollTop,end=at+list.clientHeight>=list.scrollHeight-4,now=end?heads.length-1:Math.max(0,heads.findLastIndex(h=>h.offsetTop<=at+60))
 tabs.forEach((b,i)=>b.setAttribute('aria-current',String(i===now)))
}
list.onscroll=shelve
volume.oninput=()=>slide(part(),+volume.value)
onLevels(gauge)
$('#jukeMix').onclick=openMixer
// A song that was not picked by hand can be anywhere on the wall.
const find=()=>strips[state().index]?.scrollIntoView({block:'nearest',behavior:calm.matches?'auto':'smooth'})
$('#jukePlay').onclick=()=>{if(state().wanted)return pause();setOwnMusic(false);resume();find()}
$('#jukeNext').onclick=()=>{skip(1);find()}
$('#jukeShuffle').onclick=()=>shuffle(!shuffling())
$('#jukeDone').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
dialog.onclose=()=>clearInterval(timer)
export function openJukebox(){
 if(dialog.open)return
 dialog.showModal();show();clearInterval(timer);timer=setInterval(show,500)
 const strip=ownMusic()&&!state().wanted?plug:strips[Math.max(0,state().index)];strip.focus({preventScroll:true});strip.scrollIntoView({block:'nearest'});shelve()
}
