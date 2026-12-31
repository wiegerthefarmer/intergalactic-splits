// A new bowling card takes along what was bowled under a nickname.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
globalThis.location={origin:'test',search:'',href:'http://test/',pathname:'/'}
globalThis.matchMedia=()=>({matches:false,addEventListener(){}});globalThis.addEventListener=()=>{}
const thing=()=>new Proxy(function(){},{get:(_,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:thing(),apply:()=>thing(),construct:()=>thing(),set:()=>true})
globalThis.document=thing();globalThis.Image=thing();globalThis.ResizeObserver=class{observe(){}}
const people=(await import('../game/looks.js')).characters,zero=()=>({games:0,sum:0,best:0,racks:0,strikes:0,attempts:0,spares:0})
const blank=look=>({name:'',hand:-1,bumpers:false,granny:false,look})
kept.set('neon-lanes.unlocks','2')
kept.set('neon-lanes.nicknames',JSON.stringify(['Kiki','Zuzu','','']))
kept.set('neon-lanes.players',JSON.stringify({known:[],lineup:[blank(people[3].look),blank(people[5].look)]}))
kept.set('neon-lanes.closet',JSON.stringify([{name:'kiki',looks:[people[0].look]}]))
kept.set('neon-lanes.progress.v1',JSON.stringify({recent:[],goes:{kiki:{n:2}},profiles:[{name:'Kiki',stats:[{...zero(),games:3,sum:450,best:171,strikes:9},zero(),zero()],earned:['first'],days:1}]}))
let answer
globalThis.fetch=async(url,{body})=>{const m=JSON.parse(body);return {ok:true,json:async()=>m.do==='enter'&&m.rename?answer(m):{}}}
const card=await import('../game/card.js'),{progressOf}=await import('../game/progress.js'),{lastLineup,nameOf,nameNow}=await import('../game/setup.js'),{looksOf}=await import('../game/closet.js'),{randomName,nameLimit,rude}=await import('../game/names.js')
// Nicknames of the regulars make way for names of their own, and the record goes along.
const [nick,second]=lastLineup().map(nameOf)
assert.ok(!['Kiki','Zuzu'].includes(nick)&&second!=='Zuzu'&&nick!==second);assert.equal(nameNow('Kiki'),nick)
assert.equal(progressOf(nick).stats[0].games,3);assert.equal(progressOf('Kiki').stats[0].games,0);assert.equal(nameOf(lastLineup()[0],0),nick)
for(let i=0;i<2000;i++){const n=randomName();assert.ok(n.length<=nameLimit&&!rude(n),n)}
const heard=[];card.onRenamed((...names)=>heard.push(names))
const me={...card.bowlerFor(nick),name:'Sam'}
assert.deepEqual([me.hand,me.look],[-1,lastLineup()[0].look],'the card starts with the look of the nickname')
answer=()=>({error:'taken'})
assert.equal(await card.makeCard(me,nick),'taken');assert.equal(progressOf(nick).stats[0].games,3,'a refused card changes nothing')
assert.equal(card.club.card,null)
answer=m=>({me:{id:'x',code:'ABCD2345',claimed:true,...m.card},friends:[],games:[],push:'',parts:[]})
assert.equal(await card.makeCard(me,nick),undefined)
const p=progressOf('Sam')
assert.deepEqual([p.stats[0].games,p.stats[0].best,p.earned,p.card],[3,171,['first'],true]);assert.equal(progressOf(nick).stats[0].games,0)
assert.equal(looksOf('Sam').length,1);assert.deepEqual(heard,[[nick,'Sam']])
const lineup=lastLineup();assert.deepEqual([lineup.length,lineup[0].name,lineup[1].name],[2,'Sam',''],'whoever else was playing stays')
assert.equal(nameOf(lineup[1],1),second);assert.deepEqual(lineup[0].look,me.look)
assert.notEqual(nameOf(blank(people[3].look),0),'Sam','the next guest in that seat is somebody else')
console.log('Bowling card checks passed')
