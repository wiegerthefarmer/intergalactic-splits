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
