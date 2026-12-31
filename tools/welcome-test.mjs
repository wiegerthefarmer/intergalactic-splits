// Title, coach and podium use the real score and daily challenge rules.
import assert from 'node:assert/strict'
const saved=new Map()
globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v))}
globalThis.location={origin:''}
globalThis.ResizeObserver=class{observe(){}}
globalThis.document={querySelector:()=>null,documentElement:{classList:{toggle(){}}}}
const {welcomeBack,milestone}=await import('../game/welcome.js')
const {record,goal,linkProgress,progressOf}=await import('../game/progress.js')
const {modes}=await import('../game/modes.js')
const {advice,words,setCoach}=await import('../game/coach.js')

for(const ways of Object.values(words)){
 const tip=advice({fresh:true,good:false,ways})
 assert.ok(tip.includes(ways.move)&&tip.includes(ways.go))
}
setCoach(false)
assert.equal(advice({fresh:true,good:false,ways:words.keys}),'')

const daily=goal(11),menu=(names,day=daily)=>welcomeBack(names,day)
assert.equal(daily.metric,'strikes')
assert.equal(menu([]).heading,'Stats & scores')
assert.equal(menu(['Sky']).amount,0)
const frame=n=>Array.from({length:10},(_,i)=>i<n?[10]:[4,1])
const first=record('first','Sky',frame(1),modes[0],[],false,daily.day)
assert.equal(milestone(first,false),'First game complete!')
assert.equal(menu(['Sky']).amount,1)
assert.equal(menu(['Sky']).heading,'Stats · Sky')
const better=record('better','Sky',frame(3),modes[0],[],false,daily.day,null,null,true)
assert.equal(milestone(better,true),'Sky · Personal best with Assist! Daily challenge complete!')
assert.equal(menu(['Sky']).amount,daily.target)
assert.equal(menu(['Sky'],goal(daily.day+1)).amount,0)
const summary=menu(['Sky']).detail
assert.ok(summary.includes('Best '+better.score+'*'))
assert.ok(summary.includes('Avg '+((better.score+first.score)/2).toFixed(1)))
assert.equal(milestone(record('again','Sky',frame(2),modes[0],[],false,daily.day),false),'')
const group=menu(['Sky','Star','Moon'])
assert.equal(group.amount,1)
assert.equal(group.target,3)
linkProgress('Star',[progressOf('Sky')],true)
assert.equal(menu(['Sky','Star','Moon']).amount,2)
assert.ok(menu(['Star']).detail.includes('Best '+better.score+'*'))
record('pile','Sun',Array.from({length:10},()=>[5]),modes[1])
assert.ok(menu(['Sun']).detail.startsWith('Pin Pile-Up · Best 50'))

// Mega Rack starts over with its heavier pins, but nobody loses the stars from before.
const {starsOf}=await import('../game/unlocks.js'),old={games:4,sum:4000,best:1032,racks:40,strikes:1,attempts:0,spares:0}
const book=JSON.parse(saved.get('neon-lanes.progress.v1')),none={...old,games:0,sum:0,best:0,racks:0,strikes:0}
book.profiles.push({name:'Vet',stats:[none,none,old],earned:[],days:0});saved.set('neon-lanes.progress.v1',JSON.stringify(book))
assert.deepEqual([progressOf('Vet').stats[2].best,progressOf('Vet').stats[2].games,starsOf(progressOf('Vet'))],[0,0,5])
linkProgress('Vet',[{stats:[none,none,old]}],true);assert.deepEqual([progressOf('Vet').stats[2].best,starsOf(progressOf('Vet'))],[0,10])
assert.equal(record('mega','Vet',Array.from({length:10},()=>[80]),modes[2]).score,800)
assert.deepEqual([progressOf('Vet').stats[2].best,progressOf('Vet').stats[2].games],[800,1])
linkProgress('',[])

globalThis.matchMedia=()=>({matches:true})
const motion=await import('../game/motion.js')
assert.equal(motion.animated(),false)
motion.setAnimated(true)
assert.equal((await import('../game/motion.js?again')).animated(),true)
console.log('Welcome, milestones, coach and reduced motion checks passed')
