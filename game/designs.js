// The busier ball skins: faces, things cast in clear resin and a ball of yarn.
// skins.js explains `paint`. A skin with a `solid` has that shape inside the
// resin, given as the distance from a point to its surface. `bolts` are the
// lightning of the plasma ball, and `glow` means its heart shines by itself.
import {tau,mix,step,hash,noise,cloud} from './noise.js'

const {sin,cos,abs,min,max,hypot,atan2,acos,sqrt,floor,round,exp,PI}=Math
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
const unit=a=>{const l=hypot(...a);return a.map(v=>v/l)}
// Turns a point so that what is `up` degrees above the front comes to the front.
const tilt=up=>{const c=cos(up*PI/180),s=sin(up*PI/180);return (x,y,z)=>[x,y*c-z*s,y*s+z*c]}
// Every face looks at whoever holds the ball, which is a little from above.
const front=tilt(24)
// Ink inside a shape, where `d` is the distance to its edge.
const ink=(under,color,d,soft=.008)=>d>soft?under:mix(under,color,step(soft,-soft,d))
const oval=(u,v,a,b)=>(hypot(u/a,v/b)-1)*min(a,b)
const turned=(u,v,a)=>[u*cos(a)+v*sin(a),v*cos(a)-u*sin(a)]
const line=(u,v,a,b,c,d)=>{const t=max(0,min(1,((u-a)*(c-a)+(v-b)*(d-b))/((c-a)**2+(d-b)**2)));return hypot(u-a-t*(c-a),v-b-t*(d-b))}
const rainbow=h=>[0,1,2].map(k=>128+127*cos(tau*(h-k/3)))

// Distances for sculpting. `blend` melts two shapes together and `carve` cuts one out.
const blob=(x,y,z,a,b,c)=>{const k=hypot(x/a,y/b,z/c);return k<1e-6?-min(a,b,c):k*(k-1)/hypot(x/a/a,y/b/b,z/c/c)}
const bone=(x,y,z,[a,b,c],[d,e,f],r)=>{const t=max(0,min(1,((x-a)*(d-a)+(y-b)*(e-b)+(z-c)*(f-c))/((d-a)**2+(e-b)**2+(f-c)**2)));return hypot(x-a-t*(d-a),y-b-t*(e-b),z-c-t*(f-c))-r}
const blend=(a,b,k)=>{const h=max(0,k-abs(a-b))/k;return min(a,b)-h*h*k/4}
const carve=(a,b,k)=>-blend(-a,b,k)

// A row of teeth around the middle of the jaw. `down` is where they point.
function teeth(x,y,z,at,deep,wide,high,down){
 const around=atan2(x,z-deep),each=.27,i=max(-3,min(3,round(around/each))),a=i*each
 const u=x*cos(a)-(z-deep)*sin(a),w=x*sin(a)+(z-deep)*cos(a)-wide
 return blob(u,y-at+down*.012*i*i*.5,w,.037,high,.036)
}
const lean=[cos(24*PI/180),sin(24*PI/180)]
function skull(x,py,pz){
 const y=py*lean[0]-pz*lean[1],z=py*lean[1]+pz*lean[0]
 // Nothing to sculpt out here.
 const far=hypot(x,(y-.02)*.8,z)-.86;if(far>.15)return far*.9
 const side=abs(x);let d=-.505-y
 if(y>-.62){
   d=blend(blob(x,y-.29,z+.1,.53,.46,.62),blob(x,y-.2,z-.2,.42,.32,.35),.16)
   if(y>.42)return min(d,y-.22)
   // Brow, cheekbones and the arch behind them.
   d=blend(d,bone(side,y,z,[.05,.17,.53],[.33,.2,.36],.045),.08)
   d=blend(d,blob(side-.31,y+.17,z-.34,.12,.075,.13),.08)
   d=blend(d,bone(side,y,z,[.38,-.15,.28],[.41,-.03,-.16],.035),.05)
   d=blend(d,blob(x,y+.26,z-.34,.225,.17,.22),.12)
   d=blend(d,bone(x,y,z,[0,.1,.53],[0,-.02,.6],.032),.06)
   d=carve(d,blob(side-.2,y-.01,z-.56,.145,.14,.34),.045)
   d=carve(d,blob(side-.034-.2*max(0,-y-.18),y+.18,z-.6,.045,.085,.22),.025)
   d=carve(d,blob(side-.57,y-.14,z-.24,.1,.24,.22),.14)
   d=blend(d,teeth(x,y,z,-.435,.27,.255,.07,1),.02)
 }
 if(y>.05)return min(d,y+.05)
 // The jaw hangs open.
 let jaw=blend(bone(side,y,z,[.4,-.12,-.08],[.36,-.56,.08],.05),bone(side,y,z,[.36,-.58,.08],[.13,-.74,.44],.07),.07)
 jaw=blend(jaw,blob(x,y+.75,z-.44,.17,.085,.09),.08)
 jaw=blend(jaw,teeth(x,y,z,-.64,.25,.25,.058,-1),.022)
 return min(d,jaw)
}
const spinDie=(()=>{
 const a=.62,b=-.2,[ca,sa,cb,sb]=[cos(a),sin(a),cos(b),sin(b)]
 return (x,y,z)=>{const u=x*ca-z*sa,w=x*sa+z*ca;return [u,y*cb-w*sb,y*sb+w*cb]}
})()
function die(x,y,z){
 const q=spinDie(x,y,z).map(v=>max(0,abs(v)-.41))
 return hypot(...q)-.13
}
const spots=[[],[[0,0]],[[-1,-1],[1,1]],[[-1,1],[0,0],[1,-1]],[[-1,-1],[1,-1],[-1,1],[1,1]],[[-1,-1],[1,-1],[-1,1],[1,1],[0,0]],[[-1,-1],[-1,0],[-1,1],[1,-1],[1,0],[1,1]]]

// Lightning from the heart of the ball to the glass, as lists of points.
export const heart=.2
function lightning(){
 const out=[],n=22
 for(let i=0;i<n;i++){
   const y=1-2*(i+.5)/n,a=i*2.39996+hash(i,1,1),r=sqrt(1-y*y),to=unit([r*cos(a),y,r*sin(a)])
   const side=unit([to[1],-to[0],.01+to[2]*.3]),bend=(k,t)=>side.map((v,j)=>v*(noise(i*9+k,t*3.2,j)-.5)*.62*t*(1.12-t))
   const at=(t,k=0,off=[0,0,0])=>{const q=bend(k,t),z=bend(k+4,t*2);return to.map((v,j)=>v*(heart*.9+(.965-heart*.9)*t)+q[j]+z[(j+1)%3]*.5+off[j])}
   const run=(from,k,drift,size)=>Array.from({length:15},(_,s)=>{
     const t=from+(1-from)*s/14,away=((t-from)/(1-from))**1.25,p=at(t,0,drift.map(v=>v*away)),wild=(noise(i+k*5,t*13,7)-.5)*.09*away
     const q=p.map((v,j)=>v+wild*(j===i%3?1:-.5)),l=hypot(...q),cap=.965
     return {p:l>cap?q.map(v=>v/l*cap):q,t,size:size*(1-.5*t)}
   })
   out.push(run(0,0,[0,0,0],1))
   for(let k=1;k<4;k++){
     const drift=[0,1,2].map(j=>(hash(i,k,j)-.5)*.95)
     out.push(run(.3+.15*k*hash(i,k,8),k,drift,.62))
   }
 }
 return out
}
let sparks
const bolts=()=>sparks??=lightning()

// Bundles of wool wound around the ball, the last one on top.
const wool=[[243,92,84],[255,180,50],[24,164,160],[122,84,214],[255,236,204],[255,126,170],[60,120,224],[255,150,48]]
const wound=Array.from({length:46},(_,i)=>{
 const h=k=>hash(i,k,31),y=1-2*h(1),a=tau*h(2),r=sqrt(1-y*y)
 const n=[r*cos(a),y,r*sin(a)],e=unit(abs(n[1])<.9?[n[2],0,-n[0]]:[0,n[2],-n[1]]),f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]
 return {n,e,f,off:(h(3)-.5)*.9,many:3+floor(h(4)*4),color:wool[floor(h(5)*wool.length)]}
})
const strand=.036
function yarn(x,y,z){
 let shade=1
 for(let i=wound.length;i--;){
   const {n,e,f,off,many,color}=wound[i],d=n[0]*x+n[1]*y+n[2]*z-off,half=many*strand
   if(abs(d)>half+.05)continue
   const along=atan2(f[0]*x+f[1]*y+f[2]*z,e[0]*x+e[1]*y+e[2]*z),at=d+.012*sin(along*3+i)
   if(abs(at)>half){shade*=.55+.45*step(0,.05,abs(at)-half);continue}
   const row=(at+half)/strand/2,s=(row%1)*2-1,turn=along*46+s*1.5+floor(row)*2
   const ply=.5+.5*sin(turn),fuzz=noise(x*60,y*60,z*60),light=(.34+.66*sqrt(max(0,1-s*s)))*(.72+.3*ply)*(.86+.26*fuzz)*shade
   return mix(color.map(v=>v*light),[255,250,240],.1*ply*fuzz)
 }
 return [96,40,60].map(v=>v*shade)
}

// Sheets of smoke lit in three colors. Each one has a sharp edge and fades to the other side.
const lamps=[[[255,24,150],unit([-.75,.55,.35])],[[16,176,255],unit([.75,.5,.35])],[[255,216,24],unit([0,-.75,.55])],[[150,60,255],[0,.1,-1]]]
const sheets=Array.from({length:30},(_,i)=>{
 const h=k=>hash(i,k,57),y=1-2*h(1),a=tau*h(2),r=sqrt(1-y*y),n=[r*cos(a),y,r*sin(a)],e=unit([n[2],.001,-n[0]]),f=[n[1]*e[2]-n[2]*e[1],n[2]*e[0]-n[0]*e[2],n[0]*e[1]-n[1]*e[0]]
 return {n,e,f,off:.15+.7*h(3),from:tau*h(4),soft:5+12*h(5),wave:.04+.1*h(6),power:.5+.7*h(7)}
})
function neon(x,y,z){
 const a=noise(x*2+4,y*2,z*2)-.5,b=noise(x*2,y*2+8,z*2+3)-.5,c=noise(x*2+5,y*2+2,z*2+9)-.5
 const u=x+.34*a,v=y+.34*b,w=z+.34*c
 let light=0,edge=0
 for(const {n,e,f,off,from,soft,wave,power} of sheets){
   const along=atan2(f[0]*u+f[1]*v+f[2]*w,e[0]*u+e[1]*v+e[2]*w),q=n[0]*u+n[1]*v+n[2]*w-off-wave*sin(along*2+from)
   if(q<-.08||q>.7)continue
   const part=.5+.5*cos(along-from),here=power*part*part,k=q>0?exp(-q*soft):exp(q*70)
   light+=here*k*(.62+.38*sin(q*90+along*3));edge+=here*exp(-abs(q)*85)
 }
 const sum=[0,0,0];let all=0
 for(const [color,from] of lamps){const g=exp(4.2*(x*from[0]+y*from[1]+z*from[2]));all+=g;for(let j=0;j<3;j++)sum[j]+=color[j]*g}
 const glow=1.35*(1-exp(-1.25*light)),hot=1-exp(-1.1*edge)
 return sum.map(v=>min(255,6+v/all*glow+150*hot))
}
// Fine streaks from top to bottom, twice through the rainbow.
function spectrum(x,y,z){
 const a=atan2(x,z),ring=(f,k)=>noise(cos(a)*f+k*9+40,sin(a)*f+40,y*.35+k),dark=step(.5,.78,ring(26,2)*.6+ring(60,4)*.4),pale=step(.6,.85,ring(17,3)*.55+ring(75,5)*.45)
 const base=rainbow(a/PI+.5+.05*(ring(5,1)-.5)).map(v=>28+v*.86)
 return mix(mix(base.map(v=>v*(.78+.4*ring(38,6))),[8,10,22],dark*.72),[255,255,255],pale*.42)
}

const night=[16,10,18]
// Strands that hang down from the crown, from dark to light.
function hair(x,y,z,n){
 const r=hypot(x,z)||1,a=x/r,b=z/r,wave=.05*sin(y*9+n*9)
 return (.6*noise((a+wave)*17+40,(b+wave)*17+40,y*.8)+.4*noise((a+wave)*44+40,(b-wave)*44+40,y*1.4))*step(0,.3,r)+.4*step(.3,0,r)
}
// Two of the undead. One has lost his comb and the other her voice.
function zombie(px,py,pz){
 const [u,v,w]=front(px,py,pz),n=cloud(px*5+3,py*5,pz*5),rough=noise(px*24,py*24,pz*24)
 let c=mix([88,122,72],[164,184,112],step(.25,.7,n));c=mix(c,[92,70,96],.55*step(.52,.7,cloud(px*3.4+8,py*3.4,pz*3.4)))
 c=c.map(k=>k*(.9+.16*rough))
 if(w>-.05){
   // Hollow cheeks and a heavy brow.
   c=mix(c,[52,66,54],.6*step(.2,0,hypot((abs(u)-.62)*1.2,v+.24)-.06))
   for(const s of [-1,1]){
     const big=s<0?1:.82,x=u-s*.32,y=v-.13-(s<0?.02:-.015)
     if(hypot(x,y)>.42)continue
     c=mix(c,[74,34,62],.92*step(.14,-.03,oval(x,y,.235*big,.21*big)))
     const ball=oval(x,y,.165*big,.15*big)
     let eye=mix([246,240,206],[214,190,120],step(.03,.17,hypot(x,y)))
     const vein=abs(cloud(x*9+s*4,y*9,3)-.47);eye=mix([190,30,34],eye,step(0,.035,vein+.03*step(.13,.04,hypot(x,y))))
     if(s<0){eye=ink(eye,[196,160,30],hypot(x-.025,y+.02)-.062);eye=ink(eye,night,hypot(x-.025,y+.02)-.03);eye=ink(eye,[255,255,255],hypot(x-.045,y-.005)-.014)}
     else eye=ink(eye,[214,222,214],hypot(x+.01,y+.03)-.06,.02)
     c=ink(c,eye,ball);c=ink(c,night,abs(ball)-.011)
     // One lid has given up.
     if(s>0){const lid=max(ball,.035-.25*x-y);c=ink(c,[104,118,78].map(k=>k*(.8+.3*rough)),lid);c=ink(c,night,max(ball,abs(y-.035+.25*x)-.011))}
   }
   for(const s of [-1,1]){const [x,y]=turned(u-s*.05,v+.12,s*.35);c=ink(c,[38,24,32],oval(x,y,.03,.062),.014)}
   // A ragged mouth with the teeth that are left.
   const edge=.03*(noise(u*16+9,v*9,2)-.5),x=u+.03,y=v+.47+.13*x+.22*x*x,mouth=oval(x,y,.4,.165)+edge
   c=mix(c,[92,30,40],.8*step(.07,0,mouth))
   if(mouth<.012){
     let m=mix([92,12,24],[22,4,12],step(.12,-.08,v+.52))
     m=ink(m,[150,42,58],oval(x-.03,y+.13,.17,.085))
     for(const [at,top,wide,long] of [[-.25,1,.038,.075],[-.155,1,.045,.11],[.03,1,.047,.085],[.13,1,.042,.12],[.235,1,.036,.07],[-.2,0,.04,.08],[-.05,0,.044,.1],[.1,0,.042,.06],[.2,0,.036,.09]]){
       const root=(top?1:-1)*.165*sqrt(max(0,1-(at/.4)**2)),[a,b]=turned(x-at,y-root,(hash(round(at*99),top,3)-.5)*.35),t=max(abs(a)-wide+.12*abs(b),abs(b)-long)
       m=ink(m,mix([226,208,140],[136,96,48],step(.0,long,long*.55-abs(b)+.05*rough)),t)
     }
     c=ink(c,m,mouth)
   }
   // It ate something. The chin tells.
   for(const [at,long,wide] of [[-.27,.2,.02],[-.13,.13,.016],[.02,.26,.024],[.2,.17,.018]]){
     const from=-.6-.13*at-.1*at*at,run=line(u,v,at,from,at*.96,from-long)-wide*(1+.5*step(from-long*.6,from-long,v))
     c=ink(c,[132,10,20],run)
     c=ink(c,[214,60,60],hypot(u-at*.96+.006,(v-from+long-.004)*.7)-.006)
   }
   // Stitches over the forehead and down one cheek.
   for(const [a,b,e,f,count] of [[-.36,.52,.12,.62,6],[.5,-.06,.62,-.36,4]]){
     const l=hypot(e-a,f-b),s=((u-a)*(e-a)+(v-b)*(f-b))/l,t=(-(u-a)*(f-b)+(v-b)*(e-a))/l+.012*sin(s*22),gap=max(abs(t)-.011,-s,s-l)
     c=mix(c,[120,38,46],.75*step(.045,0,gap));c=ink(c,[60,10,20],gap)
     const k=round(s/l*count-.5),q=s-(k+.5)*l/count
     if(k>=0&&k<count)c=ink(c,[24,20,26],max(abs(q+.12*t)-.009,abs(t)-.052))
   }
 }
 // What is left of the hair.
 const lock=atan2(px,pz),fringe=.66+.13*sin(lock*9+2*n)+.1*noise(lock*7+30,2,2)-.18*step(.6,1.2,abs(lock))-.34*step(1.2,2,abs(lock))
 if(v>fringe-.05){c=ink(mix(c,night,.45*step(-.05,0,v-fringe)),mix([20,15,21],[92,78,70],hair(px,py,pz,n)),fringe-v,.012)}
 return c
}
function ghoul(px,py,pz){
 const [u,v,w]=front(px,py,pz),n=cloud(px*4+6,py*4,pz*4),rough=noise(px*22,py*22,pz*22),lean=u*.96+v*.08
 let c=mix([150,160,190],[216,218,226],step(.25,.7,n)).map(k=>k*(.94+.09*rough))
 const x=lean,s=x<0?-1:1
 if(w>-.05){
   c=mix(c,[104,98,140],.6*step(.22,0,hypot((abs(x)-.5)*1.3,v+.24)-.05))
   const a=abs(x)-.255,y=v-.13,[e,f]=turned(a,y,-.16),socket=oval(e,f,.185,.165)
   c=mix(c,[46,34,66],.95*step(.12,-.02,socket))
   // Mascara that ran a long time ago.
   for(const [at,long,wide] of [[-.075,.3,.017],[0,.46,.024],[.075,.24,.015]]){const run=line(a,v,at,.02,at+.03,.02-long)-wide*(1-.45*step(.02,.02-long,v));c=mix(c,[34,26,50],.9*step(.022,-.008,run+.02*(rough-.5)))}
   const ball=oval(e,f,.115,.098);let eye=mix([238,248,255],[150,196,224],step(.02,.115,hypot(e,f)))
   const vein=abs(cloud(a*11+s*4,y*11,8)-.47);eye=mix([96,110,176],eye,step(0,.03,vein));eye=ink(eye,[196,226,240],hypot(e,f)-.045,.02);eye=ink(eye,[255,255,255],hypot(a-.03,y-.035)-.015)
   c=ink(c,eye,ball);c=ink(c,night,abs(ball)-.009)
   // Thin raised brows.
   c=ink(c,[70,60,92],line(a,v,-.1,.4,.1,.335)-.013)
   c=ink(c,[58,46,78],oval(...turned(abs(x)-.036,v+.13,.4),.02,.042),.014)
   // The scream.
   const mouth=oval(x,v+.5,.165+.05*step(-.35,-.62,v),.25)+.012*(noise(x*20+4,v*20,1)-.5)
   c=mix(c,[84,50,96],.85*step(.06,0,mouth))
   if(mouth<.01){
     let m=mix([74,18,58],[14,4,20],step(-.32,-.55,v));m=ink(m,[140,58,104],oval(x,v+.7,.12,.09))
     for(let i=-2;i<3;i++)m=ink(m,[226,226,208].map(k=>k*(.8+.2*hash(i,4,4))),max(abs(x-i*.062)-.027,abs(v+.27+.018*i*i)-.052+.02*hash(i,2,9)))
     c=ink(c,m,mouth);c=ink(c,[60,26,66],abs(mouth)-.01)
   }
 }
 // Long hair with a parting, hanging over both sides of the face.
 const parting=u+.1,wave=.03*sin(v*9+4*n+s)+.035*(noise(px*9,py*3,9)-.5)
 const drape=w<.02?1:max(v-.63+1.5*abs(parting)**1.7-.03*sin(u*30),abs(u)-.6-.12*step(.1,-.7,v)-wave),strands=hair(px,py,pz,n)
 c=mix(c,[40,32,60],.6*step(-.1,0,drape))
 return ink(c,mix(mix([70,54,98],[226,216,238],step(.15,.8,strands)),[60,44,86],.5*step(.05,0,abs(parting))*step(.6,.75,v)),-drape,.012)
}
// A sponge in the bath: pink foam, a green scouring pad for hair and a beard of suds.
const bubbles=Array.from({length:70},(_,i)=>{const h=k=>hash(i,k,23),a=1.24*h(1)-.62,deep=h(2);return [a,-.4-.42*deep*(1-.6*a*a)+.42*a*a,.035+.075*h(3)**1.5*(1-abs(a)*.5)]}).sort((a,b)=>b[2]-a[2]).concat([[.62,.42,.07],[.74,.3,.04],[-.66,.36,.05],[.56,.55,.035]])
function suds(px,py,pz){
 const [u,v,w]=front(px,py,pz),n=cloud(px*3+2,py*3,pz*3)
 let c=mix([238,104,146],[255,164,184],step(.25,.72,n))
 // Pores of every size.
 for(const [size,deep,seed] of [[4.2,.3,1],[9,.3,5]]){
   const X=px*size+50,Y=py*size+50,Z=pz*size+50,i=floor(X),j=floor(Y),k=floor(Z),x=X-i,y=Y-j,z=Z-k;let near=9
   // A pore reaches a third of the way into the next cell at most.
   for(let a=x<.36?-1:0;a<=(x>.64?1:0);a++)for(let b=y<.36?-1:0;b<=(y>.64?1:0);b++)for(let e=z<.36?-1:0;e<=(z>.64?1:0);e++){
     const I=i+a,J=j+b+seed,K=k+e
     near=min(near,hypot(x-a-.2-.6*hash(I,J,K),y-b-.2-.6*hash(I+17,J,K),z-e-.2-.6*hash(I+34,J,K))-.12-.3*hash(I+51,J,K))
   }
   c=mix(c,[186,52,104],.75*step(.05,-.12,near));if(near<.2)c=mix(c,[255,206,214],deep*step(.12,.02,abs(near-.08)))
 }
 const face=w>0
 if(face){
   // Half asleep, that is how nice the water is.
   c=mix(c,[255,120,120],.6*step(.13,0,hypot((abs(u)-.52)*.9,v+.06)-.03))
   const a=abs(u)-.27,y=v-.13,eye=oval(a,y,.105,.135)
   c=ink(c,[58,24,50],eye);c=ink(c,[122,58,92],max(eye+.02,oval(a,y+.09,.09,.07)),.02)
   c=ink(c,[255,255,255],hypot(u-(u<0?-.27:.27)+.035,y-.005)-.026)
   const lid=max(eye-.016,.035+.12*a-y);c=ink(c,[222,84,130],lid);c=ink(c,[120,30,74],max(eye-.02,abs(y-.035-.12*a)-.011))
   for(const s of [-1,1]){const b=u*s-.27;c=ink(c,[40,140,122],line(b,v,-.09,.345+.02*s,.1,.35-.02*s)-.02+.05*abs(b)*.3)}
   // A crooked smile above the foam.
   const smile=v+.19-.55*(u-.03)**2+.05*u;c=ink(c,[122,24,70],max(abs(smile)-.016,abs(u-.03)-.23),.01)
   c=ink(c,[122,24,70],hypot(u-.26,v+.165)-.026);c=ink(c,[122,24,70],hypot(u+.2,v+.15)-.022)
 }
 // The scouring side.
 const pad=.6+.025*sin(atan2(px,pz)*13)+.03*noise(px*12,2,pz*12)
 if(v>pad-.04){const wire=.5*noise(px*40,py*40,pz*40)+.5*abs(sin(px*50+8*n)*sin(pz*50+py*30+8*n));c=ink(mix(c,[130,30,80],.5),mix([14,104,92],[92,226,186],wire),pad-v,.014)}
 // Foam first, then the bubbles on it.
 if(face){const foam=max(abs(u)-.62,abs(v+.6-.36*u*u)-.2+.16*u*u)+.03*sin(u*30)*cos(v*24);c=mix(c,[140,40,96],.45*step(.07,0,foam));c=ink(c,mix([214,226,250],[255,255,255],step(-.8,-.4,v)),foam,.02)}
 if(face)for(const [a,b,r] of bubbles){
   const x=u-a,y=v-b
   if(abs(x)>r+.03||abs(y)>r+.03)continue
   const d=hypot(x,y)-r
   if(d>.03)continue
   const rim=step(-.5*r,0,d),film=rainbow((x+y)/r*.35+a*3).map(k=>170+k*.33)
   c=mix(c,[120,120,190],.34*step(.025,0,d))
   c=ink(c,mix([246,250,255],film,rim*.85).map(k=>k*(1-.1*rim)),d);c=ink(c,[255,255,255],hypot(x+r*.35,y-r*.38)-r*.2)
 }
 return c
}
// The terror of the seven lanes, a ginger tomcat.
const strap=(()=>{const [a,b,c]=[[-.42,.27,.866],[.62,.6,.505],[.1,.3,-.95]],p=b.map((q,i)=>q-a[i]),q=c.map((r,i)=>r-a[i]),n=unit([p[1]*q[2]-p[2]*q[1],p[2]*q[0]-p[0]*q[2],p[0]*q[1]-p[1]*q[0]]);return [...n,dot(n,a)]})()
function captain(px,py,pz){
 const [u,v,w]=front(px,py,pz),n=noise(px*5,py*5,pz*5),fur=noise(px*50,py*18,pz*50)
 let c=mix([240,138,48],[255,176,84],.5+.5*v).map(k=>k*(.93+.1*fur))
 const wild=.06*(n-.5)
 // Stripes come in from the sides and the back.
 const away=w<0?1:step(.6,.72,abs(u)+wild),band=sin(v*17+3*abs(u)+4*n);c=mix(c,[186,76,22],.9*away*step(.1,.4,band))
 // The string of the patch goes all the way around.
 const string=abs(strap[0]*u+strap[1]*v+strap[2]*w-strap[3])-.021
 if(w<=0)c=ink(c,[28,22,34],string)
 if(w>0){
   const cream=[255,240,214]
   const muzzle=min(oval(abs(u)-.15,v+.24,.215,.17),oval(u,v+.4,.24,.17));c=ink(c,cream.map(k=>k*(.96+.05*fur)),muzzle+wild*.3,.03)
   c=ink(c,cream,oval(u-.3,v-.14,.2,.2),.05)
   // The good eye, watching the pins.
   const x=u-.3,y=v-.13,eye=oval(x,y,.155,.15)
   if(eye<.03){
     let e=mix([214,255,96],[34,150,84],step(.02,.15,hypot(x+.01,y)));e=ink(e,night,oval(x+.015,y,.036,.11));e=ink(e,[255,255,255],hypot(x-.035,y-.055)-.028)
     c=ink(c,e,eye);c=ink(c,[52,24,20],abs(eye)-.014)
     const lid=max(eye,.075-.35*x-y);c=ink(c,[214,112,36],lid);c=ink(c,[52,24,20],max(eye-.012,abs(y-.075+.35*x)-.014))
   }
   c=ink(c,[120,48,18],line(u,v,.17,.325,.43,.36)-.022)
   // Nose, mouth and one gold tooth.
   const nose=max(abs(u)*.86+(-.085-v)*.62-.052,v+.085,-.2-v);c=ink(c,[92,36,40],nose-.012);c=ink(c,[226,104,112],nose);c=ink(c,[255,190,190],oval(u+.025,v+.108,.024,.009))
   const lip=min(line(u,v,0,-.17,0,-.245),abs(hypot(abs(u)-.105,v+.225)-.105)+(v>-.235?9:0),line(u,v,.21,-.235,.3,-.17))-.0125
   const fang=max(abs(u-.13)*1-.034+.26*max(0,-.31-v),v+.318,-.415-v);c=ink(c,[92,50,8],fang-.01);c=ink(c,mix([255,206,64],[255,246,180],step(.02,-.02,u-.125)),fang)
   c=ink(c,[74,34,28],lip)
   for(const [a,b] of [[.13,-.2],[.19,-.235],[.13,-.27]])c=ink(c,[150,96,70],hypot(abs(u)-a-.03,v-b)-.012)
   for(const [a,b] of [[-.13,.02],[-.2,-.03],[-.27,-.09]])c=ink(c,[255,252,244],line(abs(u),v,.3,-.21+(a+.2)*.3,.8,-.2+(a+.2)*1.4+b*.2)-.0075)
   // The patch, and a fish that got away with most of itself missing.
   const [a,b]=[u+.3,v-.12],patch=max(oval(a,b,.215,.235),b-.155);c=ink(c,[28,22,34],string);c=ink(c,[28,22,34],patch-.012);c=ink(c,[58,48,70],abs(patch+.022)-.0045,.005)
   const [fx,fy]=turned(a+.0,b+.02,.3),ivory=[244,238,222]
   let fish=line(fx,fy,-.1,0,.07,0)-.009;for(const [k,l] of [[-.055,.032],[-.015,.044],[.025,.05]])fish=min(fish,line(fx,fy,k-.012,l,k+.006,0)-.008,line(fx,fy,k-.012,-l,k+.006,0)-.008)
   fish=min(fish,max(oval(fx-.085,fy,.05,.048),-(hypot(fx-.095,fy-.012)-.013)),line(fx,fy,-.1,0,-.145,.045)-.011,line(fx,fy,-.1,0,-.145,-.045)-.011);c=ink(c,ivory,fish)
 }
 // A red bandana with two ears through it.
 const brow=.47+.1*u*u-.05*u
 if(v>brow-.05){
   const edge=brow-v,fold=.5+.5*sin(px*16+py*9+5*n)
   c=mix(c,[110,40,20],.5*step(.05,0,edge))
   let cloth=mix([176,18,36],[232,44,56],.35+.65*fold)
   const s=5.2,gx=px*s+50,gz=(pz-py*.6)*s+50,k=floor(gz),shift=k%2*.5,q=hypot((gx+shift)%1-.5,gz%1-.5);cloth=ink(cloth,[255,240,224],(q-.17)/s)
   if(edge>-.055)cloth=mix([150,12,30],[196,26,42],fold)
   c=ink(c,cloth,edge)
   if(w>0)for(const s of [-1,1]){
     const x=u*s-.44,y=v-.6,ear=max(abs(x+.12*y)*1.0+y*.62-.15,-y-.09+.25*x);c=ink(c,[74,34,28],ear-.014);c=ink(c,[240,138,48],ear);c=ink(c,[255,176,170],ear+.045)
   }
 }
 // The knot at the back, with its two ends hanging down.
 if(w<0&&v>-.1&&abs(u)<.4){
   for(const s of [-1,1]){const [a,b]=turned(u*s-.1,v-.3,.42),end=max(abs(a)-.055-.12*max(0,-b),abs(b)-.19+.05*sin(a*30));c=ink(c,[92,10,22],end-.012);c=ink(c,mix([160,14,32],[226,42,54],.5+.5*sin(a*46)),end)}
   const knot=oval(u,v-.5,.1,.075);c=ink(c,[92,10,22],knot-.012);c=ink(c,mix([170,16,34],[238,56,66],.5+.5*sin(u*50+v*20)),knot)
 }
 return c
}

export const designs=[
 {name:'Skull',color:'#d9c7a8',shine:190,plain:true,glass:'#b98f7c',solid:skull,gaps:true,paint(x,y,z,...at){
   const n=cloud(x*5+3,y*5,z*5),fine=noise(x*26,y*26,z*26),[u,v,w]=front(...at),a=abs(u)
   // The sockets and the nose are dark inside.
   const eye=step(.05,.01,blob(a-.2,v-.01,w-.56,.145,.14,.34))*step(.5,.36,w),nose=step(.035,0,blob(a-.034-.2*max(0,-v-.18),v+.18,w-.6,.045,.085,.22))*step(.56,.48,w)
   return mix(mix([206,180,142],[250,238,214],step(.25,.68,n)).map(k=>k*(.93+.1*fine)),[34,20,26],.94*max(eye,nose))
 }},
 {name:'Dice',color:'#f4f1ff',shine:200,plain:true,glass:'#8ea6dc',solid:die,paint(x,y,z){
   // Follow the ray to the side of the die it hits.
   const q=spinDie(x,y,z),k=q.map(abs),i=k.indexOf(max(...k)),a=q[(i+1)%3]/k[i]*.54,b=q[(i+2)%3]/k[i]*.54,n=[[6,1],[5,2],[3,4]][i][q[i]>0?0:1]
   const pearl=mix([206,198,222],[238,234,240],step(.3,.65,cloud(x*2.4+4,y*2.4,z*2.4)))
   let near=9;for(const [u,v] of spots[n])near=min(near,hypot(a-u*.265,b-v*.265)-(n===1?.13:.092))
   return ink(mix(pearl,[150,140,176],.5*step(.03,0,near)),n===1?[214,24,48]:mix([20,16,30],[64,56,88],step(-.03,0,near)),near,.006)
 }},
 {name:'Plasma',color:'#b05cff',shine:220,plain:true,glass:'#6a3cff',back:'#0d0524',glow:true,solid:(x,y,z)=>hypot(x,y,z)-heart,bolts,paint(x,y,z){
   return mix([255,60,120],[255,214,236],step(.3,.75,cloud(x*2+1,y*2,z*2)))
 }},
 {name:'Neon',color:'#ff3fb0',shine:190,paint:neon},
 {name:'Yarn',color:'#ff9a3c',shine:30,paint:yarn},
 {name:'Spectrum',color:'#35d08a',shine:200,paint:spectrum},
 {name:'Zombie',color:'#93b26a',shine:90,plain:true,paint:zombie},
 {name:'Ghoul',color:'#b9b4dc',shine:120,plain:true,paint:ghoul},
 {name:'Suds',color:'#ff8fb0',shine:80,plain:true,paint:suds},
 {name:'Captain',color:'#ff9a3a',shine:110,plain:true,paint:captain}
]
