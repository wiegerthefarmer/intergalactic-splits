// Checks the tricks of the stranger bowlers: a ball that floats, fire on a strike,
// gumballs that stay in their globe, and hands for everybody in first person.
import assert from 'node:assert/strict'
import {Matrix4,Vector3,MeshBasicMaterial} from 'three'
import {figure,forearm,snackHand} from '../game/figure.js'
import {characters,parts,shows} from '../game/looks.js'
import {act,approachPose,heldBall,pickUp,soften,standOff,walk} from '../game/moves.js'
import {odd} from '../game/creatures.js'
import {throughEyes} from '../game/mind.js'
import {styles} from '../game/shots.js'
import {dances} from '../game/dances.js'
import {cries,noises} from '../game/cries.js'

const dt=1/60,kinds=Object.keys(odd).filter(k=>k!=='Fish'),paint=new MeshBasicMaterial(),at=b=>b.getWorldPosition(new Vector3())
const by=kind=>characters.find(c=>c.look.kind===kind).look,make=(kind,more={},options={})=>figure({...by(kind),...more},{detail:.55,...options})
const go=(f,seconds,pose,look=()=>{})=>{for(let t=0;t<seconds;t+=dt){pose(t);soften(f,dt);f.group.updateMatrixWorld(true);look(t)}}
const sound=list=>[...list].every(Number.isFinite)

// Each of them is somebody, and can wear everything in the shop.
let worn=0
for(const kind of kinds){
 assert.ok(parts.kind.list.some(o=>o.name===kind)&&by(kind),kind+' is for sale')
 for(const key of ['glasses','hat','hair','beard','top','bottom','build'])for(const {name} of parts[key].list){
   const f=make(kind,{[key]:name},{detail:.3});act(f,'idle',0);soften(f,0);worn++
   assert.ok(sound(f.mesh.geometry.attributes.position.array),`${kind} breaks in ${name}`)
   for(const m of f.solids)assert.ok(sound(m.geometry.attributes.position.array),`${kind} has loose ends in ${name}`);f.dispose()
 }
 // Their hands in first person go from open to holding without falling apart.
 for(const {name:top} of parts.top.list){
   const {hand,hold}=forearm({...by(kind),top},paint),{array}=hand.geometry.attributes.position
   for(const pose of ['grip','cup'])for(const k of [0,.5,1]){hold(pose,k);assert.ok(sound(array),`${kind} loses a hand in a ${top}`)}
 }
 for(let i=0;i<6;i++)assert.ok(sound(snackHand(by(kind),i,paint).hand.geometry.attributes.position.array),kind+' eats')
}
assert.ok(!shows('hair',by('Ghost'))&&!shows('top',by('Ghost'))&&shows('pattern',by('Ghost'))&&!shows('shoes',by('Ghost'))&&!shows('bottom',by('Ghost'))&&shows('hair',by('Dragon'))&&shows('hair',characters[0].look))

// The ghost never touches the ball, which never jumps or passes through the ghost.
for(const hand of [1,-1])for(const {name:build} of parts.build.list){
 const f=make('Ghost',{build},{hand}),ball=new Vector3(),was=new Vector3(),[sheet]=f.solids,v=new Vector3();let first=true,near=1
 const watch=(far=.3)=>()=>{
   heldBall(f,hand,ball);if(!first)assert.ok(ball.distanceTo(was)<far,`the ball of a ${build} ghost jumps ${ball.distanceTo(was)}`)
   was.copy(ball);first=false
   for(const s of ['R','L'])near=Math.min(near,at(f.bone['tips'+s]).distanceTo(ball)-.185)
   const {position}=sheet.geometry.attributes;for(let i=0;i<position.count;i+=3)near=Math.min(near,v.fromBufferAttribute(position,i).distanceTo(ball)-.185)
 }
 const from=new Vector3(0,.63,standOff(f)),out=new Vector3()
 const lift=()=>go(f,1.05,t=>pickUp(f,t/1.05,from,{hand,t},out))
 lift();go(f,.5,t=>act(f,'idle',t,{ball:true,hand}),watch(.1));go(f,.5,t=>walk(f,{phase:t,speed:1.2},t,{ball:true,hand}),watch(.1))
 for(const {granny,two} of styles){lift();first=true;go(f,.3,t=>act(f,'idle',t,{ball:true,hand}),watch());go(f,1.75,t=>approachPose(f,{follow:(t/1.75)**2*.52,length:2,wind:0,granny,two,busy:true,hand,t}),watch())}
 assert.ok(near>-.02,`a ${build} ghost touches the ball by ${-near}`);f.dispose()
}
// Nor in first person, on a tall phone or a wide screen. There the hands stay clear of the
// glow too, until the ball swoops down to the lane for the last eighth of the way.
for(const aspect of [.45,.6,1,2])for(const {name,granny,two} of styles){
 let was
 for(let p=0;p<=1;p+=.01){
   const {ball,hand}=throughEyes(p,granny,aspect),b=new Vector3(...ball)
   if(p<.88)for(const side of granny||two?[1,-1]:[1]){const gap=b.distanceTo(new Vector3(...hand(side)))-.185*1.2-.1;assert.ok(gap>0,`the ghost's hand is ${-gap} into the glow at ${p.toFixed(2)} in ${name}, ${aspect}`)}
   if(was)assert.ok(b.distanceTo(was)<.2,`the floating ball jumps ${b.distanceTo(was)} in ${name}`);was=b
 }
}
// It has no feet, and the sheet neither tears nor lets go of the head, whatever the ghost does.
for(const detail of [.55,1]){
 const f=make('Ghost',{},{detail}),[sheet]=f.solids,{position}=sheet.geometry.attributes,a=new Vector3(),b=new Vector3(),wide=detail<.6?33:73;let low=9,gap=0,what=''
 const {position:body}=f.mesh.geometry.attributes;for(let i=0;i<body.count;i++)low=Math.min(low,body.getY(i))
 assert.ok(low>1,`something hangs under the sheet at ${low}`);low=9
 const check=name=>()=>{for(let i=0;i<position.count;i++){
   a.fromBufferAttribute(position,i);if(name==='idle'||name==='walk')low=Math.min(low,a.y)
   for(const j of [i+wide,(i+1)%wide?i+1:-1])if(j>0&&j<position.count){const d=a.distanceTo(b.fromBufferAttribute(position,j));if(d>gap){gap=d;what=name}}}}
 // Nor does it turn over, in any version of a dance.
 const upright=name=>{const seen=check(name);return ()=>{seen();b.setFromMatrixColumn(f.bone.head.matrixWorld,1);assert.ok(b.y>.35,`the ghost tips over in ${name}`)}}
 for(const [name,versions] of Object.entries(dances))versions.forEach((_,part)=>{if(!part||detail<.6||name==='Spin')go(f,1.5,t=>act(f,name,t,{part}),upright(name+' '+part))})
 for(const name of ['idle','Cheer','Gutter','Miss','Good','Ready'])go(f,1.2,t=>act(f,name,t),check(name))
 go(f,1.5,t=>walk(f,{phase:t,speed:1.2},t),check('walk'))
 assert.ok(low>.08,`the hem hangs down to ${low}`);assert.ok(gap<(detail<.6?.36:.22),`the sheet stretches by ${gap} in ${what}`);f.dispose()
}
// Fire for joy, smoke for grief and neither in between.
{
 const f=make('Dragon'),[puffs]=f.group.children.filter(o=>o.isPoints),lit=()=>{const {puff}=puffs.geometry.attributes;let n=0,hot=0;for(let i=0;i<puff.count;i++)if(puff.getX(i)>0){n++;hot+=puff.getZ(i)}return [n,hot]}
 go(f,1,t=>act(f,'idle',t));assert.deepEqual(lit(),[0,0]);go(f,.7,t=>act(f,'Cheer',t));let [n,hot]=lit();assert.ok(n>12&&hot===n,'no fire');go(f,3,t=>act(f,'idle',t));assert.deepEqual(lit(),[0,0],'the fire goes out')
 go(f,.7,t=>act(f,'Gutter',t));[n,hot]=lit();assert.ok(n>3&&!hot,'no smoke');f.dispose()
}
// The frog hops for joy and lands again.
{const f=make('Frog');let high=0;go(f,1.5,t=>act(f,'Cheer',t),()=>high=Math.max(high,f.mesh.position.y));assert.ok(high>.15,'no hop');go(f,.6,t=>act(f,'idle',t));assert.ok(Math.abs(f.mesh.position.y)<.001);f.dispose()}
// The mummy comes undone, then winds itself up again.
{
 const f=make('Mummy'),long=()=>f.solids.reduce((sum,{geometry:{attributes:{position}}})=>{let n=0;const a=new Vector3(),b=new Vector3();for(let i=2;i<position.count;i+=2)n+=a.fromBufferAttribute(position,i).distanceTo(b.fromBufferAttribute(position,i-2));return sum+n},0)
 go(f,1,t=>act(f,'idle',t));const tidy=long();go(f,2,t=>act(f,'Cheer',t));assert.ok(long()>tidy*2.5,'nothing comes loose');go(f,4,t=>act(f,'idle',t));assert.ok(long()<tidy*1.5);f.dispose()
}
// Free tentacles clap, and part again.
{
 const f=make('Octopus'),gap=i=>f.cords[i].points.at(-1).distanceTo(f.cords[i+2].points.at(-1)),shut=[1,1],open=[0,0]
 go(f,1,t=>act(f,'idle',t));assert.ok(gap(0)>.5&&gap(1)>.5)
 go(f,2.5,t=>act(f,'Cheer',t),t=>{if(t>.8)for(const i of [0,1]){shut[i]=Math.min(shut[i],gap(i));open[i]=Math.max(open[i],gap(i))}})
 for(const i of [0,1])assert.ok(shut[i]<.06&&open[i]>.24,`claps from ${open[i]} to ${shut[i]}`);f.dispose()
}
// Gumballs stay in the globe and rattle with a throw. The fish stays in its bowl.
{
 const f=make('Gumball machine'),balls=f.bone.head.children.flatMap(o=>o.children).find(o=>o.isInstancedMesh),m=new Matrix4(),p=new Vector3();let out=0,loud=0
 const look=()=>{for(let i=0;i<balls.count;i++){balls.getMatrixAt(i,m);out=Math.max(out,p.setFromMatrixPosition(m).length())}loud=Math.max(loud,f.rattle??0)}
 go(f,1,t=>act(f,'idle',t),look);const calm=loud;go(f,1.75,t=>approachPose(f,{follow:(t/1.75)**2*.52,length:2,wind:0,busy:true,hand:1,t}),look);go(f,2,t=>act(f,'Windmill',t),look)
 assert.ok(out<.262,`a gumball gets out to ${out}`);assert.ok(loud>.8&&loud>calm*1.5,`${loud} against ${calm}`);f.dispose()
 // Every bit of the fish, against the width of the glass at its height.
 const g=make('Fishbowl'),rows=odd.Fishbowl.skull,wide=y=>{let i=1;while(i<rows.length-1&&rows[i][0]<y)i++;const [a,b]=[rows[i-1],rows[i]];return a[1]+(b[1]-a[1])*(y-a[0])/(b[0]-a[0])}
 const {skinIndex}=g.mesh.geometry.attributes,within=b=>b&&(b===g.bone.fish||within(b.parent)),bits=[],glass=g.bone.head.children.find(o=>o.isGroup),home=new Vector3(...g.rest.fish);let away=0,swims=0,frame=0
 for(let i=0;i<skinIndex.count;i+=3)if(within(g.mesh.skeleton.bones[skinIndex.getX(i)]))bits.push(i)
 for(const move of ['idle','Cheer','Gutter','Windmill','Moon bounce'])go(g,2.5,t=>act(g,move,t),()=>{
   swims=Math.max(swims,g.bone.fish.position.distanceTo(home));if(frame++%5)return
   g.mesh.skeleton.update();for(const i of bits){glass.worldToLocal(g.mesh.localToWorld(g.mesh.getVertexPosition(i,p)));away=Math.max(away,Math.hypot(p.x,p.z)-wide(p.y))}
 })
 assert.ok(bits.length>500&&swims>.03&&away<.012,`the fish swims ${swims} and leaves the bowl by ${away}`);g.dispose()
}
// They all have something to say.
const all=noises(44100)
for(const kind of kinds)for(const how of ['joy','miss']){const [name,level]=cries[kind][how],out=all[name]();assert.ok(sound(out)&&out.length>9000&&out.some(v=>Math.abs(v)>.5)&&!out.some(v=>Math.abs(v)*level>1),`${kind} cannot ${name}`)}
console.log(`Passed ${kinds.length} creatures in ${worn} outfits.`)
