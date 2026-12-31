// House balls: a few spares that wait on the ball returns, different every game.
import * as T from 'three'
import {skins,common} from './skins.js'
import {dressBall,coat} from './glass.js'
import {laneSpacing} from './plan.js'

// Where balls rest on a tray, from the middle of its hood. Whoever bowls takes the
// first place, so spares fill up the others.
export const places=[1.24,1.63,2.02,2.41],resting=.63,hoodZ=3.05
// A ball comes out of the hood and knocks into the first one that waits. The time
// is in seconds since it came out, and the place is measured from the hood.
export const contact=.75
const touch=places[1]-.37
export function rollIn(t){
 const u=Math.max(0,t/contact)
 return u<1?.38+(touch-.38)*(1.35*u-.35*u*u):places[0]+(touch-places[0])*Math.exp(-9*(t-contact))
}
// How far the knock pushes the waiting ball in place `i`, before it rolls back.
export const sway=(i,since)=>(.018+.02*(i-1))*Math.sin(Math.PI*Math.max(0,Math.min(1,(since-.02*i)/.55)))
const across=new T.Vector3(1,0,0),upright=new T.Vector3(0,1,0),turn=new T.Quaternion()
// Turns a resting ball. Faces look up at whoever stands to the `side` of the tray,
// other balls lie the way they stopped. `chance` is between 0 and 1.
export function lie(out,skin,side,chance,push){
 const [yaw,pitch]=skins[skin].plain?[side*(.75+.75*chance),-.35]:[chance*2.4-1.2,chance*5%1-1.2]
 return out.setFromAxisAngle(across,push/.185).multiply(turn.setFromAxisAngle(upright,yaw)).multiply(turn.setFromAxisAngle(across,pitch))
}
export function shuffle(list){
 const out=[...list]
 for(let i=out.length;i>1;){const j=Math.floor(Math.random()*i--);[out[i],out[j]]=[out[j],out[i]]}
 return out
}
export const allSkins=()=>shuffle(Array(common).keys())
// Spares for the returns at `lines`, two or three on each. They are drawn together,
// so a handful of designs is spread over all of them.
export function spares(scene,lines){
 const size=.185,ball=new T.SphereGeometry(size,32,22),spot=new T.Object3D(),whole=new T.Matrix4()
 let drawn=[],shift=0
 const knocked=new Map()
 function set({m,own,id},{line,i:at,chance},i,since){
   const push=sway(at,since)
   spot.position.set(line*laneSpacing+Math.sign(line)*(Math.abs(line)>1?shift:0),resting,hoodZ+places[at]+push);lie(spot.quaternion,id,-Math.sign(line),chance,push);spot.updateMatrix()
   m.setMatrixAt(i,whole.multiplyMatrices(spot.matrix,own));m.instanceMatrix.needsUpdate=true
 }
 function place(){
   for(const d of drawn){d.stops.forEach((stop,i)=>set(d,stop,i,0));d.m.computeBoundingSphere()}
 }
 function deal(){
   for(const {m} of drawn){scene.remove(m);m.dispose()}
   drawn=[]
   const trays=new Map(),few=allSkins().slice(0,9);let next=0
   for(const line of lines)for(let i=1,n=Math.random()<.5?2:3;i<=n;i++){
     const id=few[next++%few.length];if(!trays.has(id))trays.set(id,[])
     trays.get(id).push({line,i,chance:Math.random()})
   }
   for(const [id,stops] of trays){
     const model=new T.Mesh(ball);dressBall(model,id,coat(id));model.updateMatrixWorld(true)
     model.traverse(o=>{
       const m=new T.InstancedMesh(o.geometry,o.material,stops.length);m.renderOrder=o.renderOrder;m.layers.set(1);m.raycast=()=>{}
       scene.add(m);drawn.push({m,id,own:o.matrixWorld.clone(),stops})
     })
   }
   place()
 }
 return {deal,
   knock(line,time){knocked.set(line,time)},
   step(time){
     for(const [line,from] of knocked){
       for(const d of drawn)d.stops.forEach((stop,i)=>{if(stop.line===line)set(d,stop,i,time-from)})
       if(time-from>.8||time<from)knocked.delete(line)
     }
   },
   widen(to){if(to===shift)return;shift=to;place()},show(on){for(const {m} of drawn)m.visible=on}}
}
