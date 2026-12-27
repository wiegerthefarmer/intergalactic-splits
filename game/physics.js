import {World, Vec3, Body, Sphere, Cylinder, Box, Material, ContactMaterial} from 'cannon-es'

// A 41.5-inch lane spans two world units. Pin centers form 12-inch triangles.
const spacing=2*12/41.5
const rowDepth=spacing*Math.sqrt(3)/2
export function freshRack(){
  const pins=[]
  for(let row=3;row>=0;row--)for(let i=0;i<=row;i++){
    pins.push({x:(i-row/2)*spacing,z:14+row*rowDepth})
  }
  return pins
}

// Integrating the lathed profile as uniform disks places the center of mass
// 0.253 units above the base. Use the same pivot for rendering and collisions.
export const pinCenter=.253
const up = new Vec3(0,1,0)
export function impact(pins,x,side,speed,hit,railHit,mass=6.6) {
  const world = new World({gravity:new Vec3(0,-18,0),allowSleep:true})
  world.solver.iterations=14
  world.broadphase.useBoundingBoxes=true
  const maple=new Material(), resin=new Material(), urethane=new Material(), rubber=new Material()
  world.addContactMaterial(new ContactMaterial(maple,resin,{friction:.23,restitution:.035}))
  world.addContactMaterial(new ContactMaterial(resin,resin,{friction:.09,restitution:.56}))
  world.addContactMaterial(new ContactMaterial(urethane,resin,{friction:.055,restitution:.12}))
  world.addContactMaterial(new ContactMaterial(rubber,resin,{friction:.27,restitution:.22}))

  function panel(material,x,y,z,w,h,d){
    world.addBody(new Body({material,shape:new Box(new Vec3(w/2,h/2,d/2)),position:new Vec3(x,y,z)}))
  }
  // The lane ends just past the back row. Kickbacks enclose the gutters
  // and the lower pit catches dead wood behind the playable deck.
  panel(maple,0,-.1,12.8,2,.2,5.6)
  for(const sign of [-1,1]){
    panel(rubber,sign*1.29,.2,13.1,.12,1.38,6.4)
    panel(rubber,sign*1.115,-.22,12.8,.23,.18,5.6)
  }
  panel(rubber,0,-.56,15.99,2.5,.18,.78)
  panel(rubber,0,.12,16.34,2.6,1.42,.15)
  panel(rubber,0,.96,15.15,2.6,.16,2.4)
  for(const p of pins){
    const b=p.body=new Body({mass:1.55,material:resin,position:new Vec3(p.x,pinCenter+.001,p.z),linearDamping:.20,angularDamping:.35,sleepTimeLimit:.38})
    b.addShape(new Cylinder(.082,.060,.112,10),new Vec3(0,.056-pinCenter,0))
    for(const [y,r] of [[.171,.110],[.250,.096],[.339,.067],[.438,.046],[.515,.055],[.588,.069]])
      b.addShape(new Sphere(r),new Vec3(0,y-pinCenter,0))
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
  // Drive the ball along the incoming line. Cannon still transfers impulses
  // to each pin, but simultaneous contacts cannot ricochet the ball.
  const radius=.185,dt=1/240
  const ball=new Body({type:Body.KINEMATIC,material:urethane,shape:new Sphere(radius),
    position:new Vec3(x,radius,13.45)})
  let slope=side/speed,forward=speed,load=0
  const struck=new Set()
  ball.addEventListener('collide',({body,contact})=>{
    if(body.material!==resin||struck.has(body))return
    struck.add(body)
    // Count the normal component of each new impact once, including
    // glancing hits on the shoulder of a pin with several colliders.
    const direct=Math.min(1,Math.abs(contact.getImpactVelocityAlongNormal())/forward)
    // An off-centre hit spins the pin. Only its effective mass along the
    // contact normal resists the ball, especially when clipping a tipping pin.
    const arm=contact.bi===body?contact.ri:contact.rj
    const torque=arm.cross(contact.ni)
    const effectiveMass=1/(body.invMass+torque.dot(body.invInertiaWorld.vmult(torque)))
    load+=effectiveMass*direct*direct
  })
  world.addBody(ball)
  return ()=>{
    if(ball.world){
      const target=speed*mass/(mass+load)
      forward+=(target-forward)*(1-Math.exp(-dt/.045))
      ball.velocity.set(slope*forward,0,forward)
      ball.angularVelocity.set(forward/radius,0,-slope*forward/radius)
    }
    world.step(dt)
    const pos=ball.position
    if(railHit&&pos.z<13.63&&Math.abs(pos.x)>.81&&pos.x*slope>0){
      const sign=Math.sign(pos.x)
      pos.x=sign*1.62-pos.x
      slope=-slope
      railHit(sign)
    }
    // An edge shot runs along the sideboard and drops into the pit.
    if(Math.abs(pos.x)>1.23-radius){
      pos.x=Math.sign(pos.x)*(1.23-radius)
      slope=0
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
      // Compound contacts can add several impulses in one solver step.
      // Dissipate excess energy but allow a short hop and fast lateral spin.
      if(velocity.y>2.1)velocity.y=2.1
      const speed=velocity.length()
      if(speed>10)velocity.scale(10/speed,velocity)
      const spin=angularVelocity.length()
      if(spin>39)angularVelocity.scale(39/spin,angularVelocity)
      if(p.body.world&&(position.y<-.29||position.z>15.97)){
        world.removeBody(p.body)
        position.y=-1
      }
      p.axis=quaternion.vmult(up)
      p.x=position.x;p.z=position.z;p.height=position.y
      p.down=p.axis.y<.7||position.y<.145||Math.abs(p.x)>1||p.z>15.6||p.z<10.25
    }
    return ball.position
  }
}
