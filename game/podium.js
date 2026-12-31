// The three lightboxes over the shop share one transparent wall texture.
import {neonWord} from './letters.js'
import {modes} from './modes.js'
import {headshot,portraitScale} from './fame.js'

const metals=[null,['#70480b','#c27416','#ffdf7f','#fff3c0'],['#525463','#74778a','#e7efff','#fff'],['#542917','#9d4823','#ffb87e','#ffe4c7']]
function fill(gradient,...colors){
 colors.forEach((color,i)=>gradient.addColorStop(i/(colors.length-1),color))
 return gradient
}
function disc(c,x,y,r,ink){
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=ink;c.fill()
}
function text(c,word,x,y,size,color,width){
 c.font='600 '+size+'px sign';c.fillStyle=color;c.fillText(word,x,y,width)
}
function tubes(c){
 neonWord(c,'Bowlers of the Week',750,54,57,'#ff2b98',634)
 for(const side of [-1,1]){
   c.save();c.translate(750+side*360,64);c.scale(side,1)
   c.lineCap='round';c.beginPath()
   for(let i=0;i<4;i++){c.moveTo(-23,0);c.lineTo(23,0);c.rotate(Math.PI/4)}
   c.rotate(Math.PI)
   for(const y of [-8,8]){c.moveTo(52,y);c.lineTo(290,y)}
   c.shadowColor='#ff880a'
   for(const [ink,width,blur] of [['#ff8115',6,19],['#ffc34a',5,8],['#fffbd9',3,0]]){
     c.lineWidth=width;c.strokeStyle=ink;c.shadowBlur=blur;c.stroke()
   }
   c.restore()
 }
}
function cabinet(c,mode){
 c.save()
 c.beginPath();c.roundRect(-236,130,472,353,13)
 c.shadowColor='#ffae4b';c.shadowBlur=14
 c.fillStyle=fill(c.createLinearGradient(0,130,0,483),'#a02731','#5f0d17');c.fill()
 c.shadowBlur=0;c.strokeStyle='#ffebc1';c.lineWidth=3;c.stroke()
 let count=0
 function bulb(x,y){
   const on=count++%3===0
   disc(c,x,y,9,'#542211')
   if(on){c.shadowColor='#fff195';c.shadowBlur=14}
   disc(c,x,y,7.8,fill(c.createRadialGradient(x-1,y-2,1,x,y,8),...(on?['#fff','#fff9ac','#f49125']:['#f8da96','#d3a65f','#985629'])))
   c.shadowBlur=0
 }
 for(const y of [144,469])for(let i=0;i<=18;i++)bulb((i-9)*24.7,y)
 for(const x of [-222,222])for(let i=1;i<13;i++)bulb(x,144+25*i)
 c.fillStyle=fill(c.createRadialGradient(0,300,68,0,300,254),'#fffdf0','#fbeec5','#e9cf92')
 c.fillRect(-210,156,420,301);c.strokeStyle='#4a1010';c.strokeRect(-210,156,420,301)
 c.fillStyle='#ceae77';c.fillRect(-208,204,416,2);c.fillStyle='#fff';c.fillRect(-208,206,416,2)
 text(c,mode.toUpperCase(),0,179,32,'#ad1325',256)
 for(const x of [-150,150]){
   c.beginPath()
   for(let i=0;i<10;i++){const angle=i*Math.PI/5,r=i%2?5.5:12;c.lineTo(x+Math.sin(angle)*r,179-Math.cos(angle)*r)}
   c.fill()
 }
 c.restore()
}
function portrait(c,slot,row,img){
 const place=row?.place??slot,[dark,shadow,light,shine]=metals[place]
 const half=slot===1?74:59,inner=half-9,diameter=inner*2
 c.save();c.translate([0,0,-141,141][slot],368)
 const metal=fill(c.createLinearGradient(-half,-half*2,half,0),shine,shadow,light,shadow,shine)
 c.shadowColor='#44122177';c.shadowBlur=6;c.shadowOffsetY=3
 c.fillStyle=metal;c.fillRect(-half,-2*half,half*2,half*2)
 c.shadowColor='transparent';c.strokeStyle=dark;c.lineWidth=2;c.strokeRect(-half,-2*half,half*2,half*2)
 c.fillStyle=dark;c.fillRect(-inner-3,-half-inner-3,diameter+6,diameter+6)
 c.fillStyle='#fff9e4';c.fillRect(-inner-2,-half-inner-2,diameter+4,diameter+4)
 c.save();c.beginPath();c.rect(-inner,-half-inner,diameter,diameter);c.clip()
 c.fillStyle=fill(c.createRadialGradient(0,-half*.7,0,0,-half*.7,half*1.3),'#9977ec','#462971','#251835');c.fill()
 if(img){
   const size=diameter*portraitScale(row.look)
   c.drawImage(img,-size/2,-9-size,size,size)
 }else text(c,row?row.name.charAt(0).toUpperCase():'?',0,-half,50,'#fff4cb',diameter)
 c.restore()
 disc(c,0,0,18,dark);disc(c,0,0,16,fill(c.createLinearGradient(0,-16,0,16),shine,light,shadow))
 text(c,place,0,0,23,'#261617',26)
 text(c,row?row.name.toUpperCase():'—',0,33,slot===1?28:25,'#21191c',132)
 if(row)text(c,row.best,0,65,30,'#b40920',130)
 c.restore()
}
function draw(canvas,rows,photos){
 const c=canvas.getContext('2d'),scale=canvas.width/1500
 c.clearRect(0,0,canvas.width,canvas.height);c.save();c.scale(scale,scale)
 c.textAlign='center';c.textBaseline='middle'
 tubes(c)
 modes.forEach(({name},i)=>{
   c.save();c.translate(254+496*i,0)
   cabinet(c,name)
   if(!rows[i].length)text(c,'OPEN FOR CHALLENGERS',0,330,32,'#79532f',382)
   else for(let j=0;j<3;j++)portrait(c,j+1,rows[i][j],photos[i][j])
   c.restore()
 })
 c.restore()
}
// Only three frames fit in each cabinet. The Weekly tab lists every tied winner.
export function podium(map){
 let last=''
 return async boards=>{
   const rows=modes.map((_,i)=>boards[i]?.previous?.slice(0,3)??[])
   const key=JSON.stringify(rows)
   if(key===last)return
   last=key
   const photos=rows.map(()=>[])
   for(const [i,winners] of rows.entries())for(const [j,row] of winners.entries()){
     await new Promise(done=>setTimeout(done,20))
     if(key!==last)return
     const url=headshot(row.look)
     if(url){
       const img=new Image();img.src=url
       try{await img.decode();photos[i][j]=img}catch{}
     }
   }
   if(key!==last)return
   draw(map.image,rows,photos);map.needsUpdate=true
 }
}
