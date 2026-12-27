import {World, Vec3, Body, Sphere, Cylinder, Box, Material, ContactMaterial} from 'cannon-es'

const up = new Vec3(0,1,0)
export function impact(pins,x,side,speed,hit,railHit) {
  const world = new World({gravity:new Vec3(0,-15,0),allowSleep:true})
  world.solver.iterations=14
  const maple=new Material(), resin=new Material()
  world.addContactMaterial(new ContactMaterial(maple,resin,{friction:.34,restitution:.08}))
  world.addContactMaterial(new ContactMaterial(resin,resin,{friction:.14,restitution:.6}))
  const deck=new Body({material:maple,shape:new Box(new Vec3(1.06,.1,3)),position:new Vec3(0,-.1,13.25)})
  world.addBody(deck)
  for(const p of pins){
    const b=p.body=new Body({mass:1.55,material:resin,position:new Vec3(p.x,.246,p.z),angularDamping:.28})
    b.addShape(new Cylinder(.093,.068,.094,10),new Vec3(0,-.198,0))
    for(const [y,r] of [[-.091,.125],[.018,.083],[.12,.048],[.224,.08]])
      b.addShape(new Sphere(r),new Vec3(0,y,0))
    world.addBody(b)
    b.addEventListener('collide',e=>{
      const force=Math.abs(e.contact.getImpactVelocityAlongNormal())
      if(force>1.2)hit(force)
    })
  }
  const ball=new Body({mass:6.6,material:resin,shape:new Sphere(.185),position:new Vec3(x,.186,13.45),
    velocity:new Vec3(side,0,speed),angularVelocity:new Vec3(speed/.185,0,-side/.185)})
  world.addBody(ball)
  return ()=>{
    world.step(1/240)
    if(railHit&&ball.position.z<13.63&&Math.abs(ball.position.x)>.81){
      const sign=Math.sign(ball.position.x)
      ball.position.x=.81*sign
      ball.velocity.x=-sign*Math.abs(ball.velocity.x)
      railHit(sign)
    }
    for(const p of pins){
      const {position,quaternion}=p.body
      p.axis=quaternion.vmult(up)
      p.x=position.x;p.z=position.z;p.height=position.y
      p.down=p.axis.y<.7||position.y<.16||Math.abs(p.x)>1.06||p.z>16.25||p.z<10.25
    }
    return ball.position
  }
}
