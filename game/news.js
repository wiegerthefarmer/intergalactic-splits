// The chalkboard by the door says what changed in the game since somebody was last here.
// Add a line on top of the list in the same change that makes it true, so that nobody
// reads about something that is not there yet. Write what a player notices, not how it
// was made. The id is what a device remembers, so never change or reuse one. Seasons
// have a sign of their own.
import {bowlers,progressOf} from './progress.js'

export const news=[
 {id:'quiet-hold',day:'2027-01-02',icon:'eye',title:'Tips leave once you know them',text:'The line about letting go or pulling back leaves after three strikes. Turn on Coach in Settings to see it again.'},
 {id:'closer-look',day:'2027-01-02',icon:'eye',title:'A closer look at your bowler',text:'In the pro shop, pinch, scroll or press + to zoom in. My bowler now shows you from head to toe.'},
 {id:'footwear',day:'2027-01-02',icon:'star',title:'Shoes of every shape',text:'High heels, disco boots, cowboy boots, roller skates, bunny slippers and more in the pro shop.'},
 {id:'haircuts',day:'2027-01-02',icon:'star',title:'Thirteen new haircuts',text:'Mullet, wolf cut, fade, curtains, space buns, locs and more. All of them are free.'},
 {id:'hold-swipe',day:'2027-01-02',icon:'eye',title:'Look before you let go',text:'Hold your finger still after a swipe and the throw waits. Let go to throw, or pull back down to cancel.'},
 {id:'swipe-speed',day:'2027-01-02',icon:'ball',title:'See your power',text:'A power bar shows how hard you swipe until the ball is done. Long swipes have more range.'},
 {id:'my-bowler',day:'2027-01-02',icon:'card',title:'My bowler on the main menu',text:'Your look, ball, throwing hand and style in one place. Change ball is in the lane menu too.'},
 {id:'power',day:'2027-01-02',icon:'ball',title:'A slider for power',text:'Set your speed beside position, angle and hook. On a phone, turn on Aim sliders in the menu.'},
 {id:'few-pins',day:'2027-01-02',icon:'pin',title:'Spares sound like spares',text:'With fewer than five pins standing you hear each pin, not a strike.'},
 {id:'real-pins',day:'2027-01-01',icon:'pin',title:'Pins fall more like real pins',text:'Fewer impossible splits. The common leaves are now the ones you know from a real alley, for bots too.'},
 {id:'real-oil',day:'2027-01-01',icon:'ball',title:'Pro lanes you can dial in',text:'Real oil patterns, misses told in boards, the same aim for every control, and your last setup comes back.'},
 {id:'by-eye',day:'2027-01-01',icon:'eye',title:'Aim by eye',text:'The aiming line now stops at the arrows. Turn on Assist if you would like the full line back.'},
 {id:'feedback',day:'2027-01-01',icon:'card',title:'Tell us what you think',text:'Found a fault, or have an idea? Write a few words with Send feedback in the settings.'},
 {id:'names',day:'2027-01-01',icon:'card',title:'Friendlier names online',text:'Rude names now show up as a nickname in online rooms and on the friends board too.'},
 {id:'feats',day:'2026-12-31',icon:'burst',title:'Hard shots get a bigger party',text:'Splits light up, the rarest ones get fireworks, and every strike in a row makes it bigger.'},
 {id:'live',day:'2026-12-31',icon:'eye',title:'Watch real players live',text:'Press Watch on the main menu to follow someone’s game as it happens, and send a cheer.'},
 {id:'streak',day:'2026-12-31',icon:'star',title:'Bowl every day for more stars',text:'Finish a game a day to build a streak. Day seven is a present from the pro shop.'},
 {id:'mega',day:'2026-12-31',icon:'pin',title:'Mega Rack is harder',text:'The pins are more than twice as heavy, so its scoreboard started over. You keep your stars.'},
 {id:'challenge',day:'2026-12-30',icon:'ball',title:'Open challenges',text:'Put one up under Go Bowling, carry on, and get called when somebody accepts.'},
 {id:'card',day:'2026-12-30',icon:'card',title:'Your progress comes to your bowling card',text:'Make a card and your games, stars and look move with you. Names can be 15 letters.'},
 {id:'tour',day:'2026-12-30',icon:'pin',title:'Nine new stops on the Alley Tour',text:'Each has a champion and a house rule, like a sea breeze or pins made of stone.'},
 {id:'staff',day:'2026-12-30',icon:'eye',title:'Meet Gloop and Webster',text:'A blob runs the pro shop and a spider runs the snack bar. Walk around the alley to say hello.'},
 {id:'music',day:'2026-12-29',icon:'note',title:'Bowl to your own music',text:'Open YouTube Music or Spotify from the jukebox and the house music makes room.'}
]
const key='neon-lanes.news'
const recall=()=>{try{const ids=JSON.parse(localStorage.getItem(key));return Array.isArray(ids)?ids:null}catch{return null}}
// Everything on the board counts as read, also by someone who only saw the top of it.
export function readNews(){try{localStorage.setItem(key,JSON.stringify(news.map(n=>n.id)))}catch{}}

// The last day that somebody finished a game here, as far as the records say. The streak
// and the daily challenge are the only ones that keep a day.
const lastDay=()=>Math.max(0,...bowlers().map(({name})=>{const p=progressOf(name);return Math.max(p.day??0,p.run?.to??0)}))
// What to chalk up for this visitor, or nothing.
export function freshNews(){
 const seen=recall()
 if(seen)return {since:'Since your last visit',list:news.filter(n=>!seen.includes(n.id))}
 // Somebody who bowled here before there was a board.
 if(!bowlers().length)return {since:'',list:[]}
 const day=lastDay()
 return day?{since:'Since your last game',list:news.filter(n=>Date.parse(n.day)/86400000>=day)}:{since:'Lately at the alley',list:news.slice(0,5)}
}
// To a new visitor everything is new, so there is nothing to tell. This is settled on
// arrival, because a first game may be over before they get to the main menu.
if(!recall()&&!bowlers().length)readNews()

const icons={
 burst:'<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19"/>',
 eye:'<path d="M2 12q10-13 20 0q-10 13-20 0z"/><circle cx="12" cy="12" r="3"/>',
 star:'<path d="M12 2.500l2.900 6.300 6.800.8-5 4.700 1.300 6.800-6-3.400-6 3.400 1.300-6.800-5-4.700 6.800-.8z"/>',
 pin:'<path d="M9.500 9C7 2 17 2 14.500 9c-.5 3 2.500 4 2 8l-1.500 5h-6l-1.500-5c-.5-4 2.500-5 2-8zM9.600 8.500h4.800M9.700 10.500h4.600"/>',
 ball:'<circle cx="12" cy="12" r="9.500"/><path d="M9 7v.1M13.500 6v.1M12.500 10.500v.1"/>',
 card:'<path d="M2 5h20v14H2zM5 15q3-5 6 0M14 10h5M14 14h4"/><circle cx="8" cy="10" r="1.500"/>',
 note:'<path d="M9 18V5l11-2v13"/><ellipse cx="6" cy="18" rx="3" ry="2.600"/><ellipse cx="17" cy="16" rx="3" ry="2.600"/>'
}
const $=s=>document.querySelector(s)
const dated=day=>new Date(day).toLocaleDateString('en',{month:'long',day:'numeric',timeZone:'UTC'})
function write(since,list,bye='Let’s bowl'){
 $('#newsSince').textContent=since;$('#newsDone').textContent=bye
 const days=[...new Set(list.map(n=>n.day))]
 $('#newsList').replaceChildren(...days.flatMap(day=>{
   const head=document.createElement('h3'),ul=document.createElement('ul')
   head.textContent=dated(day)
   ul.append(...list.filter(n=>n.day===day).map(n=>{
     const li=document.createElement('li'),words=document.createElement('div'),title=document.createElement('b'),text=document.createElement('span')
     title.textContent=n.title;text.textContent=n.text;words.append(title,text)
     li.innerHTML='<svg viewBox="0 0 24 24" aria-hidden=true>'+icons[n.icon]+'</svg>';li.append(words)
     return li
   }))
   return [head,ul]
 }))
 const box=$('#news');box.showModal();$('#newsPage').scrollTop=0;$('#newsDone').focus({preventScroll:true})
}
export const allNews=()=>write('Lately at the alley',news,'Done')
// Puts the board out if there is something to tell. It does so once.
export function putOutBoard(){
 const {since,list}=freshNews()
 readNews()
 if(list.length)write(since,list)
 return list.length>0
}
