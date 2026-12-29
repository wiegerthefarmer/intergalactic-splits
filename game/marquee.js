// The lights of the hall that move: bulbs that chase each other around a sign, and
// the neon sign over the front doors. Both face +z.
import * as T from 'three'
import {glowing,kit} from './kit.js'
import {texture} from './paint.js'
import {bends,gas,row,rowSize} from './sign.js'

// Every third bulb is wired together, and the three layers light in turn. This is how
// bright layer `k` is, in the same rhythm as the boards of the stats page. With
// reduced motion (`still`) they breathe slowly instead.
export function chase(time,k,still){
 if(still)return .775+.225*Math.cos((time/6-k/3)*2*Math.PI)
 const p=((time/.96-k/3)%1+1)%1
 return p<.54?1:p<.66?1-(p-.54)/.12*.94:p<.88?.06:.06+(p-.88)/.12*.94
}
// A glass tube full of light: nearly white where it is thick, and the color of its gas
// toward the edges. `lit` goes from dark glass to full light.
const glass=(color,core)=>new T.ShaderMaterial({
 uniforms:{gas:{value:new T.Color(color)},core:{value:new T.Color(core)},dead:{value:new T.Color('#57536e')},lit:{value:1}},
 vertexShader:'varying vec3 out_,eye;void main(){vec4 p=modelViewMatrix*vec4(position,1.);out_=normalMatrix*normal;eye=-p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:`uniform vec3 gas,core,dead;uniform float lit;varying vec3 out_,eye;void main(){
   float deep=dot(normalize(out_),normalize(eye));
   gl_FragColor=vec4(mix(dead*(1.5-deep),mix(gas,core,smoothstep(.45,.97,deep)),lit),1.);
   #include <colorspace_fragment>
   gl_FragColor.a=1.-.5*lit;}`
})
const additive=map=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const cold=new T.Color('#351706'),hot=new T.Color('#ffe9a6')
let halo
// `strings` are lists of [x, y, z, radius], each in the order the light runs along it.
export function bulbs(strings){
 halo??=texture(64,64,c=>{const g=c.createRadialGradient(32,32,4,32,32,32);for(const [at,a] of [[0,.75],[.35,.34],[.7,.08],[1,0]])g.addColorStop(at,`rgba(255,166,46,${a})`);c.fillStyle=g;c.fillRect(0,0,64,64)})
 const group=new T.Group(),o=new T.Object3D(),ball=new T.SphereGeometry(1,10,6),card=new T.PlaneGeometry(2,2)
 const layers=[0,1,2].map(k=>{
   const spots=strings.flatMap(s=>s.filter((_,i)=>i%3===k))
   const glass=new T.InstancedMesh(ball,glowing(new T.MeshBasicMaterial()),spots.length),shine=new T.InstancedMesh(card,additive(halo),spots.length)
   spots.forEach(([x,y,z,r],i)=>{
     o.position.set(x,y,z);o.scale.setScalar(r);o.updateMatrix();glass.setMatrixAt(i,o.matrix)
     o.position.z+=r;o.scale.setScalar(r*3.6);o.updateMatrix();shine.setMatrixAt(i,o.matrix)
   })
   shine.renderOrder=3;group.add(glass,shine)
   return {glass,shine}
 })
 return {group,step(time,still){layers.forEach(({glass,shine},k)=>{const lit=chase(time,k,still);glass.material.color.lerpColors(cold,hot,lit);shine.material.color.setScalar(lit)})}}
}
// The sign from the title screen, on one line and `wide` meters long. It stands on a
// frame, with its feet `low` under its middle.
export function tubeSign(wide,low){
 const off=.09
 const group=new T.Group(),[w,h]=rowSize,s=wide/w,fixed=kit(),tubes=[]
 for(const [name,x,y,slant] of row){
   const lean=Math.tan(slant*Math.PI/180),at=([a,b])=>[(x+a+lean*b-w/2)*s,(h/2-y-b)*s,0],[color,core]=gas[name],pieces=bends(name,8)
   const k=kit()
   for(const p of pieces){
     const line=p.map(at),radius=p.thick/2*s;k.pipe(0xffffff,line,radius,{smooth:false,steps:1,n:10,kind:'plain'})
     for(const end of [line[0],line.at(-1)])k.ball(0xffffff,end,[radius],{n:10,kind:'plain'})
   }
   const tube=new T.Mesh(k.parts().plain,glass(color,core))
   // The light around the tube.
   const air=new T.Mesh(new T.PlaneGeometry(wide*1.16,h*s*1.8),additive(texture(1024,Math.round(1024*h*1.8/(w*1.16)),(c,cw,ch)=>{
     const q=cw/(w*1.16);c.translate(cw/2,ch/2);c.scale(q/s,-q/s);c.lineJoin=c.lineCap='round';c.lineWidth=7*s;c.strokeStyle=c.shadowColor=color
     for(const blur of [70,34,12]){c.shadowBlur=blur;c.globalAlpha=name==='Ball'?.12:.5;for(const p of pieces){c.beginPath();for(const q of p)c.lineTo(...at(q));c.stroke()}}
   })))
   air.position.z=-off;air.renderOrder=2;group.add(air,tube)
   // The ends are painted black and go back into the frame.
   if(name!=='Ball')for(const p of pieces)for(const end of [at(p[0]),at(p.at(-1))])fixed.pipe(0x14101f,[end,[end[0],end[1],-off]],3.4*s,{smooth:false,n:6})
   tubes.push({name,tube,air})
 }
 for(const y of [-.24,.26])fixed.box(0x14101f,[0,y*h*s,-off-.02],[wide*.95,.035,.035])
 for(let i=0;i<7;i++)fixed.box(0x14101f,[(i/6-.5)*wide*.9,(.3*h*s-low)/2,-off-.05],[.035,low+.3*h*s,.035])
 group.add(...Object.values(fixed.parts()).map(g=>new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}))))
 // The ball has a loose wire. Now and then it goes out and catches again, like `ignite`
 // in template.html.
 const loose=time=>{const p=time%13/.62;return p<.05?0:p<.13?.8:p<.18?0:p<.25?.8:p<.32?.1:1}
 return {group,step(time,still){
   for(const {name,tube,air} of tubes){
     const lit=name==='Ball'&&!still?loose(time):1
     tube.material.uniforms.lit.value=lit;air.material.color.setScalar(lit)
   }
 }}
}
