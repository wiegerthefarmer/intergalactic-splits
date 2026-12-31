// What strikes and spares are celebrated as. Run with: node tools/feats-test.mjs
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import {spareFeat,strikeFeat,strikes} from '../game/feats.js'
import {freshRack,isSplit} from '../game/physics.js'
import {spots} from '../game/lessons.js'
import {calls} from '../game/calls.js'

const spare=text=>{const left=text.split('-').map(Number);return spareFeat({left,split:isSplit(freshRack().map(p=>({...p,down:!left.some(n=>spots[n-1].x===p.x&&spots[n-1].z===p.z)})),10)})}
// The harder the shot, the bigger the moment, and mirror images are as hard.
for(const [leave,tier] of [['10',0],['2-4-5-8',0],['2-7',1],['3-10',1],['5-7',1],['1-2-10',1],['1-3-7',1],['4-7-10',2],['6-7-10',2],['5-6',2],['8-9',2],['7-10',3],['4-6-7-10',3],['4-6-7-9-10',3],['8-10',3],['7-9',3],['5-7-10',3]])assert.equal(spare(leave).tier,tier,leave)
assert.equal(spare('7-10').title,'7-10 SPLIT!');assert.equal(spare('4-6-7-9-10').title,'GREEK CHURCH!');assert.equal(spare('4-6-7-10').sub,'4-6-7-10')
assert.equal(spare('3-10').title,'BABY SPLIT!');assert.equal(spare('10').title,'SPARE!');assert.equal(spare('1-2-3-4-5-6-7-8-9-10').title,'COMEBACK!')
// Strikes in a row grow.
let tier=0
for(let row=1;row<=12;row++){const f=strikeFeat({row});assert.ok(f.tier>=tier);tier=f.tier}
assert.equal(strikeFeat({row:3}).title,'TURKEY!');assert.equal(strikeFeat({row:9}).title,'9 IN A ROW!')
// The same celebration never comes twice running, and all of them come by.
const seen=Array.from({length:200},()=>strikeFeat({}).effects[0])
seen.forEach((e,i)=>assert.notEqual(e,seen[i-1]));assert.equal(new Set(seen).size,strikes.length)
// A Brooklyn crosses over, for either hand. A ball from that side all the way does not.
assert.match(strikeFeat({x:-.15,from:.3}).sub,/Brooklyn/);assert.match(strikeFeat({x:.15,from:-.3,hand:-1}).sub,/Brooklyn/)
assert.equal(strikeFeat({x:-.15,from:-.3}).sub,'');assert.equal(strikeFeat({x:.15,from:.3}).sub,'')
assert.equal(strikeFeat({wait:.6}).call,'late');assert.equal(strikeFeat({full:91}).title,'ALL 91 PINS!')
// Every call has its recordings, and every effect is drawn.
const flair=readFileSync(new URL('../game/flair.js',import.meta.url),'utf8')
const feats=[...['10','7-10','6-7-10','3-10','4-6','1-2-3-4-5-6-7-8-9-10'].map(spare),...Array.from({length:12},(_,i)=>strikeFeat({row:i+1})),strikeFeat({wait:1}),strikeFeat({full:105}),strikeFeat({full:15}),...strikes.map(e=>({effects:[e]})),...['sweep','pops'].map(e=>({effects:[e]}))]
for(const {call,effects} of feats){if(call)assert.ok(calls[call],call);for(const e of effects)assert.match(flair,new RegExp('\\n   '+e+'(\\(|:)'),e)}
for(const [kind,n] of Object.entries(calls))for(let i=1;i<=n;i++)assert.ok(existsSync(new URL('../game/audio/calls/'+kind+i+'.mp3',import.meta.url)),kind+i)
console.log('Strikes and spares are celebrated by how hard they were.')
