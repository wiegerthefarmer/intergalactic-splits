// Shows how far games get, from the anonymous daily counts. Run with: node tools/counts.mjs
import {steps} from '../game/counts.js'
const reply=await fetch('https://neon-lanes-rooms.aaron-visser.workers.dev/counts/read',{method:'POST',headers:{Origin:'http://localhost'}})
if(!reply.ok)throw Error('The server says '+reply.status+(reply.status===404||reply.status===400?'. Deploy it first: npx wrangler deploy in server/':''))
const rows=await reply.json()
function table(title,key){
 const lines={}
 for(const r of rows){const line=lines[key(r)]??=Object.fromEntries(steps.map(s=>[s,0]));line[r.step]+=r.n}
 for(const line of Object.values(lines))line.finished=line.start?Math.round(line.finish/line.start*100)+'%':''
 console.log('\n'+title);console.table(lines)
}
if(!rows.length)console.log('Nothing has been counted yet.')
else{table('By day (UTC)',r=>r.day);table('By mode',r=>r.mode);table('By way of playing',r=>r.kind)}
