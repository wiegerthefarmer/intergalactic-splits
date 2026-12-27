// The kinds of throws and how a drag asks for them.
//   snap   where the ball turns: -1 in an early arc, 1 in a late break
//   loft   how far the ball flies before it lands, from 0 to 1
//   whirl  spinning like a top, -1 or 1. It runs straight and drags pins sideways
//   pace   speed at release. Slow balls hook more, fast ones less
export const plain={snap:0,loft:0,whirl:0,pace:9.75}
export const slowest=6.5,fastest=15
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const flight=loft=>loft*4.6
// Height of the ball above the lane while it is in the air.
export function lift(z,loft){
 const far=flight(loft)
 return z>0&&z<far?.62*loft*Math.sin(Math.PI*z/far):0
}
// Sideways position after rolling t units of the 14 to the head pin.
export function curve(t,{offset,aim,spin,granny,snap=0,loft=0,whirl=0,pace=9.75}){
 const q=t/14,air=flight(loft),h=Math.max(0,(t-air)/(14-air))
 const bite=(granny?.003:.006)*clamp((9.75/pace)**.55,.78,1.28)*(whirl?.12:1)
 return offset+aim*.011*q+spin*bite*h**(3+snap*(snap>0?2.2:1.35))
}
// Fit x = a·u + b·u² + c·u³ to a swipe that starts at the origin. Curvature at
// its two ends says where it turns, and whether it turns back on itself.
function fit(points,tall){
 const m=[[0,0,0,0],[0,0,0,0],[0,0,0,0]]
 // Even steps along the swipe, so a pause does not count for more.
 let i=1
 for(let k=1;k<=24;k++){
   const y=tall*k/24
   while(i<points.length-1&&points[i].y<y)i++
   const p=points[i-1],n=points[i],t=n.y===p.y?1:clamp((y-p.y)/(n.y-p.y),0,1),x=p.x+(n.x-p.x)*t
   const u=k/24,row=[u,u*u,u*u*u]
   for(let r=0;r<3;r++){for(let s=0;s<3;s++)m[r][s]+=row[r]*row[s];m[r][3]+=row[r]*x}
 }
 for(let r=0;r<3;r++){
   const d=m[r][r]
   for(let s=r;s<4;s++)m[r][s]/=d
   for(let o=0;o<3;o++)if(o!==r){const f=m[o][r];for(let s=r;s<4;s++)m[o][s]-=f*m[r][s]}
 }
 return m.map(r=>r[3])
}
// What the swipe so far is asking for.
export function readSwipe(points){
 const tall=points.at(-1).y,x=points.at(-1).x,mid=tall*.55
 const i=Math.max(1,points.findIndex(p=>p.y>=mid)),a=points[i-1],b=points[i]
 const halfway=a.x+(b.x-a.x)*(mid-a.y)/((b.y-a.y)||1)
 const late=x-halfway/.55
 if(tall<60)return {spin:hook(late,tall),snap:0,whirl:0}
 // An S swings out to both sides of the straight line between its ends.
 let left=0,right=0
 for(const p of points){const out=p.x-x*p.y/tall;left=Math.max(left,-out);right=Math.max(right,out)}
 const small=Math.min(left,right)
 if(small>Math.max(9,tall*.045)&&small>.35*Math.max(left,right)){
   const last=points.findLast(p=>Math.abs(p.x-x*p.y/tall)>small*.7)
   return {spin:0,snap:0,whirl:last.x>x*last.y/tall?-1:1}
 }
 const [,sq,cu]=fit(points,tall),start=2*sq,end=2*sq+6*cu
 const whole=.45*(sq+cu),bend=Math.abs(whole)>Math.abs(late)?whole:late
 const spin=hook(bend,tall)
 const lean=(Math.abs(end)-Math.abs(start))/(Math.abs(end)+Math.abs(start)||1)
 // Ordinary bends stay ordinary. Only a clear lean moves the break.
 const snap=start*end<0?(Math.abs(end)>Math.abs(start)?1:-1):lean
 return {spin,snap:Math.abs(spin)<6?0:Math.sign(snap)*clamp((Math.abs(snap)-.35)/.5,0,1),whirl:0}
}
const hook=(bend,tall)=>clamp(Math.round(Math.sign(bend)*Math.max(0,Math.abs(bend)-4)*100/Math.max(38,tall*.33)),-100,100)
// Pulling the ball back a long way before the swipe lofts it.
export const readPull=pull=>clamp((pull-70)/55,0,1)
export function shotName({spin,snap,loft,whirl},hand=1){
 if(whirl)return loft>.2?'Lofted spinner':'Spinner'
 const n=Math.abs(spin)
 const kind=n<8?'Straight ball':spin*hand>0?'Backup ball':snap>.45?'Late hook':snap<-.45?'Curve':'Hook'
 return loft>.2?n<8?'Loft':'Lofted '+kind.toLowerCase():kind
}
// Everything the guide shows: a drawing of the drag, and what it does.
export const guide=[
 {name:'Straight ball',draw:'M30 84V14',text:'Swipe straight up. Best for single pins.'},
 {name:'Hook',draw:'M40 84C40 52 36 32 18 14',text:'Bend the swipe toward your other hand. It angles into the pocket.'},
 {name:'Late hook',draw:'M42 84V38Q42 20 16 16',text:'Swipe straight, then flick sideways at the end. It snaps in hard.'},
 {name:'Curve',draw:'M46 84Q42 62 32 50L16 14',text:'Bend early, then finish straight. The ball takes a wide arc.'},
 {name:'Backup ball',draw:'M20 84C20 52 24 32 42 14',text:'Bend toward your throwing hand. It hooks the wrong way for awkward spares.'},
 {name:'Loft',draw:'M30 52V88M30 88V12',pull:true,text:'Pull the ball well back first, then swipe. It flies, lands late and saves its hook.'},
 {name:'Spinner',draw:'M30 84C6 62 6 54 30 48S54 30 30 12',text:'Swipe an S. The ball spins like a top and slings pins sideways.'},
 {name:'Power and touch',draw:'M22 84V12M40 84V48',text:'Swipe fast for power, slowly for touch. Slow balls hook more.'},
 {name:'Cross-lane',draw:'M10 80H50M50 80L14 16',text:'Slide the ball to one side and the lane to the other, then throw across at a corner pin.'}
]
