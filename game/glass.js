import * as T from 'three'
import {skins} from './skins.js'

// Keep the normal painted material for the centre. A second shell lets
// the lane show through the rim, even on devices without transmission.
const shells=new WeakMap()
export function dressBall(mesh,id,paint){
 const glass=skins[id]?.glass
 let core=mesh.children.find(c=>c.name==='resin-core')
 if(core)core.visible=!!glass
 if(!glass){mesh.material=paint;return}
 if(!core){
   core=new T.Mesh(mesh.geometry,paint)
   core.name='resin-core'
   mesh.add(core)
 }
 core.scale.setScalar(skins[id].core??.69)
 core.material=paint
 if(!shells.has(paint)){
   const shell=new T.MeshPhongMaterial({color:glass,transparent:true,opacity:.29,
     depthWrite:false,shininess:105,specular:0xffffff})
   shell.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       float edge=1.0-abs(dot(normalize(vViewPosition),normal));
       diffuseColor.a+=0.61*pow(edge,2.0);
       #include <opaque_fragment>`)
   }
   shells.set(paint,shell)
 }
 mesh.material=shells.get(paint)
}
