// Draws the picture through a small light bloom, so lamps and neon tubes shine.
// Materials made with `glowing` in kit.js mark their pixels with a zero alpha.
import * as T from 'three'

const vertexShader='varying vec2 at;void main(){at=uv;gl_Position=vec4(position.xy,0.,1.);}'
const pass=(fragmentShader,uniforms,extra)=>new T.ShaderMaterial({vertexShader,fragmentShader,uniforms,depthTest:false,depthWrite:false,...extra})
export function bloom(renderer,smooth=true){
 // The scene is drawn the way the screen would show it, sRGB and all, so
 // see-through things blend as they would without the extra step.
 const scene=new T.WebGLRenderTarget(4,4,{samples:smooth?4:0,colorSpace:T.SRGBColorSpace,generateMipmaps:false})
 scene.isXRRenderTarget=true;scene.texture.internalFormat='RGBA8'
 const small=()=>new T.WebGLRenderTarget(4,4,{depthBuffer:false,generateMipmaps:false})
 const steps=[small(),small(),small(),small()]
 const quad=new T.Mesh(new T.PlaneGeometry(2,2)),room=new T.Scene(),eye=new T.Camera();quad.frustumCulled=false;room.add(quad)
 const pick=pass(`uniform sampler2D map;uniform vec2 px;varying vec2 at;void main(){
   vec3 sum=vec3(0.);
   for(int i=0;i<4;i++){vec4 c=texture2D(map,at+px*vec2(i<2?-1.:1.,i%2==0?-1.:1.));sum+=c.rgb*c.rgb*(1.-c.a);}
   gl_FragColor=vec4(sum*.25,1.);}`,{map:{value:null},px:{value:new T.Vector2()}})
 const soft=pass(`uniform sampler2D map;uniform vec2 px;varying vec2 at;void main(){
   vec3 sum=texture2D(map,at).rgb*4.;
   for(int i=0;i<4;i++)sum+=texture2D(map,at+px*vec2(i<2?-1.:1.,i%2==0?-1.:1.)).rgb;
   gl_FragColor=vec4(sum*.125,1.);}`,{map:{value:null},px:{value:new T.Vector2()}})
 const widen=pass(`uniform sampler2D map;uniform vec2 px;uniform float gain;varying vec2 at;void main(){
   vec3 sum=vec3(0.);
   for(int i=0;i<4;i++){vec2 d=vec2(i<2?-1.:1.,i%2==0?-1.:1.);sum+=texture2D(map,at+px*d).rgb*2.+texture2D(map,at+px*2.*(i==0?vec2(1.,0.):i==1?vec2(-1.,0.):i==2?vec2(0.,1.):vec2(0.,-1.))).rgb;}
   gl_FragColor=vec4(sum/12.*gain,1.);}`,{map:{value:null},px:{value:new T.Vector2()},gain:{value:1}},{blending:T.AdditiveBlending,transparent:true})
 const show=pass(`uniform sampler2D map,light;uniform float power,shade;varying vec2 at;void main(){
   vec3 c=texture2D(map,at).rgb,g=texture2D(light,at).rgb;
   g=sqrt(g*power);c+=min(g,1.)*.8*(1.-c*c);
   vec2 q=at-.5;c*=1.-shade*smoothstep(.18,.75,dot(q,q)*1.6);
   gl_FragColor=vec4(c,1.);}`,{map:{value:scene.texture},light:{value:steps[0].texture},power:{value:1},shade:{value:.35}})
 const run=(mat,target)=>{quad.material=mat;renderer.setRenderTarget(target);renderer.render(room,eye)}
 let shine=true
 return {
   target:scene,
   get shine(){return shine},set shine(on){shine=on},
   resize(){
     const {x,y}=renderer.getDrawingBufferSize(new T.Vector2())
     scene.setSize(x,y);steps.forEach((s,i)=>s.setSize(Math.max(2,x>>i+2),Math.max(2,y>>i+2)))
   },
   // Call after drawing the scene into `target`.
   finish(power=1,shade=.2){
     const auto=renderer.autoClear;renderer.autoClear=false
     if(shine&&power){
       pick.uniforms.map.value=scene.texture;pick.uniforms.px.value.set(1/scene.width,1/scene.height);run(pick,steps[0])
       for(let i=1;i<4;i++){soft.uniforms.map.value=steps[i-1].texture;soft.uniforms.px.value.set(.75/steps[i-1].width,.75/steps[i-1].height);run(soft,steps[i])}
       for(let i=3;i>0;i--){widen.uniforms.map.value=steps[i].texture;widen.uniforms.px.value.set(.6/steps[i].width,.6/steps[i].height);run(widen,steps[i-1])}
     }
     show.uniforms.power.value=shine?power:0;show.uniforms.shade.value=shade
     run(show,null);renderer.autoClear=auto
   }
 }
}
