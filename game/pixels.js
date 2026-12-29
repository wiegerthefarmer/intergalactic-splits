// Small drawing tools for the arcade screens: a pixel font and pixel pictures.
const glyphs={A:'0E11111F111111',B:'1E11111E11111E',C:'0E11101010110E',D:'1E11111111111E',E:'1F10101E10101F',F:'1F10101E101010',G:'0E11101711110F',H:'1111111F111111',I:'0E04040404040E',J:'0702020202120C',K:'11121418141211',L:'1010101010101F',M:'111B1515111111',N:'11191513111111',O:'0E11111111110E',P:'1E11111E101010',Q:'0E11111115120D',R:'1E11111E141211',S:'0F10100E01011E',T:'1F040404040404',U:'1111111111110E',V:'11111111110A04',W:'11111115151B11',X:'11110A040A1111',Y:'11110A04040404',Z:'1F01020408101F',
 0:'0E11131519110E',1:'040C040404040E',2:'0E11010608101F',3:'1F02040201110E',4:'02060A121F0202',5:'1F101E0101110E',6:'0608101E11110E',7:'1F010204080808',8:'0E11110E11110E',9:'0E11110F01020C','!':'04040404040004','?':'0E110106040004','.':'00000000000C0C',',':'00000000060408',':':'000C0C000C0C00','-':'0000000E000000','+':'0004041F040400','/':'01010204081010','’':'0C040800000000','%':'18190204081303','*':'000A041F0A0000','>':'08040201020408','<':'02040810080402'}
const bits={};for(const c in glyphs)bits[c]=Array.from({length:7},(_,i)=>parseInt(glyphs[c].slice(i*2,i*2+2),16))
const kept=new Map()
function letters(text,color,size){
 const key=text+color+size;let art=kept.get(key)
 if(!art){
   art=document.createElement('canvas');art.width=Math.max(1,text.length*6*size);art.height=8*size;const c=art.getContext('2d');c.fillStyle=color
   ;[...text].forEach((ch,i)=>bits[ch]?.forEach((row,y)=>{for(let x=0;x<5;x++)if(row>>(4-x)&1)c.fillRect((i*6+x)*size,y*size,size,size)}))
   if(kept.size>400)kept.clear();kept.set(key,art)
 }
 return art
}
// x is the left edge, the middle or the right edge, depending on `align`.
export function print(c,text,x,y,color='#fff',{size=1,align=0}={}){
 text=String(text).toUpperCase();const art=letters(text,color,size),w=(text.length*6-1)*size
 c.drawImage(art,Math.round(x-(align===0?0:align===1?w/2:w)),Math.round(y))
}
// Rows of characters, each a color in `ink`. Anything else is clear.
export function sprite(rows,ink){
 const art=document.createElement('canvas');art.width=Math.max(...rows.map(r=>r.length));art.height=rows.length;const c=art.getContext('2d')
 rows.forEach((row,y)=>[...row].forEach((ch,x)=>{if(ink[ch]){c.fillStyle=ink[ch];c.fillRect(x,y,1,1)}}))
 return art
}
export const stamp=(c,art,x,y,flip)=>{
 if(!flip){c.drawImage(art,Math.round(x-art.width/2),Math.round(y-art.height/2));return}
 c.save();c.translate(Math.round(x),Math.round(y));c.scale(-1,1);c.drawImage(art,-Math.floor(art.width/2),-Math.floor(art.height/2));c.restore()
}
export const pinArt=(body='#fff',stripe='#ff2b57',edge='#c9c3e6')=>sprite(['...ww...','..wwwe..','..wwwe..','...rr...','..wwwe..','..rrrr..','.wwwwwe.','wwwwwwwe','wwwwwwwe','wwwwwwwe','wwwwwwwe','.wwwwwe.','.wwwwwe.','..wwwe..'],{w:body,r:stripe,e:edge})
export const ballArt=(color,light='#fff')=>sprite(['..bbbb..','.blbbbb.','bllbbxbb','blbbbbbb','bbbbbbxb','bbbbxbbb','.bbbbbb.','..bbbb..'],{b:color,l:light,x:'#0007'})
// Little squares that fly apart.
export function sparks(){
 let list=[]
 return {
   burst(x,y,color,n=10,force=60){for(let i=0;i<n;i++){const a=Math.random()*6.28,v=force*(.3+Math.random());list.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:.35+Math.random()*.4,color})}},
   step(dt,pull=60){for(const p of list){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=pull*dt;p.t-=dt}list=list.filter(p=>p.t>0)},
   draw(c,size=2){for(const p of list){c.fillStyle=p.color;c.fillRect(Math.round(p.x),Math.round(p.y),size,size)}}
 }
}
