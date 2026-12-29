// Small tools for painting patterns in code.
export const tau=Math.PI*2
export const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t)
export const step=(a,b,v)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
export function hash(x,y,z){
 let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0
 n=Math.imul(n^n>>>13,1103515245)
 return ((n^n>>>16)>>>0)/4294967296
}
export function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),s=t=>t*t*(3-2*t),u=s(x-i),v=s(y-j),w=s(z-k)
 const line=(b,c)=>{const p=hash(i,j+b,k+c);return p+(hash(i+1,j+b,k+c)-p)*u}
 const plane=c=>{const p=line(0,c);return p+(line(1,c)-p)*v}
 const p=plane(0);return p+(plane(1)-p)*w
}
export function cloud(x,y,z){
 let sum=0
 for(let i=0,a=.5,f=1;i<4;i++,a/=2,f*=2.03)sum+=a*noise(x*f+i*7,y*f+i*3,z*f)
 return sum
}
