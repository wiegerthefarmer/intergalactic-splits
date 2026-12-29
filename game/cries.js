// The noises the stranger bowlers make: a roar, a croak, gumballs in a glass globe.
// All of them are worked out here, so there is nothing to download.
const {sin,PI,max,min,exp,random}=Math,tau=2*PI
const rand=(a,b)=>a+random()*(b-a),clamp=v=>max(0,min(1,v)),smooth=(p,a,b)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)}
// Up from 0 to a and down again from b to 1.
const swell=(p,a,b)=>smooth(p,0,a)*(1-smooth(p,b,1))
// Who makes which noise for a throw, for joy and for grief, and how loud.
export const cries={
 Dinosaur:{joy:['roar',.62],miss:['grumble',.5]},
 Dragon:{joy:['fire',.6],miss:['smoke',.5]},
 Ghost:{throw:['hum',.22],joy:['boo',.34],miss:['moan',.32]},
 Frog:{joy:['ribbit',.5],miss:['croak',.42]},
 Octopus:{joy:['claps',.5],miss:['squelch',.4]},
 Mummy:{joy:['unwind',.5],miss:['groan',.4]},
 Fishbowl:{joy:['splash',.45],miss:['blub',.45]},
 'Gumball machine':{throw:['rattle',.34],joy:['jackpot',.5],miss:['plunk',.5]}
}
export function noises(rate){
 const empty=seconds=>new Float32Array(Math.ceil(seconds*rate))
 // Even out the level, so that the numbers above mean the same for every noise.
 const level=out=>{let top=0;for(const v of out)top=max(top,Math.abs(v));if(top)for(let i=0;i<out.length;i++)out[i]*=.9/top;return out}
 const add=(out,more,at=0,k=1)=>{const from=Math.floor(at*rate);for(let i=0;i<more.length&&from+i<out.length;i++)out[from+i]+=more[i]*k;return out}
 // A buzz from the throat through a mouth. `mouth` lists what rings in it: the
 // pitch, how wide and how strong. `rough` makes it growl and `air` adds breath.
 function throat(seconds,{pitch,loud,mouth,rough=()=>0,air=.1,growl=27}){
   const out=empty(seconds),rings=mouth.map(([f,width,k])=>({f,width,k,low:0,mid:0}));let turn=0,shake=0
   for(let i=0;i<out.length;i++){
     const p=i/out.length,t=i/rate;turn=(turn+pitch(p)*(1+.012*sin(t*31))/rate)%1;shake=(shake+growl*(1+.35*sin(t*7.3)+.2*sin(t*17.1))/rate)%1
     const buzz=(1-2*turn)*(turn<.06?turn/.06:1)*(1-rough(p)*(.5+.5*sin(shake*tau))),from=buzz+rand(-air,air)*2;let sum=0
     for(const r of rings){const w=2*sin(PI*min(.16,(typeof r.f==='function'?r.f(p):r.f)/rate));r.low+=w*r.mid;r.mid+=w*(from-r.low-r.width*r.mid);sum+=r.mid*r.k}
     out[i]=sum*loud(p)
   }
   return level(out)
 }
 // Hiss through one narrow band.
 function hiss(seconds,width,band,loud){
   const out=empty(seconds);let low=0,mid=0
   for(let i=0;i<out.length;i++){const p=i/out.length,w=2*sin(PI*min(.16,band(p)/rate));low+=w*mid;mid+=w*(rand(-1,1)-low-width*mid);out[i]=mid*loud(p)}
   return level(out)
 }
 // A pure tone that slides.
 function tone(seconds,pitch,loud){const out=empty(seconds);let turn=0;for(let i=0;i<out.length;i++){const p=i/out.length;turn+=pitch(p)/rate;out[i]=(sin(turn*tau)+.14*sin(turn*2*tau)+.05*sin(turn*3*tau))*loud(p)}return level(out)}
 const knock=(f,long)=>tone(long*6,()=>f,p=>exp(-p*6)*smooth(p,0,.01))
 const bubble=(f,long)=>tone(long,p=>f*(1+1.1*p*p),p=>swell(p,.12,.55))
 const several=(seconds,list)=>{const out=empty(seconds);for(const [at,sound,k] of list)add(out,sound,at,k);return level(out)}
 // Hard candy knocking about in glass.
 const candy=(seconds,n,dense)=>several(seconds,Array.from({length:n},(_,i)=>{const p=(i+random()*.8)/n;return [p*seconds*.9,knock(rand(1500,3600),rand(.004,.011)),dense(p)*rand(.3,1)]}))
 const croaked=(f,long)=>throat(long,{pitch:p=>f*(1+.25*p),loud:p=>swell(p,.08,.7),mouth:[[p=>480+620*p,.3,1],[1500,.3,.5]],rough:()=>.95,growl:44,air:.05})
 return {
   roar:()=>throat(1.75,{pitch:p=>78+64*swell(p,.22,.4)-22*p,loud:p=>swell(p,.1,.55),mouth:[[p=>300+420*swell(p,.25,.45),.42,1],[p=>900+420*swell(p,.2,.5),.5,.7],[2500,.6,.35]],rough:p=>.55+.3*p,growl:31,air:.42}),
   grumble:()=>throat(.95,{pitch:p=>74-26*p,loud:p=>swell(p,.15,.45),mouth:[[260,.4,1],[640,.5,.35]],rough:()=>.75,growl:19,air:.2}),
   fire(){const flicker=p=>.72+.28*sin(p*83+2.2*sin(p*37));return add(hiss(1.5,.75,p=>420+900*swell(p,.18,.5),p=>swell(p,.09,.5)*flicker(p)),hiss(1.5,1.1,()=>150,p=>swell(p,.12,.55)*flicker(p+.3)),0,.6)},
   smoke:()=>several(1.1,[[0,hiss(.34,.5,p=>900-300*p,p=>swell(p,.18,.3)),1],[.5,hiss(.42,.5,p=>760-280*p,p=>swell(p,.18,.3)),.75]]),
   hum:()=>tone(1.5,p=>190+230*smooth(p,.15,.9)+7*sin(p*52),p=>swell(p,.3,.7)*(.8+.2*sin(p*52))),
   boo:()=>tone(1.7,p=>330+330*swell(p,.4,.62)+(10+8*p)*sin(p*58),p=>swell(p,.16,.62)),
   moan:()=>tone(1.3,p=>420-190*smooth(p,.1,.9)+9*sin(p*42),p=>swell(p,.2,.55)),
   ribbit:()=>several(1.35,[[0,croaked(150,.17),.8],[.2,croaked(205,.26),1],[.72,croaked(150,.17),.8],[.92,croaked(215,.28),1]]),
   croak:()=>croaked(105,.55),
   claps(){return several(1.25,range(15).map(i=>[i*.074+rand(0,.022),hiss(rand(.05,.08),.5,()=>rand(950,1500),p=>exp(-p*5)),rand(.45,1)]))},
   squelch:()=>hiss(.42,.22,p=>320+900*p*p+130*sin(p*41),p=>swell(p,.2,.5)*(.6+.4*sin(p*74))),
   unwind(){return add(hiss(1.1,.8,p=>1500+900*sin(p*9),p=>swell(p,.08,.6)*(.45+.55*max(0,sin(p*61+3*sin(p*8))))),throat(1.1,{pitch:p=>118+70*swell(p,.4,.6),loud:p=>swell(p,.2,.6),mouth:[[p=>360+260*p,.3,1],[1050,.4,.35]],air:.06}),0,.8)},
   groan:()=>throat(1.15,{pitch:p=>132-48*p,loud:p=>swell(p,.18,.5),mouth:[[380,.28,1],[950,.4,.3]],air:.08,rough:()=>.2}),
   splash(){return several(1.4,[[0,hiss(.5,.7,p=>1900-1100*p,p=>smooth(p,0,.04)*exp(-p*4)),.7],...range(13).map(i=>[.12+i*.088+rand(0,.04),bubble(rand(420,1050),rand(.05,.1)),rand(.35,.9)])])},
   blub:()=>several(.75,[[0,bubble(230,.16),1],[.24,bubble(190,.18),.9],[.5,bubble(150,.22),.8]]),
   rattle:()=>candy(1.25,46,p=>.35+.65*swell(p,.4,.75)),
   jackpot(){return add(candy(1.3,70,p=>1-.55*p),several(1.3,[[.05,knock(1568,.09),1],[.17,knock(2093,.12),1]]),0,.5)},
   plunk:()=>several(.8,[[0,knock(1750,.02),1],[.16,knock(1900,.016),.6],[.27,knock(2050,.013),.4],[.35,knock(2150,.011),.25]])
 }
}
const range=n=>Array.from({length:n},(_,i)=>i)
