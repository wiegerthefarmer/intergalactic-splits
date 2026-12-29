// Bowlers made in the pro shop stay there, whoever is tried on after them.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
import {people,characters,cleanLook} from '../game/looks.js'
import {closet,renameCloset} from '../game/closet.js'

const [a,b]=people.map(p=>p.look),c=characters[0].look,hats=['Cap','Cowboy','Beanie','None'].filter(hat=>cleanLook({...a,hat}).hat===hat&&hat!==a.hat)
const made={...a,hat:hats[0]},again={...made,main:made.main==='Lime'?'Coral':'Lime'}
let shop=closet('Ann',a);assert.deepEqual(shop.list(),[],'a ready-made bowler is not saved')
shop.change(made);shop.change(again);assert.deepEqual(shop.list(),[again],'more changes stay with the same bowler')
shop.pick(b);assert.deepEqual(shop.list(),[again],'picking somebody else keeps it')
const second={...b,hat:hats.find(h=>h!==b.hat)}
shop.change(second);assert.deepEqual(shop.list(),[again,second],'changing somebody else makes a second one')
// Another visit, wearing somebody else.
shop=closet(' ann ',c);assert.deepEqual(shop.list(),[again,second],'saved for the next visit, by name')
assert.deepEqual(closet('Bob',c).list(),[],'and only for that bowler')
shop.pick(again);shop.change(made);assert.deepEqual(shop.list(),[made,second],'going back and changing it again')
shop.change(a);assert.deepEqual(shop.list(),[second],'undoing every change leaves the ready-made one')
// Surprises replace each other until one is changed.
shop.surprise(made);shop.surprise(again);assert.deepEqual(shop.list(),[second,again])
shop.change({...again,hat:'None',top:second.top});shop.surprise(made);assert.equal(shop.list().length,3)
// Someone who customized a bowler before there was a closet has it saved on the next visit.
shop=closet('Cy',second);assert.deepEqual(closet('Cy',a).list(),[second])
renameCloset('Cy','Di');assert.deepEqual(closet('Di',a).list(),[second]);assert.deepEqual(closet('Cy',a).list(),[])
// The closet holds twelve, and bad data empties it instead of stopping the shop.
shop=closet('Ed',a)
for(let i=0;i<15;i++){shop.pick(people[i%people.length].look);shop.change({...people[i%people.length].look,main:'Lime',trim:['Ink','Cream'][i%2],top:['Hoodie','T-shirt'][Math.floor(i/8)%2]})}
assert.ok(shop.list().length<=12&&shop.list().length>5)
for(const bad of ['{','null','{"a":1}','[1,null,{"name":"flo","looks":[null,3]}]']){kept.set('neon-lanes.closet',bad);assert.deepEqual(closet('Flo',a).list(),[])}
console.log('Passed the closet.')
