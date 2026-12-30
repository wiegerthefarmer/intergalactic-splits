import {portrait} from './stage.js'

const $=id=>document.getElementById(id)
const palettes=[['#24134f','#ed368e','#52f9ff'],['#042d46','#13b9bc','#fff187'],['#380d3d','#fc593e','#ffcd63']]
const poses=[null,'Flex','Disco','Air guitar','Robot']

// Compose at print resolution so the download is independent of screen size.
export function keepsakes(players,mode,alley,models,frames=10){
 const canvas=$('print'),dialog=$('postcard'),winners=players.filter(p=>p.winner)
 let photo=false,all=false,pose=0,scene=0,version=0,file
 $('keepsakes').hidden=false
 $('booth').hidden=!models||!winners.length
 $('card').onclick=()=>open(false)
 $('booth').onclick=()=>open(true)
 function open(booth){
   photo=booth;all=false
   $('printTitle').textContent=photo?'Photo booth':'Scorecard'
   $('studio').hidden=!photo
   $('group').hidden=winners.length===players.length
   dialog.showModal();paint()
 }
 $('closePrint').onclick=()=>dialog.close()
 $('pose').onclick=()=>{pose=(pose+1)%poses.length;paint()}
 $('scene').onclick=()=>{scene=(scene+1)%palettes.length;paint()}
 $('group').onclick=()=>{all=!all;paint()}
 $('savePrint').onclick=()=>{
   const a=document.createElement('a')
   a.download=file.name;a.href=URL.createObjectURL(file);a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 }
 $('sendPrint').onclick=async()=>{
   try{await navigator.share({files:[file],title:'Intergalactic Splits'})}
   catch(e){if(e.name!=='AbortError')$('printNote').textContent='Save the PNG to share it from your device.'}
 }
 async function paint(){
   const revision=++version,group=photo&&!all?winners:players
   $('group').textContent=all?winners.length>1?'Winners only':'Winner only':'Everyone'
   $('printNote').textContent=''
   $('savePrint').disabled=true;$('sendPrint').hidden=true
   const images=await Promise.all(group.map(async p=>{
     if(!models)return null
     const image=new Image()
     image.src=portrait(p.look,photo?{move:poses[pose]??p.look.move,view:'body',width:520,height:600}:{width:160,height:160})
     try{await image.decode();return image}catch{return null}
   }))
   if(revision!==version)return
   const w=canvas.width=1200,h=canvas.height=photo?850:222+group.length*182
   const c=canvas.getContext('2d'),[base,light,accent]=palettes[photo?scene:0]
   const bg=c.createLinearGradient(0,0,w,h)
   bg.addColorStop(0,base);bg.addColorStop(1,'#08061f')
   c.fillStyle=bg;c.fillRect(0,0,w,h)
   function type(text,x,y,size,color='#fff',align='left',width=w){
     c.fillStyle=color;c.textAlign=align;c.font=size+'px race, sans-serif';c.fillText(text,x,y,width)
   }
   c.save();c.transform(1,0,-.45,1,0,0)
   for(let i=0;i<3;i++){c.fillStyle=[light,accent,'#fff'][i];c.fillRect(804+i*34,0,19,143)}
   c.restore()
   type('INTERGALACTIC SPLITS',48,84,76,accent,'left',735)
   type([mode,alley].filter(Boolean).join('   /   ').toUpperCase(),52,129,31)
   type(photo?players.length===1?'TONIGHT’S BOWLER':all?'TEAM PHOTO':winners.length>1?'WINNERS':'WINNER':players.length===1?'FINAL SCORE':'FINAL SCORES',1150,120,44,'#ffcd68','right')
   if(photo){
     const glow=c.createRadialGradient(600,535,20,600,535,610)
     glow.addColorStop(0,light);glow.addColorStop(1,base)
     c.fillStyle=glow;c.fillRect(0,166,w,548)
     for(let i=0;i<96;i++){
       c.save();c.translate(i*311%1200,179+(i*149+i*i*31)%510);c.rotate(i)
       c.fillStyle=[accent,'#fff','#ffbb46'][i%3];c.fillRect(-3,-8,6,16);c.restore()
     }
   }else{
     for(let i=0;i<frames;i++)type(i+1,361+i*730/frames,185,25,accent,'center')
     type('TOTAL',1093,185,25,accent,'center')
   }
   group.forEach((p,i)=>{
     const color=p.winner?'#ffcf64':'#fff',image=images[i]
     if(photo){
       const width=Math.min(490,1120/group.length),x=600+width*(i-(group.length-1)/2)
       const size=Math.min(480,width*1.28)
       c.fillStyle='#10062e80';c.beginPath();c.ellipse(x,677,width*.4,22,0,0,7);c.fill()
       if(image)c.drawImage(image,x-size/2,707-size*600/520,size,size*600/520)
       type(p.name,x,779,48,color,'center',width-12)
       type(p.score+' PTS',x,822,30,accent,'center')
       return
     }
     const y=200+i*182
     c.fillStyle='#0d0b29';c.fillRect(32,y,1136,164)
     c.fillStyle=p.winner?light:base;c.fillRect(32,y,8,164)
     if(image)c.drawImage(image,48,y+20,112,112)
     type(p.name,164,y+81,35,color,'left',148)
     type(p.quit?'QUIT':p.winner&&players.length>1?'WINNER':'',165,y+114,23,accent)
     for(let j=0;j<frames;j++){
       const x=361+j*730/frames
       c.fillStyle=j%2?'#241e49':'#191736';c.fillRect(x-35,y+18,70,128)
       type(p.marks[j]??'',x,y+61,25,accent,'center',66)
       type(p.running[j]??'',x,y+119,39,'#fff','center',66)
     }
     type(p.score,1093,y+103,62,color,'center',126)
   })
   canvas.toBlob(blob=>{
     if(revision!==version)return
     if(!blob){$('printNote').textContent='Image could not be saved.';return}
     file=new File([blob],photo?'intergalactic-splits-photo.png':'intergalactic-splits-score.png',{type:'image/png'})
     $('savePrint').disabled=false
     $('sendPrint').hidden=!navigator.canShare?.({files:[file]})
   })
 }
}
