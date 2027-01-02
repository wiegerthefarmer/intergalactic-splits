// The kinds of throws and how a drag asks for them.
//   snap   where the ball turns: -1 in an early arc, 1 in a late break
//   loft   how far the ball flies before it lands, from 0 to 1
//   whirl  spinning like a top, -1 or 1. It runs straight and drags pins sideways
//   pace   speed at release. Slow balls hook more, fast ones less
// The ball is also held in one of three ways. `two` keeps both hands on it, which turns it
// more, and `granny` rolls it from between the knees, which turns it less.
export const plain={snap:0,loft:0,whirl:0,pace:9.75}
export const slowest=6.5,fastest=15
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
export const flight=loft=>loft*4.6
// Height of the ball above the lane while it is in the air.
export function lift(z,loft){
 const far=flight(loft)
 return z>0&&z<far?.62*loft*Math.sin(Math.PI*z/far):0
}
// Sideways position after rolling t units of the 14 to the head pin. The alleys of the tour
// change it. See tour.js.
//   ice   the ball slides first, and a hook takes late
//   grip  how much of a hook the lane takes, 1 on a usual one
//   wind  how far the ball is blown to the right by the time it is at the pins
//   hole  how much of the way to the middle the ball is pulled, from 0 to 1
export function curve(t,{offset,aim,spin,granny,two,snap=0,loft=0,whirl=0,pace=9.75,ice=false,grip=1,wind=0,hole=0}){
 const q=t/14,air=flight(loft),h=Math.max(0,(t-air)/(14-air))
 const bite=(granny?.003:two?.009:.006)*clamp((9.75/pace)**.55,.78,1.28)*(whirl?.12:1)
 const turn=ice?1.15*spin*bite*Math.max(0,(h-.5)/.5)**(1.8+snap*.7):spin*bite*h**(3+snap*(snap>0?2.2:1.35))
 return (offset+aim*.011*q+grip*turn+wind*h*h)*(1-hole*Math.min(1,q)**4)
}
// How fast a ball moves sideways at t when it goes v ahead, and how much of that is its hook.
export function sideways(t,v,shot){
 const at=s=>(curve(t+.01,s)-curve(t,s))*100*v
 return {side:at(shot),turn:at(shot)-at({...shot,spin:0})}
}
// The styles in the order that a key or a button goes through them. Players, throws and
// lessons carry `two` or `granny`, and neither for the standard one.
export const styles=[{name:'Standard'},{name:'2 hands',two:true},{name:'Granny',granny:true}]
export const heldAs=({granny,two})=>styles[granny?2:two?1:0]
export const sameStyle=(a,b)=>heldAs(a)===heldAs(b)
// How hard the ball still turns when it reaches the pins, from -1 to 1. With two hands it
// has the turns left to drag pins along with it, so a hook that comes in light still carries.
export const revs=({two,spin})=>two?clamp(-spin/25,-1,1):0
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
// What the swipe so far is asking for. `thumb` is 1 for a finger on glass that bowls
// right-handed and -1 for a left-handed one. A thumb turns around its own base in the
// corner of the phone, so a swipe that is meant to go straight up bends outwards, the
// way of a backup ball. Such a bend counts as straight. See `outward`.
export function readSwipe(points,thumb=0){
 const tall=points.at(-1).y,x=points.at(-1).x,mid=tall*.55
 const i=Math.max(1,points.findIndex(p=>p.y>=mid)),a=points[i-1],b=points[i]
 const halfway=a.x+(b.x-a.x)*(mid-a.y)/((b.y-a.y)||1)
 const late=x-halfway/.55
 if(tall<60)return {spin:hook(late,tall,thumb),snap:0,whirl:0}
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
 const spin=hook(bend,tall,thumb)
 const lean=(Math.abs(end)-Math.abs(start))/(Math.abs(end)+Math.abs(start)||1)
 // Ordinary bends stay ordinary. Only a clear lean moves the break.
 const snap=start*end<0?(Math.abs(end)>Math.abs(start)?1:-1):lean
 return {spin,snap:Math.abs(spin)<6?0:Math.sign(snap)*clamp((Math.abs(snap)-.35)/.5,0,1),whirl:0}
}
// How far a thumb of 340 pixels or longer swings out by itself over a swipe this tall.
// Most are about 380. Past that it takes less to reach a full backup ball, so that a
// clear bend still gets there.
const outward=tall=>Math.min(.27,.00095*tall)*tall
const hook=(bend,tall,thumb=0)=>thumb&&bend*thumb>0
 ?Math.round(thumb*Math.min(100,Math.max(0,Math.abs(bend)-4-outward(tall))*250/Math.max(38,tall*.33)))
 :clamp(Math.round(Math.sign(bend)*Math.max(0,Math.abs(bend)-4)*100/Math.max(38,tall*.33)),-100,100)
// A finger that has not gone up for this long, in milliseconds, has made its throw.
export const rest=150
// Power from 0 to 1 for the speed of a swipe, in pixels and milliseconds. With a mouse it is the
// average. A finger starts and ends slowly, so on glass it is the fastest stretch that covers half
// of the height. That leaves out the slow ends, and a flick is too short to count by itself.
export const fullSpeed=1.7
export function swipePower(points,touch){
 const {y:tall,t:end}=points.at(-1)
 if(!touch)return Math.min(1,tall/Math.max(1,end-points[0].t)/1.15)
 let best=Infinity,i=0
 for(const p of points){
   const from=p.y-tall/2
   if(from<0)continue
   while(points[i+1].y<from)i++
   const a=points[i],b=points[i+1]
   best=Math.min(best,p.t-a.t-(b.t-a.t)*(from-a.y)/((b.y-a.y)||1))
 }
 return Math.min(1,tall/2/Math.max(16,best)/fullSpeed)
}
// Pulling the ball back a long way before the swipe lofts it.
export const readPull=pull=>clamp((pull-70)/55,0,1)
export function shotName({spin,snap,loft,whirl},hand=1){
 if(whirl)return loft>.2?'Lofted spinner':'Spinner'
 const n=Math.abs(spin)
 const kind=n<8?'Straight ball':spin*hand>0?'Backup ball':snap>.45?'Late hook':snap<-.45?'Curve':'Hook'
 return loft>.2?n<8?'Loft':'Lofted '+kind.toLowerCase():kind
}
// Whether a ball that crosses the head pin's row at x strikes more often than not.
// A hook coming in from its own side has a wider gap to hit, and with two hands wider still.
export function inPocket(x,{spin=0,whirl=0,two=false}){
 const far=Math.abs(x)
 if(whirl)return false
 return Math.abs(spin)>=20&&x*spin<0?two?far>.125&&far<.24:far>.095&&far<.205:far>.105&&far<.17
}
