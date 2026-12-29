// Builds scenery out of simple shapes and merges it into a handful of meshes, so
// a whole building costs a few draw calls. Every shape carries its own colors.
import * as T from 'three'
import {laneSpacing,laneCount,sides,maskTop} from './plan.js'

const shapes=new Map()
const shape=(key,make)=>{if(!shapes.has(key))shapes.set(key,make());return shapes.get(key)}
const tint=new T.Color(),cool=new T.Color(),p=new T.Vector3(),n=new T.Vector3(),turn=new T.Euler(),spin=new T.Quaternion(),size=new T.Vector3(),facing=new T.Matrix3()
// Glowing things write zero into the picture's alpha. glow.js blooms those pixels
// and nothing else, so a white wall never shines like a lamp.
export function glowing(mat){
 const before=mat.onBeforeCompile
 mat.onBeforeCompile=(s,r)=>{before?.call(mat,s,r);s.fragmentShader=s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=0.;')}
 mat.customProgramCacheKey=()=>'glow'+(mat.userData.spread?'spread':'')
 return mat
}
// The middle lane widens for the big racks. Everything beside it moves out, and
// whatever crosses it stretches. `lit` is how bright each lane is, from 0 to 1.
export const spreadOf=()=>({value:0,lit:{value:Array(laneCount).fill(1)}})
export function spreading(mat,spread){
 mat.userData.spread=true
 const before=mat.onBeforeCompile
 mat.onBeforeCompile=(s,r)=>{
   before?.call(mat,s,r);s.uniforms.spread=spread;s.uniforms.lit=spread.lit
   s.vertexShader=`uniform float spread,lit[${laneCount}];varying float vLit;\n`+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
     vLit=position.y<${maskTop+.6}&&position.z<.4?lit[int(clamp(floor(position.x/${laneSpacing}+${sides+.5}),0.,${laneCount-1}.))]:1.;
     transformed.x+=sign(transformed.x)*min(1.,abs(transformed.x)/.95)*spread;`)
   s.fragmentShader='varying float vLit;\n'+s.fragmentShader.replace('#include <dithering_fragment>','gl_FragColor.rgb*=mix(.1,1.,vLit);\n#include <dithering_fragment>')
 }
 const key=mat.customProgramCacheKey
 mat.customProgramCacheKey=()=>key.call(mat)+'spread'
 return mat
}
// `tone` can recolor everything, which is how the black light works.
export function kit(tone=(color,kind)=>color){
 const data={}
 for(const kind of ['matte','gloss','plain','glow','haze','shade'])data[kind]={position:[],normal:[],color:[],index:[]}
 let base=new T.Matrix4()
 const colorOf=(c,kind)=>kind==='shade'?new T.Color(c):tone(tint.set(c),kind).clone()
 // `points` and `normals` are flat arrays. `to` is the color at the top.
 function add({position,normal,index},matrix,color,{to,kind='matte',flat=false,across='y'}={}){
   const out=data[kind],from=colorOf(color,kind),end=to===undefined?from:colorOf(to,kind),axis='xyz'.indexOf(across)
   let low=Infinity,high=-Infinity
   if(to!==undefined)for(let i=axis;i<position.length;i+=3){low=Math.min(low,position[i]);high=Math.max(high,position[i])}
   const all=base.clone().multiply(matrix);facing.getNormalMatrix(all)
   const start=out.position.length/3
   const put=i=>{
     const k=to===undefined?0:(position[i*3+axis]-low)/(high-low||1)
     p.set(position[i*3],position[i*3+1],position[i*3+2]).applyMatrix4(all);out.position.push(p.x,p.y,p.z)
     cool.copy(from).lerp(end,k);out.color.push(cool.r,cool.g,cool.b)
   }
   if(flat){
     const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
     for(let i=0;i<index.length;i+=3){
       for(let k=0;k<3;k++)put(index[i+k])
       const o=out.position,s=o.length-9
       a.set(o[s],o[s+1],o[s+2]);b.set(o[s+3],o[s+4],o[s+5]);c.set(o[s+6],o[s+7],o[s+8]);b.sub(a);c.sub(a);b.cross(c).normalize()
       for(let k=0;k<3;k++){out.normal.push(b.x,b.y,b.z);out.index.push(s/3+k)}
     }
     return
   }
   for(let i=0;i<position.length/3;i++){put(i);n.set(normal[i*3],normal[i*3+1],normal[i*3+2]).applyMatrix3(facing).normalize();out.normal.push(n.x,n.y,n.z)}
   for(const i of index)out.index.push(start+i)
 }
 const flatten=geo=>({position:geo.attributes.position.array,normal:geo.attributes.normal.array,index:geo.index?geo.index.array:[...Array(geo.attributes.position.count).keys()]})
 const place=(at,scale,[x=0,y=0,z=0]=[])=>new T.Matrix4().compose(p.set(...at),spin.setFromEuler(turn.set(x,y,z)),size.set(...scale))
 const k={
   box(color,at,[w,h,d],o={}){add(shape('box',()=>flatten(new T.BoxGeometry())),place(at,[w,h,d],o.turn),color,o)},
   // A round post. `sizes` are the top radius, bottom radius and height.
   post(color,at,[top,bottom,h],o={}){
     const {n=12,open=false}=o,r=Math.max(top,bottom,1e-4)
     add(shape(['post',top/r,bottom/r,n,open].join(),()=>flatten(new T.CylinderGeometry(top/r,bottom/r,1,n,1,open))),place(at,[r,h,o.flatten?r*o.flatten:r],o.turn),color,o)
   },
   ball(color,at,[w,h=w,d=w],o={}){const {n=10}=o;add(shape('ball'+n,()=>flatten(new T.SphereGeometry(1,n,Math.max(5,Math.round(n*.65))))),place(at,[w,h,d],o.turn),color,o)},
   rock(color,at,[w,h=w,d=w],o={}){add(shape('rock',()=>flatten(new T.IcosahedronGeometry(1,1))),place(at,[w,h,d],o.turn),color,{flat:true,...o})},
   ring(color,at,[radius,tube],o={}){const {n=24,m=6,arc=Math.PI*2}=o;add(shape(['ring',(tube/radius).toFixed(3),n,m,arc.toFixed(3)].join(),()=>flatten(new T.TorusGeometry(1,tube/radius,m,n,arc))),place(at,[radius,radius*(o.tall??1),radius],o.turn),color,o)},
   // A pipe through a list of points.
   pipe(color,points,radius,o={}){
     const {n=6,smooth=true,steps=points.length*3,closed=false}=o,list=points.map(q=>new T.Vector3(...q))
     const curve=smooth?new T.CatmullRomCurve3(list,closed):list.slice(1).reduce((path,q,i)=>{path.add(new T.LineCurve3(list[i],q));return path},new T.CurvePath())
     add(flatten(new T.TubeGeometry(curve,smooth?steps:Math.max(steps,(points.length-1)*2),radius,n,closed)),new T.Matrix4(),color,o)
   },
   // A flat outline with some thickness, facing the bowlers.
   slab(color,outline,depth,at=[0,0,0],o={}){
     const s=new T.Shape(outline.map(q=>new T.Vector2(...q)));for(const hole of o.holes??[])s.holes.push(new T.Path(hole.map(q=>new T.Vector2(...q))))
     const bevel=o.bevel??0,geo=new T.ExtrudeGeometry(s,{depth:depth-2*bevel,bevelEnabled:!!bevel,bevelSize:bevel,bevelThickness:bevel,bevelSegments:o.round??2,curveSegments:8});geo.translate(0,0,-depth/2+bevel)
     add(flatten(geo),place(at,o.scale??[1,1,1],o.turn),color,o)
   },
   // Turns an outline of [radius, height] pairs around its axis.
   lathe(color,outline,at,o={}){add(flatten(new T.LatheGeometry(outline.map(q=>new T.Vector2(...q)),o.n??16)),place(at,o.scale??[1,1,1],o.turn),color,o)},
   // A curved surface: `at(u,v)` gives a point for u and v from 0 to 1, and
   // `shade(u,v)` how far the color is on its way to `to`.
   sheet(color,at,nu,nv,o={}){
     const {kind='matte',to=color,shade=(u,v)=>v}=o,out=data[kind],a=colorOf(color,kind),b=colorOf(to,kind),start=out.position.length/3
     const point=(u,v)=>new T.Vector3(...at(u,v)),e=.001,d1=new T.Vector3(),d2=new T.Vector3()
     for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){
       const u=i/nu,v=j/nv,q=point(u,v)
       d1.copy(point(Math.min(1,u+e),v)).sub(point(Math.max(0,u-e),v));d2.copy(point(u,Math.min(1,v+e))).sub(point(u,Math.max(0,v-e)));d1.cross(d2).normalize()
       if(o.flip)d1.negate()
       q.applyMatrix4(base);facing.getNormalMatrix(base);d1.applyMatrix3(facing).normalize()
       out.position.push(q.x,q.y,q.z);out.normal.push(d1.x,d1.y,d1.z);const mix=Math.max(0,Math.min(1,shade(u,v)));cool.copy(a).lerp(b,kind==='haze'?mix**2.2:mix);out.color.push(cool.r,cool.g,cool.b)
     }
     for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){
       const q=start+j*(nu+1)+i,r=q+nu+1
       if(o.flip)out.index.push(q,r,q+1,q+1,r,r+1);else out.index.push(q,q+1,r,q+1,r+1,r)
     }
   },
   // Runs `make` with everything moved, turned and scaled.
   at([x,y,z],ry,scale,make){
     const old=base;base=old.clone().multiply(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(0,ry,0)),new T.Vector3(...(Array.isArray(scale)?scale:[scale,scale,scale]))))
     make(k);base=old
   },
   // Where the kit is working at the moment.
   matrix:()=>base.clone(),
   // Geometry by kind, for anything that is drawn many times or moves.
   parts(){
     const out={}
     for(const kind in data){
       const {position,normal,color,index}=data[kind];if(!position.length)continue
       const geo=new T.BufferGeometry()
       geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(index)
       out[kind]=geo
     }
     return out
   },
   // The finished meshes. Give them the same materials every time.
   meshes(mats){
     return Object.entries(k.parts()).map(([kind,geo])=>{const m=new T.Mesh(geo,mats[kind]);m.frustumCulled=false;if(kind==='haze')m.renderOrder=2;if(kind==='shade')m.renderOrder=1;return m})
   }
 }
 return k
}
// One set of materials for everything that is built with a kit. With `spread`
// they follow the width of the middle lane.
export function finishes(spread){
 const side=T.DoubleSide,mats={
   matte:new T.MeshLambertMaterial({vertexColors:true,side}),
   gloss:new T.MeshPhongMaterial({vertexColors:true,shininess:70,specular:0x5d6274,side}),
   plain:new T.MeshBasicMaterial({vertexColors:true,side}),
   glow:glowing(new T.MeshBasicMaterial({vertexColors:true,side})),
   haze:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,side}),
   // Soft shadows on the floor: white leaves it alone, darker colors darken it.
   shade:new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,blending:T.MultiplyBlending,premultipliedAlpha:true})
 }
 if(spread)for(const m of Object.values(mats))spreading(m,spread)
 return mats
}
// Melts plain colored meshes that never move into one or two, which draw much
// faster. Anything with a picture on it, see-through or in `keep` is left alone,
// and so is everything inside an object with `userData.moves`.
const melted={
 matte:new T.MeshPhongMaterial({vertexColors:true,shininess:30,side:T.DoubleSide}),
 gloss:new T.MeshPhongMaterial({vertexColors:true,shininess:110,specular:0x777777,side:T.DoubleSide}),
 plain:new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})
}
export function fuse(group,keep=[]){
 const found={matte:[],gloss:[],plain:[]}
 const look=o=>{
   if(o.userData.moves)return
   const m=o.material
   if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.type==='Mesh'&&!m.map&&!m.transparent&&!m.vertexColors&&!m.userData.spread&&!keep.includes(m)&&(m.isMeshBasicMaterial||m.isMeshPhongMaterial))found[m.isMeshBasicMaterial?'plain':m.shininess>50?'gloss':'matte'].push(o)
   for(const child of o.children)look(child)
 }
 group.updateMatrixWorld(true);look(group)
 const inverse=group.matrixWorld.clone().invert(),move=new T.Matrix4()
 for(const [kind,list] of Object.entries(found)){
   if(list.length<2)continue
   const position=[],normal=[],color=[],index=[]
   for(const o of list){
     const {attributes,index:order}=o.geometry,start=position.length/3,{position:a,normal:b}=attributes
     move.multiplyMatrices(inverse,o.matrixWorld);facing.getNormalMatrix(move);tint.copy(o.material.color)
     if(o.material.emissive)tint.add(cool.copy(o.material.emissive).multiplyScalar(.5))
     for(let i=0;i<a.count;i++){p.fromBufferAttribute(a,i).applyMatrix4(move);n.fromBufferAttribute(b,i).applyMatrix3(facing).normalize();position.push(p.x,p.y,p.z);normal.push(n.x,n.y,n.z);color.push(tint.r,tint.g,tint.b)}
     for(let i=0;i<(order?order.count:a.count);i++)index.push(start+(order?order.getX(i):i))
     o.removeFromParent()
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(position,3));geo.setAttribute('normal',new T.Float32BufferAttribute(normal,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(index)
   group.add(new T.Mesh(geo,melted[kind]))
 }
 return group
}
