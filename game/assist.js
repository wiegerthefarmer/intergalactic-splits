// Assist: the pro's advice for every ball of a normal game. This file picks the throw for
// the pins that stand, in the bowler's own style. pro.js draws it and game.js puts it on
// the lane.
import {drills,findLine,row} from './training.js'
import {spots,mirrorPin,shot} from './lessons.js'
import {lines} from './leaves.js'
import {curve,heldAs} from './shots.js'

const usual=drills.filter(d=>!d.like&&d.id===d.pins.join('-'))
const flip=line=>line.map((n,i)=>i<2?-n||0:n)
// The numbers of the pins that stand, and how far the one that moved the most has moved.
export function numbered(pins){
 let moved=0
 const up=pins.map(p=>{
   const far=spots.map(s=>Math.hypot(s.x-p.x,s.z-p.z)),d=Math.min(...far)
   moved=Math.max(moved,d);return far.indexOf(d)+1
 }).sort((a,b)=>a-b)
 return {up,moved}
}
// Where to stand and the angle for these pins, if the pro knows them by heart: from one of
// her lessons, or from the list of leaves. Either may have them in the mirror.
export function knownLine(up){
 const other=up.map(n=>mirrorPin[n-1]).sort((a,b)=>a-b),find=pins=>usual.find(d=>d.id===pins.join('-'))?.line??lines[pins.join('-')]
 const line=find(up),mirror=!line&&find(other)
 return line??(mirror?flip(mirror):undefined)
}
// Her strike ball, the way this bowler holds it. A big rack is much wider than her usual
// one, so there the angle brings the same ball to the front pin.
export function strikeBall({hand,granny,two},pins){
 const kind=heldAs({granny,two}),drill=drills.find(d=>d.id===(kind.granny?'Granny':kind.two?'Two-handed hook':'Hook'))
 if(pins.length<=10)return {...drill,real:true}
 const s=shot(drill.like,hand),front=Math.min(...pins.map(p=>p.z))-.3,offset=.6*hand
 return {...drill,real:true,spot:[offset,Math.round((.14*hand-offset-curve(front,{...s,offset:0,aim:0}))/(.011*front/14))]}
}
// The throw for whatever stands, a slice at a time so that a phone stays awake. Pins that
// a ball has pushed off their spots may need another line than the one she knows.
export function* pickLine(pins){
 const {up,moved}=numbered(pins),line=knownLine(up)
 if(line&&moved<.03)return {line}
 const {line:found}=yield* findLine(pins,line)
 // Nothing works, so go straight at the front pin.
 const front=pins.reduce((a,b)=>b.z<a.z?b:a)
 return {line:found??line??[0,Math.round(front.x*14/(.011*row))]}
}
// A spare is a straight ball. `thin` is for a pin that only slides across after a hard one.
export const spareBall=({granny,two},pins,line)=>({id:'spare',name:'Spare',real:true,pins:numbered(pins).up,line,thin:line[2]>=12,granny:!!granny,two:!!two&&!granny})
