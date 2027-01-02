// Opens the screens of the built game in a phone-sized browser and checks that each one
// leads back to the main menu, by tapping what is on screen, and that a controller can
// leave the ones it reaches. The words on every button must stand out from it. Needs Playwright. Run with: node tools/ways-out-test.mjs
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {availableParallelism} from 'node:os'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=new URL('../',import.meta.url),shots=process.env.SHOTS
const server=createServer(async(q,r)=>{
 const path=new URL(q.url,'http://x').pathname
 try{const body=await readFile(new URL('.'+(path==='/'?'/index.html':path),root));r.setHeader('content-type',/\.html$|^\/$/.test(path)?'text/html':path.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(body)}catch{r.statusCode=404;r.end()}
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const base='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})

const me={name:'Ann',hand:1,bumpers:false,granny:false,two:false,skin:'Gold'},bob={...me,name:'Bob'}
const open9=[...Array(20)].map((_,i)=>({n:i%2?0:4,standing:[]}))
const game=(players,mode,rolls)=>({match:'m'+rolls.length,mode,players,rolls})
const solo=game([me],'Classic',open9),two=game([me,bob],'Classic',open9.flatMap((_,i)=>i%2?[]:[open9[0],open9[1],open9[0],open9[1]]))
const half=game([me,bob],'Classic',open9.slice(0,3)),tour=game([me,{...bob,name:'Glorp',bot:'Easy'}],'Space tour',open9.flatMap((_,i)=>i%2||i>9?[]:[open9[0],open9[1],open9[0],open9[1]]))
// What the room server says. Member 1 is this phone, member 0 the host.
const room=(over={})=>({type:'room',you:1,boss:0,members:[{n:0,online:true,players:[{...bob}]},{n:1,online:true,players:[{...me}]}],game:null,...over})
const shared=(rolls,extra={})=>({id:7,mode:'Classic',theme:'',players:[{...bob,owner:0,driver:0},{...me,owner:1,driver:1}],rolls:rolls.map((r,i)=>({p:i%4<2?0:1,n:r.n,down:[],standing:[]})),...extra})

// The buttons are the same without WebGL, and a drawn alley takes this browser far longer.
const lane=(team,over={})=>({team,players:[],frame:3,current:0,average:null,over:false,here:true,...over})

// The sign for a new season and the chalkboard come up by themselves, so only their own cases have them.
async function visit({saved,says,query='',pad=false,drawn=false,season='999',news}={}){
 const context=await browser.newContext({viewport:{width:390,height:760},hasTouch:true,isMobile:true,reducedMotion:'reduce',serviceWorkers:'block'}),page=await context.newPage()
 page.setDefaultTimeout(drawn?20000:8000)
 page.faults=[];page.on('pageerror',e=>page.faults.push(e.message))
 await context.route(u=>!u.href.startsWith(base),route=>route.request().url().endsWith('/rooms')?route.fulfill({json:{code:'ABCDE'},headers:{'access-control-allow-origin':'*'}}):route.abort())
 await page.routeWebSocket(/./,ws=>ws.close());await page.routeWebSocket(/\/rooms\//,ws=>{ws.onMessage(m=>{if(m==='ping')ws.send('pong');else if(JSON.parse(m).type==='hello'&&says)for(const s of [says].flat())s==='moved'?ws.close({code:4007}):ws.send(JSON.stringify(s))})})
 await page.addInitScript(({saved,pad,drawn,season,news})=>{
   if(!sessionStorage.signs){localStorage.setItem('neon-lanes.welcome-season',season);if(news)localStorage.setItem('neon-lanes.news',news);sessionStorage.signs=1}
   if(!drawn){const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...a){return kind.startsWith('webgl')?null:get.call(this,kind,...a)}}
   // Walking takes a step for each frame, so the frames of the 3D alley stay empty here.
   else for(const draw of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[draw]=()=>{}
   if(saved&&!sessionStorage.planted){localStorage.setItem('neon-lanes.game',JSON.stringify(saved));sessionStorage.planted=1}
   if(pad){window.pad={connected:true,axes:[0,0,0,0],buttons:Array.from({length:16},()=>({pressed:false,value:0}))};navigator.getGamepads=()=>[window.pad]}
 },{saved,pad,drawn,season,news})
 await page.goto(base+query);await page.waitForFunction(()=>!document.body.classList.contains('loading'))
 if(!query){await page.click('#entrance button');await page.waitForFunction(()=>!document.querySelector('#entrance').open,null,{timeout:20000})}
 return page
}
// The screen in front: the last dialog to open is the one that takes a tap.
const front=page=>page.evaluate(()=>{
 const open=[...document.querySelectorAll('dialog[open]')]
 if(!open.length)return document.querySelector('#sheet').hidden?'lane':'sheet'
 const top=open.find(d=>{const b=d.getBoundingClientRect();for(const [x,y] of [[.5,.5],[.5,.02],[.5,.97],[.02,.5]]){const e=document.elementFromPoint(b.x+b.width*x,Math.min(innerHeight-2,Math.max(1,b.y+b.height*y)));if(e&&d.contains(e))return true}})??open.at(-1)
 return top.id||'dialog'
})
// Every way out there is to tap, the most direct first.
const exits={news:['#newsDone'],newSeason:['#laterSeason'],lane:['#reset'],sheet:['#sheetClose'],dialog:['#home','#cancel'],lobby:['#leave'],rewards:['#rewardsHome'],hall:['#hallClose'],career:['#careerClose'],party:['#partyBack'],mybowler:['#bowlerClose'],swipes:['#swipesDone'],locker:['#undress','#dressed'],arcade:['#leaveCabinet','#leaveArcade'],mixer:['#levelsDone'],jukebox:['#jukeDone'],school:['#schoolClose'],clubhouse:['#clubClose'],joinGame:['#cancelJoin'],tour:['#tourBack','#tourClose'],training:['#trainingBack'],postcard:['#closePrint'],medal:['#medalLater']}
async function home(page,most=5){
 const trail=[]
 for(let i=0;i<=most;i++){
   await page.waitForTimeout(250)
   const at=await front(page);trail.push(at)
   if(at==='intro')return trail
   let tapped=false
   if(at==='dialog'&&await page.locator('dialog h2').first().textContent()==='Quit to main menu?'){await page.click('#ok');continue}
   for(const id of exits[at]??[])if(await page.locator(id).isVisible()&&await page.locator(id).isEnabled()){
     await page.locator(id).click();tapped=true
     // Leaving a shared game asks for a second tap.
     if(id==='#leave'&&await page.locator(id).textContent()==='Quit for good?')await page.click(id)
     break
   }
   if(!tapped)throw Error('Stuck: '+trail.join(' → '))
 }
 throw Error('Too far from the menu: '+trail.join(' → '))
}
const tap=(...ids)=>async page=>{for(const id of ids){await page.locator(id).first().click();await page.waitForTimeout(200)}}
const resume=tap('#play','#resume')
const cases=[
 // The title screen and what opens from it.
 ['go bowling',{},tap('#play'),'party'],['solo setup',{},tap('#play','#solo'),'dialog'],['shared setup',{},tap('#play','#localBowl'),'dialog'],
 ['host setup',{},tap('#play','#friends'),'dialog'],['join picker',{},tap('#play','#join'),'joinGame'],['friends',{},tap('#play','#club'),'clubhouse'],['my bowler',{},tap('#mine'),'mybowler'],['my bowler, ball',{},tap('#mine','#bowlerBall'),'locker'],['my bowler, card',{},tap('#mine','#bowlerCard'),'clubhouse'],
 ['alley tour',{},tap('#play','#touring'),'tour'],['lessons',{},tap('#lessonDoor'),'training'],['stats',{},tap('#records'),'career'],
 ['daily challenge',{},tap('#daily'),'dialog'],['settings',{},tap('#hush'),'mixer'],['jukebox',{},tap('#tunes'),'jukebox'],
 ['news since last time',{news:'[]'},async()=>{},'news'],['season sign, then the news',{season:'0',news:'[]'},async()=>{},'newSeason'],['what is new',{},tap('#hush','#newsAgain'),'news'],
 ['walk around',{drawn:true},tap('#stroll'),'hall'],
 // On the lane.
 ['a game',{},tap('#play','#solo','#ok'),'lane'],['a resumed game',{saved:half},resume,'lane'],['players in a game',{saved:half},async p=>{await resume(p);await p.click('#more');await p.click('#players')},'dialog'],
 ['change ball in a game',{saved:half},async p=>{await resume(p);await p.click('#more');await p.click('#swapBall')},'locker'],['swipe guide',{saved:half},async p=>{await resume(p);await p.click('#more');await p.click('#swipeGuide')},'swipes'],
 ['help in a game',{saved:half},async p=>{await resume(p);await p.click('#help')},'school'],['a lesson',{},tap('#lessonDoor','#courses button'),'lane'],
 // After a game.
 ['podium',{saved:solo},resume,'dialog'],['podium for two',{saved:two},resume,'dialog'],['tour podium',{saved:tour},resume,'dialog'],
 ['tour goals',{saved:tour},async p=>{await resume(p);await p.click('#ok')},'tour'],
 ['rewards',{saved:solo},async p=>{await resume(p);await p.click('#ok')},'rewards'],['stats after rewards',{saved:solo},async p=>{await resume(p);await p.click('#ok');await p.click('#rewardsStats')},'career'],
 ['scorecard',{saved:solo},async p=>{await resume(p);await p.click('#card')},'postcard'],['play again',{saved:solo},async p=>{await resume(p);await p.click('#cancel')},'dialog'],
 // Rooms.
 ['invited',{query:'?join=ABCDE',says:room({members:[{n:0,online:true,players:[bob]},{n:1,online:true,players:[]}]})},async()=>{},'dialog'],
 ['invited to a running game',{query:'?join=ABCDE',says:room({members:[{n:0,online:true,players:[bob]},{n:1,online:true,players:[]}],game:shared([],{players:[{...bob,owner:0,driver:0}]})})},async()=>{},'dialog'],
 ['first phone for a TV',{query:'?join=ABCDE&remote=1',says:room({boss:1,members:[{n:1,online:true,players:[]}]})},async()=>{},'dialog'],
 ['connecting',{query:'?join=ABCDE'},async()=>{},'dialog'],['expired invite',{query:'?join=ABCDE',says:{type:'gone'}},async()=>{},'dialog'],
 ['room',{query:'?join=ABCDE',says:room()},async()=>{},'lobby'],['players in a room',{query:'?join=ABCDE',says:room()},tap('#change'),'dialog'],
 ['room game',{query:'?join=ABCDE',says:room({game:shared([])})},async()=>{},'lane'],['room menu in a game',{query:'?join=ABCDE',says:room({game:shared([])})},tap('#more','#players'),'lobby'],
 ['room podium',{query:'?join=ABCDE',says:room({game:shared(two.rolls)})},async()=>{},'dialog'],
 ['room rewards',{query:'?join=ABCDE',says:room({game:shared(two.rolls)})},tap('#ok'),'rewards'],
 ['opened in another tab',{query:'?join=ABCDE',says:[room(),'moved']},async()=>{},'dialog'],
 ['team that waits for the others',{query:'?join=ABCDE',says:room({teams:2,leagues:3,lanes:[lane(0,{over:true,average:40}),lane(1)],members:[{n:0,online:true,team:0,players:[bob]},{n:1,online:true,team:0,players:[me]}],game:shared(two.rolls,{league:true,team:0,captain:0,results:null})})},async p=>{await p.click('#ok');await p.click('#reset');await p.click('#cancel')},'lane'],
 ['TV',{query:'?join=ABCDE&screen=1',says:room({you:2,members:[{n:2,online:true,players:[]}],boss:0})},async()=>{},'lobby'],
 ['TV podium',{query:'?join=ABCDE&screen=1',says:room({you:2,members:[{n:0,online:true,players:[bob]},{n:1,online:true,players:[me]},{n:2,online:true,players:[]}],game:shared(two.rolls)})},async()=>{},'dialog'],
]
// The words on each button against its own colour, also on buttons that are hidden for now.
const faint=page=>page.evaluate(()=>{
 const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true}),dim=[]
 const paint=color=>{c.clearRect(0,0,1,1);c.fillStyle=color;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]}
 const light=rgb=>rgb.slice(0,3).reduce((sum,v,i)=>sum+[.2126,.7152,.0722][i]*((v/=255)<=.03928?v/12.92:((v+.055)/1.055)**2.4),0)
 for(const b of document.querySelectorAll('button:not(:disabled)')){
   if(!b.textContent.trim())continue
   const look=getComputedStyle(b),solid=paint(look.backgroundColor)
   let under=look.backgroundImage.includes('gradient')?(look.backgroundImage.match(/(rgba?|color)\([^()]*\)/g)??[]).map(paint).filter(p=>p[3]>127):[]
   if(!under.length&&solid[3]>100)under=[solid]
   if(!under.length)continue
   const a=light([0,1,2].map(i=>under.reduce((n,p)=>n+p[i],0)/under.length)),t=light(paint(look.color))
   if((Math.max(a,t)+.05)/(Math.min(a,t)+.05)<3)dim.push((b.id||b.className)+' "'+b.textContent.trim().slice(0,24)+'"')
 }
 return dim
})
const only=process.argv[2],wrong=[]
async function check([name,options,go,expected]){
 let page
 try{
   page=await visit(options);await go(page);await page.waitForTimeout(500)
   assert.equal(await front(page),expected,'opened the wrong screen')
   if(shots)await page.screenshot({path:shots+'/'+name.replaceAll(' ','-')+'.png'})
   assert.deepEqual(await faint(page),[],'hard to read')
   const trail=await home(page)
   // After a game the menu is one tap away.
   if(/podium$|podium for two|^rewards|room rewards|tour goals/.test(name))assert.equal(trail.length,2,'the menu is '+(trail.length-1)+' taps away: '+trail.join(' → '))
   assert.deepEqual(page.faults,[])
   console.log('ok   '+name+': '+trail.join(' → '))
 }catch(e){wrong.push(name);console.log('FAIL '+name+': '+e.message.split('\n').slice(0,3).join(' '))}
 await page?.context().close()
}
// A few at a time, because every one is a whole alley to draw.
const queue=cases.filter(([name])=>!only||name.includes(only))
await Promise.all(Array.from({length:Math.max(1,Math.min(4,availableParallelism()))},async()=>{while(queue.length)await check(queue.shift())}))
// With a controller, A presses what has the focus and B goes back.
if(!only||only==='controller')for(const [name,go,expected,after] of [['rewards',async p=>{await resume(p);await p.click('#ok')},'rewards','dialog'],['scorecard',async p=>{await resume(p);await p.click('#card')},'postcard','dialog']]){
 const page=await visit({saved:solo,pad:true})
 const press=async i=>{await page.evaluate(i=>pad.buttons[i]={pressed:true,value:1},i);await page.waitForTimeout(150);await page.evaluate(i=>pad.buttons[i]={pressed:false,value:0},i);await page.waitForTimeout(400)}
 try{
   await go(page);await page.waitForTimeout(400);assert.equal(await front(page),expected)
   await press(1);assert.equal(await front(page),after,'B does not leave');
   if(name==='scorecard')assert(await page.locator('#podium,#keepsakes').last().isVisible(),'B left more than the scorecard')
   console.log('ok   controller, '+name)
 }catch(e){wrong.push('controller, '+name);console.log('FAIL controller, '+name+': '+e.message.split('\n')[0])}
 await page.context().close()
}
// Each place in the alley opens something, and closing it leads back to the walk.
if(!only||only==='spots'){
 const page=await visit({drawn:true})
 for(const [spot,screen,say] of [['scores','career','Read the high scores'],['stats','career','Read my stats'],['friends','clubhouse','Open your card and friends'],['shop','locker','Change shoes and outfit'],['balls','locker','Pick a ball'],['jukebox','jukebox','Pick a song'],['arcade','arcade','See all the games'],['alley',''],['snack','','Order a snack'],['claw','','Play the claw machine']])try{
   if(await front(page)!=='hall'){await page.click('#stroll');await page.waitForTimeout(300)}
   await page.locator('#hallSpots [data-spot='+spot+']').click()
   if(say){await page.locator('#hallUse',{hasText:say}).waitFor();assert.deepEqual(await faint(page),[],'hard to read');await page.locator('#hallUse').click()}
   if(screen){
     await page.waitForFunction(id=>document.getElementById(id).open,screen)
     await page.locator(screen==='locker'&&spot==='balls'?'#dressed':exits[screen].map(id=>id+':visible').join()).first().click();await page.waitForTimeout(300)
   }else{
     await page.locator({alley:'#hallAlley',snack:'#hallSnacks',claw:'#clawPad'}[spot]).waitFor()
     await page.locator({alley:'#hallAlleyDone',snack:'#hallSnacksShut',claw:'#hallClose'}[spot]).click()
     await page.locator({alley:'#hallAlley',snack:'#hallSnacks',claw:'#clawPad'}[spot]).waitFor({state:'hidden'})
   }
   assert.equal(await front(page),'hall');assert.deepEqual(page.faults.splice(0),[]);console.log('ok   in the hall, '+spot)
 }catch(e){wrong.push('in the hall, '+spot);console.log('FAIL in the hall, '+spot+': '+e.message.split('\n').slice(0,2).join(' '))}
 try{assert.deepEqual(await home(page),['hall','intro'])}catch(e){wrong.push('leaving the hall');console.log('FAIL '+e.message)}
 await page.context().close()
}
await browser.close();server.close()
assert.deepEqual(wrong,[],'No way out')
console.log('Every screen leads back to the main menu.')
