import {dressBall} from './glass.js'
import {pinCenter} from './physics.js'
import {laneTrail} from './trails.js'
import {skins,holes,paintSkin} from './skins.js'
import {populate} from './neighbors.js'
import {figure,forearm,kneecap,seeThrough,wristAt} from './figure.js'
import {errand,errandBall} from './errand.js'
import {act,deliver,soften,approachPose,heldBall,heldTurn,handoff,letGo,covered} from './moves.js'
import {cast,sameLook} from './looks.js'
import {themes} from './themes.js'
import {texture,shell,plate,lobby,laneSpacing,offset} from './lobby.js'
import * as T from 'three'

const mix=T.MathUtils.lerp, smooth=x=>T.MathUtils.smoothstep(x,0,1)
// How far behind the slide the TV bowler starts: room for four steps.
const runUp=2
const v=(...args)=>new T.Vector3(...args)
const solid=color=>new T.MeshBasicMaterial({color})
const enamel=(color,extra={})=>new T.MeshPhongMaterial({color,shininess:42,...extra})
export const pinShape=around=>new T.LatheGeometry([[0,0],[.052,0],[.074,.019],[.113,.09],[.124,.14],[.122,.19],[.107,.234],[.077,.29],[.055,.341],[.05,.377],[.054,.409],[.073,.447],[.077,.478],[.069,.507],[.047,.535],[0,.549]].map(([x,y])=>new T.Vector2(x*.88,y*1.2-pinCenter)),around)
export function alley(canvas,context){
 const renderer=new T.WebGLRenderer({canvas,context,antialias:true,alpha:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(50,1,.025,65)
 scene.background=new T.Color('#0b081f')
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
 const navy=enamel(0x18142c),dark=solid(0x0b081c),cyan=solid(0x56ffff),pink=solid(0xff50ae)
 const plaster=enamel(0x4a2350,{shininess:30}),oak=enamel(0xa8693a,{shininess:30}),darkOak=enamel(0x5d3420,{shininess:30})
 const sky=new T.HemisphereLight(),lamps=[];scene.add(sky)
 for(const at of [[3,6,2],[-4,3,-3],[4,1,-4]]){
   const lamp=new T.DirectionalLight();lamp.position.set(...at);scene.add(lamp);lamps.push(lamp)
 }
 const deck=new T.Group();scene.add(deck)
 const mirror=new T.WebGLRenderTarget(640,360)
 const floorGeo=new T.PlaneGeometry(1,1)
 const floors=[[],[],[]]
 function floor(x,z,w,d,kind,strength){
   const mat=new T.ShaderMaterial({
     uniforms:{wood:{value:null},shine:{value:mirror.texture},tint:{value:new T.Color()},strength:{value:strength},repeatUV:{value:new T.Vector2(w/2,d/6)}},
     vertexShader:`varying vec2 grain;varying vec4 pos;void main(){
       grain=uv;pos=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=pos;}`,
     fragmentShader:`uniform sampler2D wood,shine;uniform vec3 tint;uniform float strength;
       uniform vec2 repeatUV;varying vec2 grain;varying vec4 pos;
       void main(){
         vec3 base=texture2D(wood,grain*repeatUV).rgb*tint;
         vec2 uv=pos.xy/pos.w*vec2(.5,-.5)+.5;
         uv.y+=.009*(base.r-.5);
         vec3 reflection=texture2D(shine,uv).rgb;
         float light=.8+.18*cos(grain.y*32.);
         gl_FragColor=vec4(base*light+reflection*strength,1.);
         #include <colorspace_fragment>
       }`
   })
   floors[kind].push(mat)
   const p=mesh(floorGeo,mat,x,0,z,deck);p.rotation.x=-Math.PI/2;p.scale.set(w,d,1)
   return p
 }
 floor(0,5,34,10,0,.09)
 box(dark,0,-.2,-11,34,.05,22,deck)
 shell(box,{plaster,navy,dark,oak,darkOak,cyan,pink})
 const mural=new T.MeshBasicMaterial(),signs=[]
 const wall=box(mural,0,3.52,-22.7,22,5.3,.08)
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
 const pins=new T.InstancedMesh(pinGeo,porcelain,105),pinShades=new T.InstancedMesh(floorGeo,shadow,105)
 pins.frustumCulled=pinShades.frustumCulled=false
 scene.add(pins);deck.add(pinShades)
 const obj=new T.Object3D(),shadeObj=new T.Object3D()
 shadeObj.rotation.x=-Math.PI/2;shadeObj.scale.set(.47,.47*1.4,1)
 const other=enamel(0x9681ae,{map:stripes,emissiveMap:stripes})
 const extras=new T.InstancedMesh(pinGeo,other,80);scene.add(extras)

 // Whatever stands beside the lane moves out when the lane widens.
 const outer=[],marks=[]
 let lane
 for(let i=-4;i<=4;i++){
   const x=i*laneSpacing
   const board=floor(x,-10.8,2,21.6,i?2:1,i?.24:.42)
   if(i)outer.push([board,x]);else lane=board
   const sign=new T.MeshBasicMaterial();signs.push(sign)
   const plate=box(sign,x,1.14,-20.72,1.93,.46,.05)
   if(i)outer.push([plate,x])
 }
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
 const target=mesh(new T.RingGeometry(.13,.185,32),new T.MeshBasicMaterial({color:0x56ffff,transparent:true,opacity:.95,depthWrite:false}),0,.016,0,deck)
 target.rotation.x=-Math.PI/2
 const ball=new T.Group();scene.add(ball)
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
 const material=id=>painted[id]??=enamel(0xffffff,{map:texture(512,256,(c,w,h)=>paintSkin(c,w,h,skins[id])),specular:skins[id].gloss??0xb2a4ce,shininess:skins[id].shine})
 const loose=handoff(),ballShadow=contact(.6)
 // The bowler's own arms, and knees for the two-handed roll. They fade out
 // after the throw without affecting the scenery.
 const see=seeThrough()
 const arms=[-1,1].map(sign=>{
   const g=new T.Group(),knee=new T.Group()
   g.scale.x=sign;scene.add(g,knee)
   return {g,knee,sign}
 })
 // How the hand sits on a ball at `at`, for a right arm: the palm between the
 // ball and the bowler, with the fingers pointing away from the elbow. The two
 // hands of a granny roll hold the sides instead. The left arm is a mirror image.
 function grasp(at,sign,both){
   const local=(x,y,z)=>{const p=cam.localToWorld(v(x*sign,y,z)).sub(at);p.x*=sign;return p.normalize()}
   const out=local(0,0,0).add(local(.4,-1,-.4).multiplyScalar(.35))
   if(both)out.multiplyScalar(.55).add(v(1,-.1,0))
   out.normalize()
   const up=local(.4,-1.1,-.3).negate();up.addScaledVector(out,-up.dot(out)).normalize()
   return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(up.clone().cross(out),up,out))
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
 let lounge,opening,greeted,owner
 async function furnish(){
   await Promise.all(['600 40px sign','40px script'].map(f=>document.fonts.load(f)))
   await new Promise(done=>setTimeout(done,400))
   lounge=lobby({pinGeo:pinShape(16),mats:{plaster,oak,darkOak,cyan,pink},skin:material})
   lounge.group.position.z=offset;lounge.widen(shift);scene.add(lounge.group)
   // Get everything ready for the graphics chip now, not in the middle of a throw.
   renderer.compile(scene,cam)
   lounge.group.traverse(o=>{if(o.material?.map)renderer.initTexture(o.material.map)})
 }
 // The players as they look to each other: on the bench while waiting,
 // and alone on the approach with something to celebrate.
 let crew=[],lastCrew=0
 function gather(players){
   greeted=false;owner=players[0]?.name||'Player 1';opening??=furnish()
   for(const {f,shade} of crew){scene.remove(f.group);deck.remove(shade);f.dispose()}
   const fans=cast.filter(c=>!players.some(p=>sameLook(p.look,c.look))).slice(-2)
   crew=[...players,...fans.slice(0,Math.max(0,3-players.length))].map((p,i)=>{
     const fan=i>=players.length,f=figure(p.look,{name:fan?'':p.name,hand:p.hand??1,detail:fan?.55:1})
     scene.add(f.group);return {f,fan,hand:p.hand??1,shade:contact(.95)}
   })
   fill(players.map(p=>p.look))
 }
 function pose(current,moment,looking,bowling,shot,from){
   const now=performance.now()/1000,dt=Math.min(.05,now-lastCrew);lastCrew=now
   let seat=0
   crew.forEach(({f,hand,shade,fan},i)=>{
     const mine=i===current,spot=mine?0:++seat
     f.group.visible=shade.visible=moment?mine:!!shot&&(mine||!shot.inset)||!fan&&looking&&(!mine||!!bowling)
     if(!f.group.visible)return
     if(moment){
       // Only whoever threw the ball gets the spotlight.
       if(moment.errand)errand(f,moment.errand,moment.t,{x:from-hand*f.reach,seed:i,hand})
       else{
         f.group.position.set(0,0,.95);f.group.rotation.y=0
         act(f,moment.move,moment.t,{seed:i,hand})
       }
     }else if(mine){
       // The bowler on another phone, seen from behind.
       const {offset,follow,busy,z}=bowling,k=smooth(follow/.52)
       f.group.position.set(offset-hand*.3,0,1.05-.55*k);f.group.rotation.y=Math.PI
       if(shot){
         f.group.position.set(offset-(bowling.granny?0:hand*f.reach),0,bowling.granny?.78:.55+runUp*(1-covered(Math.sqrt(Math.min(1,follow/.52)))))
         if(shot.mood)act(f,shot.mood,shot.t,{seed:i,hand,lean:shot.lean,granny:bowling.granny})
         else approachPose(f,{...bowling,length:runUp,t:now,seed:i,hand})
       }else if(busy)deliver(f,{p:Math.sqrt(Math.min(1,follow/.52)),finish:letGo(f,Math.sqrt(Math.min(1,follow/.52)),now),recover:smooth((z-7)/5),gone:.55*k,length:.55,t:now,seed:i,hand})
       else act(f,'idle',now,{seed:i,hand})
     }else{
       f.group.position.set([-.85,0,.85][spot-1],0,7.88+f.hip*.42);f.group.rotation.y=Math.PI+[-.12,0,.12][spot-1]
       // On TV the bench takes turns showing off while a player lines up.
       const star=shot?.shot==='bench'&&Math.floor(now/2.4)%(crew.length-1)===spot-1
       if(star)f.group.position.z=7.1
       act(f,star?f.look.move:'Sit',now,{seed:i,hand})
     }
     soften(f,dt)
     shade.position.set(f.group.position.x,.007,f.group.position.z)
   })
 }
 const bar=new T.Group(),setter=new T.Group()
 scene.add(bar,setter)
 box(navy,0,0,0,2.05,.18,.1,bar)
 box(cyan,0,.025,.052,2.02,.02,.006,bar)
 for(const x of [-.99,.99]){
   box(navy,x,.54,0,.055,1.12,.063,bar)
   box(navy,x,.48,0,.06,.94,.07,setter)
 }
 box(navy,0,0,0,2.03,.094,1.88,setter)
 box(pink,0,0,.945,2.02,.022,.012,setter)
 setter.position.z=-20.75
 const {animate,pick,rails,fill,host,throwFor,laneOf}=populate({scene,box,oval,enamel,navy,dark,cyan,pink,extras,spacing:laneSpacing,contact,ball:{mesh:ball,material}})
 // Batch repeated architecture while leaving moving parts independent.
 const batches=[],home=o=>({o,x:o.position.x,w:o.scale.x})
 for(const material of [navy,dark,cyan,pink,plaster,oak,darkOak]){
   const group=scene.children.filter(o=>o.geometry===cube&&o.material===material)
   const batch=new T.InstancedMesh(cube,material,group.length)
   batch.frustumCulled=false
   group.forEach(o=>scene.remove(o))
   scene.add(batch);batches.push([batch,group.map(home)])
 }
 // Boxes across the middle stretch and boxes beside the lane move out.
 const moving=[bar,setter,rails].flatMap(g=>g.children).map(home)
 let shift=-1,widenAt=0
 function fit(o,x,w){
   o.position.x=x+(Math.abs(x)>.9?Math.sign(x)*shift:0)
   o.scale.x=w+(Math.abs(x)<.1&&w>1.5?2*shift:0)
 }
 function widen(next){
   if(next===shift)return
   shift=next
   for(const [batch,parts] of batches){
     parts.forEach(({o,x,w},i)=>{fit(o,x,w);o.updateMatrix();batch.setMatrixAt(i,o.matrix)})
     batch.instanceMatrix.needsUpdate=true
   }
   for(const {o,x,w} of moving)fit(o,x,w)
   for(const [o,x] of outer)o.position.x=x+Math.sign(x)*shift
   for(const [o,x] of marks)o.position.x=x*(1+shift)
   wall.scale.x=22+2*shift
   lounge?.widen(shift)
   lane.scale.x=2+2*shift;lane.material.uniforms.repeatUV.value.x=1+shift
 }
 // Dust, snow or embers drifting through the room.
 const speck=texture(32,32,c=>{
   const g=c.createRadialGradient(16,16,0,16,16,16)
   g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,32,32)
 })
 const seeds=Array.from({length:220},()=>[Math.random(),Math.random(),Math.random()])
 const drift=new T.BufferAttribute(new Float32Array(seeds.length*3),3)
 const motes=new T.Points(new T.BufferGeometry().setAttribute('position',drift),new T.PointsMaterial({map:speck,transparent:true,depthWrite:false}))
 motes.frustumCulled=false;deck.add(motes)
 let theme
 function scatter(){
   motes.visible=!!theme.motes
   if(!theme.motes)return
   const t=performance.now()/1000,{fall,sway}=theme.motes
   seeds.forEach(([a,b,c],i)=>{
     const y=((b*5-t*fall*(.6+c*.8))%5+5)%5
     drift.setXYZ(i,(a-.5)*11+Math.sin(t*.7+c*40)*sway,y,4-c*23+Math.cos(t*.5+a*40)*sway)
   })
   drift.needsUpdate=true
 }
 function dress(next){
   theme=next
   porcelain.emissive.set(theme.cosmic?0x8c8aa6:0);other.emissive.set(theme.cosmic?0x2c2a52:0)
   scene.background.set(theme.background)
   // The aiming line has to stand out from the wood.
   for(const mat of [guide,target.material])mat.color.set(theme.line??0xff1470)
   navy.color.set(theme.body);plaster.color.set(theme.plaster);dark.color.set(theme.dark);cyan.color.set(theme.glowA);pink.color.set(theme.glowB)
   sky.color.set(theme.sky[0]);sky.groundColor.set(theme.sky[1]);sky.intensity=theme.sky[2]
   lamps.forEach((lamp,i)=>{lamp.color.set(theme.lamps[i][0]);lamp.intensity=theme.lamps[i][1]})
   const old=new Set([mural.map,...signs.map(m=>m.map),...floors.flat().map(m=>m.uniforms.wood.value)])
   for(const tex of old)tex?.dispose()
   const boards=paint=>{
     const tex=texture(1024,2048,paint)
     tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=8
     return tex
   }
   const lane=boards(theme.floor),approach=theme.approach?boards(theme.approach):lane
   floors.forEach((mats,kind)=>mats.forEach(({uniforms})=>{
     uniforms.wood.value=kind?lane:approach
     uniforms.tint.value.set(theme.tints[kind])
   }))
   mural.map=texture(4096,1024,theme.wall)
   signs.forEach((mat,i)=>mat.map=texture(512,128,c=>plate(c,theme,i)))
   if(theme.motes){motes.material.color.set(theme.motes.color);motes.material.size=theme.motes.size}
 }
 const reflectionCam=cam.clone()
 let aspect
 function resize(){
   aspect=innerWidth/innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.6,Math.sqrt(2100000/(innerWidth*innerHeight))))
   renderer.setSize(innerWidth,innerHeight,false)
   mirror.setSize(Math.ceil(innerWidth*.5),Math.ceil(innerHeight*.5))
   cam.aspect=aspect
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
 function draw({title,tv,live,shot,still,away,height=0,whirl=0,hand,trace,opacity,granny,z,offset,wind,follow,path,busy,pins:state,ball:body,gutter,ditch,spin,look,bumpers,returnTime,sfx,order,resetPhase,replay,gate:handoff,half,current,moment}){
   // A new rack moves the handoff. The camera waits until the ball is back.
   if(replay)gate=replay.gate
   else if(!z||!busy)gate=handoff
   const crowd=Math.min(1,(half-1)/1.5),now=performance.now()
   // The lane grows while the setter covers it.
   const pace=Math.min(.05,(now-widenAt)/1000)*2.6,left=half-1-shift
   widenAt=now
   widen(shift<0||!busy||Math.abs(left)<=pace?half-1:shift+Math.sign(left)*pace)
   ribbon(trace,replay?0:opacity,theme.cosmic);scatter()
   animate({title,bumpers,returnTime,sfx,order,shift,looking:look.active})
   const q=replay?1:Math.min(1,follow/.52),stroke=Math.sqrt(q),step=smooth(stroke),open=Math.max(0,(follow-.52)/.48)
   const skinId=replay?.skin??order[0]
   dressBall(ball.children[0],skinId,material(skinId))
   // The TV shows the actual bowler until the ball is on its way, then a
   // tracking camera. See director.js. Every angle uses the actual ball path.
   const filming=shot&&crew[current]?shot:null,approach=!!filming&&!filming.inset
   const showHands=tv||replay?0:smooth((stroke-.25)/.1)*(1-smooth(open))
   see.opacity=showHands
   pose(current,moment,look.active,(away||filming)&&{offset,wind,follow,busy,z,granny},filming,offset)
   const resetting=resetPhase>=0
   const phase=resetPhase
   bar.visible=resetting&&phase>.025&&phase<.8;setter.visible=resetting&&phase>.02&&phase<.98
   const lift=1-smooth(phase/.14)+smooth((phase-.14)/.16)-smooth((phase-.71)/.16)+smooth((phase-.87)/.13)
   setter.position.y=.714+lift*.38
   const front=-19.55+(13.45-gate)
   setter.scale.z=1+(13.45-gate)/1.88;setter.position.z=-20.75+(13.45-gate)/2
   bar.position.set(0,1.13-1.02*(smooth(phase/.22)-smooth((phase-.65)/.18)),front-(21.9+front)*(smooth((phase-.31)/.23)-smooth((phase-.56)/.14)))
   // With reduced motion the TV cuts straight to the end of the tracking shot.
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
   if(look.active||look.blend>0){
     const w=look.blend
     cam.position.lerp(v(0,2.55,5.94),w)
     cam.rotation.set(mix(cam.rotation.x,look.pitch,w),mix(cam.rotation.y,look.yaw,w),0)
     cam.fov=mix(cam.fov,aspect<.85?84:66,w)
     cam.updateProjectionMatrix()
   }
   if(approach){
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
       cam.position.set(-5.6,4.1,tall?9.2:7.6);cam.fov=tall?66:50
       cam.lookAt(tall?-.4:1.2,.7,-4.5)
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
   // Rest on the approach while aiming. The throw lifts the ball, draws it
   // back beside the bowler, then swings it through to meet the lane.
   ball.position.copy(v(offset,.185,granny?.74:.64))
   if(q>=1)ball.position.copy(pos)
   else if(!look.active&&q>0){
     const lift=smooth((stroke-.06)/.29),forward=smooth((stroke-.32)/.22),back=smooth((stroke-.5)/.26),land=Math.max(0,(stroke-.76)/.24)
     const grip=v(granny?0:hand*(Math.min(.33,aspect*.38)+.13*back),-.13-.1*forward-(granny?.29:.43)*back-.055*wind,-Math.max(1.14,.72/aspect)-.34*forward+.59*back)
     cam.localToWorld(grip)
     grip.y=Math.max(.24,grip.y)
     grip.x=mix(grip.x,pos.x,smooth(land));grip.y=mix(grip.y,pos.y,smooth(land));grip.z=mix(grip.z,pos.z,land*land)
     ball.position.lerp(grip,lift)
   }
   if(filming&&crew[current]){
     // The ball stays in the hand until it is let go.
     if(q<1){heldBall(crew[current].f,hand,granny,ball.position);ball.position.y=Math.max(.185,ball.position.y);loose.hold(ball.position,path(0),pos.z)}
     else if(t<4&&!body)loose.ease(ball.position,now*.001)
   }
   if(whirl)ball.rotation.set(.5,whirl*now*.03,0,'YXZ')
   else ball.rotation.set(-distance(t)/.185-wind*.6,-spin*t*.003,spin*t*.009,'XYZ')
   if(approach&&q<1)granny?ball.quaternion.setFromAxisAngle(v(1,0,0),-.3):heldTurn(crew[current].f,hand,ball.quaternion)
   // A held ball turns with the hand, then starts to roll as it leaves.
   const freed=q<1?.34*Math.max(0,(stroke-.89)/.11):.34+.66*open
   drilled.scale.x=hand
   if(!tv&&!replay&&!filming&&!look.active&&q>0&&q<1){
     const held=granny?new T.Quaternion().setFromAxisAngle(v(1,0,0),-.3):grasp(ball.position,hand,false)
     if(!granny&&hand<0)held.set(held.x,-held.y,-held.z,held.w)
     ball.quaternion.slerp(held,smooth((stroke-.06)/.2)*(1-smooth((stroke-.89)/.11)))
   }
   ball.visible=!title&&(!look.active||away)&&!moment&&!resetting&&t<16.3&&ball.position.y>-.34
   if(moment?.errand&&moment.errand!=='Leave'){
     const {f}=crew[current]
     errandBall(f,moment.errand,moment.t,hand,ball.position);heldTurn(f,hand,ball.quaternion);ball.visible=true
   }
   ballShadow.position.set(ball.position.x,.009,ball.position.z)
   ballShadow.visible=ball.visible&&!moment&&(q===0||q>.9);ballShadow.scale.setScalar(Math.max(.3,1-height))
   for(const {g,knee,sign,hand:palm,sleeve,axis,hold} of arms){
     g.visible=!look.active&&showHands>0&&(granny||sign===hand)
     knee.visible=g.visible&&granny
     if(!g.visible)continue
     // The hand lets go within arm's reach, just short of the foul line. The
     // ball runs ahead while the hand rises. Following it any further would
     // stretch the arm across the screen.
     const rise=1-(1-freed)**2,reach=cam.position.z-1.3
     g.position.copy(ball.position)
     if(freed>0){
       g.position.z=Math.max(reach,g.position.z)
       g.position.lerp(v(offset+sign*(.2+(granny?.22:.2)*rise)*Math.min(1,aspect/.8),.2+(granny?.6:.78)*rise,reach+.1*rise),smooth(freed/.3))
     }
     palm.quaternion.copy(grasp(g.position,sign,granny))
     // Turn the palm inward as it rises, like the end of a handshake.
     if(!granny)palm.rotateY(.75*rise)
     hold(granny?'cup':'grip',smooth((stroke-.26)/.12)*(1-smooth(freed/.3)))
     // The forearm runs from the wrist to an elbow just out of view. The
     // group is mirrored for the left arm, so its x is too.
     sleeve.position.copy(wristAt).applyQuaternion(palm.quaternion)
     const elbow=cam.localToWorld(v(sign*Math.min(.45,aspect*.59),-.67,-.44)).sub(g.position)
     elbow.x*=sign
     sleeve.quaternion.setFromUnitVectors(axis,elbow.sub(sleeve.position).normalize())
     if(knee.visible)knee.position.copy(cam.localToWorld(v(sign*Math.min(.64,aspect*.95),-.52-step*.24,-1.02)))
   }
   const guided=!live&&!title&&!busy&&!look.active&&(!approach||filming.shot==='behind')
   target.visible=guided
   target.position.set(path(gate-.55),.016,-distance(gate-.55));target.scale.y=2.200
   trail.forEach((p,i)=>{
     const a=.16+i*.337
     p.visible=guided&&a<gate-.9
     p.position.set(path(a),.014,-distance(a))
   })
   let shown=0,shades=0
   for(const p of state){
     if(p.height<-.35)continue
     let low=p.z<15.6&&Math.abs(p.x)<half
     obj.position.set(p.x,p.height??pinCenter,-6-p.z)
     if(resetting){
       if(p.down){
         obj.position.z=Math.min(obj.position.z,bar.position.z-.15)
         if(obj.position.z< -21.56)continue
       }else if(phase>=.14&&phase<=.87){
         obj.position.y=pinCenter+lift*.38
       }
       low=obj.position.y<.32
     }
     const rot=p.body?.quaternion
     if(rot)obj.quaternion.set(-rot.x,-rot.y,rot.z,rot.w)
     else obj.quaternion.identity()
     obj.updateMatrix();pins.setMatrixAt(shown++,obj.matrix)
     if(!low)continue
     shadeObj.position.set(p.x,.006,obj.position.z)
     shadeObj.updateMatrix();pinShades.setMatrixAt(shades++,shadeObj.matrix)
   }
   pins.count=shown;pinShades.count=shades
   pins.instanceMatrix.needsUpdate=pinShades.instanceMatrix.needsUpdate=true
   reflectionCam.copy(cam)
   reflectionCam.position.y*=-1
   reflectionCam.rotation.x*=-1
   if(lounge){
     const seen=!title&&!!(look.active||look.blend||approach||moment||filming?.inset)
     if(seen&&!lounge.group.parent)scene.add(lounge.group)
     else if(!seen)lounge.group.removeFromParent()
     if(seen){
       lounge.animate(now/1000,pace/2.6)
       if(!greeted&&(look.active||approach)){greeted=true;lounge.hang(owner)}
     }
   }
   // The floor is too dull to show the furniture.
   const furniture=!!lounge?.group.parent
   if(furniture)lounge.group.visible=false
   deck.visible=false
   renderer.setRenderTarget(mirror);renderer.render(scene,reflectionCam)
   deck.visible=true
   if(furniture)lounge.group.visible=true
   renderer.setRenderTarget(null);renderer.render(scene,cam)
   if(filming?.inset)cutIn(filming.box,crew[current].f)
 }
 // A second, smaller picture of the bowler over the tracking shot.
 const close=new T.PerspectiveCamera(36,1,.1,40)
 function cutIn({x,y,w,h},f){
   const at=f.group.position,size=Math.max(1,f.height/2.45)
   close.aspect=w/h;close.updateProjectionMatrix()
   close.position.set(at.x-.5,1.55,at.z-4.3*size);close.lookAt(at.x,1.3*size,at.z)
   // The mirror image belongs to the main camera, so leave it out here.
   const mats=floors.flat(),shine=mats.map(m=>m.uniforms.strength.value)
   for(const m of mats)m.uniforms.strength.value=0
   renderer.setScissorTest(true)
   renderer.setViewport(x,innerHeight-y-h,w,h);renderer.setScissor(x,innerHeight-y-h,w,h)
   renderer.render(scene,close)
   renderer.setScissorTest(false);renderer.setViewport(0,0,innerWidth,innerHeight)
   mats.forEach((m,i)=>m.uniforms.strength.value=shine[i])
 }
 // Screen height of the foul line, which splits the ball from the lane.
 const foulLine=()=>(1-v(0,0,0).project(cam).y)/2*innerHeight
 return {host,throwFor,laneOf,resize,draw,stats:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles}),dress,wear,gather,foulLine,pick:(x,y)=>pick(cam,x/innerWidth*2-1,1-y/innerHeight*2)}
}
