import {pinCenter} from './physics.js'
import {laneTrail} from './trails.js'
import {balls} from './balls.js'
import {populate} from './neighbors.js'
import * as T from 'three'

const mix=T.MathUtils.lerp, smooth=x=>T.MathUtils.smoothstep(x,0,1)
const v=(...args)=>new T.Vector3(...args)
const solid=color=>new T.MeshBasicMaterial({color})
const enamel=(color,extra={})=>new T.MeshPhongMaterial({color,shininess:42,...extra})
function texture(w,h,paint){
 const surface=document.createElement('canvas')
 surface.width=w;surface.height=h
 paint(surface.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(surface)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
function wood(c,w,h){
 for(let x=0;x<w;x+=32){
   for(let y=-Math.random()*500;y<h;){
     const len=360+Math.random()*650
     c.fillStyle='hsl('+(31+Math.random()*6)+' 66% '+(55+Math.random()*14)+'%)'
     c.fillRect(x,y,32,len+1)
     c.fillStyle='#64270966';c.fillRect(x,y,32,2);c.fillRect(x,y,1.4,len)
     for(let i=0;i<240;i++){
       c.fillStyle=Math.random()<.5?'#75290a18':'#ffefd323'
       c.fillRect(x+Math.random()*31,y+Math.random()*len,.3+Math.random(),Math.random()*155)
     }
     y+=len
   }
 }
}
function mural(c,w,h){
 const sky=c.createLinearGradient(0,0,0,h)
 ;['#0a0826','#261054','#77139e','#fd418c'].forEach((col,i)=>sky.addColorStop(i/3,col))
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 c.fillStyle='#fff'
 for(let i=0;i<1200;i++)c.fillRect(Math.random()*w,Math.random()*h,Math.random()*3,2)
 c.translate(w/2,0)
 const sun=c.createLinearGradient(0,150,0,900)
 sun.addColorStop(0,'#fff69c');sun.addColorStop(.43,'#ff9230');sun.addColorStop(1,'#ff287c')
 c.shadowColor='#ff415d';c.shadowBlur=95;c.fillStyle=sun
 c.beginPath();c.arc(0,605,370,0,7);c.fill();c.shadowBlur=0
 for(let i=0;i<10;i++){c.fillStyle='#93116c';c.fillRect(-370,530+i*47,740,i*2+4)}
 for(let j=0;j<3;j++){
   let a=-w/2,b=h
   while(a<w/2){
     let x=a+60+Math.random()*180,y=h-55-Math.min(1,Math.abs(x)/670)*(130+Math.random()*420)*(1-j*.28)
     c.fillStyle=['#70238e','#39135c','#130e33'][j]
     c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.lineTo(x,h);c.lineTo(a,h);c.fill()
     c.strokeStyle='#ff75ee';c.lineWidth=3;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()
     c.fillStyle='#f555ff33';c.lineTo(x-50,y+130);c.fill()
     a=x;b=y
   }
 }
}
function marble(c,w,h){
 const img=c.createImageData(w,h)
 for(let i=0;i<w*h;i++){
   const a=i%w/w*Math.PI*2,b=Math.floor(i/w)/h*Math.PI
   const x=6*Math.sin(b)*Math.cos(a),y=6*Math.cos(b),z=6*Math.sin(b)*Math.sin(a)
   const n=x+.7*y+2*Math.sin(y+z*.6)+.4*Math.sin(y*3-x+z)+Math.sin(x*5+z)*.12
   const t=.5+.5*Math.sin(n*2),k=Math.pow(.5+.5*Math.cos(5*n),4)
   img.data.set([47+t*94+k*54,6+t*11+k*52,99+t*156,255],i*4)
 }
 c.putImageData(img,0,0)
}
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
 scene.add(new T.HemisphereLight(0xffefff,0xb497ea,1.42))
 function light(x,y,z,col,power){
   const lamp=new T.DirectionalLight(col,power);lamp.position.set(x,y,z);scene.add(lamp)
 }
 light(3,6,2,0xfff1d8,2.1);light(-4,3,-3,0x84dfff,2.5);light(4,1,-4,0xff47e9,2)
 const deck=new T.Group();scene.add(deck)
 const boards=texture(1024,2048,wood)
 boards.wrapS=boards.wrapT=T.RepeatWrapping;boards.anisotropy=8
 const mirror=new T.WebGLRenderTarget(640,360)
 const floorGeo=new T.PlaneGeometry(1,1)
 function floor(x,z,w,d,tint,strength){
   const mat=new T.ShaderMaterial({
     uniforms:{wood:{value:boards},shine:{value:mirror.texture},tint:{value:new T.Color(tint)},strength:{value:strength},repeatUV:{value:new T.Vector2(w/2,d/6)}},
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
   const p=mesh(floorGeo,mat,x,0,z,deck);p.rotation.x=-Math.PI/2;p.scale.set(w,d,1)
 }
 floor(0,5,34,10,0x906998,.09)
 box(dark,0,-.2,-11,34,.05,22,deck)
 box(navy,0,6,-7,34,.3,36)
 // Side walls and the masking units at the back of the pin decks.
 for(const sign of [-1,1]){
   box(navy,sign*13.2,2.9,-7,.22,6.3,33)
   box(navy,sign*12.1,3.5,-22.75,2.25,5.4,.08)
   for(let row=0;row<3;row++){
     box(row===1?cyan:pink,sign*13.06,2.25+row*.2,-7,.05,.044,33)
     box(row===1?cyan:pink,sign*12.1,2.25+row*.2,-22.68,2.25,.044,.05)
   }
   for(let n=0;n<8;n++){
     box(dark,sign*13,3,-21+n*4,.34,6,.28)
     box(cyan,sign*12.82,3.85,-21+n*4,.018,1.98,.06)
   }
 }
 const graphic=texture(4096,1024,mural)
 box(new T.MeshBasicMaterial({map:graphic}),0,3.52,-22.7,22,5.3,.08)
 box(dark,0,.43,-22.39,28,1.1,.12)
 box(dark,0,1.13,-21.7,33,.54,1.9)
 box(pink,0,1.42,-20.72,33,.04,.06)
 box(cyan,0,.87,-20.72,33,.024,.06)
 const pinGeo=new T.LatheGeometry([[0,0],[.052,0],[.074,.019],[.113,.09],[.124,.14],[.122,.19],[.107,.234],[.077,.29],[.055,.341],[.05,.377],[.054,.409],[.073,.447],[.077,.478],[.069,.507],[.047,.535],[0,.549]].map(([x,y])=>new T.Vector2(x*.88,y*1.2-pinCenter)),24)
 const stripes=texture(8,256,c=>{c.fillStyle='#fff';c.fillRect(0,0,8,256);c.fillStyle='#ff0025';for(const y of [83,108])c.fillRect(0,y,8,15)})
 const porcelain=enamel(0xffffff,{map:stripes,specular:0x888888})
 const shade=texture(128,128,c=>{
   const g=c.createRadialGradient(64,64,5,64,64,64)
   g.addColorStop(0,'#13042dde');g.addColorStop(1,'#12052000')
   c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const shadow=new T.MeshBasicMaterial({map:shade,transparent:true,depthWrite:false})
 function contact(size){
   const o=mesh(floorGeo,shadow,0,.006,0,deck);o.rotation.x=-Math.PI/2;o.scale.set(size,size*1.4,1);return o
 }
 const pins=Array.from({length:10},()=>({obj:mesh(pinGeo,porcelain),shadow:contact(.47)}))
 const other=enamel(0x9681ae,{map:stripes})
 const extras=new T.InstancedMesh(pinGeo,other,80);scene.add(extras)

 const laneSpacing=2.86
 for(let i=-4;i<=4;i++){
   const x=i*laneSpacing
   floor(x,-10.8,2,21.6,i?0x9066aa:0xffeddb,i?.24:.42)
   box(dark,x,.006,0,2.84,.012,.095)
   if(!i)box(cyan,x,.012,.06,2.8,.009,.018)
   for(const sign of [-1,1]){
     // Sideboards flank the end of the lane and continue into the pit.
     box(navy,x+sign*1.29,.422,-20.91,.12,.9,2.83)
     box(i?pink:cyan,x+sign*1.29,.878,-20.91,.115,.018,2.83)
     box(navy,x+sign*1.35,.02,-10.8,.16,.17,21.6)
     box(i?pink:cyan,x+sign*1.33,.113,-10.8,.03,.014,21.6)
     box(navy,x+sign*1.13,-.13,-10.8,.27,.06,21.6)
   }

   const number=texture(512,128,c=>{
     c.fillStyle='#0f0b22';c.fillRect(0,0,512,128);c.font='italic 900 100px sans-serif';c.textAlign='center'
     c.shadowColor='#fc299c';c.shadowBlur=20;c.fillStyle='#fff';c.fillText('0'+(i+5),256,101)
     c.fillStyle='#ff68d9';c.font='bold 88px sans-serif';c.fillText('»',88,95);c.fillText('«',424,95)
   })
   box(new T.MeshBasicMaterial({map:number}),x,1.14,-20.72,1.93,.46,.05)
   for(let n=0;n<5;n++){
     box(navy,x,5.52,3-n*5,.68,.2,4.7)
     box(n%2?cyan:pink,x,5.4,3-n*5,.19,.05,4.4)
   }
 }
 for(let i=-3;i<=3;i++){
   oval(dark,i*.215,.005,1.64,.034,.004,.034)
   const arrow=mesh(new T.ConeGeometry(.054,.27,4),dark,i*.22,.003,-5.4+Math.abs(i)*.42)
   arrow.rotation.x=-Math.PI/2;arrow.scale.z=.06
 }
 const guide=solid(0xfff5d6)
 const trail=Array.from({length:38},()=>{
   const dot=mesh(new T.SphereGeometry(1,8,5),guide)
   dot.scale.set(.021,.008,.042)
   return dot
 })
 const ball=new T.Group();scene.add(ball)
 mesh(new T.SphereGeometry(.185,56,36),enamel(0xffffff,{map:texture(512,256,marble),specular:0xb2a4ce,shininess:132}),0,0,0,ball)
 for(const [x,y,r] of [[-.04,.058,.017],[.024,.066,.017],[.013,-.022,.023]]){
   const p=v(x,y,Math.sqrt(.185**2-x*x-y*y))
   const hole=oval(dark,...p.toArray(),r,r,.003,ball)
   hole.quaternion.setFromUnitVectors(v(0,0,1),p.normalize())
 }
 const materials=balls.map(({color},i)=>i?enamel(color,{specular:0x999999,shininess:97}):ball.children[0].material)
 const ballShadow=contact(.6)
 const skin=enamel(0xd8895a),cuff=enamel(0x18e3d2),sleeve=enamel(0x453398)
 const glove=enamel(0x191830,{shininess:14}),trim=enamel(0xffad28)
 const up=v(0,1,0)
 function bone(a,b,r,mat,parent){
   const p=mesh(new T.CylinderGeometry(r,r*.91,1,16),mat,0,0,0,parent)
   p.position.lerpVectors(a,b,.5)
   p.scale.y=a.distanceTo(b)
   p.quaternion.setFromUnitVectors(up,b.clone().sub(a).normalize())
 }
 function arm(sign){
   const g=new T.Group();scene.add(g);g.scale.x=sign
   // A cupped fingerless glove. Each finger curls under the ball.
   const wrist=v(.155,-.132,.075),elbow=v(.316,-.54,.59)
   const along=t=>wrist.clone().lerp(elbow,t)
   bone(wrist,elbow,.072,skin,g)
   oval(glove,.146,-.103,.052,.069,.071,.105,g)
   oval(glove,.155,-.122,.06,.074,.063,.083,g)
   bone(along(.28),along(1.9),.102,sleeve,g)
   bone(along(.26),along(.34),.105,trim,g)
   bone(along(.01),along(.24),.086,glove,g)
   bone(along(.16),along(.19),.088,cuff,g)
   bone(along(.06),along(.075),.087,trim,g)
   for(let i=0;i<4;i++){
     const z=.105-i*.042,r=.019-i*.001
     const a=v(.145,-.101,z),b=v(.087,-.151,z),d=v(.021+i*.009,-.186+z*z*2.65,z)
     bone(a,b,r+.003,glove,g);bone(b,d,r,skin,g)
     oval(glove,...b.toArray(),r+.003,r+.003,r+.003,g)
     oval(skin,...d.toArray(),r,r,r,g)
   }
   const base=v(.164,-.088,.098),joint=v(.148,-.034,.134),tip=v(.103,.006,.163)
   bone(base,joint,.033,glove,g)
   oval(glove,...joint.toArray(),.033,.033,.033,g)
   bone(joint,tip,.025,skin,g)
   oval(skin,...tip.toArray(),.025,.026,.024,g)
   oval(enamel(0xf3b18e),.106,.007,.183,.014,.017,.005,g).rotation.z=-.76
   const knee=oval(enamel(0x2c245b),0,0,0,.204,.31,.37)
   return {g,knee,sign}
 }
 const arms=[arm(-1),arm(1)]
 // Clone only the player materials so fading never affects the scenery.
 const fadeMaterials=new Map()
 for(const {g,knee} of arms)for(const part of [...g.children,knee]){
   if(!fadeMaterials.has(part.material)){
     const material=part.material.clone()
     material.transparent=true
     material.depthWrite=true
     fadeMaterials.set(part.material,material)
   }
   part.material=fadeMaterials.get(part.material)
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
 const {animate,pick}=populate({scene,box,oval,enamel,navy,dark,cyan,pink,extras,spacing:laneSpacing,contact,ball:{mesh:ball,materials}})
 // Batch repeated architecture while leaving moving parts independent.
 for(const material of [navy,dark,cyan,pink]){
   const group=scene.children.filter(o=>o.geometry===cube&&o.material===material)
   const batch=new T.InstancedMesh(cube,material,group.length)
   group.forEach((o,i)=>{o.updateMatrix();batch.setMatrixAt(i,o.matrix);scene.remove(o)})
   scene.add(batch)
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
 const distance=z=>{
   const q=Math.min(1,z/13.45)
   return z+3*q*(3-q*q)
 }
 const ribbon=laneTrail(deck,distance)
 function draw({hand,trace,opacity,granny,z,offset,wind,follow,path,busy,pins:state,ball:body,gutter,ditch,spin,look,bumpers,returnTime,sfx,order,resetPhase,replay}){
   ribbon(trace,opacity)
   animate({bumpers,returnTime,sfx,order,looking:look.active})
   const q=Math.min(1,follow/.52),step=smooth(Math.sqrt(q))
   ball.children[0].material=materials[order[0]]
   const showHands=smooth(q/.12)*(1-smooth((follow-.48)/.26))
   for(const mat of fadeMaterials.values())mat.opacity=showHands
   const resetting=resetPhase>=0
   const phase=resetPhase
   bar.visible=resetting&&phase>.025&&phase<.8;setter.visible=resetting&&phase>.02&&phase<.98
   const lift=1-smooth(phase/.14)+smooth((phase-.14)/.16)-smooth((phase-.71)/.16)+smooth((phase-.87)/.13)
   setter.position.y=.714+lift*.38
   bar.position.set(0,1.13-1.02*(smooth(phase/.22)-smooth((phase-.65)/.18)),-19.55-2.35*(smooth((phase-.31)/.23)-smooth((phase-.56)/.14)))
   const chase=smooth(z/13.45),close=smooth(z/3)
   const eye=mix(granny?1.84:2.64,1.24,step)
   const pitch=mix(granny?.187:.246,.336,step)
   const start=granny?4.65:5.68
   const behind=mix(start,2.13,step)+2.15*smooth(z/5)
   // Brake over the last 2.1 scene units, stopping before contact.
   const remaining=distance(13.45)-distance(z)
   const travel=remaining>2.1?distance(z):distance(13.45)-1.05-Math.max(0,remaining)**2/4.2
   cam.fov=mix(aspect<.85?62:51,aspect<.85?50:41,chase)
   cam.updateProjectionMatrix()
   cam.position.set(offset*(1-chase),mix(eye,1.05,close)+.45*chase,behind-travel)
   cam.rotation.order='YXZ'
   cam.rotation.set(-mix(pitch,.166,close)-.042*chase,-Math.atan2(offset*(1-chase),24),0)
   if(look.active||look.blend>0){
     const w=look.blend
     cam.position.lerp(v(0,2.55,5.94),w)
     cam.rotation.set(mix(cam.rotation.x,look.pitch,w),mix(cam.rotation.y,look.yaw,w),0)
     cam.fov=mix(cam.fov,aspect<.85?84:66,w)
     cam.updateProjectionMatrix()
   }
   if(replay){
     // Circle the rack from low down. Tall screens need to stand further back.
     const turn=mix(-.5,.42,smooth(replay.progress)),far=aspect<.85?3.5:2.7
     cam.position.set(Math.sin(turn)*far*.62,mix(.62,1.02,replay.progress),-distance(14.55)+Math.cos(turn)*far)
     cam.fov=aspect<.85?60:46;cam.updateProjectionMatrix()
     cam.rotation.order='YXZ';cam.lookAt(0,.3,-distance(14.75))
   }
   cam.updateMatrixWorld()
   const t=body?.z??z
   const pos=v(body?.x??(gutter?ditch:path(z)),body?.y??(gutter?.08:.185),-distance(t))
   const reach=Math.max(1.31,.81/aspect)
   const grip=v(granny?0:hand*(Math.min(.32,aspect*.31)+wind*.14),(granny?-.235:-.226),-reach)
   grip.y-=wind*.21
   grip.z+=Math.sin(step*Math.PI)*.095;grip.z+=wind*.1
   cam.localToWorld(grip)
   // Rest on the approach while aiming. Lift into the throwing hand
   // only once the swipe is complete, then roll off at the foul line.
   const ready=v(offset+(granny?0:hand*.29),.185,granny?.74:.64)
   ball.position.copy(ready).lerp(grip,smooth(q/.15)).lerp(pos,smooth(q))
   ball.rotation.set(-distance(t)/.185-wind*.6,-spin*t*.003,spin*t*.009)
   ball.visible=!look.active&&!resetting&&t<16.3&&ball.position.y>-.34
   ballShadow.position.set(ball.position.x,.009,ball.position.z)
   ballShadow.visible=ball.visible&&(q===0||q>.9)
   for(const {g,knee,sign} of arms){
     g.visible=!look.active&&showHands>0&&(granny||sign===hand)
     const open=Math.max(0,(follow-.52)/.48)
     g.rotation.z=sign*(wind*.24-.08)
     g.position.copy(ball.position)
     g.position.z+=open*(1+distance(z))
     g.position.x+=sign*open*.31
     g.position.y+=open*.4
     g.rotation.x=-.14-.78*step
     knee.visible=!look.active&&granny&&showHands>0
     knee.position.copy(cam.localToWorld(v(sign*Math.min(.64,aspect*.95),-.52-step*.24,-1.02)))
   }
   trail.forEach((p,i)=>{
     p.visible=!busy&&!look.active
     const a=.16+i*.337
     p.position.set(path(a),.014,-distance(a))
   })
   pins.forEach(({obj,shadow},i)=>{
     const p=state[i]
     obj.visible=!!p&&!(p.height<-.35)
     shadow.visible=obj.visible&&p.z<15.6&&Math.abs(p.x)<1
     if(!obj.visible)return
     obj.position.set(p.x,p.height??pinCenter,-distance(p.z))
     if(resetting){
       if(p.down){
         obj.position.z=Math.min(obj.position.z,bar.position.z-.15)
         if(obj.position.z< -21.56)obj.visible=false
       }else if(phase>=.14&&phase<=.87){
         obj.position.y=pinCenter+lift*.38
       }
       shadow.visible=obj.visible&&obj.position.y<.32
     }
     shadow.position.set(p.x,.006,obj.position.z)
     const rot=p.body?.quaternion
     if(rot)obj.quaternion.set(-rot.x,-rot.y,rot.z,rot.w)
     else obj.quaternion.identity()
   })
   reflectionCam.copy(cam)
   reflectionCam.position.y*=-1
   reflectionCam.rotation.x*=-1
   deck.visible=false
   renderer.setRenderTarget(mirror);renderer.render(scene,reflectionCam)
   deck.visible=true
   renderer.setRenderTarget(null);renderer.render(scene,cam)
 }
 return {resize,draw,pick:(x,y)=>pick(cam,x/innerWidth*2-1,1-y/innerHeight*2)}
}
