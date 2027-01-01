// Shows what players wrote under Settings, Send feedback. Only the key set with
// `npx wrangler secret put FEEDBACK_KEY` in server/ opens it:  FEEDBACK_KEY=… node tools/feedback.mjs
const reply=await fetch('https://neon-lanes-rooms.aaron-visser.workers.dev/feedback/read',{method:'POST',headers:{Origin:'http://localhost'},body:JSON.stringify({key:process.env.FEEDBACK_KEY??''})})
if(!reply.ok)throw Error(reply.status===403?'The key is wrong, or none has been set yet.':'The server says '+reply.status)
const notes=await reply.json()
if(!notes.length)console.log('Nobody has written anything yet.')
// Strangers wrote this, so nothing in it may steer the terminal.
for(const {at,text,about} of notes)console.log([new Date(at).toLocaleString(),text,about].join('\n').replace(/[^\P{C}\n]/gu,'')+'\n')
