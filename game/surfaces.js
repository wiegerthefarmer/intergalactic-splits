// The painted surfaces: the wood, the picture on the back wall and the numbers
// over the lanes.
import * as T from 'three'
import {texture} from './paint.js'
import {spreading} from './kit.js'
import {laneSpacing,laneCount,lanes,laneName,sides,hallBack,maskZ,maskLow} from './plan.js'

const flat=(x,z,w,d)=>{const g=new T.PlaneGeometry(w,d);g.rotateX(-Math.PI/2);g.translate(x,0,z);return g}
function merge(list){
 const out=new T.BufferGeometry(),index=[],position=[],uv=[];let base=0
 for(const g of list){position.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);for(const i of g.index.array)index.push(base+i);base+=g.attributes.position.count}
 out.setAttribute('position',new T.Float32BufferAttribute(position,3));out.setAttribute('uv',new T.Float32BufferAttribute(uv,2));out.setIndex(index);return out
}
const vertexShader=`uniform float spread;varying vec2 grain;varying vec4 pos;varying vec3 at;void main(){
 vec3 q=position;
 #if KIND>0
   q.x+=sign(q.x)*min(1.,abs(q.x)/.95)*spread;
 #endif
 grain=uv;at=(modelMatrix*vec4(q,1.)).xyz;pos=projectionMatrix*viewMatrix*vec4(at,1.);gl_Position=pos;}`
const fragmentShader=`uniform sampler2D wood,shine;uniform vec3 tint,pool,edge;uniform float spread,strength,power,time,party,lit[${laneCount}];
uniform vec2 repeatUV;uniform int pattern;varying vec2 grain;varying vec4 pos;varying vec3 at;
float bump(float x){return exp(-x*x);}
void main(){
 vec3 base=texture2D(wood,grain*repeatUV).rgb*tint;
 vec3 eye=normalize(cameraPosition-at);
 // Polished wood reflects most at a low angle. Oil covers the lane up to the
 // last few meters, so the reflection softens toward the pins.
 float graze=pow(1.-clamp(eye.y,0.,1.),3.);
 vec2 uv=pos.xy/pos.w*vec2(.5,-.5)+.5;uv.y+=.009*(base.r-.5);
 #if KIND==0
   float spots=bump((fract(at.x/${laneSpacing}+.5)-.5)*2.4)*bump((at.z-2.3)*.55)+.55*bump((fract(at.x/${laneSpacing*2}+.5)-.5)*3.)*bump((at.z-5.6)*.6);
   vec3 light=vec3(.6)+pool*power*spots*.62;
   vec3 mirrored=textureLod(shine,uv,1.4).rgb*strength*(.35+1.5*graze);
 #else
   float dry=smoothstep(-13.,-17.,at.z),pins=smoothstep(-18.2,-19.9,at.z);
   float spots=bump((at.z+3.2)*.42)+bump((at.z+9.6)*.42)*.85+bump((at.z+15.4)*.5)*.7;
   float across=(.5-abs(grain.x-.5))*2.,on=1.;
   vec3 light=vec3(.6)+pool*(power*spots*(.2+.28*across)+pins*.75);
   #if KIND==2
     int lane=int(clamp(floor((at.x-sign(at.x)*spread)/${laneSpacing}+${sides+.5}),0.,${laneCount-1}.));on=mix(.12,1.,lit[lane]);
   #else
     float wave=party*bump((fract(time*1.5+at.z*.05)-.5)*7.);light+=edge*wave*1.3;
   #endif
   light+=edge*exp(-across*repeatUV.x*9.)*.5;light*=on;
   vec3 mirrored=textureLod(shine,uv,.4+1.8*dry).rgb*strength*(.5+1.25*graze)*(1.-.35*dry);
 #endif
 if(pattern==1){
   // Spots of light from the mirror ball.
   vec2 d=at.xz-vec2(0.,-12.5);float r=length(d)+.6;vec2 cell=vec2(atan(d.y,d.x)*3.5+time*.32,log(r)*4.2),id=floor(cell),q=fract(cell)-.5;
   float hue=fract(sin(dot(id,vec2(12.9,78.2)))*43758.5),dot0=smoothstep(.2,.07,length(q*vec2(1.,1.2)));
   light+=dot0*(hue<.33?vec3(.2,1.3,1.2):hue<.66?vec3(1.3,.25,1.2):vec3(1.2,1.2,.5))*1.5;
 }else if(pattern==2){
   // Sunlight through waves.
   vec2 q=at.xz*.9;float c=0.;
   for(int i=0;i<3;i++){float k=float(i);q+=vec2(sin(q.y*1.3+time*.7+k),cos(q.x*1.2-time*.6+k*2.));c+=1./(1.+14.*abs(sin(q.x+k)*cos(q.y*.9)));}
   light+=vec3(.5,1.,.95)*pow(c*.36,2.6)*.95;
 }
 gl_FragColor=vec4(base*light+mirrored,1.);
 #include <colorspace_fragment>
}`
// `reflection` is a picture of the room from below the floor, or nothing.
export function flooring(parent,reflection,spread){
 const parts=[flat(0,5,60,10),flat(0,-10.8,2,21.6),merge(lanes.filter(Boolean).map(lane=>flat(lane*laneSpacing,-10.8,2,21.6)))]
 const strengths=[.13,.52,.32],time={value:0},party={value:0},pattern={value:0},pool={value:new T.Color()},power={value:1},own=new T.Color()
 const mats=parts.map((geo,kind)=>{
   const m=new T.ShaderMaterial({vertexShader,fragmentShader,defines:{KIND:kind},uniforms:{wood:{value:null},shine:{value:reflection},tint:{value:new T.Color()},edge:{value:new T.Color()},strength:{value:reflection?strengths[kind]:0},repeatUV:{value:new T.Vector2(kind?1:30,(kind?21.6:10)/6)},spread,lit:spread.lit,time,party,pattern,pool,power}})
   const mesh=new T.Mesh(geo,m);mesh.frustumCulled=false;parent.add(mesh);return m
 })
 // The dark space under the gutters. Like the wood, it stays out of the reflection.
 const under=new T.Mesh(flat(0,-10.9,60,22.4),new T.MeshBasicMaterial());under.position.y=-.24;parent.add(under)
 return {
   widen(shift){mats[1].uniforms.repeatUV.value.x=1+shift},
   light(t,on=0){time.value=t%1000;party.value=on},
   shine(on){mats.forEach((m,i)=>m.uniforms.strength.value=on&&reflection?strengths[i]:0)},
   dress(theme,scale=1){
     for(const old of new Set(mats.map(m=>m.uniforms.wood.value)))old?.dispose()
     const boards=paint=>{const t=texture(1024*scale,2048*scale,c=>{c.scale(scale,scale);paint(c,1024,2048)});t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
     const lane=boards(theme.floor),approach=theme.approach?boards(theme.approach):lane
     mats.forEach(({uniforms},kind)=>{uniforms.wood.value=kind?lane:approach;uniforms.tint.value.set(theme.tints[kind]);uniforms.edge.value.set(kind===2?theme.glowB:theme.glowA)})
     under.material.color.set(theme.dark)
     const [color,amount]=theme.pool??[0xffffff,1];pool.value.set(color);power.value=amount;pattern.value=theme.pattern??0
   }
 }
}
// Bright parts of a picture bloom a little, like the sun on the back wall.
export function radiant(mat,amount){
 const before=mat.onBeforeCompile
 mat.onBeforeCompile=(s,r)=>{before?.call(mat,s,r);s.uniforms.radiance=amount;s.fragmentShader='uniform float radiance;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=1.-radiance*smoothstep(.72,1.,max(gl_FragColor.r,max(gl_FragColor.g,gl_FragColor.b)));')}
 const key=mat.customProgramCacheKey;mat.customProgramCacheKey=()=>key.call(mat)+'radiant'
 return mat
}
// The picture repeats as its own mirror image, so mountains and waves run on to
// the side walls without a second sun.
export function backdrop(){
 const wide=62,shine={value:.45},mat=radiant(new T.MeshBasicMaterial(),shine),mesh=new T.Mesh(new T.PlaneGeometry(1,1),mat)
 return {mesh,dress(theme,scale=1){
   const [low,tall]=theme.mural??[1.9,7]
   shine.value=theme.shine??.45
   mat.map?.dispose();mat.map=texture(4096*scale,1024*scale,c=>{c.scale(scale,scale);theme.wall(c,4096,1024)});mat.needsUpdate=true
   mat.map.wrapS=T.MirroredRepeatWrapping;mat.map.repeat.x=wide/tall/4;mat.map.offset.x=.5-mat.map.repeat.x/2
   mesh.position.set(0,low+tall/2,hallBack+.02);mesh.scale.set(wide,tall,1)
 }}
}
// All the numbers share one texture.
export function laneSigns(spread){
 const w=1.72,h=.36,cols=2,rows=9,mat=radiant(spreading(new T.MeshBasicMaterial(),spread),{value:.8}),mesh=new T.Group()
 const board=list=>{
   const g=merge(list.map(lane=>{
     const i=lane+sides,p=new T.PlaneGeometry(w,h),uv=p.attributes.uv
     for(let k=0;k<4;k++)uv.setXY(k,(i%cols+uv.getX(k))/cols,1-(Math.floor(i/cols)+1-uv.getY(k))/rows)
     p.translate(lane*laneSpacing-.42,maskLow+.265,maskZ+.087);return p
   }))
   const m=new T.Mesh(g,mat);m.frustumCulled=false;mesh.add(m);return m
 }
 const mine=board([0]);board(lanes.filter(Boolean))
 return {mesh,show(on,cutaway){mesh.visible=on;mine.visible=!cutaway},dress(theme){
   const [back,halo,digits,chevrons]=theme.sign
   mat.map?.dispose();mat.needsUpdate=true
   mat.map=texture(1024,1024,c=>{
     c.fillStyle=back;c.fillRect(0,0,1024,1024);c.textAlign='center';c.textBaseline='middle'
     for(const lane of lanes){
       const i=lane+sides,x=(i%cols+.5)*512,y=(Math.floor(i/cols)+.5)*1024/rows
       c.save();c.beginPath();c.rect(x-256,y-512/rows,512,1024/rows);c.clip()
       c.shadowColor=halo;c.fillStyle=digits;c.font='italic 900 98px sans-serif';for(const blur of [26,10]){c.shadowBlur=blur;c.fillText(laneName(lane),x,y+4)}
       c.fillStyle=chevrons;c.font='bold 80px sans-serif';c.fillText('»',x-168,y-6);c.fillText('«',x+168,y-6);c.restore()
     }
   })
 }}
}
