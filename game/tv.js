// Some TV browsers only offer a 2D canvas. Render just the bowler at a
// bounded resolution using the same joint animation and mesh as the alley.
import {Vector3} from 'three'
import {figure} from './figure.js'
import {act,approachPose,heldBall} from './moves.js'

const size=360
function portrait(player){
 const f=figure(player.look,{hand:player.hand,detail:.45})
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=size
 const ctx=canvas.getContext('2d'),image=ctx.createImageData(size,size),pixels=image.data
 const depth=new Float32Array(size*size),point=new Vector3()
 const scale=size/Math.max(2.9,f.height+.65)
 // The bowler, and whatever hangs from them.
 const layers=[f.mesh,...f.solids].map(mesh=>{const {index,attributes:{position,color}}=mesh.geometry;return {mesh,faces:index.array,position,vertices:new Float32Array(position.count*3),colors:Uint8ClampedArray.from(color.array,c=>255*Math.pow(c,1/2.2))}})
 // Orthographic projection. Interpolate depth across each triangle so hands
 // can cross the face, and hair and accessories turn with the player.
 function render(move,t,delivery,lean){
   if(delivery)approachPose(f,delivery)
   else act(f,move,t,{hand:player.hand,lean})
   f.step?.(0);const facing=delivery?-1:1
   f.group.updateMatrixWorld(true)
   pixels.fill(0);depth.fill(-Infinity)
   for(const {mesh,faces,position,vertices,colors} of layers){
     for(let i=0;i<position.count;i++){
       mesh.getVertexPosition(i,point)
       vertices[3*i]=size*.5+scale*point.x*facing
       vertices[3*i+1]=size*.94-scale*point.y
       vertices[3*i+2]=scale*point.z*facing
     }
     for(let i=0;i<faces.length;i+=3){
       const a=faces[i]*3,b=faces[i+1]*3,c=faces[i+2]*3
       const x=vertices[a],y=vertices[a+1],z=vertices[a+2]
       const u=vertices[b]-x,v=vertices[b+1]-y,w=vertices[b+2]-z
       const p=vertices[c]-x,q=vertices[c+1]-y,r=vertices[c+2]-z
       const area=u*q-v*p
       if(Math.abs(area)<.01)continue
       const left=Math.max(0,Math.ceil(x+Math.min(0,u,p))),right=Math.min(size-1,x+Math.max(0,u,p))
       const top=Math.max(0,Math.ceil(y+Math.min(0,v,q))),bottom=Math.min(size-1,y+Math.max(0,v,q))
       const dx=(w*q-v*r)/area,dy=(u*r-w*p)/area
       const light=.62+.52*Math.max(0,(1+.4*dx+.55*dy)/Math.sqrt(1+dx*dx+dy*dy))
       for(let row=top;row<=bottom;row++)for(let col=left;col<=right;col++){
         const j=((col-x)*q-(row-y)*p)/area,k=((row-y)*u-(col-x)*v)/area
         if(j<0||k<0||j+k>1)continue
         const index=row*size+col,d=z+w*j+r*k
         if(d<depth[index])continue
         depth[index]=d
         for(let channel=0;channel<3;channel++)pixels[4*index+channel]=colors[a+channel]*light
         pixels[4*index+3]=255
       }
     }
   }
   ctx.putImageData(image,0,0)
 }
 return {player,canvas,render,f,scale,dispose:f.dispose}
}

let current
function actor(player){
 if(current?.player!==player){
   current?.dispose()
   current=portrait(player)
 }
 return current
}
export function fromBehind(ctx,width,height,player,orb,delivery){
 const {hand,granny,follow,offset,t}=delivery
 const model=actor(player),{f,scale}=model
 model.render(null,t,delivery);model.move=null
 const span=Math.min(width*.72,height*.74),unit=scale*span/size
 const x=width/2+(offset-(granny?0:hand*f.reach))*unit
 const y=height*(.94-.07*Math.min(1,follow/.52))
 const at=heldBall(f,hand,granny,new Vector3())
 const radius=unit*.185
 const ball=()=>ctx.drawImage(orb,x-at.x*unit-radius,y-Math.max(.185,at.y)*unit-radius,radius*2,radius*2)
 if(at.z>0)ball()
 ctx.drawImage(model.canvas,x-span*.5,y-span*.94,span,span)
 if(at.z<=0)ball()
}
// The bowler's reaction in the corner while the ball rolls.
export function cutIn(ctx,{x,y,w,h},player,{mood,t,lean}){
 const model=actor(player),span=h*1.12
 model.render(mood??'idle',t,null,lean);model.move=null
 ctx.save()
 ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip()
 const back=ctx.createLinearGradient(0,y,0,y+h)
 back.addColorStop(0,'#160d38');back.addColorStop(1,'#7a2bb0')
 ctx.fillStyle=back;ctx.fillRect(x,y,w,h)
 ctx.drawImage(model.canvas,x+(w-span)/2,y+h*.04,span,span)
 ctx.restore()
}
export function onStage(ctx,width,height,player,{move,t}){
 const current=actor(player)
 const frame=Math.floor(t*18)
 if(current.frame!==frame||current.move!==move){
   current.render(move,t);current.frame=frame;current.move=move
 }
 const span=Math.min(width,height*.78)
 ctx.save()
 ctx.fillStyle='#08041bc9';ctx.fillRect(0,0,width,height)
 ctx.translate(width/2,height*.46)
 const halo=ctx.createRadialGradient(0,0,0,0,0,span*.58)
 halo.addColorStop(0,'#ae35ffbb');halo.addColorStop(1,'#6a1ad000')
 ctx.fillStyle=halo;ctx.fillRect(-span,-span,2*span,2*span)
 ctx.beginPath();ctx.ellipse(0,span*.44,span*.31,span*.04,0,0,2*Math.PI)
 ctx.fillStyle='#170d34';ctx.fill();ctx.strokeStyle='#54fff1';ctx.lineWidth=3;ctx.stroke()
 ctx.drawImage(current.canvas,-span/2,-span/2,span,span)
 ctx.restore()
}
