// Shoes of every shape. Bowling shoes are in figure.js, with the feet of robots.
// Everything is measured from the floor, with the toes along +z.
import {patterns} from './sculpt.js'

const {sin,cos,PI,abs,min,max,sign}=Math,mix=(a,b,t)=>a+(b-a)*t
const range=n=>Array.from({length:n},(_,i)=>i),power=(v,p)=>sign(v)*abs(v)**p
// How far a pair lifts the ankle off its usual height. The legs grow by as much.
const lifts={'High heels':.085,'Disco boots':.085,'Cowboy boots':.028,'Combat boots':.022,'Roller skates':.085,Trainers:.014}
export const liftOf=style=>lifts[style]??0
// Values along the foot, from heel to toe, eased from one to the next.
function along(list,z){
 if(z<=list[0][0])return list[0].slice(1)
 for(let i=1;i<list.length;i++)if(z<=list[i][0]){const [a,b]=[list[i-1],list[i]],t=(z-a[0])/(b[0]-a[0]),k=t*t*(3-2*t);return [1,2,3].map(n=>mix(a[n]??1,b[n]??1,k))}
 return list.at(-1).slice(1)
}
const white='#fffaf0',dark='#1b1720',rubber='#f4efe4'
// What each pair looks like before anyone dyes it. `main` and `trim` are the shirt's.
const own={
 'High-tops':c=>c.main,Trainers:()=>'#f3f4f8','Slip-ons':()=>white,Loafers:()=>'#6e3a22',Sandals:()=>'#a8693a','High heels':()=>'#d81e3a',
 'Sheepskin boots':()=>'#c08a55','Combat boots':()=>'#26232b','Cowboy boots':()=>'#8a4b26','Disco boots':()=>'#d5dbea','Roller skates':()=>white,'Bunny slippers':()=>'#f7c3d6'
}
// One foot. `o` is its middle, `k` its size, `shin(y)` how wide the leg is at a height and
// `calf` puts what follows on the joints of the shin. `foot` does so for the foot.
export function cobble(s,{style,side,o,k,c,dye,shade,shin,knee,calf:shinward,foot:footward,skin,bare,under}){
 const r=liftOf(style),color=dye??own[style](c),thin=s.detail<.6,rows=thin?10:22,cols=thin?10:22
 // Wide flares hide the leg of a boot, so that is left out.
 const all=s,none={sheet(){},tube(){},orb(){}},calf=()=>{shinward();if(under)s=none},foot=()=>{s=all;footward()}
 const wide=.082*k,long=.15*k,mid=.045,at=z=>mid+z*long
 // Everything below runs from -1 at the heel to 1 at the toes.
 const outline=(z,[toe=.5,heel=.5]=[])=>max(0,1-abs(z)**(z>0?2.6:3))**(z>0?toe:heel)*(z>0?1+.06*sin(z*PI):1-.1*sin(-z*PI))
 const ends=v=>sin((v-.5)*PI)
 // The upper: a dome over each step of the foot. `shape` gives its foot and its top.
 const upper=(shape,paint,{grow=0,from=-1,to=1,square,stretch=1,arch=.62}={})=>s.sheet(rows,cols,(v,u)=>{
   const z=from===-1&&to===1?ends(v):mix(from,to,v),a=(u-.5)*PI,[low,high,w=1]=along(shape,z),x=outline(z,square)*(wide*w+grow)
   return [o+x*power(sin(a),.8),low+(high-low+grow)*max(0,cos(a))**arch*(outline(z,square)>0?1:0),at(z*stretch)+grow*z]
 },paint)
 // A slab under it, between two heights along the foot.
 const slab=(shape,paint,{grow=.006,square,from=-1,to=1,stretch=1}={})=>s.sheet(rows,thin?10:20,(v,u)=>{
   const z=from===-1&&to===1?ends(v):mix(from,to,v),a=u*2*PI,[low,high,w=1]=along(shape,z),x=outline(z,square)*(wide*w+grow),edge=(v===0||v===1)?0:1
   return [o+x*power(sin(a),.45),mix(low,high,.5)+(high-low)/2*power(cos(a),.45)*edge,at(z*stretch)+grow*z]
 },paint,{wrap:true})
 // A line across the foot, resting on the upper.
 const strap=(shape,z,z1,size,paint,{reach=1,lift=.004,flat,square}={})=>s.tube(range(9).map(i=>{const a=(i/8-.5)*PI*reach,q=mix(z,z1,i/8),[low,high,w=1]=along(shape,q);return [o+outline(q,square)*wide*w*power(sin(a),.8)*1.02,low+(high-low)*max(0,cos(a))**.62+lift,at(q)]}),[size,size],paint,{segs:6,steps:thin?8:14,flat})
 const laces=(shape,zs,paint=white,size=.0065)=>{for(const z of zs)strap(shape,z,z,size,{color:paint},{reach:.42})}
 // The leg of a boot. It goes over whatever the leg wears.
 const ankle=.1+r,shaft=(top,paint,{out=.012,least=.066,flare=0,low=ankle-.035,dip=0,swell}={})=>{
   calf();s.sheet(thin?6:14,thin?14:28,(v,u)=>{
     const a=(u-.5)*2*PI,y=mix(low,top,v),w=max(least,shin(y)+out)*(1+flare*v*v)*mix(.84,1,min(1,v*4))+(swell?.(v)??0)
     return [o+sin(a)*w,y-dip*v**4*cos(a*2),cos(a)*w*1.04-.004]
   },paint,{wrap:true})
   // The lining, for whoever looks in from above.
   s.sheet(2,thin?14:28,(v,u)=>{const a=(.5-u)*2*PI,t=mix(.55,1,v),y=mix(low,top,t),w=max(least,shin(y)+out)*(1+flare*t*t)+(swell?.(t)??0)-.003;return [o+sin(a)*w,y-dip*t**4*cos(a*2),cos(a)*w*1.04-.004]},{color:shade(paint.color,-.45),gloss:.05},{wrap:true});foot()
   return (v,lift=.004)=>{const y=mix(low,top,v),w=max(least,shin(y)+out)*(1+flare*v*v)*mix(.84,1,min(1,v*4))+(swell?.(v)??0)+lift;return {y,w,point:a=>[o+sin(a)*w,y-dip*v**4*cos(a*2),cos(a)*w*1.04-.004]}}
 }
 const ring=(hoop,size,paint)=>{calf();s.tube(range(21).map(i=>hoop.point(i/20*2*PI)),[size,size],paint,{segs:7,steps:thin?14:30,blunt:false});foot()}
 const reach=(up,least=.17)=>min(knee-.085,max(least+r,mix(ankle,knee,up)))
 // A bare foot for shoes that do not cover it, as far as the leg it grows from.
 const naked=shape=>upper(shape,skin,{grow:-.005})
 const flatFoot=[[-1,.02,.07,.8],[-.5,.02,.13,.84],[-.1,.02,.135,.86],[.35,.02,.09,.94],[.8,.02,.055,.96],[1,.02,.035,.9]]
 const leather={color,gloss:1.1,hard:true},matte={color,gloss:.3}
 foot()
 if(style==='High-tops'){
   const canvas={color,gloss:.05,pattern:patterns.denim},form=[[-1,.03,.1,.95],[-.5,.03,.15,.98],[-.1,.03,.148],[.35,.03,.1],[.7,.03,.082],[1,.03,.06]]
   slab([[-1,.002,.042],[1,.002,.042]],{color:rubber},{grow:.009});slab([[-1,.02,.027],[1,.02,.027]],{color:c.trim},{grow:.0115})
   upper(form,canvas);upper(form,{color:rubber,gloss:.6},{from:.58,to:1,grow:.005})
   const leg=shaft(max(ankle+.07,.17),canvas,{out:.008,least:.07});ring(leg(1),.007,{color:c.trim})
   laces(form,[-.02,.16,.34,.52])
   calf();for(const y of [.3,.62]){const p=leg(y,.004);s.tube([p.point(-.4),p.point(0),p.point(.4)],[.0065,.0065],{color:white},{segs:6})}
   const badge=leg(.45,.001);s.tube([badge.point(side*PI/2),badge.point(side*PI/2).map((v,i)=>v+(i?0:side*.006))],[.026,.026],{color:white},{segs:14,blunt:false});foot()
 }
 if(style==='Trainers'){
   const form=[[-1,.05,.12,.94],[-.5,.05,.155,.98],[-.1,.05,.152],[.35,.05,.11],[.7,.045,.092],[1,.04,.07]]
   slab([[-1,.014,.06,1.04],[-.5,.002,.066,1.05],[.4,.002,.05,1.04],[1,.018,.046]],{color:'#ffffff'},{grow:.013})
   slab([[-1,.016,.03,1.05],[-.5,.001,.02,1.06],[.4,.001,.016,1.05],[1,.02,.032]],{color:c.main},{grow:.0145})
   upper(form,{color,gloss:.1,pattern:patterns.felt})
   upper(form,{color:c.trim,gloss:.4},{from:.62,to:.995,grow:.004});upper(form,{color:c.trim,gloss:.4},{from:-.995,to:-.66,grow:.004})
   for(const q of [-1,1])for(const z of [-.34,-.14])s.tube(range(6).map(i=>{const t=i/5,zz=z+.34*t,[low,high]=along(form,zz),a=mix(1.42,.55,t);return [o+q*outline(zz)*wide*power(sin(a),.8)*1.03,low+(high-low)*cos(a)**.62+.002,at(zz)]}),[.0085,.0085],{color:c.main,gloss:.6},{segs:6,steps:8})
   laces(form,[0,.16,.32,.47]);s.tube(range(13).map(i=>{const a=i/12*2*PI;return [o+sin(a)*.056*k,.15-.008*cos(a),cos(a)*.062*k-.014]}),[.014,.014],{color:c.main,gloss:.1},{segs:7,blunt:false})
 }
 if(style==='Slip-ons'){
   const form=[[-1,.03,.09,.96],[-.5,.03,.118],[-.1,.03,.13],[.35,.03,.1],[.7,.03,.08],[1,.03,.058]]
   if(bare)naked(flatFoot)
   slab([[-1,.002,.042],[1,.002,.042]],{color:'#ffffff'},{grow:.008});slab([[-1,.026,.031],[1,.026,.031]],{color:dye??dark},{grow:.0095})
   // Checks, drawn on the cloth.
   const check=dye??dark;upper(form,{color:white,gloss:.1})
   const n=thin?0:9;for(let i=0;i<n;i++)for(let j=0;j<8;j++)if((i+j)%2)s.sheet(2,2,(v,u)=>{const z=mix(-.05,.93,(i+v)/n),a=((j+u)/8-.5)*PI*.94,[low,high]=along(form,z);return [o+outline(z)*(wide+.0022)*power(sin(a),.8),low+(high-low+.0022)*cos(a)**.62,at(z)]},{color:check,gloss:.1})
   for(const q of [-1,1])s.orb(o+q*.046*k,.104,at(-.12),.017,.03,.03,{color:dark,pattern:patterns.ribs},{segs:9})
 }
 if(style==='Loafers'){
   const form=[[-1,.032,.1,.9],[-.55,.032,.112,.93],[-.2,.032,.1,.96],[0,.032,.122,.97],[.35,.032,.1],[.75,.03,.075,.97],[1,.028,.05,.9]],sole={color:'#2d1a12',gloss:.5}
   if(bare)naked(flatFoot)
   slab([[-1,.002,.034],[-.42,.002,.034],[-.36,.018,.034],[.1,.012,.03],[1,.008,.03]],sole,{grow:.006})
   upper(form,leather);strap(form,.12,.12,.014,{...leather,color:shade(color,-.18)},{reach:.96,flat:.45});strap(form,.17,.17,.005,{color:'#ffc53d',gloss:1.5,hard:true},{reach:.34,lift:.013})
   // The seam around the toe.
   s.tube(range(15).map(i=>{const t=i/14*2-1,z=.28+.5*(1-t*t)**.5,a=t*.92,[low,high]=along(form,z);return [o+outline(z)*wide*power(sin(a),.8),low+(high-low)*cos(a)**.62+.003,at(z)]}),[.0055,.0055],{...leather,color:shade(color,-.25)},{segs:5,steps:thin?10:24})
 }
 if(style==='Sandals'){
   naked(flatFoot)
   if(!thin)for(let i=0;i<5;i++){const x=(i-2)*.03*k,z=.93-.05*(i-2+side*.8)**2*.5;s.orb(o+x,.042,at(z),.0155*k,.016,.022*k,skin,{segs:8})}
   slab([[-1,.002,.024],[1,.002,.024]],{color:'#5a3520'},{grow:.011});slab([[-1,.02,.034],[1,.02,.034]],{color:'#d9ad78',pattern:patterns.felt},{grow:.009})
   for(const [z,size] of [[.52,.016],[.16,.016]])strap(flatFoot,z,z,size,matte,{flat:.5,lift:.002})
   strap(flatFoot,-.3,-.3,.012,matte,{flat:.5,lift:-.002});for(const z of [.52,.16])s.orb(o+side*.05*k,along(flatFoot,z)[1]-.004,at(z)+.004,.013,.013,.013,{color:'#ffd66b',gloss:1.4,hard:true},{segs:8})
 }
 if(style==='High heels'){
   // The foot stands on its toes, with the heel `r` higher than they are.
   const low=[[-1,r+.01],[-.55,r+.006],[-.1,r*.62],[.28,.02],[.5,.008],[1,.008]],slim=[.8,.5],form=low.map(([z,y],i)=>[z,y+.008,y+[.068,.066,.03,.05,.05,.02][i],[.72,.74,.72,.92,.94,.8][i]])
   const body=low.map(([z,y],i)=>[z,y+.01,y+[.075,.13,.118,.066,.042,.018][i],[.68,.7,.72,.86,.9,.7][i]])
   upper(body,skin,{grow:-.003,square:slim,stretch:1.08})
   slab(low.map(([z,y],i)=>[z,y-.004,y+.01,[.72,.74,.66,.92,.95,.8][i]]),{color:dye?shade(color,-.45):'#1b1720',gloss:.9,hard:true},{grow:.003,square:slim,stretch:1.08})
   // The cup of the heel and the toe are closed, and the instep is open.
   upper(form,leather,{from:.38,to:1,grow:.006,square:slim,stretch:1.08});upper(form,leather,{from:-1,to:-.58,grow:.006,square:slim,stretch:1.08})
   s.sheet(thin?6:12,4,(v,u)=>{const q=mix(-.6,.42,v);return [0,0,0].map((_,i)=>{const [y,top,w]=along(form,q),x=outline(q,slim)*(wide*w+.006);return [o+x,mix(y,y+mix(.034,.022,v),u),at(q*1.08)][i]})},leather)
   s.sheet(thin?6:12,4,(v,u)=>{const q=mix(.42,-.6,v),[y,top,w]=along(form,q),x=outline(q,slim)*(wide*w+.006);return [o-x,mix(y,y+mix(.022,.034,v),u),at(q*1.08)]},leather)
   s.tube([[o,r+.022,at(-.84)],[o,r*.55,at(-.95)],[o,.004,at(-.97)]],[.036*k,.016,.0125],leather,{segs:12,steps:10,blunt:false})
   // A strap around the ankle with a buckle.
   calf();if(bare){const w=max(.05,shin(ankle+.035)+.006);s.tube(range(21).map(i=>{const a=i/20*2*PI;return [o+sin(a)*w,ankle+.035,cos(a)*w]}),[.0095,.0095],leather,{segs:7,blunt:false});s.orb(o+side*w,ankle+.035,0,.007,.016,.014,{color:'#ffd66b',gloss:1.5,hard:true},{segs:8})}foot()
 }
 if(style==='Sheepskin boots'){
   const suede={color,gloss:.02,pattern:patterns.felt},wool={color:shade(color,.78),gloss:.02,pattern:patterns.fur},form=[[-1,.03,.12,1],[-.5,.03,.17,1.04],[-.1,.03,.17,1.06],[.35,.03,.125,1.08],[.7,.03,.105,1.06],[1,.03,.075]]
   slab([[-1,.002,.038,1.03],[1,.002,.038,1.06]],{color:shade(color,-.42)},{grow:.01});upper(form,suede,{grow:.006})
   const leg=shaft(reach(.55,.24),suede,{out:.017,least:.088,swell:v=>.006*sin(v*PI*3)*(1-v)});ring(leg(1),.021,wool);ring(leg(.93,.002),.016,wool)
   // Seams up the back and around the heel.
   calf();s.tube(range(6).map(i=>leg(i/6,.002).point(PI)),[.005,.005],{color:shade(color,-.25)},{segs:5});foot()
   s.tube(range(13).map(i=>{const t=i/12*2-1,z=-.25-.3*(1-abs(t)),a=t*1.45,[low,high]=along(form,z);return [o+outline(z)*wide*1.1*power(sin(a),.8),low+(high-low)*cos(a)**.62+.006,at(z)]}),[.0048,.0048],{color:shade(color,-.25)},{segs:5})
 }
 if(style==='Combat boots'){
   const form=[[-1,.05,.14,.96],[-.5,.05,.18],[-.1,.05,.172],[.3,.05,.125],[.7,.045,.11,1.02],[1,.04,.08]],sole={color:'#121015',gloss:.3}
   slab([[-1,.022,.056],[1,.022,.056]],sole,{grow:.012});slab([[-1,.002,.03],[-.34,.002,.03],[-.28,.016,.03],[.02,.016,.03],[.08,.002,.03],[1,.002,.03]],sole,{grow:.01})
   slab([[-1,.052,.057],[1,.05,.055]],{color:'#ffd23b'},{grow:.0125});upper(form,leather);upper(form,leather,{from:.6,to:1,grow:.004})
   const leg=shaft(reach(.5,.23),leather,{out:.01,least:.074});ring(leg(1),.012,{...leather,color:shade(color,-.3)})
   const lace=dye?white:'#e9e2d2';laces(form,[.02,.2,.38],lace);calf();for(const v of [.2,.42,.64,.86]){const p=leg(v,.005);s.tube([p.point(-.38),p.point(0),p.point(.38)],[.0065,.0065],{color:lace},{segs:6});for(const q of [-.42,.42])s.orb(...p.point(q),.0085,.0085,.0085,{color:'#c9ccd6',gloss:1.3,hard:true},{segs:6})}foot()
 }
 if(style==='Cowboy boots'){
   const form=[[-1,.05,.13,.9],[-.5,.045,.185,.92],[-.1,.034,.168,.92],[.35,.022,.1,.94],[.7,.02,.07,.84],[1,.022,.042,.6]],point=[.85,.5],sole={color:shade('#5a3018',-.2),gloss:.6}
   slab([[-1,.04,.054,.92],[-.4,.036,.05,.92],[.2,.006,.024,.96],[.7,.004,.022,.86],[1,.008,.024,.6]],{color:'#d8b483'},{square:point,stretch:1.16,grow:.007})
   slab([[-1,.002,.044,.8],[-.4,.002,.044,.84]],sole,{from:-.98,to:-.4,square:point,stretch:1.16,grow:.003});upper(form,leather,{square:point,stretch:1.16})
   const leg=shaft(reach(.72,.27),leather,{out:.016,least:.078,flare:.1,dip:.02}),stitch={color:dye?c.trim:'#ffe2ad',gloss:.4};ring(leg(1),.007,stitch)
   // Curls of stitching up each side, and a flame on the toe.
   calf();for(const q of [-1,1])for(const m of [-1,1])s.tube(range(thin?8:18).map(i=>{const t=i/(thin?7:17);return leg(mix(.25,.9,t),.003).point(q*PI/2+m*.52*abs(sin(t*PI*2))*(1-.35*t))}),[.0045,.0045],stitch,{segs:5,steps:thin?10:30})
   for(const m of [-1,1]){const p=leg(.97,0),a=p.point(m*PI/2);s.tube([a,[a[0]+m*.014,a[1]+.012,a[2]],[a[0]+m*.012,a[1]-.06,a[2]]],[.01,.01,.01],{...leather,color:shade(color,-.2)},{segs:6})}foot()
   for(const m of [-1,0,1])s.tube(range(5).map(i=>{const z=mix(.34,.74-abs(m)*.14,i/4),a=m*.55*(1-i/6),[low,high,w]=along(form,z);return [o+outline(z,point)*wide*w*power(sin(a),.8),low+(high-low)*cos(a)**.62+.003,mid+z*long*1.16]}),[.004,.004],stitch,{segs:5})
 }
 if(style==='Disco boots'){
   // Patent leather up to the knee on a thick sole that glitters.
   const shine={color,gloss:1.6,hard:true},form=[[-1,.085,.18,.94],[-.5,.085,.235,.96],[-.1,.08,.225,.96],[.35,.065,.16],[.7,.06,.135],[1,.06,.1]],glitter={color:'#ffffff',hard:true,gloss:1.5,each:undefined}
   const tints=[[1,.42,.75],[1,.82,.35],[.45,.85,1],[.8,.6,1]],spark={...glitter,each:i=>{const h=abs(sin(i*12.9898)*43758.5453)%1,t=tints[floor4(h)];return t.map(v=>min(1,v*(.55+.6*(abs(sin(i*78.233)*9631)%1))))}}
   slab([[-.36,.002,.045],[.1,.002,.064],[1,.002,.064]],spark,{from:-.3,to:1,grow:.012});slab([[-1,.05,.092],[-.2,.048,.088],[.2,.03,.07],[1,.03,.068]],spark,{grow:.011})
   s.loft([[.002,.062*k,.05*k],[.03,.056*k,.045*k],[.085,.066*k,.056*k]].map(([y,w,d])=>[y,w,d,at(-.66),2.6]),spark,{segs:18,swell:(a,y,v)=>{v[0]+=o;return 0}})
   upper(form,shine);const leg=shaft(knee-.075,shine,{out:.013,least:.07,flare:.06,low:ankle-.01}),edge={color:dye?c.trim:'#ff50ae',gloss:1.4,hard:true};ring(leg(1),.011,edge)
   // A lightning bolt down the outside.
   calf();const bolt=[[.9,.2],[.6,-.22],[.58,.1],[.25,-.12],[.55,.34],[.57,.02]],pin=bolt.map(([v,a])=>leg(v,.006).point(side*(PI/2+a*1.3)))
   s.sheet(1,2,(v,u,i,j)=>pin[[[0,5,4],[1,2,3]][side>0?i:1-i][j]],edge);s.sheet(1,2,(v,u,i,j)=>pin[[[0,5,4],[1,2,3]][side>0?1-i:i][j]],edge);foot()
 }
 if(style==='Roller skates'){
   const form=[[-1,.09,.18,.94],[-.5,.09,.235,.96],[-.1,.09,.225,.96],[.35,.09,.165],[.7,.09,.145],[1,.09,.12]],wheel={color:dye?c.trim:'#ff50ae',gloss:.8},metal={color:'#c3c9d6',gloss:1.3,hard:true}
   slab([[-1,.082,.096],[1,.082,.096]],{color:dark},{grow:.006});slab([[-1,.068,.08,.55],[1,.068,.08,.55]],metal,{grow:-.004});upper(form,leather)
   const leg=shaft(reach(.5,.25),leather,{out:.01,least:.072}),stripe={color:dye?c.trim:'#46c8ff',gloss:.5};ring(leg(1),.01,stripe);ring(leg(.84,.001),.007,{color:dye?white:'#ffd23b'})
   laces(form,[.02,.2,.38],dye?white:'#ff50ae');calf();for(const v of [.3,.55]){const p=leg(v,.005);s.tube([p.point(-.38),p.point(0),p.point(.38)],[.0065,.0065],{color:dye?white:'#ff50ae'},{segs:6})}foot()
   for(const z of [-.62,.6]){s.tube([[o-.05*k,.036,at(z)],[o+.05*k,.036,at(z)]],[.009,.009],metal,{segs:6});s.tube([[o,.036,at(z)],[o,.072,at(z*.8)]],[.014,.02],metal,{segs:8})
     for(const q of [-1,1]){const x=o+q*.056*k;s.tube([[x-.02,.036,at(z)],[x+.02,.036,at(z)]],[.0355,.0355],wheel,{segs:thin?10:18,blunt:false});s.tube([[x-.022,.036,at(z)],[x+.022,.036,at(z)]],[.014,.014],metal,{segs:10,blunt:false})}}
   s.tube([[o,.082,at(.96)],[o,.03,at(1.08)]],[.02,.024],wheel,{segs:12})
 }
 if(style==='Bunny slippers'){
   const plush={color,gloss:.02,pattern:patterns.fur},form=[[-1,.025,.09,1.02],[-.5,.025,.115,1.04],[-.1,.025,.13,1.06],[.3,.025,.145,1.12],[.72,.025,.13,1.14],[1,.025,.08,1.05]]
   slab([[-1,.002,.032,1.04],[1,.002,.032,1.12]],{color:shade(color,-.3)},{grow:.008});upper(form,plush,{grow:.004,stretch:1.08})
   const z=at(.72),y=.118
   for(const q of [-1,1]){
     s.tube([[o+q*.03,y+.01,z-.05],[o+q*.046,y+.085,z-.075],[o+q*.07,y+.13,z-.12]],[.02,.026,.012],{...plush,pattern:patterns.plush},{flat:.55,segs:10});s.tube([[o+q*.031,y+.03,z-.038],[o+q*.047,y+.085,z-.06]],[.008,.012],{color:'#ff8fb4'},{flat:.4,segs:8})
     s.orb(o+q*.036,y-.006,z+.018,.0105,.0125,.008,{color:dark,gloss:1.4,hard:true},{segs:10});s.orb(o+q*.02,y-.05,z+.045,.021,.016,.014,{color:white,pattern:patterns.plush},{segs:9})
   }
   s.orb(o,y-.033,z+.05,.011,.008,.008,{color:'#ff5f8f',gloss:.8},{segs:9})
 }
}
const floor4=h=>min(3,Math.floor(h*4))
