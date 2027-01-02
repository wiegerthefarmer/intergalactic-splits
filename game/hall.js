import {company,gesture} from './social.js'
import {replayThrow} from './live-shot.js'
import {duelsNow,openDuels,takeDuel,onDuelChange} from './duels.js'
import {stroll,hallOnline,nearby,onNearby} from './live.js'
// The lobby: walk around the alley, read the signs on the wall, change clothes
// and balls in the pro shop, and play the claw machine.
import {nameOf} from './setup.js'
import * as T from 'three'
import {figure,seeThrough} from './figure.js'
import {snacks,snack,raise,helpings,drinks,inCup} from './snacks.js'
import {act,walk,soften,cycleOf} from './moves.js'
import {populate} from './neighbors.js'
import {visitors} from './visitors.js'
import {coat} from './glass.js'
import {greetings,orders} from './staff.js'
import {spares} from './house.js'
import {tierOf} from './claw.js'
import {portrait} from './stage.js'
import {wear as putOn} from './costumes.js'
import {skins,picture} from './skins.js'
import {pinShape} from './alley.js'
import {lobby,clawAt,shopAt,ballsAt,mirrorAt,prizeAt} from './lobby.js'
import {settees,settleZ,island,boards,planters} from './lounge.js'
import {wingSolids,playable,counter,jukebox} from './wings.js'
import {texture} from './paint.js'
import {building,toneOf} from './building.js'
import {machines} from './machines.js'
import {spreadOf} from './kit.js'
import {bloom} from './glow.js'
import {flooring,backdrop,laneSigns} from './surfaces.js'
import {blackLight} from './sculpt.js'
import {fluff} from './pelt.js'
import {heldFood} from './moves.js'
import {laneSpacing,hallWide,returnLines,sides,near as nearLanes,deep,offset} from './plan.js'
import {openJukebox} from './jukebox.js'
import {openArcade,openMachine,cabinetRun,machines as cabinets} from './arcade.js'
import {minigames,closeWaiting,waitingOpen} from './waiting.js'
import {clawGoes,takeGo,winPrize,progressOf} from './progress.js'
import {missing,unlocked,title} from './unlocks.js'
import {freshRack,pinCenter} from './physics.js'
import {glowing} from './kit.js'
import {calm} from './motion.js'
import {sparkle,fireworks} from './sparkle.js'

const $=s=>document.querySelector(s)
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k
// Whether the walk is seen through the bowler's eyes or from behind them. Kept on this device.
const viewKey='neon-lanes.view',recallView=()=>{try{return localStorage.getItem(viewKey)!=='third'}catch{return true}}
let shared
export async function hall(options){
 // The painted signs need the lettering before they are drawn.
 await Promise.all(['600 40px sign','40px script'].map(f=>document.fonts.load(f)))
 shared??=makeHall();shared(options)
}
function makeHall(){
 const canvas=$('#hallView'),modal=$('#hall'),renderer=new T.WebGLRenderer({canvas,antialias:false}),light=bloom(renderer),scene=new T.Scene(),cam=new T.PerspectiveCamera(58,1,.1,65)
 cam.layers.enable(1)
 const cube=new T.BoxGeometry()
 const paint=color=>new T.MeshPhongMaterial({color,shininess:30}),flat=color=>new T.MeshBasicMaterial({color})
 const mesh=(geo,mat,x,y,z,parent=scene)=>{const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 // The same building as the one around the lanes, moved so that the lobby is in the middle.
 const mats={plaster:paint(0x4a2350),oak:paint(0xa8693a),darkOak:paint(0x5d3420),cyan:glowing(flat(0x56ffff)),pink:glowing(flat(0xff50ae))},navy=paint(0x18142c)
 const lanes=new T.Group(),spread=spreadOf();lanes.position.z=-offset;scene.add(lanes)
 const place=new T.Object3D()
 const sky=new T.HemisphereLight(),lamps=[[3,6,2],[-4,3,-3],[4,1,-4]].map(at=>{const l=new T.DirectionalLight();l.position.set(...at);scene.add(l);return l});scene.add(sky)
 const room=building(spread),floors=flooring(lanes,null,spread),mural=backdrop(),signs=laneSigns(spread)
 lanes.add(room.group,mural.mesh,signs.mesh)
 // Pins, the machines behind them, and people on every lane.
 const pinGeo=pinShape(16),porcelain=new T.MeshPhongMaterial({color:0xffffff,shininess:60}),rack=new T.InstancedMesh(pinShape(12),porcelain,10),low=pinShape(9)
 freshRack().forEach((p,i)=>{place.position.set(p.x,pinCenter,-6-p.z);place.updateMatrix();rack.setMatrixAt(i,place.matrix)})
 const extras=new T.InstancedMesh(low,porcelain,nearLanes*20),distant=new T.InstancedMesh(low,porcelain,(sides-nearLanes)*20)
 lanes.add(rack,extras,distant)
 const works=machines(lanes,{pinGeo:low,pinMat:porcelain,spread})
 const ground=new T.CircleGeometry(.5,16),dim=new T.MeshBasicMaterial({color:0x120a21,transparent:true,opacity:.4})
 const extra=spares(lanes,[.5,...returnLines])
 const bowlers=populate({scene:lanes,works,spares:extra,stroll:true,extras,distant,navy,cyan:mats.cyan,contact:size=>{const m=mesh(ground,dim,0,0,0,lanes);m.rotation.x=-Math.PI/2;m.scale.setScalar(size);return m}})

 const {group,claw,hang:letter,animate,serve,looking,mats:shiny,dress:decorate,clear}=lobby({pinGeo,mats,reflect:true,skin:coat})
 scene.add(group)
 const bustle=visitors(scene,claw),guests=company(scene,shiny)
 let action='',since=0,previousView=null
 const panel=$('#hallPeople'),list=document.createElement('div')
 list.id='hallLive'
 function seats(){
   const live=[...nearby].filter(([,at])=>!at.walk&&!at.offer).sort((a,b)=>!!b[1].pal-!!a[1].pal||!!b[1].perfect-!!a[1].perfect).slice(0,11)
   bowlers.host(live)
   const offers=[...nearby.values()].filter(at=>at.offer).map(at=>{
     const b=document.createElement('button')
     b.textContent='Join '+at.player.name+'’s lane'
     b.onclick=()=>{if([...nearby.values()].includes(at)){close();call.join(at.offer)}}
     return b
   })
   list.replaceChildren(...offers,...live.map(([id,at])=>{
     const b=document.createElement('button')
     b.textContent=(at.perfect?'★ Perfect run · ':'Watch ')+at.player.name+' · '+at.score
     b.onclick=()=>{
       const lane=bowlers.laneOf(id)
       if(lane===undefined)return
       panel.hidden=true
       const spot=lane*laneSpacing
       head(spot,-.6,{face:[spot,-20],use:'Watch'},true)
     }
     return b
   }))
 }
 onNearby((id,shot)=>{
   if(!running)return
   if(shot)replayThrow(bowlers,id,shot)
   else seats()
 })
 const sit=document.createElement('button')
 sit.textContent='Sit by the lanes'
 sit.onclick=()=>{
   panel.hidden=true
   const options=settees.flatMap(a=>[-.85,0,.85].map(k=>a+k))
   const free=options.filter(a=>Math.abs(a-(settees[1]-.7))>.6&&![...nearby.values()].some(o=>o.walk?.action==='Sit'&&Math.abs(a-o.walk.x)<.7))
   const seat=free.sort((a,b)=>Math.abs(a-x)-Math.abs(b-x))[0]
   if(seat===undefined){say('All seats taken');return}
   head(seat,0,{face:[seat,-20],use:'Sit'},true)
 }
 const host=document.createElement('button')
 host.onclick=()=>{panel.hidden=true;openDuels()}
 const offerings=document.createElement('div')
 offerings.id='hallDuels'
 function duels(){
   const {mine,list}=duelsNow()
   host.textContent=mine?'Your challenge is up':'Post an open challenge';host.classList.toggle('up',!!mine)
   offerings.replaceChildren(...list.map(d=>{
     const b=document.createElement('button')
     b.textContent='Accept '+d.name+'’s challenge · '+d.mode
     b.onclick=()=>{panel.hidden=true;openDuels();takeDuel(d.id)}
     return b
   }))
 }
 // Who walks around hears of a new challenge without opening the menu.
 let heardOf=new Set(duelsNow().list.map(d=>d.id))
 onDuelChange(()=>{
   const {list}=duelsNow(),fresh=list.find(d=>!heardOf.has(d.id))
   heardOf=new Set([...heardOf,...list.map(d=>d.id)]);duels()
   if(fresh&&running&&!playing)announceDuel(fresh)
 })
 const announceDuel=d=>{say(d.name+' has an open challenge',true);quiet=elapsed+6}
 duels()
 const challenges=document.createElement('div')
 challenges.id='hallChallenges'
 panel.append(sit,host,offerings,challenges,list)
 let nextUpdate=0,lastGames=''
 function games(){
   const players=[...nearby.values()].filter(o=>cabinets[o.walk?.machine])
   const stamp=JSON.stringify(players.map(o=>[o.player.name,o.walk.machine,o.walk.score]))
   if(stamp===lastGames)return
   lastGames=stamp
   challenges.replaceChildren(...players.map(o=>{
     const b=document.createElement('button'),{machine,score}=o.walk
     b.textContent='Play '+cabinets[machine].name+' with '+o.player.name+(score==null?'':' · '+score)
     b.onclick=()=>{
       panel.hidden=true
       const target=spots.find(s=>s.use==='machine'&&s.name===cabinets[machine].name)
       if(target)go(target,true)
       else openMachine(machine,null,known())
     }
     return b
   }))
 }
 function sharePosition(action,where=z,extra={}){
   const round=v=>Math.round(v*100)/100
   stroll({...player,name:known()},{x:round(x),z:round(where),yaw:round(Math.atan2(Math.sin(heading),Math.cos(heading))),action,...extra})
 }
 $('#hallSocial').onclick=()=>{panel.hidden=!panel.hidden;if(!panel.hidden)games()}
 for(const move of ['Wave','Clap','Cheer','Dance']){
   const b=document.createElement('button')
   b.textContent=move;b.onclick=()=>{
     panel.hidden=true;goal=null;action=move;since=elapsed
     if(first){previousView=true;first=false;showView()}
   }
   panel.append(b)
 }
 let elapsed=0,quiet=Infinity
 // Things that stop a walker: x, z, half width, half depth.
 const solids=[...settees.map(x=>[x,settleZ+.05,1.78,.6]),[shopAt[0],shopAt[1]+.7,1.8,1.1],[ballsAt[0],ballsAt[1],1.12,.5],[mirrorAt[0],deep-.2,.85,.25],[...prizeAt,.42,.5],[clawAt[0],clawAt[1],.9,.95],...planters.map(([x,z])=>[x,z,.4,.4]),
  ...wingSolids,...[.5,...returnLines].map(line=>[line*laneSpacing,4.15-offset,.38,1.8])]
 // The camera keeps out of the tall things along the back wall: from x to x,
 // and how far back it may go.
 const tall=[[clawAt[0]-1.1,clawAt[0]+1.1,deep-1.9],[shopAt[0]-2.1,shopAt[0]+2.1,deep-1.7],[counter[0]-5,counter[0]+5,counter[1]-1.3],[-6.6,6.6,deep-1.3]]
 // Where to stand for each thing, what faces it, and what its button says.
 const spots=[
  {name:'High scores',say:'Read the high scores',at:[boards.scores[0],deep-2.7],face:[boards.scores[0],deep],hit:[boards.scores[0],2.6,deep,2.6,3.6,.6],use:'scores'},
  {name:'My stats',say:'Read my stats',at:[boards.stats[0],deep-2.7],face:[boards.stats[0],deep],hit:[boards.stats[0],2.6,deep,2.6,3.6,.6],use:'stats'},
  {name:'Me & Friends',say:'Open your card and friends',at:[boards.friends[0],deep-2.4],face:[boards.friends[0],deep],hit:[boards.friends[0],2.5,deep,2.3,2.8,.6],use:'friends'},
  {name:'Pro shop',say:'Change shoes and outfit',beside:1.35,at:[shopAt[0],shopAt[1]-2.05],face:[shopAt[0],deep],hit:[shopAt[0],2,deep-1,3.8,4,2.2],use:'shop'},
  {name:'Mirror',say:'Change shoes and outfit',beside:.75,at:[mirrorAt[0],deep-1.9],face:mirrorAt,hit:[mirrorAt[0],1.5,deep-.1,1.6,2.8,.5],use:'shop',extra:true},
  {name:'Costume of the month',say:'See the costume of the month',beside:.8,at:[prizeAt[0],prizeAt[1]-1.6],face:prizeAt,hit:[prizeAt[0],1.4,prizeAt[1],1.1,2.8,1],use:'shop',tab:'Prizes',extra:true},
  {name:'Bowler of the month',say:'See the bowlers of the month',at:[boards.stats[0],deep-3.4],face:[boards.stats[0],deep],hit:[boards.stats[0],5.6,deep,7.8,2,.6],use:'season',look:3.4,extra:true},
  {name:'Balls',say:'Pick a ball',beside:-1,at:[ballsAt[0],ballsAt[1]-1.7],face:ballsAt,hit:[ballsAt[0],1,ballsAt[1],2,2,1],use:'balls'},
  {name:'Jukebox',say:'Pick a song',beside:-.9,at:[jukebox[0],deep-1.75],face:[jukebox[0],deep],hit:[jukebox[0],1.3,deep-.3,2,2.8,.9],use:'jukebox'},
  {name:'Claw machine',say:'Play the claw machine',beside:1,at:[clawAt[0],clawAt[1]-1.8],face:clawAt,hit:[clawAt[0],1.6,clawAt[1],1.8,3.2,1.5],use:'claw'},
  {name:'Arcade',say:'See all the games',at:[-18.4,11.7],face:[-21.4,deep-.4],hit:[-21,4,deep,5.4,1.2,.4],look:1.75,use:'arcade'},
  ...playable.map(m=>({...m,say:'Play '+m.name,use:'machine',extra:true})),
  {name:'Snack bar',say:'Order a snack',beside:-1.1,at:[counter[0]-.2,counter[1]-1.8],face:[counter[0]-.2,deep],hit:[counter[0],1.6,counter[1],8.8,3.2,1],use:'snack'},
  {name:'Bowl',say:'Bowl',at:[0,-4.6],face:[0,-20],hit:[0,1,-9,2*hallWide-1,2.6,5],use:'bowl'}
 ]
 const targets=spots.map(s=>{const m=new T.Mesh(cube,new T.MeshBasicMaterial());const [x,y,z,w,h,d]=s.hit;m.position.set(x,y,z);m.scale.set(w,h,d);m.updateMatrixWorld();m.spot=s;return m})
 const marker=mesh(new T.RingGeometry(.16,.24,32),new T.MeshBasicMaterial({color:0xffe04a,transparent:true,opacity:.9,depthWrite:false}),0,.02,0);marker.rotation.x=-Math.PI/2
 const shade=mesh(new T.CircleGeometry(.42,32),new T.MeshBasicMaterial({color:0x05030f,transparent:true,opacity:.45,depthWrite:false}),0,.012,0);shade.rotation.x=-Math.PI/2
 // The bowler's own body is on a layer that the mirror always sees, and the camera only from behind.
 const skin=seeThrough(),own=2;looking.traverse(o=>o.camera?.layers.enable(own))
 let drawn=0,theme;renderer.info.autoReset=false
 let me,player,call,lean=0,running=false,last=0,x=2.3,z=5.6,heading=Math.PI,yaw=Math.PI,pitch=0,goal=null,stride=.3,pace=0,brisk=0,playing=false,view=0,seen=null,near=null,drag=null,looked=false,stuck=0,first=recallView(),inside=first?1:0,tilt=0,arrived=false
 // Held keys by their place on the keyboard, so another layout or a Shift in
 // between cannot leave one behind.
 const keys=new Set(),pad=[0,0,0],walkKeys={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'}
 const held=way=>{for(const k of keys)if(walkKeys[k]===way)return 1;return 0}
 function dress(){
   if(me){scene.remove(me.group);me.dispose()}
   me=figure(player.look,{name:player.name,hand:player.hand});me.group.traverse(o=>o.layers.set(own));scene.add(me.group)
   if(treat)lift()
 }
 const hang=()=>letter(known())
 const blocked=(a,b)=>Math.abs(a)>hallWide-.45||b>deep-.45||b<-6||Math.hypot(a-island[0],b-island[1])<island[2]+.28||solids.some(([sx,sz,w,d])=>Math.abs(a-sx)<w+.28&&Math.abs(b-sz)<d+.28)
 // Find a way around the furniture on a coarse grid, then cut the corners.
 const cell=.4,cols=129,near0=-6,lines=Math.floor((deep-near0)/cell)+1,at=i=>[i%cols*cell-hallWide,(i/cols|0)*cell+near0]
 const open2=(ax,az,bx,bz)=>{const n=Math.ceil(Math.hypot(bx-ax,bz-az)/.12);for(let i=1;i<=n;i++)if(blocked(ax+(bx-ax)*i/n,az+(bz-az)*i/n))return false;return true}
 function route(tx,tz){
   if(open2(x,z,tx,tz))return [[tx,tz]]
   const index=(a,b)=>clamp(Math.round((a+hallWide)/cell),0,cols-1)+cols*clamp(Math.round((b-near0)/cell),0,lines-1)
   const nearest=(a,b)=>{let best=-1,least=1e9;for(let i=0;i<cols*lines;i++){const [px,pz]=at(i),d=Math.hypot(px-a,pz-b);if(d<least&&!blocked(px,pz)){least=d;best=i}}return best}
   const start=nearest(x,z),end=nearest(tx,tz),came=new Map([[start,-1]]),queue=[start]
   for(let i=0;i<queue.length&&!came.has(end);i++)for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
     const [px,pz]=at(queue[i]),qx=px+dx*cell,qz=pz+dz*cell
     if(Math.abs(qx)>hallWide||qz>deep||qz<near0)continue
     const q=index(qx,qz);if(came.has(q)||blocked(qx,qz)||dx&&dz&&(blocked(px,qz)||blocked(qx,pz)))continue
     came.set(q,queue[i]);queue.push(q)
   }
   const path=[];for(let i=end;i>=0&&came.has(i);i=came.get(i))path.unshift(at(i))
   if(!blocked(tx,tz))path.push([tx,tz])
   return path
 }
 function head(tx,tz,spot,then){arrived=false;asked=null;const path=route(tx,tz),end=path.at(-1);goal=end?{x:end[0],z:end[1],path,spot,then}:null;stuck=0}
 function go(spot,then){head(...first?footing(spot):spot.at,spot,then)}
 // An upright phone sees little to the sides. Eyes open wider there, and stop
 // further from a thing, until its whole width fits or something is in the way.
 const upright=()=>cam.aspect<.85,sight=()=>upright()?clamp(2*Math.atan(.49/cam.aspect)*180/Math.PI,72,84):64
 function footing(spot){
   if(spot.aspect!==cam.aspect){spot.aspect=cam.aspect;spot.back=upright()&&spot.use!=='bowl'?backed(spot):spot.at}
   return spot.back
 }
 function backed({at,face,hit}){
   const dx=at[0]-face[0],dz=at[1]-face[1],d=Math.hypot(dx,dz),bx=dx/d,bz=dz/d,[hx,,hz,w,,deep]=hit
   const wide=Math.abs(bz)*w+Math.abs(bx)*deep,gap=Math.hypot(Math.max(0,Math.abs(at[0]-hx)-w/2),Math.max(0,Math.abs(at[1]-hz)-deep/2))
   const want=Math.min(1.6,(wide/2+.15)/(Math.tan(sight()*Math.PI/360)*cam.aspect)-gap)
   let back=0;while(back+.1<=want&&!blocked(at[0]+bx*(back+.1),at[1]+bz*(back+.1)))back+=.1
   return [at[0]+bx*back,at[1]+bz*back]
 }
 function use(spot=near){
   if(won){(won.contains(document.activeElement)?document.activeElement:$('#clawOn')).click();return}
   if(playing){
     if(!claw.ready)return
     if(!takeGo(known())){note(noGoes);return}
     claw.drop();call.sfx('clunk');say('');count();return
   }
   if(!spot)return
   goal=null;call.sfx('click')
   if(spot.use==='claw')play(true)
   else if(spot.use==='balls')call.balls(player,()=>call.keep(player))
   else if(spot.use==='shop')call.shop(player,()=>{dress();call.keep(player);restock()},spot.tab)
   else if(spot.use==='friends')call.friends()
   else if(spot.use==='arcade'){keys.clear();openArcade({name:'Mini games',about:'Pin Pop, Gutter Run and Bowler Pairs',open:arcade},known())}
   else if(spot.use==='machine'){keys.clear();openMachine(spot.name,null,known())}
   else if(spot.use==='snack')browse()
   else if(spot.use==='jukebox'){keys.clear();openJukebox()}
   else if(spot.use==='bowl'){close();call.bowl()}
   else call.sign(spot.use,hang)
 }
 // The mini games open on top of the lobby.
 function arcade(){keys.clear();modal.append($('#sheet'));minigames()}
 function leaveArcade(){closeWaiting();document.body.append($('#sheet'))}
 // What was ordered stays in hand until the next one.
 // `sip` is the same snack in the hand that the bowler's own eyes see. The mirror leaves it out.
 // `bite` runs from the moment the hand starts to rise, and `eaten` counts what is gone.
 let treat=null,sip=null,eaten=0,bite=Infinity,bitten=true,sipping=false
 const biteAt=.5,lowered=1.05,chewed=1.9
 function lift(){
   if(sip){scene.remove(sip);sip.dispose()}
   sip=raise(treat,treat.kind,player,skin);sip.traverse(o=>o.layers.set(1));scene.add(sip)
 }
 function putAway(){
   if(!treat)return
   scene.remove(treat,sip);sip.dispose();treat.dispose();treat=sip=null;offer()
 }
 function offer(){
   const b=$('#hallEat');if(!treat&&document.activeElement===b)canvas.focus({preventScroll:true})
   b.hidden=!treat;if(treat)b.textContent=drinks(treat.kind)?'Take a sip':'Take a bite'
 }
 function fill(kind){
   if(treat){scene.remove(treat);treat.dispose()}
   treat=snack(kind,shiny,eaten);treat.kind=kind;treat.traverse(o=>o.layers.set(own));scene.add(treat)
 }
 function eat(){
   if(!treat||playing||bite<lowered||eaten>=helpings)return
   bite=0;bitten=false;sipping=drinks(treat.kind)
 }
 // How far up the hand is, and how busy the mouth.
 function chew(dt){
   if(bite>chewed)return
   bite+=dt
   if(!bitten&&bite>=biteAt){
     bitten=true;eaten++;const {kind}=treat,gone=eaten===helpings
     call.sfx(drinks(kind)?'slurp':'bite')
     if(gone&&!inCup(kind))putAway();else{fill(kind);sip.fill(treat);sip.traverse(o=>o.layers.set(1))}
     if(gone){tell('All gone!');quiet=elapsed+2.4}
   }
   // The empty cup goes once the hand is down again.
   if(treat&&eaten===helpings&&bite>=lowered)putAway()
 }
 const swing=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},risen=()=>bite<lowered?Math.min(swing(bite/.42),swing((lowered-bite)/.4)):0
 // The menu of the snack bar, open at the counter.
 let hungry=false
 function browse(on=true){
   if(on===hungry)return
   hungry=on;keys.clear();modal.classList.toggle('picking',on);$('#hallSnacks').hidden=!on;if(on){say('');$('#hallMenu').firstChild.focus({preventScroll:true})}else canvas.focus({preventScroll:true})
 }
 function order(i){
   putAway();eaten=0;bite=Infinity
   fill(i);lift();offer();serve(performance.now()/1000);tell(orders[snacks[i]]);call.sfx('gleam');quiet=elapsed+3.2
 }
 function look(through){
   previousView=null
   first=through;looked=true;try{localStorage.setItem(viewKey,first?'first':'third')}catch{}
   tilt=0;arrived=false;showView()
 }
 function showView(){
   const b=$('#hallEyes'),next=first?'3rd person':'1st person'
   b.dataset.person=first?'0':'1'
   b.title='Switch to '+next+' (V)'
   b.setAttribute('aria-label','Switch to '+next)
 }
 const known=()=>nameOf(player)
 const noGoes='Bowl a game for another go'
 // While aiming, the line at the top names what the ring is on, in green if it will hold.
 let noted=0
 function note(text){say(text);noted=elapsed+2.4}
 // Gloop says something once when somebody comes up to the counter.
 const visitor=new T.Vector3();let hellos=0,met=false
 function greet(){
   const here=near?.use==='shop'&&near.name==='Pro shop'&&!playing
   if(here&&!met&&quiet===Infinity){say(greetings[hellos++%greetings.length],true);quiet=elapsed+3.2}
   met=here
 }
 function name(){
   const on=playing&&!won&&claw.aim,line=$('#hallSay');line.classList.toggle('good',!!on?.good)
   if(!playing||won||!claw.ready||elapsed<noted)return
   const text=!clawGoes(known())?noGoes:on?on.content.id==='Stars'?'Two stars':title(on.content.id):'A green ring means it holds'
   if(line.textContent!==text)say(text)
 }
 function count(){
   const n=clawGoes(known())
   $('#clawCount').textContent=(n?n===1?'1 free go left':n+' free goes left':'No goes left')+'  ·  one more every day and for each game'
   $('#clawDrop').setAttribute('aria-disabled',String(!n))
 }
 // The machine holds pro shop things this bowler does not have yet, and stars once
 // there are fewer of those than capsules.
 function restock(){
   const open=missing(progressOf(known()))
   claw.stock(inside=>{
     const rest=open.filter(([id])=>!inside.includes(id)),[id,price]=rest[Math.random()*rest.length|0]??['Stars',2]
     return {id,tier:tierOf(price)}
   },({id})=>id==='Stars'||open.some(o=>o[0]===id))
 }
 // What is in a capsule, on this bowler. `size` is the height and width of the picture.
 async function depict(id,size){
   const [part,item]=id.split(':'),out=document.createElement('canvas'),c=out.getContext('2d');out.width=out.height=size
   if(id==='Stars'){c.font=size*.8+'px sign';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd75e';c.fillText('★',size/2,size*.54);return out}
   if(part==='skin'){c.drawImage(picture(skins.findIndex(s=>s.name===item),size>150?280:140),size*.06,size*.06,size*.88,size*.88);return out}
   const key=part==='color'?'main':part,view=part==='hat'||part==='glasses'?'head':part==='shoes'||part==='footwear'?'boots':part==='bottom'?'legs':'body',clothes=view==='body'&&part!=='move',small=clothes&&size<150,img=new Image()
   // Clothes are seen close up, without the legs. A capsule has room for the chest
   // alone, and there a plain fabric tells one top from the next.
   const [w,h]=small?[size*1.6,size*3]:[size,clothes?size*1.9:size]
   img.src=portrait({...player.look,...small&&(part==='top'||part==='color')?{pattern:'Solid'}:{},...clothes||view==='legs'||view==='boots'||part==='hat'?{costume:'None'}:{},[key]:item},{view,move:part==='move'?item:undefined,width:w,height:h});await img.decode()
   c.drawImage(img,(size-w)/2,small?-size*.8:0);return out
 }
 let drawing=false,rested=0,dressedAs=''
 function pictures(dt){
   rested+=dt
   if(drawing||rested<.09||!playing&&Math.hypot(x-clawAt[0],z-clawAt[1])>7||pace>.6)return
   const id=claw.wanted[0];if(!id)return
   drawing=true;depict(id,112).then(c=>claw.picture(id,c)).finally(()=>{drawing=false;rested=0})
 }
 // The prize, large, with a button that puts it on at once.
 let won=null
 async function prize(id){
   const [part,item]=id.split(':'),stars=id==='Stars'
   winPrize(known(),id);call.sfx('jackpot');keys.clear();say('');count()
   $('#clawName').textContent=stars?'Two stars':title(id)[0].toUpperCase()+title(id).slice(1)
   $('#clawWorth').textContent=stars?'To spend in the pro shop':'Yours to keep, from the pro shop'
   const wear=$('#clawWear');wear.hidden=stars;wear.textContent=part==='skin'?'Bowl with it':part==='move'?'Use it now':'Wear it now'
   wear.onclick=()=>{
     if(part==='skin')player.skin=skins.findIndex(s=>s.name===item)
     else player.look=putOn(player.look,part==='color'?'main':part,item)
     dress();call.keep(player);call.sfx('click');playOn()
   }
   won=$('#clawWon');won.hidden=false;modal.classList.add('won');$('#clawOn').focus({preventScroll:true})
   const art=await depict(id,280);if(won){$('#clawArt').replaceChildren(art);fireworks(won,3);sparkle($('#clawArt'),3)}
 }
 function playOn(){
   if(!won)return
   won.hidden=true;won=null;modal.classList.remove('won');$('#clawArt').replaceChildren();restock();canvas.focus({preventScroll:true})
 }
 function play(on){
   playing=on;keys.clear();canvas.focus({preventScroll:true});$('#clawPad').hidden=!on;modal.classList.toggle('busy',on)
   $('#hallClose span').textContent=on?'Back':'Main menu'
   if(!on){playOn();claw.stop();say('');$('#clawCount').textContent='';return}
   let slipped=false
   restock();count();noted=0
   claw.play((what,content)=>{
     if(what==='win'){prize(content.id);slipped=false;return}
     if(what==='slip'){slipped=true;call.sfx('gutter')}
     if(what==='slip')note('So close! It slipped.')
     else{if(!slipped)note('Nothing this time');slipped=false}
   })
 }
 // Another alley, or its black light, while walking around in it.
 let picking=false,alley=0,black=false
 function pick(on=!picking){
   if(on===picking||playing||hungry)return
   picking=on;modal.classList.toggle('picking',on);$('#hallAlley').hidden=!on
   if(on){[alley,black]=call.alleys.at();showAlleys();$('#hallAlleys').children[alley].focus({preventScroll:true})}
   else{call.alleys.keep(alley,black);canvas.focus({preventScroll:true})}
 }
 function showAlleys(){
   const always=call.alleys.always(alley),uv=$('#hallUv')
   call.alleys.choices($('#hallAlleys'),alley,i=>{alley=i;repaint();say($('#hallAlleys').children[i].textContent);quiet=elapsed+1.8})
   uv.setAttribute('aria-checked',String(always||black));uv.disabled=always
 }
 function repaint(){call.sfx('click');showAlleys();redecorate(call.alleys.shown(alley,black))}
 function say(text,quote=false){const line=$('#hallSay');line.textContent=text;line.classList.toggle('quote',quote);modal.classList.remove('served')}
 // What is said at the snack bar stands above the buttons, clear of the menu on the wall.
 function tell(text){say(text,true);modal.classList.add('served');rest()}
 function rest(){modal.style.setProperty('--foot',innerHeight-$('#hallFoot').getBoundingClientRect().top+10+'px')}
 function close(){
   if(hungry)browse(false);if(picking)pick(false);if(playing)play(false);if(waitingOpen())leaveArcade()
   putAway()
   if(previousView!==null){first=previousView;previousView=null}
   stroll(null);guests.clear();bowlers.host([]);action='';panel.hidden=true
   running=false;keys.clear();goal=null;modal.close()
 }
 function back(){if(!panel.hidden){panel.hidden=true;return}if(waitingOpen())leaveArcade();else if(hungry)browse(false);else if(picking)pick(false);else if(won)playOn();else if(playing)play(false);else{close();call.done()}}
 let lit,asked=null
 function move(dt){
   let ax=held('right')-held('left'),ay=held('down')-held('up')
   // Through the bowler's own eyes the left and right arrows turn, and A and D step sideways.
   let turn=pad[2]
   if(first&&!playing){const by=(keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0);turn+=by;ax=(keys.has('KeyD')?1:0)-(keys.has('KeyA')?1:0)}
   ax=clamp(ax+pad[0],-1,1);ay=clamp(ay+pad[1],-1,1)
   if(won){if(ax||ay)(ax<0||ay<0?$('#clawWear'):$('#clawOn')).focus();return}
   if(playing){if(!thumb.x&&!thumb.y)claw.steer(ax,ay);else claw.steer(thumb.x,thumb.y);return}
   let vx=0,vz=0
   if(ax||ay){
     goal=null;arrived=false;asked=null
     // Up walks away from the camera.
     const s=Math.sin(yaw),c=Math.cos(yaw);vx=-ay*s-ax*c;vz=-ay*c+ax*s
   }else if(goal){
     while(goal.path.length>1&&(Math.hypot(goal.path[0][0]-x,goal.path[0][1]-z)<.15||open2(x,z,...goal.path[1])))goal.path.shift()
     const [tx,tz]=goal.path[0],dx=tx-x,dz=tz-z,far=goal.path.length>1?1:Math.hypot(dx,dz),long=Math.hypot(dx,dz)||1
     if(far<.12||stuck>.5){
       const {spot,then}=goal;goal=null
       if(spot&&far<1.2){arrived=true;asked=spot;heading=Math.atan2(spot.face[0]-x,spot.face[1]-z);if(spot.use==='Watch'||spot.use==='Sit'){
           asked=null;heading=yaw=Math.PI;looked=true;tilt=0;pace=0
           action=spot.use;since=elapsed
           if(action==='Sit'){previousView??=first;first=false;showView()}
         }else if(then)use(spot)}
     }else{const v=Math.min(1,far*2.2+.25);vx=dx/long*v;vz=dz/long*v}
   }
   const size=Math.hypot(vx,vz)
   pace+=((size>.05?Math.min(1,size):0)-pace)*Math.min(1,dt*10)
   if(size>.05){
     looked=false
     const by=dt*4.4,nx=x+vx*by,nz=z+vz*by,ox=x,oz=z
     if(!blocked(nx,z))x=nx
     if(!blocked(x,nz))z=nz
     const went=Math.hypot(x-ox,z-oz);stuck=went<by*size*.3?stuck+dt:0;stride+=went/cycleOf(me,brisk=size*4.4)*(first&&!goal&&ay>0?-1:1)
     if(!first||goal)heading=turnTo(heading,Math.atan2(vx,vz),Math.min(1,dt*11))
     if(first){if(goal&&!drag){yaw=turnTo(yaw,heading,Math.min(1,dt*4));tilt-=tilt*Math.min(1,dt*3)}}
     else if(goal||ay<=0)yaw=turnTo(yaw,heading,Math.min(1,dt*(goal?2:.9)))
   }else if(near&&!drag&&!looked&&(!first||arrived)){
     const dx=near.face[0]-x,dz=near.face[1]-z,k=Math.min(1,dt*(first?4:2.4))
     yaw=turnTo(yaw,Math.atan2(dx,dz),k)
     if(first&&near.use!=='bowl')tilt+=(Math.atan2((near.look??near.hit[1])-eyes(),Math.hypot(dx,dz))-(upright()?.09:0)-tilt)*k
   }
   if(turn){yaw-=clamp(turn,-1,1)*dt*2.2;looked=true}
   if(pad[3]&&first){tilt=clamp(tilt-pad[3]*dt*1.6,-1.2,1.1);looked=true}
   // The body faces where its eyes look.
   if(first&&!goal)heading=turnTo(heading,yaw,Math.min(1,dt*11))
   // Two things can share a footing, so the one that was asked for comes first.
   const from=s=>s===asked?0:Math.min(...[s.at,footing(s)].map(p=>Math.hypot(p[0]-x,p[1]-z))),found=goal?null:spots.map(s=>[from(s),s]).filter(([d,s])=>d<(s.use==='bowl'?1.7:1.25)).sort((a,b)=>a[0]-b[0])[0]?.[1]??null
   const sign=spotButtons.get(goal?.spot?.use??found?.use)
   if(sign!==lit){lit?.removeAttribute('aria-current');lit=sign;lit?.setAttribute('aria-current','location')}
   if(found!==near){near=found;if(hungry)browse(false);if(!near&&document.activeElement===$('#hallUse'))canvas.focus({preventScroll:true});$('#hallUse').hidden=!near;if(near)$('#hallUse').textContent=near.say}
 }
 const tipped=new T.Quaternion(),across=new T.Vector3(1,0,0),from=new T.Vector3(),to=new T.Vector3(),aimAt=new T.Vector3(),eyes=()=>me.headY+.03*me.headSize
 function shoot(dt,jump){
   const narrow=cam.aspect<.85
   view+=((playing?1:0)-view)*(jump||calm.matches?1:Math.min(1,dt*5))
   const s=Math.sin(yaw),c=Math.cos(yaw),far=narrow?4.3:4
   // The camera stays in the hall, in front of the counters and out of the tree
   // in the middle. Where that leaves it close to the walker it looks from higher up.
   const see=(a,b)=>{
     a=clamp(a,-hallWide+.4,hallWide-.4);b=clamp(b,-9,tall.reduce((most,[from,to,end])=>a>from&&a<to?Math.min(most,end):most,deep-.35))
     const dx=a-island[0],dz=b-island[1],d=Math.hypot(dx,dz)||1,r=island[2]+.35
     return d<r?[island[0]+dx/d*r,island[1]+dz/d*r]:[a,b]
   }
   const [cx,cz]=see(x-s*far,z-c*far)
   from.set(cx,2.75+pitch*2+.42*Math.max(0,far-Math.hypot(cx-x,cz-z)-.3),cz);to.set(x+s*2.2,1.95-pitch*1.6,z+c*2.2)
   // Step in and look over the walker's head at whatever is in front of them.
   const show=near&&near.use!=='bowl'&&!goal&&pace<.2&&!drag&&!looked?1:0
   lean+=(show-lean)*(jump?1:Math.min(1,dt*3.5))
   if(lean>.001&&(near||seen)){
     if(near)seen=near
     const [fx,fz]=seen.face,d=Math.hypot(fx-x,fz-z)||1,step=narrow?2.2:2.9
     // Things at eye level are seen past the walker's shoulder instead.
     const side=(seen.beside??0)*(narrow?.6:1),sx=-(fz-z)/d*side,sz=(fx-x)/d*side
     const [ax,az]=seen.eye?see(fx+(seen.eye[0]-fx)*(narrow?.4:1),narrow&&seen.eye[1]<deep-3?seen.eye[1]+.5:seen.eye[1]):see(x+sx-(fx-x)/d*step,z+sz-(fz-z)/d*step)
     from.lerp(aimAt.set(ax,seen.eye?2.2:side?2.5:3.45,az),lean)
     to.lerp(aimAt.set(fx+sx*.45,seen.look??seen.hit[1]-(side?.3:.55),fz+sz*.45),lean)
   }
   inside=jump||calm.matches?+first:clamp(inside+(first?1:-1)*dt*2.2,0,1)
   const k=inside*inside*(3-2*inside)
   if(k){
     const bob=calm.matches?0:.016*pace*Math.cos(stride*4*Math.PI)
     from.lerp(aimAt.set(x,eyes()+bob,z),k);to.lerp(aimAt.set(x+s*3*Math.cos(tilt),eyes()+bob+3*Math.sin(tilt),z+c*3*Math.cos(tilt)),k)
   }
   if(view>.001){
     const back=narrow?2.05+.35/cam.aspect:2.35;from.lerp(aimAt.set(clawAt[0],2.42,clawAt[1]-back),view);to.lerp(aimAt.set(clawAt[0],narrow?1.62:1.72,clawAt[1]),view)
   }
   const wide=narrow?62:52;cam.fov=wide+(sight()-wide)*k*(1-view)
   // On a phone the walker stands clear of the buttons at the bottom.
   cam.setViewOffset(innerWidth,innerHeight,0,narrow?innerHeight*.075*(1-k)*(1-view):0,innerWidth,innerHeight)
   // Eyes do not trail behind the head they are in.
   cam.position.lerp(from,jump?1:Math.max(k*k,Math.min(1,dt*9)));cam.lookAt(to)
   if(view<.5&&aimAt.set(x,eyes(),z).distanceTo(cam.position)>.9)cam.layers.enable(own);else cam.layers.disable(own)
   if(sip){
     sip.visible=first&&k>.9&&view<.1
     // Small and close, so that it does not reach into the walls.
     const small=.5,sway=calm.matches?0:.014*pace*Math.sin(stride*2*Math.PI),side=clamp(.36*cam.aspect,.17,.8)*(player.hand<0?-1:1)+sway
     // Eyes only see a snack go in under them.
     const up=calm.matches?0:risen(),near=(a,b)=>a+(b-a)*up
     cam.updateMatrixWorld();cam.localToWorld(sip.position.set(near(side,side*.1),near(narrow?-.2:-.25,inCup(treat.kind)?drinks(treat.kind)?-.52:-.42:-.3),near(narrow?-1.05:-.95,-.62)).multiplyScalar(small));sip.quaternion.copy(cam.quaternion).multiply(tipped.setFromAxisAngle(across,.45*up));sip.scale.setScalar(small)
   }
 }
 function frame(now){
   if(!running)return
   requestAnimationFrame(frame)
   if(!document.hidden&&now>=nextUpdate){
     nextUpdate=now+350
     if($('#arcade').open){
       const run=cabinetRun()
       sharePosition('Arcade',z,run)
       const rivals=[...nearby.values()].filter(o=>run.machine!=null&&o.walk?.machine===run.machine)
         .sort((a,b)=>(b.walk.score??0)-(a.walk.score??0))
       const leader=rivals[0]
       const line=$('#cabinetRival')
       line.hidden=!leader
       if(leader)line.textContent='In the alley · '+leader.player.name+' · '+(leader.walk.score??'Ready')
     }else if(!panel.hidden)games()
   }
   if(document.hidden||$('#career').open||$('#locker').open||$('#arcade').open){last=now;keys.clear();return}
   if(now-last<14)return
   const dt=Math.min(.05,(now-last)/1000);last=now
   tick(dt,now/1000);render();govern(now)
 }
 function render(){blackLight.value=theme.cosmic?1:0;looking.userData.near=Math.hypot(x-mirrorAt[0],z-mirrorAt[1])<6;renderer.setRenderTarget(light.target);renderer.render(scene,cam);light.finish(theme.glow??1)}
 // A slow device gets fewer pixels, then no bloom.
 const steps=[1.5,1.2,.9];let tier=0,beat=16,slow=0
 function govern(now){
   const dt=now-drawn;drawn=now
   if(dt>120)return
   beat+=(dt-beat)*.05;slow=beat>27?slow+1:0
   if(slow>90&&tier<2){slow=0;tier++;light.shine=tier<2;resize()}
 }
 function tick(dt,t){
   if(waitingOpen()||$('#jukebox').open)keys.clear();else move(dt)
   if(elapsed>quiet){quiet=Infinity;say('')}
   // The buttons under the line come and go.
   if(modal.classList.contains('served'))rest()
   chew(dt);pictures(dt);name()
   const food=treat?.kind??-1,up=risen(),meal=bite<chewed?{up,chew:bite>biteAt&&!sipping?1-swing((bite-chewed+.4)/.4):0,left:1-.28*Math.min(eaten,helpings-1)}:undefined
   if(pace>.06||action!=='Sit'&&action!=='Watch'&&elapsed-since>(action==='Wave'?1.45:2.8))action=''
   if(!action&&previousView!==null){first=previousView;previousView=null;showView()}
   const seated=action==='Sit',bodyZ=seated?settleZ-.53:z
   sharePosition(action||(playing?'Claw':treat?'Snack':''),bodyZ,treat&&!action&&!playing?{food}:undefined)
   const open=duelsNow().list.length,label=!hallOnline()?'Emotes':open?'Social · '+open:'Social';if($('#hallSocial').textContent!==label)$('#hallSocial').textContent=label
   if(pace>.06)walk(me,{phase:stride,speed:brisk},t,{hand:player.hand,food,eat:meal});else if(!gesture(me,action,elapsed-since,player.hand))act(me,'idle',t,{hand:player.hand,food,eat:meal})
   soften(me,dt);me.group.position.set(x,seated?.42*me.hip:0,bodyZ);me.group.rotation.y=heading
   if(treat)treat.visible=!action
   if(treat&&!action){me.group.updateWorldMatrix(true,true);heldFood(me,player.hand,food,treat)}
   shade.position.set(x,.03,z);shade.visible=view<.5
   animate(t,dt,visitor.set(x,eyes(),z));greet()
   elapsed+=dt
   bowlers.step(elapsed,call.sfx);works.turn(calm.matches?0:elapsed,elapsed);room.step(calm.matches?0:elapsed,calm.matches);floors.light(calm.matches?0:elapsed)
   // Nobody stands right in front of the lens, but eyes can come closer than a camera behind them.
   const gap=first?.55:1.55;bustle(dt,elapsed,x,z,playing,cam.position,gap)
   marker.visible=!!goal;if(goal){marker.position.set(goal.x,.035,goal.z);marker.scale.setScalar(calm.matches?1:1+.15*Math.sin(t*7))}
   shoot(dt);clear(cam.position,gap);guests.step(dt,t,cam.position,gap,tier)
 }
 function resize(){
   const w=innerWidth,h=innerHeight
   fluff.most=[8,4,2][tier];renderer.setPixelRatio(Math.min(devicePixelRatio,steps[tier],Math.sqrt(1900000/(w*h))));renderer.setSize(w,h,false);light.resize();cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 addEventListener('resize',()=>{if(running)resize()})
 // Tap to walk or use something. Drag to look around.
 const ray=new T.Raycaster(),ground0=new T.Plane(new T.Vector3(0,1,0),0),hit=new T.Vector3()
 canvas.onpointerdown=e=>{if(playing||drag)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,yaw,pitch,tilt,far:0};canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
   if(e.pointerId!==drag?.id)return
   drag.far=Math.max(drag.far,Math.hypot(e.clientX-drag.x,e.clientY-drag.y))
   if(drag.far<=9)return
   const right=e.clientX-drag.x,down=e.clientY-drag.y
   looked=true
   if(first){yaw=drag.yaw+right*.0055;tilt=clamp(drag.tilt+down*.0042,-1.2,1.1)}
   else{yaw=drag.yaw+right*.0065;pitch=clamp(drag.pitch+down*.003,-.55,.5)}
 }
 canvas.onpointerup=canvas.onpointercancel=e=>{
   if(e.pointerId!==drag?.id)return
   const tapped=drag.far<=9&&e.type==='pointerup';drag=null
   if(!tapped)return
   ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
   // Someone with a challenge up.
   const id=guests.pick(ray)??bowlers.tapped(ray),foe=id&&nearby.get(id)
   if(foe?.duel){openDuels(foe.player.name+' is up for a game.');return}
   const thing=ray.intersectObjects(targets)[0],floor=ray.ray.intersectPlane(ground0,hit)
   if(thing&&!(floor&&floor.distanceTo(ray.ray.origin)<thing.distance)){go(thing.object.spot,true);return}
   if(floor)head(clamp(floor.x,-hallWide+.5,hallWide-.5),clamp(floor.z,-5.9,deep-.5))
 }
 // The whole window listens, because a button that goes away takes the focus
 // with it and the hall would miss the key coming up again.
 const covered=()=>['#career','#locker','#arcade','#jukebox','#mixer','#clubhouse','#duels'].some(id=>$(id)?.open)||waitingOpen()
 // A TV remote has arrows without a place.
 const keyId=e=>walkKeys[e.code]?e.code:e.key
 addEventListener('keydown',e=>{
   if(!running||covered()||e.target.closest?.('input,textarea'))return
   if(walkKeys[keyId(e)]){if(e.metaKey||e.ctrlKey||e.altKey)return;keys.add(keyId(e));e.preventDefault()}
   else if(e.key.toLowerCase()==='v'&&!e.repeat&&!e.ctrlKey&&!e.metaKey){if(!playing)look(!first)}
   else if(e.key.toLowerCase()==='e'&&!e.repeat&&!e.ctrlKey&&!e.metaKey)eat()
   else if((e.key===' '||e.key==='Enter')&&!e.target.closest?.('button')){e.preventDefault();if(!e.repeat)use()}
 })
 // A Mac sends no keyup for a key that is let go while Command is down.
 addEventListener('keyup',e=>{keys.delete(keyId(e));if(e.key==='Meta')keys.clear()})
 for(const type of ['blur','pagehide'])addEventListener(type,()=>keys.clear())
 document.addEventListener('visibilitychange',()=>keys.clear())
 modal.oncancel=e=>{e.preventDefault();back()}
 $('#hallClose').onclick=back
 $('#hallEyes').onclick=()=>{look(!first);canvas.focus({preventScroll:true})}
 $('#hallUse').onclick=()=>use();$('#hallEat').onclick=()=>eat()
 $('#hallMenu').replaceChildren(...[3,5,1,4,0,2].map(i=>{const b=document.createElement('button');b.type='button';b.textContent=snacks[i];b.onclick=()=>{browse(false);order(i)};return b}));$('#hallSnacksShut').onclick=()=>browse(false)
 $('#hallAlleyDone').onclick=()=>pick(false);$('#hallUv').onclick=()=>{black=!black;repaint()}
 // Each place has its own picture, and neon.css gives it a colour of its own.
 const sign=(b,name,use)=>{b.dataset.spot=use;b.innerHTML=`<svg aria-hidden=true viewBox="0 0 24 24"><use href="#spot-${use}"/></svg><span>${name}</span>`}
 $('#hallSpots').replaceChildren(...spots.filter(s=>!s.extra).map(s=>{const b=document.createElement('button');b.type='button';sign(b,s.name,s.use);b.onclick=()=>{go(s,false);canvas.focus({preventScroll:true})};return b}))
 {const b=document.createElement('button');b.type='button';sign(b,'Change alley','alley');b.onclick=()=>pick(true);$('#hallSpots').lastChild.before(b)}
 const spotButtons=new Map([...$('#hallSpots').children].map(b=>[b.dataset.spot,b]))
 const thumb={x:0,y:0}
 for(const b of $('#clawPad').querySelectorAll('[data-x]')){
   const set=on=>{thumb.x=on?+b.dataset.x:0;thumb.y=on?+b.dataset.y:0}
   b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);set(true)}
   b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(false)
   b.onkeydown=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();set(true)}}
   b.onkeyup=b.onblur=()=>set(false);b.oncontextmenu=e=>e.preventDefault()
 }
 $('#clawDrop').onclick=()=>use();$('#clawOn').onclick=playOn
 function open(options){
   if(!elapsed)bowlers.fill([options.player.look])
   extra.deal()
   call=options;player=options.player;x=2.3;z=5.6;heading=yaw=Math.PI;pitch=tilt=0;goal=asked=null;near=null;pace=0;view=0;arrived=false;showView()
   redecorate(options.theme)
   works.work({phase:-1,deep:0,crowd:0,spots:[]})
   const as=JSON.stringify([known(),player.look]);if(as!==dressedAs){dressedAs=as;claw.forget()}
   dress();hang();restock();say('');quiet=Infinity;$('#hallUse').hidden=true;$('#clawPad').hidden=true;modal.classList.remove('busy')
   if(duelsNow().list[0])announceDuel(duelsNow().list[0])
   modal.showModal();canvas.focus({preventScroll:true});resize();shoot(0,true);running=true;seats();last=0;requestAnimationFrame(frame)
 }
 function redecorate(look){
   theme=look
   // The pictures are smaller here, because the lanes stay further away.
   floors.dress(theme,.5);mural.dress(theme,.5);signs.dress(theme);room.dress(theme);works.dress(theme,toneOf(theme));decorate(theme,toneOf(theme))
   porcelain.emissive.set(theme.cosmic?0x6a68a0:0x141218)
   mats.plaster.color.set(theme.plaster);navy.color.set(theme.body);mats.cyan.color.set(theme.glowA);mats.pink.color.set(theme.glowB);scene.background=new T.Color(theme.background)
   sky.color.set(theme.sky[0]);sky.groundColor.set(theme.sky[1]);sky.intensity=theme.sky[2]
   lamps.forEach((l,i)=>{l.color.set(theme.lamps[i][0]);l.intensity=theme.lamps[i][1]})
 }
 return Object.assign(open,{back,use,close,steer(a,b,c,d=0){pad[0]=a;pad[1]=b;pad[2]=c;pad[3]=d},flip(){if(!playing)look(!first)},eat,pick,picking:()=>picking||hungry||!!won,
   // For tests: jump somewhere and run the clock without waiting for frames.
   peek:()=>({x,z,calls:renderer.info.render.calls,tris:renderer.info.render.triangles,near:near?.name,first,yaw,tilt,heading,goal:!!goal,playing,claw:claw.peek()}),run(seconds,draw=true){for(let i=0;i<seconds*40;i++)tick(.025,performance.now()/1000+i*.025);renderer.info.reset();if(draw)render()},go(name){go(spots.find(s=>s.name===name),false)},from(...a){cam.position.set(...a.slice(0,3));cam.lookAt(...a.slice(3));renderer.info.reset();render()},stand(a,b,turn,eye=turn){x=a;z=b;heading=turn;yaw=eye;goal=near=null;looked=true;shoot(0,true)},eye:()=>cam.position.toArray()})
}
export const inHall=()=>shared
