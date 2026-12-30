// Checks that pants are one piece: the halves share the seam down the middle, cloth
// runs flat from the waist into both legs, and a shirt keeps hanging over the waistband.
import assert from 'node:assert/strict'
import {Color,Ray,Vector3} from 'three'
import {figure} from '../game/figure.js'
import {dyes,parts,people,characters,colorOf} from '../game/looks.js'
import {act,cycleOf,soften,walk} from '../game/moves.js'

const dt=1/60,shirtDye='Lime',pantsDye='Cherry',is=(list,i,dye)=>new Color(colorOf(dyes,dye)).toArray().every((v,k)=>Math.abs(list.getComponent(i,k)-v)<1e-4)
const kinds=['Human','Man','Woman','Cat','Yeti']
let looks=0,worst=0,dent=0
for(const kind of kinds)for(const {name:build} of parts.build.list)for(const [top,bottom] of [['T-shirt','Trousers'],['Bowling shirt','Jeans'],['Tuxedo','Suit pants'],['Tank top','Shorts'],['Bowling shirt','Shorts'],['Varsity','Shorts'],['T-shirt','Overalls']]){
 const base=[...people,...characters].find(c=>c.look.kind===kind).look,look={...base,kind,build,top,bottom,pattern:'Solid',main:shirtDye,trim:'Ink',hem:'Ink',legs:pantsDye,costume:'None'}
 const f=figure(look,{detail:.55}),{geometry,skeleton}=f.mesh,{position,color}=geometry.attributes,name=`${kind} ${build} in ${top} and ${bottom}`;looks++
 const pants=[],shirt=[],rest=new Vector3(),middle=new Map()
 for(let i=0;i<position.count;i++){
   rest.fromBufferAttribute(position,i)
   if(is(color,i,pantsDye)&&rest.y<f.hip+.1){pants.push(i);if(rest.x===0&&rest.y<f.hip){const key=rest.y.toFixed(5)+rest.z.toFixed(5);middle.set(key,[...middle.get(key)??[],i])}}
 }
 // Every point down the middle is there once for each half, so nothing gapes.
 assert.ok(middle.size>8,`${name} has no seam`);for(const [at,list] of middle)assert.ok(list.length%2===0,`${name} has a hole at ${at}`)
 const a=new Vector3(),b=new Vector3(),closed=what=>{for(const [first,...rest] of middle.values())for(const i of rest)assert.ok(f.mesh.applyBoneTransform(first,a.fromBufferAttribute(position,first)).distanceTo(f.mesh.applyBoneTransform(i,b.fromBufferAttribute(position,i)))<1e-4,`${name} tears while ${what}`)}
 // Between the thighs the front and the back hang flat, without a dent or a bulge.
 {
   const {index}=geometry,near=[],ray=new Ray(),hit=new Vector3(),corner=[0,1,2].map(()=>new Vector3()),mid=Math.abs(f.bone.legL.position.x),low=Math.min(...[...middle.keys()].map(k=>+k.slice(0,7))),dyed=new Set(pants)
   for(let q=0;q<index.count;q+=3){const tri=[0,1,2].map(k=>index.getX(q+k));if(tri.every(i=>dyed.has(i)&&position.getX(i)>-1e-6&&position.getY(i)<f.hip+.1))near.push(tri)}
   for(const way of [1,-1])for(const y of [low+.025,low+.05]){
     const depth=[.02,.35,.7,.95].map(x=>{let far=9;for(const tri of near){tri.forEach((i,k)=>corner[k].fromBufferAttribute(position,i));ray.origin.set(x*mid,y,way*3);ray.direction.set(0,0,-way);if(ray.intersectTriangle(...corner,false,hit))far=Math.min(far,ray.origin.distanceTo(hit))}return far})
     const uneven=Math.max(...depth)-Math.min(...depth);dent=Math.max(dent,uneven);assert.ok(uneven<.012,`${name} has a crease or a bulge between the legs, ${uneven.toFixed(3)} deep`)
   }
 }
 // The shirt without its sleeves.
 const {index,attributes:{skinIndex,skinWeight}}=geometry,arms=skeleton.bones.map(b=>/^(arm|elbow|wrist)/.test(b.name)),skinned=i=>[0,1,2,3].every(k=>!skinWeight.getComponent(i,k)||!arms[skinIndex.getComponent(i,k)]);let hem=9
 for(let q=0;q<index.count;q+=3){const tri=[0,1,2].map(k=>index.getX(q+k));if(tri.every(i=>is(color,i,shirtDye)&&Math.abs(position.getY(i)-f.hip-.05)<.25&&skinned(i))){shirt.push(tri);for(const i of tri)hem=Math.min(hem,position.getY(i))}}
 if(bottom!=='Overalls'){
   const under=pants.filter(i=>{const y=position.getY(i);return y>hem+.025&&y<f.hip+.06&&Math.abs(position.getX(i))+Math.abs(position.getZ(i))>.13}),at=new Map(),p=new Vector3(),ray=new Ray(),hit=new Vector3(),axis=new Vector3()
   assert.ok(shirt.length>99&&under.length>30,`${name} is hardly dressed`)
   const check=what=>{
     f.group.updateMatrixWorld(true);skeleton.update();closed(what)
     for(const i of [...under,...shirt.flat()])at.set(i,f.mesh.applyBoneTransform(i,(at.get(i)??new Vector3()).fromBufferAttribute(position,i)))
     f.bone.hips.getWorldPosition(axis)
     let out=0;for(const i of under){
       p.copy(at.get(i));ray.origin.copy(p);ray.direction.set(p.x-axis.x,0,p.z-axis.z).normalize();ray.origin.addScaledVector(ray.direction,-.002)
       if(!shirt.some(([a,b,c])=>ray.intersectTriangle(at.get(a),at.get(b),at.get(c),false,hit)))out++
     }
     worst=Math.max(worst,out/under.length);assert.ok(out<under.length*.03,`${name} comes through the shirt while ${what}, at ${out} of ${under.length} points`)
   }
   for(let t=0,n=0;t<1.2;t+=dt){act(f,'idle',t);soften(f,dt);if(n++%35===34)check('standing')}
   for(let t=0,n=0;t<1.2;t+=dt){walk(f,{phase:.3+t*1.2/cycleOf(f,1.2),speed:1.2},t);soften(f,dt);if(n++%9===8)check('walking')}
   for(let t=0;t<.6;t+=dt){act(f,'Sit',t);soften(f,dt)}
   f.group.updateMatrixWorld(true);skeleton.update();closed('sitting')
 }
 f.dispose()
}
console.log(looks,'pairs of pants are in one piece. At most',(worst*100).toFixed(1)+'% of a waistband comes through a shirt, and the front is flat to',dent.toFixed(3)+'.')
