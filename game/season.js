import {midnight,pacific,zone} from './clock.js'
// Ranked seasons. Every calendar month in Pacific time is one, and the first is January 2027.
// The game and the server both read the rules from here.
export const first=midnight(2027,0,1)
// Finished Classic games on Pro lanes count by themselves, unless the bumpers were up.
// The rating is the average of the best five, so there is no rank before the fifth.
export const counted=5
export const seasonMode='Classic'
// Games that were waiting for a connection can still arrive for two days.
export const grace=2*24*60*60*1000
export const tiers=[
 {name:'Legend',from:240,color:'#c0121f'},
 {name:'Diamond',from:210,color:'#2456b8'},
 {name:'Platinum',from:180,color:'#1d6d77'},
 {name:'Gold',from:150,color:'#a87400'},
 {name:'Silver',from:120,color:'#6b6f78'},
 {name:'Bronze',from:0,color:'#8a4b22'}
]
export const tierOf=rating=>tiers.find(t=>rating>=t.from)
// The season a moment belongs to, from 1. Zero is before the first.
export function seasonAt(time){
 const d=pacific(time)
 return time<first?0:(d.getUTCFullYear()-2027)*12+d.getUTCMonth()+1
}
export const startOf=n=>midnight(2027,n-1,1)
export const endOf=n=>startOf(n+1)
export const monthOf=n=>new Date(startOf(n)).toLocaleString('en',{month:'long',year:'numeric',timeZone:zone})
// Adds a score to a bowler's best few, and says what they are worth together.
export function better(best,...scores){
 const kept=[...best,...scores].sort((a,b)=>b-a).slice(0,counted)
 return {kept,total:kept.length<counted?-1:kept.reduce((s,n)=>s+n,0)}
}
export const ratingOf=total=>Math.round(total/counted)
