// Bowlers made in the pro shop stay there, whoever is tried on after them.
import assert from 'node:assert/strict'
const kept=new Map()
globalThis.localStorage={getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,String(v)),removeItem:k=>kept.delete(k)}
import {people,characters,cleanLook} from '../game/looks.js'
import {closet,closetSize,renameCloset} from '../game/closet.js'

const [a,b]=people.map(p=>p.look),c=characters[0].look,hats=['Cap','Cowboy','Beanie','None'].filter(hat=>cleanLook({...a,hat}).hat===hat&&hat!==a.hat)
const made={...a,hat:hats[0]},again={...made,main:made.main==='Lime'?'Coral':'Lime'}
const saved=name=>closet(name,a).list()
let shop=closet('Ann',a);assert.deepEqual(shop.list(),[],'a ready-made bowler is not saved')
shop.change(made);assert.ok(shop.unsaved);assert.deepEqual([shop.list(),saved('Ann')],[[],[]],'nothing is kept before it is saved')
shop.change(again);shop.save();assert.ok(!shop.unsaved);assert.deepEqual([shop.list(),shop.at],[[again],0],'and then once, as it is now')
shop.pick(b);assert.deepEqual(shop.list(),[again],'picking somebody else keeps it')
const second={...b,hat:hats.find(h=>h!==b.hat)}
shop.change(second);assert.equal(shop.at,-1);shop.save();assert.deepEqual(shop.list(),[again,second],'changing somebody else makes a second one')
// Another visit, wearing somebody else.
shop=closet(' ann ',c);assert.deepEqual(shop.list(),[again,second],'saved for the next visit, by name')
assert.deepEqual(closet('Bob',c).list(),[],'and only for that bowler')
shop.pick(again);shop.change(made);assert.equal(shop.at,0);assert.deepEqual(saved('Ann'),[again,second],'a change can be called off')
shop.edit();assert.ok(shop.editing);shop.save();assert.deepEqual(saved('Ann'),[made,second],'or take the place of what it was')
shop.change(again);assert.ok(!shop.editing);shop.save(true);assert.deepEqual(saved('Ann'),[made,second,again],'or go next to it')
shop.change(a);assert.ok(!shop.unsaved);shop.save();assert.deepEqual(saved('Ann'),[made,second,again],'back to a ready-made one, nobody is lost')
// Deleting one leaves the others.
shop.pick(second);assert.deepEqual(shop.remove(),second);assert.deepEqual(saved('Ann'),[made,again]);assert.equal(shop.at,-1)
shop.pick(made);shop.change({...made,trim:made.trim==='Ink'?'Cream':'Ink'});assert.deepEqual(shop.remove(),made,'also while it is being changed');assert.deepEqual(saved('Ann'),[again])
// A surprise is new, and the next one may take its place until it is changed.
shop.pick(again);shop.surprise(made);assert.deepEqual([shop.rolled,shop.at,shop.unsaved],[true,-1,true])
shop.change({...made,top:second.top});assert.ok(!shop.rolled)
// Someone who customized a bowler before there was a closet has it saved on the next visit.
shop=closet('Cy',second);assert.deepEqual(saved('Cy'),[second])
renameCloset('Cy','Di');assert.deepEqual(saved('Di'),[second]);assert.deepEqual(saved('Cy'),[])
// The closet holds twelve and says when it is full. Bad data empties it instead of stopping the shop.
shop=closet('Ed',a)
const many=i=>({...people[i%people.length].look,main:'Lime',trim:['Ink','Cream'][i%2],top:['Hoodie','T-shirt'][Math.floor(i/8)%2]})
for(let i=0;i<12;i++){shop.pick(people[i%people.length].look);shop.change(many(i));assert.ok(!shop.full(),'room for '+i);shop.save()}
assert.equal(shop.list().length,closetSize)
shop.pick(a);shop.change(second);assert.ok(shop.full());const oldest=shop.list()[0];shop.save();assert.equal(shop.list().length,closetSize);assert.ok(!shop.list().includes(oldest))
shop.change(made);assert.ok(!shop.full()&&shop.full(true),'changing one takes no room, a copy does')
assert.equal(closet('Ed',made).list().length,closetSize);assert.ok(closet('Ed',made).unsaved,'opening a full closet throws nobody out')
for(const bad of ['{','null','{"a":1}','[1,null,{"name":"flo","looks":[null,3]}]']){kept.set('neon-lanes.closet',bad);assert.deepEqual(closet('Flo',a).list(),[])}
console.log('Passed the closet.')
