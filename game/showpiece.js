// One bowling ball on a stand, close enough to see the drilling. The ball picker
// shows it on the stage from stage.js.
import * as T from 'three'
import {skins,holes,small,skinRows} from './skins.js'
import {insides,sculpture,storm,lining,clock} from './glass.js'

const v=(...a)=>new T.Vector3(...a),R=.185,wide=1536,white=new T.Color(1,1,1)
const smooth=t=>t*t*(3-2*t)
// Light boxes around a dark room, for the reflections in the polish.
function surroundings(renderer){
 const room=new T.Scene(),cube=new T.BoxGeometry()
 const panel=(color,power,x,y,z,w,h,d,side=T.FrontSide)=>{
   const m=new T.Mesh(cube,new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power),side}));m.position.set(x,y,z);m.scale.set(w,h,d);room.add(m)
 }
 panel(0x3a2c5c,1,0,0,0,12,8,12,T.BackSide)
 panel(0x7a4a2a,.7,0,-3.9,0,11.8,.1,11.8)
 for(const x of [-2.6,-.9,.8])panel(0xfff2dc,11,x,3.7,1.2,.5,.1,6)
 panel(0xff5fc0,5,5.7,.4,1.5,.1,3.6,1.1);panel(0x5ce9ff,4.5,-5.7,.2,-1,.1,3.8,1.3)
 const maker=new T.PMREMGenerator(renderer),map=maker.fromScene(room,.012).texture
 maker.dispose();cube.dispose();room.traverse(o=>o.material?.dispose())
 return map
}
// Cuts the finger holes out of the surface. A bored hole sits behind each one.
function drill(material,cuts,extra){
 material.onBeforeCompile=shader=>{
   shader.uniforms.cuts=cuts
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vBall;').replace('#include <begin_vertex>','#include <begin_vertex>\nvBall=position;')
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vBall;uniform vec4 cuts[3];')
     .replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nfor(int i=0;i<3;i++)if(dot(vBall,cuts[i].xyz)>0.&&length(cross(vBall,cuts[i].xyz))<cuts[i].w)discard;')
   if(extra)shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',extra+'\n#include <opaque_fragment>')
 }
 return material
}
export function showpiece(renderer){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,30),around=surroundings(renderer)
 scene.environment=around
 scene.add(new T.HemisphereLight(0xfff4ff,0x6a5a90,.9))
 const key=new T.DirectionalLight(0xfff4e2,2.1);key.position.set(-2.2,3,3.4);scene.add(key)
 const rim=new T.DirectionalLight(0xff8ad8,1.2);rim.position.set(3,1,-3);scene.add(rim)
 // The stand.
 const chrome=new T.MeshStandardMaterial({color:0xcfd4e4,metalness:1,roughness:.18}),dark=new T.MeshStandardMaterial({color:0x1a1433,metalness:.3,roughness:.3})
 const put=(geo,mat,y,flat)=>{const m=new T.Mesh(geo,mat);m.position.y=y;if(flat)m.rotation.x=Math.PI/2;scene.add(m);return m}
 put(new T.TorusGeometry(.47,.045,16,72),chrome,-.92,true);put(new T.CylinderGeometry(.5,.62,.16,72),dark,-1.03)
 put(new T.CylinderGeometry(.86,.9,.09,72),dark,-1.15);put(new T.TorusGeometry(.875,.016,10,90),new T.MeshBasicMaterial({color:0x38fff2}),-1.11,true)

 const ball=new T.Group();scene.add(ball)
 const cuts={value:[0,1,2].map(()=>new T.Vector4())}
 const finish=new T.MeshPhysicalMaterial({clearcoat:1,clearcoatRoughness:.04}),surface=drill(finish,cuts)
 const resin=drill(new T.MeshPhysicalMaterial({transparent:true,depthWrite:false,roughness:.04,clearcoat:1,clearcoatRoughness:.02}),cuts,
   'float edge=1.-abs(dot(normalize(vViewPosition),normal));diffuseColor.a=min(1.,.1+.6*edge*edge*edge+dot(max(outgoingLight-.75,0.),vec3(.5)));')
 const round=new T.SphereGeometry(1,96,64),skinned=new T.Mesh(round,surface),shell=new T.Mesh(round,resin)
 shell.renderOrder=2;ball.add(skinned,shell)
 const heart=new T.MeshPhysicalMaterial({roughness:.4,clearcoat:.6,clearcoatRoughness:.1})
 // Shapes cast in the resin, and the ones that shine by themselves.
 const cast=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.55,clearcoat:.25,clearcoatRoughness:.3}),bare=cast.clone(),bright=new T.MeshBasicMaterial(),wall=new T.Mesh(round,bright),storms=new Map()
 wall.scale.setScalar(.985);ball.add(wall)
 // A bore is a bevelled edge in the ball's own colors, then a dark tube.
 const edge=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.3,clearcoat:.7,clearcoatRoughness:.1}),pit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 let bores=new T.Group();ball.add(bores)
 function bore(hand,plain,deep){
   for(const m of bores.children)m.geometry.dispose()
   ball.remove(bores);bores=new T.Group();ball.add(bores)
   holes.forEach(([a,b,s],i)=>{
     const r=s/R,x=a/R*hand,y=b/R,axis=v(x,y,Math.sqrt(1-x*x-y*y)),out=r*1.13,turn=new T.Quaternion().setFromUnitVectors(v(0,0,1),axis)
     cuts.value[i].set(...axis.toArray(),plain?0:out*.995)
     if(plain)return
     const top=Math.sqrt(1-out*out)
     const lathe=(profile,shades,mat)=>{
       const n=44,at=[],uv=[],color=[],index=[]
       profile.forEach(([q,z],j)=>{for(let k=0;k<=n;k++){
         const t=k/n*Math.PI*2,p=v(q*Math.cos(t),q*Math.sin(t),z).applyQuaternion(turn),d=p.clone().normalize()
         at.push(...p.toArray());uv.push((Math.atan2(d.z,-d.x)/(2*Math.PI)+1)%1,1-Math.acos(d.y)/Math.PI);color.push(shades[j],shades[j],shades[j])
         if(j&&k){const c=j*(n+1)+k;index.push(c-1,c-n-2,c,c,c-n-2,c-n-1)}
       }})
       const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(at,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(index);g.computeVertexNormals()
       bores.add(new T.Mesh(g,mat))
     }
     lathe([[out,top],[r*1.07,top-r*.035],[r*1.02,top-r*.1],[r,top-r*.2]],[1,.85,.42,.1],edge)
     lathe([[r,top-r*.2],[r,top-r*.7],[r,top-r*1.5],[r*.98,top-deep+.04],[r*.6,top-deep+.01],[0,top-deep]],[.09,.03,.009,.003,.002,.002],pit)
   })
 }
 // Balls start with a small picture and get sharper ones a few rows at a time, so
 // the ball keeps turning. The last few stay ready.
 const soft=[],sharp=new Map(),shapes=new Map();let work=null,carving=null,shown=-1
 function texture(canvas){const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=renderer.capabilities.getMaxAnisotropy();return map}
 function plain(w){const c=document.createElement('canvas');c.width=w;c.height=w/2;return c}
 function wear(map){for(const m of [finish,edge,heart,cast,bright]){const first=!m.map;m.map=map;if(first)m.needsUpdate=true}}
 const task=(id,w)=>({id,row:0,w,h:w/2,data:new Uint8ClampedArray(w*w*2)})
 function paint(){
   const until=performance.now()+7
   if(!work){
     if(carving?.carve(until)){shapes.set(carving.id,carving.g);skinned.geometry=carving.g;carving=null}
     return
   }
   while(work.row<work.h&&performance.now()<until){skinRows(work.data,work.w,work.h,skins[work.id],work.row,work.row+4);work.row+=4}
   if(work.row<work.h)return
   const canvas=plain(work.w);canvas.getContext('2d').putImageData(new ImageData(work.data,work.w,work.h),0,0)
   const {id,w}=work,map=texture(canvas);wear(map);sharp.get(id)?.dispose();sharp.set(id,map)
   if(sharp.size>4){const old=[...sharp.keys()].find(other=>other!==id);sharp.get(old).dispose();sharp.delete(old)}
   work=w<wide?task(id,wide):null
 }
 const face=new T.Quaternion().setFromAxisAngle(v(1,0,0),.32),spin=new T.Vector2(),turned=new T.Quaternion(),up=v(0,1,0),side=v(1,0,0)
 let age=0,rest=0
 const roll=(x,y)=>{ball.quaternion.premultiply(turned.setFromAxisAngle(up,x)).premultiply(turned.setFromAxisAngle(side,y))}
 return {
   set(id,hand=1){
     if(id===shown)return
     shown=id;const s=skins[id]
     if(!soft[id]&&!sharp.has(id))soft[id]=texture(small(id))
     wear(sharp.get(id)??soft[id])
     work=sharp.get(id)?.image.width===wide?null:task(id,wide/2)
     finish.metalness=edge.metalness=s.metal??0;finish.roughness=s.metal?.24:.42
     finish.clearcoatRoughness=Math.max(.02,.2-s.shine*.0009);finish.clearcoat=Math.min(1,.35+s.shine/200)
     shell.visible=!!s.glass;if(s.glass)resin.color.set(s.glass)
     // Inside resin the painted part is smaller and has no holes of its own.
     skinned.scale.setScalar(s.glass&&!s.solid?s.core??.69:1);skinned.material=s.glow?bright:s.gaps?bare:s.solid?cast:s.glass?heart:surface
     skinned.geometry=s.solid?shapes.get(id)??insides(s):round
     carving=s.solid&&!s.glow&&!shapes.has(id)?{id,...sculpture(s,s.gaps?100:72)}:null
     wall.visible=!!s.back;if(s.back)wall.material=lining(s)
     if(s.bolts&&!storms.has(id)){storms.set(id,storm(s));ball.add(storms.get(id))}
     for(const [other,mesh] of storms)mesh.visible=other===id
     bore(hand<0?-1:1,s.plain,s.glass?.26:.38);pit.color.set(s.color).lerp(white,.35)
     ball.quaternion.copy(face);spin.set(0,0);age=0;rest=.8
   },
   // Radians around the upright axis, then the sideways one.
   twist(x,y){roll(x,y);rest=2.2},
   fling(x,y){spin.set(x,y).clampLength(0,9)},
   draw(w,h,dt,still){
     paint();age+=dt;rest-=dt;if(!still)clock.value+=dt
     if(spin.lengthSq()>.0004){roll(spin.x*dt,spin.y*dt);spin.multiplyScalar(Math.exp(-2.2*dt))}
     else if(!still&&rest<0)roll(.42*Math.min(1,-rest)*dt,0)
     const pop=still?1:smooth(Math.min(1,age/.28));ball.scale.setScalar(.8+.2*pop)
     cam.aspect=w/h
     const tan=Math.tan(13*Math.PI/180),far=Math.max(1.3/tan,1.12/tan/cam.aspect)
     cam.position.set(0,.55,far);cam.lookAt(0,-.13,0);cam.updateProjectionMatrix()
     renderer.render(scene,cam)
   }
 }
}
