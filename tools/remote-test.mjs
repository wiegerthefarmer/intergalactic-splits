// Plays the built game with nothing but the remote of a TV: arrows, OK, Back and the red
// button. Needs Playwright. Run with: node tools/remote-test.mjs
// SHOTS=folder saves a picture of every screen.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {readFile} from 'node:fs/promises'
import {createRequire} from 'node:module'
const {chromium}=createRequire(import.meta.url)('playwright')
const root=new URL('../',import.meta.url),shots=process.env.SHOTS
const server=createServer(async(q,r)=>{
 const path=new URL(q.url,'http://x').pathname
 try{const body=await readFile(new URL('.'+(path==='/'?'/index.html':path),root));r.setHeader('content-type',path==='/'?'text/html':path.endsWith('.js')?'text/javascript':'application/octet-stream');r.end(body)}catch{r.statusCode=404;r.end()}
})
await new Promise(done=>server.listen(0,'127.0.0.1',done))
const base='http://127.0.0.1:'+server.address().port+'/'
const browser=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']})
const context=await browser.newContext({viewport:{width:1280,height:720},reducedMotion:'reduce',serviceWorkers:'block',userAgent:'Mozilla/5.0 (Web0S; Linux/SmartTV) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/108.0.5359.211 Safari/537.36 WebAppManager'})
const page=await context.newPage(),faults=[];page.on('pageerror',e=>faults.push(e.message))
await context.route(u=>!u.href.startsWith(base),route=>route.abort());await page.routeWebSocket(/./,ws=>ws.close())
await page.addInitScript(()=>{
 // Without the 3D alley, which takes this browser far longer. The remote works the same.
 if(!sessionStorage.drawn){const get=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(kind,...a){return kind.startsWith('webgl')?null:get.call(this,kind,...a)}}
 window.left=0;window.webOSSystem={platformBack(){window.left++}}
})
const cdp=await context.newCDPSession(page)
const keys={left:['ArrowLeft',37],up:['ArrowUp',38],right:['ArrowRight',39],down:['ArrowDown',40],ok:['Enter',13],back:['GoBack',461],red:['ColorF0Red',403]}
async function press(...names){
 for(const name of names){
   const [key,code]=keys[name],k={key,windowsVirtualKeyCode:code}
   await cdp.send('Input.dispatchKeyEvent',{type:name==='ok'?'keyDown':'rawKeyDown',...k,...name==='ok'?{text:'\r'}:{}});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',...k})
   await page.waitForTimeout(150)
 }
}
const focus=()=>page.evaluate(()=>{const e=document.activeElement;return e.id||e.textContent.trim().slice(0,30)||e.tagName})
const open=()=>page.evaluate(()=>[...document.querySelectorAll('dialog[open]')].map(d=>d.id||'dialog').join())
let n=0
const shot=async name=>{if(shots)await page.screenshot({path:`${shots}/${String(++n).padStart(2,'0')}-${name}.png`})}
// Walk to a button by going towards it, the way a person would.
async function goto(id){
 for(let i=0;i<30;i++){
   if(await focus()===id)return
   const way=await page.evaluate(id=>{const a=document.activeElement.getBoundingClientRect(),b=document.getElementById(id).getBoundingClientRect(),dx=b.x+b.width/2-a.x-a.width/2,dy=b.y+b.height/2-a.y-a.height/2;return Math.abs(dy)>10?dy>0?'down':'up':dx>0?'right':'left'},id)
   const was=await focus();await press(way)
   if(await focus()===was)await press(way==='down'||way==='up'?'right':'down')
 }
 throw Error('The arrows do not reach #'+id+', stopped at '+await focus())
}
await page.goto(base);await page.waitForFunction(()=>!document.body.classList.contains('loading'));await shot('doors')
await press('ok');await page.waitForFunction(()=>!document.querySelector('#entrance').open,null,{timeout:20000})
assert.equal(await open(),'intro')
await press('back');assert.equal(await page.evaluate(()=>window.left),1,'Back on the title screen leaves the app')
await press('down');await shot('title')
// Every door of the title screen opens with OK and shuts with Back.
for(const [id,screen] of [['play','party'],['lessonDoor','training'],['records','career'],['daily','dialog'],['hush','mixer'],['tunes','jukebox']]){
 await goto(id);await press('ok');await page.waitForTimeout(400);assert.match(await open(),new RegExp(screen),id+' opens')
 await press('down');await shot(id);await press('back');await page.waitForTimeout(300);assert.equal(await open(),'intro','Back leaves '+screen)
}
await goto('play');await press('ok');await goto('solo');await press('ok');await page.waitForTimeout(400);await shot('setup')
// A name does not open the keyboard of the TV until OK is pressed.
const name=page.locator('#names input').first()
await name.focus();assert.equal(await name.evaluate(e=>e.readOnly),true)
await press('ok');assert.equal(await name.evaluate(e=>e.readOnly),false)
await goto('ok');await press('ok');await page.waitForTimeout(500);assert.equal(await open(),'')
const line=()=>page.evaluate(()=>[...document.querySelectorAll('input[type=range]')].slice(0,3).map(e=>+e.value))
const ready=()=>page.waitForFunction(()=>!document.body.classList.contains('busy'),null,{timeout:40000})
await ready();await page.waitForTimeout(500);await shot('lane')
await press('right','right','up','up');const [place,,hook]=await line();assert(place>0,'right moves');assert(hook>0,'up hooks')
await press('ok');assert(await page.evaluate(()=>document.body.classList.contains('aiming')))
await press('left');assert((await line())[1]<0,'left aims');await shot('aiming')
await press('back');assert(!await page.evaluate(()=>document.body.classList.contains('aiming')),'Back goes back to moving')
const style=()=>page.evaluate(()=>document.querySelector('.styles [aria-pressed=true]').id),was=await style()
await press('red');assert.notEqual(await style(),was,'red changes the style')
const rolls=()=>page.evaluate(()=>JSON.parse(localStorage['neon-lanes.game']??'{}').rolls?.length??0)
for(let ball=1;ball<=3;ball++){
 await ready();await page.waitForTimeout(300)
 await press('ok','ok')
 for(let i=0;i<60&&await rolls()<ball;i++)await page.waitForTimeout(500)
 assert.equal(await rolls(),ball,'OK twice throws ball '+ball)
}
await ready();await shot('after')
// Back asks before it leaves the lane, and Back again stays.
await press('back');await page.waitForTimeout(300);assert.equal(await open(),'dialog','Back on the lane asks');await shot('quit')
await press('back');await page.waitForTimeout(300);assert.equal(await open(),'')
await press('back');await page.waitForTimeout(300);await goto('ok');await press('ok');await page.waitForTimeout(500);assert.equal(await open(),'intro')
// Walking around needs the 3D alley. Its frames stay empty here.
await page.addInitScript(()=>{for(const draw of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[draw]=()=>{}})
await page.evaluate(()=>{sessionStorage.drawn=1});await page.reload();await page.waitForFunction(()=>!document.body.classList.contains('loading'))
await press('ok');await page.waitForFunction(()=>!document.querySelector('#entrance').open,null,{timeout:20000})
await press('down');await goto('stroll');await press('ok');await page.waitForTimeout(800);assert.match(await open(),/hall/)
await press('up','left','back');await page.waitForTimeout(500);assert.equal(await open(),'intro','Back leaves the walk')
assert.deepEqual(faults,[])
await browser.close();server.close()
console.log('The remote reaches everything.')
