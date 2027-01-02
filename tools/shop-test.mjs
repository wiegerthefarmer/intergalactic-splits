// What is free in the pro shop, what has to be earned, and who keeps what they had.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'',search:'',hash:''};globalThis.document={querySelector:()=>null};globalThis.ResizeObserver=class{observe(){}}
Date.now=()=>Date.UTC(2030,0,5,12)
const {parts,tabs,people,characters,locals,cleanLook,sameLook,itemOf,ownOf,originOf,fitted,randomLook}=await import('../game/looks.js')
const {unlocked,wearable,countOpen,total,priceOf,worn,missing,pickOffer,balance}=await import('../game/unlocks.js')
const {progressOf,grant,buy,clearRecord,keepOpened,winPrize,record,nextGoal,goal,awards}=await import('../game/progress.js')
const {costumes,idsOf,wear,dressed,prizeOf,monthFor}=await import('../game/costumes.js')
const {skins}=await import('../game/skins.js')

const prizes=new Set(costumes.flatMap(idsOf)),goods=['glasses','hat','top','pattern','main','trim','bottom','legs','hem','shoes','footwear','move'],plain=['None','Solid','Match','Bowling shoes']
const nobody=progressOf('New'),free=unlocked(nobody),ready=[...people,...characters]
assert.equal(countOpen(nobody),0,'a new bowler starts with nothing from the shop')
for(const key of goods)for(const {name} of parts[key].list){
 const id=itemOf(key,name);if(prizes.has(id))continue
 assert.equal(free(id),plain.includes(name),id+(plain.includes(name)?' is not a thing to buy':' has a price'))
 if(!plain.includes(name))assert.ok(priceOf(id).full>0&&priceOf(id).price>0,id)
}
for(const key of Object.keys(parts).filter(key=>!goods.includes(key)&&key!=='costume'))for(const {name} of parts[key].list)assert.ok(free(itemOf(key,name)),'bodies, faces and hair are free: '+name)
assert.deepEqual(skins.filter(s=>free('skin:'+s.name)).map(s=>s.name),['Violet','Galaxy','Lava','Ocean'],'one house ball for each of four players')
assert.deepEqual(tabs.flatMap(t=>t.keys).sort(),Object.keys(parts).sort(),'every part has a tab')

// Everybody has their own clothes, and nobody else's.
for(const {name,look} of ready){
 const fit=wearable(nobody,look);assert.equal(originOf(look).name,name);assert.deepEqual(cleanLook(look),look)
 for(const key in parts)assert.ok(fit(itemOf(key,look[key])),name+' wears '+look[key])
 assert.ok(sameLook(fitted(look,fit),look))
}
const pin=characters.find(c=>c.name==='Kingpin').look,maya=people[0].look
assert.equal(wearable(nobody,maya)('hat:Crown'),false);assert.equal(wearable(nobody,{...pin,kind:'Man'})('hat:Crown'),true)
assert.ok(sameLook(fitted({...maya,hat:'Crown',top:'Tuxedo'},wearable(nobody,maya)),maya),'what was never earned comes off')
for(let i=0;i<300;i++){const look=randomLook(free),fit=wearable(nobody,look);for(const key in parts)assert.ok(fit(itemOf(key,look[key])),'a surprise costs nothing: '+look[key]);assert.notEqual(look.main,look.trim)}
// One dye does for everything made of cloth.
grant('Dee',['color:Lime']);for(const key of ['main','trim','legs','hem'])assert.ok(wearable(progressOf('Dee'),maya)(itemOf(key,'Lime')))

// Shirts and pants came in one piece before.
const old=(top,bottom)=>{const {from,hem,...look}=people[1].look,{top:t,bottom:b}=cleanLook({...look,top,bottom});return t+', '+b}
assert.equal(old('Overalls','Trousers'),'T-shirt, Overalls');assert.equal(old('Tuxedo','Trousers'),'Tuxedo, Suit pants');assert.equal(old('Tuxedo','Jeans'),'Tuxedo, Jeans');assert.equal(old('Polo','Trousers'),'Polo, Trousers')
assert.equal(cleanLook({...pin,top:'Tuxedo',bottom:'Trousers'}).bottom,'Trousers','and now they are picked one by one')
grant('Tux',['top:Tuxedo','top:Overalls']);keepOpened();let tux=unlocked(progressOf('Tux'));assert.ok(tux('bottom:Suit pants')&&tux('bottom:Overalls'))
grant('Late',['top:Tuxedo']);keepOpened();assert.equal(unlocked(progressOf('Late'))('bottom:Suit pants'),false,'only suits from before come with pants')

// Someone from before keeps what they wear. Their bowler's own things are not part of that.
const had=worn({look:{...pin,hat:'Beanie',legs:'Lime'},skin:4})
assert.deepEqual(had.sort(),['color:Lime','hat:Beanie','skin:Gold']);assert.deepEqual(worn({look:pin,skin:0}),[]);assert.deepEqual(worn({look:null,skin:null}),[])

// A reset takes everything back, and nothing opens by itself after it.
for(const [id] of missing(progressOf('Rae')))winPrize('Rae',id);assert.equal(countOpen(progressOf('Rae')),total)
clearRecord('Rae',9);kept.delete('neon-lanes.stars');keepOpened();assert.equal(countOpen(progressOf('Rae')),0,'nothing is left after a reset')
assert.equal(buy('Rae','color:Ink'),false,'and there are no stars to buy it back')
for(const {look} of locals)assert.ok(cleanLook(look))
// Costumes of the month are won, never bought, given away or handed out by chance.
assert.equal(costumes.length,12);assert.equal(prizes.size,24);assert.equal(prizeOf(13),prizeOf(1));assert.equal(monthFor('move:'+costumes[11].move),'December')
for(const c of costumes){
 for(const id of idsOf(c)){assert.equal(free(id),false,id);assert.ok(!missing(nobody).some(([m])=>m===id),id);assert.equal(buy('New',id),false,id)}
 // Rooms cut longer names off.
 assert.ok(c.name.length<=20&&c.move.length<=20);assert.ok(parts.move.list.some(m=>m.name===c.move))
 for(const [key,name] of Object.entries(c.wear))assert.ok(parts[key].list.some(o=>o.name===name),c.name+' '+name)
 const on=wear(maya,'costume',c.name);assert.equal(on.move,c.move);assert.deepEqual(cleanLook(on),on);assert.equal(dressed(on).hat,c.name);assert.deepEqual(dressed(dressed(on)),dressed(on))
 assert.equal(wear(on,'top','Polo').costume,'None','clothes take the costume off');assert.equal(wear(on,'hair','Bald').costume,c.name)
 assert.equal(fitted(on,wearable(nobody,on)).costume,'None')
}
grant('Win',idsOf(costumes[0]));assert.ok(unlocked(progressOf('Win'))('costume:Frost Monarch'));assert.ok(!unlocked(progressOf('Win'))('costume:Heartbreaker'));assert.equal(countOpen(progressOf('Win')),0)

// After a game: something to buy that they can pay for and do not have, and one goal.
const {modes}=await import('../game/modes.js'),{shows}=await import('../game/looks.js')
for(const {look} of ready)for(const [name,strikes] of [['Poor',0],['Rich'+look.from,10]]){
 const row=record(name,name,Array.from({length:10},(_,i)=>strikes?i<9?[10]:[10,10,10]:[3,4]),modes[0]),p=progressOf(name),id=pickOffer(p,look,'seed'),[key]=id.split(':')
 assert.equal(row.score,strikes?300:70);assert.equal(id,pickOffer(p,look,'seed'));assert.ok(!unlocked(p)(id)&&!ownOf(look).has(id)&&key!=='color'&&(key==='skin'||shows(key,look)),id)
 const cheapest=Math.min(...missing(p).map(([id])=>priceOf(id).price));if(balance(p)>=4)assert.ok(priceOf(id).price<=balance(p),id);else assert.ok(priceOf(id).price<=cheapest+2,id)
}
const fresh='Goal',today=goal();assert.deepEqual([nextGoal(fresh).title,nextGoal(fresh).target],['Today’s challenge',today.target])
{const all=JSON.parse(kept.get('neon-lanes.progress.v1'));all.profiles.push({...progressOf(fresh),day:today.day,progress:today.target,earned:['first','strike','spare']});kept.set('neon-lanes.progress.v1',JSON.stringify(all))
 assert.equal(nextGoal(fresh).title,'Turkey');all.profiles.at(-1).earned=awards.map(a=>a[0]);kept.set('neon-lanes.progress.v1',JSON.stringify(all));assert.equal(nextGoal(fresh).title,'Beat your best')}
console.log('Passed the pro shop: '+total+' things to earn.')
