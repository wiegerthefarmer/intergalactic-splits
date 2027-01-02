// Hair in combed sheets. Each sheet follows a set of strands from the scalp to
// their ends and gathers them into soft clumps, with a few loose hairs on top.
import * as T from 'three'
import {ringAt} from './sculpt.js'
import {dealer} from './pelt.js'

const {sin,cos,PI,hypot,abs,min,max}=Math,core=.05
const mix=(a,b,t)=>a+(b-a)*t,smooth=(v,a,b)=>{const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)}
const along=(n,make)=>Array.from({length:n},(_,i)=>make(i/(n-1)))
// Directions from the middle of the head. `round` goes around it from the face and
// up, `fore` from the forehead over the top to the back.
const round=(a,e)=>[sin(a)*cos(e),sin(e),cos(a)*cos(e)],fore=(x,p)=>[x,sin(p),cos(p)]
const unit=v=>{const l=hypot(...v);return v.map(k=>k/l)},between=(a,b,t)=>{a=unit(a);b=unit(b);return a.map((v,k)=>mix(v,b[k],t))}
function surface(rings){
 const low=rings[0][0],high=rings.at(-1)[0]
 return ([x,y,z],lift=0)=>{
   const l=hypot(x,y,z);x/=l;y/=l;z/=l
   let a=0,b=.7
   for(let i=0;i<13;i++){
     const r=(a+b)/2,h=core+y*r,[,w,d,shift]=ringAt(rings,h)
     if(h>low&&h<high&&(x*r/w)**2+((z*r-shift)/d)**2<1)a=r;else b=r
   }
   return [x*(a+lift),core+y*(a+lift),z*(a+lift)]
 }
}
// `sparse` leaves out the finer clumps for bowlers far away.
export function hairdo(s,style,rings,{hair,dye,shade,covered,on,sparse,hood=-9}){
 const roll=dealer(style.length*31+style.charCodeAt(0)),wild=k=>(roll()-.5)*2*k,at=surface(rings),base=new T.Color(dye).toArray()
 // `strand(u)` gives the way of one strand as a list of [direction, lift], or of
 // points when `free`, for u from 0 to 1 across the sheet.
 function sweep(strand,{clumps=12,deep=.02,steps=12,ragged=.12,tone=0,free=false,wrap=false,stray=0,swirl=.02,root=.6,tuck=.04,ends=0}={}){
   if(sparse){clumps=Math.ceil(clumps*.55);steps=Math.ceil(steps*.6);deep*=1.2}
   const per=sparse?2:4,cols=clumps*per,fine=max(12,min(40,cols)),grid=[]
   for(let i=0;i<=fine;i++){
     const curve=new T.CatmullRomCurve3(strand(i/fine).map(p=>new T.Vector3(...free?p:at(...p))),false,'centripetal');curve.arcLengthDivisions=30
     grid.push(along(25,t=>curve.getPointAt(t)))
   }
   const get=(u,t,to=new T.Vector3())=>{
     u=wrap?(u%1+1)%1:min(1,max(0,u));const i=min(fine-1,Math.floor(u*fine)),j=min(23,Math.floor(t*24)),a=u*fine-i,b=t*24-j
     return to.copy(grid[i][j]).multiplyScalar((1-a)*(1-b)).addScaledVector(grid[i+1][j],a*(1-b)).addScaledVector(grid[i][j+1],(1-a)*b).addScaledVector(grid[i+1][j+1],a*b)
   }
   // Clumps differ in width, height, length and color.
   const parts=Array.from({length:clumps},()=>({wide:.4+roll()*1.2,tall:.7+roll()*.6,short:roll(),tone:wild(.07),gap:roll()**1.8})),sum=parts.reduce((n,p)=>n+p.wide,0)
   let edge=0;for(const p of parts){p.from=edge;edge+=p.wide/sum;p.to=edge}
   const column=j=>{const k=min(clumps-1,Math.floor(j/per)),q=(j-k*per)/per*2-1,p=parts[k];return {p,q,u:mix(p.from,p.to,(q+1)/2),next:abs(q)===1?parts[(k+(q<0?clumps-1:1))%clumps]:p,gap:q<0?p.gap:parts[(k+1)%clumps].gap}}
   const phase=roll()*6.3,out=new T.Vector3(),way=new T.Vector3(),tint=[],place=(i,j)=>{
     const {p,q,u,next,gap}=column(j),ridge=1-abs(q)**2*mix(.25,1,gap),t0=i/steps,short=abs(q)===1?max(p.short,next.short)*.5+.5:p.short*.6+.35*q*q
     const t=t0*(1-ragged*short),v=get(u+swirl*sin(t*4+u*(wrap?2*PI:8)+phase)*t,t);get(u,min(1,t+.03),way).sub(get(u,max(0,t-.03),out)).normalize()
     out.set(v.x,free?0:max(0,v.y-core),v.z);if(free==='tail')out.sub(middle(t));out.addScaledVector(way,-out.dot(way)).normalize()
     const up=smooth(t,0,.22);v.addScaledVector(out,deep*up*(ridge*p.tall-.45)-(!wrap&&(j===0||j===cols)?tuck:0))
     tint[i*(cols+1)+j]=[mix(1,mix(.58,1.05,ridge),up)*mix(root,1,smooth(t,0,.3))*(1+tone+(abs(q)===1?0:p.tone)),long*(1-t)]
     return v.toArray()
   }
   const middle=t=>{const c=new T.Vector3();for(let i=0;i<8;i++)c.add(get(i/8,t));return c.multiplyScalar(1/8)}
   const long=grid[fine>>1].reduce((n,p,i,l)=>i?n+p.distanceTo(l[i-1]):0,0)
   let wide=0;for(let i=0;i<fine;i++)wide+=grid[i][10].distanceTo(grid[i+1][10])
   // Which side faces out decides the order of the columns.
   const a=get(.45,.5),b=get(.55,.5).sub(a),c=get(.45,.56).sub(a),face=b.cross(c),o=free==='tail'?a.sub(middle(.5)):a.setY(a.y-core),turn=face.dot(o)>0
   const col=j=>turn?j:cols-j,offset=roll()*5
   s.sheet(steps,cols,(_,u,i,j)=>place(i,col(j)),{...hair,fray:sparse||!ends?undefined:i=>smooth(Math.floor(i/(cols+1))/steps,.86,1)*ends,each:i=>{const row=Math.floor(i/(cols+1)),k=tint[row*(cols+1)+col(i%(cols+1))][0];return base.map(v=>min(1,v*k))}},
     {wrap,weave:(v,u)=>[offset+(turn?u:1-u)*wide,tint[Math.round(v*steps)*(cols+1)+col(Math.round(u*cols))][1]]})
   // Hairs that did not stay with the rest.
   if(!sparse)for(let i=0;i<stray;i++){
     const u=roll(),from=.2+roll()*.4,to=min(1,from+.2+roll()*.2),high=.03+roll()*.04,side=wild(.05)
     s.lock(along(5,k=>{const v=get(u+side*k*k,mix(from,to,k));out.set(v.x,max(0,v.y-core),v.z).normalize();return v.addScaledVector(out,deep*.4+high*k**1.5).toArray()}),k=>.0048*(1-k*.6),.7,{...hair,pattern:9.4,color:shade(dye,.04)},{steps:5,segs:4})
   }
 }
 // Where short hair stops: at the forehead, over the ear, then down to the nape.
 const line=(a,front=.47)=>{const k=abs(Math.atan2(sin(a),cos(a)));return k<.75?front+.05*k*k:k<1.35?mix(front+.03,.02,smooth(k,.75,1.3)):mix(.02,-.8,smooth(k,1.4,2.3))}
 // The scalp, in the color of the hair, for what shows between the strands.
 const scalp=(front=.62,lift=covered?.012:.004,by=-.12,pattern=hair.pattern)=>s.sheet(sparse?5:8,sparse?14:28,(v,u)=>{const a=(u-.5)*2*PI,low=line(a,front)+(style==='Curls'?.02:style==='Pompadour'?.36:.1);return at(round(a,covered?mix(.62,low-.12,v):mix(PI/2-.001,low,v)),lift-.03*smooth(v,.8,1))},{...hair,pattern,color:shade(dye,by)},{wrap:true,weave:(v,u)=>[u*2.4,1-v]})
 // Short hair lies out from the crown in all directions.
 const cap=(crown,ends,lift,o)=>sweep(u=>{
   const a=(u-.5)*2*PI,end=round(a,ends(a)),front=max(0,cos(a))
   return [[between(crown,end,.02),.03],...[.25,.5,.75,.93].map((t,i)=>[between(crown,end,t),lift(a,t)]),[end,.008+.012*front]]
 },{wrap:true,clumps:22,...o})
 const under=covered?null:fore(0,2.05)
 // Under a hat only the hair below the band shows.
 const band=(ends,o)=>sweep(u=>{const a=mix(.95,2*PI-.95,u),e=ends(a);return [[round(a,.5),.012],[round(a,mix(.4,e,.4)),.03],[round(a,mix(.3,e,.8)),.03],[round(a,e),.006]]},{clumps:18,steps:7,deep:.014,...o})
 if(['Crop','Pompadour','Side part','Long','Bob','Waves','Ponytail','Bun','Braids','Spikes','Mullet','Wolf cut','Curtains','Pixie','Space buns','Locs','Box braids'].includes(style))scalp()
 if(style==='Crop'){
   if(covered)band(line)
   else cap(under,a=>line(a,.56)+.03*sin(a*5+1),(a,t)=>{const top=smooth(cos(a),-.2,.8);return .03+(.02+.045*top)*sin(t*PI)+.03*top*smooth(t,.6,.93)},{clumps:30,deep:.03,ragged:.09,stray:3,swirl:.06,ends:.4})
 }
 const burns=()=>{for(const side of [-1,1])sweep(u=>{const a=side*mix(1.2,1.5,u);return [[round(a,.32),.0],[round(a,.12),.022],[round(a,-.12),.02],[round(side*mix(1.26,1.42,u),-.36),-.006]]},{clumps:3,steps:6,deep:.01,ragged:.1,root:1,tuck:.02})}
 if(style==='Pompadour'){
   if(covered)band(line)
   else{
     // Up from the forehead, over to one side and back, like a breaking wave.
     sweep(u=>{
       const x=mix(-.88,.88,u),m=(1-.25*x*x)*(1-.85*abs(x/.88)**7)
       return [[fore(x*.88,.6+.1*x*x),-.012],[fore(x*.96-.03,.7),.085*m],[fore(x*1.02-.12,.9),.22*m],[fore(x-.2,1.24),.285*m],[fore(x*.92-.2,1.7),.2*m],[fore(x*.8-.1,2.3),.105],[fore(x*.74,2.9),.06],[fore(x*.66,3.5),.04],[fore(x*.6,4.02),-.004]]
     },{clumps:15,deep:.034,steps:20,ragged:.04,stray:12,swirl:.05})
     for(const side of [-1,1])sweep(u=>{
       const e=mix(1.02,-.04,u)
       return [[round(side*mix(.7,1.2,smooth(u,.2,.9)),e),-.012],[round(side*1.35,e+.05),.034],[round(side*1.85,e),.042],[round(side*2.4,e-.14-.16*u),.04],[round(side*2.85,e-.34-.34*u),.028],[round(side*3.15,e-.46-.46*u),-.004]]
     },{clumps:10,deep:.018,steps:12,ragged:.06})
   }
   burns()
 }
 if(style==='Side part'){
   if(covered)band(line)
   else sweep(u=>{
     const long=smooth(u,.45,.95),a=u<.5?mix(1.02,PI,u*2):mix(PI,2*PI-.86,(u-.5)*2),e=u<.5?line(a):mix(line(a),.36,smooth(u,.86,1)),top=fore(.42,mix(.78,2.3,sin(u*PI))),end=round(a,e)
     return [[top,.01],[between(top,end,.12),.03+.04*long],[between(top,end,.35),.045+.06*long],[between(top,end,.62),.045+.05*long],[between(top,end,.85),.034+.03*long],[end,.006+.01*long]]
   },{clumps:26,deep:.026,steps:14,ragged:.07,stray:3,swirl:.03,ends:.35})
   burns()
 }
 // Long hair falls from a part and hangs clear of the shoulders. At the back it rests on a `hood`.
 const fall=({open=1,drop,out=.05,curl=.03,wave=0,lift=.05,part=0,...o})=>sweep(u=>{
   const a=PI+(u-.5)*2*(PI-open),k=sin(u*PI),root=fore(part,mix(.86,2.25,k)),long=typeof drop==='function'?drop(k):drop,low=mix(long,max(long,hood),smooth(k,.2,.6))
   const list=covered?[at(round(a,.5),.012),at(round(a,.25),lift*.5)]:[at(root,.012),at(between(root,round(a,.5),.3),lift*.9),at(between(root,round(a,.5),.7),lift*1.1),at(round(a,.4),lift*1.05)]
   const last=at(round(a,.05),lift),r=hypot(last[0],last[2]);list.push(last)
   for(let i=1;i<=(wave?9:4);i++){const t=i/(wave?9:4),q=r+out*sin(t*PI*.62)-curl*t*t+wave*sin(t*11+k*2.5)*smooth(t,0,.3);list.push([last[0]/r*q,mix(last[1],low,t),last[2]/r*q])}
   return list
 },{free:true,clumps:22,steps:18,deep:.024,ragged:.1,ends:.8,...o})
 if(style==='Long'||style==='Bob'||style==='Waves'){
   const bob=style==='Bob',waves=style==='Waves'
   if(!covered&&!waves)sweep(u=>{const x=mix(-1.02,1.02,u);return [[fore(x*.3,1.75),.045],[fore(x*.55,1.3),.075],[fore(x*.8,.92),.082],[round(x*.93,.62),.066],[round(x*.98,.4+.05*x*x),.04]]},{clumps:14,deep:.018,steps:10,ragged:.06,root:.9,ends:.35})
   const hang=()=>{
     if(bob){fall({drop:-.3,out:.055,curl:.1,lift:.055,ragged:.05});return}
     if(waves){fall({open:.9,drop:k=>mix(-.44,-.62,k),out:.07,wave:.022,lift:.06,steps:26,clumps:20,deep:.034,part:.12});fall({open:1.15,drop:k=>mix(-.5,-.68,k),out:.045,wave:.022,lift:.035,steps:20,clumps:18,tone:-.18});return}
     fall({drop:k=>mix(-.5,-.68,k),out:.06});fall({open:1.15,drop:k=>mix(-.54,-.73,k),out:.035,lift:.03,clumps:18,tone:-.18})
   }
   if(bob)hang();else on('dangle',hang)
 }
 // The newer cuts. Those with shaved sides have stubble from figure.js.
 const shaved=['Fade','Textured fringe','Curly top','Undercut','Top knot'].includes(style)
 if(covered&&(shaved&&style!=='Curly top'||style==='Pixie'))band(a=>shaved?-.02:line(a))
 // What grows on top of shaved sides, as far down as `side`.
 const crest=(a,front,side,back)=>{const k=abs(Math.atan2(sin(a),cos(a)));return k<1.3?mix(front,side,smooth(k,.55,1.15)):mix(side,back,smooth(k,1.5,2.6))}
 if(style==='Fade'&&!covered)cap(under,a=>crest(a,.6,.66,.34)+.02*sin(a*7),(a,t)=>.035+.05*sin(t*PI)+.025*smooth(t,.4,.9)*smooth(cos(a),-.2,.8),{clumps:30,deep:.026,ragged:.05,stray:3,swirl:.09,ends:.3})
 if((style==='Textured fringe'||style==='Curly top')&&!covered)cap(under,a=>crest(a,.72,.62,.32)+.02*sin(a*7),(a,t)=>.03+.035*sin(t*PI),{clumps:26,deep:.024,ragged:.1,swirl:.08,tone:-.1,ends:.3})
 if(style==='Textured fringe'&&!covered){
   // Everything falls forward from the crown, over the forehead in loose points.
   sweep(u=>{const x=mix(-1,1,u),r=x*.98,end=.36+.2*x*x;return [[fore(r*.5,2.75),-.004],[fore(r*.85,2.25),.045],[fore(r*.95,1.7),.085],[fore(r,1.2),.105],[fore(r*.97,.85),.1],[round(r*.98,end+.16),.075],[round(r*.95,end-.04),.035]]},{clumps:17,deep:.04,steps:16,ragged:.22,stray:8,swirl:.05,root:.8,ends:.5})
   sweep(u=>{const r=mix(-.72,.72,u);return [[fore(r*.5,2.3),.03],[fore(r,1.7),.1],[fore(r*1.05,1.2),.13],[round(r*1.02,.74),.118],[round(r*1.05+.05,.42),.07]]},{clumps:11,deep:.036,steps:12,ragged:.34,tone:.05,root:.9,ends:.5})
 }
 if(style==='Undercut'&&!covered)sweep(u=>{
   // Combed straight back, longer toward the front.
   const x=mix(-.8,.8,u),m=1-.55*abs(x/.8)**4
   return [[fore(x,.62+.16*x*x),-.01],[fore(x*1.02,.78),.07*m],[fore(x*1.02,1.1),.135*m],[fore(x,1.6),.125*m],[fore(x*.96,2.2),.1],[fore(x*.9,2.75),.075],[fore(x*.8,3.2),.035]]
 },{clumps:19,deep:.03,steps:18,ragged:.1,stray:6,swirl:.02,ends:.45})
 if(style==='Mullet'){
   // Short and feathered on top, clear of the ears, and all the length at the back.
   const tail=(open,drop,lift,tone)=>sweep(u=>{
     const a=PI+(u-.5)*2*(PI-open),k=sin(u*PI),list=covered?[at(round(a,.5),.012),at(round(a,.25),lift*.5)]:[at(fore((u-.5)*-.9,2.15),.02),at(round(a,.55),lift*.9)]
     list.push(at(round(a,.25),lift),at(round(a,-.05),lift));const last=list.at(-1),r=hypot(last[0],last[2]),end=max(drop+.12*(1-k),hood)
     for(let i=1;i<=5;i++){const t=i/5,q=r-.05*sin(t*PI)+.075*t*t;list.push([last[0]/r*q*(1-.14*t),mix(last[1],end,t),last[2]/r*q])}
     return list
   },{free:true,clumps:15,steps:18,deep:.03,ragged:.2,ends:.9,tone})
   on('dangle',()=>{tail(1.95,-.62,.045,-.14);tail(1.82,-.56,.062,0)})
   if(covered)band(line)
   else{
     cap(under,a=>line(a,.6)+.03*sin(a*5+1),(a,t)=>{const top=smooth(cos(a),-.3,.8);return .035+(.03+.07*top)*sin(t*PI)+.03*top*smooth(t,.55,.9)},{clumps:28,deep:.036,ragged:.16,stray:6,swirl:.06,ends:.5})
     sweep(u=>{const x=mix(-.62,.62,u);return [[fore(x*.8,1.7),.06],[fore(x,1.25),.12],[fore(x*1.02,.95),.125],[round(x*1.05,.66),.085],[round(x*1.08+.06,.5),.035]]},{clumps:9,deep:.032,steps:11,ragged:.34,root:.9,ends:.5})
   }
   burns()
 }
 if(style==='Wolf cut'){
   on('dangle',()=>{fall({open:1.12,drop:k=>mix(-.36,-.5,k),out:.05,curl:-.04,lift:.04,ragged:.34,clumps:20,deep:.03,tone:-.16});fall({open:1.0,drop:k=>mix(-.2,-.3,k),out:.075,curl:-.06,lift:.075,ragged:.4,clumps:19,deep:.036,stray:8})})
   if(!covered){
     cap(under,a=>.3-.16*smooth(-cos(a),-.4,.6)+(cos(a)>.35?.34*smooth(cos(a),.35,.8):0),(a,t)=>.06+.075*sin(t*PI),{clumps:24,deep:.042,ragged:.3,stray:8,swirl:.07,ends:.6})
     sweep(u=>{const x=mix(-1.05,1.05,u),e=.45-.34*smooth(abs(x),.5,1);return [[fore(x*.35,1.7),.07],[fore(x*.6,1.25),.115],[fore(x*.85,.9),.115],[round(x*.95,.64),.088],[round(x*1.02,e),.045]]},{clumps:15,deep:.03,steps:12,ragged:.3,root:.9,ends:.5})
   }
 }
 if(style==='Curtains'){
   if(covered)band(line)
   else{
     cap(fore(0,1.5),a=>line(a,.7),(a,t)=>.035+.045*sin(t*PI),{clumps:24,deep:.02,ragged:.08,ends:.3})
     // Parted in the middle, and swept up and out to either side like a pair of drapes.
     for(const side of [-1,1])sweep(u=>{
       const p=mix(.68,2.1,u),a=side*mix(.78,1.75,u),e=mix(.2,-.02,smooth(u,0,.45)),root=fore(side*.015,p),end=round(a,e),up=mix(.1,.05,u)
       return [[root,.03],[between(root,end,.14),.065+up],[between(root,end,.36),.075+up],[between(root,end,.62),.065+up*.8],[between(root,end,.84),.07],[end,.05+.035*(1-u)]]
     },{clumps:13,deep:.032,steps:16,ragged:.12,stray:5,swirl:.03,root:.55,ends:.5})
   }
   burns()
 }
 if(style==='Pixie'&&!covered){
   cap(fore(-.3,1.9),a=>line(a,.52)+.02*sin(a*6),(a,t)=>.03+.055*sin(t*PI),{clumps:26,deep:.026,ragged:.2,stray:4,swirl:.05,ends:.5})
   // A long fringe across the forehead, tucked in over one ear.
   sweep(u=>{const p=mix(.85,1.9,u),root=fore(-.36,p),end=round(mix(.95,1.45,u),mix(.34,.06,u));return [[root,.03],[between(root,end,.18),.095],[between(root,end,.42),.105],[between(root,end,.7),.08],[end,.022]]},{clumps:13,deep:.03,steps:15,ragged:.16,stray:4,swirl:.03,root:.75,ends:.5})
   for(const side of [-1,1])sweep(u=>{const a=side*mix(1.16,1.42,u);return [[round(a,.32),.02],[round(a,.1),.03],[round(a,-.1),.02],[round(side*mix(1.2,1.3,u),-.3),-.004]]},{clumps:3,steps:6,deep:.012,ragged:.3,root:1,tuck:.02,ends:.6})
 }
 // Hair around a middle line, like a tail or a bun.
 const bundle=(centers,radii,o={})=>sweep(u=>centers.map(([x,y,z],i)=>{
   const p=centers[max(0,i-1)],n=centers[min(centers.length-1,i+1)],[,dy,dz]=unit(n.map((v,k)=>v-p[k])),a=u*2*PI+(o.twist??0)*i/(centers.length-1),r=radii[i]
   return [x+cos(a)*r,y+sin(a)*r*-dz,z+sin(a)*r*dy]
 }),{free:'tail',wrap:true,clumps:9,deep:.02,ragged:.25,ends:.7,...o})
 // Pulled back from the whole hairline to the band.
 const gathered=(tie,o)=>sweep(u=>{const a=(u-.5)*2*PI,d=round(a,line(a,.58)+.03);return [[d,-.014],[between(d,tie,.1),.02],[between(d,tie,.35),.044],[between(d,tie,.68),.05],[between(d,tie,.99),.03]]},{wrap:true,clumps:26,deep:.014,steps:12,ragged:0,stray:5,root:.7,...o})
 if(style==='Ponytail'){
   if(covered)band(line);else gathered(fore(0,2.85))
   const y=covered?-.05:.17
   on('dangle',()=>bundle([[0,y+.01,-.33],[0,y+.045,-.42],[0,y+.02,-.5],[0,y-.14,-.565],[0,y-.38,-.565],[0,y-.6,-.51]],[.035,.052,.08,.1,.085,.03],{steps:18}))
 }
 if(style==='Bun'){
   if(covered)band(line);else gathered(fore(0,2.0))
   const y=covered?-.12:.4,z=covered?-.42:-.15
   on('dangle',()=>bundle(along(9,t=>[0,y+.15*cos(.12+t*2.75),z]),along(9,t=>.165*sin(.12+t*2.75)),{clumps:8,deep:.026,steps:16,twist:2.6,ragged:0,root:1}))
 }
 if(style==='Braids'){
   // Parted in the middle and drawn down to the braids.
   if(covered)band(line)
   else for(const side of [-1,1])sweep(u=>{const p=mix(.62,3.7,u),x=side*.01;return [[fore(x,p),.012],[between(fore(x,p),round(side*1.62,.25),.2),.036],[between(fore(x,p),round(side*1.62,.1),.55),.046],[round(side*mix(1.5,1.8,u),.02),.036],[round(side*1.66,-.16),.012]]},{clumps:14,deep:.016,steps:12,ragged:0})
   // Three strands, plaited.
   on('dangle',()=>{for(const side of [-1,1]){
     for(let k=0;k<3;k++)s.tube(Array.from({length:17},(_,i)=>{const t=i/16,p=t*13+k*2.0944,thin=1-.3*t;return [side*(.372+.03*sin(t*2.6))+.038*sin(p)*thin,.0-t*.62,-.02+.024*sin(2*p)*thin]}),[.03,.046,.044,.04,.034],{...hair,color:shade(dye,k===1?-.07:.03*k)},{segs:7,steps:sparse?44:34})
     bundle([[side*.385,-.615,-.02],[side*.39,-.66,-.02],[side*.392,-.72,-.02],[side*.392,-.79,-.018]],[.022,.034,.032,.01],{clumps:5,deep:.008,steps:6,ragged:.3})
   }})
 }
 if(style==='Mohawk'&&!covered)for(const side of [-1,1])sweep(u=>{
   // Two sheets that meet along a jagged ridge.
   const p=mix(.6,3.0,u),tall=(.16+.15*sin(u*PI)**.8)*(1+.12*abs(sin(u*31)))-.02,root=at(fore(side*.13*sin(min(1,u*6+.15)*PI/2),p),-.01),out=unit(fore(0,p-.12)),up=(h,x,b)=>[root[0]*x,root[1]+out[1]*h,root[2]+out[2]*h-b]
   return [root,up(tall*.3,1.15,0),up(tall*.7,.8,.014),up(tall,.05,.05)]
 },{free:true,clumps:16,deep:.018,steps:9,ragged:0,root:.75})
 if(style==='Top knot'){
   if(!covered){
     const tie=fore(0,1.95);sweep(u=>{const a=(u-.5)*2*PI,d=round(a,crest(a,.6,.62,.3));return [[d,-.01],[between(d,tie,.12),.03],[between(d,tie,.4),.055],[between(d,tie,.75),.055],[between(d,tie,.99),.035]]},{wrap:true,clumps:24,deep:.016,steps:12,ragged:0,stray:4,root:.7})
     on('dangle',()=>bundle(along(9,t=>[0,.42+.12*cos(.12+t*2.75),-.13]),along(9,t=>.125*sin(.12+t*2.75)),{clumps:7,deep:.026,steps:14,twist:3,ragged:0,root:1}))
   }
 }
 if(style==='Space buns'){
   const spot=side=>covered?[side*.36,-.02,-.16]:[side*.235,.36,-.03]
   if(covered)band(line)
   else for(const side of [-1,1])sweep(u=>{
     // Each half is drawn up to its own bun, from the parting and the hairline around it.
     const q=u*2*PI,tie=unit([side*.62,.9,-.08]),d=u<.42?fore(side*.012,mix(.6,3.72,u/.42)):round(side*mix(PI,.02,(u-.42)/.58),line(mix(PI,.02,(u-.42)/.58),.58)+.03)
     return [[d,u<.42?.012:-.012],[between(d,tie,.15),.026],[between(d,tie,.45),.046],[between(d,tie,.97),.036]]
   },{wrap:true,clumps:24,deep:.014,steps:11,ragged:0,stray:3,root:.66})
   on('dangle',()=>{for(const side of [-1,1]){const [x,y,z]=spot(side);bundle(along(9,t=>{const h=.115*cos(.1+t*2.85);return [x+side*h*.5,y+.055+h*.87,z]}),along(9,t=>.135*sin(.1+t*2.85)),{clumps:7,deep:.026,steps:14,twist:3*side,ragged:0,root:1})}})
 }
 // Ropes of hair from all over the scalp, thick and matted or plaited with beads.
 if(style==='Locs'||style==='Box braids'){
   const box=style==='Box braids',n=sparse?34:box?88:66,bead=[{color:'#ffc53d',gloss:1.5,hard:true},{color:'#fffaf0',gloss:.8,hard:true}]
   on('dangle',()=>{for(let i=0;i<n;i++){
     const y=1-1.12*(i+.5)/n,a=i*2.39996+.3,r=Math.sqrt(1-y*y),k=abs(Math.atan2(sin(a),cos(a)))
     // They part over the face and fall beside and behind it.
     if(covered&&y>.45)continue
     if(k<1.05&&y<.52)continue
     const out=k<1.08?Math.sign(sin(a)||1)*(1.08+.3*roll()):Math.atan2(sin(a),cos(a)),front=at([sin(a)*r,y,cos(a)*r],.006),over=at(round(mix(Math.atan2(sin(a),cos(a)),out,.6),max(.38,y*.62)),.065+.035*y),side=at(round(out,.05),.05+.06*max(0,y)+wild(.012)),q=hypot(side[0],side[2])
     const size=(box?.0165:.026)*(sparse?1.5:1)*(1+wild(.2)),end=max((box?-.66:-.5)+wild(.14)+.1*(1-smooth(k,1,2)),k>2?hood:-9),low=[side[0]/q*(q+.02),end,side[2]/q*(q+.01)],mid=[side[0]/q*(q+.035),mix(side[1],end,.5),side[2]/q*(q+.03)]
     const path=[front,...y>.3?[over]:[],side,mid,low],tone=1+wild(.2),steps=sparse?9:box?30:22
     s.tube(path,Array.from({length:steps},(_,j)=>size*(j>steps-2?.6:1)*(box?1+.2*(j%2):1+wild(.22))),{...hair,each:()=>base.map(c=>min(1,c*tone))},{segs:5,steps})
     if(i%(box?3:6)===0&&!sparse){const b=box?[low[0],low[1]+.03,low[2]]:[mix(mid[0],low[0],.5),mix(mid[1],low[1],.5),mix(mid[2],low[2],.5)];s.tube([[b[0],b[1]-.016,b[2]],[b[0],b[1]+.016,b[2]]],[size*1.45,size*1.45],bead[i%2],{segs:9})}
   }})
 }
 if(style==='Cornrows'){
   // Plaits close to the head from the forehead to the nape, with the scalp between them.
   const rows=sparse?7:11
   for(let i=0;i<rows;i++){
     const x=mix(-1,1,i/(rows-1)),n=sparse?26:46,path=along(n,t=>{const p=mix(covered?2.2:.6+.42*x*x,3.75-.1*abs(x),t),flat=1.75*x*mix(1,.5,smooth(t,.45,1));return at(fore(flat,p),.012+.008*abs(sin(t*n*.9)))})
     for(let m=0;m<2;m++)s.tube(path.map(([a,b,c],j)=>[a+(m?-1:1)*.014*sin(j*1.35),b,c]),Array.from({length:n},(_,j)=>.021*(1+.28*sin(j*2.7+m*3))),{...hair,color:shade(dye,m?.05:-.05)},{segs:6,steps:sparse?26:60})
     const end=path.at(-1);on('dangle',()=>s.tube([end,[end[0]*1.05,end[1]-.1,end[2]-.035],[end[0]*1.1,max(end[1]-.22-.05*(1-abs(x)),hood),end[2]-.03]],[.024,.021,.024,.019,.022,.012],hair,{segs:6,steps:14}))
   }
 }
 // Loose rings of hair that point every way.
 if(style==='Curls')scalp(.52,covered?.014:.05,-.08,10)
 if(style==='Curls'||style==='Curly top')for(let i=0;i<(sparse?60:136);i++){
   const n=sparse?60:136,y=1-1.55*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y),dir=[sin(a)*r,y,cos(a)*r],k=abs(Math.atan2(dir[0],dir[2]))
   if(style==='Curly top'&&(covered||y<(k<.9?.5:mix(.58,.3,min(1,(k-.9)/1.5)))))continue
   if(y<(k<1.1?.5:mix(-.02,-.7,min(1,(k-1.1)/1.2)))||covered&&y>.2)continue
   const up=new T.Vector3(...dir),axis=up.clone().multiplyScalar(-.1).add(new T.Vector3(wild(1),wild(1),wild(1))).normalize(),u=new T.Vector3(.3,1,.2).cross(axis).normalize(),v=new T.Vector3().crossVectors(axis,u)
   const from=new T.Vector3(...at(dir,(style==='Curls'?.055:.085+.05*max(0,dir[2]))+wild(.016))),turn=roll()*6.3,way=i%2?1:-1,size=(sparse?.06:.046)*(1+wild(.25)),tone=1+wild(.14)
   s.tube(along(9,t=>from.clone().addScaledVector(axis,(t-.5)*.1).addScaledVector(u,size*cos(turn+way*t*9.5)).addScaledVector(v,size*sin(turn+way*t*9.5)).toArray()),sparse?[.02,.034,.034,.02]:[.01,.024,.027,.022,.008],{...hair,each:()=>base.map(c=>min(1,c*tone))},{segs:5,steps:sparse?15:13})
 }
 // Pointed tufts, up and a little back.
 if(style==='Spikes'){
   if(covered)band(line)
   else{
     cap(under,a=>line(a,.6),(a,t)=>.03*sin(t*PI)+.006,{clumps:22,deep:.014,steps:9,ragged:.05,root:.75})
     for(let i=0;i<(sparse?20:40);i++){
       const n=sparse?20:40,y=1-.98*(i+.5)/n,a=i*2.39996,r=Math.sqrt(1-y*y),dir=[sin(a)*r,y,cos(a)*r]
       if(y<.3||dir[2]>.5&&y<.62)continue
       const root=at(dir,-.01),out=unit([dir[0]*1.1+wild(.12),dir[1]+.35,dir[2]*.9-.12+wild(.12)]),long=(.17+.06*y)*(1+wild(.2)),bend=wild(.02)
       bundle(along(5,t=>root.map((v,k)=>v+out[k]*long*t+[bend,-.02,-.02][k]*t*t)),[.075,.062,.044,.024,.003],{clumps:3,deep:.012,steps:6,ragged:0,ends:0,root:.7,tone:wild(.08)})
     }
   }
 }
}
