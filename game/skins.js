// Ball skins. They only change how a ball looks. Each `paint` takes a point on
// a unit sphere, with z toward the bowler and y up, and returns its color.
const tau=Math.PI*2
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
const step=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
function hash(x,y,z){
 let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0
 n=Math.imul(n^n>>>13,1103515245)
 return ((n^n>>>16)>>>0)/4294967296
}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k)
 const line=(b,c)=>{const p=hash(i,j+b,k+c);return p+(hash(i+1,j+b,k+c)-p)*u}
 const plane=c=>{const p=line(0,c);return p+(line(1,c)-p)*v}
 const p=plane(0);return p+(plane(1)-p)*w
}
function cloud(x,y,z){
 let sum=0
 for(let i=0,a=.5,f=1;i<4;i++,a/=2,f*=2.03)sum+=a*noise(x*f+i*7,y*f+i*3,z*f)
 return sum
}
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
 {name:'Gold',color:'#ffc53d',shine:220,gloss:0xfff0b0,paint(x,y,z){
   const n=noise(x*3+4,y*46,z*3)
   return mix([196,128,22],[255,206,84],.35+.5*n+.2*y)
 }},
 {name:'Disco',color:'#c9d6ee',shine:200,gloss:0xffffff,paint(x,y,z){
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
 }}
]
// Finger holes as x and y offsets and a radius, on a ball of radius .185.
export const holes=[[-.04,.058,.017],[.024,.066,.017],[.013,-.022,.023]]

// Equirectangular texture for the 3D ball.
export function paintSkin(c,w,h,{paint}){
 const img=c.createImageData(w,h)
 for(let i=0;i<w*h;i++){
   const a=(i%w+.5)/w*tau,b=(Math.floor(i/w)+.5)/h*Math.PI
   img.data.set([...paint(-Math.cos(a)*Math.sin(b),Math.cos(b),Math.sin(a)*Math.sin(b)),255],i*4)
 }
 c.putImageData(img,0,0)
}
// A shaded picture of the ball as the bowler sees it.
const pictures=new Map()
export function picture(i,size=96){
 const key=i+'/'+size
 if(pictures.has(key))return pictures.get(key)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=size
 const c=canvas.getContext('2d'),img=c.createImageData(size,size),{paint,shine}=skins[i]
 const cos=Math.cos(.44),sin=Math.sin(.44)
 for(let j=0;j<size*size;j++){
   const x=(j%size+.5)/size*2-1,up=1-(Math.floor(j/size)+.5)/size*2,r=Math.hypot(x,up)
   if(r>=1)continue
   const out=Math.sqrt(1-r*r),y=up*cos+out*sin,z=out*cos-up*sin
   let color=paint(x,y,z)
   if(z>0&&holes.some(([a,b,s])=>Math.hypot(x*.185-a,y*.185-b)<s))color=black
   const light=Math.max(0,-.45*x+.6*up+.66*out),spot=Math.pow(light,shine*.35)*190
   const shade=.38+.72*light-.25*Math.pow(r,6)
   img.data.set([...color.map(v=>v*shade+spot),255*Math.min(1,(1-r)*size/2.500)],j*4)
 }
 c.putImageData(img,0,0)
 pictures.set(key,canvas)
 return canvas
}
