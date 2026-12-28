// A slow game: everyone bowls a frame when they have time. To the rest of the
// game it is a room where the other phones have already thrown.
import {unpack} from './online.js'
import {sendRoll} from './card.js'

export function slowRoom({id,mode,theme,you,players,rolls}){
 const seats=players.map((p,i)=>({...unpack(p),owner:i,driver:i}))
 let thrown,sending=Promise.resolve(true)
 return {slow:true,code:'slow',role:'',live:true,joined:true,running:false,you,boss:-1,
   members:seats.map((p,i)=>({n:i,players:[p],online:true,near:true})),mine:[seats[you]],
   game:{id,mode,theme,players:seats,rolls},
   // Watch again what the others did since this player last bowled.
   from:rolls.findLastIndex(r=>r.p===you)+1,
   // Whether everything bowled here has reached the server.
   delivered:()=>sending,
   send(m){
     if(m.type==='throw')thrown=m
     else if(m.type==='result')sending=sendRoll({game:id,seq:m.seq,roll:{n:m.n,down:m.down,standing:m.standing,t:thrown}})
     return true
   },
   lineup(){},leave(){},drop(){}}
}
