// The Neon Lanes sign, bent out of glass tubes. Its tubes are drawn once, under
// `tubing` in template.html, and `darkSign` there is the whole sign without power.
// This lays the light of each tube over the glass, so they can come on in turn.
const $=s=>document.querySelector(s)
// The color of the gas, the color of its bright middle, and how many seconds after
// the switch a tube starts to flicker.
export const gas={
 Frame:['#ff9d1c','#fff3d6',0],Neon:['#ff2470','#ffe9f0',.12],Ball:['#ff9d1c','#fff3d6',.5],
 Lanes:['#12cfff','#eafcff',.62],Pin:['#12cfff','#eafcff',.92],Stripes:['#ff2470','#ffe9f0',1]
}
// Until the last tube burns steadily, in milliseconds.
export const warmUp=1250
// Both words on one line, for the top of the screen and over the front door of the
// alley: a tube, where it goes and its slant in degrees.
export const row=[['Neon',28,6,-10],['Ball',28,6,-10],['Lanes',306,18,-6]],rowSize=[660,124]

const use=(name,at,kind)=>`<use href="#tube${name}" transform="${at}" class="${kind}"/>`
// Hangs the sign in `el`, on its board or on one line.
export function hangSign(el,flat=false){
 const list=flat?row.map(([name,x,y,slant])=>[name,`translate(${x} ${y}) skewX(${slant})`])
   :[...document.querySelectorAll('#darkSign .tubeGlass')].map(u=>[u.getAttribute('href').slice(5),u.getAttribute('transform')??''])
 const box=`viewBox="0 0 ${flat?rowSize.join(' '):'420 282'}"`
 el.classList.add('tubes');el.classList.toggle('flat',flat)
 el.innerHTML=`<svg ${box}>${flat?list.map(([name,at])=>use(name,at,'tubeGlass')).join(''):'<use href="#darkSign"/>'}</svg>`+list.map(([name,at])=>{
   const [color,core,after]=gas[name]
   return `<svg ${box} class=tubeLit style="--gas:${color};--core:${core};animation-delay:${after}s">${use(name,at,'tubeBody')}${use(name,at,'tubeCore')}</svg>`
 }).join('')
}
// The bends of a tube as lists of points, one for each piece of glass. It knows the
// commands that `tubing` uses: M, H, V, L, C and Z.
export function bends(name,fine=6){
 return [...$('#tube'+name).querySelectorAll('path')].flatMap(p=>trace(p.getAttribute('d'),fine))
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
