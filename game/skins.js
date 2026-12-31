// Ball skins. They only change how a ball looks. Each `paint` takes a point on
// a unit sphere, with z toward the bowler and y up, and returns its color.
// `plain` balls have no finger holes, so nothing cuts through a face.
import {tau,mix,step,hash,noise,cloud} from './noise.js'
import {designs} from './designs.js'

// A point `up` degrees above the front of the ball, and the angle to it.
const facing=up=>[0,Math.sin(up*Math.PI/180),Math.cos(up*Math.PI/180)]
const angle=([a,b,c],x,y,z)=>Math.acos(Math.min(1,a*x+b*y+c*z))*180/Math.PI
const eye=facing(14),badge=facing(54),face=facing(20)
const black=[18,14,24],white=[250,248,242]

export const skins=[
 {name:'Violet',color:'#9955ff',shine:132,paint(x,y,z){
   x*=6;y*=6;z*=6
   const n=x+.7*y+2*Math.sin(y+z*.6)+.4*Math.sin(y*3-x+z)+Math.sin(x*5+z)*.12
   const t=.5+.5*Math.sin(n*2),k=Math.pow(.5+.5*Math.cos(5*n),4)
   return [47+t*94+k*54,6+t*11+k*52,99+t*156]
 }},
 {name:'Galaxy',color:'#3f6bff',shine:110,paint(x,y,z){
   const gas=cloud(x*2.2+3,y*2.2,z*2.2),pink=step(.45,.75,cloud(x*2.6+9,y*2.6+4,z*2.6))
   const star=hash(Math.floor(x*38+99),Math.floor(y*38+99),Math.floor(z*38+99))
   if(star>.988)return [235,242,255]
   return mix(mix([10,9,38],[46,84,214],step(.38,.72,gas)),[232,70,190],pink*.75)
 }},
 {name:'Lava',color:'#ff6a1f',shine:40,paint(x,y,z){
   const crack=Math.abs(cloud(x*2.7+5,y*2.7,z*2.7)-.47)*2
   return crack<.05?mix([255,236,130],[255,120,20],crack/.05):mix([255,86,10],[38,20,24],step(.05,.17,crack))
 }},
 {name:'Ocean',color:'#19b8d6',shine:140,paint(x,y,z){
   const n=y*5+2.6*cloud(x*2+2,y*2,z*2)*3,wave=.5+.5*Math.sin(n*2.2),foam=Math.pow(.5+.5*Math.sin(n*2.2+.7),14)
   return mix(mix([6,62,134],[28,196,214],wave),white,foam*.85)
 }},
 {name:'Gold',color:'#ffc53d',shine:220,metal:.6,gloss:0xfff0b0,paint(x,y,z){
   const n=noise(x*3+4,y*46,z*3)
   return mix([196,128,22],[255,206,84],.35+.5*n+.2*y)
 }},
 {name:'Disco',color:'#c9d6ee',shine:200,metal:.6,gloss:0xffffff,paint(x,y,z){
   const row=Math.asin(y)/Math.PI*18+9,ring=Math.max(4,Math.round(36*Math.sqrt(1-y*y))),col=(Math.atan2(x,z)/tau+.5)*ring
   const a=row%1,b=col%1
   if(a<.09||b<.09)return [52,56,78]
   const n=hash(Math.floor(row),Math.floor(col),5),tint=hash(Math.floor(col),Math.floor(row),9)
   const shade=90+165*n
   return tint>.82?[shade,shade*.62,shade*.95]:tint<.18?[shade*.6,shade*.92,shade]:[shade*.92,shade*.95,shade]
 }},
 {name:'8 Ball',color:'#23222b',shine:180,gloss:0xffffff,paint(x,y,z){
   const from=angle(badge,x,y,z)
   if(from>25)return [22,21,27]
   // Flatten the badge to draw the digit as two rings.
   const v=(y*badge[2]-z*badge[1])*60,u=x*60
   const top=Math.hypot(u,(v-5.200)*1.05),low=Math.hypot(u,(v+4.600)*1)
   return top<6.200&&top>2.600||low<7.200&&low>3.100?[22,21,27]:white
 }},
 {name:'Candy',color:'#ff4d6d',shine:150,paint(x,y,z){
   const twist=Math.sin(Math.atan2(x,z)*5+y*5.500)
   return mix([238,38,72],[255,250,246],step(-.09,.09,twist))
 }},
 {name:'Melon',color:'#3fae49',shine:70,paint(x,y,z){
   const a=Math.atan2(x,z)*9+(noise(x*7,y*9,z*7)-.5)*3.400
   return mix([22,82,38],[112,190,74],step(-.35,.35,Math.sin(a)+(noise(x*20,y*20,z*20)-.5)*.5))
 }},
 {name:'Eyeball',color:'#7fd4ff',shine:190,gloss:0xffffff,paint(x,y,z){
   const from=angle(eye,x,y,z)
   if(from<24)return [10,9,14]
   if(from<46){
     const ray=noise(Math.atan2(x,y*eye[2]-z*eye[1])*14+50,from*.12,1)
     return from>43?[12,58,96]:mix([28,128,190],[150,232,255],ray*step(46,26,from)+.15)
   }
   const vein=Math.abs(cloud(x*3+2,y*3+7,z*3)-.47)
   return mix([222,60,66],[248,244,240],step(0,.022,vein)*.7+.3)
 }},
 {name:'Smiley',color:'#ffd93b',shine:120,paint(x,y,z){
   const v=(y*face[2]-z*face[1]),u=x,r=Math.hypot(u,v+.02)
   const mouth=x*0+angle(face,x,y,z)<60&&v<-.12&&r>.5&&r<.61
   const cheek=Math.hypot(Math.abs(u)-.56,v+.1)
   return mouth?[70,36,16]:cheek<.11&&z>0?[255,150,84]:[255,214,48]
 }},
 {name:'Tiger',color:'#ff9d2e',shine:80,paint(x,y,z){
   const n=Math.sin(y*13+cloud(x*2.300+1,y*2,z*2.300)*11)
   return mix(black,mix([255,140,26],[255,196,92],.5+.5*y),step(-.45,-.2,n))
 }},
 {name:'Mike',plain:true,color:'#a6d647',glass:'#cdffed',core:.935,shine:95,paint(x,y,z){
   // Wrap the photographed design around the resin core.
   const lime=mix([57,142,61],[205,235,85],.5+.45*z-.06*y)
   const u=Math.atan2(x,z),v=Math.asin(Math.max(-1,Math.min(y,1)))
   const d=Math.acos(Math.min(1,y*Math.sin(.57)+z*Math.cos(.57)))
   if(d<.71){
     const ray=Math.atan2(y-.54,x)
     if(Math.hypot(x-.095,y-.64)<.046&&z>0)return white
     if(d<.171)return [14,24,35]
     if(d<.32){
       const streak=.5+.19*Math.sin(43*ray)+.12*Math.sin(93*ray+8*d)
       return mix([8,37,55],[35,210,220],streak*step(.32,.27,d))
     }
     if(d<.335)return [17,61,64]
     if(d<.638)return mix(white,[168,183,155],step(.48,.65,d))
     return mix([43,99,39],lime,step(.648,.708,d))
   }
   const top=-.245+.12*u*u,low=-.965+.81*u*u
   if(Math.abs(u)<1.05&&v<top+.05&&v>low-.072){
     if(v>top||v<low)return mix(lime,[24,60,29],.55)
     const tooth=Math.sqrt(Math.max(0,1-((u/.243)-Math.round(u/.243))**2*4))
     const bottom=Math.sqrt(Math.max(0,1-Math.sin(12*u)**2))
     if(v<top-.024&&v>top-.064-.104*tooth||v<low+.12*bottom&&Math.abs(u)<.73)return [255,242,198]
     return v<-.831+.08*Math.cos(6*u)?[192,78,69]:[48,16,31]
   }
   return lime
 }},
 {name:'Crystal',color:'#9aebff',shine:210,glass:'#98edff',paint(x,y,z){
   return mix([16,110,199],white,Math.abs(Math.sin(Math.atan2(z,x)*5+4*y)))
 }},
 {name:'Sunburst',color:'#ffb540',shine:175,glass:'#ff9f65',paint(x,y,z){
   return Math.hypot(x,y)<.58+.25*Math.cos(5*Math.atan2(x,y))?[255,225,47]:[231,54,18]
 }},
 {name:'Jade',color:'#4bf691',shine:165,glass:'#a1ffcc',paint(x,y,z){
   return mix([2,67,62],[96,255,153],.5+.5*Math.sin(y*14+cloud(x*3,y,z*3)*9))
 }},
 {name:'Comet',color:'#ff62cd',shine:170,paint(x,y,z){
   const a=3*Math.atan2(z,x)+8*y
   return mix([35,9,88],mix([245,34,181],[67,255,243],.5+.5*Math.sin(a)),step(-.4,.4,Math.cos(a)))
 }},
 {name:'Racing',color:'#fa2940',shine:150,paint(x,y,z){
   const u=Math.abs(y+.23*x)
   if(u>.33)return u<.39?white:[224,12,43]
   return (Math.floor((Math.atan2(z,x)/tau+1)*24)+Math.floor((y+.23*x)*6))%2?white:black
 }},
 {name:'Pearl',color:'#f5dae8',shine:210,paint(x,y,z){
   const u=cloud(x*3,y*3,z*3)*8
   return [0,2,4].map(k=>207+47*Math.sin(u+k))
 }},
 {name:'Zenith',color:'#73ffce',shine:170,paint(x,y,z){
   const d=Math.abs(y-.36*Math.sin(4*x+z*2))
   return mix([11,15,60],mix([82,255,187],[185,53,255],step(-1,1,x)),Math.exp(-6*d))
 }},
 ...designs,
 // Prizes for a streak of days, which are never sold, dealt to bots or put on the rack.
 // They stay at the end of the list. unlocks.js says how many days each takes.
 {name:'Supernova',color:'#ffb347',shine:190,streak:true,gloss:0xfff0c0,paint(x,y,z){
   // A white core that has blown out in torn shells of fire and blue gas.
   const d=angle(face,x,y,z)/180,n=cloud(x*3+4,y*3,z*3),r=d+.2*(n-.5)
   const ray=Math.pow(.5+.5*Math.sin(Math.atan2(x,y*face[2]-z*face[1])*11+n*9),3)
   const shell=mix([255,250,226],mix([255,184,46],mix([240,42,112],[44,20,120],step(.34,.62,r)),step(.13,.36,r)),step(.03,.14,r))
   const lit=mix(shell,[255,236,170],.55*ray*(1-step(.2,.5,r))),rim=Math.exp(-(((r-.5)/.035)**2))
   if(r>.55&&hash(Math.floor(x*34+99),Math.floor(y*34+99),Math.floor(z*34+99))>.985)return white
   return mix(lit,[96,232,255],.8*rim)
 }},
 {name:'Black Hole',color:'#ff8a2b',shine:210,streak:true,plain:true,gloss:0xffe2b0,paint(x,y,z){
   // Nothing in the middle, light bent around it and a disk that falls in.
   const u=x,v=y*face[2]-z*face[1],w=y*face[1]+z*face[2],r=w>0?Math.hypot(u,v):2-Math.hypot(u,v)
   const star=hash(Math.floor(x*36+99),Math.floor(y*36+99),Math.floor(z*36+99))>.987
   const sky=star&&r>.8?[226,232,255]:mix([7,5,20],[52,22,88],step(.5,.8,cloud(x*2+6,y*2,z*2)))
   const band=Math.exp(-(((v+.1*u)/(.045+.05*r))**2))*(w>0?step(1,.7,r):0)*(r>.37||v<0?1:0)
   const ring=Math.exp(-(((r-.43)/.05)**2)),swirl=.93+.07*Math.sin(r*30+3*Math.atan2(v,u))
   const heat=Math.min(1,band*swirl+ring)
   if(r<.38&&band<.12)return [2,1,5]
   return mix(sky,mix([255,92,16],[255,242,206],step(.45,1,heat)),heat)
 }}
]
// How many of them anyone can come by. The prizes for a streak come after these.
export const common=skins.filter(s=>!s.streak).length
// Finger holes as x and y offsets and a radius, on a ball of radius .185.
export const holes=[[-.04,.058,.017],[.024,.066,.017],[.013,-.022,.023]]

// Equirectangular texture for the 3D ball. Fills some of the rows of `data`.
export function skinRows(data,w,h,{paint},from,to){
 for(let i=from*w;i<Math.min(h,to)*w;i++){
   const a=(i%w+.5)/w*tau,b=(Math.floor(i/w)+.5)/h*Math.PI
   data.set([...paint(-Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)),255],i*4)
 }
}
// A small map of a skin, painted once and shared by every view of the alley. With
// a deadline it paints what it can, and there is nothing to show until it is done.
const flats=[]
export function small(i,until=Infinity){
 const f=flats[i]??={row:0,data:new Uint8ClampedArray(256*128*4)}
 while(f.row<128){
   if(performance.now()>until)return
   skinRows(f.data,256,128,skins[i],f.row,f.row+4);f.row+=4
 }
 if(!f.canvas){
   f.canvas=document.createElement('canvas');f.canvas.width=256;f.canvas.height=128
   f.canvas.getContext('2d').putImageData(new ImageData(f.data,256,128),0,0);f.data=null
 }
 return f.canvas
}
// Paints a bigger map in the same way and hands it over when it is done.
export async function sharpen(i,w,done){
 const h=w/2,data=new Uint8ClampedArray(w*h*4)
 for(let row=0;row<h;){
   const until=performance.now()+6
   while(row<h&&performance.now()<until){skinRows(data,w,h,skins[i],row,row+2);row+=2}
   await new Promise(next=>setTimeout(next,9))
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 canvas.getContext('2d').putImageData(new ImageData(data,w,h),0,0);done(canvas)
}
// Paints them all a little at a time, so that nothing stalls.
let warming
export const warm=()=>warming??=(async()=>{
 for(const i of skins.keys())while(!small(i,performance.now()+7))await new Promise(next=>setTimeout(next,9))
})()
// How far along a ray the shape inside the resin is, or nothing if it misses.
function reach(solid,x,y,z,dx,dy,dz,most){
 for(let t=0,i=0;i<48&&t<most;i++){
   const d=solid(x+dx*t,y+dy*t,z+dz*t)
   if(d<.004)return t
   t+=d*.85
 }
}
// Which way the surface faces, and how much light gets to it.
export function lay(solid,x,y,z){
 const e=.006,at=solid(x,y,z),n=[solid(x+e,y,z)-at,solid(x,y+e,z)-at,solid(x,y,z+e)-at],l=Math.hypot(...n)||1
 let open=1
 for(let i=0;i<3;i++){n[i]/=l}
 for(const h of [.04,.09,.17])open-=Math.max(0,h-solid(x+n[0]*h,y+n[1]*h,z+n[2]*h))*(.1/h+1.1)
 return {n,open:Math.max(.08,Math.min(1,open))}
}
// The shape as seen from the middle of the ball, for wrapping a mesh around it.
export function outline(solid,x,y,z){
 return .95-(reach(solid,x*.95,y*.95,z*.95,-x,-y,-z,.83)??.83)
}
// A shaded picture of the ball as the bowler sees it.
export function shoot(data,size,skin){
 const {paint,shine,glass,solid,plain,back}=skin,cos=Math.cos(.44),sin=Math.sin(.44)
 const resin=solid&&[0,2,4].map(k=>parseInt((back??glass).slice(1+k,3+k),16))
 for(let j=0;j<size*size;j++){
   const x=(j%size+.5)/size*2-1,up=1-(Math.floor(j/size)+.5)/size*2,r=Math.hypot(x,up)
   if(r>=1)continue
   const out=Math.sqrt(1-r*r),y=up*cos+out*sin,z=out*cos-up*sin,core=skin.core??.69
   let inside=glass&&!solid&&r<core,color,face=.68
   let light=Math.max(0,-.45*x+.6*up+.66*out);const spot=Math.pow(light,shine*.35)*190
   if(solid){
     const t=reach(solid,x,y,z,0,-sin,-cos,2*out)
     if(t!==undefined){
       const p=[x,y-sin*t,z-cos*t],l=Math.hypot(...p),{n,open}=lay(solid,...p)
       light=skin.glow?1:open*(.25+.95*Math.max(0,-.45*n[0]+.6*(n[1]*cos-n[2]*sin)+.66*(n[1]*sin+n[2]*cos)));face=skin.glow?.7:.06;inside=true
       color=paint(p[0]/l,p[1]/l,p[2]/l,...p)
     }
   }else if(inside)color=paint(x/core,up/core,Math.sqrt(1-(r/core)**2))
   color??=glass?resin??[174,228,255]:paint(x,y,z)
   const hole=!plain&&z>0&&holes.some(([a,b,s])=>Math.hypot(x*.185-a,y*.185-b)<s)
   if(hole)color=black
   const shade=inside?solid?face+light:face+.4*light:.38+.72*light-.25*Math.pow(r,6)
   data.set([...color.map(v=>v*shade+spot),(glass&&!back&&!inside&&!hole?75+165*r**8:255)*Math.min(1,(1-r)*size/2.500)],j*4)
 }
}
// The lightning of the plasma ball, drawn over its picture.
function strike(c,size,bolts){
 const cos=Math.cos(.44),sin=Math.sin(.44),at=([x,y,z])=>[(1+x)*size/2,(1-y*cos+z*sin)*size/2]
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round'
 for(const run of bolts)for(const [wide,color] of [[.05,t=>`rgba(${90+130*t},50,${255-90*t},.13)`],[.011,t=>`rgba(${150+105*t},${130-50*t},255,.75)`]])for(let i=1;i<run.length;i++){
   const a=run[i-1],b=run[i];if(b.p[1]*sin+b.p[2]*cos<-.5)continue
   c.strokeStyle=color(b.t);c.lineWidth=size*wide*b.size;c.beginPath();c.moveTo(...at(a.p));c.lineTo(...at(b.p));c.stroke()
 }
 c.restore()
}
const pictures=new Map()
export function picture(i,size=96){
 const key=i+'/'+size
 if(pictures.has(key))return pictures.get(key)
 // The busy designs take a while, so a large picture is a smaller one enlarged.
 if(size>340&&designs.includes(skins[i])){
   const big=document.createElement('canvas');big.width=big.height=size
   const c=big.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(picture(i,340),0,0,size,size);pictures.set(key,big)
   return big
 }
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d'),img=c.createImageData(size,size)
 shoot(img.data,size,skins[i])
 c.putImageData(img,0,0)
 if(skins[i].bolts)strike(c,size,skins[i].bolts())
 pictures.set(key,canvas)
 return canvas
}
const urls=[]
export const pictureReady=i=>!!urls[i]
export const pictureUrl=i=>'url('+(urls[i]??=picture(i,144).toDataURL())+')'
