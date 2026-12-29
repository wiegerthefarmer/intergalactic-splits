// Checks that clothes cover what is under them: no fur, fuzz or curls grow through
// a sleeve, a sock or a hat, and no hip shows above a pair of shorts.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {figure} from '../game/figure.js'
import {people,characters,parts} from '../game/looks.js'
import {act,soften} from '../game/moves.js'
import {cover,dealer,fibrous,roomOn,spread} from '../game/pelt.js'

const by=name=>[...people,...characters].find(c=>c.name===name).look,names=key=>parts[key].list.map(o=>o.name),roll=dealer(5)
const p=new Vector3(),q=new Vector3(),r=new Vector3(),n=new Vector3()
// Fibers from chance spots on the skin that come out through the cloth over them.
function through(f,room,at){
 const {finish,skinIndex}=f.mesh.geometry.attributes,index=f.mesh.geometry.index.array,kind=v=>finish.array[v*3+2],cloth=[],fur=[]
 for(let i=0;i<index.length;i+=3)(fibrous(kind(index[i]))?fur:cloth).push(index[i],index[i+1],index[i+2])
 const over=cover(at,cloth);let out=0,all=0;const where=new Map()
 for(let i=0;i<fur.length;i+=3){
   const [a,b,c]=[fur[i],fur[i+1],fur[i+2]];if(!(room[a]||room[b]||room[c]))continue
   let u=roll(),v=roll();if(u+v>1){u=1-u;v=1-v}
   const w=1-u-v,long=spread(kind(a))/1.7*(room[a]*w+room[b]*u+room[c]*v)
   p.fromArray(at,a*3);q.fromArray(at,b*3);r.fromArray(at,c*3);n.copy(q).sub(p).cross(r.clone().sub(p));if(n.length()<1e-7)continue
   n.normalize();p.multiplyScalar(w).addScaledVector(q,u).addScaledVector(r,v);all++
   // Thin fibers reach a little way through at a cuff.
   const t=over(p.x,p.y,p.z,n.x,n.y,n.z,long*.8,0);if(t<Infinity){out++;const bone=f.mesh.skeleton.bones[skinIndex.array[a*4]].name;where.set(bone,(where.get(bone)??0)+1)}
 }
 return {out,all,where}
}
let worst=0,seen=0
const check=(look,what,moves=[])=>{
 const f=figure(look,{detail:.7}),g=f.mesh.geometry,room=roomOn(g.attributes,g.index.array),count=(at,when)=>{const {out,all,where}=through(f,room,at);seen++;worst=Math.max(worst,out/all)
   assert.ok(out/all<.01,`${what}, ${when}: ${out} of ${all} fibers come through the clothes. By joint: ${[...where].join('; ')}`)}
 count(g.attributes.position.array,'standing')
 for(const [move,t,part] of moves){
   for(let k=0;k<14;k++){act(f,move,t-(13-k)/60,{part});soften(f,1/60)}
   f.group.updateMatrixWorld(true);f.mesh.skeleton.update();const at=new Float32Array(g.attributes.position.count*3),v=new Vector3();for(let i=0;i<at.length/3;i++)f.mesh.getVertexPosition(i,v).toArray(at,i*3)
   count(at,move+' '+part)
 }
 f.dispose()
}
const moves=[['Moon bounce',1,2],['Drum solo',.8,1],['Surf',1.4,1]]
for(const who of ['Brrnard','Biscuit','Marcus']){
 for(const [i,top] of names('top').entries())check({...by(who),top},who+' in a '+top,i%3===0?moves:[])
 for(const [i,bottom] of names('bottom').entries())check({...by(who),bottom},who+' in '+bottom,i%3===2?moves:[])
 for(const hat of names('hat'))check({...by(who),hat},who+' with hat '+hat)
}
for(const hair of names('hair'))for(const hat of ['Cap','Beanie','Headband'])check({...by('James'),hair,hat},hair+' under a '+hat)
// Bare legs start inside the shorts, and the skin under a tank top stops at the waist.
for(const kind of names('kind'))if(kind!=='Robot')for(const build of names('build'))for(const bottom of ['Shorts','Skirt']){
 const f=figure({...by('James'),kind,build,bottom,top:'Tank top'},{detail:.3}),{position,finish,skinIndex}=f.mesh.geometry.attributes,bones=f.mesh.skeleton.bones
 for(let i=0;i<position.count;i++)if([13,15,16].includes(finish.getZ(i))){
   const bone=bones[skinIndex.getX(i)].name,y=position.getY(i)
   if(/^(leg|knee)/.test(bone))assert.ok(y<f.hip-.04,`${kind} ${build} shows a hip above the ${bottom}`)
   if(bone==='hips')assert.ok(y>f.hip,`${kind} ${build} shows skin below a tank top`)
 }
 f.dispose()
}
console.log(`Passed ${seen} looks. At most ${(worst*100).toFixed(2)}% of the fibers come through the clothes.`)
