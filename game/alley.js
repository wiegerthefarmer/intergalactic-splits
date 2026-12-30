import {fluff} from './pelt.js'
import {dressBall,coat} from './glass.js'
import {spares,rollIn,resting,hoodZ} from './house.js'
import {pinCenter,freshRack,rackShape} from './physics.js'
import {laneTrail,golden} from './trails.js'
import {skins,holes,small,sharpen,warm} from './skins.js'
import {company} from './social.js'
import {populate} from './neighbors.js'
import {figure,forearm,kneecap,seeThrough} from './figure.js'
import {blackLight} from './sculpt.js'
import {errand,errandBall,lingers,knocks} from './errand.js'
import {throughEyes} from './mind.js'
import {act,walk,cycleOf,deliver,soften,approachPose,heldBall,heldTurn,handoff,letGo,covered,feelingOf} from './moves.js'
import {cast,sameLook} from './looks.js'
import {themes} from './themes.js'
import {lobby} from './lobby.js'
import {texture} from './paint.js'
import {building,toneOf} from './building.js'
import {machines} from './machines.js'
import {glowing,spreadOf} from './kit.js'
import {bloom} from './glow.js'
import {flooring,backdrop,laneSigns} from './surfaces.js'
import {laneSpacing,sides,near,offset,returnLines} from './plan.js'
import * as T from 'three'

const mix=T.MathUtils.lerp, smooth=x=>T.MathUtils.smoothstep(x,0,1)
// How far behind the slide the TV bowler starts: room for four steps.
const runUp=2
// Where someone who looks around stands.
const viewer=5.94
const v=(...args)=>new T.Vector3(...args)
const solid=color=>new T.MeshBasicMaterial({color})
const enamel=(color,extra={})=>new T.MeshPhongMaterial({color,shininess:42,...extra})
export const pinShape=around=>new T.LatheGeometry([[0,0],[.052,0],[.074,.019],[.113,.09],[.124,.14],[.122,.19],[.107,.234],[.077,.29],[.055,.341],[.05,.377],[.054,.409],[.073,.447],[.077,.478],[.069,.507],[.047,.535],[0,.549]].map(([x,y])=>new T.Vector2(x*.88,y*1.2-pinCenter)),around)
export function alley(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,antialias:false,alpha:false}),light=bloom(renderer)
 // Count everything that goes into a picture, reflections included.
 renderer.info.autoReset=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.025,65)
 scene.background=new T.Color('#0b081f');cam.layers.enable(1)
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,28,18)
 function mesh(geo,mat,x=0,y=0,z=0,parent=scene){
   const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj
 }
 function box(mat,x,y,z,w,h,d,parent){
   const obj=mesh(cube,mat,x,y,z,parent);obj.scale.set(w,h,d);return obj
 }
 function oval(mat,x,y,z,w,h,d,parent){
   const obj=mesh(sphere,mat,x,y,z,parent);obj.scale.set(w,h,d);return obj
 }
 const navy=enamel(0x18142c),dark=solid(0x0b081c),cyan=glowing(solid(0x56ffff)),pink=glowing(solid(0xff50ae))
 const plaster=enamel(0x4a2350,{shininess:30}),oak=enamel(0xa8693a,{shininess:30}),darkOak=enamel(0x5d3420,{shininess:30})
 const sky=new T.HemisphereLight(),lamps=[];scene.add(sky)
 for(const at of [[3,6,2],[-4,3,-3],[4,1,-4]]){
   const lamp=new T.DirectionalLight();lamp.position.set(...at);scene.add(lamp);lamps.push(lamp)
 }
 const deck=new T.Group();scene.add(deck)
 const mirror=new T.WebGLRenderTarget(640,360,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const floorGeo=new T.PlaneGeometry(1,1)
 // How much wider than usual the middle lane is. The scenery reads it directly.
 const spread=spreadOf()
 const floors=flooring(deck,mirror.texture,spread),hall=building(spread),mural=backdrop(),signs=laneSigns(spread)
 scene.add(hall.group,mural.mesh,signs.mesh)
 const pinGeo=pinShape(24)
 const stripes=texture(8,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,8,256);c.fillStyle='#ff0025';for(const y of [83,108])c.fillRect(0,y,8,15)})
 // Blacklight makes the white glow softly. The stripes stay red.
 const porcelain=enamel(0xffffff,{map:stripes,emissiveMap:stripes,specular:0x888888})
 const shade=texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,5,64,64,64)
   g.addColorStop(0,'#13042dde');g.addColorStop(1,'#12052000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shadow=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 function contact(size){
   const o=mesh(floorGeo,shadow,0,.006,0,deck);o.rotation.x=-Math.PI/2;o.scale.set(size,size*1.4,1);return o
 }
 // One draw call covers every pin and another their shadows.
 // On one stop of the tour the pins fade. The ball has the same finish and does not.
 const ghosts=enamel(0xffffff,{map:stripes,emissiveMap:stripes,specular:0x888888,transparent:true})
 const pins=new T.InstancedMesh(pinGeo,porcelain,105),pinShades=new T.InstancedMesh(floorGeo,shadow,105)
 pins.frustumCulled=pinShades.frustumCulled=false
 scene.add(pins);deck.add(pinShades)
 const sideways=v(1,0,0),obj=new T.Object3D(),shadeObj=new T.Object3D()
 shadeObj.rotation.x=-Math.PI/2;shadeObj.scale.set(.47,.47*1.4,1)
 const other=enamel(0x9681ae,{map:stripes,emissiveMap:stripes})
 const extras=new T.InstancedMesh(pinShape(14),other,near*20),distant=new T.InstancedMesh(pinShape(9),other,(sides-near)*20);distant.layers.set(1);scene.add(extras,distant)
 const works=machines(scene,{pinGeo:pinShape(9),pinMat:other,spread})

 const marks=[]
 for(let i=-3;i<=3;i++){
   marks.push([oval(dark,i*.215,.005,1.64,.034,.004,.034),i*.215])
   const arrow=mesh(new T.ConeGeometry(.054,.27,4),dark,i*.22,.003,-5.4+Math.abs(i)*.42)
   arrow.rotation.x=-Math.PI/2;arrow.scale.z=.06
   marks.push([arrow,i*.22])
 }
 const guide=solid(0xfff5d6)
 const trail=Array.from({length:38},()=>{
   const dot=mesh(new T.SphereGeometry(1,8,5),guide)
   dot.scale.set(.03,.008,.06)
   return dot
 })
 // A ring on the lane marks where the line meets the pins.
 let lineColor=0xff1470,lined=false
 const target=mesh(new T.RingGeometry(.13,.185,32),new T.MeshBasicMaterial({color:0x56ffff,transparent:true,opacity:.95,depthWrite:false}),0,.016,0,deck)
 target.rotation.x=-Math.PI/2
 const ball=new T.Group();ball.name='ball';scene.add(ball)
 mesh(new T.SphereGeometry(.185,56,36),porcelain,0,0,0,ball)
 // Left-handers get a mirrored drilling.
 const drilled=new T.Group();ball.add(drilled)
 for(const [x,y,r] of holes){
   const p=v(x,y,Math.sqrt(.185**2-x*x-y*y))
   const hole=oval(dark,...p.toArray(),r,r,.003,drilled)
   hole.quaternion.setFromUnitVectors(v(0,0,1),p.normalize())
 }
 // Skins are painted the first time a ball needs them.
 const painted=[]
 const material=id=>{
   if(!painted[id]){
     const map=new T.CanvasTexture(small(id));map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
     painted[id]=enamel(0xffffff,{map,specular:skins[id].gloss??0xb2a4ce,shininess:skins[id].shine})
     // A sharper picture follows without holding up the game.
     sharpen(id,512,canvas=>{map.dispose();map.image=canvas;map.needsUpdate=true})
   }
   return painted[id]
 }
 const loose=handoff(),palms=v(),ballShadow=contact(.6)
 // The bowler's own arms, and knees for the two-handed roll. They fade out
 // after the throw without affecting the scenery.
 const see=seeThrough()
 const arms=[-1,1].map(sign=>{
   const g=new T.Group(),knee=new T.Group()
   g.scale.x=sign;scene.add(g,knee)
   return {g,knee,sign}
 })
 // How a hand sits on the ball: `out` points from its middle to the palm, and `up` along
 // the fingers. These are for a right hand, and the left one is a mirror image.
 const grips={
   // Waiting to throw: the ball rests on the bowling hand, thumb on top, and the other hand helps.
   stance:[[.72,-.6,.35],[-.25,-.35,-.9]],help:[[.72,-.68,.1],[.1,-.15,-1]],
   // The arm hangs down behind the ball and shakes hands with the pins as it comes up.
   swing:[[.72,.12,.69],[-.05,-.93,-.35]],finish:[[.86,-.25,.42],[-.1,.8,-.6]],
   // Both hands on the sides, to pick a ball up and for the roll between the legs.
   // With two hands the other one comes along, over the front of the ball.
   along:[[.72,.42,-.55],[-.3,-.35,-.9]],
   lift:[[.9,-.3,.3],[-.1,-.5,-.86]],low:[[.88,-.4,.25],[-.05,-.75,-.65]],
   // Held up below a ball that floats by itself.
   conduct:[[.12,-.5,.85],[-.16,.82,-.5]]
 }
 const out=v(),up=v(),turned=new T.Matrix4()
 function sit(name){
   out.set(...grips[name][0]).normalize();up.set(...grips[name][1]);up.addScaledVector(out,-up.dot(out)).normalize()
   return new T.Quaternion().setFromRotationMatrix(turned.makeBasis(up.clone().cross(out),up,out))
 }
 let worn
 function wear(look){
   if(sameLook(worn,look))return
   worn=look
   for(const arm of arms){
     for(const slot of [arm.g,arm.knee]){for(const old of slot.children)old.geometry.dispose();slot.clear()}
     Object.assign(arm,forearm(look,see))
     arm.g.add(arm.hand,arm.sleeve);arm.knee.add(kneecap(look,see))
   }
 }
 // The lobby behind the bowlers. It is only drawn when a camera can see it, and
 // it is built once the first game is under way, so the start screen stays quick.
 let lounge,opening,greeted,owner,walkers
 async function furnish(){
   await Promise.all(['600 40px sign','40px script'].map(f=>document.fonts.load(f)))
   await new Promise(done=>setTimeout(done,400))
   await warm();extra.deal()
   lounge=lobby({pinGeo:pinShape(16),mats:{plaster,oak,darkOak,cyan,pink},skin:coat})
   walkers=company(lounge.group,lounge.mats,offset)
   lounge.group.position.z=offset;lounge.widen(shift);if(theme)lounge.dress(theme,toneOf(theme));scene.add(lounge.group)
   // Get everything ready for the graphics chip now, not in the middle of a throw.
   renderer.compile(scene,cam)
   lounge.group.traverse(o=>{if(o.material?.map)renderer.initTexture(o.material.map)})
 }
 // The players as they look to each other: on the bench while waiting,
 // and alone on the approach with something to celebrate.
 let crew=[],lastCrew=0,chairs=[],served
 function gather(players){
   served=undefined;greeted=false;owner=players[0]?.name||'Player 1';opening??=furnish()
   for(const {f,shade} of crew){scene.remove(f.group);deck.remove(shade);f.dispose()}
   const fans=cast.filter(c=>!players.some(p=>sameLook(p.look,c.look))).slice(-2)
   crew=[...players,...fans.slice(0,Math.max(0,3-players.length))].map((p,i)=>{
     const fan=i>=players.length,f=figure(p.look,{name:fan?'':p.name,hand:p.hand??1,detail:fan?.55:1})
     scene.add(f.group);return {f,fan,hand:p.hand??1,shade:contact(.95)}
   })
   fill(players.map(p=>p.look))
 }
 // Someone waiting on another phone cheers or throws a napkin: up they get. See react.js.
 function react(i,move){if(crew[i]&&!crew[i].fan)crew[i].reacted={move,at:performance.now()/1000}}
 const turnTo=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*Math.min(1,k)
 // Stand at a spot. With the whole room in view nobody jumps there: they walk over
 // from wherever they were last. Returns false while they are on their way.
 function goTo(one,x,z,turn,dt,now,options){
   const {f}=one,at=f.group.position
   // Whoever looks around stands here too, so go past them on the left.
   if(one.seen&&at.z<viewer&&z>viewer)[x,z]=[-1.05,viewer+.05]
   const dx=x-at.x,dz=z-at.z,far=Math.hypot(dx,dz)
   one.walking=one.seen&&far>.03&&far<9
   if(!one.walking){at.set(x,0,z);f.group.rotation.y=one.seen?turnTo(f.group.rotation.y,turn,dt*8):turn;one.stride=.3;return true}
   one.stride??=.3
   const speed=far>2?2.7:1.7,step=Math.min(far,speed*dt)
   at.x+=dx/far*step;at.z+=dz/far*step;f.group.rotation.y=turnTo(f.group.rotation.y,Math.atan2(dx,dz),dt*9)
   walk(f,{phase:one.stride+=step/cycleOf(f,speed),speed},now,options)
   return false
 }
 function pose(current,moment,looking,bowling,shot,from,felt){
   const now=performance.now()/1000,dt=Math.min(.05,now-lastCrew);lastCrew=now
   const around=!!shot?.around||looking&&!!moment
   // Whoever just bowled takes the place of whoever is up.
   // With three seats or fewer to fill, everyone has their own.
   if(!crew[served]||chairs.length!==crew.length){let n=0;chairs=crew.map((_,i)=>crew.length<4?i+1:i===current?0:++n);served=current}
   else if(crew[current]&&served!==current){if(crew.length>3)[chairs[served],chairs[current]]=[chairs[current],0];served=current}
   let bench=0
   crew.forEach((one,i)=>{
     const {f,hand,shade,fan}=one,mine=i===current,spot=chairs[i]
     // Behind the bowler in the corner picture there is the bench. The other camera is
     // on the lane and never sees it. See cutIn.
     const order=mine?-1:bench++,seat=[[-.85,0,.85][spot-1]??0,7.88+f.hip*.42]
     one.aside=!mine&&!!shot?.inset
     const here=shot?.own?mine:fan?!!shot&&!shot.around:moment?mine||looking:!!shot||looking&&(!mine||!!bowling)
     f.group.visible=shade.visible=here&&!one.aside
     if(!here){one.seen=false;return}
     if(moment&&mine){
       if(moment.errand!=='Rise')one.rise=null
       else one.rise??=one.seen?[f.group.position.x,f.group.position.z]:seat
       if(moment.errand==='Leave'&&around&&moment.t>lingers(felt))goTo(one,...seat,Math.PI,dt,now,{seed:i,hand,feel:feelingOf(felt?.how)})
       else if(moment.errand)errand(f,moment.errand,moment.t,{x:from-hand*f.reach,seed:i,hand,felt,from:one.rise})
       else{
         f.group.position.set(0,0,.95);f.group.rotation.y=0
         act(f,moment.move,moment.t,{seed:i,hand})
       }
     }else if(mine){
       // The bowler on another phone, seen from behind.
       const {offset,follow,busy,z}=bowling,k=smooth(follow/.52)
       if(!shot||busy||!around){f.group.position.set(offset-hand*.3,0,1.05-.55*k);f.group.rotation.y=Math.PI}
       if(shot){
         const x=offset-(bowling.granny?0:hand*f.reach),z=bowling.granny?.78:.55+runUp*(1-covered(Math.sqrt(Math.min(1,follow/.52))))
         one.rise=null;one.walking=false
         if(around&&!busy&&!goTo(one,x,z,Math.PI,dt,now,{seed:i,hand,ball:true}));
         else f.group.position.set(x,0,z)
         if(one.walking);
         else if(shot.mood)act(f,shot.mood,shot.t,{seed:i,hand,lean:shot.lean,granny:bowling.granny,two:bowling.two})
         else approachPose(f,{...bowling,length:runUp,t:now,seed:i,hand})
       }else if(busy)deliver(f,{p:Math.sqrt(Math.min(1,follow/.52)),finish:letGo(f,Math.sqrt(Math.min(1,follow/.52)),now),recover:smooth((z-7)/5),gone:.55*k,length:.55,t:now,seed:i,hand,two:bowling.two})
       else act(f,'idle',now,{seed:i,hand})
     }else if(goTo(one,...seat,Math.PI+[-.12,0,.12][spot-1],dt,now,{seed:i,hand})){
       // On TV the bench takes turns showing off while a player lines up. A reaction
       // from another phone gets them up as well. See react.js.
       const since=now-(one.reacted?.at??-9),up=since<2.7&&one.reacted.move,star=!up&&shot?.shot==='bench'&&Math.floor(now/2.4)%(crew.length-1)===order
       if(star||up)f.group.position.z=7.1
       act(f,up||(star?f.look.move:'Sit'),up?since:now,{seed:i,hand,feel:feelingOf(felt?.how),felt:felt?.t})
     }
     one.seen=around
     soften(f,dt)
     shade.position.set(f.group.position.x,.007,f.group.position.z)
   })
 }
 const extra=spares(scene,returnLines)
 const {animate,pick,rails,fill,host,throwFor,laneOf}=populate({scene,extras,distant,works,contact,navy,cyan,ball:{mesh:ball,material},spares:extra})
 // The bumper rails move out when the lane widens.
 const moving=rails.children.map(o=>({o,x:o.position.x}))
 let shift=-1,widenAt=0
 function widen(next){
   if(next===shift)return
   shift=spread.value=next
   for(const {o,x} of moving)o.position.x=x+Math.sign(x)*shift
   for(const [o,x] of marks)o.position.x=x*(1+shift)
   works.widen(shift);floors.widen(shift);extra.widen(shift);lounge?.widen(shift)
 }
 // The full rack for a lane of this width.
 const racks=new Map()
 function rackFor(half){
   const key=half.toFixed(3)
   if(!racks.has(key)){let rows=4;while(rows<14&&rackShape(rows*(rows+1)/2).half<half-.01)rows++;racks.set(key,freshRack(rows*(rows+1)/2))}
   return racks.get(key)
 }
 // Lamps above the pins, one for each pin in the order of a fresh rack.
 const regular=freshRack(),places=new WeakMap(),lamps10=Array(10).fill(true)
 let racked,struck=-9,armed=true
 function showStanding(pins,now){
   if(pins!==racked){
     racked=pins
     if(pins.length<=10)for(const p of pins)places.set(p,regular.reduce((best,q,i)=>Math.hypot(p.x-q.x,p.z-q.z)<Math.hypot(p.x-regular[best].x,p.z-regular[best].z)?i:best,0))
   }
   const up=pins.filter(p=>!p.down).length
   if(pins.length<=10){lamps10.fill(false);for(const p of pins)if(!p.down)lamps10[places.get(p)]=true}
   else for(let i=0;i<10;i++)lamps10[i]=i<Math.ceil(up/pins.length*10)
   if(up)armed=true
   else if(armed&&pins.length){armed=false;struck=now}
   // Everything flashes when the last pin goes down.
   const since=now-struck
   if(!up&&since<2.6)for(let i=0;i<10;i++)lamps10[i]=Math.floor(since*9+i)%3===0
   works.lamp(0,lamps10)
   return since<2.6&&!up?(1-since/2.6)*(armed?0:1):0
 }
 // A ball on its way back to the hood.
 const homing=ball.clone();scene.add(homing);homing.visible=false;let pitAt=0
 // Dust, snow or embers drifting through the room.
 const speck=texture(32,32,c=>{
   const g=c.createRadialGradient(16,16,0,16,16,16)
   g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)
 })
 const seeds=Array.from({length:420},()=>[Math.random(),Math.random(),Math.random()])
 const drift=new T.BufferAttribute(new Float32Array(seeds.length*3),3)
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',drift),new T.PointsMaterial({map:speck,transparent:true,depthWrite:false}))
 motes.frustumCulled=false;deck.add(motes)
 let theme
 function scatter(){
   motes.visible=!!theme.motes
   if(!theme.motes)return
   const t=performance.now()/1000,{fall,sway}=theme.motes
   seeds.forEach(([a,b,c],i)=>{
     const y=((b*7-t*fall*(.6+c*.8))%7+7)%7
     drift.setXYZ(i,(a-.5)*26+Math.sin(t*.7+c*40)*sway,y,4-c*25+Math.cos(t*.5+a*40)*sway)
   })
   drift.needsUpdate=true
 }
 function dress(next){
   theme=next
   for(const finish of [porcelain,ghosts])finish.emissive.set(theme.cosmic?0x8c8aa6:0x1c1a20);other.emissive.set(theme.cosmic?0x4a467c:0x100e14)
   scene.background.set(theme.background)
   // The aiming line has to stand out from the wood.
   lineColor=theme.line??0xff1470;lined=false
   for(const mat of [guide,target.material])mat.color.set(lineColor)
   navy.color.set(theme.body);plaster.color.set(theme.plaster);dark.color.set(theme.dark);cyan.color.set(theme.glowA);pink.color.set(theme.glowB)
   sky.color.set(theme.sky[0]);sky.groundColor.set(theme.sky[1]);sky.intensity=theme.sky[2]*.8
   lamps.forEach((lamp,i)=>{lamp.color.set(theme.lamps[i][0]);lamp.intensity=theme.lamps[i][1]*(i?.95:1.15)})
   hall.dress(theme);works.dress(theme,toneOf(theme));lounge?.dress(theme,toneOf(theme))
   floors.dress(theme);mural.dress(theme);signs.dress(theme)
   if(theme.motes){motes.material.color.set(theme.motes.color);motes.material.size=theme.motes.size}
 }
 const reflectionCam=cam.clone();reflectionCam.layers.set(0)
 let aspect
 // Slow devices step down: first fewer pixels, then less scenery. If a step does
 // not help, something else is holding the picture back, so it is undone.
 const tiers=[[1.6,.5],[1.25,.4],[1,.3],[.8,.25]]
 let tier=0,pace60=16,slow=0,tried=null,lastDraw=0,settled=false
 function resize(){
   aspect=innerWidth/innerHeight
   const [ratio,mirrored]=tiers[tier]
   renderer.setPixelRatio(Math.min(devicePixelRatio,ratio,Math.sqrt(2100000/(innerWidth*innerHeight))))
   renderer.setSize(innerWidth,innerHeight,false)
   mirror.setSize(Math.ceil(innerWidth*mirrored),Math.ceil(innerHeight*mirrored))
   light.shine=tier<3;light.resize();fluff.most=[8,4,2,0][tier]
   cam.aspect=aspect
 }
 function govern(now){
   const dt=now-lastDraw;lastDraw=now
   if(settled||dt>120||dt<4)return
   pace60+=(dt-pace60)*.04
   slow=pace60>25?slow+1:0
   if(slow<110)return
   slow=0
   if(tried!==null&&pace60>tried*.92){tier--;settled=true}
   else if(tier<tiers.length-1){tried=pace60;tier++}
   else settled=true
   resize()
 }
 // Preserve the physical scale of the final pin deck.
 // Ease out the extra six units of rendered lane before entering physics.
 // At the handoff, each simulated unit must move the ball one scene unit.
 let gate=13.45
 const distance=z=>{
   const q=Math.min(1,z/gate)
   return z+3*q*(3-q*q)
 }
 const ribbon=laneTrail(deck,distance)
 // In a lesson: the line the pro would throw, and a ring where she would stand. It
 // turns green once the bowler stands there.
 const lessonLine=laneTrail(deck,distance,golden,.01)
 const ring=mesh(new T.RingGeometry(.215,.285,48),new T.MeshBasicMaterial({transparent:true,opacity:.95,depthWrite:false}),0,.013,.74,deck)
 ring.rotation.x=-Math.PI/2
 function draw({title,person=-1,tv,live,pocket,short,shot,still,away,height=0,whirl=0,hand,trace,opacity,granny,two,z,offset,wind,follow,path,busy,fetch,pins:state,clear=1,ball:body,gutter,ditch,spin,look,bumpers,returnTime,sfx,order,resetPhase,fresh,replay,gate:handoff,half,current,moment,felt,lesson}){
   govern(performance.now());renderer.info.reset()
   blackLight.value=theme.cosmic?1:0
   // A new rack moves the handoff. The camera waits until the ball is back.
   if(replay)gate=replay.gate
   else if(!z||!busy)gate=handoff
   const crowd=Math.min(1,(half-1)/1.5),now=performance.now()
   // The lane grows while the setter covers it.
   const pace=Math.min(.05,(now-widenAt)/1000)*2.6,left=half-1-shift
   widenAt=now
   widen(shift<0||!busy||Math.abs(left)<=pace?half-1:shift+Math.sign(left)*pace)
   ribbon(trace,replay?0:opacity,theme.cosmic);scatter()
   lessonLine(lesson?.line??[],lesson&&!replay&&!title?lesson.faint?.45:.95:0,false)
   ring.visible=!!lesson&&lesson.ring!==undefined&&!busy&&!title
   if(ring.visible){ring.position.x=lesson.ring;ring.material.color.set(lesson.stood?0x35ff6b:0xffc04a);ring.scale.setScalar(lesson.stood||still?1:1.06+.06*Math.sin(now/170))}
   animate({title,bumpers,returnTime,sfx,order,shift,fetched:moment?.errand?moment.t:fetch===undefined?undefined:fetch+knocks-.65,back:moment?.errand==='Leave',looking:look.active&&!shot?.around&&!moment,wide:tier<2&&(look.active||!!shot&&!shot.inset&&!shot.own)})
   const filming=shot&&crew[current]?shot:null
   // Everyone lines up in the same view. In first person the bowler takes the ball in
   // their hands as they set off. They also see it that way while they fetch it, which
   // `fetch` times. Then the picture cuts to lining up.
   const first=(person===0&&busy||fetch!==undefined)&&!!worn&&!title&&!replay&&!moment&&!filming
   const q=replay?1:fetch!==undefined?0:Math.min(1,follow/.52),gone=Math.sqrt(q),lifting=.2
   const eyes=!first?0:fetch!==undefined||still?1:smooth(gone/lifting)
   const stroke=first?Math.max(0,(gone-lifting)/(1-lifting)):gone,step=smooth(stroke),open=fetch!==undefined?0:Math.max(0,(follow-.52)/.48)
   const skinId=replay?.skin??order[0]
   dressBall(ball.children[0],skinId,material(skinId))
   // The TV shows the actual bowler until the ball is on its way, then a
   // tracking camera. See director.js. Every angle uses the actual ball path.
   // Someone who looks around sees the same bowler from their own place.
   const around=!!filming?.around,approach=!!filming&&!filming.inset&&!around,own=!!filming?.own
   const showHands=tv||replay||filming?0:(first?1:smooth((stroke-.25)/.1))*(1-smooth(open))
   see.opacity=showHands
   pose(current,moment,look.active,(away||filming)&&{offset,wind,follow,busy,z,granny,two},filming,offset,felt)
   const resetting=resetPhase>=0
   const phase=resetPhase
   const above=replay?.camera===2||filming?.shot==='above',time=now/1000
   const machine=works.work({phase,fresh,deep:13.45-gate,crowd,spots:gate<13.45?rackFor(half):regular,hidden:title||above})
   hall.front.visible=!above;works.show(!title,above);extra.show(!title);signs.show(!title,above)
   works.turn(still?0:time,time,fresh&&phase>.3&&phase<.87&&crowd===0?(phase-.3)/.26:-1,regular);hall.step(time,still)
   const party=replay||title?0:showStanding(state,time)
   floors.light(time,still?0:party)
   // With animations off the TV cuts straight to the end of the tracking shot.
   const seen=tv&&still||filming?.shot==='rack'?gate:z
   const chase=smooth(seen/gate),close=smooth(seen/3)
   const eye=mix(granny?1.84:2.64,1.24,step)
   const pitch=mix(granny?.187:.246,.336,step)
   const start=granny?4.65:5.68
   const behind=mix(start,2.13,step)+2.15*smooth(seen/5)
   // Brake before contact, far enough back to see the whole rack.
   const lens=mix(aspect<.85?50:41,aspect<.85?56:44,crowd)
   const need=(half+.1)/(Math.tan(lens*Math.PI/360)*aspect)
   const stop=1.05+Math.max(0,need-5.33-(16.1-gate))
   const remaining=distance(gate)-distance(seen)
   const travel=remaining>2*stop?distance(seen):distance(gate)-stop-Math.max(0,remaining)**2/(4*stop)
   cam.fov=mix(aspect<.85?62:51,lens,chase)
   cam.updateProjectionMatrix()
   cam.position.set(offset*(1-chase),mix(eye,1.05,close)+(.45+crowd*1.5)*chase,behind-travel)
   cam.rotation.order='YXZ'
   cam.rotation.set(-mix(pitch,.166,close)-(.042+crowd*.17)*chase,-Math.atan2(offset*(1-chase),24),0)
   if(first){
     // Through the bowler's eyes: up to the line in four steps, down into the slide,
     // then after the ball. Everyone looks from the same height, so nobody aims worse.
     const near=eyes*(1-smooth((seen-.4)/3)),step4=still?0:Math.sin(stroke*Math.PI),beat=stroke*4*Math.PI,tall=aspect<.85
     cam.position.lerp(v(offset+.02*step4*Math.sin(beat/2),mix(2.15,granny?1.75:1.6,smooth((stroke-.6)/.4))+.03*step4*Math.cos(beat),mix(3.5,1.75,step)),near)
     cam.rotation.x=mix(cam.rotation.x,-mix(.2,tall?.4:.44,step),near)
     cam.fov=mix(cam.fov,tall?66:55,near)
     // Two hands on one side tip the whole bowler over, and the head with them.
     if(two&&!still)cam.rotation.z=-hand*.065*near*smooth((stroke-.3)/.3)*(1-smooth((seen-.2)/2))
     if(fetch!==undefined){
       // At the return: look down at the ball that comes out, then take it back to the lane.
       const back=smooth((fetch-1.2)/1.05)
       cam.position.set(.55,2.1,5.35);cam.lookAt(1.33,.72,4.1)
       cam.position.lerp(v(0,2.15,3.5),back);cam.position.y+=.03*Math.sin(back*Math.PI*3)*Math.sin(back*Math.PI)
       cam.rotation.set(mix(cam.rotation.x,-.2,back),mix(cam.rotation.y,0,back),0);cam.fov=tall?66:55
     }
     cam.updateProjectionMatrix()
   }
   if(own){
     // Behind the bowler as they walk up and let go. Once the ball rolls the camera
     // passes over them and goes after it.
     const tall=aspect<.85,near=1-smooth((seen-.3)/3.2),above=1-smooth((seen-1.6)/3.4),high=2.85+.5*smooth(seen/1.6),x=cam.position.x,y=cam.position.y,z=cam.position.z,a=cam.rotation.x,b=cam.rotation.y,wide=cam.fov
     cam.position.set(offset+hand*(granny?1.1:.6),high,(tall?6.5:6)-step*.75);cam.lookAt(offset*.8,tall?.9:1.3,-1)
     cam.position.set(mix(x,cam.position.x,above),mix(y,high,above),mix(z,cam.position.z,near));cam.rotation.set(mix(a,cam.rotation.x,near),mix(b,cam.rotation.y,near),0)
     cam.fov=mix(wide,tall?66:48,near);cam.updateProjectionMatrix()
   }
   if(look.active||look.blend>0){
     const w=look.blend
     cam.position.lerp(v(0,2.55,viewer),w)
     cam.rotation.set(mix(cam.rotation.x,look.pitch,w),mix(cam.rotation.y,look.yaw,w),0)
     cam.fov=mix(cam.fov,aspect<.85?84:66,w)
     cam.updateProjectionMatrix()
   }
   if(approach&&!own){
     const side=granny?-1.6:hand*1.05,tall=aspect<.85
     const {position}=crew[current].f.group,at=still?v(position.x,0,granny?.78:1.4):position,size=Math.max(1,crew[current].f.height/2.45)
     if(filming.shot==='front'){
       cam.position.set(at.x-hand*.95,1.25,at.z-(tall?5.4:4.5)*size);cam.fov=tall?50:42
       cam.lookAt(at.x,1.42*size,at.z)
     }else if(filming.shot==='side'){
       cam.position.set(at.x+hand*1.5,.5,at.z-(tall?4.6:3.5)*size);cam.fov=tall?58:50
       cam.lookAt(at.x-hand*.25,1.52*size,at.z)
     }else if(filming.shot==='alley'){
       // The whole room, with the neighbors bowling.
       cam.position.set(-7.2,4.9,tall?9.4:8.6);cam.fov=tall?68:54
       cam.lookAt(tall?-.4:2.4,1.7,-6.5)
     }else if(filming.shot==='bench'){
       cam.position.set(-1.1,1.75,tall?1.9:3.1);cam.fov=tall?52:42
       cam.lookAt(0,1.2,7.6)
     }else{
       cam.position.set(offset+side,granny?1.28:2.1,6.05-(still?0:step*.75));cam.fov=tall?66:45
       cam.lookAt(offset*.8,granny?.84:.99,.2-(still?0:z*.42))
     }
     cam.updateProjectionMatrix()
   }
   if(filming?.inset&&!replay){
     // Follow the ball from different places, or hold still in the middle.
     const tall=aspect<.85,at=distance(Math.min(z,gate)),x=body?.x??(gutter?ditch:path(z)),shot=filming.shot
     if(shot==='rail'){
       const track=still?distance(gate*.5):at
       cam.position.set(-half-(tall?1.7:1.15),.8,-track-(tall?3:2.3));cam.fov=tall?62:50;cam.updateProjectionMatrix()
       cam.lookAt(still?0:x*.6,.4,-track)
     }else if(shot==='crane'){
       cam.position.set(half+2.1,4.4,-3);cam.fov=tall?60:44;cam.updateProjectionMatrix()
       cam.lookAt(0,.1,still?-12.5:-Math.max(8,at))
     }else if(shot==='toward'){
       // From beside the pins, as the ball comes at the camera.
       cam.position.set(-half-.42,1,-distance(gate)+1.7);cam.fov=tall?56:40;cam.updateProjectionMatrix()
       cam.lookAt(-.1,.6,-6)
     }else if(shot==='deck'||shot==='above')atPins(shot==='deck'?1:2,.5)
   }
   if(replay)atPins(replay.camera,still?.5:replay.progress)
   function atPins(camera,progress){
     // Circle the rack from low down. Tall screens need to stand further back.
     const turn=mix(-.5,.42,smooth(progress)),far=(aspect<.85?3.5:2.7)*(1+crowd*.75)
     // A deep rack is watched from higher up, following the pins as they topple.
     const deep=13.45-gate,look=14.75-deep*mix(.85,.25,smooth(progress))
     cam.position.set(Math.sin(turn)*far*.62,mix(.62,1.02,progress)+crowd*1.1,-distance(look-.2)+Math.cos(turn)*far)
     if(camera===1)cam.position.set(-far*.38,.34+crowd,-distance(look)+far*(1.25-.19*progress))
     if(camera===2)cam.position.set(far*.24,far*.88,-distance(look)+far*.83)
     cam.fov=aspect<.85?60:46;cam.updateProjectionMatrix()
     cam.rotation.order='YXZ';cam.lookAt(0,.3,-distance(look))
   }
   if(moment?.errand&&!look.active){
     // From the bench side of the return, looking across it toward the lane.
     const tall=aspect<.85
     cam.position.set(tall?-1.5:-2.3,1.85,tall?8.9:7.9);cam.fov=tall?56:46;cam.updateProjectionMatrix()
     cam.rotation.order='YXZ';cam.lookAt(.5,1.15,3.7)
   }else if(moment&&!look.active){
     // Face the bowler, with the pinsetter at work behind them.
     const k=still?1:smooth(moment.t/2.8),tall=aspect<.85,size=Math.max(1,crew[current].f.height/2.45)
     cam.position.set(mix(-.75,.15,k),mix(1.15,1.75,k),.9+(tall?4.7:4.9)*size)
     cam.fov=tall?48:40;cam.updateProjectionMatrix()
     cam.rotation.order='YXZ';cam.lookAt(0,(tall?1.52:1.5)*size,.9)
   }
   cam.updateMatrixWorld()
   const t=body?.z??z
   const pos=v(body?.x??(gutter?ditch:path(z)),body?.y??(gutter?.08:.185+height),-distance(t))
   // Rest on the approach while aiming. Then an arm lifts it, swings and lets go at the line.
   const rest=v(offset,.185,granny?.74:.64),ahead=Math.max(1.14,.72/aspect),wide=Math.min(.33,aspect*.38)
   ball.position.copy(rest);palms.copy(rest)
   // A ghost never touches the ball. It floats once around them, and the hands only point.
   const mind=first&&!!arms[0].light,trip=mind&&throughEyes(stroke,granny,aspect)
   if(q>=1)ball.position.copy(pos)
   else if(first&&!look.active){
     // In both hands in front of the chest, out ahead, down past the hip and through.
     const at=(x,y,z)=>cam.localToWorld(v(granny?0:hand*x,y,z)),tall=aspect<.85,side=tall?wide:.3
     const waits=mind?at(...trip.ball):at(tall?.13:.42,tall?-.56:-.42,-1.6)
     if(fetch!==undefined){
       const lifted=smooth((fetch-1.05)/.75)
       ball.position.set(laneSpacing/2,resting+.14*Math.sin(lifted*Math.PI),hoodZ+rollIn(fetch+.1)).lerp(waits,lifted)
     }else{
       ball.position.copy(waits)
       if(!mind){
         ball.position.lerp(at(side,-.46,-1.95),smooth(stroke/.28))
         // With two hands it only goes as far back as the hip.
         ball.position.lerp(two?at(side+.2,-1.02,-1.02):at(side+.12,-1.5,-.95),smooth((stroke-.2)/.3))
       }
       const land=Math.max(0,(stroke-.72)/.28)
       ball.position.lerp(pos,land*land*(3-2*land))
     }
     // It comes up from its spot.
     palms.copy(ball.position);ball.position.lerp(rest,1-eyes)
   }else if(!look.active&&q>0){
     const lift=smooth((stroke-.06)/.29),forward=smooth((stroke-.32)/.22),back=smooth((stroke-.5)/.26),land=Math.max(0,(stroke-.76)/.24)
     const grip=v(granny?0:hand*(wide+.13*back),-.13-.1*forward-(granny?.29:.43)*back-.055*wind,-ahead-.34*forward+.59*back)
     cam.localToWorld(grip)
     grip.y=Math.max(.24,grip.y)
     grip.x=mix(grip.x,pos.x,smooth(land));grip.y=mix(grip.y,pos.y,smooth(land));grip.z=mix(grip.z,pos.z,land*land)
     ball.position.lerp(grip,lift)
   }
   if(filming&&crew[current]){
     // The ball stays in the hand until it is let go.
     if(q<1){heldBall(crew[current].f,hand,ball.position);ball.position.y=Math.max(.185,ball.position.y);loose.hold(ball.position,path(0),pos.z)}
     else if(t<4&&!body)loose.ease(ball.position,now*.001)
   }
   if(whirl)ball.rotation.set(.5,whirl*now*.03,0,'YXZ')
   else ball.rotation.set(-distance(t)/.185-wind*.6,-spin*t*.003,spin*t*.009,'XYZ')
   if((approach||around)&&q<1)granny&&!crew[current].walking?ball.quaternion.setFromAxisAngle(v(1,0,0),-.3):heldTurn(crew[current].f,hand,ball.quaternion)
   // A held ball turns with the hand, then starts to roll as it leaves.
   const freed=q<1?.34*Math.max(0,(stroke-.89)/.11):.34+.66*open
   drilled.scale.x=hand
   // From the grip for waiting to the one for the swing, once the ball is on its way.
   const swung=first&&fetch===undefined?smooth((stroke-.12)/.3):first?0:1,taken=fetch===undefined?1:smooth((fetch-1.1)/.7)
   const palmOn=(sign,rise=0)=>granny?sit(first?'lift':'low').slerp(sit('low'),swung):sign===hand?sit('lift').slerp(sit('stance'),taken).slerp(sit('swing'),swung).slerp(sit('finish'),rise):sit('lift').slerp(sit('help'),taken).slerp(sit('along'),two?swung:0)
   if(showHands&&!look.active&&(q>0||first)&&q<1){
     const turn=palmOn(hand)
     if(mind)turn.setFromEuler(new T.Euler(.4*Math.sin(now*.0007),now*.0008+stroke*7,.3*Math.sin(now*.0009)))
     else if(granny)turn.setFromAxisAngle(v(1,0,0),-.3)
     else if(hand<0)turn.set(turn.x,-turn.y,-turn.z,turn.w)
     ball.quaternion.slerp(turn,(first?taken*eyes:smooth((stroke-.06)/.2))*(1-smooth((stroke-.89)/.11)))
   }
   ball.visible=!title&&(!look.active||away)&&!moment&&(!resetting||fetch!==undefined)&&(t<16.3||fetch!==undefined)&&ball.position.y>-.34
   if(moment?.errand&&moment.errand!=='Leave'){
     const {f}=crew[current]
     errandBall(f,moment.errand,moment.t,hand,ball.position);heldTurn(f,hand,ball.quaternion);ball.visible=true
   }
   // The last ball rolls home on its track while the pins are being set.
   // For a camera that sees the whole room it leaves the pit when it really would.
   if(!busy)pitAt=0
   else if(!pitAt&&!replay&&(t>=16.3||resetting))pitAt=now
   const home=fetch!==undefined?-1:filming||moment?.errand?pitAt?(now-pitAt-250)/1150:-1:resetting?(phase-.1)/.72:-1
   homing.visible=home>0&&home<1&&!title
   if(homing.visible){
     const far=home*(.35+.65*home);homing.position.set(laneSpacing/2+shift,.33,-19.3+18.9*far);homing.rotation.x=far*18.9/.185*.6
     dressBall(homing.children[0],order[0],material(order[0]))
   }
   ballShadow.position.set(ball.position.x,.009,ball.position.z)
   ballShadow.visible=ball.visible&&!moment&&(q===0&&!first||q>.9||first&&ball.position.y<1);ballShadow.scale.setScalar(Math.max(.3,1-(first&&q<1?ball.position.y-.185:height)))
   for(const {g,knee,sign,hand:palm,sleeve,axis,hold,light,wrist} of arms){
     // The other hand helps to hold the ball until the swing, or all the way with two hands.
     const helps=first&&!granny&&sign!==hand,off=!helps?0:mind&&!two?1:two?smooth((stroke-.9)/.1):smooth((stroke-.1)/.22)
     g.visible=!look.active&&showHands>0&&(granny||sign===hand||helps&&off<1)
     knee.visible=g.visible&&granny&&fetch===undefined
     if(!g.visible)continue
     // The hand lets go within arm's reach, just short of the foul line. The
     // ball runs ahead while the hand rises. Following it any further would
     // stretch the arm across the screen.
     const rise=1-(1-freed)**2,reach=cam.position.z-1.3
     g.position.copy(first&&q<1?palms:ball.position)
     // Turn the palm inward as it rises, like the end of a handshake.
     palm.quaternion.copy(mind?sit('conduct'):palmOn(sign,smooth(rise)))
     if(mind){
       const [x,y,z]=trip.hand(sign*hand)
       g.position.copy(cam.localToWorld(v(hand*x,y+.012*Math.sin(now*.002+sign),z)))
       const from=v(.008,-.13,.36).applyQuaternion(palm.quaternion);from.x*=sign;g.position.sub(from)
     }
     if(freed>0){
       if(!mind)g.position.z=Math.max(reach,g.position.z)
       g.position.lerp(v(offset+sign*(.2+(granny?.22:.2)*rise)*Math.min(1,aspect/.8),.2+(granny?.6:.78)*rise,reach+.1*rise),smooth(freed/.3))
     }
     // Hands reach for a ball and drop out of view after it. The helping one leaves early.
     const apart=!first?0:Math.max(off,1.6*(1-eyes),fetch===undefined?0:1.6*(1-smooth((fetch-.65)/.45)))
     if(apart)g.position.add(v(sign*.3,-.75,.35).multiplyScalar(apart).applyQuaternion(cam.quaternion))
     const firm=(first?fetch===undefined?1:taken:smooth((stroke-.26)/.12))*(1-smooth(freed/.3))
     hold(granny||helps?'cup':'grip',mind?firm*eyes:firm)
     // A ball that nobody touches has one glow around it, not one for each hand.
     if(light){
       light.visible=sign===hand&&firm*eyes>.01;light.position.copy(ball.position).sub(g.position);light.position.x*=sign
       light.position.applyQuaternion(palm.quaternion.clone().invert())
     }
     // The forearm runs from the wrist to an elbow just out of view. The
     // group is mirrored for the left arm, so its x is too.
     sleeve.position.copy(wrist).applyQuaternion(palm.quaternion)
     const elbow=cam.localToWorld(v(sign*Math.min(.45,aspect*.59),first?-1-.6*swung*(1-smooth((stroke-.72)/.2)):-.67,-.44)).sub(g.position)
     elbow.x*=sign
     sleeve.quaternion.setFromUnitVectors(axis,elbow.sub(sleeve.position).normalize())
     if(knee.visible)knee.position.copy(cam.localToWorld(v(sign*Math.min(.64,aspect*.95),-.52-step*.24-(first?1-eyes:0),-1.02)))
   }
   const guided=!live&&!title&&!busy&&!look.active&&(!approach||filming.shot==='behind')
   // Green once the ball would strike. On pro lanes the line ends at the arrows.
   if(pocket!==lined){lined=pocket;for(const mat of [guide,target.material])mat.color.set(pocket?0x35ff6b:lineColor)}
   target.visible=guided&&!short
   target.position.set(path(gate-.55),.016,-distance(gate-.55));target.scale.y=2.200
   trail.forEach((p,i)=>{
     const a=.16+i*.337
     p.visible=guided&&a<(short?5.4:gate-.9)
     p.position.set(path(a),.014,-distance(a))
   })
   let shown=0,shades=0
   for(const p of state){
     if(p.height<-.35)continue
     let low=p.z<15.6&&Math.abs(p.x)<half
     obj.position.set(p.x,p.height??pinCenter,-6-p.z)
     let tip=0
     if(resetting){
       // The rake takes the fallen pins. A clean sweep takes the rest as well.
       if(p.down||fresh&&phase<.56){
         const to=machine.rake-.17
         if(obj.position.z>to){tip=p.down?0:Math.min(1,(obj.position.z-to)*2.2);obj.position.z=to;obj.position.y-=tip*.12}
         if(obj.position.z< -21.62)continue
       }else if(phase>=.14&&phase<=.87)obj.position.y=pinCenter+machine.lift
       low=obj.position.y<.32
     }
     const rot=p.body?.quaternion
     if(rot)obj.quaternion.set(-rot.x,-rot.y,rot.z,rot.w)
     else obj.quaternion.setFromAxisAngle(sideways,-tip*1.4)
     obj.updateMatrix();pins.setMatrixAt(shown++,obj.matrix)
     if(!low)continue
     shadeObj.position.set(p.x,.006,obj.position.z)
     shadeObj.updateMatrix();pinShades.setMatrixAt(shades++,shadeObj.matrix)
   }
   pins.material=clear<1?ghosts:porcelain;ghosts.opacity=clear;pins.visible=clear>.02;pinShades.visible=clear>.5
   pins.count=shown;pinShades.count=shades
   pins.instanceMatrix.needsUpdate=pinShades.instanceMatrix.needsUpdate=true
   reflectionCam.copy(cam);reflectionCam.layers.set(0)
   reflectionCam.position.y*=-1
   reflectionCam.rotation.x*=-1
   if(lounge){
     const seen=!title&&!!(look.active||look.blend||approach&&!own||moment||filming?.inset||fetch!==undefined)
     if(seen&&!lounge.group.parent)scene.add(lounge.group)
     else if(!seen)lounge.group.removeFromParent()
     if(seen){
       lounge.animate(now/1000,pace/2.6)
       walkers.step(pace/2.6,now/1000,cam.position,1.35,tier)
       if(!greeted&&(look.active||approach&&!own)){greeted=true;lounge.hang(owner)}
     }
   }
   // The floor is too dull to show the furniture.
   const furniture=!!lounge?.group.parent
   if(furniture)lounge.group.visible=false
   deck.visible=false
   renderer.setRenderTarget(mirror);renderer.render(scene,reflectionCam)
   deck.visible=true
   if(furniture)lounge.group.visible=true
   renderer.setRenderTarget(light.target);renderer.render(scene,cam)
   if(filming?.inset)cutIn(filming.box,crew[current].f)
   light.finish((theme.glow??1)*(1+party*.8))
 }
 // A second, smaller picture of the bowler over the tracking shot.
 const close=new T.PerspectiveCamera(36,1,.1,40);close.layers.enable(1)
 function cutIn({x,y,w,h},f){
   const at=f.group.position,size=Math.max(1,f.height/2.45)
   close.aspect=w/h;close.updateProjectionMatrix()
   // The bowler stands to the left, so the people on the bench fit in beside them.
   close.position.set(at.x-1.6,1.6,at.z-4.2*size);close.lookAt(at.x-.52*size,1.3*size,at.z)
   // The mirror image belongs to the main camera, so leave it out here.
   floors.shine(false)
   const bench=crew.filter(c=>c.aside);for(const c of bench)c.f.group.visible=c.shade.visible=true
   const {target}=light,d=target.width/innerWidth,spot=[x*d,(innerHeight-y-h)*d,w*d,h*d].map(Math.round)
   target.viewport.set(...spot);target.scissor.set(...spot);target.scissorTest=true
   renderer.setRenderTarget(target);renderer.render(scene,close)
   target.viewport.set(0,0,target.width,target.height);target.scissor.copy(target.viewport);target.scissorTest=false
   floors.shine(true);for(const c of bench)c.f.group.visible=c.shade.visible=false
 }
 // Whether a point on the screen is before the foul line, at the ball, or on the lane.
 const atBall=y=>y>=(1-v(0,0,0).project(cam).y)/2*innerHeight
 // Where a spot in the room is on the screen. `at` does it for the lane, by how far the
 // ball has rolled.
 const onScreen=(x,y,z)=>{const p=v(x,y,z).project(cam);return [(p.x+1)/2*innerWidth,(1-p.y)/2*innerHeight]}
 return {throwFor,laneOf,onScreen,at:(x,z)=>onScreen(x,0,-distance(z)),
   // In a league only the lanes with a team on them are lit.
   host(here,only=false){
     host(here,only)
     const taken=here.map(([id])=>laneOf(id))
     for(let lane=-sides;lane<=sides;lane++)spread.lit.value[lane+sides]=!only||!lane||taken.includes(lane)?1:0
   },
   react,resize,draw,atBall,lights(lane,on){spread.lit.value[lane+sides]=on?1:0},quality(n){tier=n;settled=true;resize()},stats:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles}),dress,wear,gather,pick:(x,y)=>pick(cam,x/innerWidth*2-1,1-y/innerHeight*2)}
}
