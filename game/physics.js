import {World, Vec3, Body, Sphere, Cylinder, Box, Material} from 'cannon-es'
import {ContactSolver} from './contacts.js'

// A 41.5-inch lane spans two world units. Pin centers form 12-inch triangles.
const spacing=2*12/41.5
const rowDepth=spacing*Math.sqrt(3)/2
const backRow=14+3*rowDepth
// Every rack is a full triangle. Ten pins stand at regulation spacing. Bigger
// racks close up a little and the lane widens to keep the same edge margin.
export function rackShape(count=10){
  const rows=Math.round((Math.sqrt(8*count+1)-1)/2)
  const gap=spacing-(spacing-.37)*Math.min(1,(rows-4)/4)
  return {rows,gap,half:(rows-1)/2*gap+1-1.5*spacing}
}
export function freshRack(count=10){
  const {rows,gap}=rackShape(count),pins=[]
  for(let row=rows-1;row>=0;row--)for(let i=0;i<=row;i++){
    pins.push({x:(i-row/2)*gap,z:backRow-(rows-1-row)*gap*Math.sqrt(3)/2})
  }
  return pins
}

// Integrating the lathed profile as uniform disks places the center of mass
// 0.253 units above the base. Use the same pivot for rendering and collisions.
export const pinCenter=.253
// Close to regulation sizes: a ball 8.3 inches across and a pin 4.7 at its widest. Ball and pins
// were a tenth and a twentieth smaller than real ones, so the ball slipped past the 5 pin and
// left splits that nobody sees on a real lane. The shapes below are for the smaller pin.
export const ballRadius=.2
export const stout=1.03
// How hard the dry lane under the pins holds on to the ball.
const hold=.25
// The ball only collides with pins. The code below guides it past the walls.
const pinGroup=2
// Where the ball enters the simulation, just short of the head pin.
export const entry=pins=>Math.min(...pins.map(p=>p.z))-.55
const up = new Vec3(0,1,0)
// The alley tour has lanes with less gravity, ice, water and other pins or balls. See tour.js. For `revs` see shots.js.
// `turn` is how fast a hook moves sideways when it arrives. `early` is the pins as they were until
// January 2027, for the server to check games from before. It can go once Season 1 is closed.
export function impact(pins,x,side,speed,hit,railHit,mass=6.6,start=13.45,half=1,whirl=0,{gravity=1,slick=1,revs=0,bounce=1,stone=1,cannon=1,water=0,turn=0,early=false}={}) {
  const wide=early?1:stout,radius=early?.185:ballRadius
  const world = new World({gravity:new Vec3(0,-18.6*gravity,0),allowSleep:true})
  world.broadphase.useBoundingBoxes=true
  const crowded=pins.length>10
  const maple=new Material('maple'), resin=new Material('resin'), urethane=new Material('urethane'), rubber=new Material('rubber')
  // USBC pins rebound at .605 to .735 of the impact speed.
  const surfaces={
    maple:{friction:.22*slick,restitution:Math.min(.9,.3*bounce)},
    resin:{friction:.12,restitution:Math.min(.9,(early?.67:.64)*bounce)},
    urethane:{friction:.1+.1*Math.abs(revs),restitution:Math.min(.9,(early?.67:.64)*bounce)},
    rubber:{friction:.3,restitution:.4}
  }
  world.solver=new ContactSolver((a,b)=>surfaces[a===resin?b.name:a.name])
  // ContactSolver supplies friction, so Cannon should not add its own.
  world.defaultContactMaterial.friction=0

  function panel(material,x,y,z,w,h,d){
    world.addBody(new Body({material,shape:new Box(new Vec3(w/2,h/2,d/2)),position:new Vec3(x,y,z)}))
  }
  // The lane ends just past the back row. Kickbacks enclose the gutters
  // and the lower pit catches dead wood behind the playable deck.
  const near=start-3.45,middle=(near+15.6)/2,length=15.6-near
  panel(maple,0,-.1,middle,2*half,.2,length)
  for(const sign of [-1,1]){
    panel(rubber,sign*(half+.29),.2,(near+16.3)/2,.12,1.38,16.3-near)
    panel(rubber,sign*(half+.115),-.22,middle,.23,.18,length)
  }
  panel(rubber,0,-.56,15.99,2*half+.5,.18,.78)
  panel(rubber,0,.12,16.34,2*half+.6,1.42,.15)
  panel(rubber,0,.96,15.15,2*half+.6,.16,2.4)
  for(const p of pins){
    const b=p.body=new Body({mass:(early?1.55:1.6)*stone,material:resin,position:new Vec3(p.x,pinCenter+.001,p.z),linearDamping:.04+water,angularDamping:.12+water,sleepTimeLimit:.38,collisionFilterGroup:pinGroup})
    const base=new Cylinder(.082*wide,.046,.112,12)
    b.addShape(base,new Vec3(0,.056-pinCenter,0))
    // Matching cylinders is slow. In a big rack the flat base only meets the
    // lane, and a sphere stands in for it against other pins.
    if(crowded){
      base.collisionFilterGroup=4;base.collisionFilterMask=1
      const stand=new Sphere(.078*wide)
      stand.collisionFilterMask=pinGroup
      b.addShape(stand,new Vec3(0,.08-pinCenter,0))
    }
    for(const [y,r] of [[.171,.110],[.250,.096],[.339,.067],[.438,.046],[.515,.055],[.588,.069]])
      b.addShape(new Sphere(r*wide),new Vec3(0,y-pinCenter,0))
    if(crowded)for(const shape of b.shapes)if(shape!==base)shape.collisionFilterGroup=pinGroup
    // Replace Cannon's box approximation after all colliders are attached.
    // Transverse and axial moments from the same profile at 1.55 kg.
    b.inertia.set(.044*stone,.0063*stone,.044*stone)
    b.invInertia.set(1/.044/stone,1/.0063/stone,1/.044/stone)
    b.updateInertiaWorld(true)
    world.addBody(b)
    b.addEventListener('collide',e=>{
      const force=Math.abs(e.contact.getImpactVelocityAlongNormal())
      if(force>1.2)hit(force,p)
    })
  }
  // The ball has its real mass, so each pin it strikes slows and deflects it.
  // It stays on the lane: linearFactor removes only the vertical motion.
  const dt=crowded?1/120:1/240
  const ball=new Body({mass:mass*cannon,material:urethane,shape:new Sphere(radius),allowSleep:false,linearDamping:0,
    collisionFilterMask:pinGroup,
    position:new Vec3(x,radius,start),velocity:new Vec3(side,0,speed),linearFactor:new Vec3(1,0,1)})
  // Pins do not change its spin. `roll` is how fast it would go if it did not slip. A pin
  // knocks it off course, and then the lane pulls it back, so a good ball drives on through
  // the rack. A hook still has some turn left to use up.
  ball.fixedRotation=true
  ball.updateMassProperties()
  world.addBody(ball)
  // Callers advance 1/240 s at a time. Big racks take one double step instead of two.
  const roll={x:side+turn,z:speed}
  let odd=false
  return ()=>{
    if(crowded&&(odd=!odd)===false)return ball.position
    if(ball.world){
      const v=ball.velocity
      if(early){roll.x=v.x;roll.z=v.z}
      else{
        const x=v.x-roll.x,z=v.z-roll.z,slip=Math.hypot(x,z)
        if(slip>1e-6){
          // A solid ball gains spin 2.5 times as fast as it loses speed.
          const a=Math.min(hold*slick*18.6*gravity*dt,slip/3.5)/slip
          v.x-=x*a;v.z-=z*a;roll.x+=2.5*a*x;roll.z+=2.5*a*z
        }
      }
      const {x:vx,z:vz}=roll
      // A spinner turns like a top, and its side drags each pin along.
      ball.angularVelocity.set(vz/radius,(whirl||revs)*62,-vx/radius)
    }
    world.step(dt)
    const pos=ball.position
    if(railHit&&pos.z<start+.18&&Math.abs(pos.x)>half-.19&&pos.x*ball.velocity.x>0){
      const sign=Math.sign(pos.x)
      pos.x=sign*2*(half-.19)-pos.x
      ball.velocity.x*=-1;roll.x*=-1
      railHit(sign)
    }
    // An edge shot runs along the sideboard and drops into the pit.
    if(Math.abs(pos.x)>half+.23-radius){
      pos.x=Math.sign(pos.x)*(half+.23-radius)
      ball.velocity.x=0
    }
    if(pos.z>15.6&&ball.world){
      pos.y=radius-1.7*(pos.z-15.6)
      if(pos.z>15.94){
        world.removeBody(ball)
        pos.y=-1
      }
    }
    for(const p of pins){
      const {position,quaternion,velocity,angularVelocity}=p.body
      // No pin should outrun the collision walls or fly over the rack.
      if(velocity.y>4)velocity.y=4
      const speed=velocity.length()
      if(speed>24)velocity.scale(24/speed,velocity)
      const spin=angularVelocity.length()
      if(spin>90)angularVelocity.scale(90/spin,angularVelocity)
      if(p.body.world&&(position.y<-.29||position.z>15.97)){
        world.removeBody(p.body)
        position.y=-1
      }
      p.axis=quaternion.vmult(up)
      p.x=position.x;p.z=position.z;p.height=position.y
      p.down=p.axis.y<.7||position.y<.145||Math.abs(p.x)>half||p.z>15.6||p.z<start-3.2
      // A rocking pin has not decided whether it falls.
      p.settling=!p.down&&(p.axis.y<.985||angularVelocity.length()>.4)
    }
    return ball.position
  }
}
// A split: the head pin is gone and the pins left do not touch in a chain.
// Pins that stand level with each other count as apart.
export function isSplit(pins,full){
 const up=pins.filter(p=>!p.down)
 if(full!==10||up.length<2||up.length===10)return false
 const spots=freshRack(10).map(({x,z})=>({x,z}))
 const near=p=>spots.reduce((a,b)=>Math.hypot(a.x-p.x,a.z-p.z)<=Math.hypot(b.x-p.x,b.z-p.z)?a:b)
 const left=up.map(near),front=Math.min(...spots.map(s=>s.z)),row=Math.min(...spots.filter(s=>s.z>front+.01).map(s=>s.z))-front
 if(left.some(s=>s.z===front))return false
 const reached=[left[0]]
 for(const a of reached)for(const b of left){
   const rows=Math.round(Math.abs(a.z-b.z)/row),wide=Math.abs(a.x-b.x)
   if(!reached.includes(b)&&(rows===1&&wide<row*.8||rows===2&&wide<.05))reached.push(b)
 }
 return reached.length<left.length
}
