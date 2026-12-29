// Bowlers that someone made in the pro shop. They are kept with the bowler's name
// on this device, so trying on somebody else never loses them.
import {people,characters,cleanLook,sameLook} from './looks.js'

const key='neon-lanes.closet',most=12,names=24
export const closetSize=most
const slot=name=>name.trim().toLowerCase()
// Storage can be blocked or hold bad data, and then the closet starts empty.
let memory=[]
function load(){
 try{
   const saved=JSON.parse(localStorage.getItem(key))
   if(Array.isArray(saved))return saved.filter(e=>typeof e?.name==='string'&&Array.isArray(e.looks))
 }catch{return memory}
 return []
}
function store(name,looks){
 memory=[...looks.length?[{name:slot(name),looks}]:[],...load().filter(e=>e.name!==slot(name))].slice(0,names)
 try{localStorage.setItem(key,JSON.stringify(memory))}catch{}
}
export const looksOf=name=>(load().find(e=>e.name===slot(name))?.looks??[]).map(cleanLook).filter(Boolean).slice(-most)
const ready=look=>[...people,...characters].some(c=>sameLook(c.look,look))
// `worn` is the look the bowler has on when the shop opens. Nothing that is tried on
// after that is kept until `save`, and nothing goes away until `remove`.
export function closet(name,worn){
 let looks=looksOf(name),look={...worn},base=-1,rolled=false,editing=false
 const find=look=>looks.findIndex(l=>sameLook(l,look))
 const me={
   list:()=>looks,
   // Which saved bowler this is, or was before it was changed.
   get at(){const i=find(look);return i>=0?i:base},
   get editing(){return editing},
   // Whether this one would be lost by going on to somebody else.
   get unsaved(){return !ready(look)&&find(look)<0},
   // Another surprise may take the place of the last one without asking.
   get rolled(){return rolled},
   full:asNew=>me.unsaved&&(asNew||base<0)&&looks.length>=most,
   // Somebody from the shelf: a saved bowler, or a ready-made one.
   pick(l){look={...l};base=find(look);rolled=editing=false},
   change(l){look={...l};rolled=false},
   surprise(l){look={...l};base=-1;rolled=true;editing=false},
   // From here on it is clear that changes are meant for this saved bowler.
   edit(){base=me.at;editing=base>=0},
   // In the place of the saved bowler it was made from, or next to it.
   save(asNew){
     if(me.unsaved){
       looks=!asNew&&base>=0?looks.map((l,i)=>i===base?{...look}:l):[...looks,{...look}].slice(-most)
       store(name,looks)
     }
     me.pick(look)
   },
   remove(){
     const at=me.at,gone=looks[at]
     looks=looks.filter((_,i)=>i!==at);store(name,looks);me.pick(gone);return gone
   }
 }
 me.pick(worn)
 // What a bowler already has on was chosen before, so it is saved without asking.
 if(me.unsaved&&looks.length<most)me.save()
 return me
}
// A bowler with a new name takes the closet along.
export function renameCloset(from,to){
 if(slot(from)===slot(to))return
 const looks=looksOf(from).filter(l=>!looksOf(to).some(o=>sameLook(o,l)))
 if(!looks.length)return
 store(to,[...looks,...looksOf(to)].slice(-most));store(from,[])
}
