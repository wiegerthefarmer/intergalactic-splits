// Open challenges. Someone puts one up and carries on with whatever they were
// doing. Whoever takes it waits in a room, and the challenger is asked to come.
// These are methods of the club, which knows who is around right now.
import {modes} from '../game/modes.js'
import {cleanPlayer,polite,text} from './clean.js'

const minute=60*1000,most=30
export const lasts=60*minute,waits=15*minute
const letters='ABCDEFGHJKMNPQRSTUVWXYZ23456789'
const code=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>letters[x%letters.length]).join('')
const shown=p=>{const {name,look}=JSON.parse(p);return {name,look}}

export const duels={
 async duel(ws,me,m){
   if(!me.who||me.watch||!this.allow(me.who,m.do==='post'||m.do==='accept'?60:10))return this.post(ws,{type:'duel',error:'busy'})
   const now=Date.now(),mine=this.one('SELECT * FROM duels WHERE who=? AND until>?',me.who,now)
   if(m.do==='post'){
     // Somebody may have accepted a moment ago.
     if(mine?.taker&&!mine.going)return this.spread()
     this.sql.exec('DELETE FROM duels WHERE who=? OR until<=?',me.who,now)
     if(this.one('SELECT COUNT(*) n FROM duels').n>=500)return this.post(ws,{type:'duel',error:'busy'})
     this.sql.exec('INSERT INTO duels(who,id,member,player,mode,until) VALUES(?,?,?,?,?,?)',me.who,code(10),this.one('SELECT id FROM members WHERE token=?',me.who)?.id??null,
       JSON.stringify(polite(cleanPlayer(m.player))),modes.find(o=>o.name===m.mode)?.name??modes[0].name,now+lasts)
   }else if(m.do==='accept'){
     const id=text(m.id,10),row=this.one('SELECT * FROM duels WHERE id=? AND until>?',id,now)
     if(!row||row.taker||row.who===me.who){this.post(ws,{type:'duel',error:'gone'});return this.spread()}
     // Taken before the room is there, so that two people cannot both have it.
     this.sql.exec('UPDATE duels SET taker=?,guest=? WHERE id=?',me.who,JSON.stringify(polite(cleanPlayer(m.player))),id)
     let room=null
     try{for(let i=0;i<5&&!room;i++){const c=code(5);if(await this.env.ROOMS.getByName(c).create())room=c}}catch(e){console.error(e)}
     const still=this.one('SELECT * FROM duels WHERE id=? AND taker=?',id,me.who)
     if(!still||!room){
       if(still)this.sql.exec('UPDATE duels SET taker=NULL,guest=NULL WHERE id=?',id)
       this.post(ws,{type:'duel',error:room?'gone':'busy'});return this.spread()
     }
     this.sql.exec('UPDATE duels SET room=?,until=? WHERE id=?',room,Date.now()+waits,id)
     // One game at a time: their own challenge comes down.
     this.sql.exec('DELETE FROM duels WHERE who=? AND taker IS NULL',me.who)
     this.post(ws,{type:'duel',accepted:{id,room,mode:row.mode,...shown(row.player)}})
     // Whoever has the game open sees it there.
     if(row.member&&!this.present().has(row.who))this.tell([row.member],{title:shown(still.guest).name+' accepted your challenge',body:row.mode+'. Tap to start your game.',tag:'duel-'+id,duel:room})
   }else if(m.do==='go'){
     if(!mine?.room||mine.id!==m.id)return this.spread()
     this.sql.exec('UPDATE duels SET going=1 WHERE id=?',mine.id)
   }else if(m.do==='leave'){
     const row=this.one('SELECT * FROM duels WHERE id=?',text(m.id,10))
     // The challenge stays up when the other one changes their mind.
     if(row?.taker===me.who&&!row.going)this.sql.exec('UPDATE duels SET taker=NULL,guest=NULL,room=NULL,until=? WHERE id=?',now+lasts,row.id)
     else if(row&&[row.who,row.taker].includes(me.who))this.sql.exec('DELETE FROM duels WHERE id=?',row.id)
     else return
   }else return
   this.spread()
 },
 present(except){
   return new Set(this.ctx.getWebSockets().filter(o=>o!==except&&o.readyState===1).map(o=>o.deserializeAttachment()).filter(o=>o&&!o.watch).map(o=>o.who))
 },
 // Tells one phone, or all of them, which challenges are up. One is only up while
 // its owner has the game open or can get a notification.
 spread(only,except){
   const now=Date.now(),here=this.present(except)
   this.sql.exec('DELETE FROM duels WHERE until<=?',now)
   const rows=this.all('SELECT * FROM duels ORDER BY until DESC')
   const open=rows.filter(r=>!r.taker&&(here.has(r.who)||r.member&&this.one('SELECT 1 FROM buzzers WHERE member=?',r.member)))
   for(const ws of only?[only]:this.ctx.getWebSockets()){
     const me=ws.deserializeAttachment()
     if(ws===except||!me?.who||me.watch)continue
     const pals=open.length?this.pals(me.id):new Set(),own=rows.find(r=>r.who===me.who&&!r.going),taken=rows.find(r=>r.room&&(r.taker===me.who||r.going&&r.who===me.who))
     const brief=r=>({id:r.id,mode:r.mode,left:r.until-now})
     this.post(ws,{type:'duels',
       list:open.filter(r=>r.who!==me.who).map(r=>({...brief(r),...shown(r.player),pal:!!r.member&&pals.has(r.member)})).sort((a,b)=>b.pal-a.pal).slice(0,most),
       mine:own?{...brief(own),...own.room?{room:own.room,guest:shown(own.guest)}:{}}:null,
       taken:taken?{...brief(taken),room:taken.room,...shown(taken.who===me.who?taken.guest:taken.player)}:null})
   }
 },
 // Coming and going matters to the others only for someone with a challenge up.
 arrived(ws,me){this.spread(this.one('SELECT 1 FROM duels WHERE who=?',me.who)?undefined:ws)},
 departed(ws,me){if(me?.who&&this.one('SELECT 1 FROM duels WHERE who=? AND taker IS NULL',me.who))this.spread(undefined,ws)}
}
