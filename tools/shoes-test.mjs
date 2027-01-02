// Every pair of shoes stands on the floor, on any body and while moving, and every
// haircut can be drawn, with and without a hat.
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {figure} from '../game/figure.js'
import {liftOf} from '../game/footwear.js'
import {parts,people,characters,cleanLook} from '../game/looks.js'
import {act,soften} from '../game/moves.js'

const pairs=parts.footwear.list.map(o=>o.name),p=new Vector3()
assert.equal(cleanLook({...people[0].look,footwear:undefined}).footwear,'Bowling shoes','an older look keeps its bowling shoes')
const names=f=>f.mesh.skeleton.bones.map(b=>b.name)
// The lowest point of each foot.
function soles(f){
 f.group.updateMatrixWorld(true);f.mesh.skeleton.update()
 const {position,skinIndex}=f.mesh.geometry.attributes,list=names(f),low={R:9,L:9}
 for(let i=0;i<position.count;i++){const side=/^(ankle|toe)([RL])$/.exec(list[skinIndex.getX(i)])?.[2];if(side)low[side]=Math.min(low[side],f.mesh.getVertexPosition(i,p).y)}
 return low
}
const whole=f=>{for(const name of ['position','normal','color'])assert.ok(f.mesh.geometry.attributes[name].array.every(Number.isFinite),name)}
const bodies=[...people,...characters].filter(c=>['Sophie','Walter','Zuzu','Disco Ray','Bolt','Brrnard'].includes(c.name))
for(const footwear of pairs)for(const {name,look} of bodies){
 const f=figure({...look,footwear},{detail:.7}),flat=figure({...look,footwear:'Bowling shoes'},{detail:.7}),say=footwear+' on '+name
 whole(f);assert.ok(Math.abs(f.height-flat.height-liftOf(footwear))<1e-6,say+' is as tall as its soles')
 for(const [move,times] of [['idle',[1]],['Shuffle',[.4,1.1]],['Ready',[.5]]])for(const t of times){
   for(const g of [f,flat]){for(let n=0;n<12;n++){act(g,move,t,{part:0});soften(g,1/20)}}
   const a=soles(f),b=soles(flat)
   for(const s of ['R','L'])assert.ok(a[s]>-.05&&Math.abs(a[s]-b[s])<.05,`${say} ${move}: ${a[s].toFixed(3)}, bowling shoes ${b[s].toFixed(3)}`)
 }
 f.dispose();flat.dispose()
}
for(const {name:hair} of parts.hair.list)for(const hat of ['None','Cap'])for(const who of [people[0],people[1],characters[5]])for(const detail of [1,.5]){const f=figure({...who.look,hair,hat},{detail});whole(f);f.dispose()}
console.log('Passed',pairs.length,'pairs of shoes and',parts.hair.list.length,'haircuts')
