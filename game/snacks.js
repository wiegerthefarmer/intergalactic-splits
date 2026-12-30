// What the snack bar serves, and a snack in the bowler's own hand as their own eyes see it.
import * as T from 'three'
import {snackHand} from './figure.js'
import {kit} from './kit.js'

export const snacks=['Strawberry shake','Popcorn','Blue slush','Hot dog','Donut','Slice of pizza'],prices=['4.50','3.00','3.00','4.00','2.00','4.50']
const pi=Math.PI,q=pi/2,both=make=>{make(-1);make(1)},range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
// A drink up to where the cup is still full. It shows through the side of the cup.
const level=(k,color,through,full,o)=>{const y=-.115+.15*full,wide=(y,out)=>.045+out+.03*(y+.13)/.18;k.post(color,[0,y,0],[wide(y,-.0015),wide(y,-.0015),.006],{n:16,...o});k.lathe(through,[[wide(-.122,.001),-.122],[wide(y,.001),y]],[0,0,0],{kind:'gloss'})}
// `full` is how much is left of a drink or the popcorn. The rest gets bites out of it.
export const snackShape=[
 (k,full=1)=>{k.lathe(0xfff4f8,[[.045,-.13],[.075,.05]],[0,0,0],{kind:'gloss'});k.post(0xfff4f8,[0,-.128,0],[.045,.045,.004],{n:16});level(k,0xff9ac0,0xffb9d3,full);const dollops=full>.9?3:full>.7?1:0;for(let i=0;i<dollops;i++)k.ball(0xffffff,[0,.06+i*.032-(1-full)*.12,0],[.066-i*.02,.03,.066-i*.02]);if(full===1)k.ball(0xe0142c,[0,.155,0],[.02]);k.post(0xff3f6d,[.03,.13,0],[.008,.008,.2],{n:6,turn:[0,0,-.25]})},
 (k,full=1)=>{
   k.lathe(0xf5f0e6,[[.055,-.13],[.085,.06]],[0,0,0],{n:12});k.post(0xf5f0e6,[0,-.128,0],[.055,.055,.004],{n:12});for(let i=0;i<6;i++)k.box(0xe0142c,[Math.cos(i*pi/3)*.073,-.035,Math.sin(i*pi/3)*.073],[.03,.185,.008],{turn:[0,-i*pi/3+pi/2,0]})
   for(let i=0;i<16;i++){const r=.05*(i%4)/2.4;k.ball(i%3?0xfff3c0:0xffd976,[Math.cos(i*2.4)*r*(.45+.55*full),.105-.0075*(i%4)+.008*(i%3)-.18*(1-full),Math.sin(i*2.4)*r*(.45+.55*full)],[.028],{n:6})}
 },
 (k,full=1)=>{k.lathe(0xd8f4ff,[[.045,-.13],[.075,.05]],[0,0,0],{kind:'gloss'});k.post(0xd8f4ff,[0,-.128,0],[.045,.045,.004],{n:16});if(full>.9)k.ball(0x2f8dff,[0,.05,0],[.075,.06,.075],{kind:'gloss'});level(k,0x2f8dff,0x5aa9ff,full,{kind:'gloss'});k.post(0xffe04a,[.025,.14,0],[.008,.008,.2],{n:6,turn:[0,0,-.25]})},
 k=>{both(s=>{k.pipe(0xdf9a4e,[[-.12,0,s*.028],[0,-.006,s*.032],[.12,0,s*.028]],.032,{n:10});both(e=>k.ball(0xdf9a4e,[e*.12,0,s*.028],[.02,.032,.032],{n:10}))});k.pipe(0xb5402a,[[-.15,.02,0],[0,.014,0],[.15,.02,0]],.026,{n:10,kind:'gloss'});both(e=>k.ball(0xb5402a,[e*.15,.02,0],[.022,.026,.026],{n:10,kind:'gloss'}));k.pipe(0xffcf2e,range(0,10).map(i=>[-.12+i*.024,.046,i%2?.012:-.012]),.007,{n:4})},
 k=>{k.ring(0xd99a55,[0,0,0],[.075,.042],{n:20,m:10,turn:[pi/2,0,0]});k.ring(0xff6fb5,[0,.014,0],[.075,.038],{n:20,m:10,turn:[pi/2,0,0],kind:'gloss'});for(let i=0;i<12;i++){const r=.06+i%2*.03;k.box([0xffffff,0x53e0ff,0xffe04a][i%3],[Math.cos(i*.52)*r,.052,Math.sin(i*.52)*r],[.02,.006,.007],{turn:[0,i,0]})}},
 k=>{k.slab(0xffc84a,[[-.09,0],[.09,0],[0,-.24]],.016,[0,.01,-.1],{turn:[-pi/2,0,0]});k.pipe(0xd58a3c,[[-.095,.015,-.1],[0,.03,-.115],[.095,.015,-.1]],.022,{n:9});both(e=>k.ball(0xd58a3c,[e*.095,.015,-.1],[.022],{n:9}));for(const [x,z] of [[-.03,-.05],[.035,-.04],[0,.03]])k.post(0xc8322a,[x,.024,z],[.021,.021,.008],{n:10})}
]
// Every snack is gone after this many bites or sips.
export const helpings=4
// A shake and a slush have a straw.
export const drinks=i=>i===0||i===2
// What comes in a cup leaves the cup behind.
const cups=3
export const inCup=i=>i<cups
// Where each bite is taken out of the snacks that have no cup, and its size. The
// last one takes the rest, so the hand always has something to hold.
const marks={
 3:[[.22,.02,0,.12],[.165,.02,0,.12],[.11,.02,0,.12]],
 4:[[-.086,.01,.086,.088],[.032,.01,.118,.088],[-.118,.01,-.032,.088]],
 5:[[0,.01,.155,.088],[.045,.01,.085,.082],[-.035,.01,.045,.092]]}
// Bites cut the surface away, and what shows behind it is painted as crumb. Only
// one snack is eaten at a time, so they share the cuts.
const cuts={value:[0,1,2].map(()=>new T.Vector4())},worn=new WeakMap()
function bitten(mat){
 if(worn.has(mat))return worn.get(mat)
 const m=mat.clone(),before=mat.onBeforeCompile
 worn.set(mat,m)
 m.onBeforeCompile=(s,r)=>{
   before.call(mat,s,r);s.uniforms.cuts=cuts
   s.vertexShader='varying vec3 vFood;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFood=position;')
   s.fragmentShader='varying vec3 vFood;uniform vec4 cuts[3];\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     for(int i=0;i<3;i++)if(cuts[i].w>0.&&distance(vFood,cuts[i].xyz)<cuts[i].w+.004*sin(vFood.x*330.)*sin(vFood.y*290.+vFood.z*310.))discard;
     if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,.72,.42),.72);`)
 }
 m.customProgramCacheKey=()=>'bitten'+mat.customProgramCacheKey()
 return m
}
// What the walker carries after ordering, with some of it `eaten`.
export function snack(i,mats,eaten=0){
 const k=kit(),g=new T.Group();snackShape[i](k,1-eaten/helpings);g.add(...k.meshes(mats));g.dispose=()=>{for(const m of g.children)m.geometry.dispose()}
 if(marks[i]){
   marks[i].forEach(([x,y,z,r],n)=>cuts.value[n].set(x,y,z,n<eaten?r:0))
   for(const m of g.children)m.material=bitten(m.material)
 }
 return g
}

// How big each snack is, where it sits in the hand and how it is turned there,
// and how the hand is turned with it.
const cup={size:1.45,at:[0,.06,0],turn:[0,0,0],hold:[.1,.5,.04]}
const servings=[cup,cup,cup,
 {size:1.45,at:[0,0,0],turn:[0,pi,-q],hold:[.32,.35,-q]},
 {size:1.35,at:[-.135,0,0],turn:[q,0,0],hold:[-.45,.25,.12]},
 {size:1.5,at:[-.135,0,-.03],turn:[q,-q,0],hold:[-.75,.2,.05]}]
const elbow=new T.Vector3(.42,-.72,.62)
// `all.fill(food)` swaps what is left of it.
// The picture is made for a right hand and mirrored for a left one.
export function raise(food,kind,{look,hand},skin){
 const all=new T.Group(),arm=new T.Group(),held=new T.Group(),{hand:palm,sleeve,axis,wrist}=snackHand(look,kind,skin),{size,at,turn,hold}=servings[kind],bite=new T.Group()
 bite.scale.setScalar(size);bite.position.set(...at);bite.rotation.set(...turn);bite.add(food.clone())
 held.rotation.set(...hold);held.add(palm,bite)
 sleeve.position.copy(wrist).applyEuler(held.rotation);sleeve.quaternion.setFromUnitVectors(axis,elbow.clone().sub(sleeve.position).normalize())
 arm.scale.x=hand<0?-1:1;arm.add(held,sleeve);all.add(arm)
 all.fill=food=>bite.clear().add(food.clone())
 all.dispose=()=>{palm.geometry.dispose();sleeve.geometry.dispose()}
 return all
}
