// "Send feedback" in the settings: a few words from a player to whoever makes the game. It is
// anonymous, and nobody else can read it. tools/feedback.mjs shows what came in.
export const longest=1000
const $=s=>document.querySelector(s),server='https://neon-lanes-rooms.aaron-visser.workers.dev'
const published=location.origin==='https://wiegerthefarmer.github.io'
// What helps to find a fault. It is shown to the player before anything is sent.
const device=()=>[navigator.userAgent,innerWidth+'×'+innerHeight+' at '+devicePixelRatio,document.querySelector('meta[name=game-build]')?.content].filter(Boolean).join(' · ').slice(0,300)
const box=$('#feedback'),words=$('#feedbackText'),note=$('#feedbackNote'),send=$('#feedbackSend'),extra=$('#feedbackDevice')
words.maxLength=longest
const say=text=>{note.textContent=text}
words.oninput=()=>{send.disabled=!words.value.trim()}
$('#feedbackOpen').onclick=()=>{
 say('It goes to the maker of the game. Please leave out names and contact details.')
 $('#feedbackAbout').textContent=device();send.disabled=!words.value.trim();box.showModal();words.focus()
}
$('#feedbackClose').onclick=()=>box.close()
send.onclick=async()=>{
 const text=words.value.trim();if(!text)return
 if(!published){say('This is a test copy, so nothing was sent.');return}
 send.disabled=true;say('Sending…')
 try{
   const reply=await fetch(server+'/feedback',{method:'POST',body:JSON.stringify({text,...extra.checked?{about:device()}:{}}),signal:AbortSignal.timeout?.(10000)})
   if(reply.status===429){say('That’s a lot of feedback for one day. Try again tomorrow.');return}
   if(!reply.ok)throw Error()
   words.value='';say('Thank you! Your note has arrived.')
 }catch{say('It could not be sent. Your words are still here, so try again later.');send.disabled=false}
}
