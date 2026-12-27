import {Solver, Vec3} from 'cannon-es'

// Cannon's own solver compares friction impulses with a force limit, which
// makes friction 1/dt times too strong and stops a sliding pin on first touch.
// This one solves impulses directly, with friction bounded by the normal
// impulse, so momentum is conserved between the ball and the pins.
const slop=.002,pushOut=.12,restingSpeed=.35
const n=new Vec3(),tmp=new Vec3(),spun=new Vec3()

function relativeVelocity({bi,bj,ri,rj},out){
  bj.angularVelocity.cross(rj,out)
  out.vadd(bj.velocity,out)
  bi.angularVelocity.cross(ri,tmp)
  out.vsub(tmp,out)
  return out.vsub(bi.velocity,out)
}
// linearFactor keeps the ball on the lane; fixed bodies have no inverse mass.
function response(body,arm,axis){
  const f=body.linearFactor
  arm.cross(axis,tmp)
  body.invInertiaWorld.vmult(tmp,spun)
  return body.invMass*(f.x*axis.x**2+f.y*axis.y**2+f.z*axis.z**2)+tmp.dot(spun)
}
function push(body,arm,axis,impulse){
  if(!body.invMass)return
  const f=body.linearFactor,v=body.velocity,k=impulse*body.invMass
  v.x+=k*f.x*axis.x;v.y+=k*f.y*axis.y;v.z+=k*f.z*axis.z
  arm.cross(axis,tmp)
  body.invInertiaWorld.vmult(tmp,spun)
  body.angularVelocity.addScaledVector(impulse,spun,body.angularVelocity)
}

export class ContactSolver extends Solver {
  constructor(surface,iterations=12){
    super()
    this.surface=surface
    this.iterations=iterations
  }
  solve(dt,world){
    const g=world.gravity.y*dt,rel=new Vec3()
    // Resting contacts must cancel this step's gravity before it is applied.
    for(const b of world.bodies)if(b.invMass&&b.sleepState!==2)b.velocity.y+=g*b.linearFactor.y
    const contacts=this.equations.filter(c=>c.enabled&&c.ni).map(c=>{
      const {bi,bj,ri,rj}=c
      const normal=c.ni.clone(),t=new Vec3(),u=new Vec3()
      normal.tangents(t,u)
      const {friction,restitution}=this.surface(bi.material,bj.material)
      relativeVelocity(c,rel)
      const closing=rel.dot(normal)
      bj.position.vadd(rj,n);n.vsub(bi.position,n);n.vsub(ri,n)
      const depth=-n.dot(normal)
      const mass=axis=>{
        const k=response(bi,ri,axis)+response(bj,rj,axis)
        return k>1e-9?1/k:0
      }
      return {bi,bj,ri,rj,normal,t,u,friction,
        target:Math.max(closing<-restingSpeed?-restitution*closing:0,Math.min(1,pushOut*Math.max(0,depth-slop)/dt)),
        mn:mass(normal),mt:mass(t),mu:mass(u),pn:0,pt:0,pu:0}
    })
    for(let i=0;i<this.iterations;i++)for(const c of contacts){
      const {bi,bj,ri,rj,normal,t,u}=c
      relativeVelocity(c,rel)
      const pn=Math.max(0,c.pn+(c.target-rel.dot(normal))*c.mn),dn=pn-c.pn
      c.pn=pn
      push(bj,rj,normal,dn);push(bi,ri,normal,-dn)
      relativeVelocity(c,rel)
      let pt=c.pt-rel.dot(t)*c.mt,pu=c.pu-rel.dot(u)*c.mu
      const size=Math.hypot(pt,pu),limit=c.friction*c.pn
      if(size>limit){pt*=limit/size;pu*=limit/size}
      push(bj,rj,t,pt-c.pt);push(bi,ri,t,c.pt-pt)
      push(bj,rj,u,pu-c.pu);push(bi,ri,u,c.pu-pu)
      c.pt=pt;c.pu=pu
    }
    // Cannon applies gravity itself when it integrates the velocities.
    for(const b of world.bodies)if(b.invMass&&b.sleepState!==2)b.velocity.y-=g*b.linearFactor.y
    return this.iterations
  }
}
