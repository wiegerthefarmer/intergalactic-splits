// Smoke and fire: soft round puffs that grow, drift up and fade.
import * as T from 'three'

const most=56,size=new T.Vector2()
let paint
const material=()=>paint??=new T.ShaderMaterial({uniforms:{tall:{value:600}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,
 vertexShader:`attribute vec4 puff;uniform float tall;varying vec4 vPuff;varying float vTurn;
  void main(){
   vPuff=puff;vTurn=puff.w*40.;vec4 at=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*at;gl_PointSize=puff.x*tall*projectionMatrix[1][1]/max(.1,-at.z);
  }`,
 // puff is the size, the age from 0 to 1, how much of it is fire and a number of its own.
 fragmentShader:`varying vec4 vPuff;varying float vTurn;
  float dice(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float fuzz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(dice(i),dice(i+vec2(1,0)),f.x),mix(dice(i+vec2(0,1)),dice(i+vec2(1,1)),f.x),f.y);}
  void main(){
   vec2 p=gl_PointCoord*2.-1.;float t=vPuff.y,c=cos(vTurn),s=sin(vTurn);p=mat2(c,-s,s,c)*p;
   float n=fuzz(p*2.3+vPuff.w*91.)*.6+fuzz(p*5.1+vPuff.w*37.)*.4,d=length(p)+(n-.5)*.75,a=smoothstep(.95,.25,d);
   vec3 hot=mix(vec3(1.,.93,.55),mix(vec3(1.,.5,.06),vec3(.75,.1,.02),smoothstep(.4,.85,t+d*.2)),smoothstep(.05,.45,t+d*.35));
   float fire=vPuff.z,fade=smoothstep(0.,.08,t)*(1.-smoothstep(.45,1.,t));
   vec3 grey=mix(vec3(.5,.49,.55),vec3(.8,.79,.85),n)*(.75+.25*p.y*c);
   float k=a*fade*mix(.55,.9,fire);
   gl_FragColor=vec4(mix(grey,hot*1.15,fire)*k,k*mix(1.,.62,fire));
   #include <colorspace_fragment>
  }`})
export function breath(){
 const g=new T.BufferGeometry(),position=new T.BufferAttribute(new Float32Array(most*3),3),puff=new T.BufferAttribute(new Float32Array(most*4),4)
 g.setAttribute('position',position);g.setAttribute('puff',puff);g.boundingSphere=new T.Sphere(new T.Vector3(0,1.4,0),4)
 const points=new T.Points(g,material());points.visible=false;points.renderOrder=4
 points.onBeforeRender=(renderer,_,camera)=>{const target=renderer.getRenderTarget();material().uniforms.tall.value=(target?target.height:renderer.getDrawingBufferSize(size).y);material().uniformsNeedUpdate=true}
 const list=Array.from({length:most},()=>({age:1,life:1,p:new T.Vector3(),v:new T.Vector3(),from:0,to:0,fire:0,own:Math.random()}));let next=0
 return {points,
   blow(p,v,{life=1,from=.05,to=.3,fire=0}){const o=list[next=(next+1)%most];o.p.copy(p);o.v.copy(v);Object.assign(o,{age:0,life,from,to,fire,own:Math.random()})},
   step(dt,by){
     let any=false
     list.forEach((o,i)=>{
       if(o.age<1){
         o.age+=dt/o.life;o.p.applyMatrix4(by).addScaledVector(o.v,dt);o.v.multiplyScalar(Math.exp(-dt*(o.fire?1.7:2.2)));o.v.y+=dt*(o.fire?1.1:.55);any=true
       }
       position.setXYZ(i,o.p.x,o.p.y,o.p.z);puff.setXYZW(i,o.age<1?o.from+(o.to-o.from)*Math.sqrt(o.age):0,Math.min(1,o.age),o.fire,o.own)
     })
     points.visible=any;if(any)position.needsUpdate=puff.needsUpdate=true
   }}
}
