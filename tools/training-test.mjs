// Checks the lessons with the pro: that her own throws do what she says, that following
// the steps gets there for every way of playing, and that she judges a ball fairly.
// Run with: node tools/training-test.mjs
import assert from 'node:assert/strict'
import {chapters,drills,ways,look,needed,ownRack,standing,setPins,proShot,shapeOf,stands,points,settled,steps,judge,tell,findLine} from '../game/training.js'
import {curve,readSwipe,shotName,plain,slowest,fastest,styles,heldAs} from '../game/shots.js'
import {bowlQuietly} from '../game/unseen.js'
import {isSplit} from '../game/physics.js'
import {cleanLook,sameLook} from '../game/looks.js'

const still={aim:0,spin:0,speed:1},run=s=>{for(;;){const r=s.next();if(r.done)return r.value}}
// Bowls at the pins of a lesson and lets her judge it.
function bowl(drill,ball,hand,way='touch'){
 const pins=setPins(drill,hand),{gutter}=run(bowlQuietly(pins,ball,{granny:ball.granny,two:ball.two,wobble:still})),down=pins.filter(p=>p.down).map(p=>p.n)
 return {down,gutter,...judge(drill,{...ball,end:curve(14,ball)},{down,gutter},way,hand)}
}
const clean=text=>assert(text&&!/[{}]|undefined|NaN|null/.test(text),text)

assert(sameLook(cleanLook(look),look),'her clothes are in the shop')
assert.equal(new Set(drills.map(d=>d.id)).size,drills.length,'every lesson has a name of its own')
for(const hand of [1,-1])for(const drill of drills){
 const want=proShot(drill,hand),up=standing(drill,hand),r=bowl(drill,want,hand)
 assert(r.good,drill.name+', '+hand+': '+r.say)
 assert(r.down.length>=(drill.enough??up.length),drill.name+' leaves '+(up.length-r.down.length))
 for(const text of [drill.says,drill.after,r.say])clean(tell(text,hand))
 if(drill.like){
   if(drill.name!=='Granny'&&drill.name!=='Loft')assert.equal(shotName(want,hand),want.two?'Hook':drill.name)
   // The shape on the screen, drawn by a finger or a mouse, is that throw.
   for(const thumb of [hand,0]){const read=readSwipe(shapeOf(drill,hand),thumb);assert(bowl(drill,{...want,...read},hand,thumb?'touch':'mouse').good,drill.name)}
 }else for(const pace of [drill.thin?9:8,9.75,12,15])assert(bowl(drill,{...want,pace},hand).good,drill.name+' at '+pace)
}
// Splits are splits, and spares are not.
for(const {name,drills} of chapters)if(name!=='Throws')for(const d of drills)assert.equal(isSplit(setPins(d),10),name==='Splits',d.name)

// Somebody who does every step as it comes ends up with a good ball.
const L=1
function follow(drill,way,hand){
 const now={...plain,offset:0,aim:0,spin:0,granny:false,two:false,aiming:false,...drill.starts},want=proShot(drill,hand),seen=new Set()
 if(drill.like)Object.assign(now,{offset:want.offset,aim:want.aim})
 for(let k=0;k<400;k++){
   const list=steps(drill,way,now,hand),at=list.find(s=>!s.done);clean(at.text);seen.add(at.id)
   assert(way!=='keys'||at.keys?.length);assert(way!=='pad'||at.stick||at.keys)
   if(at.id==='throw'){
     if(!drill.like)Object.assign(now,settled(now,want))
     if(way!=='keys'){const {spin,snap,whirl}=readSwipe(shapeOf(drill,hand),way==='touch'?hand:0);Object.assign(now,{spin,snap,whirl,loft:want.loft});if(at.hold==='Right trigger')now.whirl=1}
     return {...bowl(drill,now,hand,way),seen}
   }
   if(way!=='keys'){
     if(at.id==='place')now.offset=want.offset;else if(at.id==='angle')now.aim=want.aim;else Object.assign(now,{granny:want.granny,two:want.two})
     continue
   }
   const key=at.keys[0],dir=key==='←'||key==='A'?-1:1
   if(key==='Enter')now.aiming=!now.aiming
   else if(key==='←'||key==='→'){if(now.aiming)now.aim+=dir*3;else now.offset+=dir*.03}
   else if(key==='A'||key==='D')now.spin+=dir*3
   else if(key==='Q'||key==='E')now.snap+=key==='E'?.2:-.2
   else if(key==='F')now.loft+=.5
   else if(key==='X')now.whirl=1
   else if(key==='G'){const {granny=false,two=false}=styles[(styles.indexOf(heldAs(now))+1)%styles.length];Object.assign(now,{granny,two})}
   else assert.fail('nothing to do with '+key)
 }
 assert.fail(drill.name+' never ends with '+way)
}
for(const hand of [1,-1])for(const drill of drills)for(const {id} of ways){const r=follow(drill,id,hand);assert(r.good,[drill.name,id,hand,r.say].join(', '))}

// She says what went wrong, and in which direction.
const named=name=>drills.find(d=>d.name===name),flat={...plain,offset:.43,aim:0,spin:0,granny:false}
assert.match(bowl(named('Hook'),flat,1).say,/straight ball.*more to the left/);assert.match(bowl(named('Hook'),{...flat,offset:-.43},-1).say,/more to the right/)
assert.match(bowl(named('Late hook'),{...flat,spin:-50},1).say,/very end/);assert.match(bowl(named('Loft'),flat,1).say,/further back/)
assert.match(bowl(named('Granny'),{...flat,offset:-.09},1,'keys').say,/one-handed. Press G twice/)
// With two hands she wants two hands, and only takes the last pin with one.
{
 const hook=named('Two-handed hook'),both=proShot(hook),change=named('Change hands'),one=proShot(change)
 for(const hand of [1,-1])for(const pace of [9.9,11])assert.equal(bowl(hook,{...proShot(hook,hand),pace},hand).down.length,10,'her two-handed hook strikes')
 assert.match(bowl(hook,{...both,two:false},1).say,/one-handed. Tap 2 hands first/);assert.match(bowl(hook,{...both,spin:0},1).say,/straight ball.*to the left/)
 assert.match(bowl(change,{...one,two:true},1,'pad').say,/two-handed. Press Y twice/);assert(bowl(change,one,1).good)
 assert(steps(change,'touch',{...one,two:true},1).some(s=>s.id==='style'&&!s.done&&/Tap Standard/.test(s.text)),'she tells them to change hands')
 const spare=named('Two-handed spare');assert.match(bowl(spare,{...proShot(spare),spin:-45},1).say,/hooked \d+ boards/)
}
const ten=named('Ten pin'),line=proShot(ten)
assert.match(bowl(ten,{...line,aim:line.aim-30},1).say,/too far left.*right/);assert.match(bowl(ten,{...line,aim:line.aim+40},1).say,/Gutter.*to the left/)
assert(!bowl(ten,{...line,aim:0},1).good);assert(bowl(named('The 7-10'),{...line},1).good,'one of the bedposts is enough')
for(const hand of [1,-1])for(const drill of drills)for(const {id} of ways)for(const [offset,aim,spin,extra] of [[0,0,0],[.6,-90,60],[-.6,90,-60],[0,100,0],[.2,0,-40,{snap:1}],[0,0,0,{whirl:1}],[0,0,50,{loft:1}],[0,0,0,{granny:true}],[0,0,-40,{two:true}]])
 clean(judge(drill,{...flat,offset,aim,spin,...extra,end:offset+aim*.011},{down:[],gutter:Math.abs(offset+aim*.011)>1},id,hand).say)

// The 6-7-10 takes all three pins, and a miss says whether it was the pace or the line.
const wide=named('The 6-7-10'),brush=proShot(wide)
assert.deepEqual(bowl(wide,brush,1).down.sort(),[10,6,7].sort());assert.equal(wide.enough,3)
assert.match(bowl(wide,{...brush,pace:7},1).say,/too soft/)
assert.deepEqual(settled({offset:.65,aim:brush.aim-8},brush),{offset:brush.offset,aim:brush.aim},'standing in the ring is enough for a finger')
assert.match(bowl(wide,{...brush,aim:brush.aim-5},1).say,/too full.*right/);assert.match(bowl(wide,{...brush,aim:brush.aim+5},1).say,/past the 6.*left/)

// Pins of your own: she finds a line that works, or says how many she can get.
for(const pins of [[1],[2,4,10],[3,9,10],[6,7,10],[4,7,10],[6,7],[1,2,3,4,5,6,7,8,9,10]]){
 const own=ownRack(pins),found=run(findLine(pins));Object.assign(own,{line:found.line,enough:Math.max(1,found.n)})
 const r=bowl(own,proShot(own),1);assert(r.good&&r.down.length>=found.n,pins+': '+r.say);assert(found.n>=(pins.length>3?7:pins.join()==='4,7,10'?2:pins.length),pins+' gets '+found.n)
}
assert(needed>0&&stands(line,line)&&points(line,line))
assert(slowest<8&&fastest>14)
console.log('Training checks passed')
