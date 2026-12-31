// Anonymous counts of how far games get. The server adds one to a number for the day,
// and nothing says who played. The game and the server both read these lists.
export const steps=['start','ball','third','sixth','finish']
export const kinds=['solo','bots','shared','room','tour']
export function kindOf({tour,room,players}){
 const people=players.filter(p=>!p.bot).length
 return tour?'tour':room?'room':people<players.length?'bots':people>1?'shared':'solo'
}
// The last step a game has reached, going by its first person. `over` says that the
// frame which is up has just been completed.
export function stepOf({players,played,over=false,ended}){
 const people=players.filter(p=>!p.bot),lead=people[0]
 if(!lead)return -1
 // A game that everybody gave up on was not finished.
 if(ended&&people.some(p=>p.quit===undefined))return 4
 const n=lead.frames.length,done=n-(over&&lead.frames.at(-1).length?0:1)
 return done>=6?3:done>=3?2:lead.frames[0].length?1:0
}
