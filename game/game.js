import {onStage,fromBehind,cutIn} from './tv.js'
import {director,corner} from './director.js'
import {errandTime} from './errand.js'
import {reaction as reactionTo,feelingOf} from './moves.js'
import {watchBuild} from './updates.js'
import {sharing,seasonBoard,count} from './leaderboard.js'
import {steps,stepOf,kindOf} from './counts.js'
import {prizeSign,record,honor,observe,specials,showResults,openProgress,goal,today,claimPrizes,onTrophy,onClaim} from './progress.js'
import {showWelcome,milestone} from './welcome.js'
import {photographer,photo,prizeStage} from './fame.js'
import {prizeOf} from './costumes.js'
import {monthOf,seasonAt,endOf,tierOf} from './season.js'
import {oils,houseOil,oilNamed,oilAt,oiled,allowFor,tidy,proof} from './oil.js'
import {gesture} from './trails.js'
import {skins,common,picture,warm} from './skins.js'
import {sfx,celebrate,callUp,slowCrash,unlock,welcome,theme as song} from './effects.js'
import {call} from './caller.js'
import {flair} from './flair.js'
import {sparkle,fireworks} from './sparkle.js'
import {liveMatch,lineUp,remark,verdict,patience} from './attract.js'
import {levelOf,plan as planShot,seatBots,seatChampion} from './bots.js'
import {bowlQuietly} from './unseen.js'
import {botSetup} from './rivals.js'
import {coaching,learn as coached,advice,words} from './coach.js'
import {keepsakes} from './keepsakes.js'
import {openRewards} from './rewards.js'
import {reactions,reactor,whisper,reacts,onReacts} from './react.js'
import {joinPicker} from './join.js'
import {recorder} from './replay.js'
import {alley} from './alley.js'
import {hangSign,warmUp} from './sign.js'
import {welcomes} from './pa.js'
import {bendText} from './letters.js'
import {playerSetup,lastLineup,savedBowler,regulars,remember,keepBowler,nameOf,nameNow} from './setup.js'
import {unnamed,nameLimit} from './names.js'
import {hall,inHall} from './hall.js'
import {openJukebox} from './jukebox.js'
import {openMixer,toggleSound} from './mixer.js'
import {onSettings} from './settings.js'
import {playing as atMachine,stepBack} from './arcade.js'
import {openLocker,openBalls} from './locker.js'
import {impact,freshRack,rackShape,entry,pinCenter,isSplit} from './physics.js'
import {themes,underBlacklight,alleyName,findAlley} from './themes.js'
import {modes,scores,perfect,last} from './modes.js'
import './feedback.js'
import {rescue} from './rescue.js'
import {steady,release,levels} from './throw.js'
import {modeNamed,summary} from './tour.js'
import {openTour} from './champions.js'
import {openLessons,desk,finish as graduate,after as lessonAfter} from './pro.js'
import {pro as teacher,look as teacherLook,needed,proShot,setPins,stands,points,settled,judge,tell,findLine} from './training.js'
import {strikeBall,spareBall,pickLine,numbered} from './assist.js'
import {strikeFeat,spareFeat} from './feats.js'
import {plain,slowest,fastest,flight,lift,curve,readSwipe,readPull,swipePower,rest,shotName,inPocket,styles,heldAs,sameStyle,revs,sideways} from './shots.js'
import {wipe,minigames,closeWaiting,waitingOpen} from './waiting.js'
import {openSchool,schoolOpen} from './school.js'
import {controller} from './pad.js'
import {cast,cleanLook,dealLook,sameLook} from './looks.js'
import {palette} from './figure.js'
import {stage,portrait} from './stage.js'
import {openFriends,closeFriends} from './friends.js'
import {club,cardBowler,sync,ask,onClub,onRenamed} from './card.js'
import {slowRoom} from './slow.js'
import {openMyBowler} from './mybowler.js'
import {initDuels,openDuels,watchDuel,leaveDuel,withdrawDuel,answerDuel} from './duels.js'
import {standing as tellAlley,shareShot,advertise,hallOnline,tuneToAll,cheerFor,onCheer,packed} from './live.js'
import * as air from './air.js'
import {neighbors,describe} from './beside.js'
import {createRoom,joinRoom,lastRoom,sure,showLobby,hideLobby,invited} from './online.js'
import {showStandings,stillBowling,showRanking,headline,ranked} from './league.js'
import {calm} from './motion.js'
import {putOutBoard,allNews} from './news.js'
const $=s=>document.querySelector(s),cv=$('canvas'),[place,aim,spin,strength]=document.querySelectorAll('input'),dlg=$('dialog')
const ink=gesture($('#ink')),sparks=flair($('#flair')),film=recorder(),trace=[]
function manual(enabled){
 document.body.classList.toggle('gestures',!enabled)
 $('#manual').setAttribute('aria-pressed',String(enabled))
}
manual(!matchMedia('(pointer:coarse), (max-width:700px)').matches)
// A mouse or touchpad is the main pointer here.
const clicks=matchMedia('(hover:hover) and (pointer:fine)').matches
$('#manual').onclick=()=>manual(document.body.classList.contains('gestures'))
// The menu at the bottom folds away again on a tap anywhere else.
function unfold(on){$('#more').setAttribute('aria-expanded',String(on));document.body.classList.toggle('unfolded',on)}
$('#more').onclick=()=>unfold($('#more').getAttribute('aria-expanded')!=='true')
addEventListener('pointerdown',e=>{if(!e.target.closest?.('#drawer,#more'))unfold(false)},true)
addEventListener('keydown',e=>{
 // The space bar throws, so the lane has to be in sight.
 if(e.key===' '&&!e.target.closest?.('button'))unfold(false)
 if(e.key!=='Escape'||!document.body.classList.contains('unfolded')||document.querySelector('dialog[open]'))return
 e.stopImmediatePropagation();e.preventDefault();unfold(false);$('#more').focus({preventScroll:true})
},true)
for(const b of document.querySelectorAll('.styles button,#players,#look'))b.addEventListener('click',()=>unfold(false))
const gl=cv.getContext('webgl2',{antialias:true,alpha:false}),view=gl?alley(cv,gl):null
if(view)rescue(cv)
let c=view?null:cv.getContext('2d'),floor,pad,W,H,Y,B,L,F,bg,seed=3,rand=()=> (seed=seed*16807%2147483647)/2147483647
function grad(x,y,u,v,...colors){let g=c.createLinearGradient(x,y,u,v);colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
function box(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,f){c.fillStyle=f;c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fill()}
function poly(f,...pts){c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.fillStyle=f;c.fill()}
function glow(color,r=12){c.shadowColor=color;c.shadowBlur=r}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
function resize(){
 ink.resize();sparks.resize()
 if(view){L=Math.min(innerWidth*.4,innerHeight*.55);view.resize();draw();return}
 W=innerWidth;H=innerHeight;let d=Math.min(devicePixelRatio,2);cv.width=W*d;cv.height=H*d;c.scale(d,d)
 Y=Math.max(H*.414,W<=900&&H>570?205:125);B=H-(H>570?174:78);L=Math.min(W*.39,H*.61);F=Math.min(L*.4,Math.max(98,W*.103),H*.19)
 seed=23
 box(0,0,W,Y,grad(0,0,0,Y,'#070717','#1b1142','#511080','#fa418e'))
 let r=Math.min(Math.max(78,W*.09),(Y-90)*.42),sy=Y-r*.93-28
 for(let i=0;i<450;i++)oval(rand()*W,rand()*Y,rand()*1.4,.9,'#fffaff99')
 glow('#ff436a',45);oval(W/2,sy,r,r,grad(0,sy-r,0,sy+r,'#ffef89','#ff963c','#ff3674','#e82a97'));glow('',0)
 for(let i=0;i<9;i++)box(W/2-r,sy-r*.25+i*r*.14,2*r,r*(.012+i*.009),'#961762')
 for(let layer=0;layer<3;layer++){
 let x=-80,y=Y
 while(x<W){let u=x+20+rand()*65,v=Y-35-(.24+Math.min(1,Math.abs(u-W/2)/W*4))*(.25+rand()*.7)*r*(1-layer*.34)
 let col=['#69288f','#37176c','#180e40'][layer]
 poly(col,x,y,u,v,u,Y,x,Y);poly('#ee59ff77',x,y,u,v,x,y+2);poly('#b04bea44',x,y,u,v,x+10,y+22);x=u;y=v}
 }
 let pitch=F*2.72
 box(0,Y-34,W,45,'#080722')
 for(let j=-7;j<=7;j++){
 let x=W/2+j*pitch
 c.save();c.translate(x,Y-F*.68-19);c.scale(Math.min(1,F/85),Math.min(1,F/85))
 c.font='italic 900 26px sans-serif';c.textAlign='center';glow('#f536ff');c.fillStyle='#fff';c.fillText(String(j+5).padStart(2,'0'),0,5)
 for(let s of [-1,1]){c.save();c.scale(s,1)
 for(let i=0;i<3;i++){let a=30+i*15;poly('#ff80ed',a,-5,a+12,-17,a+19,-17,a+7,-5,a+19,7,a+12,7)}
 c.restore()}
 c.restore()
 }
 glow('#ff00c3');box(0,Y-35,W,3,'#ff90ff');glow('',0)
 bg=surface(cv.width,cv.height);bg.getContext('2d').drawImage(cv,0,0)
 // Cache extra lanes for the view from either side of the approach.
 pad=Math.ceil(L*.8*(H-Y)/(B-Y))
 floor=surface(Math.ceil((W+2*pad)*d),cv.height)
 c=floor.getContext('2d');c.scale(d,d);c.translate(pad,0)
 c.save();c.translate(W/2,0)
 const width=y=>F+(L-F)*(y-Y)/(B-Y),end=width(H)
 box(-W/2-pad,Y-1,W+2*pad,H,'#08071b')
 function strip(a,b,f,top=Y-1,bot=H){poly(f,a*width(top),top,b*width(top),top,b*width(bot),bot,a*width(bot),bot)}
 for(let j=-6;j<=6;j++){
 let n=j*2.72
 strip(n-1,n+1,grad(0,Y,0,H,'#bb6086','#efad73','#e79659','#bb613e'))
 for(let k=0;k<32;k++){
 let a=n-1+k/16
 strip(a,a+.002,'#51143955')
 let y=Y-1
 while(y<H){let v=y+width(y)*(.27+rand()*.5);strip(a,a+.0625,rand()<.5?'#ffea9170':'#71263a28',y,v);strip(a,a+.0625,'#5e233d55',v,v+.65);y=v}
 for(let m=0;m<24;m++){let z=a+rand()*.06,t=Y+rand()*(H-Y);strip(z,z+.001,rand()<.5?'#ffefd04a':'#833a362b',t,t+rand()*160)}
 }
 for(let s of [-1,1]){
 let a=n+s
 strip(a,a+s*.22,grad(0,Y,0,H,'#35215c','#12122f','#241441'))
 for(let i=0;i<12;i++)strip(a+s*i*.018,a+s*(i+1)*.018,'rgba(2,1,20,'+Math.sin(i*.25)*.85+')')
 strip(a,a+s*.012,'#ffe1a7')
 strip(a+s*.23,a+s*.49,'#23194a')
 strip(a+s*.29,a+s*.43,'#100b2a')
 glow('#962fff',15);strip(a+s*.24,a+s*.265,'#c896ff');glow('',0)
 strip(a-s*.19,a,grad(0,Y,0,H,'#ff7bde66','#fff3cb55','#ffbb9300'))
 }
 if(j)strip(n-1.36,n+1.36,'#1e0d54a6')
 }
 for(let i=-3;i<=3;i++){let y=Y+(B-Y)*(.36+.052*Math.abs(i)),x=width(y)*i*.24;poly('#72322cbb',x,y-8,x-7,y+6,x,y+3,x+7,y+6)}
 for(let i=-3;i<=3;i++)oval(i*L*.2,B-13,4,2,'#602142')
 c.restore()
 box(-pad,B-30,W+2*pad,H-B+30,grad(0,B-30,0,H,'#11092500','#09061ba6'))
 c=cv.getContext('2d')
 draw()
}
let pins=[],frames=[[]],busy=false,z=0,offset=0,raf,ended=true
let players=[{name:'Player 1',frames,hand:1,bumpers:false,skin:0,look:cast[0].look}],current=0
let mode=modes[0],full=10,gate=13.45,half=1
function rack(frame=frames.length){
 full=mode.pins(frame)
 pins=freshRack(full)
 half=rackShape(full).half
 boundary=half-.19
 gate=full>10?entry(pins):13.45
 if(!lesson?.drill)return
 // What is missing from the layout counts as a first ball, so a clean lane is a spare.
 pins=setPins(lesson.drill,players[0].hand)
 frames=[pins.length<full?[full-pins.length]:[]]
 for(const p of players)p.frames=frames
}
// Screen size of the drawn lane, and of one unit on it. The flat view keeps the
// lane fixed and shrinks everything on it instead.
function reach(t){return L/(1+(L/F-1)*t/14)}
function scale(t){return reach(t)/half}
function yAt(t){return Y+(B-Y)*(reach(t)-F)/(L-F)}
function pin(x,y,h,angle=0,length=1){
 c.save();c.translate(x,y);if(!angle)oval(0,0,h*.3,h*.065,'#270e3599')
 c.rotate(angle);c.scale(h/115,h*length/100)
 c.beginPath();c.moveTo(-11,0);c.bezierCurveTo(-34,-36,-5,-46,-8,-70);c.bezierCurveTo(-24,-110,24,-110,8,-70);c.bezierCurveTo(5,-46,34,-36,11,0);c.closePath()
 c.fillStyle=grad(-19,0,19,0,'#7162a3','#e5dafa','white','#fffbee','#aa91c8');c.fill();c.strokeStyle='#36134388';c.lineWidth=1.4;c.stroke();c.clip()
 for(let t of [-68,-60])box(-14,t,28,5,'#f01937')
 c.restore()
}
// Playing on separate devices. `rolls` holds the agreed results so far, `played`
// counts the ones shown here, and `throws` the shots that others have released.
let room=null,rolls=[],played=0,gameId=0,shot=null,target=null
const throws=new Map()
// `show` is the live event behind an idle menu. Nobody here controls it.
let show=null
const displayOnly=()=>!!show||room?.role==='screen'
// A bot is up. Their turns are filmed like the ones on the TV.
const rival=()=>!gameId&&!show&&!!players[current].bot
// Lessons with the pro. `drill` is the lesson, `want` how she would throw it, `count` the
// good balls so far, and `demo` is there while she throws one herself. See training.js.
let lesson=null
const training={name:'Lessons',about:'',pins:()=>10}
// Assist gives the pro's advice in a normal game. `tip` is the throw for the ball that is
// up, in the same form as a lesson. It has no `path` while she is still looking for a line.
let assist=false,tip=null,search=null
const guide=()=>lesson?.drill?lesson:tip
// Nothing on the tour or in a lesson counts for the records or shows on other lanes.
const apart=()=>!!mode.stop||!!lesson
const filmed=()=>displayOnly()||rival()&&!ended&&!roaming()
const mine=()=>!displayOnly()&&!rival()&&!lesson?.demo&&(!gameId||players[current].driver===room?.you)
const own=()=>show?[]:gameId?players.filter(p=>p.owner===room.you):players.filter(p=>!p.bot)
// In a league the room holds other teams too, each on its own lane. A team that
// is done first rests, and can look around until the last lane has finished.
const inLeague=()=>!!room?.game?.league&&gameId===room.game.id
let rested=''
const resting=()=>inLeague()&&ended&&!room.game.results&&rested===room.code+gameId
// The team's score so far. Whoever gives up early does not count.
function teamAverage(){
 const counted=players.filter(p=>p.quit===undefined||Number.isInteger(scores(p.frames,mode)[last(mode)-1]))
 return counted.length?counted.reduce((s,p)=>s+total(p),0)/counted.length:null
}
let alongside=''
function standings(){
 const now=inLeague()?JSON.stringify(room.lanes.map(l=>[l.team,l.current])):''
 if(now!==alongside){alongside=now;if(besides)besides.show()}
 showStandings(inLeague()&&!$('#intro').open&&(!ended||resting())?room.lanes:null,{own:room?.game?.team,average:teamAverage(),frame:ended?11:frames.length,
   watch:view&&(team=>{const lane=besides.laneOf('team-'+team);if(lane!==undefined)faceNeighbor(lane)})})
}
// The chosen mode stays on this device, like the players.
const recall=(key,list)=>{try{return Math.max(0,list.findIndex(o=>o.name===localStorage.getItem('neon-lanes.'+key)))}catch{return 0}}
let pickedAssist=recall('assist',[{name:'off'},{name:'on'}])===1
const store=(key,value)=>{try{localStorage.setItem('neon-lanes.'+key,value)}catch{}}
let aiming=false
let theme=-1,pickedTheme=-1,pickedMode=recall('mode',modes)
// Every game gets a random alley unless the players pick one. Never the last one again.
function randomTheme(){
 const last=theme<0?recall('theme',themes):theme
 return (last+1+Math.floor(Math.random()*(themes.length-1)))%themes.length
}
// Cosmic bowling puts any alley under black light. The choice stays on this device.
let cosmic=recall('cosmic',[{name:'off'},{name:'on'}])===1,pickedCosmic=cosmic
const shown=(i,black)=>black?underBlacklight(themes[i]):themes[i],lit=()=>theme<0?null:shown(theme,cosmic)
// Whether the picked alley was chosen while walking around it.
let toured=false
function dress(i,black=cosmic){
 if(!view||i===theme&&black===cosmic)return
 theme=i;cosmic=black
 const {gold,aqua}=themes[i],root=document.body.style
 root.setProperty('--gold',gold);root.setProperty('--aqua',aqua)
 view.dress(lit());store('theme',themes[i].name)
 const always=!!themes[i].cosmic,button=$('#cosmic');button.hidden=always;button.setAttribute('aria-pressed',String(cosmic))
}
function choices(el,list,chosen,choose){
 el.replaceChildren(...list.map((item,i)=>{
   const b=document.createElement('button')
   b.type='button';b.textContent=item.label??item.name
   b.setAttribute('aria-pressed',String(i===chosen))
   if(item.glowA!==undefined)for(const [key,color] of [['--a',item.sign[0]],['--b',item.gold]])b.style.setProperty(key,color)
   b.onclick=()=>{choose(i);el.children[i].focus()}
   return b
 }))
}
function showChoices(){
 choices($('#modes'),modes,pickedMode,i=>{pickedMode=i;showChoices()})
 const daily=goal()
 $('#setupGoal').hidden=daily.mode!==pickedMode
 $('#setupGoal').textContent='Daily challenge · '+daily.task
 $('#about').textContent=modes[pickedMode].about+' Best possible score: '+perfect(modes[pickedMode])+'.'
 const season=!room&&!pickedMode&&sharing()&&seasonAt(Date.now())
 $('#rankedNote').hidden=!season
 $('#rankedNote').textContent=pickedPro?'Ranked · Counts for Season '+season+' with the bumpers off.':'Not ranked · Switch on Pro lanes below to play for Season '+season+'.'
 choices($('#themes'),[{name:'Surprise me'},...themes],pickedTheme+1,i=>{pickedTheme=i-1;showChoices()})
 // One of the alleys never turns its black light off.
 const always=!!themes[pickedTheme]?.cosmic,uv=$('#uv')
 uv.setAttribute('aria-checked',String(always||pickedCosmic));uv.disabled=always
 $('#pro').setAttribute('aria-checked',String(pickedPro))
 $('#assist').setAttribute('aria-checked',String(pickedAssist))
 const venue=themes[pickedTheme]
 $('#venueSummary').textContent=(venue?.name??'Surprise me')+(pickedCosmic&&!always?' · Black light':'')
 $('#helpLevelSummary').textContent=pickedPro?'Pro lanes':pickedAssist?'Assist':'House lanes'
 $('#oil').textContent=(pickedMode?'Harder. ':'For ranked games. ')+'Throws are less exact, and '+oilAt(Date.now()).name+' oil changes how hooks turn'
}
$('#uv').onclick=()=>{pickedCosmic=!pickedCosmic;showChoices()}
// Pro lanes are bowled without help, so only one of these two can be on.
function pickHelp(pro,help){
 pickedPro=pro;pickedAssist=help;store('lanes',pro?'pro':'house');store('assist',help?'on':'off');showChoices()
}
$('#pro').onclick=()=>pickHelp(!pickedPro,!pickedPro?false:pickedAssist)
$('#assist').onclick=()=>pickHelp(!pickedAssist?false:pickedPro,!pickedAssist)
// The light switch also works in the middle of a game.
function flipCosmic(){
 if(!view||theme<0||themes[theme].cosmic)return
 dress(theme,!cosmic);store('cosmic',cosmic?'on':'off');draw();keepGame()
}
$('#cosmic').onclick=flipCosmic
// What you see of your own bowler once they throw: their hands through their own eyes,
// or all of them from behind. Kept on this device.
const persons=[{name:'1st person'},{name:'3rd person'}]
let person=recall('person',persons)
function setPerson(i){
 person=i;store('person',persons[i].name)
 const button=$('#person');button.dataset.person=i;button.lastChild.textContent=persons[i].name.split(' ')[0];button.setAttribute('aria-label','View: '+persons[i].name)
}
function changePerson(){
 if(!view||busy||drag||look.active||dlg.open||!mine()||ended)return
 setPerson((person+1)%persons.length);flash(persons[person].name);draw()
}
$('#person').onclick=changePerson
$('#throwing').onclick=()=>nextStyle()
setPerson(person)
let granny=false,two=false
const holds=p=>({granny:!!p.granny,two:!!p.two&&!p.granny})
function chooseStyle(style){
 if(busy||drag||dlg.open||!mine())return
 if(document.activeElement.closest('.styles'))document.activeElement.blur()
 setStyle(style)
 if(own().length&&!lesson)remember(own())
}
// Takes a style, or anyone or anything that is thrown in one.
function setStyle(style){
 const p=players[current];p.granny=!!style.granny;p.two=!!style.two
 ;({granny,two}=holds(p))
 styles.forEach((s,i)=>styleButtons[i].setAttribute('aria-pressed',String(sameStyle(s,{granny,two}))))
 const held=two?'2 hands':granny?'Granny':'Standard',quick=$('#throwing');quick.dataset.style=held.replace(' ','');quick.lastChild.textContent=held==='Standard'?'1 hand':held;quick.setAttribute('aria-label','Throw style: '+held)
 draw()
}
const styleButtons=[...document.querySelectorAll('.styles button')]
styleButtons.forEach((b,i)=>b.onclick=()=>chooseStyle(styles[i]))
// The next one, for a key or a button that goes through them all.
function nextStyle(){
 chooseStyle(styles[(styles.indexOf(heldAs({granny,two}))+1)%styles.length])
}
let bumpers=false,returnTime=-10
// `clearing` means that every pin goes, and a full rack comes next.
let resetPhase=-1,clearing=false,order=[0,1,2,3]
// Someone who sees through the bowler's eyes picks the ball up from the return while the
// pins are set, once they have seen what fell.
let fetching=false
// The same at the start of their turn, in seconds since they got up.
let arriving
// In seconds: with their own hands, and as seen from the bench.
const fetchTime=()=>person?3.1:2.66,cutAway=.06
// Ends the fetching at once.
let hasten=null
const look={active:false,yaw:0,pitch:0,blend:0}
function centerRack(){
 look.yaw=-.88;look.pitch=-.77
 draw()
}
// Waiting for another phone leaves the eyes free, even while the ball rolls.
const away=()=>rival()&&!ended||!!gameId&&(resting()||!ended&&!mine())
const roaming=()=>look.active&&away()
function roam(){
 if(!away()||look.active||dlg.open||!view)return
 closeWaiting();if(drag?.held)endHold();drag=null
 Object.assign(look,{active:true,blend:1,yaw:0,pitch:-.16})
 document.body.classList.add('looking','roaming')
 draw()
}
function setLook(active){
 if(busy||drag||dlg.open)return
 look.active=active;look.blend=active?1:0
 document.body.classList.toggle('looking',active);document.body.classList.remove('roaming')
 $('#look').setAttribute('aria-pressed',String(active))
 if(active){returnTime=performance.now()/1000;centerRack()}
 else draw()
}
// Drop the look around at once, because something is happening on the lane.
function leaveLook(){
 if(look.active)drag=null
 look.active=false;look.blend=0;document.body.classList.remove('looking','roaming')
 $('#look').setAttribute('aria-pressed','false')
}
// Turn back to the lane from the ball return.
function faceLane(){
 if(roaming()){leaveLook();draw();return}
 if(!look.active||busy||drag)return
 look.yaw=Math.atan2(Math.sin(look.yaw),Math.cos(look.yaw))
 busy=true;document.body.classList.add('busy')
 const start=performance.now()
 function spinBack(now){
   const q=view?Math.min(1,Math.max(0,(now-start)/480)):1
   look.blend=1-q*q*(3-2*q)
   if(q<1){draw();requestAnimationFrame(spinBack);return}
   busy=false;document.body.classList.remove('busy')
   setLook(false);update();catchUp()
 }
 requestAnimationFrame(spinBack)
}
function lookButton(){if(displayOnly())return;if(away()&&!look.active){roam();return};look.active?faceLane():setLook(true)}
$('#look').onclick=lookButton
$('#face').onclick=lookButton
if(!view)document.body.classList.add('flat')
function toggleRails(){
 if(busy||drag||look.active||dlg.open||!mine())return
 players[current].bumpers=!bumpers
 if(own().length&&!lesson)remember(own())
 applyRails()
 draw()
}
function applyRails(){
 const enabled=players[current].bumpers
 if(enabled!==bumpers)sfx('motor',enabled)
 bumpers=enabled
 $('#bumper span').textContent=bumpers?'Bumpers on':'Bumpers off'
 $('#bumper').setAttribute('aria-pressed',String(bumpers))
}
$('#bumper').onclick=toggleRails
let boundary=.81
// Pro lanes hide most of the line, and their oil pushes the ball around. Ranked games
// are bowled there. A game keeps the oil it started on. See oil.js.
const lastLanes=()=>recall('lanes',[{name:'house'},{name:'pro'}])===1
let pro=false,pickedPro=lastLanes(),oil=oils[0]
// What is on the lane: this week's oil on Pro lanes, a mild one in a Classic game, and nothing
// with Assist, in lessons, on the tour or in the big racks, where every ball does what it is told.
const slick=()=>pro?oil:mode===modes[0]&&!assist&&!lesson?houseOil:null
// How far throws stray. Other games than Classic, and the tour, are as they always were.
const level=()=>pro?levels.pro:mode===modes[0]&&!assist?levels.house:levels.assist
// In a Classic game without Assist the bowler lines up by eye: the line ends at the arrows, and
// after each ball the lane shows where it went. New bowlers see all of it while the coach is there.
const byEye=()=>pro||mode===modes[0]&&!assist&&!lesson&&!coaching()
// One alley of the tour hides it too.
const shortLine=()=>byEye()||!!mode.stop?.short
// What is different about the lane, on the tour or with a giant rack.
const house=()=>mode.stop?mode.stop.lane:mode.lane
const ranks=()=>pro&&mode===modes[0]
// Where the ball meets the head pin's row on a lane without oil, or straying.
const meant=()=>curve(13.7,{offset,aim:+aim.value,spin:+spin.value,granny,two,snap,loft,whirl,pace})
// Without a coach there is only what the last ball did, and on Pro lanes the oil.
function laneNotes(){
 if(!byEye()||!mine()||ended||busy||look.active)return ''
 const {off}=players[current],far=Math.round(Math.abs(off))
 if(off===undefined)return pro?'<b>'+oil.name+' oil.</b> '+oil.about:''
 return 'Last ball '+(!far?'held <b>its line</b>.':'finished <b>'+far+(far>1?' boards ':' board ')+(off<0?'left':'right')+'</b> of its line.')
}
// The rule of a stop on the tour, before the first throw, and after a first ball that
// left pins which are fading.
function houseRule(){
 const {stop}=mode
 if(!stop||!mine()||ended||busy||look.active)return ''
 if(pins.length<full)return stop.dark?'The lamps over the pins still know <b>what stands</b>.':''
 return frames.length===1?stop.hint:''
}
// How clearly the pins can be seen, from 0 to 1. On one stop those that are left fade,
// show faintly now and then, and come back when the ball arrives.
let fading={seq:-1,at:0}
function clearly(){
 if(!mode.stop?.dark||ended||replay||resetPhase>=0||pins.length===full){fading.seq=-1;return 1}
 const now=performance.now()/1000
 if(fading.seq!==played&&!busy)fading={seq:played,at:now}
 if(z>gate-2.6)return Math.min(1,(z-gate+2.6)/1.4)
 if(fading.seq!==played)return 1
 const t=now-fading.at
 if(t<3)return 1-Math.max(0,Math.min(1,t-2))
 return quiet()?0:.26*Math.max(0,Math.sin((t-3)*1.1))**10
}
const strikeLine=()=>full===10&&pins.length===10&&inPocket(path(13.7),{spin:+spin.value,whirl,two})
// Someone here is about to throw, with the coach at their side.
const advised=()=>mine()&&!ended&&!busy&&!look.active&&full===10&&!pro&&!lesson
function showAdvice(){
 plan()
 const ways=document.body.classList.contains('pad')?words.pad:document.body.classList.contains('keyboard')?words.keys:clicks?words.mouse:words.touch
 const text=lesson||tip?!mine()||busy||look.active?'':guide()?.path||lesson?tutor.next(posed()):'Looking for the best line…':houseRule()||advised()&&advice({fresh:pins.length===full,good:strikeLine(),ways})||laneNotes(),el=$('#coach')
 if(el.innerHTML!==text)el.innerHTML=text
 el.classList.toggle('oil',byEye()||!!lesson||!!tip);el.classList.toggle('seeking',!!tip&&!tip.path)
 el.hidden=!text;document.body.classList.toggle('coached',!!text)
}
// How far this throw strays from the chosen line. Zero while aiming.
let wobble=steady
// The kind of throw being set up. See shots.js.
let {snap,loft,whirl,pace}=plain
function freePath(t){
 return curve(t,{...house(),offset,aim:+aim.value+wobble.aim,spin:+spin.value+wobble.spin,granny,two,snap,loft,whirl,pace})
}
function path(t){
 const x=freePath(t)
 // Mirror the lateral travel at each rail, including multiple banks.
 return bumpers?boundary-Math.abs(((x+boundary*5)%(boundary*4))-2*boundary):x
}
const backgroundPins=freshRack()
let replay,moment,reel=[],dropReplay
const cameras=['Pin deck','Rail cam','High angle']
function broadcast(clip,camera,title,done){
 let echo
 $('#replay strong').textContent=title
 $('#angle').textContent=cameras[camera]+'  /  '+clip.caption
 document.body.classList.add('replaying');sparks.settle()
 dropReplay=clip.play({
   show(shot){replay={...shot,instant:title==='Replay',camera,half:clip.half,gate:clip.gate,skin:clip.skin};draw()},
   hit(){echo=slowCrash(clip.few)},
   done(skipped){
     if(skipped)echo?.()
     replay=null;document.body.classList.remove('replaying')
     done(skipped)
   }
 })
}
function highlights(){
 const clips=reel.splice(0).reverse()
 if(!clips.length||quiet()||look.active){finale();return}
 busy=true;document.body.classList.add('busy')
 function next(i){
   const clip=clips[i]
   broadcast(clip,(clip.camera+1+i%2)%3,'Highlights  '+(i+1)+' / '+clips.length,skip=>{
     if(!skip&&i+1<clips.length){next(i+1);return}
     clearShot();draw()
     if(room?.game&&room.game.id!==gameId)catchUp()
     else finale()
   })
 }
 next(0)
}
// The TV shows people even with animations off. Its cameras hold still instead.
const direct=director()
const quiet=()=>calm.matches&&!displayOnly()
// Away from the TV the bowler reacts in the corner picture too: the victory move
// during the replay, or joy or grief while the pins are swept.
// How the last throw went, and since when. The bowler and the bench both show it.
let felt={how:'',move:'',since:0},calmed=false
function feel(how){
 if(how===felt.how)return
 const before=feelingOf(felt.how),now=feelingOf(how)
 felt={how,move:how==='Win'?players[current].look.move:how,since:performance.now()/1000}
 if(now&&now!==before)sfx('cry',{kind:players[current].look?.kind,how:now,delay:.1})
}
let reaction,reacting=0
function react(){
 const mood=displayOnly()||!view||quiet()||moment||look.active||fetching&&resetPhase>=0?null
   :replay?replay.instant&&cheered?players[current].look.move:null
   :resetPhase>=0&&felt.move||null
 const now=performance.now()/1000
 if(mood!==reaction){reaction=mood;reacting=now}
 return mood&&{shot:'corner',inset:true,mood,t:now-reacting}
}
// In third person the bowler shows from the moment they set off with the ball, and
// steers it from the corner picture once the camera has gone after it.
const eyes=()=>lesson?.demo?1:mine()?person:-1
const watched=()=>eyes()===1&&!!view&&busy&&!ended&&!look.active&&!moment&&!replay&&resetPhase<0&&!$('#intro').open
function onAir(){
 const around=roaming()&&!ended
 if(busy&&!moment&&resetPhase<0&&!replay)feel(gutter?'Gutter':cheered?'Win':calmed?reactionTo({n:pins.filter(p=>p.down).length,up:pins.length,full}):'')
 const live=(filmed()||around)&&(!!gameId||!!show||rival())&&!moment&&resetPhase<0&&(replay?replay.instant:!ended||busy&&cheered)
 const own=!live&&watched()&&(z<5||!quiet()),shown=()=>direct({now:performance.now()/1000,key:(gameId||match)+'-'+played,roll:played,aim:[offset.toFixed(2),aim.value,spin.value,wind.toFixed(2),granny,two,pace].join(),
   busy,still:calm.matches&&!!view,z,gate,...felt}),
 tv=live?shown():own?{...shown(),...z<5?{shot:'behind',inset:false,own:true}:{shot:'chase',inset:true}}:react()
 // Whoever looks around sees all of it from the bench, without the cameras.
 if(around&&tv)Object.assign(tv,{shot:'around',inset:false,around:true})
 const box=$('#bowlerCam'),on=!!tv?.inset
 if(box.hidden===on)box.hidden=!on
 if(on){
   tv.box=corner(innerWidth,innerHeight,!!replay)
   // Stay above the score strip, which spans a tall screen.
   if(show&&!replay&&innerWidth<innerHeight)tv.box.y-=innerWidth<=900?138:150
   // Or above the buttons, on a device that also bowls.
   else if(rival())tv.box.y=Math.min(tv.box.y,$('#watch').getBoundingClientRect().top-tv.box.h-12)
   const {x,y,w,h}=tv.box
   Object.assign(box.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
   box.firstChild.textContent=players[current].name
   // Lean the way the ball needs to go.
   tv.lean=Math.max(-1,Math.min(1,(ball?.x??path(z))/(half*.55)))
 }
 return tv
}
const sinceCut=()=>(resetPhase-cutAway)*fetchTime()
function draw(){
 const tv=onAir()
 // Without the long line, that of the last ball stays while its bowler sets up the next one.
 const last=(byEye()||lesson)&&!busy&&!ended&&mine()&&!trace.length&&players[current].line,trail=last||trace
 const opacity=last?.4:resetPhase<0?1:Math.max(0,1-resetPhase*5)
 if(plan())showAdvice()
 const led=guide();if(led)guideThrow(led)
 if(view)return view.draw({title:$('#intro').open,lesson:led?.path&&{line:led.path,ring:led.want.offset,stood:stands(posed(),led.want),faint:busy},person:eyes(),fetch:arriving??(fetching&&resetPhase>=cutAway?sinceCut():undefined),pocket:led?onGold():coaching()&&advised()&&strikeLine(),short:shortLine(),tv:filmed(),live:!!show||rival(),shot:tv,still:calm.matches,away:roaming(),height:gutter?0:lift(z,loft),whirl:ball?0:whirl,hand:players[current].hand,trace:trail,opacity,granny,two,z,offset,wind,follow,path,busy,pins:replay?.pins??pins,clear:clearly(),gate,half:replay?.half??half,ball:replay?.ball??ball,gutter,ditch,spin:+spin.value,look,bumpers,returnTime,sfx,order,resetPhase,fresh:clearing,replay,current,moment,felt:{...felt,t:performance.now()/1000-felt.since}})
 if(!bg)return
 c.save()
 let zoom=1+Math.min(1,z/14)*Math.min(1.15,W/F*.41-1)
 const near=Math.max(0,1-z/5)
 const lean=offset/half*L*near/(B-Y)
 const pan=y=>lean*(y-Y)
 const dip=granny?Math.min(32,(B-Y)*.1)*near:0
 c.translate(W/2,Y+Math.min(z/14,1)*H*.21+dip);c.scale(zoom,zoom);c.translate(-W/2,-Y)
 c.drawImage(bg,0,0,W,H)
 c.save();c.transform(1,0,-lean,1,lean*Y,0)
 c.drawImage(floor,-pad,0,W+2*pad,H);c.restore()
 c.translate(W/2,0)
 c.globalAlpha=.86;for(let j=-5;j<=5;j++)if(j){
 for(const p of backgroundPins)pin((j*2.72+p.x)*F,yAt(p.z),F*.56)
 }
 c.globalAlpha=1
 const seen=clearly()
 for(let p of seen>.5?[...pins].sort((a,b)=>b.z-a.z):[]){
   if(p.height<-.45||p.z<8)continue
   const raised=!p.down&&resetPhase>=.14&&resetPhase<.87
   const lift=raised?Math.min(1,(resetPhase-.14)/.16,(.87-resetPhase)/.16):0
   const depth=p.down&&resetPhase>.31?Math.max(p.z,13.55+2.35*(resetPhase-.31)/.23):p.z
   const k=scale(depth),x=p.x*k,y=yAt(depth)-lift*k*.38,h=k*.61
   const axis=p.axis||{x:0,y:1,z:0}
   const vx=axis.x,vy=axis.y+axis.z*(y-yAt(p.z+1))/k
   if(p.axis&&p.height<.5)oval(x,y,h*.32,h*.055,'#270e3533')
   if(axis.y>.95&&!(p.height>.32)){c.save();c.globalAlpha=.22;c.translate(x,y);c.scale(1,-.94);pin(0,0,h);c.restore()}
   pin(x-vx*k*pinCenter,y-((p.height??pinCenter)-vy*pinCenter)*k,h,Math.atan2(vx,vy),Math.max(.33,Math.hypot(vx,vy)))
 }
 if(resetPhase>.025&&resetPhase<.81){
   const depth=13.55+2.35*Math.max(0,Math.min(1,(resetPhase-.31)/.23,(.7-resetPhase)/.14))
   const drop=Math.min(1,resetPhase/.22,(.81-resetPhase)/.16)
   const k=scale(depth),base=yAt(depth)-k*(1-drop)
   box(-k*half,base-k*.16,2*k*half,k*.16,'#15132d')
   box(-k*half,base-k*.14,2*k*half,k*.023,'#50ffef')
 }
 if(bumpers){
   for(const sign of [-1,1])stroke('#3affeb',6,sign*F,Y,sign*L-pan(B),B)
 }
 if(led?.path){
   c.save();c.globalAlpha=busy?.45:.9;glow('#ff9a00')
   stroke('#ffb83d',3,...led.path.flatMap(p=>[p.x*scale(p.z)-pan(yAt(p.z)),yAt(p.z)]));glow('',0);c.restore()
 }
 if(!busy&&!show){
 const line=(led?onGold():coaching()&&advised()&&strikeLine())?'#35ff6b':'#fff'
 for(let t=.5;t<(shortLine()?5.4:13);t+=.16+t*.041)oval(path(t)*scale(t)-pan(yAt(t)),yAt(t),scale(t)*.012,scale(t)*.008,line)
 let x=path(13)*scale(13)-pan(yAt(13)),y=yAt(13);if(!shortLine())poly(line,x,y-9,x-8,y+5,x,y+2,x+8,y+5)
 }
 if(trail.length&&opacity){
   c.save();c.globalAlpha=opacity;c.beginPath()
   for(const p of trail)c.lineTo(p.x*scale(p.z)-pan(yAt(p.z)),yAt(p.z))
   c.strokeStyle='#58fffe';c.lineWidth=3;glow('#b632ff');c.stroke();c.restore()
 }
 const t=ball?.z??z,s=scale(Math.max(0,t))
 const x=(ball?.x??(gutter?ditch:Math.max(-half-.12,Math.min(half+.12,path(z)))))*s
 const y=yAt(t)-(ball?ball.y-.185:gutter?0:lift(z,loft))*s+(gutter?.09*s:0)
 const behind=filmed()&&!moment&&follow<.52&&resetPhase<0&&!ended
 if(!behind&&t<16&&(!ball||ball.y>-.5))firstPerson(x-pan(yAt(t)),y,s)
 c.restore()
 if(behind)fromBehind(c,W,H,players[current],picture(order[0],320),{hand:players[current].hand,wind,offset,granny,two,follow,busy,t:performance.now()/1000,seed:current})
 if(moment&&filmed())onStage(c,W,H,players[current],moment)
 else if(tv?.inset)cutIn(c,tv.box,players[current],tv)
}
function total(p){return scores(p.frames,mode).filter(Number.isInteger).at(-1)??0}
// The score to show: every pin so far, with a plus while a strike or spare still
// waits for its bonus.
function tally(p){
 const known=scores(p.frames,mode),at=known.findLastIndex(Number.isInteger),open=p.frames.slice(at+1)
 const pins=open.flat().reduce((s,n)=>s+n,0),bonus=!mode.single&&open.some((f,i)=>f[0]===mode.pins(at+2+i)||f[0]+f[1]===mode.pins(at+2+i))
 return total(p)+pins+(bonus?'+':'')
}
// A spare can take the whole rack, after a gutter ball or in the tenth frame.
function mark(f,j,frame=frames.length){
 const n=f[j],all=mode.pins(frame)
 if(j&&f[j-1]!==all&&f[j-1]+n===all&&(j===1||f[0]===all))return '/'
 return n===all?'X':n||'–'
}
// The whole game of the bowlers on this device, for whoever watches the broadcast.
function scoreSheet(){
 const list=own(),up=players[current],open=list.includes(up)&&!air.done(frames.at(-1),frames.length-1,mode)&&frames.at(-1).length
 return air.sheetOf({players:list,played,theme:theme<0?'':alleyName(themes[theme],cosmic),standing:open?rolls[played-1]?.standing:[]},packed)
}
// What the people on the other lanes should know about this device.
function takeLane(){
 const p=mine()?players[current]:own()[0]
 // Only the teams share the alley in a league.
 tellAlley(p&&!apart()&&!room?.game?.league&&!ended&&!displayOnly()&&!$('#intro').open?{player:p,mode:mode.name,frame:p.frames.length,score:total(p),perfect:mode.name==='Classic'&&p.frames.flat().length>=7&&p.frames.flat().every(n=>n===10),sheet:scoreSheet()}:null,
   {room:room&&!room.slow&&!room.listed&&!displayOnly()?room.code:null,watch:room?.role==='screen'?room.code:null})
}
// Look over at a lane beside this one, and back again.
let facing=null
function faceNeighbor(lane){
 if(look.active&&facing===lane){lookButton();return}
 if(!look.active)lookButton()
 if(!look.active)return
 facing=lane
 // Far enough round to see both the bowler and their pins.
 // The giant racks need a wider lane, which moves the others outwards.
 const x=lane*2.86+Math.sign(lane)*(half-1),near=half>1.3?.78:.6
 look.yaw=-(Math.atan(x/4)*near+Math.atan(x/26)*(1-near));look.pitch=-.17
 draw()
}
const inRoom=(o,id)=>!!show&&id===show.live||!!room&&room.members.some(m=>m.n!==room.you&&m.players.some(p=>p.name===o.name&&sameLook(p.look,o.look)))
const besides=view&&neighbors({view:{...view,face:l=>portrait(l,{width:72,height:72})},face:faceNeighbor,skip:inRoom,
 teams:()=>inLeague()?{own:room.game.team,lanes:room.lanes}:null})
function update(){
 takeLane();standings()
 const roster=$('#roster')
 roster.replaceChildren()
 if(players.length>1&&!lesson)players.forEach((p,i)=>{
   const row=document.createElement('div'),name=document.createElement('span'),score=document.createElement('b')
   if(current===i)row.className='turn';else if(p.quit!==undefined)row.className='out'
   name.textContent=p.name;score.textContent=tally(p)
   if(view){const face=document.createElement('img');face.alt='';face.src=portrait(p.look,{width:72,height:72});row.append(face)}
   row.append(name,score);roster.append(row)
 })
 // With more players the card has a line for each, and the live event keeps its own list.
 const shared=players.length>1&&!lesson&&!show
 document.body.classList.toggle('shared',shared)
 let sc=scores(frames,mode),html=''
 for(let i=0;i<last(mode);i++){
 let f=frames[i]||[],marks=f.map((n,j)=>mark(f,j,i+1))
 html+='<div class="cell '+(i===frames.length-1?'active':'')+'"><small>'+(i+1)+'</small><div>'+marks.join(' ')+'</div>'+(sc[i]??'')+'</div>'
 }
 if(shared)scoreLines()
 else $('#board').innerHTML=html+'<div class=total><small>TOTAL</small>'+tally(players[current])+'</div>'
 $('#board').classList.toggle('dense',mode.pins(10)>10)
 $('.stats').innerHTML='<span>FRAME </span><b>'+frames.length+' / '+last(mode)+'</b><i></i>'+(!mode.single?'ROLL <b>'+Math.min(frames.at(-1).length+1,frames.length===last(mode)?3:2):'PINS <b>'+pins.filter(p=>!p.down).length)+'</b>'
 if(lesson?.drill)$('.stats').innerHTML=lesson.drill.name.toUpperCase()+' <b>'+Math.min(lesson.count,needed)+' / '+needed+'</b>'
 $('#skin').textContent=skins[order[0]].name
 $('#skin').style.setProperty('--ball',skins[order[0]].color)
 if(!busy&&(aiming||+spin.value||snap||loft||whirl||pace!==plain.pace))shotLine()
 readouts()
 draw()
}
// Everyone's frames under each other. Whoever is up also sees the running score.
function scoreLines(){
 const count=last(mode),el=(tag,name,text)=>{const e=document.createElement(tag);if(name)e.className=name;if(text!==undefined)e.textContent=text;return e}
 const top=el('div','line top');top.append(el('span','who'),...Array.from({length:count},(_,i)=>el('span',i===players[current].frames.length-1?'active':'',i+1)),el('b','','TOTAL'))
 const lines=players.map((p,i)=>{
   const line=el('div','line'+(i===current?' turn':p.quit!==undefined?' out':'')),who=el('span','who'),running=scores(p.frames,mode)
   if(view){const face=el('img');face.alt='';face.src=portrait(p.look,{width:72,height:72});who.append(face)}
   who.append(el('span','',p.name));line.append(who)
   for(let f=0;f<count;f++){
     const cell=el('span',i===current&&f===p.frames.length-1?'active':''),frame=p.frames[f]??[]
     cell.append(el('i','',frame.map((n,j)=>mark(frame,j,f+1)).join(' ')))
     if(i===current)cell.append(el('em','',running[f]??''))
     line.append(cell)
   }
   line.append(el('b','',tally(p)));return line
 })
 document.body.style.setProperty('--others',players.length-1);$('#board').style.setProperty('--frames',count-1);$('#board').replaceChildren(top,...lines)
}
const kindOfShot=()=>({spin:+spin.value,snap,loft,whirl})
// What this throw will be, in place of the frame count.
function shotLine(){
 const name=shotName(kindOfShot(),players[current].hand),n=Math.abs(spin.value)
 $('.stats').innerHTML='<span>POWER</span> <b>'+Math.round((pace-slowest)/(fastest-slowest)*100)+'%</b><i></i><b>'+name+(n>7&&!whirl?'<span> '+n+'%</span>':'')+'</b>'
}
// How far the bowler can step to either side.
const reachable=()=>half-.22
function readouts(){
 place.value=offset/reachable()*100
 showAdvice()
 for(let el of [place,aim,spin])el.previousElementSibling.textContent=el.value==0?'Center':(el.value<0?'L ':'R ')+Math.abs(el.value)+'%'
 strength.value=Math.round((pace-slowest)/(fastest-slowest)*100);strength.previousElementSibling.textContent=strength.value+'%'
 powerBar()
}
// The power of the throw that is being made, until its ball is done.
let rolled
function powerBar(){
 const now=!!drag?.swing,speed=now?pace:rolled,bar=$('#powerBar')
 bar.hidden=speed===undefined
 if(bar.hidden)return
 const n=Math.round((speed-slowest)/(fastest-slowest)*100)
 bar.style.setProperty('--power',n+'%');bar.classList.toggle('now',now);bar.lastChild.textContent=n+'%'
}
function pulse(hit){
 if(room?.role==='remote')navigator.vibrate?.(hit?[35,40,55]:22)
}
// Like requestAnimationFrame, but the live event can drop what is under way.
let era=0
const soon=step=>{const mine=era;return requestAnimationFrame(now=>{if(mine===era)step(now)})}
// One of the 39 boards of the lane.
const board=2/39
let gutter=false,ditch,ball,simulate,follow=0,wind=0,thrown
// The last throw from this device, for whoever watches the broadcast.
let aired
// `seen` is a shot from another device. It plays the same way as our own.
// `set` is the hook and the kind of throw from before a swipe drew the rest.
function roll(v=pace,seen=null,bot=false,set=null){
 if(busy||!seen&&!show&&!bot&&(ended||dlg.open||$('#lobby').open||drag||look.active||!mine()))return
 unlock()
 let bank=0,rolling=false,tapped=false
 const struck=new Set()
 if(!seen)pulse(false)
 shot=seen
 if(seen){
   ink.clear();if(look.active&&!roaming())leaveLook()
   if(drag?.held)endHold()
   if(!look.active)drag=null
   ;({offset,wind}=seen);aim.value=seen.aim;spin.value=seen.spin
   players[current].bumpers=seen.bumpers;applyRails();setStyle(seen)
   ;({snap=0,loft=0,whirl=0}=seen)
 }
 pace=v
 if(!seen&&!bot&&!show){rolled=v;powerBar()}
 const led=seen||bot?null:guide()
 if(led?.drill&&!lesson?.demo){
   // Close to her line is on it, and what counts as a straight ball goes straight at the pins.
   const {like,real}=led.drill
   if(!like||real)settleOnGold()
   if(!like&&Math.abs(spin.value)<8)spin.value=0
   if(lesson)lesson.stance={offset,aim:+aim.value}
 }
 split=isSplit(pins,full);feat=null;held=0
 left=full===10?[...new Set(numbered(pins).up)]:[]
 callShot()
 trace.push({x:offset,z:0})
 if(!seen&&bumpers)players[current].railed=true
 busy=true;document.body.classList.add('busy')
 if(watched())cv.animate([{opacity:.16},{opacity:1}],{duration:250})
 // In a lesson the ball goes exactly where it is sent, so what the pro says is true.
 wobble=seen?.wobble??(lesson?steady:release({two,level:level()}))
 // A bot bowls on the same oil as everybody else.
 if(slick()&&rival())wobble=oiled(wobble,{oil:slick(),frame:frames.length,hook:+spin.value,offset,at:+aim.value})
 // Where a good bowler would stand again for the next full rack.
 if(!seen&&mine()&&pins.length===full)players[current].stance={offset,aim:+aim.value,spin:+spin.value,snap,loft,whirl,pace:v,...set}
 if(slick()&&!seen&&mine()){
   ;[offset,snap,loft,pace]=[offset,snap,loft,v].map(tidy);v=pace
   const p=players[current],goal=meant()
   wobble=oiled(wobble,{oil:slick(),frame:frames.length,hook:+spin.value,offset,at:+aim.value})
   p.off=(freePath(13.7)-goal)/board
   // The server can bowl this throw again to see whether a score is real.
   if(ranks())thrown=proof({offset,aim:+aim.value,spin:+spin.value,pace:v,snap,loft,whirl,granny,two,wobble})
 }
 if(!seen&&!show&&!bot)aired=air.throwOf({p:own().indexOf(players[current]),pose:pose(),v,wobble,pins,full})
 if(gameId&&!seen)room?.send({type:'throw',...turn(),...pose(),v,wobble})
 v*=wobble.speed*(house()?.rush??1)
 let last=performance.now(),carry=0,elapsed=0,after=0,fallen=0,clear=0,lastFall=0
 cheered=calmed=false
 // A big rack would stop a real ball halfway.
 const heft=1+(rackShape(full).rows-4)*.12
 const startWind=wind,
  // Seen from outside, the bowler takes four whole steps. The ball on its own is off much sooner.
  duration=!view||eyes()<0?granny?1.035:filmed()||roaming()?1.75:.915:[1.6,granny?1.035:1.75][eyes()]
 sfx('cry',{kind:players[current].look?.kind,how:'throw',delay:Math.max(0,duration-1)})
 v*=.895
 if(granny)v*=.78
 function tick(now){
   const dt=Math.min(.08,(now-last)/1000)
   last=now;elapsed+=dt
   if(elapsed<duration){
     const q=elapsed/duration
     wind=startWind*(1-q)+Math.sin(q*Math.PI)*.68
     follow=q*q*.52
     draw();raf=soon(tick);return
   }
   if(!rolling&&z>=flight(loft)){rolling=true;sfx('roll',v)}
   wind=0;follow=Math.min(1,.52+(elapsed-duration)*2.5)
   carry+=dt
   // If a big crash outruns the phone, let time slow down instead of the frame rate.
   const deadline=performance.now()+13
   let stepped=0
   while(carry>=1/240){
     if(performance.now()>deadline){carry=0;break}
     carry-=1/240;stepped+=1/240
     if(z<gate){
       z=Math.min(gate,z+v/240*(.85+.15*Math.min(1,z/13.45)))
       const nextBank=Math.floor((freePath(z)+boundary)/(2*boundary))
       if(bumpers&&nextBank!==bank){sfx('rail',path(z));bank=nextBank}
       if(!gutter&&z>=flight(loft)&&Math.abs(path(z))>half+.02){gutter=true;sfx('gutter',path(z));ditch=Math.sign(path(z))*(half+.12)}
     }else{
       after+=1/240
       if(!gutter){
         if(!simulate)simulate=impact(pins,path(z),(path(z+.01)-path(z))*100*v,v,
           (force,pin)=>{if(!seen&&!tapped){pulse(true);tapped=true} sfx('pins',{few:pins.length<5,first:!struck.has(pin)});struck.add(pin)},bumpers?side=>sfx('rail',side):null,7.26*heft,gate,half,whirl,{...house(),revs:revs({two,spin:+spin.value+wobble.spin}),turn:sideways(z,v,{...house(),offset,aim:+aim.value+wobble.aim,spin:+spin.value+wobble.spin,granny,two,snap,loft,whirl,pace}).turn})
         ball=simulate()
       }
       z+=v/240
     }
     const depth=ball?.z??z
     if(depth<=15.6&&depth-trace.at(-1).z>=.04)
       trace.push({x:ball?.x??(gutter?ditch:path(z)),z:depth})
   }
   if(view&&!gutter&&z>gate-3.45)film.record(stepped,pins,ball??{x:path(z),y:.185,z},simulate)
   if(simulate){
     const down=pins.filter(p=>p.down).length
     if(fallen<down)held=fallen?after-lastFall:0
     while(fallen<down){sfx('pinDown',{count:++fallen,total:full});lastFall=after}
     // Celebrate as the last pin goes, once it has clearly stayed down.
     clear=down===pins.length?clear+stepped:0
     // For a shot from elsewhere, wait to hear that the pins fell there too.
     if(clear>.1&&!cheered&&(!shot||rolls[played]?.n===down)){cheeredAt=after;cheer(down)}
   }
   draw()
   // Falling pins keep knocking others over in a big rack.
   const busyPins=pins.some(p=>p.settling)||full>10&&after-lastFall<.6
   // Nearly all of them down is good news already. Bad news waits for the last pin.
   if(after>1&&!busyPins||after>.6&&pins.length===full&&pins.filter(p=>p.down).length>=full*.8)calmed=true
   // A hard shot stays on screen a little longer before the replay.
   if(after<(gutter?filmed()||roaming()?1.5:.45:2.05)||feat?.tier>1&&!quiet()&&after<cheeredAt+2||after<(full>10?6:3.5)&&busyPins)raf=soon(tick)
   else settle(now)
 }
 raf=soon(tick)
}
// The pins that stood before this ball, how long the last one held out, and what the shot
// is celebrated as. See feats.js.
let cheered=false,split=false,left=[],held=0,feat=null,cheeredAt=0
// Name the throw as it leaves the hand.
function callShot(){
 const name=shotName(kindOfShot(),players[current].hand),el=$('#call')
 el.className='';if(name==='Straight ball')return
 el.textContent=name;void el.offsetWidth;el.className='show'
}
// Strikes in a row for this player, counting a roll n that is still to be added.
function streak(...n){
 const marks=frames.flatMap((f,i)=>{
   const rolls=i===frames.length-1?[...f,...n]:f
   return rolls.map((_,j)=>mark(rolls,j,i+1))
 })
 let count=0
 while(marks.at(-1-count)==='X')count++
 return count
}
function announce(text,power){
 const el=$('#result')
 el.textContent=text
 delete el.dataset.sub
 el.className='';void el.offsetWidth
 el.className=power>1?'big':power?'pop':''
 if(power===1)sparks.burst(power,displayOnly())
}
// A short message that clears itself.
function flash(text){
 announce(text,0)
 setTimeout(()=>{if(!busy&&$('#result').textContent===text)$('#result').textContent=''},1100)
}
function cheer(n){
 cheered=true
 const f=[...frames.at(-1),n],row=streak(n)
 if(mark(f,f.length-1)==='X'){
   const hand=players[current].hand,{spin,...how}=kindOfShot()
   feat=strikeFeat({...how,row,full,x:path(gate),from:offset,hand,wait:held,backup:shotName(kindOfShot(),hand)==='Backup ball'})
   celebrate('strike',row,feat)
 }else{feat=spareFeat({left,split});celebrate('spare',1,feat)}
 announce(feat.title,2)
 const el=$('#result')
 if(feat.sub)el.dataset.sub=feat.sub
 if(feat.tier===3)el.classList.add('rare')
 sparks.show(feat,displayOnly())
}
// Room game numbers repeat in other rooms. A local game keeps its ID on resume.
const newMatch=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)
let match=newMatch()
const playerKey=i=>(gameId?room.code+'-'+gameId:match)+'-'+i
// How far this game got in the anonymous counts. See counts.js.
let counted=Infinity
// A room's lane is counted by one phone only, the one of its first bowler.
const counting=()=>!show&&!lesson&&!room?.slow&&(!gameId||players[0]?.owner===room?.you)
const stepNow=(over=false)=>stepOf({players,played,over,ended})
function countGame(over){
 if(!counting())return
 const now=stepNow(over),passed=steps.slice(counted+1,now+1).filter(s=>s!=='sixth'||last(mode)>6)
 if(!passed.length)return
 counted=now;count(mode.stop?'Tour':mode.name,kindOf({tour:!!mode.stop,room:!!gameId,players}),passed)
}
function saveResult(p){
 if(apart()||!own().includes(p)||p.frames.length!==10)return
 const id=playerKey(players.indexOf(p))
 return record(id,p.name,p.frames,mode,specials(id),!!p.railed,undefined,p.look,ranks()&&{oil:oil.name,throws:p.proof},assist)
}
function settle(start){
 const bot=rival()
 let n=pins.filter(p=>p.down).length,f=frames.at(-1),standing=pins.filter(p=>!p.down).map(({x,z})=>({x,z}))
 if(shot){
   // Physics can differ slightly between phones, so the bowler's result counts.
   const agreed=rolls[played]
   document.body.classList.toggle('waiting',!agreed)
   if(!agreed){
     // If the bowler lost this shot, for example in a reload, it is thrown again.
     const again=throws.get(played)
     if(mine()||out(players[current])||again&&again!==shot){document.body.classList.remove('waiting');if(again===shot)throws.delete(played);restoreGame();catchUp()}
     else soon(now=>{draw();settle(now)})
     return
   }
   if(!agreed.down){restoreGame();catchUp();return}
   n=agreed.n;standing=agreed.standing.map(([x,z])=>({x,z}))
   pins.forEach((p,i)=>p.down=agreed.down.includes(i))
 }else if(gameId){
   const fine=x=>Math.round(x*1e4)/1e4,roll={p:current,n,down:pins.flatMap((p,i)=>p.down?[i]:[]),standing:standing.map(({x,z})=>[fine(x),fine(z)])}
   standing=roll.standing.map(([x,z])=>({x,z}))
   rolls[played]=roll
   room?.send({type:'result',...turn(),...roll})
 }else rolls[played]={n,standing:standing.map(({x,z})=>[x,z]),...thrown&&{thrown},...mode.stop&&{spin:+spin.value}}
 if(mode.stop)(players[current].spins??=[]).push(+spin.value)
 if(lesson)players[current].line=[...trace]
 if(byEye()&&mine())players[current].line=[...trace]
 if(pro&&mine())(players[current].proof??=[]).push(thrown)
 thrown=undefined
 if(mine()&&full===10&&pins.length===10&&!gutter&&!apart())coached({strike:n===10,x:path(13.7)})
 feel(reactionTo({n,up:pins.length,full,gutter}))
 played++
 f.push(n)
 const shown=mark(f,f.length-1),st=shown==='X',sp=shown==='/'
 const clip={play:film.clip(),few:pins.length<5,gate,half,skin:order[0],camera:played%3,rank:(st?3:sp?2:n/full)+(cheered&&feat?.tier>1?feat.tier:0),
   caption:players[current].name+'  ·  F'+frames.length+'  ·  '+(st?'Strike':sp?feat?.tier&&feat.sub||'Spare':n+' pins')}
 if(clip.play&&!quiet()&&!rival()&&!lesson){
   reel.unshift(clip);reel.sort((a,b)=>b.rank-a.rank)
   if(reel.length>3)reel.pop()
 }
 if(!mode.single&&!apart()&&own().includes(players[current])){
   // freshRack starts with the four back pins in left-to-right order.
   const corners=pins.length===10&&n===8&&!pins[0].down&&!pins[3].down
   observe(playerKey(current),played,sp,gutter,corners)
 }
 if(st||sp){
   if(!cheered){f.pop();cheer(n);f.push(n)}
 }else if(n>=full*.8&&pins.length===full){celebrate('good');announce('NICE! '+n+' PINS',1)}
 else{sfx('score');announce(gutter?'GUTTER':n+' PIN'+(n===1?'':'S'),0)}
 if(show||bot){
   says=verdict({n,strikes:st?mode.single?1:streak():0,spare:sp,split,gutter,open:f.length===2&&f[0]<full})
   if(show)$('#caption span').textContent=says;else watch()
 }
 if(lesson)review()
 update()
 const {nextFrame,finished}=turnOver(n),next=nextFrame||finished
 if(finished)saveResult(players[current])
 ended=next&&lastTurn()
 countGame(next);keepGame()
 if(hurry&&bot){hurry=false;jumpAhead();return}
 const fresh=clearing=finished||nextFrame||!standing.length
 if(!fresh&&assist&&mine())scout(standing)
 if(!shot&&!show&&!bot&&!displayOnly()){
   const seen=describe({pins,trace,half,gate,v:pace,n,full,fresh,mark:shown==='X'||shown==='/'?shown:''})
   if(inLeague())room.send({type:'shot',game:gameId,seq:played-1,p:current,shot:seen});else if(!apart())shareShot({...seen,air:aired})
 }
 const tv=displayOnly()||bot||roaming(),bowler=players[current]
 // The TV celebrates in the corner picture. Then the bowler fetches the ball
 // or makes way for the next player.
 const again=!next||!ended&&following()?.i===current
 const replayed=cheered&&view&&clip.play&&!quiet()&&!roaming()&&!bot&&!lesson
 // Whoever is up again on this device fetches the ball as the pins are set. In third
 // person you see them do it. In first person you do it yourself. Someone on another phone
 // is seen after a replay.
 const goes=!!view&&!shot&&!tv&&again&&!ended&&!quiet()&&!look.active&&!lesson
 fetching=goes&&person===0
 const errand=!view?undefined:tv?again?'Fetch':'Leave':(goes||replayed)&&again&&!ended&&!fetching?'Fetch':undefined
 const caption=bowler.name+'  ·  '+$('#result').textContent
 function reset(now){
   const prev=resetPhase
   // Start the TV shot clock on its first rendered frame. A slow GPU
   // may still have been presenting the pin impact when the result arrived.
   if(tv&&prev<0)start=now
   const whole=530+(goes?fetchTime()*1000:2140)
   if((goes||lesson)&&prev<0)hasten=()=>{hasten=null;start=performance.now()-whole}
   resetPhase=Math.max(0,1-(whole-now+start)/(whole-530))
   // Nothing is heard of what a tap skips.
   const skipped=prev>=0&&resetPhase>prev+.4,cue=(at,...sound)=>{if(prev<at&&resetPhase>=at&&!skipped)sfx(...sound)}
   if(goes&&prev<cutAway&&resetPhase>=cutAway)cv.animate([{opacity:.16},{opacity:1}],{duration:250})
   if(errand&&!(goes&&resetPhase<cutAway)){
     // The big caption would hide the bowler from someone who looks around.
     if(!moment&&tv&&!roaming())announce(caption,0)
     moment={errand,t:goes?sinceCut():(now-start)/1000}
   }
   if((!errand||goes||roaming())&&resetPhase>.03)$('#result').textContent=''
   document.body.classList.toggle('acting',!!moment)
   cue(.14,'motor',true)
   cue(.31,'sweep')
   if(prev<.56&&resetPhase>=.56){
     if(ended)pins=[]
     else if(fresh)rack(next?following().frame:frames.length)
     else pins=standing
   }
   // Out of sight, the ball can still be heard coming home.
   if(!ended&&view&&!errand&&!fetching)cue(.82,'clunk')
   draw()
   if(resetPhase<1){soon(reset);return}
   resetPhase=-1;moment=hasten=null;fetching=false
   document.body.classList.remove('acting');$('#result').textContent=''
   // Someone may have quit while the pins were being set.
   if(next&&!ended){
     if(passTurn()){stockRack();view?.wear(players[current].look)}
   }
   if(ended){finish();return}
   clearShot()
   if(lesson)getReady(lesson.stance)
   else standBack()
   applyRails()
   setStyle(players[current])
   if(!away())leaveLook()
   if(view&&!look.active)cv.animate([{opacity:.16},{opacity:1}],{duration:300})
   update()
   if(caughtUp()){handOver();return}
   if(next&&!lesson&&players.filter(p=>!out(p)).length>1)greet()
   catchUp()
 }
 if(!replayed){soon(reset);return}
 broadcast(clip,clip.camera,'Replay',skipped=>{
   $('#result').textContent=''
   if(!skipped&&feat?.tier===3)sparks.show({effects:['pins'],left:[]},displayOnly())
   start=performance.now();soon(reset)
 })
 if(feat?.tier>1)$('#replay strong').textContent=feat.title
}
// What the roll just added to the current frames leads to.
function turnOver(n){
 if(lesson)return {nextFrame:true,finished:false}
 const f=frames.at(-1)
 return {nextFrame:frames.length<last(mode)&&(mode.single||f.length===2||n===full),finished:frames.length===last(mode)&&(mode.single||f.length===3||f.length===2&&f[0]+f[1]<full)}
}
// Players can give up. `quit` counts the rolls that came before.
const out=p=>p.quit<=played
// Who bowls after this player, and in which frame.
function following(){
 for(let k=1;k<=players.length;k++){
   const i=(current+k)%players.length,wraps=current+k>=players.length
   if(!out(players[i]))return {i,wraps,frame:frames.length+(wraps?1:0)}
 }
}
const lastTurn=()=>{const next=following();return !next||next.frame>last(mode)}
// Hand over to the next player. Returns false when that ends the game.
function passTurn(){
 // After the pro has shown it, it is the bowler's turn again.
 if(lesson){lesson.demo=null;current=0;return true}
 if(lastTurn()){ended=true;pins=[];return false}
 const {i,wraps,frame}=following()
 if(wraps)for(const p of players)if(!out(p))p.frames.push([])
 current=i;frames=players[current].frames
 if(full!==mode.pins(frame))rack(frame)
 return true
}
// Move past anyone who has quit.
function skipQuitters(){
 while(!ended&&out(players[current]))if(passTurn())rack()
}
function quitGame(i){
 if(gameId){
   // Let a ball that is already rolling count first.
   if(busy&&current===i&&!greeting)quitting.add(i)
   else room.send({type:'quit',game:gameId,p:i})
   return
 }
 players[i].quit=played;keepGame();update();catchUp()
}
const quitting=new Set()
function finish(){
 clearShot();update();keepGame();if(!gameId)watch()
 try{if(!localStorage.getItem('neon-lanes.keys'))foldKeys(true)}catch{}
 // The others may have started again already.
 if(gameId&&room?.game&&room.game.id!==gameId)catchUp()
 else highlights()
}
// A game on this device can be picked up again after the page was closed.
const saved='neon-lanes.game'
function keepGame(){
 if(gameId||room||show||lesson)return
 try{
   if(ended||!rolls.length)localStorage.removeItem(saved)
   else localStorage.setItem(saved,JSON.stringify({match,counted:Number.isFinite(counted)?counted:undefined,pro,assist,oil:oil.name,mode:mode.name,theme:theme<0?undefined:alleyName(themes[theme],cosmic),
     players:players.map(({frames,skin,line,off,proof,spins,...p})=>({...p,skin:skins[skin].name})),
     rolls:rolls.map((r,i)=>i===rolls.length-1?r:{n:r.n,thrown:r.thrown,spin:r.spin})}))
 }catch{}
}
function keptGame(){
 try{
   const g=JSON.parse(localStorage.getItem(saved))
   const list=g.players.slice(0,4).map(p=>({...p,bot:levelOf(p.bot)?.name,name:unnamed(p.name)?nameOf(p,Math.max(0,+String(p.name).slice(-1)-1||0)):p.bot?String(p.name).slice(0,nameLimit):nameNow(String(p.name).slice(0,nameLimit)),skin:Math.max(0,skins.findIndex(s=>s.name===p.skin)),look:cleanLook(p.look)??cast[0].look}))
   return list.length&&g.rolls.length&&g.rolls.every(r=>Number.isInteger(r.n))?{...g,players:list}:null
 }catch{return null}
}
function resume(){
 reel=[]
 const g=keptGame();if(!g)return
 closeIntro();song(false)
 gameId=0;called='';throws.clear();shot=target=null;opening=false
 mode=modeNamed(g.mode)??modes.find(m=>m.name===g.mode)??modes[0]
 const [i,black]=findAlley(g.theme);if(i>=0)dress(i,black)
 match=g.match??newMatch();counted=Number.isInteger(g.counted)?g.counted:Infinity;pro=g.pro===true;assist=!pro&&g.assist===true;oil=oilNamed(g.oil)??oilAt(Date.now())
 rolls=g.rolls;players=g.players;replayRolls()
 view?.gather(players);settleIn()
 if(ended){finale();return}
 if(players.length>1)greet()
 catchUp()
}
function finale(){
 const most=perfect(mode),flawless=Math.max(...players.map(total))===most
 celebrate(flawless?'perfect':'finish');sparks.burst(flawless?6:3)
 // Anyone who quit before their last frame ranks below those who finished.
 const gaveUp=p=>p.quit!==undefined&&!Number.isInteger(scores(p.frames,mode)[last(mode)-1])
 const order=[...players].sort((a,b)=>gaveUp(a)-gaveUp(b)||total(b)-total(a)),stayed=order.filter(p=>!gaveUp(p))
 const title=players.length===1||!stayed.length?'Game over':stayed.length>1&&total(stayed[0])===total(stayed[1])?'Tie game':stayed[0].name+' wins!'
 if(show){crown(title,order);return}
 const league=inLeague(),results=league&&room.game.results,own=order.map(p=>p.name+'   ·   '+total(p)+(gaveUp(p)?'   ·   quit':'')).join('\n')
 // The other lanes may still be bowling. The ranking follows when they are done.
 if(league&&!results){
   rested=room.code+gameId
   modal('Your team is done',own,'Watch the others',()=>{})
 }else if(league)modal(headline(room.lanes),own,'Continue',lobby)
 else modal(title,order.map(p=>p.name+'   ·   '+total(p)+' / '+most+(gaveUp(p)?'   ·   quit':'')).join('\n'),displayOnly()?'Show QR code':gameId?'Continue':'Play again',()=>gameId?lobby():setup())
 if(league)showRanking(room.lanes,room.game.team,results)
 // Whoever still waits for the other lanes can leave with the button at the top.
 if(!league||results)$('#home').hidden=false
 if(mode.stop){
   const person=players.find(p=>!p.bot),{stop}=mode
   $('#ok').textContent='See your goals'
   $('#ok').onclick=()=>{dlg.close();tour({stop,who:person.name,result:summary(person,players.find(p=>p!==person),mode,person.spins)})}
 }
 const bots=players.filter(p=>p.bot),lead=Math.max(...bots.map(total))
 for(const p of bots.length&&mode===modes[0]?stayed.filter(p=>!p.bot):[])if(saveResult(p)&&total(p)>lead)honor(playerKey(players.indexOf(p)),p.name,['rival',...bots.length===3&&bots.every(b=>b.bot==='Hard')?['champ']:[]])
 const rows=stayed.map(saveResult),mineOnly=rows.filter(Boolean)
 if(mode.stop)$('#highlights').hidden=true
 else if(league||!mineOnly.length)showResults(rows,mode)
 else{
   // Put milestones on the podium even if someone skips the reward screen.
   const notes=mineOnly.map(row=>milestone(row,players.length>1)).filter(Boolean)
   $('#highlights').textContent=notes.join('  ·  ')
   $('#highlights').hidden=!notes.length
   // The rewards come after the podium. Whoever is in a hurry can go straight on.
   const again=gameId?'Continue':'Play again',leave=()=>gameId?lobby():setup(),quick=$('#cancel')
   $('#ok').textContent='See your rewards'
   $('#ok').onclick=()=>{
     openRewards(mineOnly,{mode,again,leave,home:mainMenu,sfx,still:quiet(),models:!!view,who:name=>stayed.find((p,i)=>rows[i]&&p.name===name),keep:keepBowler,
       offer:club.card||room?.slow?null:(who,made)=>friendsBoard(null,{who,made}),
       play:gameId?undefined:index=>{setup();pickedMode=index;showChoices()}})
     dlg.close()
   }
   quick.hidden=false;quick.style.display='';quick.textContent=again;rushed=leave
 }
 keepsakes(order.map(p=>({...p,score:total(p),winner:stayed.includes(p)&&total(p)===total(stayed[0]),quit:gaveUp(p),
   marks:p.frames.map((f,i)=>f.map((_,j)=>mark(f,j,i+1)).join(' ')),running:scores(p.frames,mode)})),mode.name,theme<0?undefined:themes[theme].name+(cosmic&&!themes[theme].cosmic?' · Black light':''),!!view,last(mode))
 if(view){
   const best=stayed.length?total(stayed[0]):-1
   $('#podium').hidden=false
   // A league celebrates the winning team, or your own if it shares the win.
   const top=results?ranked(room.lanes):null,first=top?.filter(l=>l.average!==null&&l.average===top[0].average),team=first?.find(l=>l.team===room.game.team)??first?.[0]
   stage().podium(team?team.players.filter(p=>p.done).sort((a,b)=>b.score-a.score).map(p=>({...p,winner:true})):order.map(p=>({...p,winner:!gaveUp(p)&&total(p)===best})),displayOnly());stage().open($('#podium'))
 }
}
// This shot's place in the shared game, and how the bowler is standing.
const turn=()=>({game:gameId,seq:played,p:current})
const pose=()=>({offset,aim:+aim.value,spin:+spin.value,wind,granny,two,bumpers,snap,loft,whirl,pace})
// Bring the next bowler on screen for a moment. A tap skips it.
let greeting=null
// What a tap can skip now, if anything.
const skippable=()=>roaming()?null:lesson?.demo?stopDemo:greeting??(resetPhase<0?null:hasten)
// Whoever on this device bowls soonest.
const nextUp=()=>players.map((_,i)=>players[(current+i)%players.length]).find(p=>own().includes(p))
function greet(){
 if(show||rival())caption()
 watch()
 // They come for their ball. Anyone looking around sees them get up from the bench.
 // Whoever bowls in first person gets their own ball, and never sees themselves do it.
 const inside=!!view&&!lesson&&mine()&&person===0,errand=!view||lesson||inside?undefined:displayOnly()||mine()?'Arrive':roaming()?'Rise':undefined
 const bowler=players[current],text=players.length>1&&own().length===1&&own()[0]===bowler?'YOUR TURN':bowler.name
 if((!view&&!displayOnly())||quiet()){flash(text);return}
 busy=true;document.body.classList.add('busy','acting')
 announce(text,0)
 let start,on=true
 greeting=()=>{
   if(!on)return
   on=false;greeting=moment=null;arriving=undefined;busy=false
   document.body.classList.remove('busy','acting');$('#result').textContent=''
   if(!look.active)cv.animate([{opacity:.16},{opacity:1}],{duration:250})
   update();catchUp()
 }
 function wave(now){
   if(!on)return
   start??=now
   if(inside){
     arriving=(now-start)/1000
     if(arriving>fetchTime()){greeting();return}
     if(arriving>1)$('#result').textContent=''
     draw();soon(wave);return
   }
   moment={move:'Ready',errand,t:(now-start)/1000}
   if(moment.t>(errand?errandTime(errand):rival()?1.2:1.8)){greeting();return}
   // The name would hide whoever is walking up.
   if(errand==='Rise'&&moment.t>1.4)$('#result').textContent=''
   draw();soon(wave)
 }
 if(inside)arriving=0
 else moment={move:'Ready',errand,t:0}
 draw();soon(wave)
}
// Rebuild the shared game from its rolls, after joining late or losing touch.
function restoreGame(){
 const fresh=gameId!==room.game.id
 greeting?.();if(fresh)song(false)
 gameId=room.game.id;target=null;shot=null;ended=false
 mode=modes.find(m=>m.name===room.game.mode)??modes[0]
 if(fresh){
   reel=[];$('#postcard').close();throws.clear();hideLobby();if(dlg.open)dlg.close()
   const [i,black]=findAlley(room.game.theme)
   if(i>=0)dress(i,black)
   opening=false
 }
 pro=assist=false;players=room.game.players;replayRolls()
 // Whoever comes back to a room has been counted up to here.
 if(fresh)counted=played?stepNow():-1
 countGame()
 resetPhase=-1;moment=replay=null;document.body.classList.remove('acting','replaying')
 if(look.active&&!roaming())leaveLook()
 if(fresh)view?.gather(players)
 settleIn()
 if(ended){finale();return}
 if(fresh&&(players.length>1||displayOnly()&&!played))greet()
}
// Play the agreed rolls through the score sheet to find whose turn it is.
function replayRolls(){
 players=players.map(p=>({...p,frames:[[]],proof:[],spins:[]}))
 current=played=0;ended=false;frames=players[0].frames;rack();skipQuitters()
 for(const roll of rolls){
   if(ended)break
   frames.at(-1).push(roll.n);players[current].proof.push(roll.thrown);players[current].spins.push(roll.spin);played++
   const {nextFrame,finished}=turnOver(roll.n)
   if(nextFrame||finished){if(passTurn())rack()}
   else if(roll.n<full&&roll.standing?.length)pins=roll.standing.map(([x,z])=>({x,z}))
   else rack()
   skipQuitters()
 }
}
// Put the current bowler on the approach.
function settleIn(){
 stockRack();clearShot();standBack();view?.wear(players[current].look);applyRails();setStyle(players[current]);update()
}
// Between shots, show whatever happened on the other devices.
function catchUp(){
 watch()
 if(busy)return
 if(!gameId&&!room){
   if(ended)return
   if(out(players[current]))skipOn()
   else if(rival())bowlBot()
   return
 }
 if(!room?.game)return
 if(gameId!==room.game.id){rolls=room.game.rolls;restoreGame();catchUp();return}
 if(ended)return
 for(const i of quitting){quitting.delete(i);quitGame(i)}
 if(played>=rolls.length&&out(players[current])){skipOn();return}
 const next=throws.get(played)
 if(played<rolls.length&&(rolls.length-played>1&&!room.slow||!next))restoreGame()
 if(throws.has(played)&&!busy)roll(throws.get(played).v,throws.get(played))
 watch()
}
// Call each turn on the bowler’s device and the shared display. A
// phone that was asleep makes the call when it comes back.
let called=''
function callBowler(){
 if(show||ended||document.body.classList.contains("title")||out(players[current])||document.hidden)return
 if(displayOnly()?players.length===1&&frames.length>1:players.length<2||!mine())return
 const now=[gameId,current,frames.length].join()
 if(now===called)return
 called=now;callUp(players[current].name)
 // Have the other names ready before their turns.
 for(const p of players)if(!p.bot&&p.driver===players[current].driver)call(p.name)
}
// Cheers and napkins for whoever is up, from those who wait on other phones.
const showReaction=reactor({models:!!view,free:()=>!drag,still:quiet}),canReact=()=>reacts()&&!!gameId&&!!room&&!room.slow&&!displayOnly()&&!ended&&away()&&own().length>0
function reactAs(i,kind){
 view?.react(i,reactions[kind].move)
 showReaction({player:players[i],kind,turn:played+i,target:mine()})
}
$('#emotes').append(...reactions.map(({name},kind)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name
 b.onclick=()=>{
   const i=players.findIndex(p=>own().includes(p));if(!canReact()||i<0)return
   room.send({type:'react',game:gameId,p:i,kind});reactAs(i,kind)
   // Friends hear one at a time.
   for(const o of $('#emotes').children)o.disabled=true
   setTimeout(()=>{for(const o of $('#emotes').children)o.disabled=false},2200)
 }
 return b
}))
onReacts(()=>watch())
// Say whose turn it is when it is somebody else's.
function watch(){
 callBowler();$('#emotes').hidden=!canReact()
 const others=away(),bowler=players[current],lost=!!gameId&&!room?.live,bot=rival()
 document.body.classList.toggle('online',!!gameId);document.body.classList.toggle('watching',others)
 if(!others){closeWaiting();if(document.body.classList.contains('roaming'))leaveLook()}
 $('#players').lastChild.textContent=gameId?room?.slow?'Friends':'Room':'Players'
 $('#swapBall').hidden=!!gameId||!own().length
 $('#ahead').hidden=!room?.slow||!others||ended||played>=rolls.length
 $('#hurry').hidden=!bot||hurry;document.body.classList.toggle('rival',bot&&others)
 const gone=others&&!bot&&!lost&&!room.members.find(m=>m.n===bowler.driver)?.online,box=$('#watch')
 box.hidden=!gameId&&!bot||ended&&!resting()||!others&&!lost
 $('#watch span').textContent=displayOnly()&&!lost&&!gone
   ?bowler.name+'  ·  Frame '+frames.length+'  /  Roll '+(frames.at(-1).length+1)
   :lost?'Reconnecting…':gone?bowler.name+' lost connection':bowler.name+(bot?'  ·  '+says:' is bowling')
 // A teammate stands in for someone in a league, and the host anywhere else.
 $('#cover').hidden=!gone||(inLeague()?room.game.captain!==room.you:!room.running)
 $('#cover').textContent='Bowl for '+bowler.name
 $('#skip').hidden=$('#cover').hidden;$('#skip').textContent='Remove'
 standings()
 if(resting()&&!lost){
   const {text,gone}=stillBowling(room.lanes)
   $('#watch span').textContent=text
   $('#skip').hidden=true;$('#cover').hidden=gone===undefined||!room.running
   if(gone!==undefined)$('#cover').textContent='Finish without them'
   return
 }
 if(!$('#skip').hidden){const i=current;sure($('#skip'),'Remove '+bowler.name+'?',()=>quitGame(i))}
}
function setAim(value){
 aiming=value
 document.body.classList.toggle('aiming',aiming)
}
// For a full rack the bowler stands where they stood for the last one, so a good shot can be
// thrown again and moved a little at a time. With Assist the pro says where.
function standBack(){
 const {stance}=players[current]??{}
 if(!stance||assist||mode.stop||ended||!mine()||pins.length!==full)return
 offset=limit(stance.offset,reachable());aim.value=stance.aim;spin.value=stance.spin;({snap,loft,whirl,pace}=stance)
}
function clearShot(){
 rolled=undefined;powerBar()
 setAim(false)
 trace.length=0;ink.clear();film.clear();feel('')
 target=null
 ball=simulate=null;wobble=steady;gutter=false;follow=wind=z=offset=0
 aim.value=spin.value=0;({snap,loft,whirl,pace}=plain)
 busy=false;document.body.classList.remove('busy')
}
function modal(title,text,label,action){
 rushed=undefined;$('#home').hidden=true
 $('#keepsakes').hidden=$('#ranking').hidden=true
 $('#highlights').hidden=true
 $('#setup').hidden=$('#podium').hidden=true
 $('dialog h2').textContent=title;$('dialog p').textContent=text;$('#ok').textContent=label;$('#cancel').hidden=ended||!action;$('#cancel').style.display=ended||!action?'none':'';$('#cancel').textContent='Cancel'
 $('#ok').onclick=()=>{dlg.close();document.activeElement?.blur();action?.()};if(!dlg.open)dlg.showModal()
}
// The balls picked at the start wait on the return: this player's first, then the
// others in the order they bowl. House balls take the places that are left.
function stockRack(){
 order=players.map((_,i)=>players[(current+i)%players.length].skin)
}
const checkBuild=watchBuild($('#intro'))
hangSign($('header .logo'),true);hangSign($('#sign div'));hangSign($('#hung'))
for(const words of ['#patchHead','#wall h3','#medal small','#clawWon small','#arcadeList h2','#jukeTitle'])bendText($(words))
// Paint the balls while the title screen is up, for the rack and the returns.
setTimeout(warm,1500)
let opening=true
// Keep the same trio when returning from help or rotating the screen.
let featured
function intro(){
 document.body.classList.add('title');$('#intro').showModal();takeLane();song(true);checkBuild();claimPrizes().then(()=>{trophy();bulletins()})
 featured=lastLineup().filter(p=>p.look).slice(0,3).map(p=>({...p,name:''}))
 while(featured.length<3)featured.push({name:'',hand:1,look:dealLook(featured.map(p=>p.look))})
 if(view)draw()
 showCrew()
 $('#rejoin').hidden=true
 refreshTitle()
 lastRoom().then(found=>{
   if(!found||room||!$('#intro').open)return
   $('#rejoin').hidden=false
   gameNotice()
   $('#rejoin').textContent=found.playing?'Rejoin your game':'Back to '+found.others[0]+'’s room'
   $('#rejoin').onclick=()=>{
     closeIntro();connecting=true
     modal('Back to your game','Connecting…','Cancel',()=>{room?.drop();room=null;connecting=false;intro()})
     enter(found.code,[],false,found.role)
   }
 })
 $('#play').focus({preventScroll:true})
}
function gameNotice(){
 const note=$('#gameNotice')
 note.textContent=!$('#resume').hidden?'Resume game available':!$('#rejoin').hidden?'Rejoin your room':''
 note.hidden=!note.textContent
}
function refreshTitle(){
 if(!$('#intro').open)return
 const paused=keptGame()
 $('#resume').hidden=!paused
 if(paused)$('#resume small').textContent=paused.mode+' · '+paused.players.map(p=>p.name).join(', ')
 gameNotice()
 showWelcome(lastLineup().map(nameOf))
}
onClub(refreshTitle)
for(const id of ['#career','#locker','#hall','#clubhouse','#mixer','#mybowler'])$(id).addEventListener('close',refreshTitle)
window.addEventListener('focus',refreshTitle)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshTitle()})
window.addEventListener('storage',e=>{if(e.key===saved||e.key==='neon-lanes.players')refreshTitle()})
function showCrew(){
 if(view){
   stage().crew(featured);stage().open($('#crew'))
 }
}
let connecting=false
// Watch and the idle menu tune in to a match already under way. The
// bowlers come from attract.js. Any touch, key or button brings the menu back.
let stirredAt=performance.now(),deaf=0,roamed=0,pointer=null
$('#watchGame').onclick=()=>tuneIn(true)
function tuneIn(manual=false){
 stirredAt=performance.now()
 if(show||room||connecting||!$('#intro').open)return
 show={manual,start:performance.now(),kept:{players,current,mode,match,rolls,played}};pro=assist=false
 closeIntro();song(false);document.body.classList.add('tv','live');air.listen(true);tuneToAll(true)
 $('#live').hidden=false
 const exit=document.body.classList.contains('pad')?'Press a button':clicks?'Click':'Tap'
 $('#tuneOut').textContent=manual?exit+' for menu':exit+' to play'
 roamed=0;pointer=null;nextMatch();requestAnimationFrame(bowlShow)
 document.body.classList.toggle('byChoice',manual)
}
// Real players always come first. The bots bowl while nobody real does.
function nextMatch(id=air.choose()){
 show.plan=null
 if(id&&followLive(id))return
 show.live=null;besides?.show()
 const next=liveMatch(common)
 match=newMatch();called='';reel=[];gameId=0;throws.clear();shot=target=null
 mode=modes[0];players=next.players;rolls=next.rolls
 $('#event b').textContent=next.event;$('#event span').textContent=club.live===false?'Share the alley is off':next.round;onAirSigns()
 dress(randomTheme());replayRolls();view?.gather(players);settleIn();greet()
}
// Joins the game of somebody real, right where it is or just before their next throw.
function followLive(id){
 const one=air.follow(id),first=one?.shots[0],game=first?air.gameOf(first.at,first.shot):one&&air.gameOf(one.at)
 if(!game)return false
 show.live=id;show.since=performance.now();show.plan=show.lag=show.left=null
 load(game,true);greet();onAirSigns();besides?.show()
 return true
}
function load(game,fresh){
 if(fresh){match=newMatch();called='';reel=[]}
 gameId=0;throws.clear();shot=target=null;ended=false
 mode=game.mode;players=game.players;current=game.current;played=game.played;rolls=[];frames=players[current].frames
 rack();if(game.pins)pins=game.pins
 const [i,black]=findAlley(game.theme),[was,wasBlack]=[theme,cosmic]
 if(i>=0&&(i!==was||black!==wasBlack))dress(i,black);else if(theme<0)dress(randomTheme())
 view?.gather(players);settleIn()
}
// Says whether a real person or a bot is bowling, and shows what viewers can do.
let signs=''
function onAirSigns(){
 const live=!!show?.live,others=live?air.count()-1:0,now=[live,others>0,live&&players.map(p=>p.name),mode.name,reacts()].join()
 $('#event span').hidden=false
 if(live)$('#event span').textContent=mode.name+(others>0?' · '+others+' more live':'')
 if(now===signs)return
 signs=now
 document.body.classList.toggle('real',live)
 $('#event em').textContent=live?players.length>1?'LIVE · REAL PLAYERS':'LIVE · REAL PLAYER':'BOTS'
 if(live)$('#event b').textContent=players.map(p=>p.name).join(' & ')
 $('#fans').hidden=!live;$('#nextLive').hidden=others<1
 for(const b of $('#cheers').children)b.hidden=!reacts()
}
// Keeps up with the person on screen: their next throw, or someone else if they are gone.
function followShow(now){
 const id=show.live,one=air.follow(id)
 onAirSigns()
 if(show.plan){aimLive(now);return}
 if(!one?.shots.length){
   if(air.restless(id,show.since,now)){
     // Give a bowler who drops out for a second the time to come back.
     show.left??=now;if(now-show.left>(air.here(id)?0:3500)){show.left=null;nextMatch(air.choose({except:id}))}
     return
   }
   show.left=null
   // A new game, or a throw that never arrived.
   const at=one.at,game=air.gameOf(at)
   if(!game||air.marks(game.players)===air.marks(players)&&game.mode===mode&&game.players.length===players.length){show.lag=null;return}
   show.lag??=now;if(now-show.lag>1500){show.lag=null;load(game,!game.played);caption()}
   return
 }
 // Behind by more than a throw: skip to the latest.
 if(one.shots.length>2)one.shots.splice(0,one.shots.length-1)
 const {at,shot:next}=one.shots.shift(),game=air.gameOf(at,next)
 if(!game)return
 if(game.mode!==mode||game.current!==current||game.players.length!==players.length||air.marks(game.players)!==air.marks(players))load(game,false)
 else if(game.pins)pins=game.pins
 show.lag=null;show.since=now;show.plan={next,from:now};caption()
}
// Steps into place the way they stood, then throws what they threw.
function aimLive(now){
 const {next,from}=show.plan,t=now-from,k=Math.min(1,t/1100),step=k*k*(3-2*k),a=next.air
 offset=a.offset*step;aim.value=a.aim*step;spin.value=a.spin*step;pace=a.pace??a.v
 if(!view)draw()
 if(t<1500)return
 rolls[played]={n:next.n,down:next.down,standing:pins.filter((_,i)=>!next.down.includes(i)).map(({x,z})=>[x,z])}
 show.plan=null;show.since=now
 roll(a.v,a)
}
$('#cheers').append(...reactions.map(({name,emoji},kind)=>{
 const b=document.createElement('button');b.type='button';b.textContent=emoji;b.title=name;b.setAttribute('aria-label',name)
 b.onclick=()=>{
   const me=lastLineup()[0],player={hand:1,skin:0,look:me?.look??cast[0].look,...me,name:nameOf(me)}
   if(!show?.live||!cheerFor(show.live,kind,player))return
   whisper({player,kind})
   for(const o of $('#cheers').children)o.disabled=true
   setTimeout(()=>{for(const o of $('#cheers').children)o.disabled=false},2200)
 }
 return b
}))
$('#nextLive').onclick=()=>{
 if(!show?.live)return
 const id=air.choose({after:show.live})
 if(!id||id===show.live)return
 cutShort()
 nextMatch(id)
}
// Drops whatever is under way in the picture.
function cutShort(){
 era++;dropReplay?.();uncrown()
 greeting=moment=replay=null;arriving=undefined;resetPhase=-1;busy=false
 $('#result').textContent='';$('#call').className='';document.body.classList.remove('busy','acting','replaying','waiting')
}
// Somebody who watches the broadcast reacts to the bowler here.
onCheer((player,kind)=>{
 if(show||ended||!reactions[kind]||!reacts()||document.body.classList.contains('title'))return
 whisper({player,kind})
})
function caption(){
 says=remark({players,current,frame:frames.length,last:last(mode),pins,strikes:mode.single?0:streak(),scores:players.map(total)})
 $('#caption b').textContent=players[current].name;$('#caption span').textContent=says
}
// Bowl for whoever is up: step into place, wait a moment, swing.
function bowlShow(now){
 if(!show)return
 requestAnimationFrame(bowlShow)
 // The first players are heard of a moment after tuning in. Later on a bot may finish its throw.
 if(!show.live&&now-show.start<6000){const id=air.choose();if(id){cutShort();clearShot();followLive(id);return}}
 if(busy||ended){show.plan=null;return}
 if(show.live){followShow(now);return}
 // Somebody real has started to bowl.
 const real=air.choose();if(real&&followLive(real))return
 if(!show.plan){show.plan={...lineUp(pins,players[current]),from:now,wait:4200+Math.random()*4800};caption()}
 const {plan}=show,t=now-plan.from,k=Math.min(1,t/1600),step=k*k*(3-2*k)
 offset=limit(plan.offset,reachable())*step;aim.value=plan.aim*step;spin.value=plan.spin*step;pace=plan.pace
 wind=Math.max(0,Math.min(1,(t-plan.wait+550)/550))*.95
 if(t>=plan.wait){roll();return}
 if(!view)draw()
}
function crown(title,ranked){
 document.body.classList.add('crowning')
 $('#trophy').hidden=false;$('#trophy h2').textContent=title
 $('#trophy p').textContent=ranked.map(p=>p.name+' '+total(p)).join('  ·  ')
 if(view){
   const best=total(ranked[0])
   stage().podium(ranked.map(p=>({...p,winner:total(p)===best})),true);stage().open($('#winners'))
 }
 show.timer=setTimeout(()=>{uncrown();nextMatch()},14000)
}
function uncrown(){
 clearTimeout(show.timer);if(view)stage().close()
 $('#trophy').hidden=true;document.body.classList.remove('crowning')
}
function tuneOut(){
 const {kept}=show
 cutShort();show=null;air.listen(false);tuneToAll(false);$('#fanNote').hidden=true
 $('#live').hidden=true
 document.body.classList.remove('tv','live','real','byChoice')
 ;({players,current,mode,match,rolls,played}=kept)
 frames=players[current].frames;reel=[];ended=true;called=''
 setStyle(players[current]);applyRails();clearShot();rack();stockRack();update();watch();intro()
}
// Someone is here. True if that ended the event, so the input does nothing else.
function stirred(){
 stirredAt=performance.now()
 if(!show)return false
 deaf=stirredAt+500;tuneOut()
 return true
}
for(const type of ['pointerdown','pointermove','pointerup','click','keydown','keyup','wheel'])addEventListener(type,e=>{
 // The buttons of the broadcast work without ending it.
 if(show&&(e.target.closest?.('#fans')&&(!e.key||['Enter',' ','Tab','Shift'].includes(e.key))||show.live&&show.manual&&['Tab','Shift'].includes(e.key)))return
 // Finish the tap or key press that ended the event without pressing the menu.
 const now=performance.now(),spent=now<deaf
 if(spent&&type==='pointerup')deaf=now+400
 // A nudged table should not end the event, but a hand on the mouse should.
 if(show&&type==='pointermove'){
   // People who chose Watch can move the cursor out of the picture.
   if(show.manual)return
   roamed+=pointer?Math.hypot(e.screenX-pointer.x,e.screenY-pointer.y):0
   pointer={x:e.screenX,y:e.screenY}
   if(roamed<40)return
 }
 if(show&&['pointerup','click','keyup'].includes(type))return
 if(show)unlock()
 if(stirred()||spent&&type!=='pointermove'){if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()}
},{capture:true,passive:false})
setInterval(()=>{
 if($('#intro').open&&+$('#daily').dataset.day!==today()){refreshTitle();bulletins();claimPrizes()}
 const menu=$('#intro').open&&!room&&!connecting&&!document.hidden&&!$('#bigScreen').disabled&&!document.querySelector('dialog[open]:not(#intro)')
 if(!menu)stirredAt=performance.now()
 else if(performance.now()-stirredAt>patience*1000)tuneIn()
},1000)
function closeIntro(){
 if(view)stage().close()
 $('#party').close()
 $('#intro').close();document.body.classList.remove('title')
}
function bowling(){
 if(!$('#intro').open)intro()
 const box=$('#party')
 box.showModal();box.scrollTop=0
 ;($('#resume').hidden?$('#solo'):$('#resume')).focus({preventScroll:true})
}
function leaveIntro(route){
 const lineup=lastLineup(),host=route==='host',fromParty=$('#party').open
 if(host||route==='solo')lineup.splice(1)
 while(lineup.length<(route==='local'?2:1))lineup.push({name:'',hand:1,bumpers:false})
 closeIntro();pickedPro=lastLanes()
 setup(lineup,host,route==='solo')
 if(fromParty)rushed=bowling
}
$('#records').onclick=()=>records()
function records(view='stats'){
 const saved=lastLineup()
 openProgress(saved.length?saved.map(nameOf):[nameOf()],modes[0],(index,name,ranked=false)=>{
   closeIntro()
   const profile=savedBowler(name)
   setup([ranked?{...profile,name,hand:profile?.hand??1,bumpers:false}:profile??{name,hand:1,bumpers:false}])
   pickedMode=index;pickedPro=ranked;if(ranked)pickedAssist=false;showChoices()
 },view)
}
// Somebody here finished a season in the top three. The news waits for the title
// screen or the season board, so it never lands in the middle of a game.
const trophies=[]
if(view)photographer(portrait)
function trophy(){
 const box=$('#medal')
 if($('#newSeason').open||$('#news').open||box.open||!trophies.length||$('#entrance').open||!$('#intro').open&&!$('#career').open)return
 const {season,name,place}=trophies.shift(),prize=prizeOf(season),p=savedBowler(name)??{name,hand:1,bumpers:false,granny:false,skin:0,look:dealLook([])}
 const look={...p.look??dealLook([]),costume:prize.name,move:prize.move},art=photo(look,560,640)
 $('#medalArt').style.backgroundImage=art?'url('+art+')':'';$('#medalArt').hidden=!art
 $('#medalName').textContent=prize.name
 $('#medalText').textContent=name+(place===1?' is the Bowler of the Month for ':' finished '+(place===2?'2nd':'3rd')+' in ')+monthOf(season)+'. The costume and the '+prize.move+' move are yours to keep, in the pro shop under Prizes.'
 $('#medalWear').onclick=()=>{
   keepBowler({...p,look});box.close();sfx('gleam')
   if($('#intro').open){featured[0]={name:'',hand:p.hand,look};if(!$('#career').open)showCrew()}
 }
 $('#medalLater').onclick=()=>box.close()
 box.onclose=trophy
 box.showModal();sfx('jackpot');fireworks(box,5);sparkle($('#medalArt'),3)
}
onTrophy(news=>{trophies.push(...news);trophy()})
// Only announce on the idle title screen, never over a game or another dialog.
const seenSeasons=new Set()
function seasonNews(){
 const n=seasonAt(Date.now()),box=$('#newSeason'),key='neon-lanes.welcome-season'
 if(!n||!$('#intro').open||document.querySelector('dialog[open]:not(#intro)')||seenSeasons.has(n))return
 try{if(Number(localStorage.getItem(key))>=n)return}catch{}
 prizeSign(n)
 prizeStage(n,lastLineup()[0]?.look)
 const ends=new Date(endOf(n)).toLocaleString('en',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit',timeZoneName:'short'})
 $('#seasonEnd').textContent='Ends '+ends+'.'
 $('#seasonRecap').textContent=sharing()?'':'Turn on “Share my scores online” in High Scores to compete.'
 $('#rankNow').textContent=sharing()?'Play ranked':'Score sharing'
 $('#rankNow').onclick=()=>{
   box.close()
   if(!sharing()){records('scores');$('#shareScores').focus();return}
   const player=lastLineup()[0]
   closeIntro();setup([{...player,name:nameOf(player),hand:player?.hand??1,bumpers:false}])
   pickedMode=0;pickedPro=true;pickedAssist=false;showChoices()
 }
 $('#seeSeason').onclick=()=>{box.close();records('season')}
 $('#laterSeason').onclick=()=>box.close()
 box.onclose=trophy
 box.showModal();box.scrollTop=0;seenSeasons.add(n)
 try{localStorage.setItem(key,n)}catch{}
 if(n>1&&sharing())seasonBoard(n-1).then(r=>{
   if(box.open&&r.season===n-1&&r.mine.length)$('#seasonRecap').textContent=monthOf(n-1)+(r.closed<n-1?' · Pending review':' · Final')+' — '+r.mine.map(m=>m.name+' · '+(m.place?tierOf(m.rating).name+' '+m.rating+' · #'+m.place:'Unranked')).join(' / ')
 }).catch(()=>{})
}
// The chalkboard with what changed comes after a medal and a new season.
function bulletins(){
 seasonNews()
 if($('#intro').open&&!document.querySelector('dialog[open]:not(#intro)'))putOutBoard()
}
$('#news').addEventListener('close',()=>{trophy();bulletins()})
$('#newsDone').onclick=$('#newsClose').onclick=()=>$('#news').close()
$('#newsAgain').onclick=allNews
$('#entrance').addEventListener('close',()=>{trophy();bulletins()})
for(const id of ['#medal','#newSeason','#career'])$(id).addEventListener('close',bulletins)
window.addEventListener('focus',bulletins)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)bulletins()})
$('#stroll').onclick=()=>{
 const saved=lastLineup()[0],player={name:'',hand:1,bumpers:false,granny:false,...saved,skin:saved?.skin??0,look:saved?.look??cast[0].look}
 stage().close()
 const setUp=(index,name,ranked=false)=>{inHall().close();closeIntro();const bowler=savedBowler(name)??{...player,name};setup([ranked?{...bowler,bumpers:false}:bowler]);pickedMode=index;pickedPro=ranked;if(ranked)pickedAssist=false;showChoices()}
 hall({player,theme:lit(),sfx,keep:keepBowler,
   shop:(p,done,start)=>openLocker(p,{title:'Pro Shop',name:nameOf(p),done,sfx,start}),
   balls:(p,done)=>openBalls(p,{title:'Pick a ball',name:nameOf(p),done,sfx}),
   sign:(view,done)=>openProgress([nameOf(player)],modes[0],setUp,view,done),
   friends:()=>friendsBoard(),
   join:code=>{closeIntro();enter(code,[],false)},
   // The hall changes at once, and the lanes and the next game follow when the walker is done choosing.
   alleys:{at:()=>[theme,cosmic],always:i=>!!themes[i].cosmic,shown,choices:(el,chosen,choose)=>choices(el,themes,chosen,choose),
     keep(i,black){dress(i,black);store('cosmic',black?'on':'off');pickedTheme=i;pickedCosmic=black;toured=true}},
   bowl:()=>{showCrew();bowling()},done:showCrew})
}
$('#play').onclick=bowling
$('#solo').onclick=()=>leaveIntro('solo')
$('#daily').onclick=()=>{
 const daily=goal()
 leaveIntro('daily');pickedMode=daily.mode;pickedPro=false;showChoices()
}
$('#partyBack').onclick=()=>$('#party').close()
$('#localBowl').onclick=()=>leaveIntro('local')
// The alley tour. See tour.js.
function tour(match){
 const people=regulars()
 if(!people.length)people.push({name:'',hand:1,bumpers:false,granny:false,skin:0,look:dealLook([])})
 for(const p of people)p.called??=nameOf(p)
 if(match&&!people.some(p=>p.called===match.who)){const p=players.find(p=>p.name===match.who);people.unshift({...p,called:p.name})}
 openTour({people,match,sfx,still:quiet(),models:!!view,leave:match?intro:bowling,play(stop,{called,seat,...p}){
   mode=stop.mode;pro=assist=false;opening=toured=false
   if($('#intro').open)closeIntro()
   dress(themes.findIndex(t=>t.name===stop.alley))
   const person={...p,name:called,skin:p.skin??0}
   restart([person,seatChampion(stop.champion,stop.level,person,common)])
 }})
}
$('#touring').onclick=()=>{closeIntro();tour()}
// Lessons with the pro. The board opens from the title screen and from the lane.
function lessons(){
 if(drag)return
 const hand=lesson?players[0].hand:lastLineup()[0]?.hand??1
 openLessons({hand,models:!!view,sfx,start:beginLesson,leave(){if(!lesson)intro()}})
}
$('#lessonDoor').onclick=()=>{closeIntro();lessons()}
const tutor=desk({models:!!view,still:()=>quiet(),ask:{show:demonstrate,list:lessons,next(){const next=lessonAfter(lesson.drill);if(next)beginLesson(next)},changed(){showAdvice();draw()}}})
// The way somebody plays right now, unless they looked up another one.
const teachFor=way=>{if(guide()&&tutor.use(way))showAdvice()}
const wayNow=()=>document.body.classList.contains('pad')?'pad':document.body.classList.contains('keyboard')?'keys':clicks?'mouse':'touch'
const posed=()=>({offset,aim:+aim.value,spin:+spin.value,snap,loft,whirl,granny,two,aiming})
const onGold=()=>{const {path,want}=guide()??{};return !!path&&stands(posed(),want)&&points(posed(),want)}
function beginLesson(drill){
 const first=!lesson
 if(first){
   const {called,seat,...me}=regulars()[0]??{name:'',hand:1,bumpers:false,look:dealLook([])}
   if($('#intro').open)closeIntro()
   lesson={};mode=training;pro=assist=opening=toured=false
   restart([{...me,name:called??nameOf(me),granny:false,two:false},{name:teacher,hand:me.hand,granny:false,bumpers:false,look:teacherLook,skin:Math.max(0,skins.findIndex(s=>s.name==='Gold'))}])
   document.body.classList.add('lesson')
   tutor.use(wayNow())
 }else halt()
 lesson={drill,count:0,missed:0};plotLesson()
 rack();clearShot();getReady();setStyle(drill.starts??{})
 tutor.open(drill,players[0].hand);tutor.count(0)
 update();draw()
 if(drill.own&&!drill.line)lookFor(drill)
 // She says hello before the first one.
 if(first){
   current=1;greet();const end=greeting,back=()=>{current=0;update();draw()}
   if(end)greeting=()=>{end();back()};else back()
 }
}
// Her line on the lane, and marks on the sliders for whoever uses those.
function plotLesson(){
 const {drill}=lesson;plot(lesson,players[0].hand,!drill.own||drill.line)
}
function plot(led,hand,known){
 const want=led.want=proShot(led.drill,hand)
 led.path=known?Array.from({length:92},(_,i)=>({x:curve(i*.15,want),z:i*.15})):null
 for(const [input,value] of [[place,want.offset/reachable()*100],[aim,want.aim],[spin,want.spin]]){input.parentNode.style.setProperty('--goal',(value+100)/200);input.parentNode.classList.toggle('marked',!!known)}
}
// For a throw the bowler is on the right spot already. With pins they line up by
// themselves, and stay where they were after a miss.
function getReady(stance){
 if(!lesson?.drill)return
 const {offset:x,aim:angle}=lesson.drill.like?lesson.want:stance??{offset:0,aim:0}
 offset=x;aim.value=angle
}
// Close to the gold line is good enough, for a finger that lets go and for any throw.
function settleOnGold(){
 const led=guide()
 if(!led?.path||look.active)return
 const {offset:x,aim:angle}=settled(posed(),led.want)
 if(x===offset&&angle===+aim.value)return
 offset=x;aim.value=angle;sfx('adjust')
}
// Pins of the bowler's own choice. She tries a few balls in her head first.
function lookFor(drill){
 const search=findLine(drill.pins)
 function think(){
   if(lesson?.drill!==drill)return
   const until=performance.now()+(busy?2:9);let step
   while(!(step=search.next()).done)if(performance.now()>until){requestAnimationFrame(think);return}
   const {n,line,hard}=step.value,all=drill.pins.length
   Object.assign(drill,{line,enough:Math.max(1,n)});plotLesson()
   tutor.say(!line?'I’ve got nothing for this one. Surprise me.':n===all?all===1?'Easy. Follow the gold line.':'Found it. Follow the gold line'+(hard?', throw hard,':'')+' and all '+all+' go down.':'That’s a tough one. Follow the gold line and you’re sure of '+n+' of them.')
   update();draw()
 }
 requestAnimationFrame(think)
}
// Drop whatever is going on, and stand at the line again.
function halt(){
 dropReplay?.();era++;greeting=moment=replay=hasten=null;resetPhase=-1;fetching=false
 document.body.classList.remove('acting','replaying','waiting','demo');$('#result').textContent='';$('#call').className=''
 if(lesson)lesson.demo=null
 current=0;clearShot()
}
function stopDemo(){
 const {stance}=lesson.demo
 halt();rack();stockRack();getReady(stance);applyRails();setStyle(players[0]);tutor.say('Your turn.');update();draw()
}
// She lines up, makes the movement for the way they play, and throws it.
function demonstrate(){
 if(!lesson?.path||busy||drag||dlg.open||look.active||lesson.demo)return
 const {want,drill}=lesson,way=tutor.way(),listed=way==='keys'
 const self={stance:{offset,aim:+aim.value}}
 clearShot();lesson.demo=self;current=1;stockRack();applyRails();setStyle(want)
 document.body.classList.add('demo');tutor.hint(false);tutor.say('Watch this.')
 // What happens when: on her spot, the angle, the extras on a keyboard, then the throw.
 const parts=[],add=(stage,length)=>parts.push({stage,from:parts.at(-1)?.to??500,to:(parts.at(-1)?.to??500)+length})
 if(!drill.like)add('place',1100)
 if(want.aim)add('angle',1100)
 if(listed&&Math.abs(want.spin)>=8)add('hook',1200)
 if(listed)for(const stage of ['snap','loft','whirl'])if(want[stage])add(stage,700)
 add('throw',listed?600:2200)
 let start
 function step(now){
   if(lesson?.demo!==self)return
   if(document.querySelector('dialog[open]')){start=undefined;requestAnimationFrame(step);return}
   start??=now;const t=now-start,at=stage=>{const p=parts.find(p=>p.stage===stage);return p?limit((t-p.from)/(p.to-p.from),1):null},ease=q=>q===null?1:q<0?0:q*q*(3-2*q)
   const on=parts.find(p=>t<p.to)
   offset=want.offset*(drill.like?1:ease(at('place')));aim.value=want.aim*ease(at('angle'));setAim(listed&&on?.stage==='angle')
   if(listed){spin.value=want.spin*ease(at('hook'));for(const [stage,set] of [['snap',v=>snap=v],['loft',v=>loft=v],['whirl',v=>whirl=v]])set(at(stage)>=1?want[stage]:0)}
   Object.assign(self,{stage:t<500?'':on?.stage??'throw',q:Math.max(0,at('throw')??0)});wind=way==='touch'||way==='mouse'?0:Math.max(0,at('throw'))*.5
   readouts();if(!view)draw()
   if(on){requestAnimationFrame(step);return}
   self.stage='';setAim(false);spin.value=want.spin;({snap,loft,whirl}=want)
   roll(want.pace,null,true)
 }
 requestAnimationFrame(step)
}
// What she says about the ball that has just been thrown.
function review(){
 const hand=players[0].hand,{drill}=lesson
 if(lesson.demo){document.body.classList.remove('demo');lesson.stance=lesson.demo.stance;tutor.say(tell(drill.after,hand)+' Your turn.');return}
 const down=pins.filter(p=>p.down).map(p=>p.n),far=+aim.value*.011+offset
 const said=judge(drill,{...posed(),x:path(13.7),end:gutter?ditch:far},{down,gutter},tutor.way(),hand)
 if(!said.good){lesson.missed++;tutor.say(said.say);tutor.hint(lesson.missed>1);return}
 lesson.missed=0;lesson.count++
 // Switching is what this one is about, so the next ball starts with the old style again.
 if(drill.starts)Object.assign(players[0],{granny:false,two:false},drill.starts)
 tutor.hint(false);sfx('gleam',.4)
 const learned=lesson.count===needed;if(learned&&!drill.own)graduate(drill.id)
 const next=lesson.count>=needed&&!drill.own?lessonAfter(drill):null
 tutor.count(lesson.count,next)
 tutor.say(said.say+(learned?drill.own?' You’ve got this one.':next?' You’ve got this one. On to the next.':' And that was the last lesson. Class dismissed!':lesson.count===1?' Once more.':''))
}
// Where the drawing of the movement goes, for this picture.
function guideThrow({want,path:known}){
 if(!known&&!lesson){tutor.hush();return}
 const spot=x=>view?view.onScreen(x,.185,.74):flatAt(x,0),free=!dlg.open&&!look.active&&!greeting&&resetPhase<0
 const demo=lesson?.demo??null,tracing=drag&&drag.mode==='throw'&&(drag.swing||drag.held)?[drag.x+(drag.origin??0),drag.y]:null
 tutor.follow({now:posed(),ball:spot(offset),ring:spot(want.offset),lane:view?view.at(path(4),4):flatAt(path(4),4),wide:L,idle:free&&!busy&&!drag&&!demo,tracing:free&&!busy&&!demo&&tracing,demo:free&&!busy?demo:null})
}
// Assist. Finds the throw for the ball that is up and says whether that has changed. The
// line stays while the ball rolls, and is gone when the pins have been counted.
function plan(){
 const p=players[current],up=assist&&!lesson&&!ended&&mine()&&(!busy||tip?.at===played)
 if(!up){
   if(!tip)return false
   tip=null;tutor.rest();unmark();document.body.classList.remove('assisted');return true
 }
 if(busy)return false
 const known=pins.length===full?true:scout(pins).line,key=[played,current,p.hand,granny,two,!!known].join()
 if(tip?.key===key)return false
 const style={hand:p.hand,granny,two},drill=!known?null:known===true?strikeBall(style,pins):spareBall(style,pins,known)
 tip={key,at:played,drill,want:null,path:null}
 document.body.classList.add('assisted')
 if(drill){plot(tip,p.hand,true);tutor.use(wayNow());tutor.teach(drill,p.hand)}else{tutor.rest();unmark()}
 return true
}
// Looks for the best line on these pins, from the moment they are all that is left. That
// is often done before the next ball is back. After some seconds the best so far will do.
function scout(pins){
 const key=pins.map(p=>p.x.toFixed(3)+' '+p.z.toFixed(3)).sort().join()
 if(search?.key===key)return search
 const self=search={key},picking=pickLine(pins.map(({x,z})=>({x,z})))
 let spent=0
 function think(){
   if(search!==self)return
   const start=performance.now(),until=start+(busy?4:9);let step
   while(!(step=picking.next(spent>4000)).done)if(performance.now()>until){spent+=performance.now()-start;requestAnimationFrame(think);return}
   self.line=step.value.line
   if(spent&&!busy)update()
 }
 think();return self
}
const flatAt=(x,t)=>[W/2+x*scale(t)-offset/half*L*(yAt(t)-Y)/(B-Y),yAt(t)-(t?0:scale(t)*.185)]
function unmark(){for(const input of [place,aim,spin])input.parentNode.classList.remove('marked')}
function endLessons(){
 halt();lesson=null;tutor.close();document.body.classList.remove('lesson');unmark()
 mode=modes[0];players=[players[0]];current=0;frames=players[0].frames=[[]];rolls=[];played=0;rack()
}
$('#resume').onclick=resume
$('#friends').onclick=()=>leaveIntro('host')
const openJoin=joinPicker(({code,role})=>{
 if(room)return
 if(!ended)keepGame()
 if($('#intro').open)closeIntro()
 if(look.active)leaveLook()
 ended=true;clearShot();connecting=true
 modal('Join the game','Connecting…','Cancel',()=>{connecting=false;leaveRoom(true)})
 enter(code,[],false,role)
})
$('#join').onclick=$('#joinLane').onclick=()=>openJoin(!ended&&rolls.length>0)
$('#bigScreen').onclick=async e=>{
 const button=e.currentTarget
 const label=button.firstChild
 button.disabled=true;label.textContent='Opening room…'
 try{
   const code=await createRoom()
   if($('#party').open){closeIntro();enter(code,[],true,'screen')}
   label.textContent='TV mode'
 }catch{label.textContent='Connection failed · Retry'}
 finally{button.disabled=false}
}
$('#rules').onclick=()=>openSchool(lesson?players[0].hand:lastLineup()[0]?.hand??1)
$('#intro').oncancel=e=>e.preventDefault()
function startLocal(chosen,game,ranked,alley,black){
 mode=game
 // The alley behind the first start screen is already a random one.
 dress(alley<0?opening?theme:randomTheme():alley,black)
 opening=toured=false;pro=ranked;assist=pickedAssist&&!pro;oil=oilAt(Date.now())
 restart(chosen)
}
function restart(settings=players){
 reel=[]
 match=newMatch()
 song(false)
 gameId=0;called='';rolls=[];played=0;throws.clear();shot=target=null
 players=settings.map(({name,hand,bumpers,granny,two,skin,look,bot})=>({name,hand,bumpers,granny,two,skin:skin??0,look:look??cast[0].look,bot,frames:[[]]}))
 current=0;frames=players[0].frames;stockRack()
 view?.gather(players);view?.wear(players[0].look)
 clearShot();applyRails();setLook(false);ended=false;setStyle(players[0]);rack();update();watch();counted=-1;countGame();keepGame()
 if(!lesson&&(players.length>1||view&&!quiet()))greet()
}
let refreshSetup
// Before their first ranked game, whoever has no bowling card can make one, so the
// season has their name from the start. Asks once per device.
function offerCard(chosen,begin){
 const key='neon-lanes.ranked-card'
 if(!pickedPro||pickedMode||!sharing()||!seasonAt(Date.now())||club.card||!navigator.onLine||chosen[0].bumpers)return false
 try{if(localStorage.getItem(key))return false;localStorage.setItem(key,'1')}catch{return false}
 const [p]=chosen
 modal('Make a bowling card?','You are bowling as '+p.name+'. A card keeps your name, season scores and prizes together on every device you link. No account needed.','Make a card',
   ()=>friendsBoard(null,{who:p.name,made(name){p.name=name},after:begin}))
 const skip=$('#cancel');skip.hidden=false;skip.style.display='';skip.textContent='Bowl without one';rushed=begin
 return true
}
// Says who else gets to see these names, for as long as anyone does.
function shareNote(){
 const board=sharing(),live=club.live!==false,parts=[]
 if(board)parts.push('Names and scores appear on the public leaderboard.')
 if(live)parts.push('Others see your name, look, throws and movement in Walk Around.')
 $('#shareNote span').textContent=parts.join(' ')||'Leaderboard and live sharing are off.'
}
$('#shareOptions').onclick=()=>{
 openMixer()
 $('#prefs').scrollIntoView({block:'start'})
 $('#prefs button').focus({preventScroll:true})
}
// Spots left for this device once the others in the room have theirs.
const openSeats=()=>4-(room?.members??[]).filter(m=>m.n!==room.you&&m.online&&(!room.teams||m.team===room.members.find(o=>o.n===room.you)?.team)).reduce((n,m)=>n+m.players.length,0)
// Keep the current choices visible even with the optional panels folded.
function expandOption(button,open){
 button.setAttribute('aria-expanded',String(open))
 const panel=document.getElementById(button.getAttribute('aria-controls'))
 panel.hidden=!open
 if(open)button.parentElement.scrollIntoView({block:'nearest'})
}
const optionButtons=document.querySelectorAll('#setup .unfold')
for(const b of optionButtons)b.onclick=()=>expandOption(b,b.getAttribute('aria-expanded')!=='true')
function setup(lineup=players.filter(p=>!p.bot),inviting=false,solo=false){
 for(const b of optionButtons)expandOption(b,false)
 if(ended)song(true)
 const host=room?.members.find(m=>m.n===room.boss)?.players[0]?.name
 const firstPhone=room?.role==='remote'&&!host
 const guest=!!room&&!room.running&&!firstPhone
 pickedTheme=(room||toured)&&pickedTheme>=0?pickedTheme:-1;if(!room)pickedCosmic=cosmic;pickedMode=ended||room?recall('mode',modes):Math.max(0,modes.indexOf(mode));showChoices()
 let rivals
 const read=playerSetup(lineup,()=>$('#ok').click(),!!view,openSeats,()=>rivals?.refresh())
 rivals=botSetup({people:read,models:!!view,solo})
 refreshSetup=read.refresh
 $('#rivals').hidden=$('#helpLevel').hidden=$('#networkPlay').hidden=!!room||inviting
 $('#networkPlaySummary').textContent=ended?'Host or join':'Join game'
 const title=firstPhone?'Set up the lane':guest?'Join the game':inviting?'Host game':ended?'Game setup':'Players'
 const about=firstPhone?'You’re the first phone. Pick your bowler, game and alley for the big screen.':guest?(host?host+' invited you. ':'')+'Pick your name and look. If more of you share this phone, choose how many.':room?'These players bowl on this device.':inviting?'Pick your name and look. Next you’ll get a QR code and a link to share.':ended?keptGame()?'Starting a new game replaces your paused game.':'Leave a name blank for a nickname.':'Pass this device after each frame. Starting a new game clears all scores.'
 modal(title,about,guest||firstPhone?'Join':room?'Done':'Start game',()=>{
   const chosen=read()
   remember(chosen);store('mode',modes[pickedMode].name);store('cosmic',pickedCosmic?'on':'off')
   // Whoever starts on Pro lanes finds them again next time, also from the season sign.
   if(!room&&pickedPro){store('lanes','pro');store('assist','off')}
   if(room){room.lineup(chosen);room.joined=true;if(room.game&&!gameOver())catchUp();else lobby();return}
   const {names,level}=rivals.read()
   const begin=()=>startLocal([...chosen,...seatBots(names,level,chosen,common)],modes[pickedMode],pickedPro,pickedTheme,pickedCosmic)
   if(!offerCard(chosen,begin))begin()
 })
 shareNote()
 $('#setup').hidden=false;$('#setup').classList.toggle('guest',guest)
 // In a game on one device, a player can drop out here.
 const active=!room&&!ended?players.filter(p=>!out(p)&&!p.bot):[]
 $('#quitting').hidden=active.length<2
 $('#quitters').replaceChildren(...active.map(p=>{
   const b=document.createElement('button');b.type='button';b.textContent=p.name
   sure(b,p.name+' quits?',()=>{dlg.close();quitGame(players.indexOf(p))})
   return b
 }))
 $('#joinLane').hidden=!!room||inviting
 $('#invite').hidden=!!room||!ended||inviting
 if(ended&&!room){$('#cancel').hidden=false;$('#cancel').style.display='';$('#cancel').textContent='Back'}
 // Nobody has to join a room they were invited to. Those who did go back to it.
 if(ended&&room){
   $('#cancel').hidden=false;$('#cancel').style.display='';$('#cancel').textContent=room.joined?'Back':'Main menu'
   if(!room.joined)rushed=mainMenu
 }
 const openRoom=async()=>{
   const chosen=read(),button=inviting?$('#ok'):$('#invite'),label=button.lastChild,idle=label.textContent
   remember(chosen);store('mode',modes[pickedMode].name)
   button.disabled=true;label.textContent='Opening a room…'
   try{const code=await createRoom();enter(code,chosen,true);dlg.close()}
   catch{
     if(inviting)$('dialog p').textContent='Could not open a room. Check your connection and try again.'
     else label.textContent='No connection. Try again'
   }
   button.disabled=false
   if(room||inviting)label.textContent=inviting?idle:'Host game on separate phones'
 }
 $('#invite').onclick=openRoom
 if(inviting){$('#ok').textContent='Host game';$('#ok').onclick=openRoom}
 dlg.scrollTop=0;$('#ok').focus({preventScroll:true})
}
const gameOver=()=>ended&&gameId===room?.game?.id&&!(inLeague()&&!room.game.results)
function enter(code,chosen,joined,role='',duel=null){
 // Somebody in another room cannot come when a challenge is accepted.
 if(!duel&&role!=='screen')withdrawDuel()
 document.body.classList.toggle('tv',role==='screen')
 if(role==='remote')manual(false)
 room=joinRoom(code,chosen,heard,role);room.joined=joined;room.duel=duel;watchDuel(room)
 if(joined&&!connecting)lobby()
}
// An open challenge that was accepted. Whoever runs the room starts the game when
// the other one is there too.
function startDuel(){
 if(!room?.duel||room.role)return
 if(room.game){room.duel=null;return}
 if(!room.running||room.duel.started||room.members.filter(m=>m.online&&m.players.length).length<2)return
 const mode=modes.find(m=>m.name===room.duel.mode)??modes[0]
 pickedMode=modes.indexOf(mode)
 room.duel.started=room.send({type:'start',mode:mode.name,theme:alleyName(themes[randomTheme()],false)})
}
const duelist=()=>{
 const p=(club.card&&cardBowler())??lastLineup()[0]??{name:'',hand:1,bumpers:false,granny:false,look:cast[0].look}
 return {...p,skin:p.skin??0,look:p.look??cast[0].look,name:nameOf(p)}
}
initDuels({player:duelist,models:!!view,
 // A ball that is rolling is bowled first, so that the frame counts.
 free:()=>!busy&&!connecting,
 enter(duel){
   if(!ended)keepGame()
   if(room)leaveRoom(true)
   if(show)tuneOut()
   if(lesson)endLessons()
   closeWaiting();if(look.active)leaveLook()
   ended=true;clearShot()
   if($('#hall').open)inHall().close()
   for(const box of [...document.querySelectorAll('dialog[open]')].reverse())if(box.id!=='intro')box.close()
   closeIntro();connecting=false
   enter(duel.room,[duelist()],true,'',duel)
 },
 // The other one cannot come any more.
 off(why){leaveRoom(true);openDuels(why)}
})
$('#openDuels').onclick=()=>openDuels()
// Out of the room, to player setup or to the main menu.
function leaveRoom(menu){
 advertise(null)
 if(room?.role==='screen')menu=true
 document.body.classList.remove('tv');connecting=false
 greeting?.()
 const last=room?.mine??[]
 if(room?.duel&&!room.game)leaveDuel(room.duel.id)
 watchDuel(null)
 room?.leave();room=null;hideLobby()
 if(gameId){gameId=0;ended=true}
 rolls=[];throws.clear();shot=target=null
 // Give the goodbye time to go out.
 if(busy){setTimeout(()=>location.assign(location.pathname),300);return}
 players=(last.length?last:lastLineup().length?lastLineup():players).map(p=>({...p,skin:p.skin??0,look:p.look??cast[0].look,frames:[[]]}))
 current=0;frames=players[0].frames;clearShot();rack();update();watch()
 if(menu===true)intro();else setup(players)
}
// Stop playing. A game on this device stays saved, so it can be resumed.
function mainMenu(){
 // Also when the room is gone, because another tab took this seat.
 if(room||gameId||document.body.classList.contains('tv')){leaveRoom(true);return}
 if(lesson)endLessons()
 greeting?.()
 if(busy){location.assign(location.pathname);return}
 if(look.active)leaveLook()
 ended=true;clearShot();update();watch();intro()
}
let readyFor=''
const openLane=$('#openLane')
function listRoom(){
 const eligible=room?.live&&room.running&&!room.role&&!room.slow&&!room.teams&&!room.game&&room.mine.length&&openSeats()>room.mine.length&&club.live!==false
 openLane.hidden=!eligible
 const listed=eligible&&room.listed
 openLane.textContent=listed?'Stop listing this lane':'Invite nearby players'
 openLane.setAttribute('aria-pressed',String(!!listed))
 advertise(listed?room.mine[0]:null,room?.code)
}
openLane.onclick=()=>{
 if(!room)return
 if(!room.listed){
   if(!hallOnline()){$('#lobbyNote').textContent='Live invitations are unavailable right now.';return}
   if(!confirm('Share this room code with nearby players and friends? Anyone with the code can join. Removing the listing won’t revoke the code.'))return
 }
 room.listed=!room.listed;listRoom()
}

function lobby(){
 if(!room)return
 if(room.slow){leaveSlow();return}
 const playing=!!gameId&&(!ended||resting())
 if(!playing)song(true)
 // Tell the others that this phone is done with the scores.
 if(!displayOnly()&&gameOver()&&readyFor!==room.code+gameId&&room.send({type:'ready',game:gameId}))readyFor=room.code+gameId
 listRoom()
 showLobby(room,{
   start(){room.send({type:'start',mode:modes[pickedMode].name,theme:alleyName(themes[pickedTheme<0?randomTheme():pickedTheme],pickedCosmic),after:room.game?.id})},
   edit(){setup(room.mine.length?room.mine:lastLineup().slice(0,1));hideLobby()},
   leave:()=>leaveRoom(playing)
 },{playing,models:!!view,bowlers:playing?players.map((p,i)=>({player:p,out:p.quit!==undefined,quit:p.owner===room.you&&p.quit===undefined?()=>{quitGame(i);$('#lobby').close()}:null})):[],about:modes[pickedMode].name+' · '+(pickedTheme<0?'Surprise alley':themes[pickedTheme].name)+(pickedCosmic&&!themes[pickedTheme]?.cosmic?' · Black light':'')})
}
// Slow games with friends. Each visit plays back what the others bowled since
// last time, then it is this player's turn for a frame.
async function playSlow(id){
 if(room||busy)return 'offline'
 // Anything bowled offline has to arrive first.
 if(!await sync())return 'offline'
 const found=await ask('game',{game:id})
 if(found.error||!found.rolls)return found.error??'offline'
 if(room||busy||!$('#intro').open)return true
 closeFriends();if($('#hall').open)inHall().close();closeIntro()
 room=slowRoom(found);gameId=0
 const all=room.game.rolls
 rolls=all.slice(0,room.from);restoreGame();rolls=all
 all.forEach((r,seq)=>{if(r.t&&seq>=room.from)throws.set(seq,{...r.t,seq})})
 watch()
 if(!busy&&!ended)catchUp()
 return true
}
const caughtUp=()=>!!room?.slow&&!ended&&!mine()&&played>=rolls.length
// Bowl for the bot who is up: step into place, wait a moment, swing.
let botting=null,hurry=false,says=''
function botShot(){
 const shot=planShot(pins,{...players[current],...holds(players[current])},full,Math.random,house())
 return slick()?allowFor({...shot,...holds(players[current])},{oil:slick(),frame:frames.length,z:13.7}):shot
}
function bowlBot(){
 if(botting?.seq===played&&botting.match===match)return
 const self=botting={seq:played,match,...botShot(),from:performance.now(),wait:1400+Math.random()*400}
 caption()
 watch()
 function step(now){
   if(botting!==self)return
   if(ended||!rival()||played!==self.seq||match!==self.match){botting=null;return}
   requestAnimationFrame(step)
   // Wait while the menu or something else covers the lane.
   if(busy||document.querySelector('dialog[open]')){self.from=now;return}
   const t=now-self.from,k=Math.min(1,t/1100),eased=k*k*(3-2*k)
   offset=limit(self.offset,reachable())*eased;aim.value=self.aim*eased;spin.value=self.spin*eased;pace=self.pace
   wind=Math.max(0,Math.min(1,(t-self.wait+550)/550))*.95
   if(t>=self.wait){botting=null;roll(self.pace,null,true);return}
   if(!view)draw()
 }
 requestAnimationFrame(step)
}
// Finish the bots' turns out of sight, up to the next person. A ball that is
// already rolling still counts.
function skipBots(){
 if(!rival()||ended||hurry)return
 hurry=true;$('#hurry').hidden=true
 if(!busy||greeting||resetPhase>=0){hurry=false;jumpAhead()}
}
function jumpAhead(){
 dropReplay?.();era++;const mine=era
 botting=greeting=moment=replay=null;arriving=undefined;resetPhase=-1
 document.body.classList.remove('acting','replaying','waiting');$('#call').className=''
 replayRolls();settleIn();watch()
 busy=true;document.body.classList.add('busy')
 let throwing=null
 function work(){
   if(era!==mine)return
   const until=performance.now()+24
   while(rival()&&!ended){
     if(!throwing){
       const shot=botShot(),held=holds(players[current]);let wobble=release({two:held.two,level:level()})
       if(slick())wobble=oiled(wobble,{oil:slick(),frame:frames.length,hook:shot.spin,offset:shot.offset,at:shot.aim})
       throwing=bowlQuietly(pins,shot,{full,...held,wobble,lane:house()})
     }
     const {done,value}=throwing.next()
     if(done){
       throwing=null
       rolls[played]={n:value.n,standing:value.standing.map(({x,z})=>[x,z])}
       replayRolls()
     }
     if(performance.now()>until){update();requestAnimationFrame(work);return}
   }
   $('#result').textContent='';settleIn();countGame();keepGame()
   if(ended){finish();return}
   if(view)cv.animate([{opacity:.16},{opacity:1}],{duration:300})
   greet();catchUp()
 }
 announce('Skipping…',0);work()
}
$('#hurry').onclick=skipBots
function skipAhead(){
 if(!room?.slow||mine()||ended)return
 dropReplay?.();era++;greeting=null
 document.body.classList.remove('waiting');$('#result').textContent='';$('#call').className=''
 restoreGame()
 if(caughtUp())handOver()
 else if(!ended)greet()
}
function handOver(){
 const next=players[current].name,sent=room.delivered()
 ended=true;watch()
 modal(next+' is up','Saving your frame…','Back to friends',leaveSlow)
 sent.then(done=>{if(room?.slow&&dlg.open)$('dialog p').textContent=done?'Your frame is in. Come back when '+next+' has bowled.':'No connection right now. Your frame is saved on this device and goes out when you’re back online.'})
}
function leaveSlow(){leaveRoom(true);if($('#intro').open)friendsBoard()}
function friendsBoard(code,more){
 const strolling=$('#hall').open
 if(view&&!strolling)stage().close()
 openFriends({models:!!view,...more,play:playFromBoard,closed(){if(more?.after)more.after();else if($('#intro').open&&!$('#hall').open)showCrew()}},code)
}
$('#club').onclick=()=>friendsBoard()
function myBowler(){
 if(view)stage().close()
 openMyBowler({models:!!view,closed(){if($('#intro').open&&!$('#clubhouse').open)showCrew()}})
}
$('#mine').onclick=myBowler
$('#bowlerCard').onclick=()=>{$('#mybowler').close();friendsBoard()}
// Another ball between two throws. The game goes on where it was. In a room the others
// would still see the old one, so there it waits for the next game.
$('#swapBall').onclick=()=>{
 if(busy||drag||gameId)return
 unfold(false)
 const p=mine()?players[current]:own()[0];if(!p)return
 openBalls(p,{title:'Change ball · '+p.name,name:p.name,models:!!view,sfx,done(){
   const seat=lastLineup().findIndex((q,i)=>nameOf(q,i)===p.name)
   keepBowler(p,seat<0?undefined:seat);stockRack();if(!ended)keepGame();update()
 }})
}
// The swipes on one page, for whoever has no list of keys to look at.
$('#swipeGuide').hidden=clicks
$('#swipeGuide').onclick=()=>{unfold(false);$('#swipes').classList.toggle('left',players[current].hand===-1);$('#swipes').showModal();$('#swipes').scrollTop=0}
$('#swipesDone').onclick=$('#swipesClose').onclick=()=>$('#swipes').close()
$('#swipesAll').onclick=()=>{$('#swipes').close();learn()}
// The board also opens over the high scores and the rewards.
function playFromBoard(id){
 if(!$('#intro').open)return 'later'
 if($('#career').open)$('#career').close()
 return playSlow(id)
}
onClaim((who,made)=>friendsBoard(null,{who,made}))
// Games already set up on this device go on under the name on the card.
onRenamed((from,to)=>{
 const same=p=>!p.bot&&p.name.trim().toLowerCase()===from.trim().toLowerCase()
 if(!gameId&&!show)for(const p of players)if(same(p))p.name=to
 if(room&&!room.slow&&room.mine.some(same))room.lineup(room.mine.map(p=>same(p)?{...p,name:to}:p))
 try{
   const g=JSON.parse(localStorage.getItem(saved))
   if(g?.players.some(same)){for(const p of g.players)if(same(p))p.name=to;localStorage.setItem(saved,JSON.stringify(g))}
 }catch{}
})
$('#ahead').onclick=skipAhead
// Tapping a notification while the game is already open.
navigator.serviceWorker?.addEventListener('message',({data})=>{
 if(club.card)sync()
 if(data?.duel){answerDuel(data.duel);return}
 if(data?.open&&$('#intro').open&&!room&&!dlg.open)data.game?playSlow(data.game):friendsBoard()
})
// Messages from the room.
function heard(m){
 if(room?.listed&&(room.game||!room.live||!room.running||room.teams||['gone','full','moved','old'].includes(m.type))){
   room.listed=false;advertise(null)
 }
 if(m.type==='room'){
   if(dlg.open&&!$('#setup').hidden)refreshSetup?.()
   // A device that was here before goes straight back in.
   if(room.mine.length)room.joined=true
   if(!room.joined){
     if($('#setup').hidden||!$('#setup').classList.contains('guest')&&!room.running&&room.members.some(m=>m.n===room.boss&&m.players.length)||!dlg.open)setup(lastLineup().slice(0,1).length?lastLineup().slice(0,1):[{name:'',hand:1,bumpers:false}])
     else{const host=room.members.find(o=>o.n===room.boss)?.players[0]?.name;if(host)$('dialog p').textContent=host+' invited you. Pick your name and look. If more of you share this phone, choose how many.'}
     if(room.game&&!room.game.players.some(p=>p.owner===room.you)){
       $('dialog p').textContent='This match has started. Watch now and join the next game if a spot is available.'
       $('#ok').textContent='Watch game'
     }
     return
   }
   if(connecting){connecting=false;dlg.close()}
   if(room.game){
     const {game}=room,known=game.id===gameId
     if(known){
       players.forEach((p,i)=>{p.driver=game.players[i].driver;p.owner=game.players[i].owner;p.quit=game.players[i].quit})
       update()
       // A result that never arrived is sent again. If the room moved on, follow it.
       const missing=rolls[game.rolls.length]
       if(played>game.rolls.length&&missing?.down&&!shot&&players[missing.p].quit===undefined){
         for(let seq=game.rolls.length;seq<rolls.length;seq++)room.send({type:'result',game:gameId,seq,p:rolls[seq].p,...rolls[seq]})
       }else{
         const split=game.rolls.some((roll,i)=>i<played&&rolls[i]&&rolls[i].n!==roll.n)||played>game.rolls.length&&players[missing?.p]?.quit!==undefined
         rolls=game.rolls.map((roll,i)=>roll.down?roll:{...rolls[i],...roll})
         if(split&&!busy)restoreGame()
       }
     }
     catchUp()
   }
   // The last lane has finished, so the teams can be ranked.
   if(inLeague()&&ended&&room.game.results&&rested===room.code+gameId){
     rested='';closeWaiting();leaveLook();hideLobby();watch();finale()
   }
   if((!room.game||gameOver())&&!dlg.open||$('#lobby').open)lobby()
   startDuel()
 }else if(m.type==='aim'&&m.game===gameId&&m.seq===played&&(!busy||greeting)){
   target=m
   if(!view){mirror(1);draw()}
 }
 else if(m.type==='throw'&&m.game===gameId){
   if(m.seq>=played||busy)throws.set(m.seq,m)
   // Do not keep a throw waiting for the walk to the ball return.
   if(displayOnly())greeting?.()
   catchUp()
 }else if(m.type==='result'&&m.game===gameId){
   if(!rolls[m.seq])rolls[m.seq]=m.roll
   catchUp()
 }else if(m.type==='lane'&&m.game===gameId){watch();if(resting()&&!$('#ranking').hidden)showRanking(room.lanes,room.game.team)}
 else if(m.type==='shot'&&m.game===gameId){if(besides)besides.shot(m)}
 else if(m.type==='react'&&m.game===gameId&&players[m.p]&&reactions[m.kind]&&reacts())reactAs(m.p,m.kind)
 else if(m.type==='lost'){watch();if($('#lobby').open)lobby()}
 else if(m.type==='crowded')$('#lobbyNote').textContent=room.teams?'That team is full.':'All four spots are taken.'
 else if(['gone','full','old','moved','unreachable'].includes(m.type)){
   connecting=false
   const why={gone:'This invite has expired. Ask for a new link, or start your own game.',full:'That room is full. You can start your own game.',old:'This page is out of date. Reload it to join.',moved:'This game is now open in another tab.',unreachable:'Could not reach the game room. Check your connection.'}[m.type]
   if(m.type==='moved'||m.type==='unreachable'&&room){const link=displayOnly()?location.href:room.link;if(m.type==='unreachable'&&room.joined){$('#lobbyNote').textContent=why;return}if(m.type==='unreachable')return void($('dialog p').textContent=why);room=null;hideLobby();ended=true;modal('Opened elsewhere',why,'Play here',()=>location.assign(link));$('#home').hidden=false;return}
   leaveRoom();$('dialog p').textContent=why
 }
}
// Glide along with the bowler on the other phone.
function mirror(pace){
 if(mine())return
 offset+=(target.offset-offset)*pace;wind+=(target.wind-wind)*pace;aim.value=target.aim;spin.value=target.spin
 ;({snap=0,loft=0,whirl=0,pace=plain.pace}=target)
 if(!sameStyle({granny,two},target))setStyle(target)
 if(bumpers!==target.bumpers){players[current].bumpers=target.bumpers;applyRails()}
}
// Show the other phones where the ball is set up, a few times a second.
let sentPose=''
setInterval(()=>{
 if(!gameId||ended||busy||!room?.live||!mine())return
 const now=JSON.stringify([played,pose()])
 if(now===sentPose)return
 sentPose=now;room.send({type:'aim',...turn(),...pose()})
},120)
$('#watch').onclick=e=>{
 if(e.target.id==='cover')room.send(resting()?{type:'forfeit',team:stillBowling(room.lanes).gone}:{type:'cover',owner:players[current].owner})
}
function skipOn(){
 skipQuitters();settleIn()
 if(ended){finish();return}
 keepGame();greet()
 if(!busy)catchUp()
}
$('#players').onclick=()=>{if(lesson){if(!drag)lessons();return}if(displayOnly()||drag||busy&&!gameId)return;if(gameId)lobby();else setup()}
dlg.oncancel=e=>{
 if(!ended)return
 e.preventDefault()
 if(!$('#cancel').hidden)$('#cancel').click()
}
// Browsers can force a dialog closed. Without a game in progress, return to setup.
dlg.onclose=()=>{
 // The close event can arrive after the player has already opened another menu.
 if(!ended||dlg.open||['#lobby','#clubhouse','#intro','#rewards','#tour','#training'].some(id=>$(id).open))return
 if(resting())watch();else if(room?.joined)lobby();else setup()
}
$('#home').onclick=()=>{
 rushed=undefined;dlg.close();mainMenu()
 // The address may still hold the invite to a room that is gone.
 if(!room)try{history.replaceState(null,'',location.pathname)}catch{}
}
// After a game this button goes on without the rewards, and before one it goes back.
let rushed
$('#cancel').onclick=()=>{
 if(rushed){const go=rushed;dlg.close();go();return}
 const back=ended&&!room;dlg.close();if(back)intro()
}
// Closing returns focus to the button that opened the dialog, where Space
// would press it again instead of rolling.
dlg.addEventListener('close',()=>{if(!$('#podium').hidden){$('#podium').hidden=true;stage().close()};if(!document.querySelector('dialog[open]'))document.activeElement?.blur()})
$('#lobby').addEventListener('close',()=>{if(!document.querySelector('dialog[open]'))document.activeElement?.blur()})
$('#reset').onclick=()=>{
 if(drag||dlg.open)return
 const inGame=gameId&&own().some(p=>p.quit===undefined),others=players.some(p=>p.owner!==room?.you)
 const text=room?.slow?'Your frames are saved. Carry on from Me & Friends whenever you like.':gameId?inGame?'You will be out of this game for good.'+(others?' The others can carry on without you.':''):'You will leave the room.'
   :lesson?'The lessons you finished stay finished.':rolls.length?'You can pick this game up again with Resume game.':'This game has not started yet.'
 modal('Quit to main menu?',text,'Quit',mainMenu)
 // Also for a team that is done and watches the others.
 $('#cancel').hidden=false;$('#cancel').style.display=''
}
// The techniques page. The title crew rests while it covers them.
function learn(){
 if(busy||drag)return
 const titled=$('#intro').open
 if(titled&&view)stage().close()
 openSchool((titled?lastLineup()[0]:players[current])?.hand??1,()=>{if($('#intro').open)showCrew()})
}
$('#help').onclick=learn
for(const el of document.querySelectorAll('.speaker'))el.onclick=openMixer
$('#music').onclick=$('#tunes').onclick=openJukebox
onSettings(()=>{shareNote();showAdvice();if(!view||!busy)draw()})
$('#skipTip').textContent=clicks?'Click or press Space to skip':'Tap to skip'
// The list of keys folds up once somebody has bowled a whole game here.
const foldKeys=(folded,keep=true)=>{$('#foldKeys').setAttribute('aria-expanded',String(!folded));if(keep)store('keys',folded?'folded':'open')}
foldKeys(recall('keys',[{name:'open'},{name:'folded'}])===1,false)
$('#foldKeys').onclick=()=>foldKeys($('#foldKeys').getAttribute('aria-expanded')==='true')
$('#wipe').onclick=()=>{leaveLook();wipe(nextUp()?.skin??0)}
$('#games').onclick=()=>{leaveLook();minigames()}
$('#roam').onclick=roam
$('#roll').onclick=()=>roll()
let lastClick=0
function adjust(){
 if(performance.now()-lastClick>85){sfx('adjust');lastClick=performance.now()}
}
aim.oninput=spin.oninput=()=>{adjust();update()}
// 38% is where the slider starts, so there it gives exactly the usual speed.
const usual=Math.round((plain.pace-slowest)/(fastest-slowest)*100)
strength.oninput=()=>{const n=+strength.value;pace=n===usual?plain.pace:slowest+n/100*(fastest-slowest);adjust();update()}
// Set up the finer points of a throw from the keyboard or a controller.
function tune(change){
 if(busy||drag||look.active||dlg.open||!mine())return
 change();adjust();update()
}
const faster=by=>pace=Math.max(slowest,Math.min(fastest,pace+by))
const later=by=>snap=limit(Math.round((snap+by)*10)/10,1)
const twirl=()=>whirl=whirl?0:+spin.value>0?1:-1
place.oninput=()=>{offset=place.value/100*reachable();adjust();update()}
// A touch only counts as a user gesture once the finger lifts.
for(const type of ['pointerdown','pointerup','touchend','click','keydown'])document.addEventListener(type,unlock,true)
// Keep Tab-activated controls accessible. Pointer clicks should leave the
// next Space or Enter press available to the bowler.
document.addEventListener('click',e=>{
 const button=e.target.closest('button')
 if(button)sfx('click')
 if(e.detail&&e.target.closest('header,#options,footer'))e.target.closest('button,input')?.blur()
})
window.onkeydown=e=>{
 if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return
 if(!e.repeat&&['Enter','Tab','h','?'].includes(e.key))document.body.classList.add('keyboard')
 // M turns the sound off and on from anywhere but a text box.
 if(e.key?.toLowerCase()==='m'&&!e.target.closest('input:not([type=range]),select,textarea')){if(!e.repeat)toggleSound();return}
 if(document.querySelector('dialog[open]'))return
 if(skippable()&&[' ','Enter','Escape'].includes(e.key)){e.preventDefault();skippable()();return}
 if(waitingOpen()){if(e.key==='Escape')closeWaiting();return}
 if(e.key===' '&&rival()&&!ended&&!e.target.closest('button,input,select')){e.preventDefault();if(!e.repeat)skipBots();return}
 if(drag?.held&&!['Shift','Control','Alt','Meta'].includes(e.key)){putDown(e.key==='Escape');if(e.key==='Escape')return}
 if(busy&&!roaming()||drag)return
 const k=e.key.length===1?e.key.toLowerCase():e.key
 const arrow=k.startsWith('Arrow')
 if(e.target.closest('button,input,select')){
   if(k==='Escape'){e.target.blur();if(look.active)lookButton();return}
   if(k==='Enter'||k===' '&&e.target.closest('button')||arrow&&e.target.matches('input,select'))return
 }
 if(e.repeat&&!arrow&&!['a','d','w','s','q','e'].includes(k))return
 if(displayOnly()&&k!=='Home')return
 if(k==='h'||k==='?'){e.preventDefault();$('#help').click();return}
 if(k==='j'){openJukebox();return}
 if(k==='c'){flipCosmic();return}
 if(k==='p'){$('#players').click();return}
 if(k==='Home'){e.preventDefault();$('#reset').click();return}
 if(k==='l'||look.active&&k==='Escape'){lookButton();return}
 if(look.active){
   if(arrow)e.preventDefault()
   if(k==='ArrowLeft')look.yaw+=.16
   if(k==='ArrowRight')look.yaw-=.16
   if(k==='ArrowUp')look.pitch=Math.min(.83,look.pitch+.12)
   if(k==='ArrowDown')look.pitch=Math.max(-1.35,look.pitch-.12)
   draw();return
 }
 if(!mine()||ended)return
 if(!arrow&&!['Enter','Escape',' ','a','d','q','e','w','s','f','x','b','g','v'].includes(k))return
 e.preventDefault()
 document.body.classList.add('keyboard');teachFor('keys')
 if(k==='b'){toggleRails();return}
 if(k==='v'){changePerson();return}
 if(k==='g'){nextStyle();return}
 if(k===' '){roll();return}
 if(k==='Escape'){clearShot();if(lesson)getReady();update();return}
 if(k==='Enter'){setAim(!aiming);adjust();update();return}
 tune(()=>{
   if(k==='ArrowLeft'||k==='ArrowRight'){
     const dir=k==='ArrowLeft'?-1:1
     if(aiming)aim.value=+aim.value+dir*3
     else offset=limit(offset+dir*.03,reachable())
   }
   if(k==='ArrowUp'||k==='w')faster(.425)
   if(k==='ArrowDown'||k==='s')faster(-.425)
   if(k==='a'||k==='d')spin.value=+spin.value+(k==='a'?-3:3)
   if(k==='q'||k==='e')later(k==='e'?.2:-.2)
   if(k==='f')loft=loft>=1?0:loft+.5
   if(k==='x')twirl()
 })
}
let drag
// With a mouse or touchpad, one click picks the ball up and the next puts it
// down, so nobody has to press and swipe at once. Sideways moves the ball, or
// the angle after a click on the lane. A flick up throws when it ends.
function pickUp(e){
 Object.assign(drag,{held:true,still:{offset:drag.offset,aim:drag.aim}})
 cv.releasePointerCapture?.(e.pointerId)
 document.body.classList.add('holding')
 regrip(e);heldLine()
}
// Start reading the hand from here.
function regrip(e){
 Object.assign(drag,{x:e.clientX,y:e.clientY,time:e.timeStamp,offset,aim:+aim.value,mode:'',swing:false,pull:0,low:0,points:[{x:0,y:0}],
   trail:[{x:e.clientX,y:e.clientY,offset,aim:+aim.value}]})
}
const heldLine=()=>$('.stats').innerHTML=drag.onLane?'AIMING<i></i><b>Click to set</b>':'BALL IN HAND<i></i><b>Flick up to throw</b>'
function carry(e){
 const {trail}=drag,last=trail.at(-1),x=e.clientX,y=e.clientY
 const far=p=>Math.hypot(x-p.x,y-p.y)>=14
 const now={x,y,offset:last.offset,aim:last.aim}
 if(drag.onLane)now.aim=limit(last.aim+(x-last.x)/L*165,100)
 else now.offset=limit(last.offset+(x-last.x)/L,reachable())
 trail.push(now)
 while(trail.length>2&&far(trail[1]))trail.shift()
 const from=trail[0],dx=x-from.x,dy=from.y-y
 if(!drag.onLane&&far(from)&&Math.abs(dx)<=(dy>0?1.4*dy:-dy)){
   // This is a throw, so undo the drift since it began.
   offset=from.offset
   Object.assign(drag,{mode:'throw',x:from.x,y:from.y,offset})
 }else{offset=now.offset;aim.value=now.aim}
}
// The flick is over when the hand stops rising.
function follows(){
 clearTimeout(drag.timer)
 const mine=drag
 drag.timer=setTimeout(()=>{if(drag===mine)letGo()},110)
}
const flicked=()=>drag.swing&&drag.points.at(-1).y>=80
// Throw, or keep hold of the ball after a movement too small to be a throw.
function letGo(){
 if(flicked()){const set={spin:drag.spin,...drag.kind};endHold();roll(pace,null,false,set);return}
 const {x,y}=drag.now
 spin.value=drag.spin;({snap,loft,whirl,pace}=drag.kind);wind=0
 ink.clear();document.body.classList.remove('swinging','pulling')
 regrip({clientX:x,clientY:y,timeStamp:performance.now()});update();heldLine()
}
function endHold(){
 clearTimeout(drag?.timer);ink.release();drag=null
 document.body.classList.remove('holding','swinging','pulling')
}
// Put the ball down where it is, or with `undo` where it was picked up.
function putDown(undo){
 const {spin:hook,kind,still}=drag
 spin.value=hook;({snap,loft,whirl,pace}=kind)
 if(undo){offset=still.offset;aim.value=still.aim}
 endHold();ink.clear();wind=0;settleOnGold();update()
}
addEventListener('pointermove',e=>{
 if(!drag?.held||e.pointerId!==drag.id)return
 for(const point of e.getCoalescedEvents?.()??[])sample(point,false)
 sample(e)
})
addEventListener('pointerdown',e=>{
 if(!drag?.held)return
 if(e.target===cv){
   e.stopPropagation()
   if(flicked()){letGo();return}
 }
 putDown()
},true)
addEventListener('blur',()=>{if(drag?.held)putDown()})
const limit=(v,max)=>Math.max(-max,Math.min(max,v))
function sample(e,render=true){
 if(!drag||e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x;let dy=drag.y-e.clientY
 if(look.active){
   if(Math.hypot(dx,dy)<7&&!drag.moved)return
   drag.moved=true
   look.yaw=drag.yaw+dx*3.3/innerWidth
   look.pitch=Math.min(.83,Math.max(-1.35,drag.pitch-dy*2.6/innerHeight))
   if(render&&!view)draw()
   return
 }
 if(drag.held){
   drag.now={x:e.clientX,y:e.clientY}
   if(drag.mode!=='throw'){
     carry(e)
     if(drag.mode!=='throw'){if(render){readouts();draw()}return}
     sample(e,render);return
   }
 }
 // The first movement decides what this drag does, so setting up a shot never
 // throws the ball and throwing never moves the line.
 if(!drag.mode){
   if(Math.hypot(dx,dy)<10)return
   // Curves and spinners start at a slant, so lean toward a throw when moving up.
   drag.mode=Math.abs(dx)<=(dy>0?1.4*dy:-dy)?'throw':drag.onLane?'angle':'place'
 }
 if(drag.mode==='place'){
   offset=limit(drag.offset+dx/L,reachable())
   if(render){readouts();draw()}
   return
 }
 if(drag.mode==='angle'){
   aim.value=drag.aim+dx/L*165
   if(render){readouts();draw()}
   return
 }
 // Pulled back after a throw that was called off. A new one starts where the finger turns up.
 if(drag.back&&!drag.swing){
   if(e.clientY>=drag.y){drag.x=e.clientX;drag.y=e.clientY;drag.time=e.timeStamp;return}
   if(dy<15)return
 }
 if(!drag.swing&&dy<15){
   drag.time=e.timeStamp;drag.low=dx;drag.pull=Math.max(drag.pull,-dy)
   wind=Math.min(1,Math.max(0,-dy/80))
   // Short screens have less room to pull back.
   loft=Math.max(drag.kind.loft,readPull(drag.pull*Math.max(1,700/innerHeight)))
   if(render){
     document.body.classList.toggle('pulling',loft>0)
     if(loft)$('.stats').innerHTML='LOFT <b>'+Math.round(loft*100)+'%</b><i></i><b>Now swipe up</b>'
     draw()
   }
   return
 }
 if(!drag.swing){
   drag.swing=true
   document.body.classList.add('swinging')
   if(dy<50)drag.time=Math.max(drag.time,e.timeStamp-65)
   drag.origin=drag.pull>12?drag.low:0
   drag.points[0].t=drag.time
 }
 const x=dx-drag.origin
 const last=drag.points.at(-1)
 if(!drag.held&&last.y>=44&&dy<last.y/2){callOff(e);return}
 // After a slow frame the clock can run out before the finger's moves are in. It was not resting.
 if(drag.locked&&e.timeStamp-drag.risen<=rest){drag.locked=false;document.body.classList.remove('throwReady')}
 if(drag.locked||dy<last.y-10||dy<15)return
 // Once the finger rests, what is on screen is the throw, for as long as it stays there.
 if(!drag.held&&last.y>=80&&e.timeStamp-drag.risen>rest){lockIn();return}
 if(drag.risen===undefined||dy>=drag.mark+8){
   drag.mark=dy;drag.risen=e.timeStamp
   if(!drag.held){clearTimeout(drag.timer);const mine=drag;drag.timer=setTimeout(()=>{if(drag===mine&&mine.swing&&mine.points.at(-1).y>=80)lockIn()},rest)}
 }
 // A finger that rests at the top is no slower for it.
 let t=e.timeStamp
 if(dy<=last.y){dy=last.y;if(drag.points.length>1){t=last.t;drag.points.pop()}}
 drag.points.push({x,y:dy,t})
 if(drag.held)follows()
 if(!render)return
 ink.paint(drag)
 shape(drag.points,swipePower(drag.points,drag.touch),drag)
 wind=Math.min(1,dy/110)
 readouts()
 draw()
 shotLine()
}
function lockIn(){
 if(drag.locked)return
 // What to do now is a tip for new bowlers, so it leaves with the coach.
 $('#commit').hidden=!coaching()
 drag.locked=true;document.body.classList.add('throwReady');pulse(false)
}
// Back behind the ball: the throw is off, and the finger can go up again for another.
function callOff(e){
 clearTimeout(drag.timer)
 spin.value=drag.spin;({snap,loft,whirl,pace}=drag.kind);wind=0
 Object.assign(drag,{back:true,swing:false,locked:false,risen:undefined,mark:0,pull:0,low:0,origin:0,points:[{x:0,y:0}],x:e.clientX,y:e.clientY,time:e.timeStamp})
 ink.clear();document.body.classList.remove('swinging','pulling','throwReady');update()
}
// Turn a swipe into a throw, on top of whatever was already set up.
function shape(points,power,{spin:start,kind,touch}){
 const read=readSwipe(points,touch?players[current].hand:0)
 spin.value=start+read.spin
 snap=read.snap||(read.spin?0:kind.snap);whirl=read.whirl||kind.whirl
 pace=slowest+power*(fastest-slowest)
}
cv.onpointerdown=e=>{
 if(e.pointerType==='touch')document.body.classList.remove('keyboard')
 if(skippable()){skippable()();return}
 if(busy&&!roaming()||drag||dlg.open||e.button!==0||!look.active&&!mine())return
 ink.clear()
 cv.setPointerCapture(e.pointerId)
 teachFor(e.pointerType==='mouse'?'mouse':'touch')
 const onLane=view?!view.atBall(e.clientY):e.clientY<Y+(B-Y)*.42
 drag={touch:e.pointerType==='touch',onLane,yaw:look.yaw,pitch:look.pitch,id:e.pointerId,x:e.clientX,y:e.clientY,time:e.timeStamp,offset,aim:+aim.value,spin:+spin.value,kind:{snap,loft,whirl,pace},pull:0,low:0,points:[{x:0,y:0}]}
}
cv.onpointermove=e=>{
 // Preserve bends between display frames without redrawing the scene per sample.
 if(drag?.held)return
 if(drag&&!look.active)for(const point of e.getCoalescedEvents?.()??[])sample(point,false)
 sample(e)
}
cv.onpointerup=e=>{
 if(drag?.id!==e.pointerId||drag.held)return
 sample(e)
 if(look.active){
   const tap=!drag.moved&&!roaming()
   drag=null
   if(tap&&view?.pick(e.clientX,e.clientY)!==undefined)faceLane()
   return
 }
 if(e.pointerType==='mouse'&&!drag.mode){pickUp(e);return}
 ink.release()
 clearTimeout(drag.timer)
 const thrown=drag.swing&&drag.points.at(-1).y>44,set={spin:drag.spin,...drag.kind}
 if(!thrown){spin.value=drag.spin;({snap,loft,whirl,pace}=drag.kind)}
 drag=null
 document.body.classList.remove('swinging','pulling','throwReady')
 if(thrown)roll(pace,null,false,set)
 else{wind=0;settleOnGold();update()}
}
cv.onpointercancel=e=>{
 if(drag?.id!==e.pointerId)return
 clearTimeout(drag.timer);aim.value=drag.aim;spin.value=drag.spin;offset=drag.offset
 ;({snap,loft,whirl,pace}=drag.kind)
 ink.clear();document.body.classList.remove('swinging','pulling','throwReady')
 drag=null;wind=0;update()
}
// A controller does what the drags do. See pad.js for the buttons.
controller({
 used(){unlock();teachFor('pad')},stirred,
 // The sticks replace the sliders, which leaves room for the hint.
 plugged:()=>manual(false),
 menu:()=>['#rescue','#news','#feedback','#newSeason','#entrance','#postcard','#medal','#mixer','#school','#training','#tour','#arcade','#jukebox','#joinGame','#locker','#clubhouse','#career','#rewards','#swipes','dialog','#lobby','#hall','#party','#mybowler','#intro'].map($).find(d=>d.open)??(waitingOpen()?$('#sheet'):null),
 back(){
   if($('#feedback').open)return $('#feedback').close()
   if($('#news').open)return $('#news').close()
   if($('#mixer').open)return $('#mixer').close()
   if($('#arcade').open)return stepBack()
   for(const id of ['#newSeason','#postcard','#medal','#jukebox','#joinGame','#tour','#swipes',...$('#career').open?[]:['#rewards']])if($(id).open){$(id).close();return}
   const menu=['#school','#training','#locker','#clubhouse','#career','dialog','#lobby'].map($).find(d=>d.open)
   if(skippable())skippable()()
   // The pro shop has its own way back, because it may have a question open.
   else if(menu?.id==='locker')menu.dispatchEvent(new Event('cancel',{cancelable:true}))
   else if(menu)[...menu.querySelectorAll('#trainingBack,#clubClose,#careerClose,#schoolClose,#cancel,#begin')].find(b=>b.offsetParent&&(b.id!=='begin'||gameId&&!ended))?.click()
   else if($('#party').open)$('#party').close()
   else if($('#mybowler').open)$('#mybowler').close()
   else if($('#hall').open)inHall().back()
   else if(waitingOpen())closeWaiting()
   else if(look.active)faceLane()
   else document.dispatchEvent(new Event('skip'))
 },
 arcade:atMachine,
 strolling:()=>$('#hall').open&&inHall(),
 look:lookButton,pause:()=>$('#players').click(),
 looking:()=>look.active&&(!busy||roaming()),
 turn(x,y){look.yaw+=x;look.pitch=Math.max(-1.35,Math.min(.83,look.pitch+y))},
 ready:()=>!busy&&!drag&&!look.active&&!ended&&mine(),
 move(by){offset=limit(offset+by,reachable());readouts();draw()},
 // The sliders hold whole numbers, so keep the fractions until they add up.
 aim(by){nudge(aim,by)},hook(by){nudge(spin,by)},
 pace(by){faster(by);update()},
 rails:toggleRails,style:nextStyle,person:changePerson,
 pull(amount,lob){
   wind=amount;loft=lob;update()
   if(loft>.05)shotLine()
 },
 hint(aiming){$('#padHint').innerHTML=aiming?'Left stick: ← → <b>angle</b>, ↑ ↓ <b>power</b> · <b>A</b> to go back · Flick right stick to <b>throw</b>':'Left stick: <b>move</b> · <b>A</b> for angle and power · Flick right stick to <b>throw</b>'},
 // The left stick sets the power, so the speed of the flick does not matter.
 fling(points,lob,top){
   const power=(pace-slowest)/(fastest-slowest),set={spin:+spin.value,snap,whirl,loft}
   loft=Math.max(loft,lob)
   shape(points,power,{spin:+spin.value,kind:{snap,whirl}})
   if(top&&!whirl)twirl()
   roll(pace,null,false,set)
 }
})
let part=0
function nudge(input,by){
 part+=by
 const whole=Math.trunc(part)
 if(whole){part-=whole;input.value=+input.value+whole;update()}
}
dress(randomTheme())
window.onresize=resize;rack();resize();update()
document.fonts.ready.then(draw)
function entrance(){
 const gate=$('#entrance'),greet=welcome(welcomes[gate.dataset.tagline])
 let lit=0,doors
 // The signs stay dark and the doors shut until someone comes in, also in a browser
 // that would let the sound start without a tap.
 $('#intro').classList.add('dark')
 gate.showModal()
 gate.oncancel=e=>e.preventDefault()
 // First the sign comes on, then the doors open. Another tap opens them at once. With
 // animations off the tubes brighten without a flicker and the doors fade away.
 function enter(){
   if(!gate.open||lit)return
   lit=performance.now()
   gate.classList.add('powered');$('#intro').classList.remove('dark')
   sfx('neon')
   doors=setTimeout(open,warmUp)
 }
 function open(){
   if(gate.classList.contains('entering'))return
   clearTimeout(doors);gate.classList.add('entering');greet()
   setTimeout(()=>{
     gate.close()
     window.removeEventListener('keydown',key,true)
     stirredAt=performance.now()
   },850)
 }
 const press=()=>lit&&performance.now()-lit>400?open():enter()
 function key(e){
   if(e.ctrlKey||e.altKey||e.metaKey||['Tab','Shift','Control','Alt','Meta'].includes(e.key))return
   e.stopImmediatePropagation()
   e.preventDefault()
   if(e.key.toLowerCase()==='m'){if(!e.repeat)toggleSound();return}
   if(e.repeat)return
   try{unlock()}finally{press()}
 }
 window.addEventListener('keydown',key,true)
 gate.onclick=press
}
// The doors stood there as the loading screen. Someone who followed a link to a game or a
// page goes straight in, and `entrance` puts them back for everyone else.
$('#entrance').removeAttribute('open')
const invitation=invited()
if(invitation){
 // Wait for the room before asking anything, so a reload lands back in the game.
 connecting=true
 modal('Join the game','Connecting…','Start my own game',leaveRoom);$('#home').hidden=false
 const params=new URLSearchParams(location.search),tv=params.has('screen')
 enter(invitation,[],tv,tv?'screen':params.has('remote')?'remote':'')
}else{
 intro()
 // A link straight to the techniques page.
 const link=new URLSearchParams(location.search)
 if(link.has('learn'))learn()
 // Or straight to the live event.
 else if(link.has('live'))tuneIn()
 // Or to a friend's invite, or a slow game from a notification.
 // Or to a challenge that somebody accepted.
 else if(link.has('duel')){
   try{history.replaceState(null,'',location.pathname)}catch{}
   answerDuel(link.get('duel'))
 }
 else if(['friend','friends','game'].some(k=>link.has(k))){
   try{history.replaceState(null,'',location.pathname)}catch{}
   friendsBoard(link.get('friend')?.toUpperCase().match(/^[A-Z2-9]{8}$/)?.[0])
   if(link.has('game')&&club.card)playSlow(link.get('game'))
 }else entrance()
}
document.body.classList.remove('loading')
if(view){
 let lastIdle=0
 function idle(now){
   // The ball return view moves with the finger, so it runs at the full frame rate.
   const due=look.active||!drag&&now-lastIdle>30
   if(!busy&&!schoolOpen()&&!dlg.open&&!$('#lobby').open&&!$('#intro').open&&!document.hidden&&due){
     lastIdle=now
     if(target)mirror(.35)
     draw()
   }
   requestAnimationFrame(idle)
 }
 requestAnimationFrame(idle)
}

// Foreground poses use the held ball radius as a common scale.
let dressed
function firstPerson(x,y,s){
 dressed=palette(players[current].look)
 const held=Math.min(W*.145,H*.127,(B-Y)*.33)
 const release=Math.min(1,follow/.52)
 const open=Math.max(0,(follow-.52)/.48)
 const radius=held*(1-release)*(1+wind*.14)+s*.185*release
 const throwing=players[current].hand
 const side=granny?0:throwing*Math.min(1,follow*9)*(1-release)*Math.min(held*.92,W*.46-throwing*x-held)
 const bx=x+side,by=y-radius-held*(1-release)*((granny?.31:.78)-wind*.68)
 const visible=displayOnly()?0:Math.min(1,release*5)*Math.max(0,1-open*2)
 // A ghost never touches the ball. It floats in a glow over hands that only point.
 const mind=players[current].look?.kind==='Ghost'
 if(mind)Object.assign(dressed,{sheet:true,sleeve:dressed.skin,sleeveDark:dressed.skinDark,sleeveLight:dressed.skinLight})
 if(granny&&visible&&!mind){
   for(const sign of [-1,1]){
     c.save();c.translate(x,B);c.scale(sign*held,held)
     c.globalAlpha=visible
     legs(wind,open)
     c.restore()
   }
 }
 c.save();glow('#29013a',15)
 oval(x,y,s*.21,s*.037,'#14032694');glow('',0)
 const orb=picture(order[0],320)
 c.globalAlpha=.24;c.drawImage(orb,x-s*.185,y,s*.37,s*.24);c.restore()
 function arms(front){
   if(!visible||mind&&front)return
   for(const sign of granny||two?[-1,1]:[throwing]){
     c.save()
     c.translate(bx+sign*held*(open*.64+(mind?.25:0)),by-held*(open*.65-(mind?1.15:0)))
     c.scale(sign*held,held);c.globalAlpha=visible
     hand(radius/held,front,open)
     c.restore()
   }
 }
 arms(false)
 c.save();c.translate(bx,by);c.rotate(z*3.7+spin.value*z*.013-wind*.23)
 c.drawImage(orb,-radius,-radius,radius*2,radius*2);c.restore()
 if(mind&&visible&&!open){
   c.save();c.translate(bx,by);c.globalAlpha=visible*.85;glow('#7fffe6',12);c.strokeStyle='#e4fff9';c.lineWidth=Math.max(1.5,radius*.045)
   for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,radius*(1.18+.05*i),radius*(1.1-.03*i),i*1.1+follow*9,0,7);c.stroke()}
   c.restore()
 }
 arms(true)
}
function stroke(color,width,...points){
 c.lineWidth=width;c.strokeStyle=color;c.lineJoin=c.lineCap='round'
 c.beginPath()
 for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
 c.stroke()
}
function legs(pull,open){
 c.translate(1.74+open*.45,.04+pull*.18)
 // Sneakers, laces and the bent knees of a wide stance.
 oval(0,-.4,.55,.9,'#24132466')
 oval(0,-.52,.46,.83,'#22162f')
 oval(0,-.58,.42,.78,'#fff5df')
 oval(0,-.59,.385,.71,grad(-.38,0,.38,0,'#8c193b','#ff5743','#b61c3a'))
 for(let i=0;i<3;i++)stroke('#fff1db',.046,-.18,-1+i*.105,.17,-.99+i*.105)
 stroke(dressed.pantsDark,1.52,.47,.1,1.1,4)
 stroke(grad(-.3,0,1.12,0,dressed.pants,dressed.pantsLight,dressed.pantsDark),1.41,.47,.1,1.1,4)
 stroke(dressed.pantsLight,.04,-.08,.12,.43,3)
}
function hand(r,front,open){
 const wristX=r*.83,wristY=r*.7
 const shade=grad(.54,.96,1.13,.32,dressed.skinDark,dressed.skin,dressed.skinLight)
 if(!front){
   const end=granny||two?2.8:5
   stroke(dressed.skinDark,.79,wristX,wristY,end,4.6)
   stroke(shade,.71,wristX,wristY,end,4.6)
   const dx=(end-wristX)*.18,dy=(4.6-wristY)*.18
   if(!dressed.sheet)stroke('#1a1234',1,wristX+dx,wristY+dy,end,4.6)
   stroke(grad(1,2,2.6,2,dressed.sleeveDark,dressed.sleeve,dressed.sleeveLight),.91,wristX+dx,wristY+dy,end,4.6)
   if(!dressed.sheet)for(const [k,col] of [[.88,'#17132e'],[.76,dressed.trim],[.62,'#17132e']])
     stroke(col,.81,wristX+dx*k,wristY+dy*k,wristX+dx*(k+.07),wristY+dy*(k+.07))
   oval(wristX,wristY,.46,.43,shade)
   for(let i=0;i<4;i++)stroke(shade,.2,r*.86,r*.57-i*.097,r*(1.02-i*.035)+open*.13,-.08-i*.12-open*.5)
 }else{
   const skin=grad(.3,1.1,.94,.4,dressed.skinDark,dressed.skin,dressed.skinLight)
   for(let i=0;i<3;i++){
     const x=.72-i*.17,y=.78+i*.097
     stroke(dressed.skinDark,.174,r*x,r*y,r*(x-.26),r*(y+.06)+open*.22)
     stroke(skin,.144,r*x,r*y,r*(x-.26),r*(y+.06)+open*.22)
   }
   stroke(dressed.skinDark,.255,r*.94,r*.56,r*.78,r*.31,r*.68,r*.22-open*.37)
   stroke(skin,.22,r*.94,r*.56,r*.78,r*.31,r*.68,r*.22-open*.37)
   oval(r*.69,r*.23-open*.37,.064,.068,dressed.skinLight)
 }
}
