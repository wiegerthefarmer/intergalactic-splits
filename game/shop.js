// Furniture for the pro shop, used in the lobby and behind the customizer.
import * as T from 'three'
import {Reflector} from 'three/examples/jsm/objects/Reflector.js'

const cube=new T.BoxGeometry(),bulbGeo=new T.SphereGeometry(.035,12,8)
const paint=(color,extra)=>new T.MeshPhongMaterial({color,shininess:30,...extra})
const slab=(parent,mat,x,y,z,w,h,d)=>{const m=new T.Mesh(cube,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m}
const cream=paint(0xf6ead2),sole=paint(0xfff8e8),oak=paint(0xa8693a)
const leathers=[0xd62839,0x2456c9,0x1f8a5a,0xf0b429,0x7a3fb0,0xf3f0e8].map(c=>paint(c))
// Cubbyholes of rental shoes, facing +z, with the middle of the floor at 0.
export function shoeShelf(columns=7,rows=3){
 const g=new T.Group(),w=columns*.6
 for(let r=0;r<rows;r++){
   slab(g,oak,0,1.3+r*.55,0,w+.04,.05,.42)
   for(let k=0;k<columns;k++)for(const s of [-1,1]){
     const x=(k-(columns-1)/2)*.6+s*.1,y=1.4+r*.55
     slab(g,leathers[(k*2+r)%6],x,y,.06,.12,.1,.24);slab(g,cream,x,y+.07,.01,.11,.08,.12);slab(g,sole,x,y-.055,.06,.13,.025,.26)
   }
 }
 for(let k=0;k<=columns;k++)slab(g,oak,(k-columns/2)*.6,1.3+(rows-1)*.275,0,.04,.05+(rows-1)*.55,.42)
 return g
}
// A dressing mirror with bulbs around it, facing +z, standing on the floor.
export function mirror(w=1.3,h=2.5,size=512){
 const g=new T.Group(),face=new T.PlaneGeometry(w,h)
 // Size 0 is plain silver, for places where a real reflection costs too much.
 const glass=!size?new T.Mesh(face,paint(0x8d93ad,{shininess:140,emissive:0x2a2d40})):new Reflector(face,{color:0xd4d0dc,textureWidth:size,textureHeight:Math.round(size*h/w),clipBias:.002,multisample:0})
 glass.position.set(0,h/2+.22,.05);g.add(glass)
 // Drawing the room a second time is only worth it for somebody close by.
 if(size&&glass.onBeforeRender){const draw=glass.onBeforeRender;let drawn=false;g.userData.near=true;glass.onBeforeRender=(...a)=>{if(!drawn||g.userData.near){drawn=true;draw.apply(glass,a)}}}
 slab(g,paint(0x5d1522,{shininess:70}),0,h/2+.22,-.01,w+.3,h+.3,.09)
 const lit=new T.MeshBasicMaterial({color:0xffe7a8}),bulb=(x,y)=>{const b=new T.Mesh(bulbGeo,lit);b.position.set(x,y,.07);g.add(b)}
 const across=Math.round(w/.26),up=Math.round(h/.26)
 for(let i=0;i<=across;i++)bulb(-w/2-.075+(w+.15)*i/across,h+.295)
 for(let i=0;i<up;i++)for(const s of [-1,1])bulb(s*(w/2+.075),.145+(h+.15)*i/up)
 return g
}
// The corner of the shop that a bowler stands in while changing.
export function fittingRoom(){
 const g=new T.Group()
 const boards=document.createElement('canvas');boards.width=256;boards.height=256
 const c=boards.getContext('2d')
 for(let i=0;i<8;i++){c.fillStyle=['#a8693a','#9d6034','#b27342','#a46537'][i*3%4];c.fillRect(i*32,0,32,256);c.fillStyle='#4a2614';c.fillRect(i*32,0,1.5,256);c.fillRect(i*32,(i*97)%256,32,1.5)}
 const map=new T.CanvasTexture(boards);map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(14,14)
 const floor=new T.Mesh(new T.PlaneGeometry(28,28),new T.MeshPhongMaterial({map,shininess:60}));floor.rotation.x=-Math.PI/2;floor.position.y=-.125;g.add(floor)
 slab(g,paint(0x6d2233),0,2.4,-2.35,14,5.2,.1);slab(g,oak,0,.4,-2.27,14,1.05,.06);slab(g,paint(0x5d3420),0,.96,-2.25,14,.08,.1)
 slab(g,new T.MeshBasicMaterial({color:0xff50ae}),0,3.35,-2.28,14,.05,.03)
 // What the mirror sees behind the customer.
 g.add(new T.Mesh(new T.CylinderGeometry(13,13,24,40,1,true),new T.MeshBasicMaterial({color:0x4a2350,side:T.BackSide})))
 const shelf=shoeShelf(5);shelf.position.set(-1.95,-.12,-2.02);g.add(shelf)
 const glass=mirror(1.25,2.45,640);glass.position.set(1.02,-.12,-1.35);glass.rotation.y=-.42;g.add(glass)
 return g
}
