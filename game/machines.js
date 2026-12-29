// The machinery: pin setters behind the masking units, and the ball returns.
import * as T from 'three'
import {kit,finishes,glowing} from './kit.js'
import {pinCenter} from './physics.js'
import {laneSpacing,sides,near,lanes,maskZ,maskLow,maskTop,returnLines} from './plan.js'

const smooth=t=>T.MathUtils.smoothstep(t,0,1),mix=T.MathUtils.lerp
const steel=0xb8c0d2,dim=0x4b5167,rubber=0x17161f
// The ball return, around the middle of its hood. The ball comes out toward +z
// and waits .63 above the floor, where bowlers.js and errand.js reach for it.
export function returnParts({machine=0x4a2f9e,trim=0xd8dcea,glowA,glowB},tone){
 const k=kit(tone)
 // A sleek hood, low toward the lanes, with a mouth at the back.
 const curve=new T.SplineCurve([[.6,.12],[.585,.32],[.5,.55],[.34,.76],[.1,.91],[-.16,.965],[-.4,.945],[-.53,.85]].map(q=>new T.Vector2(...q))).getPoints(26).map(q=>[q.x,q.y]),side=[...curve,[-.53,.1],[.6,.1]]
 k.slab(machine,side,.62,[0,0,0],{turn:[0,Math.PI/2,0],bevel:.055,round:4,kind:'gloss'})
 // One smooth skin over the top, so the light runs along it.
 k.sheet(machine,(u,v)=>{const i=u*(curve.length-1),j=Math.min(curve.length-2,Math.floor(i)),[a,b]=curve[j],[c,d]=curve[j+1];return [(v-.5)*.56,b+(d-b)*(i-j)+.004,-(a+(c-a)*(i-j))*1.004]},26,2,{kind:'gloss',flip:true})
 for(const s of [-1,1]){
   k.pipe(trim,[[s*.33,.2,-.57],[s*.335,.5,-.47],[s*.335,.72,-.3],[s*.335,.86,-.06],[s*.335,.9,.2],[s*.335,.88,.45]],.017,{kind:'gloss',n:5})
   k.pipe(glowA,[[s*.335,.2,-.44],[s*.34,.44,-.36],[s*.34,.61,-.2],[s*.34,.7,.02],[s*.34,.72,.3],[s*.34,.7,.46]],.014,{kind:'glow',n:5})
   for(let i=0;i<4;i++)k.box(rubber,[s*.338,.25+i*.075,.12+i*.02],[.012,.03,.4-i*.06],{kind:'gloss'})
 }
 k.box(rubber,[0,.055,0],[.6,.11,1.02])
 // The mouth: a dark arch with a lit rim.
 const arch=(r,h)=>Array.from({length:13},(_,i)=>[Math.cos(i*Math.PI/12)*r,Math.sin(i*Math.PI/12)*r+h])
 k.slab(0x07060d,[[.225,.42],...arch(.225,.64),[-.225,.42]],.03,[0,0,.585])
 k.pipe(glowB,[[.245,.42,.6],...arch(.245,.64).map(([x,y])=>[x,y,.6]),[-.245,.42,.6]],.019,{kind:'glow',smooth:false,n:6})
 // The tray: a padded pan on a pedestal, with two rails for the balls.
 k.slab(machine,[[-.5,.33],[-.62,.39],[-2.62,.39],[-2.8,.35],[-2.8,.28],[-2.55,.2],[-.7,.2],[-.5,.24]],.5,[0,0,0],{turn:[0,Math.PI/2,0],bevel:.04,round:3,kind:'gloss'})
 k.box(rubber,[0,.4,1.6],[.36,.02,2.05])
 for(const s of [-1,1]){
   k.pipe(steel,[[s*.125,.47,.5],[s*.125,.462,1.2],[s*.125,.455,2.45],[s*.125,.5,2.62],[s*.1,.6,2.72],[0,.63,2.74]],.023,{kind:'gloss',n:8})
   k.pipe(rubber,[[s*.285,.44,.6],[s*.285,.44,2.5],[s*.25,.45,2.74],[s*.13,.46,2.86],[0,.46,2.88]],.052,{kind:'gloss',n:8})
   k.pipe(glowB,[[s*.302,.37,.58],[s*.302,.37,2.56],[s*.26,.37,2.78],[s*.12,.37,2.87],[0,.37,2.875]],.013,{kind:'glow',n:5})
 }
 for(const z of [1.05,2.3]){k.post(machine,[0,.12,z],[.13,.17,.2],{kind:'gloss',n:14});k.post(rubber,[0,.02,z],[.23,.25,.04],{n:18})}
 // A hand dryer between the rails and the end.
 k.post(steel,[0,.42,2.5],[.07,.09,.08],{kind:'gloss'});k.ring(glowA,[0,.465,2.5],[.055,.011],{turn:[Math.PI/2,0,0],n:16,kind:'glow'})
 // Light spilling onto the floor.
 k.sheet(0x000000,(u,v)=>{const a=u*Math.PI*2,r=v;return [Math.cos(a)*(.36+.32*r),.013,1.2+Math.sin(a)*(1.75+.3*r)]},20,1,{kind:'haze',to:glowA,shade:(u,v)=>.22*(1-v)})
 return k.parts()
}
// The rake that clears the pins, one unit wide on each side of its middle.
function rakeParts({machine=0x4a2f9e,glowA},tone){
 const k=kit(tone)
 k.box(machine,[0,.02,0],[2.06,.17,.06],{kind:'gloss'});k.box(rubber,[0,-.085,.005],[2.02,.06,.05]);k.box(steel,[0,.115,0],[2.08,.03,.09],{kind:'gloss'})
 k.box(glowA,[0,.03,.034],[1.94,.03,.008],{kind:'glow'})
 for(let i=-6;i<=6;i++)if(i)k.box(steel,[i*.15,.03,.036],[.018,.1,.01],{kind:'gloss',turn:[0,0,.5]})
 for(const s of [-1,1])k.box(steel,[s*1.02,.06,-.01],[.05,.22,.12],{kind:'gloss'})
 return k.parts()
}
// The table that sets the pins. The cups are separate, one for each pin.
function tableParts({machine=0x4a2f9e,glowB},tone){
 const k=kit(tone)
 k.box(machine,[0,.03,0],[1.98,.07,1.8],{kind:'gloss'});k.box(dim,[0,.08,0],[1.86,.05,1.66])
 for(const x of [-.62,0,.62])k.box(steel,[x,.15,0],[.08,.1,1.72],{kind:'gloss'})
 for(const z of [-.6,.6])k.box(steel,[0,.21,z],[1.8,.05,.09],{kind:'gloss'})
 for(const s of [-1,1])for(const z of [-.6,.6])k.post(steel,[s*.8,.55,z],[.028,.028,.75],{kind:'gloss',n:8})
 k.box(glowB,[0,.025,.905],[1.9,.024,.01],{kind:'glow'});k.box(steel,[0,-.006,.9],[1.99,.02,.03],{kind:'gloss'})
 return k.parts()
}
const cupParts=({trim=0xd8dcea},tone)=>{
 const k=kit(tone)
 k.post(rubber,[0,-.055,0],[.105,.135,.12],{open:true,n:14});k.ring(trim,[0,-.115,0],[.133,.013],{turn:[Math.PI/2,0,0],n:14,m:5,kind:'gloss'})
 for(let i=0;i<3;i++)k.box(steel,[Math.cos(i*2.1)*.118,-.09,Math.sin(i*2.1)*.118],[.022,.13,.03],{kind:'gloss',turn:[0,-i*2.1,0]})
 return k.parts()
}
const none=new T.Object3D();none.scale.setScalar(0);none.updateMatrix()
// Draws the same parts many times.
function many(scene,mats,count){
 const list=[]
 return {
   shape(parts){
     for(const m of list){scene.remove(m);m.geometry.dispose();m.dispose()}
     list.length=0
     for(const [kind,geo] of Object.entries(parts)){const m=new T.InstancedMesh(geo,mats[kind],count);m.frustumCulled=false;m.layers.set(1);if(kind==='haze')m.renderOrder=2;scene.add(m);list.push(m)}
   },
   set(i,matrix){for(const m of list)m.setMatrixAt(i,matrix)},
   hide(i){for(const m of list)m.setMatrixAt(i,none.matrix)},
   show(on){for(const m of list)m.visible=on},
   get list(){return list},
   count(n){for(const m of list)m.count=n},
   ready(){for(const m of list)m.instanceMatrix.needsUpdate=true}
 }
}
// Machinery is on layer 1, which the floor does not reflect.
// Everything that moves behind the masking units. `spread` widens the parts of
// the middle lane. `reach` is how many lanes on each side have a full machine.
export function machines(scene,{pinGeo,pinMat,spread}){
 const plain=finishes(),wide=finishes(spread),obj=new T.Object3D()
 const mine=new T.Group(),table=new T.Group(),rake=new T.Group();mine.add(table,rake);scene.add(mine)
 const cups=many(scene,plain,105),returns=many(scene,plain,returnLines.length+1),rakes=many(scene,plain,2*sides),tables=many(scene,plain,2*sides)
 // The rake hangs from two arms that swing with it.
 const armGeo=new T.CylinderGeometry(.03,.03,1,8),arms=[-1,1].map(()=>{const m=new T.Mesh(armGeo,new T.MeshPhongMaterial({color:steel,shininess:90}));scene.add(m);return m})
 const wheel=new T.Mesh(new T.CylinderGeometry(.13,.13,.2,18),new T.MeshPhongMaterial({color:0x23222d,shininess:60,flatShading:true}));wheel.rotation.z=Math.PI/2
 // Pins going round in the lit window above each lane.
 const round=10,store=new T.InstancedMesh(pinGeo,pinMat,(2*near+1)*round);store.frustumCulled=false;store.layers.set(1);scene.add(store)
 // They hang by the neck from a ring, clear of the table below.
 const ring=new T.InstancedMesh(new T.TorusGeometry(1,.022,6,36),new T.MeshPhongMaterial({color:steel,shininess:90}),2*near+1);ring.frustumCulled=false;ring.layers.set(1);scene.add(ring)
 const hang=maskLow+.84+pinCenter*.94
 // Lamps that show which pins are standing.
 const bulbs=new T.InstancedMesh(new T.CircleGeometry(.047,14),glowing(new T.MeshBasicMaterial()),lanes.length*10),bulbColor=new T.Color(),lit=new T.Color(),off=new T.Color(0x2a2338)
 bulbs.frustumCulled=false;scene.add(bulbs)
 const shown=new Map()
 let shift=0,emptied=-9
 const laneX=lane=>lane*laneSpacing+Math.sign(lane)*shift
 // Pins in the order of `freshRack`: the back row first.
 const spots=[];for(let row=3;row>=0;row--)for(let i=0;i<=row;i++)spots.push([(i-row/2)*.125,row*.105])
 function lamp(lane,standing){
   const key=standing.map(Number).join('');if(shown.get(lane)===key)return
   shown.set(lane,key);const start=(lane+sides)*10
   for(let i=0;i<10;i++)bulbs.setColorAt(start+i,bulbColor.copy(standing[i]?lit:off))
   bulbs.instanceColor.needsUpdate=true
 }
 function place(){
   for(const lane of lanes)spots.forEach(([x,y],i)=>{obj.position.set(laneX(lane)+.86+x,maskLow+.09+y,maskZ+.092);obj.rotation.set(0,0,0);obj.scale.set(1,1,1);obj.updateMatrix();bulbs.setMatrixAt((lane+sides)*10+i,obj.matrix)})
   bulbs.instanceMatrix.needsUpdate=true
   for(let lane=-near;lane<=near;lane++){obj.position.set(laneX(lane),hang+.17,-20.6);obj.rotation.set(Math.PI/2,0,0);obj.scale.set(.86,.52,1);obj.updateMatrix();ring.setMatrixAt(lane+near,obj.matrix)}
   ring.instanceMatrix.needsUpdate=true
   returnLines.forEach((line,i)=>{obj.position.set(line*laneSpacing+Math.sign(line)*shift,0,3.05);obj.rotation.set(0,0,0);obj.scale.set(1,1,1);obj.updateMatrix();returns.set(i+1,obj.matrix)})
   obj.position.set(laneSpacing/2,0,3.05);obj.updateMatrix();returns.set(0,obj.matrix);returns.ready()
 }
 const all=()=>lanes.forEach(lane=>lamp(lane,Array(10).fill(true)))
 return {
   wheel,lamp,rakes,tables,
   dress(theme,tone){
     for(const [group,parts] of [[table,tableParts(theme,tone)],[rake,rakeParts(theme,tone)]]){
       for(const m of [...group.children]){m.geometry.dispose();group.remove(m)}
       for(const [kind,geo] of Object.entries(parts)){const m=new T.Mesh(geo,wide[kind]);m.frustumCulled=false;group.add(m)}
     }
     cups.shape(cupParts(theme,tone));returns.shape(returnParts(theme,tone));rakes.shape(rakeParts(theme,tone));tables.shape(tableParts(theme,tone))
     lit.set(theme.lamp??0xffd27a);shown.clear();all();place()
     for(let i=0;i<2*sides;i++){rakes.hide(i);tables.hide(i)}
   },
   widen(to){if(to===shift)return;shift=to;place()},
   show(on,cutaway=false){for(const m of [returns,rakes,tables])m.show(on);bulbs.visible=store.visible=ring.visible=on&&!cutaway},
   // `phase` runs from 0 to 1 while the machine works, and is negative at rest.
   // Returns where the table and the rake are, so the pins can follow them.
   work({phase,fresh,deep,crowd,spots,hidden}){
     const on=phase>=0,big=crowd>0,high=big?.36:1.02
     // A clean sweep keeps the table up until the new pins are loaded.
     const grab=fresh?0:1
     const down=on?grab*(smooth(phase/.14)-smooth((phase-.14)/.16))+smooth((phase-.71)/.16)-smooth((phase-.87)/.13):0
     const lift=1-down,front=-19.72+deep
     table.position.set(0,.714+lift*high,-20.75+deep/2);table.scale.z=1+deep/1.88
     const drop=on?smooth(phase/.2)-smooth((phase-.66)/.18):0,pull=on?smooth((phase-.3)/.23)-smooth((phase-.55)/.13):0
     rake.position.set(0,1.32-1.19*drop,front-(21.95+front)*pull)
     mine.visible=!hidden&&(!big||on)
     arms.forEach((arm,i)=>{
       const s=i?1:-1,x=s*(1.045+spread.value),y=rake.position.y+.12,z=rake.position.z,py=1.62,pz=-20.95+deep*.5,len=Math.hypot(py-y,pz-z)
       arm.visible=mine.visible;arm.position.set(x,(y+py)/2,(z+pz)/2);arm.scale.y=len;arm.rotation.x=Math.atan2(pz-z,py-y)
     })
     // Each pin gets a cup.
     if(mine.visible){
       spots.forEach((s,i)=>{obj.position.set(s.x,table.position.y,-6-s.z);obj.rotation.set(0,0,0);obj.scale.set(1,1,1);obj.updateMatrix();cups.set(i,obj.matrix)})
       cups.count(spots.length);cups.ready()
     }
     cups.show(mine.visible)
     return {lift:lift*high,rake:rake.position.z,table:table.position.y}
   },
   // The magazines turn slowly. For a new rack the pins of the middle one go down
   // into the cups as `load` runs from 0 to 1. From there on they are the rack that
   // the table holds, and the ring fills up again one pin at a time.
   turn(t,now,load=-1,spots){
     if(!store.visible)return
     if(load>=0)emptied=now
     let i=0
     for(let lane=-near;lane<=near;lane++)for(let n=0;n<round;n++){
       const a=n/round*Math.PI*2+t*.35*(lane%2?1:-1)+lane
       let size=.94
       obj.position.set(laneX(lane)+Math.sin(a)*.86,hang,-20.6+Math.cos(a)*.52);obj.rotation.set(0,a,0)
       if(lane===0&&load>=0){
         const k=smooth(load),s=spots[n];size=load<1?.94+.06*k:0
         obj.position.set(mix(obj.position.x,s.x,k),mix(hang,pinCenter+1.02,k*k),mix(obj.position.z,-6-s.z,k))
       }else if(lane===0)size*=smooth((now-emptied-.6-n*.13)/.3)
       obj.scale.setScalar(size);obj.updateMatrix();store.setMatrixAt(i++,obj.matrix)
     }
     store.instanceMatrix.needsUpdate=true
   }
 }
}
