// Game modes set how many pins stand in each of the ten frames. A mode with
// `single` gives one throw per frame and simply adds up the pins.
const triangle=rows=>rows*(rows+1)/2
export const modes=[
 {name:'Classic',about:'Ten pins in every frame.',pins:()=>10},
 {name:'Pin Pile-Up',about:'One more row each frame, from 10 pins up to 91. One throw per frame, and every pin counts one point.',single:true,pins:frame=>triangle(frame+3)},
 {name:'Mega Rack',about:'105 pins on a giant lane. One throw per frame, and every pin counts one point.',single:true,pins:()=>triangle(14)}
]
// Running totals. A strike adds the next two rolls and a spare the next one,
// however many pins those frames hold. Unfinished frames are blank.
export function scores(fs,mode){
 let n=0,all=fs.flat(),idx=0
 if(mode.single)return fs.map(f=>f.length?n+=f[0]:'')
 return fs.map((f,i)=>{
 const full=mode.pins(i+1),count=i===9?f.length:f[0]===full||f[0]+f[1]===full?3:2
 let a=all.slice(idx,idx+count);idx+=f.length
 if(a.length<count||i===9&&(f.length<2||f[0]+f[1]>=full&&f.length<3))return ''
 n+=a.reduce((s,x)=>s+x,0);return n
 })
}
export function perfect(mode){
 return scores(Array.from({length:10},(_,i)=>Array(i===9&&!mode.single?3:1).fill(mode.pins(i+1))),mode).at(-1)
}
