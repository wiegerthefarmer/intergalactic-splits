// What is made for one costume of the month alone: the hats in `crowning`, in the
// units of the head, and everything on the body in `regalia`, in those of the
// bowler. Things that swing hang from the tail or the springs on the head.
import {costumes} from './costumes.js'

const pi=Math.PI,{sin,cos}=Math,mix=(a,b,t)=>a+(b-a)*t
const range=n=>Array.from({length:n},(_,i)=>i)
const gold={color:'#ffc53d',gloss:1.5,hard:true},snow={color:'#ffffff',pattern:10,gloss:.03},black={color:'#1a1622',gloss:.5}
const bulbs=['#ff4d5e','#ffd23b','#46c8ff','#ff8ad8','#7dff8a']
// Hats that leave no room for hair above the brim.
export const hoods=['Lucky Charm','Cloudburst','Firecracker','Shark Attack','Drum Major','Turkey Legend','Evergreen']

const loop=(s,n,at,r,paint,more)=>s.tube(range(n+1).map(i=>at(i/n*2*pi)),[r,r],paint,{segs:8,steps:n*2,...more})
// A padded heart that faces ahead, `z` in front of the middle of it.
function heart(s,[x,y,z],size,paint,deep=.35,lean=0){
 const edge=a=>[16*sin(a)**3/17,(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)+2.5)/17]
 for(const side of [1,-1])s.sheet(6,28,(v,u)=>{const [hx,hy]=edge(u*2*pi),k=sin(v*pi/2),px=hx*k*size,py=hy*k*size;return [x+px*cos(lean)-py*sin(lean),y+px*sin(lean)+py*cos(lean),z+side*deep*size*cos(v*pi/2)]},paint)
}
// A flat star, thick in the middle.
function star(s,[x,y,z],size,paint,{points=5,inner=.45,deep=.3}={}){
 for(const side of [1,-1])s.sheet(1,points*2,(v,_u,i,j)=>{const a=j/points*pi,r=i*size*(j%2?inner:1);return [x+sin(a)*r,y+cos(a)*r,z+side*(1-i)*size*deep]},paint)
}
// A feather or a leaf from one point to another, `wide` across along `side`.
function blade(s,from,to,side,wide,paint,{fat=.55,rows=7,cup=0,out=[0,0,1]}={}){
 s.sheet(rows,4,(v,u)=>{const k=(u-.5)*2,w=wide*sin(pi*Math.min(1,.12+v*.88)**fat)*(v>.999?.02:1);return [0,1,2].map(i=>mix(from[i],to[i],v)+side[i]*w*k+out[i]*cup*(1-k*k)*sin(v*pi))},paint)
}

// A fin that stands on something, swept back.
function fin(s,[x,y,z],tall,long,paint){for(const q of [-1,1])s.sheet(9,9,(v,u)=>{const w=1-v**1.7;return [x+q*.034*(1-v)*sin(u*pi),y-.03+tall*v,z+long*((u-.5)*w-.42*v*v)]},paint)}
const buckle=(s,[x,y,z],w,h,r)=>{const c=[[-w,-h],[w,-h],[w,h],[-w,h]];c.forEach(([a,b],i)=>{const [p,q]=c[(i+1)%4];s.tube([[x+a,y+b,z],[x+p,y+q,z]],[r,r],gold,{segs:7,steps:2})})}

const hats={
 'Frost Monarch'({s,round,ice}){
  const y=round.y
  loop(s,28,a=>round.at(a,.03,y),.036,snow)
  for(const i of range(11)){
    const a=(i-5)/11*2*pi,tall=[.3,.17,.24,.15][Math.abs(i-5)%4]
    s.tube([round.at(a,.035,y+.02),round.at(a,.055,y+tall*.6),round.at(a,.085,y+tall)],[.042,.03,.003],ice,{segs:6,steps:4})
  }
  s.orb(...round.at(0,.075,y+.055),.045,.055,.025,{color:'#3fb8ff',gloss:1.5,glow:.7},{segs:10})
 },
 Heartbreaker({s,on,crown,round}){
  loop(s,24,a=>round.at(a,.012,round.y+.02),.018,{color:'#ff3f7f',gloss:.8})
  on('dangle',()=>{for(const q of [-1,1]){
    s.tube([[q*.13,crown-.05,0],[q*.15,crown+.08,.01],[q*.2,crown+.17,.02]],[.011,.009],{color:'#ffd6e4',gloss:.8},{segs:6})
    heart(s,[q*.21,crown+.235,.025],.085,{color:'#ff2f62',gloss:.9,glow:.35},.4,-q*.2)
  }})
 },
 'Lucky Charm'({s,round,crown}){
  const felt={color:'#1c7c47',pattern:13},y=round.y,top=Math.max(crown+.1,y+.36),[,w,d,z]=round.ring
  s.loft([[y,w+.035,d+.035,z],[y+.1,w+.01,d+.01,z],[top-.03,w+.045,d+.045,z],[top,w+.03,d+.03,z]],felt,{segs:40})
  s.sheet(3,44,(v,u)=>{const [x,h,q]=round.at(u*2*pi,.02+v*.17,y+.004);return [x,h+.05*v*v*Math.abs(sin(u*2*pi))**2,q]},felt,{wrap:true})
  s.loft([[y+.012,w+.043,d+.043,z],[y+.1,w+.03,d+.03,z]],{color:'#17131f',gloss:.4},{open:true,segs:40})
  buckle(s,[0,y+.056,z+d+.05],.055,.043,.014)
  // A four-leaf clover tucked in the band.
  for(const i of range(4)){const a=i*pi/2+pi/4+.2;heart(s,[.2+sin(a)*.052,y+.17+cos(a)*.052,z+d*.72+.075],.052,{color:'#6be06f',gloss:.3},.3,-a)}
 },
 Cloudburst({s,on,round,shell,dome,crown,hatEdge}){
  const rubber={color:'#ffd02b',gloss:1.1},y=round.y
  shell(dome((_a,h)=>.045+.03*Math.max(0,h-.2)),rubber,{from:hatEdge-.09})
  s.sheet(4,44,(v,u)=>{const a=u*2*pi,back=.5-.5*cos(a);return round.at(a,.035+v*(.09+.16*back),y+.01-v*(.05+.1*back))},rubber,{wrap:true})
  loop(s,28,a=>round.at(a,.05,y+.012),.014,{color:'#2c4fd6',gloss:.5})
  on('dangle',()=>{
    const up=crown+.44,grey={color:'#aeb9d6',pattern:15},dark={color:'#7f8bb2',pattern:15}
    for(const [x,h,z,r,p] of [[0,.05,0,.15,grey],[-.17,-.005,.02,.115,grey],[.18,0,-.01,.12,grey],[.07,.0,.1,.1,dark],[-.08,-.01,-.1,.1,dark],[-.08,.0,.09,.095,dark]])s.orb(x,up+h,z,r,r*.8,r,p,{segs:14})
    const bolt=[[.02,-.06],[-.045,-.17],[.0,-.165],[-.035,-.27],[.06,-.14],[.015,-.145],[.06,-.06]]
    for(const z of [.05,.03])s.sheet(1,6,(v,_u,i,j)=>[mix(.012,bolt[j][0],v)+.06,up+mix(-.14,bolt[j][1],v),z],{color:'#fff04a',glow:1.2})
    for(const [x,h,z] of [[-.17,-.14,.03],[-.09,-.2,.06],[.2,-.17,.02],[-.02,-.13,-.1]])s.orb(x,up+h,z,.014,.026,.014,{color:'#4fc3ff',gloss:1,glow:.5},{segs:7})
  })
 },
 'Royal Bee'({s,on,round,crown}){
  const y=Math.max(round.y,crown-.17),r=round.near(y)
  s.sheet(2,40,(v,u)=>{const a=u*2*pi,k=Math.abs(u*5%1-.5)*2;return [sin(a)*(r[1]+.02+v*.02),y+v*(.07+.09*k),r[3]+cos(a)*(r[2]+.02+v*.02)]},gold,{wrap:true})
  loop(s,24,a=>[sin(a)*(r[1]+.02),y,r[3]+cos(a)*(r[2]+.02)],.018,gold)
  on('dangle',()=>{for(const q of [-1,1]){
    s.tube([[q*.08,crown-.04,.05],[q*.11,crown+.13,.09],[q*.2,crown+.22,.16]],[.014,.011],black,{segs:6});s.orb(q*.21,crown+.235,.17,.045,.045,.045,{color:'#ffc21f',pattern:10},{segs:12})
  }})
 },
 Solstice({s,round}){
  const y=round.y,[,w,,z]=round.ring,back=z-.09,mid=y-.05,r=w+.05
  loop(s,28,a=>round.at(a,.02,y+.015),.026,gold);s.orb(...round.at(0,.05,y+.03),.055,.055,.028,{color:'#ff7a1a',gloss:1.5,glow:.7},{segs:14})
  // The disc stands behind the head, and long rays take turns with short ones.
  s.sheet(1,48,(v,u)=>{const a=u*2*pi,q=r+v*.07;return [sin(a)*q,mid+cos(a)*q,back]},{color:'#ffb52e',gloss:.3,glow:.3},{wrap:true})
  for(const i of range(20)){
    const a=i/20*2*pi,long=i%2?.14:.25,dir=[sin(a),cos(a),0]
    if(cos(a)<-.72)continue
    blade(s,[dir[0]*(r+.05),mid+dir[1]*(r+.05),back],[dir[0]*(r+.07+long),mid+dir[1]*(r+.07+long),back],[dir[1],-dir[0],0],i%2?.032:.045,i%2?{color:'#ff8a1f',glow:.8}:{color:'#ffd23b',glow:.9},{fat:.8,cup:.02})
  }
 },
 Firecracker({s,on,round,shell,dome,crown,hatEdge,front}){
  const shellPaint={color:'#e2283f',gloss:1.2,hard:true},y=round.y
  shell(dome((_a,h)=>.05+.03*Math.max(0,h-.2)),shellPaint,{from:hatEdge-.09})
  loop(s,28,a=>round.at(a,.045,y),.024,{color:'#fff6e6',gloss:.7})
  s.tube(range(13).map(i=>{const a=(i/12-.5)*2.7,h=Math.min(crown-.01,y+(crown-y)*cos(a)),k=round.near(h);return [0,h+.055*cos(a)**.5||h,k[3]+sin(a)*(k[2]+.06)]}).filter(p=>p.every(Number.isFinite)),[.04,.04],{color:'#fff6e6',gloss:.8},{flat:.6,segs:8})
  for(const q of [-1,1]){const h=y+.1,k=round.near(h);star(s,[q*(k[1]*.62),h+.01,front(q*k[1]*.62,h)+.075],.07,{color:'#ffd23b',gloss:1,glow:.3})}
  on('dangle',()=>{
    s.tube([[0,crown+.04,0],[.02,crown+.12,0],[-.01,crown+.19,.01]],[.012,.01],{color:'#d9c7a4'},{segs:6})
    star(s,[-.01,crown+.225,.012],.075,{color:'#ffb01f',glow:1.2},{points:8,inner:.4});star(s,[-.01,crown+.225,.02],.045,{color:'#fffbe0',glow:1.3},{points:6,inner:.4})
  })
 },
 'Shark Attack'({s,round,shell,dome,crown,hatEdge,front}){
  const skin={color:'#5f7fa8',pattern:13},y=round.y,f=a=>Math.max(0,cos(a))
  // A whole shark's head: the snout reaches out over the eyes, with teeth under it.
  shell(dome((a,h)=>.06+.12*f(a)**2*smoothstep((h-hatEdge)/.12)+.2*Math.max(0,h-.2)),skin,{from:hatEdge-.09})
  const jaw=(v,a,h,drop)=>{const [x,q,z]=round.at(a,.05+v*.25*Math.max(0,cos(a*1.1))**.7,h);return [x,q-drop*v,z]}
  s.sheet(6,26,(v,u)=>{const p=jaw(v,(u-.5)*2.7,y+.085,.045);p[1]+=.05*sin(v*pi)*f((u-.5)*2.7);return p},skin);s.sheet(5,26,(v,u)=>jaw(v,(u-.5)*2.7,y+.03,-.008),{color:'#e8566f',pattern:13})
  for(const [size,n,k] of [[1.25,11,.94],[.85,8,.55]])for(const i of range(n)){const a=((i+.5)/n-.5)*2.3,[x,h,z]=jaw(k,a,y+.045,.004);s.tube([[x,h,z],[x,h-.062*size,z+.006]],[.026*size,.002],{color:'#fffdf4',gloss:.7},{segs:6,steps:2})}
  for(const q of [-1,1]){const x=q*.165,h=Math.min(crown+.03,y+.21),z=front(x,Math.min(crown-.05,h))+.16+.12*Math.max(0,crown-y-.24);s.orb(x,h,z,.062,.066,.045,{color:'#fffdf4',gloss:.8,hard:true},{segs:16});s.orb(x*.95,h-.004,z+.036,.032,.037,.018,{color:'#0c0f1a',gloss:1,hard:true},{segs:12});s.tube([[x-q*.07,h+.035,z+.02],[x,h+.066,z+.032],[x+q*.075,h+.075,z]],[.02,.022,.014],{color:'#49658c',pattern:13},{segs:8})}
  fin(s,[0,crown+.05,-.03],.27,.34,skin)
 },
 'Drum Major'({s,round,crown,front}){
  const y=round.y,[,w,d,z]=round.ring,top=Math.max(crown+.17,y+.4),cloth={color:'#f8f3e6',pattern:13}
  s.loft([[y-.01,w+.04,d+.04,z],[y+.12,w+.03,d+.03,z],[top,w+.075,d+.075,z],[top+.012,w+.05,d+.05,z]],cloth,{segs:40})
  for(const [h,out] of [[y+.005,.05],[top-.004,.082]])loop(s,32,a=>round.at(a,out,h),.02,gold)
  s.sheet(5,20,(v,u)=>{const a=(u-.5)*1.9,out=.04+v*.13*Math.max(0,cos(a*1.45))**.6;const [x,h,q]=round.at(a,out,y);return [x,h-.05*v,q]},{color:'#14111c',gloss:1.3})
  const f=z+d+.09;s.orb(0,y+.21,f-.01,.085,.1,.022,gold,{segs:18});star(s,[0,y+.21,f+.012],.06,{color:'#e2283f',gloss:.8})
  s.tube(range(9).map(i=>{const a=(i/8-.5)*2.2;return round.at(a,.075+.01*cos(a),y+.13-.07*cos(a))}),[.013,.013],gold,{segs:7})
  // The plume.
  for(const i of range(16)){const h=i/15,a=i*2.4,r=.055*sin(pi*Math.min(1,.18+h*.8));s.orb(sin(a)*r*.6,top+.0+h*.27,f-.06+cos(a)*r*.6-.05*h*h,.05+r*.4,.05,.05+r*.4,{color:i%3?'#e2283f':'#ff5a6b',pattern:10},{segs:8})}
 },
 'Count Strikeula'({s,round,crown,near}){
  const dark={color:'#241d31',pattern:13},y=round.y
  loop(s,28,a=>round.at(a,.014,y+.03*cos(a)),.022,{color:'#17131f',gloss:1})
  s.orb(...round.at(0,.045,y+.03),.04,.05,.024,{color:'#ff1f3d',gloss:1.5,glow:.7},{segs:12})
  for(const q of [-1,1]){
    const h=Math.min(crown-.05,.31),k=near(h),x=q*Math.max(.12,k[1]*.62)
    for(const [paint,z,m] of [[dark,-.02,1],[{color:'#c01f3a',pattern:13},.004,.68]])s.sheet(7,8,(v,u)=>{const c=(u-.5)*2,wide=.125*m*(1-v**1.6);return [x+c*wide+q*(.1*v+.035*v*v),h-.045+v*.27*m+(m<1?.03:0),z+.055*(1-c*c)*(m<1?.15:-.9)*(1-v)+.02*v]},paint)
  }
 },
 'Turkey Legend'({s,on,round,shell,dome,crown,hatEdge,front}){
  const felt={color:'#8a4a24',pattern:15},y=round.y
  shell(dome((_a,h)=>.06+.05*Math.max(0,h-.2)),felt,{from:hatEdge-.09})
  loop(s,28,a=>round.at(a,.04,y),.03,{color:'#a85c2c',pattern:15})
  const h=Math.min(crown-.04,y+.12),f=front(0,h)+.06
  for(const q of [-1,1]){s.orb(q*.105,h+.06,f,.062,.07,.045,{color:'#fffdf4',gloss:.8,hard:true},{segs:16});s.orb(q*.095,h+.055,f+.04,.027,.032,.014,{color:'#14101a',gloss:.9,hard:true},{segs:10})}
  s.tube([[0,h-.005,f-.01],[0,h-.025,f+.09],[0,h-.065,f+.15]],[.062,.045,.004],{color:'#ff9a1f',gloss:.5},{segs:12})
  on('dangle',()=>{s.tube([[.012,h-.01,f+.06],[.055,h-.05,f+.09],[.06,h-.14,f+.075]],[.02,.03,.022],{color:'#e2283f',gloss:.6},{segs:10})
   for(const i of [-1,0,1])s.tube([[i*.04,crown+.05,-.01],[i*.1,crown+.2-Math.abs(i)*.03,-.03]],[.018,.034],{color:['#ff9a1f','#e2283f','#ffd23b'][i+1],pattern:13},{segs:8,flat:.5})})
 },
 Evergreen({s,round,crown,shell,dome,hatEdge}){
  shell(dome(()=>.03),{color:'#1f7a4d',pattern:10},{from:hatEdge-.09})
  const y=round.y,[,w,d,z]=round.ring,green=['#1f7a4d','#278a56','#30995f'],tiers=[[y-.01,.15,.3],[y+.16,.07,.28],[y+.31,-.02,.3]]
  tiers.forEach(([h,out,tall],i)=>{
    const wide=a=>1+.05*cos(a*(14-i*2))
    s.sheet(5,56,(v,u)=>{const a=u*2*pi,k=1-v,r=.03+k*(1-.12*sin(v*pi));return [sin(a)*(w+out)*r*wide(a*k),h+tall*v-.025*k*(.5+.5*cos(a*(14-i*2))),z+cos(a)*(d+out)*r*wide(a*k)]},{color:green[i],pattern:10},{wrap:true})
    s.sheet(1,40,(v,u)=>{const a=u*2*pi,r=1-v*.4;return [sin(a)*(w+out)*r,h+.005,z+cos(a)*(d+out)*r]},{color:'#145436',pattern:13},{wrap:true})
    for(const k of range(9-i*2)){const a=k/(9-i*2)*2*pi+i*.4;s.orb(sin(a)*(w+out)*.93,h+.03,z+cos(a)*(d+out)*.93,.027,.027,.027,{color:bulbs[(k+i)%5],gloss:1,glow:.8},{segs:9})}
  })
  star(s,[0,y+.67,z],.105,{color:'#ffdf4a',gloss:1,glow:1});s.tube([[0,y+.56,z],[0,y+.62,z]],[.018,.014],gold,{segs:7})
 }
}
export function crowning(hat,{s,on,crown,hatEdge,wide,dome,shell,rings,front}){
 const make=hats[hat];if(!make)return
 const ring=wide(hatEdge),round={y:hatEdge,ring,near:wide,at:(a,out,y)=>{const [,w,d,z]=ring;return [sin(a)*(w+out),y,z+cos(a)*(d+out)]}}
 make({s,on,crown,hatEdge,round,near:wide,dome,shell,front:(x,y)=>front(rings,x,y),ice:{color:'#bdeaff',gloss:1.5,hard:true,glow:.28}})
}

const suits={
 'Frost Monarch'(b){
  b.cape({color:'#8fd8ff',gloss:.5},{color:'#eaf8ff',gloss:.4},{trim:snow,wide:1.18,low:.3,points:7,deep:.09});b.ruff(snow,.062)
  const {s}=b,[x,y,z]=b.on(0,b.mid+.02*b.tall,.035);for(const i of range(6)){const a=i*pi/3;s.tube([[x,y,z],[x+sin(a)*.075*b.W,y+cos(a)*.075*b.W,z]],[.009,.006],{color:'#dff6ff',gloss:1,glow:.6},{segs:6,steps:2})}s.orb(x,y,z,.022,.022,.014,{color:'#3fb8ff',gloss:1.5,glow:.7},{segs:10})
 },
 Heartbreaker(b){
  const {s}=b;s.joint(b.id.chest);heart(s,b.on(.085*b.W,b.mid+.1*b.tall,.02),.05,{color:'#ff2f62',gloss:1,glow:.4},.35)
  for(const q of [-1,1])for(const [row,n,long] of [[0,6,.5],[1,5,.33]])for(const i of range(n)){
    const a=mix(.42,2.2,i/(n-1)),r=long*(1-.35*i/(n-1))*b.k,x=q*(.06+.02*i)*b.W,y=b.shoulderY-.02-.035*i*b.tall,z=b.behind(y)-.035-row*.022
    blade(s,[x,y,z],[x+q*sin(a)*r,y+cos(a)*r,z-.09-.05*row],[-q*cos(a),sin(a),.0],.055*b.k,{color:row?'#ffd6e6':'#ffffff',pattern:13},{fat:.7,cup:-.02})
  }
 },
 'Lucky Charm'(b){
  const {s}=b,cloth={color:'#1c7c47',pattern:13}
  // Coat tails, a wide belt with a buckle, and gold cuffs.
  s.joint(...b.sway);for(const q of [-1,1])s.sheet(8,8,(v,u)=>{const x=q*mix(.015,.2,u)*b.W*(1-.25*v*v),y=mix(b.hip+.02,b.knee-.02+.09*u,v);return [x,y,b.behind(b.hip)-.02-.09*v-.03*sin(u*pi)*v]},cloth)
  b.belt({color:'#17131f',gloss:.5},.03);s.joint(b.id.hips);const [x,y,z]=b.on(0,b.hip+.05,.045);buckle(s,[x,y,z],.055,.042,.014)
  b.cuffs(gold);s.joint(b.id.chest);for(const i of range(4)){const a=i*pi/2+pi/4,p=b.on(-.12*b.W,b.mid+.09*b.tall,.022);heart(s,[p[0]+sin(a)*.03,p[1]+cos(a)*.03,p[2]],.031,{color:'#6be06f',gloss:.6,glow:.2},.3,-a)}
 },
 Cloudburst(b){
  b.boots({color:'#e2283f',gloss:1.2},{color:'#fff6e6',gloss:.8})
  const {s}=b;s.joint(b.id.chest);for(const i of range(3)){const y=b.mid+(.12-.13*i)*b.tall;for(const q of [-1,1])s.tube([b.on(0,y,.02),b.on(q*.07*b.W,y,.02)],[.011,.011],{color:'#2c4fd6',gloss:1},{segs:6});s.orb(...b.on(.0,y,.03),.016,.016,.01,gold,{segs:8})}
 },
 'Royal Bee'(b){
  const {s}=b;b.ruff({color:'#ffc21f',pattern:10},.055)
  // Clear wings with dark veins.
  s.joint(b.id.chest);for(const q of [-1,1])for(const [a,long,wide,low] of [[.95,.58,.15,0],[1.75,.4,.115,.07]]){
    const y=b.shoulderY-.06*b.tall-low,z=b.behind(y)-.02,r=long*b.k,tip=[q*(.05+sin(a)*r),y+cos(a)*r,z-.16*b.k],root=[q*.04,y,z],side=[-q*cos(a),sin(a),0]
    blade(s,root,tip,side,wide*b.k,{color:'#cfeffd',gloss:1.4,hard:true,glow:.3},{fat:1.15,rows:12});s.tube([root,tip],[.011,.005],{color:'#4a3a22',gloss:.4},{segs:6})
    for(const k of [.35,.6])for(const e of [-1,1])s.tube([mix3(root,tip,k),mix3(root,tip,k+.2).map((v,i)=>v+side[i]*e*wide*b.k*.8)],[.006,.004],{color:'#4a3a22'},{segs:5,steps:2})
  }
  // The striped tail end and its sting.
  s.joint(b.id.tail);const y=b.hip+.0,z=b.behind(b.hip)
  for(const i of range(5)){const k=i/4;s.orb(0,y-.035*i,z-.045-.075*i,.135*b.W*(1-.6*k*k),.13*(1-.6*k*k),.075,i%2?{color:'#1f1a24',pattern:15}:{color:'#ffc21f',pattern:15},{segs:16})}
  s.tube([[0,y-.15,z-.38],[0,y-.17,z-.47]],[.02,.002],black,{segs:8})
 },
 Solstice(b){
  const {s}=b;b.cuffs(gold);b.belt({...gold},.02,.045)
  // A broad collar of gold and enamel.
  b.collar([[.012,gold],[.05,{color:'#e2283f',gloss:.8}],[.075,gold],[.11,{color:'#1fa7bd',gloss:.8}],[.135,gold],[.165,{color:'#ff7a1a',gloss:.8}],[.19,gold]])
  s.joint(b.id.hips);const [x,y,z]=b.on(0,b.hip+.05,.05);star(s,[x,y,z],.085,{color:'#ffd23b',gloss:1.2,glow:.5},{points:12,inner:.62});s.orb(x,y,z+.015,.035,.035,.02,{color:'#ff7a1a',gloss:1.4,glow:.6},{segs:12})
 },
 Firecracker(b){
  const {s}=b;s.joint(b.id.chest)
  for(const q of [-1,1]){
    const x=q*.12*b.W,y=b.mid+.02,z=b.behind(b.mid+.05)-.1,r=.078*b.k,h=.2*b.tall
    s.loft([[y-h,r*.95,r*.95,0],[y-h*.9,r,r,0],[y+h*.7,r,r,0],[y+h*1.05,r*.72,r*.72,0],[y+h*1.4,r*.12,r*.12,0]],{color:q<0?'#e2283f':'#2c4fd6',gloss:1.1,hard:true},{segs:20,swell:(_a,_y,v)=>{v[0]+=x;v[2]+=z;return 0}})
    for(const k of [-.55,.35])loop(s,16,a=>[x+sin(a)*r*1.02,y+h*k,z+cos(a)*r*1.02],.012,{color:'#fff6e6',gloss:.9})
    s.tube([[x,y-h+.01,z],[x,y-h-.05,z]],[r*.55,r*.85],{color:'#3a3d4d',gloss:1.2,hard:true},{blunt:false,segs:14})
    for(const [k,long,color] of [[.7,.2,'#ff5a1f'],[.48,.15,'#ffb01f'],[.26,.1,'#fff6c0']])s.tube([[x,y-h-.045,z],[x,y-h-.05-long*.4,z-.006],[x,y-h-.05-long,z-.012]],[r*k*.8,r*k,.003],{color,glow:1.1},{segs:10})
    for(const i of range(3)){const a=pi+(i-1)*1.1;blade(s,[x+sin(a)*r*.9,y-h*.35,z+cos(a)*r*.9],[x+sin(a)*r*1.9,y-h*1.15,z+cos(a)*r*1.9],[0,1,0],.05,{color:'#ffd23b',gloss:.9},{fat:.9,rows:4})}
    // Straps over the shoulders.
    s.sheet(14,2,(v,u)=>{const a=v*pi,px=q*.125*b.W+(u-.5)*.04,top=b.shoulderY+.075*b.tall,low=b.mid-.02,back=v>.5,y=mix(low,top,sin(a)**.8),f=b.on(px,Math.min(y,b.neck-.1*b.tall),.014);return [px,y,mix(f[2],b.behind(y)-.012,smoothstep((v-.38)/.24))]},{color:'#3a2a20',gloss:.4})
  }
 },
 'Shark Attack'(b){
  const {s}=b,skin={color:'#5f7fa8',pattern:13};s.joint(b.id.chest)
  // A pale belly, gills, the fin and a tail that swings.
  for(const q of [-1,1])for(const i of range(3)){const y=b.mid+(.13-.05*i)*b.tall;s.tube([b.on(q*.15*b.W,y+.02,.006),b.on(q*.185*b.W,y-.012,.006)],[.009,.006],{color:'#2f4668'},{segs:6})}
  s.sheet(12,14,(v,u)=>{const y=mix(b.hip+.0,b.neck-.12*b.tall,v),c=(u-.5)*2;return b.on(c*.125*b.W*(1-.5*v*v),y,.007)},{color:'#e6edf6',pattern:13})
  s.sheet(10,9,(v,u)=>{const w=1-v**1.7,y=b.mid+.02+(.17*b.tall)*((u-.5)*2*w-.5*v*v);return [0,y,b.behind(Math.min(y,b.neck-.12*b.tall))+.03-.27*b.k*v]},skin)
  for(const q of [-1,1])s.sheet(10,9,(v,u)=>{const w=1-v**1.7,y=b.mid+.02+(.17*b.tall)*((u-.5)*2*w-.5*v*v);return [q*.034*(1-v)*sin(u*pi),y,b.behind(Math.min(y,b.neck-.12*b.tall))+.03-.27*b.k*v]},skin)
  for(const [side,q] of [['R',-1],['L',1]]){s.joint(b.id['elbow'+side]);const x=q*b.shoulderX;blade(s,[x+q*.05,b.elbow-.03,-.04],[x+q*.15,b.wrist+.06,-.24*b.k],[0,.8,-.4],.07*b.k,skin,{fat:.8})}
  s.joint(b.id.tail);const h=b.hip-.0,t=b.behind(h);s.tube([[0,h+.01,t+.05],[0,h-.04,t-.12],[0,h-.02,t-.3]],[.13*b.W,.085,.034],skin,{segs:14})
  for(const [up,long] of [[1,.26],[-1,.17]])blade(s,[0,h-.02,t-.26],[0,h-.02+up*long,t-.44-.03*up],[0,-up*.35,1],.05,skin,{fat:.62,out:[1,0,0],cup:.012})
 },
 'Drum Major'(b){
  const {s}=b;s.joint(b.id.chest)
  // Braid across the chest, longer toward the top.
  for(const i of range(5)){const y=b.mid+(-.12+.07*i)*b.tall,wide=(.075+.017*i)*b.W
    s.tube(range(7).map(k=>b.on((k/3-1)*wide,y+.012*Math.abs(k/3-1),.012)),[.011,.011],gold,{segs:7});for(const q of [-1,0,1])s.orb(...b.on(q*wide,y+(q?.012:0),.018),.018,.018,.012,gold,{segs:10})}
  b.sash({color:'#f8f3e6',gloss:.4});b.cuffs(gold)
  for(const q of [-1,1]){
    s.joint(b.id['clav'+(q<0?'R':'L')]);const x=q*(b.shoulderX+.004),y=b.shoulderY+.09*b.k
    s.orb(x,y,0,.105*b.k,.026,.1*b.k,gold,{segs:18});loop(s,18,a=>[x+sin(a)*.1*b.k,y,cos(a)*.096*b.k],.016,gold)
    for(const i of range(13)){const a=q*pi/2+(i/12-.5)*3.3,px=x+sin(a)*.104*b.k,pz=cos(a)*.1*b.k;s.tube([[px,y,pz],[px+sin(a)*.012,y-.062,pz+cos(a)*.012]],[.011,.009],{color:'#ffd66b',gloss:.8},{segs:5,steps:2})}
  }
 },
 'Count Strikeula'(b){
  b.cape({color:'#221a2e',pattern:13},{color:'#c01f3a',pattern:13},{wide:1.35,low:.2,points:5,deep:.17})
  const {s}=b;s.joint(b.id.chest)
  // The collar stands up behind the head.
  for(const [out,paint] of [[0,{color:'#221a2e',pattern:13}],[-.014,{color:'#c01f3a',pattern:13}]])s.sheet(6,24,(v,u)=>{const a=pi+(u-.5)*3.5,tip=Math.abs(u-.5)*2,r=1+v*(.45+.25*tip);return [sin(a)*(b.nw+.055+out)*r,b.neck-.05+v*(.11+.12*tip**1.5)*b.k,b.nz+cos(a)*(b.nd+.055+out)*r]},paint)
  b.sash({color:'#c01f3a',gloss:.5},.034);const p=b.on(0,b.mid+.04*b.tall,.03);s.orb(...p,.034,.034,.014,gold,{segs:14});s.orb(p[0],p[1],p[2]+.008,.021,.021,.013,{color:'#ff1f3d',gloss:1.4,glow:.6},{segs:10})
 },
 'Turkey Legend'(b){
  const {s}=b,colors=['#e2283f','#ff9a1f','#ffd23b','#1fa88f','#8042e6'];s.joint(b.id.spine)
  const y=b.hip+.12*b.tall,z=b.behind(y)-.03
  for(const [row,n,long,wide] of [[0,11,.74,.1],[1,8,.5,.085]])for(const i of range(n)){
    const a=(i/(n-1)-.5)*(row?2.5:2.85),r=long*b.k,dir=[sin(a),cos(a)],from=[dir[0]*.04,y+dir[1]*.03,z-.05+row*.03],to=[dir[0]*r,y+dir[1]*r,z-.13+row*.04],side=[dir[1],-dir[0],0]
    blade(s,from,to,side,wide*b.k,{color:row?'#7a3d1c':colors[i%5],pattern:13},{fat:1.25,cup:.015,rows:9});s.tube([from,mix3(from,to,.9)],[.011,.004],{color:row?'#c98a4a':'#fff1d0'},{segs:5,steps:4})
    if(!row){const m=mix3(from,to,.84);s.orb(m[0],m[1],m[2]+.022,.036*b.k,.036*b.k,.01,{color:'#fff1d0',gloss:.3},{segs:10})}
  }
  // A turkey is three strikes in a row.
  s.joint(b.id.chest);for(const i of range(3)){const x=(i-1)*.115*b.W,h=b.mid+.03*b.tall,r=.036*b.k;for(const q of [-1,1])s.tube([b.on(x-r,h-q*r*1.25,.012),b.on(x+r,h+q*r*1.25,.012)],[.013,.013],{color:'#ffd23b',gloss:.8,glow:.5},{segs:7,steps:3})}
 },
 Evergreen(b){
  const {s}=b
  // Branches around the hips, and lights wound around everything above.
  s.joint((_x,y)=>{const t=Math.max(0,Math.min(1,(b.hip-y)/.25));return [[b.id.hips,1-.35*t],[b.id.tail,.35*t]]})
  for(const [y,out,tall,color] of [[b.hip-.1,.17,.19,'#1f7a4d'],[b.hip+.02,.1,.16,'#2b9159']]){
    const r=b.ring(b.hip+.05);s.sheet(4,60,(v,u)=>{const a=u*2*pi,k=1-v,w=.014+out*k*(1+.12*cos(a*15));return [sin(a)*(r[1]+w),y+tall*v-.03*k*(.5+.5*cos(a*15)),r[3]+cos(a)*(r[2]+w)]},{color,pattern:10},{wrap:true})
    for(const i of range(9)){const a=i/9*2*pi+out*9;s.orb(sin(a)*(r[1]+out*.93),y+.02,r[3]+cos(a)*(r[2]+out*.93),.024,.024,.024,{color:bulbs[i%5],gloss:1,glow:.8},{segs:9})}
  }
  s.joint(b.bend);const at=t=>{const y=mix(b.hip+.17*b.tall,b.neck-.17*b.tall,t),r=b.ring(y),a=t*2.2*2*pi;return [sin(a)*(r[1]+.018),y,r[3]+cos(a)*(r[2]+.018)]}
  s.tube(range(41).map(i=>at(i/40)),[.009,.009],{color:'#0f3d28'},{segs:5,steps:80});for(const i of range(16))s.orb(...at((i+.5)/16),.021,.026,.021,{color:bulbs[i%5],gloss:1,glow:.9},{segs:9})
  b.ruff({color:'#ffffff',pattern:10},.04)
 }
}
const mix3=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t)),smoothstep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
export function regalia(name,{s,id,W,tall,hip,neck,shoulderY,shoulderX,mid,b:belly,shirt,wrist,elbow,knee,legX,thickArm,front,ringAt,nw,nz,nd,tin}){
 const make=suits[name];if(!make)return
 const ring=y=>{const r=ringAt(shirt,y);return [r[0],r[1],r[2],r[3]??0]},behind=y=>{const r=ring(y);return r[3]-r[2]}
 // The torso bends over three joints, as the shirt does.
 const bend=(_x,y)=>{const low=smoothstep((y-hip+.03*tall)/(.16*tall)),high=smoothstep((y-hip-.17*tall)/(.14*tall));return [[id.hips,1-low],[id.spine,low*(1-high)],[id.chest,low*high]]}
 const sides=[['R',-1],['L',1]]
 make({s,id,W,tall,hip,neck,shoulderY,shoulderX,mid,knee,wrist,elbow,nw,nz,nd,ring,behind,bend,k:Math.min(1.15,Math.max(.78,tall*(.6+.4*W))),
   on:(x,y,out)=>[x,y,front(shirt,x,y)+out],
   sway:[(_x,y)=>{const t=smoothstep((hip-y)/.45);return [[id.hips,1-.6*t],[id.tail,.6*t]]}],
   // Down the back from the shoulders, with a lining. Its lower part swings with the tail.
   cape(outer,inner,{trim,wide,low,points,deep}){
     s.joint((x,y)=>{const t=smoothstep((hip-y)/.5);return y>hip+.02?bend(x,y):[[id.hips,1-.55*t],[id.tail,.55*t]]})
     const top=neck-.06*tall,floor=low,spread=(u,v,out=0)=>{
       const c=(u-.5)*2,point=Math.abs((u*points)%1-.5)*2,y=mix(top-.05*c*c*tall,floor+deep*(1-point)*v**6,v),half=mix(shoulderX*.86,shoulderX*wide*1.15,smoothstep(v*1.2)),fold=.022*v*cos(u*points*2*pi)
       const h=Math.max(hip-.05,y),z=behind(Math.min(h,neck-.12*tall))-.028-.17*v**1.3-belly*.2
       return [c*half,y,z+.1*c**4*(1-v*.4)+fold+out]
     }
     s.sheet(16,points*8,(v,u)=>spread(u,v),outer);s.sheet(16,points*8,(v,u)=>spread(u,v,.012),inner)
     if(trim){s.tube(range(points*6+1).map(i=>spread(i/(points*6),1)),[.04,.04],trim,{segs:7,steps:points*8});for(const u of [0,1])s.tube(range(9).map(i=>spread(u,i/8)),[.03,.036],trim,{segs:7})}
   },
   // Something thick around the neck, lower in front.
   ruff(paint,r){s.joint(id.chest);loop(s,24,a=>[sin(a)*(nw+.06+.05*W),neck-.045-.035*cos(a),nz+cos(a)*(nd+.06)],r,paint)},
   collar(steps){s.joint(id.chest);steps.slice(1).forEach(([out,paint],i)=>{const from=steps[i][0];s.sheet(2,40,(v,u)=>{const a=(u-.5)*2*pi,r=mix(from,out,v),x=sin(a)*(nw+r*W*1.05),z0=nz+cos(a)*(nd+r*.55),y=neck+.0-r*(.62+.35*Math.max(0,cos(a)))*tall,q=Math.min(ring(y)[1]*.97,Math.abs(x)),f=front(shirt,q,y)+.022,g=ring(y);return [x,y+.012,cos(a)>0?Math.max(z0,f*cos(a)**.35):Math.min(z0,(2*g[3]-f)*Math.abs(cos(a))**.35)]},paint,{wrap:true})})},
   belt(paint,out,h=.05){s.joint(id.hips);const r=ring(hip+.05);s.loft([0,.5,1].map(t=>[hip+.05-h+t*h*2,r[1]+out-.008*Math.abs(t-.5),r[2]+out-.008*Math.abs(t-.5),r[3],2.3]),paint,{open:true,segs:36})},
   sash(paint,half=.045){s.joint(bend);s.sheet(20,3,(v,u)=>{const c=mix(-.19,.19,v)*W,y=mix(neck-.13*tall,hip+.1*tall,v)+(u-.5)*half*2;return [c,y,front(shirt,c,y)+.02]},paint);s.sheet(20,3,(v,u)=>{const c=mix(-.19,.19,v)*W,y=mix(neck-.13*tall,hip+.1*tall,v)+(u-.5)*half*2,g=ring(y);return [c,y,2*g[3]-front(shirt,c,y)-.02]},paint)},
   cuffs(paint){for(const [side,x] of sides){s.joint(id['elbow'+side]);const r=tin?.075:Math.max(.082,thickArm*1.18+.02);for(const y of [wrist+.03,wrist+.075])loop(s,16,a=>[x*shoulderX+sin(a)*r,y,cos(a)*r],.017,paint)}},
   boots(paint,rim){for(const [side,x] of sides){s.joint(id['knee'+side]);const r=Math.max(.098,.098*W),top=Math.min(.36,knee-.09),lx=x*legX;s.tube([[lx,top,0],[lx,.2,0],[lx,.085,.004]],[r*1.06,r*.95,r*.98],paint,{blunt:false,segs:18});loop(s,16,a=>[lx+sin(a)*r*1.06,top,cos(a)*r*1.06],.016,rim)}}
 })
}
export const made=costumes.map(c=>[!!hats[c.name],!!suits[c.name]])
