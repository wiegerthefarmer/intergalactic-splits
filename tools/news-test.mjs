// Who sees the board with what is new, and which lines are on it. Run with: node tools/news-test.mjs
import assert from 'node:assert/strict'
let saved=new Map(),n=0
globalThis.localStorage={getItem:k=>saved.get(k)??null,setItem:(k,v)=>saved.set(k,String(v)),removeItem:k=>saved.delete(k)}
globalThis.location={origin:''}
globalThis.ResizeObserver=class{observe(){}}
globalThis.document={querySelector:()=>null,documentElement:{classList:{toggle(){}}}}
const key='neon-lanes.news',dayOf=s=>Date.parse(s)/86400000
// A page load on a device with these things saved.
const visit=async(things={})=>{saved=new Map(Object.entries(things));return import('../game/news.js?'+n++)}
const record=(...more)=>({'neon-lanes.progress.v1':JSON.stringify({profiles:more.map((m,i)=>({name:'P'+i,stats:[],earned:[],days:0,...m})),recent:[]})})

const {news}=await visit()
assert.equal(new Set(news.map(l=>l.id)).size,news.length,'two lines share an id')
for(const [i,l] of news.entries()){
 assert.match(l.day,/^20\d\d-[01]\d-[0-3]\d$/)
 assert.ok(!i||l.day<=news[i-1].day,l.id+' is out of order')
 assert.ok(l.title.length<=45&&l.text.length<=130,l.id+' is too long')
}

// A new visitor gets no list, also not after a first game, and then only what comes later.
let m=await visit()
assert.deepEqual(m.freshNews().list,[])
assert.equal(saved.size,1)
m=await visit({...Object.fromEntries(saved),...record({run:{from:dayOf(news[0].day),to:dayOf(news[0].day)}})})
assert.deepEqual(m.freshNews().list,[])

// Lines are told apart by id, so one that is merged late between older ones still counts.
m=await visit({[key]:JSON.stringify(news.filter((_,i)=>i!==0&&i!==4).map(l=>l.id))})
assert.deepEqual(m.freshNews(),{since:'Since your last visit',list:[news[0],news[4]]})
m.readNews();assert.deepEqual(m.freshNews().list,[])

// Somebody from before the board: what came since the last game of anyone here.
const day='2026-12-31',after=news.filter(l=>l.day>=day)
m=await visit(record({day:dayOf('2026-12-29')},{run:{from:1,to:dayOf(day)}}))
assert.deepEqual(m.freshNews(),{since:'Since your last game',list:after});assert.ok(after.length)
assert.deepEqual((await visit(record({day:dayOf(news[0].day)+1}))).freshNews().list,[])
m=await visit(record({}))
assert.equal(m.freshNews().since,'Lately at the alley');assert.equal(m.freshNews().list.length,5)
// A broken save counts as none.
assert.equal((await visit({[key]:'{',...record({})})).freshNews().list.length,5)
console.log('The board by the door tells everyone what they missed, once.')
