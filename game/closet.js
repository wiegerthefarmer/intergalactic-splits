// Bowlers that someone made in the pro shop. They are kept with the bowler's name
// on this device, so trying on somebody else never loses them.
import {people,characters,cleanLook,sameLook} from './looks.js'

const key='neon-lanes.closet',most=12,names=24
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
// `worn` is the look the bowler has on when the shop opens.
export function closet(name,worn){
 let looks=looksOf(name),at=-1,rolled=false
 const find=look=>looks.findIndex(l=>sameLook(l,look))
 const add=look=>{looks=[...looks,{...look}].slice(-most);at=looks.length-1}
 const me={
   list:()=>looks,
   // Somebody from the shelf: a saved bowler, or a ready-made one.
   pick(look){at=find(look);rolled=false},
   // Changes go to the bowler being worn. Changing a ready-made one makes a new one.
   change(look){
     const twin=find(look)
     if(ready(look)||twin>=0&&twin!==at){
       if(at>=0)looks=looks.filter((_,i)=>i!==at)
       at=find(look)
     }
     else if(at>=0)looks=looks.map((l,i)=>i===at?{...look}:l)
     else add(look)
     rolled=false;store(name,looks)
   },
   // A surprise takes the place of the last one, unless that one was changed since.
   surprise(look){
     if(rolled&&at>=0)looks=looks.map((l,i)=>i===at?{...look}:l)
     else add(look)
     rolled=true;store(name,looks)
   }
 }
 me.pick(worn);if(at<0&&!ready(worn))me.change(worn)
 return me
}
// A bowler with a new name takes the closet along.
export function renameCloset(from,to){
 if(slot(from)===slot(to))return
 const looks=looksOf(from).filter(l=>!looksOf(to).some(o=>sameLook(o,l)))
 if(!looks.length)return
 store(to,[...looks,...looksOf(to)].slice(-most));store(from,[])
}
