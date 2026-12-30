import jsQR from 'jsqr'

// Only extract an invite. Never navigate to a scanned URL.
function invite(text){
 const short=/^(TV-)?([A-Z2-9]{5})$/i.exec(text.trim())
 if(short)return {code:short[2].toUpperCase(),role:short[1]?'remote':''}
 try{
   const url=new URL(text),code=url.searchParams.get('join')?.toUpperCase()
   if(!['https:','http:'].includes(url.protocol)||!code||!/^[A-Z2-9]{5}$/.test(code))return
   if(url.origin!==location.origin&&!(url.origin==='https://wiegerthefarmer.github.io'&&/^\/(intergalactic-splits|neon-lanes)\//.test(url.pathname)))return
   return {code,role:url.searchParams.has('remote')?'remote':''}
 }catch{}
}

export function joinPicker(join){
 const $=id=>document.getElementById(id)
 const dialog=$('joinGame'),video=$('finder'),scan=$('scan'),input=$('roomCode'),note=$('joinNote')
 const frame=document.createElement('canvas'),ctx=frame.getContext('2d',{willReadFrequently:true})
 frame.width=frame.height=480
 let request=0,timer
 function stop(){
   request++;clearTimeout(timer)
   video.srcObject?.getTracks().forEach(track=>track.stop())
   video.srcObject=null;video.hidden=true
   scan.textContent='Scan QR code'
 }
 function submit(value){
   const ticket=invite(value)
   if(!ticket){
     note.textContent='Use an Intergalactic Splits QR code, room code or invite link.'
     return
   }
   stop();dialog.close();join(ticket)
 }
 function read(id){
   if(id!==request||!dialog.open)return
   if(video.readyState>=2){
     const w=video.videoWidth,h=video.videoHeight,s=Math.min(w,h)
     ctx.drawImage(video,(w-s)/2,(h-s)/2,s,s,0,0,480,480)
     const result=jsQR(ctx.getImageData(0,0,480,480).data,480,480,{inversionAttempts:'dontInvert'})
     if(result){
       submit(result.data)
       if(!dialog.open)return
     }
   }
   timer=setTimeout(()=>read(id),180)
 }
 scan.onclick=async()=>{
   if(!video.hidden){stop();note.textContent='';return}
   const id=++request
   video.hidden=false;scan.textContent='Stop camera'
   note.textContent='Center the QR code in the square.'
   try{
     const stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}})
     if(id!==request||!dialog.open){stream.getTracks().forEach(track=>track.stop());return}
     video.srcObject=stream
     await video.play()
     read(id)
   }catch{
     if(id!==request)return
     stop();note.textContent='Camera unavailable. Enter the room code below.'
   }
 }
 $('joinForm').onsubmit=e=>{e.preventDefault();submit(input.value)}
 $('cancelJoin').onclick=()=>dialog.close()
 dialog.onclose=stop
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&dialog.open){stop();note.textContent=''}})
 window.addEventListener('pagehide',stop)
 return paused=>{
   input.value='';note.textContent=''
   $('joinInfo').textContent=paused?'Your current game will be saved under Resume game.':'Scan the code on the TV or another player’s screen.'
   dialog.showModal();if(!$('scan').hidden)$('scan').focus({preventScroll:true})
 }
}
