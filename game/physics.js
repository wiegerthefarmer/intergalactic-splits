import {World, Vec3, Body, Sphere, Cylinder, Box, Material, ContactMaterial} from 'cannon-es'

const up = new Vec3(0,1,0)
export function impact(pins,x,side,speed,hit,railHit,mass=6.6) {
  const world = new World({gravity:new Vec3(0,-18,0),allowSleep:true})
  world.solver.iterations=14
  world.broadphase.useBoundingBoxes=true
  const maple=new Material(), resin=new Material(), urethane=new Material(), rubber=new Material()
  world.addContactMaterial(new ContactMaterial(maple,resin,{friction:.31,restitution:.035}))
  world.addContactMaterial(new ContactMaterial(resin,resin,{friction:.13,restitution:.46}))
  world.addContactMaterial(new ContactMaterial(urethane,resin,{friction:.055,restitution:.12}))
  world.addContactMaterial(new ContactMaterial(maple,urethane,{friction:.12,restitution:.02}))
  for(const material of [resin,urethane])
    world.addContactMaterial(new ContactMaterial(rubber,material,{friction:.38,restitution:.16}))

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
    const b=p.body=new Body({mass:1.55,material:resin,position:new Vec3(p.x,.246,p.z),linearDamping:.34,angularDamping:.57,sleepTimeLimit:.38})
    b.addShape(new Cylinder(.093,.068,.094,10),new Vec3(0,-.198,0))
    for(const [y,r] of [[-.091,.125],[.018,.083],[.12,.048],[.224,.08]])
      b.addShape(new Sphere(r),new Vec3(0,y,0))
    world.addBody(b)
    b.addEventListener('collide',e=>{
      const force=Math.abs(e.contact.getImpactVelocityAlongNormal())
      if(force>1.2)hit(force)
    })
  }
  const ball=new Body({mass,material:urethane,shape:new Sphere(.185),position:new Vec3(x,.185,13.45),linearFactor:new Vec3(1,0,1),
    velocity:new Vec3(side,0,speed),angularVelocity:new Vec3(speed/.185,0,-side/.185)})
  world.addBody(ball)
  // A cluster of compound pin contacts can drain the forward momentum
  // repeatedly in one step. Preserve rolling carry, including on light balls.
  const carry=speed*mass/(mass+1.55*5)
  const dt=1/240
  return ()=>{
    const start=ball.position.z
    world.step(dt)
    if(ball.world){
      const v=ball.velocity
      if(v.z<carry){
        v.z=carry
        ball.position.z=start+carry*dt
      }
      // Keep lateral deflection from glancing blows but no vertical launches.
      v.y=0
      ball.angularVelocity.set(v.z/.185,0,-v.x/.185)
    }
    // Absorb the shot at the pit curtain instead of firing the ball back.
    if(ball.position.z>15.8&&ball.world){
      world.removeBody(ball)
      ball.position.y=-1
    }
    if(railHit&&ball.position.z<13.63&&Math.abs(ball.position.x)>.81){
      const sign=Math.sign(ball.position.x)
      ball.position.x=.81*sign
      ball.velocity.x=-sign*Math.abs(ball.velocity.x)
      railHit(sign)
    }
    for(const p of pins){
      const {position,quaternion,velocity,angularVelocity}=p.body
      // Compound contacts can add several impulses in one solver step.
      // Dissipate excess energy but allow a short hop and fast lateral spin.
      if(velocity.y>1.8)velocity.y=1.8
      const speed=velocity.length()
      if(speed>8)velocity.scale(8/speed,velocity)
      const spin=angularVelocity.length()
      if(spin>29)angularVelocity.scale(29/spin,angularVelocity)
      if(p.body.world&&(position.y<-.29||position.z>15.97)){
        world.removeBody(p.body)
        position.y=-1
      }
      p.axis=quaternion.vmult(up)
      p.x=position.x;p.z=position.z;p.height=position.y
      p.down=p.axis.y<.7||position.y<.16||Math.abs(p.x)>1||p.z>15.6||p.z<10.25
    }
    return ball.position
  }
}
