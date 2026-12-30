// The Intergalactic Splits sign, bent out of glass tubes. Its tubes are drawn once, under
// `tubing` in template.html, and `darkSign` there is the whole sign without power.
// This lays the light of each tube over the glass, so they can come on in turn.
import {blend} from './letters.js'
const $=s=>document.querySelector(s)
// The color of the gas, the color of its bright middle, and how many seconds after
// the switch a tube starts to flicker.
export const gas={
 Frame:['#ff7d0a','#ffe0a6',0],Intergalactic:['#ff125f','#ffc4d8',.12],Ball:['#ff7d0a','#ffe0a6',.5],Ring:['#b04bff','#efd6ff',.56],
 Splits:['#00b4ff','#d8f8ff',.62],Pin:['#8fb8ff','#ffffff',.92],Stripes:['#ff1208','#ff9a80',1]
}
// Until the last tube burns steadily, in milliseconds.
export const warmUp=1250
// Both words on one line, for the top of the screen and over the front door of the
// alley: a tube, where it goes and its size.
export const row=[['Intergalactic',6,96,1.45],['Ball',487,15,.58],['Ring',487,15,.58],['Splits',527,16,1],['Pin',716,2,.93],['Stripes',716,2,.93]],rowSize=[894,134]

const use=(name,at,kind,what='tube')=>`<use href="#${what}${name}" transform="${at}" class="${kind}"/>`
// Hangs the sign in `el`, on its board or on one line.
export function hangSign(el,flat=false){
 const list=flat?row.map(([name,x,y,size])=>[name,`translate(${x} ${y}) scale(${size})`])
   :[...document.querySelectorAll('#darkSign .tubeGlass')].map(u=>[u.getAttribute('href').slice(5),u.getAttribute('transform')??''])
 const box=`viewBox="0 0 ${flat?rowSize.join(' '):'420 282'}"`,all=(...kinds)=>kinds.map(kind=>list.map(([name,at])=>use(name,at,kind)).join('')).join('')
 const lit=(kind,draw)=>list.map(([name,at])=>{
   const [color,core,after]=gas[name]
   return `<svg ${box} class="tubeLit ${kind}" style="--gas:${color};--mid:${blend(color,core,.6)};--core:${core};--after:${after}s;animation-delay:${after}s">${draw(name,at)}</svg>`
 }).join('')
 el.classList.add('tubes');el.classList.toggle('flat',flat)
 // All the light around the tubes lies under all the tubes, so none of them takes on the color of its neighbor.
 el.innerHTML=`<svg ${box}>${flat?all('tubeGlass','tubeHollow'):'<use href="#darkSign"/>'}</svg>`
   +lit('tubeGlow',(name,at)=>(flat?'':`<g transform="translate(5 9)">${use(name,at,'tubeCast')}</g>`)+use(name,at,'tubeBody'))
   +lit('',(name,at)=>['tubeBody','tubeMid','tubeCore'].map(kind=>use(name,at,kind)).join(''))
}
// The bends of a tube as lists of points, one for each piece of glass, with how `thick` it
// is. It knows the commands that `tubing` uses: M, H, V, L, C and Z.
export function bends(name,fine=6){
 return [...$('#tube'+name).querySelectorAll('path')].flatMap(p=>trace(p.getAttribute('d'),fine).map(line=>Object.assign(line,{thick:+p.closest('.bent').style.getPropertyValue('--w')})))
}
export function trace(d,fine=6){
 const pieces=[];let at,line
 const go=(x,y)=>{
   const [a,b]=at,n=Math.max(1,Math.round(Math.hypot(x-a,y-b)/fine))
   for(let i=1;i<=n;i++)line.push([a+(x-a)*i/n,b+(y-b)*i/n])
   at=[x,y]
 }
 for(const [,kind,rest] of d.matchAll(/([MHVLCZ])([^A-Z]*)/g)){
   const v=(rest.match(/-?[\d.]+/g)??[]).map(Number)
   if(kind==='M'){at=[v[0],v[1]];pieces.push(line=[at])}
   else if(kind==='H')go(v[0],at[1])
   else if(kind==='V')go(at[0],v[0])
   else if(kind==='L')for(let i=0;i<v.length;i+=2)go(v[i],v[i+1])
   else if(kind==='Z'){if(Math.hypot(line[0][0]-at[0],line[0][1]-at[1])>.5)go(...line[0])}
   else for(let i=0;i<v.length;i+=6){
     const [ax,ay]=at,[bx,by,cx,cy,x,y]=v.slice(i,i+6),n=Math.max(4,Math.round((Math.hypot(bx-ax,by-ay)+Math.hypot(cx-bx,cy-by)+Math.hypot(x-cx,y-cy))/fine))
     for(let k=1;k<=n;k++){const t=k/n,s=1-t,[p,q,r,o]=[s*s*s,3*s*s*t,3*s*t*t,t*t*t];line.push([p*ax+q*bx+r*cx+o*x,p*ay+q*by+r*cy+o*y])}
     at=[x,y]
   }
 }
 return pieces
}
