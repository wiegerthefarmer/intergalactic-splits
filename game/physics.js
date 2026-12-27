import {World, Vec3, Body, Sphere, Cylinder, Box, Material} from 'cannon-es'
import {ContactSolver} from './contacts.js'

// A 41.5-inch lane spans two world units. Pin centers form 12-inch triangles.
const spacing=2*12/41.5
const rowDepth=spacing*Math.sqrt(3)/2
// Ten pins stand in the regulation triangle. Bigger racks pack the pins closer,
// up to six abreast, and reach toward the bowler from the same back row.
const crowd=.35,abreast=6,backRow=14+3*rowDepth
export function freshRack(count=10){
  const pins=[]
  if(count>10){
    const depth=crowd*Math.sqrt(3)/2
    for(let row=0;pins.length<count;row++){
      const wide=row<abreast?row+1:abreast-(row-abreast+1)%2
      // A short last row fills from the middle.
      const spots=Array.from({length:wide},(_,i)=>i-(wide-1)/2).sort((a,b)=>Math.abs(a)-Math.abs(b))
      for(const x of spots.slice(0,count-pins.length))pins.push({x:x*crowd,z:row*depth})
    }
    const shift=backRow-pins.at(-1).z
    for(const p of pins)p.z+=shift
    return pins.reverse()
  }
  for(let row=3;row>=0;row--)for(let i=0;i<=row;i++){
    pins.push({x:(i-row/2)*spacing,z:14+row*rowDepth})
  }
  return pins
}

// Integrating the lathed profile as uniform disks places the center of mass
// 0.253 units above the base. Use the same pivot for rendering and collisions.
export const pinCenter=.253
// The ball only collides with pins. The code below guides it past the walls.
const pinGroup=2
// Where the ball enters the simulation, just short of the head pin.
export const entry=pins=>Math.min(...pins.map(p=>p.z))-.55
const up = new Vec3(0,1,0)
export function impact(pins,x,side,speed,hit,railHit,mass=6.6,start=13.45) {
  const world = new World({gravity:new Vec3(0,-18.6,0),allowSleep:true})
  world.broadphase.useBoundingBoxes=true
  const crowded=pins.length>10
  const maple=new Material('maple'), resin=new Material('resin'), urethane=new Material('urethane'), rubber=new Material('rubber')
  // USBC pins rebound at .605 to .735 of the impact speed.
  const surfaces={
    maple:{friction:.22,restitution:.3},
    resin:{friction:.12,restitution:.67},
    urethane:{friction:.1,restitution:.67},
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
  panel(maple,0,-.1,middle,2,.2,length)
  for(const sign of [-1,1]){
    panel(rubber,sign*1.29,.2,(near+16.3)/2,.12,1.38,16.3-near)
    panel(rubber,sign*1.115,-.22,middle,.23,.18,length)
  }
  panel(rubber,0,-.56,15.99,2.5,.18,.78)
  panel(rubber,0,.12,16.34,2.6,1.42,.15)
  panel(rubber,0,.96,15.15,2.6,.16,2.4)
  for(const p of pins){
    const b=p.body=new Body({mass:1.55,material:resin,position:new Vec3(p.x,pinCenter+.001,p.z),linearDamping:.04,angularDamping:.12,sleepTimeLimit:.38,collisionFilterGroup:pinGroup})
    const base=new Cylinder(.082,.046,.112,12)
    b.addShape(base,new Vec3(0,.056-pinCenter,0))
    // Matching cylinders is slow. In a big rack the flat base only meets the
    // lane, and a sphere stands in for it against other pins.
    if(crowded){
      base.collisionFilterGroup=4;base.collisionFilterMask=1
      const stand=new Sphere(.078)
      stand.collisionFilterMask=pinGroup
      b.addShape(stand,new Vec3(0,.08-pinCenter,0))
    }
    for(const [y,r] of [[.171,.110],[.250,.096],[.339,.067],[.438,.046],[.515,.055],[.588,.069]])
      b.addShape(new Sphere(r),new Vec3(0,y-pinCenter,0))
    if(crowded)for(const shape of b.shapes)if(shape!==base)shape.collisionFilterGroup=pinGroup
    // Replace Cannon's box approximation after all colliders are attached.
    // Transverse and axial moments from the same profile at 1.55 kg.
    b.inertia.set(.044,.0063,.044)
    b.invInertia.set(1/.044,1/.0063,1/.044)
    b.updateInertiaWorld(true)
    world.addBody(b)
    b.addEventListener('collide',e=>{
      const force=Math.abs(e.contact.getImpactVelocityAlongNormal())
      if(force>1.2)hit(force)
    })
  }
  // The ball has its real mass, so each pin it strikes slows and deflects it.
  // It stays on the lane: linearFactor removes only the vertical motion.
  const radius=.185,dt=crowded?1/120:1/240
  const ball=new Body({mass,material:urethane,shape:new Sphere(radius),allowSleep:false,linearDamping:0,
    collisionFilterMask:pinGroup,
    position:new Vec3(x,radius,start),velocity:new Vec3(side,0,speed),linearFactor:new Vec3(1,0,1)})
  // Its spin comes from rolling, not from pin contact.
  ball.fixedRotation=true
  ball.updateMassProperties()
  world.addBody(ball)
  // Callers advance 1/240 s at a time. Big racks take one double step instead of two.
  let half=false
  return ()=>{
    if(crowded&&(half=!half)===false)return ball.position
    if(ball.world){
      const {x:vx,z:vz}=ball.velocity
      ball.angularVelocity.set(vz/radius,0,-vx/radius)
    }
    world.step(dt)
    const pos=ball.position
    if(railHit&&pos.z<start+.18&&Math.abs(pos.x)>.81&&pos.x*ball.velocity.x>0){
      const sign=Math.sign(pos.x)
      pos.x=sign*1.62-pos.x
      ball.velocity.x*=-1
      railHit(sign)
    }
    // An edge shot runs along the sideboard and drops into the pit.
    if(Math.abs(pos.x)>1.23-radius){
      pos.x=Math.sign(pos.x)*(1.23-radius)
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
      p.down=p.axis.y<.7||position.y<.145||Math.abs(p.x)>1||p.z>15.6||p.z<start-3.2
      // A rocking pin has not decided whether it falls.
      p.settling=!p.down&&(p.axis.y<.985||angularVelocity.length()>.4)
    }
    return ball.position
  }
}
