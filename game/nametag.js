// A name that floats above someone and always faces the camera.
import * as T from 'three'
export function tagFor(name){
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),font='64px bar, sans-serif'
 c.font=font
 const w=canvas.width=Math.ceil(c.measureText(name).width)+64;canvas.height=96
 c.fillStyle='#100d29d9';c.beginPath();c.roundRect(0,0,w,96,48);c.fill()
 c.font=font;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#fff';c.fillText(name,w/2,51)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 const tag=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 tag.scale.set(.34*w/96,.34,1)
 return tag
}
// The gold badge over the name of someone with an open challenge. It hangs on the
// tag, so it goes wherever that goes.
let badge
function badgeMaterial(){
 if(badge)return badge
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');canvas.width=canvas.height=128
 c.translate(64,64);c.beginPath()
 for(let i=0;i<24;i++){const a=i*Math.PI/12,r=i%2?49:62;c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}
 c.closePath();c.fillStyle='#ffb62e';c.fill();c.lineWidth=4;c.strokeStyle='#fff3cf';c.stroke()
 c.fillStyle='#2a0a18';c.beginPath();c.arc(0,0,40,0,7);c.fill()
 c.font='italic 46px race, sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#ffd45a';c.fillText('VS',-2,3)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
 return badge=new T.SpriteMaterial({map,transparent:true,depthWrite:false})
}
export function challenge(tag,on){
 let mark=tag.userData.mark
 if(on&&!mark){mark=tag.userData.mark=new T.Sprite(badgeMaterial());tag.add(mark)}
 if(!mark)return
 mark.visible=!!on
 // The tag is stretched to fit the name, and the badge is not.
 mark.scale.set(.52/tag.scale.x,.52/tag.scale.y,1);mark.position.y=.47/tag.scale.y
}
