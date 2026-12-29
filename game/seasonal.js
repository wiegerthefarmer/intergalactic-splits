// The moves that go with the costumes of the month: three routines for each, like
// the ones on sale in dances.js.
import {sides,outward} from './limbs.js'
import {sin,cos,PI,mix,wave,squat,arm,hip,leg,curl,shout,hang,from,arch,other,hop,fists,kneel} from './poses.js'

// The moment that makes the picture of each.
export const posed={Blizzard:.95,Bullseye:.95,'Lucky jig':.28,'Puddle jump':.42,'Waggle dance':.3,Sunrise:1.45,'Lift-off':.99,'Feeding time':.42,'Big parade':.45,'Bat flight':.55,'Turkey trot':.3,'Jingle hop':.32}
const turnFeet=(f,yaw,wide=0)=>{for(const side of sides){const o=outward(side)*(f.stance+wide);Object.assign(f.feet[side],{x:o*cos(yaw),z:-o*sin(yaw),yaw})}}
const flat=f=>{for(const side of sides)curl(f,side,.08)}
export const seasonal={
 Blizzard:[
  // Gathers the cold low down, then throws it open to both sides.
  (f,t)=>{
    const low=arch(t,0,1),open=from(t,.6,.85),shake=.03*sin(t*46)*arch(t,.2,.75)
    squat(f,.16+.42*low*(1-open),.18);f.bone.chest.rotation.set(.42*low*(1-open)-.16*open,shake,0);f.bone.head.rotation.set(.2*low*(1-open)-.2*open,.12*sin(t*3)*open,0)
    for(const side of sides){arm(f,side,mix(1.15,.25,open),mix(-.3,1.95+.08*sin(t*9),open),mix(1.6,.12,open));curl(f,side,mix(1.1,.08,open))}
    shout(f,open*.8)
  },
  // Slides from side to side as if the floor were ice.
  (f,t)=>{
    const s=sin(t*PI*1.4),lean=cos(t*PI*1.4),go=.17*s
    squat(f,.3+.08*Math.abs(lean),.16);f.bone.hips.position.x=go;f.bone.hips.rotation.set(.1,.32*lean,-.1*lean)
    for(const side of sides){const k=Math.max(0,-outward(side)*s);Object.assign(f.feet[side],{x:f.feet[side].x+go,z:-.16*k,y:.07*k,pitch:.5*k});arm(f,side,.55*outward(side)*lean,.75+.3*s*outward(side),.3)}
    flat(f);f.bone.chest.rotation.set(.12,-.3*lean,.1*s);f.bone.head.rotation.set(0,.25*lean,-.08*s);shout(f,.25)
  },
  // Freezes solid with a shiver, then breaks free.
  (f,t)=>{
    const ice=from(t,.1,.3)*(1-from(t,1.38,1.46)),free=from(t,1.42,1.6),cold=sin(t*62)*.022*ice*from(t,.5,1.3)
    squat(f,.18+.1*ice,.12+.12*free);hop(f,.16*arch(t,1.42,1.8))
    f.bone.chest.rotation.set(.08*ice-.12*free,cold*2,cold);f.bone.head.rotation.set(-.12*free,.4*ice+cold,.18*ice)
    arm(f,'R',mix(.2,mix(1.9,.2,free),Math.max(ice,free))+cold,mix(.2,mix(.2,2.2,free),Math.max(ice,free)),mix(.3,mix(.9,.1,free),Math.max(ice,free)));arm(f,'L',mix(.2,.75,ice)*(1-free)+cold,mix(.3,.6,ice)+1.6*free,mix(.3,1.5,ice)*(1-free))
    flat(f);shout(f,Math.max(.35*ice,free))
  }],
 Bullseye:[
  // Draws a bow, holds it, and lets the arrow go.
  (f,t)=>{
    const up=from(t,.05,.35),pull=from(t,.35,.9)*(1-from(t,1.04,1.1)),shot=arch(t,1.04,1.6)
    squat(f,.2+.08*pull,.26);f.bone.hips.rotation.y=-.75*up;turnFeet(f,-.45*up,.12)
    f.bone.chest.rotation.set(-.05-.05*shot,-.3*up,.03);f.bone.head.rotation.set(-.04,1.0*up,-.1*pull)
    arm(f,'L',.5*up,mix(.2,1.5,up)+.06*shot,.05);curl(f,'L',1.1)
    arm(f,'R',mix(.2,1.35,up),mix(.2,mix(-.55,1.05,pull),up)+.5*shot,mix(.3,mix(.5,2.05,pull),up));curl(f,'R',mix(.6,1.3,pull))
    shout(f,.7*shot)
  },
  // Both hands draw one big heart in the air, and it beats.
  (f,t)=>{
    const k=from(t,.1,.7),beat=Math.max(0,sin(t*2*PI*1.9))**4*from(t,.75,.85)
    squat(f,.14+.1*beat,.12);f.bone.hips.position.x=.05*sin(t*PI*2)
    for(const side of sides){arm(f,side,mix(1.3,.35,k),mix(-.35,2.15,k)+.12*beat,mix(.6,1.45,k),-.3*k);curl(f,side,.6)}
    f.bone.chest.rotation.set(-.06*k,0,.07*sin(t*PI*2));f.bone.chest.scale.setScalar(1+.035*beat);f.bone.head.rotation.set(-.08,0,.16*sin(t*PI*2));shout(f,.3+.4*beat)
  },
  // On one knee with a hand on the heart, then a kiss for the crowd.
  (f,t)=>{
    const down=from(t,.05,.4)*(1-from(t,1.82,2.15)),kiss=arch(t,.7,1.15),blow=from(t,1.05,1.35)*(1-from(t,1.8,2.1))
    squat(f,.12+.72*down,.14);f.bone.chest.rotation.set(-.05,-.22*down,0)
    f.feet.R.z=-.2*down;f.feet.R.pitch=.75*down
    arm(f,'L',.75*down+.1,-.15*down+.1,1.75*down+.2,-.6*down);curl(f,'L',.12)
    arm(f,'R',mix(.2,mix(1.35,1.45,blow),down),mix(.2,mix(-.12,.55,blow),down),mix(.2,mix(2.2,.15,blow),down));curl(f,'R',.15)
    f.bone.head.rotation.set(.08*kiss-.1*blow,.22*down,.1*down);shout(f,.4*blow)
  }],
 'Lucky jig':[
  // Straight back, hands on the hips, and the feet do all the work.
  (f,t)=>{
    const b=t*3.64,n=Math.floor(b),u=b-n,side=n%2?'L':'R',k=sin(u*PI)
    squat(f,.1,.02);hop(f,.075*k,.6);leg(f,side,.95*k,.1,1.55*k,-.45*k)
    for(const q of sides)hip(f,q);fists(f);f.bone.hips.rotation.y=.16*outward(side)*k;f.bone.chest.rotation.set(-.07,-.12*outward(side)*k,0);f.bone.head.rotation.set(-.06,.18*outward(side)*k,.05*outward(side)*k);shout(f,.25)
  },
  // A jump with the heels clicked together, first to one side and then the other.
  (f,t)=>{
    const n=Math.floor(t/1.1),u=t-n*1.1,s=n%2?1:-1,load=arch(u,0,.34),fly=arch(u,.3,.82),land=arch(u,.8,1.08),click=Math.max(0,sin(Math.min(1,fly*1.2)*PI/2))
    squat(f,.14+.45*load+.3*land,.1);f.bone.hips.position.y+=.36*fly;f.bone.hips.position.x=s*.1*sin(Math.min(1,u/1.1)*PI);f.bone.hips.rotation.z=-s*.3*fly
    if(fly>.03)for(const side of sides){const out=outward(side)===s?.75:-.3;leg(f,side,.12*click,out*click,.7*click,.3*click)}
    for(const side of sides){arm(f,side,.2,outward(side)===s?mix(.5,1.1,fly):mix(.5,2.6,fly),.25);curl(f,side,.2)}
    f.bone.head.rotation.set(-.05,0,s*.2*fly);shout(f,fly)
  },
  // Tips the hat, bows, and flicks a coin in the air.
  (f,t)=>{
    const tip=from(t,.05,.32)*(1-from(t,.9,1.1)),bow=arch(t,.25,1.05),flick=arch(t,1.15,1.5),watch=from(t,1.25,1.4)*(1-from(t,1.95,2.15))
    squat(f,.12+.12*bow,.1);f.feet.L.z=.13*bow;f.bone.hips.rotation.x=.22*bow;f.bone.chest.rotation.set(.42*bow-.06*watch,0,0);f.bone.head.rotation.set(-.12*bow-.36*watch,.1*watch,0)
    arm(f,'R',mix(.15,1.9,tip),mix(.15,.35,tip),mix(.3,1.75,tip));curl(f,'R',.5)
    arm(f,'L',mix(.1,-.25,bow)+mix(0,1.15,watch)+.3*flick,.25+.25*bow,mix(.3,1.45,watch)-.4*flick);curl(f,'L',mix(.4,.9,watch));shout(f,.5*watch)
  }],
 'Puddle jump':[
  // Two feet, one puddle.
  (f,t)=>{
    const u=t%1.1,load=arch(u,0,.36),fly=arch(u,.26,.74),land=from(u,.72,.78)*(1-from(u,.84,1.08))
    squat(f,.12+.55*load*(1-Math.min(1,fly*4))+.5*land,.12+.14*land);f.bone.hips.position.y+=.32*fly
    if(fly>.02)for(const side of sides)leg(f,side,1.15*fly,.2,1.75*fly,-.1)
    for(const side of sides){arm(f,side,mix(-.5*load,.4,fly)+.2,.25+1.5*fly+1.1*land,.25+.3*fly);curl(f,side,.15)}
    f.bone.chest.rotation.x=.28*load+.18*land;f.bone.head.rotation.x=.18*fly+.12*land;shout(f,Math.max(fly,land))
  },
  // An umbrella on the shoulder, a turn, and a foot kicked out to the side.
  (f,t)=>{
    const a=from(t,.55,1.55)*2*PI,kick=arch(t,.05,.55)+arch(t,1.6,2.15),side=t<1?'L':'R',s=outward(side)
    squat(f,.16,.08);f.bone.hips.rotation.y=a;turnFeet(f,a);for(const q of sides)f.feet[q].pitch=.45*arch(t,.55,1.55)
    if(kick>.02){f.bone.hips.position.x=-s*.09*kick;leg(f,side,.15*kick,.62*kick,.15*kick,.1*kick)}
    arm(f,'R',1.05,.18,1.75);curl(f,'R',1.35);arm(f,'L',.1,.7+.7*kick,.25);curl(f,'L',.12)
    f.bone.chest.rotation.set(-.08,0,s*.12*kick);f.bone.head.rotation.set(-.12,0,-s*.18*kick);shout(f,.45)
  },
  // Shakes off the rain, from the head down to one foot.
  (f,t)=>{
    const top=arch(t,.05,.95),body=arch(t,.45,1.5),foot=arch(t,1.35,2.15),q=sin(t*30)
    squat(f,.2+.12*body,.16);f.bone.head.rotation.set(.12*top,.42*q*top,.12*q*top);f.bone.chest.rotation.set(.16*body,.3*sin(t*30-1)*body,0);f.bone.hips.rotation.y=.12*sin(t*30-2)*body
    if(foot>.02){f.bone.hips.position.x=-.08*foot;leg(f,'L',.65*foot,.25*foot,.75*foot+.18*q*foot,.2*q*foot)}
    for(const side of sides){arm(f,side,.3+.12*q*body,.45+.45*body+.35*foot,.6*(1-foot));curl(f,side,.1)}shout(f,.3*body)
  }],
 'Waggle dance':[
  // The hips say where the flowers are.
  (f,t)=>{
    const q=sin(t*23),turn=.55*sin(t*PI/1.1)
    squat(f,.27,.12);f.bone.hips.rotation.set(.14,turn+.3*q,.1*q);f.bone.hips.position.x=.045*q;turnFeet(f,turn)
    f.bone.chest.rotation.set(.12,-.34*q,-.08*q);f.bone.head.rotation.set(-.12,-.05*q,0)
    for(const side of sides){arm(f,side,-.35,.75+.12*sin(t*40+(side==='R'?0:PI)),.55);curl(f,side,.1)}shout(f,.25)
  },
  // Buzzes up off the floor in a small figure of eight.
  (f,t)=>{
    const k=from(t,.1,.45)*(1-from(t,1.75,2.1)),a=t*PI*2/1.1
    squat(f,.3*arch(t,0,.35)+.25*arch(t,1.95,2.2)+.08,.1);f.bone.hips.position.y+=k*(.34+.05*sin(a*2));f.bone.hips.position.x=.17*sin(a)*k;f.bone.hips.rotation.set(.35*k,.25*cos(a)*k,-.2*cos(a)*k)
    if(k>.02)for(const side of sides)leg(f,side,.35*k,.14,.95*k+.12*sin(t*9+(side==='R'?0:PI))*k,.6*k)
    for(const side of sides){arm(f,side,.1,1.3+.28*sin(t*44)*k,.35);curl(f,side,.05)}f.bone.head.rotation.x=-.3*k;shout(f,.35*k)
  },
  // Sees a target, turns around, and stings it.
  (f,t)=>{
    const aim=arch(t,.05,.75),turn=from(t,.55,.95)*(1-from(t,1.75,2.15)),jab=arch(t,1.0,1.22)+arch(t,1.3,1.52)
    squat(f,.18+.25*turn,.16);f.bone.hips.rotation.set(.22*jab+.2*turn,PI*.86*turn,0);turnFeet(f,PI*.86*turn);f.bone.hips.position.z=.12*jab*turn
    f.bone.chest.rotation.set(.22*turn,.3*turn,0);f.bone.head.rotation.set(-.12*turn,.95*turn,.1*aim)
    arm(f,'R',mix(.4,1.45,aim),.1,.25+.5*turn);curl(f,'R',.9);arm(f,'L',.35,.3+.4*turn,1.2);fists(f);shout(f,.2+.7*jab)
  }],
 Sunrise:[
  // Curled up small at dawn, wide open at noon.
  (f,t)=>{
    const up=from(t,.35,1.3),glow=from(t,1.2,1.5)
    squat(f,.12+.78*from(t,0,.25)*(1-up),.14+.1*up);f.bone.chest.rotation.set(mix(.62*from(t,0,.25),-.16,up),0,0);f.bone.head.rotation.set(mix(.4*from(t,0,.25),-.24,up),0,0)
    for(const side of sides){arm(f,side,mix(1.0,.12,up),mix(-.1,2.35-.5*glow+.1*sin(t*7)*glow,up),mix(1.4,.06,up));curl(f,side,mix(1,.05,up))}shout(f,.75*up)
  },
  // Walks round in its own light, one arm high and one arm low.
  (f,t)=>{
    const a=t/2.2*2*PI,step=t*4
    squat(f,.16,.05);f.bone.hips.rotation.y=a;turnFeet(f,a)
    for(const side of sides){const k=Math.max(0,sin(step*PI+(side==='R'?0:PI)));f.feet[side].y=.1*k;f.feet[side].pitch=.4*k}
    arm(f,'R',.15,2.45+.12*sin(t*6),.15);arm(f,'L',.15,.85-.12*sin(t*6),.2);flat(f);f.bone.chest.rotation.set(-.1,0,.16);f.bone.head.rotation.set(-.18,-.3,.05);shout(f,.4)
  },
  // Shades the eyes, looks far both ways, and points out the horizon.
  (f,t)=>{
    const look=from(t,.05,.3)*(1-from(t,1.3,1.5)),way=sin(t*PI*1.3)*look,show=from(t,1.42,1.62)
    squat(f,.15+.1*show,.14+.12*show);f.bone.hips.rotation.y=.2*way-.3*show;f.bone.chest.rotation.set(-.04,.32*way,0);f.bone.head.rotation.set(-.05,.5*way+.4*show,0)
    arm(f,'R',mix(.2,1.85,look)*(1-show)+.3*show,mix(.2,.62,look)+1.3*show,mix(.2,1.9,look)*(1-show));curl(f,'R',.1);if(show<.5)hip(f,'L');else arm(f,'L',.3,2.1*show,.1);shout(f,.9*show)
  }],
 'Lift-off':[
  // Three, two, one, and up. The landing takes both knees.
  (f,t)=>{
    const load=from(t,.05,.7)*(1-from(t,.86,.98)),rumble=.018*sin(t*58)*from(t,.35,.8)*(1-from(t,.95,1.1)),fly=arch(t,.9,1.86),k=Math.min(1,fly*3),land=arch(t,1.82,2.16)
    fists(f);squat(f,.14+.55*load+.45*land,.1);f.bone.hips.position.y+=.72*fly**.8;f.bone.hips.position.x=rumble
    if(k>.02)for(const side of sides)leg(f,side,.02,.05,.1*k,.75*k)
    f.bone.chest.rotation.set(.32*load-.1*k+.2*land,rumble*2,0);f.bone.head.rotation.set(.15*load-.38*k,0,0)
    arm(f,'R',mix(.35+.4*load,3.0,k),.12,mix(1.3,.03,k));arm(f,'L',mix(.35,.05,k),.22,mix(1.3,.15,k));shout(f,k)
  },
  // Sparks go off one after the other: left, right, up, and all at once.
  (f,t)=>{
    const u=t/.55,n=Math.floor(u),k=from(u-n,0,.22)*(1-from(u-n,.72,1)),all=n===3
    squat(f,.24-.12*k,.2);hop(f,all?.24*arch(u-n,.02,.62):.03*k,.5)
    for(const side of sides){const on=all||n===2||(side==='L')===(n===0);arm(f,side,n===2?.35:.12,on?mix(.35,n===2?2.85:1.65+(all?.5:0),k):.35,on?mix(1.7,.05,k):1.6);curl(f,side,on?mix(1.4,.04,k):1.3)}
    const s=n===0?1:n===1?-1:0;f.bone.chest.rotation.set(-.12*k*(n>1),.28*s*k,-.1*s*k);f.bone.head.rotation.set(n>1?-.3*k:0,.55*s*k,0);shout(f,k)
  },
  // A salute, and then a slow turn to follow it across the sky.
  (f,t)=>{
    const up=from(t,.05,.26)*(1-from(t,.9,1.08)),point=from(t,1,1.25),a=mix(-.55,.6,from(t,1.15,2.1))*point
    squat(f,.07,.0+.12*point);f.bone.hips.rotation.y=.35*a;f.bone.chest.rotation.set(-.08-.1*point,.35*a,0);f.bone.head.rotation.set(-.05-.34*point,.55*a,0)
    arm(f,'R',mix(mix(.05,1.6,up),2.45,point),mix(mix(.08,.95,up),.35,point),mix(mix(.05,2.15,up),.05,point));curl(f,'R',mix(.05,.7,point));arm(f,'L',.05,.08+.3*point,.1);shout(f,.6*point)
  }],
 'Feeding time':[
  // Two long jaws, snapping to the left and to the right.
  (f,t)=>{
    const n=Math.floor(t/.55),u=t/.55-n,open=arch(u,0,.62),s=n%2?1:-1,snapAt=from(u,.5,.64)
    squat(f,.26+.1*snapAt,.26);f.bone.hips.rotation.y=.3*s;f.bone.hips.position.z=.07*snapAt;f.bone.chest.rotation.set(.1+.1*snapAt,.22*s,0);f.bone.head.rotation.set(-.1*open,.1*s,.06*s)
    arm(f,'R',1.45+1.0*open,-.32,.1);arm(f,'L',1.45-.7*open,-.32,.1);flat(f);shout(f,.2+.8*open)
  },
  // A fin above the head, circling.
  (f,t)=>{
    const a=t/2.2*2*PI,sway=sin(t*7)
    squat(f,.52,.1);f.bone.hips.rotation.set(.25,a+.14*sway,0);turnFeet(f,a);for(const side of sides)f.feet[side].y=.05*Math.max(0,sin(t*14+(side==='R'?0:PI)))
    for(const side of sides){arm(f,side,.55,2.62,.55);curl(f,side,.06)}f.bone.chest.rotation.set(.22,-.16*sway,.07*sway);f.bone.head.rotation.set(-.32,.12*sway,0);shout(f,.15)
  },
  // Up out of the water with everything open, and down again.
  (f,t)=>{
    const low=from(t,0,.35)*(1-from(t,.56,.76)),fly=arch(t,.7,1.4)*(1-from(t,0,.35)*(1-from(t,.56,.76))),k=Math.min(1,fly*2),land=arch(t,1.36,1.8),full=from(t,1.65,1.85)
    squat(f,.14+.75*low+.4*land,.16);f.bone.hips.position.y+=.45*fly;f.bone.hips.rotation.z=.35*k;if(k>.02)for(const side of sides)leg(f,side,-.15*k,.12,.75*k,.8*k)
    f.bone.chest.rotation.set(.45*low-.25*k+.15*land,.06*sin(t*20)*low,.12*k);f.bone.head.rotation.set(.1*low-.3*k,.3*sin(t*5)*low,0)
    if(full>.05){arm(f,'R',.5*full,-.1,1.35*full,-.4);arm(f,'L',.5*full,-.1,1.35*full,-.4)}else for(const side of sides)arm(f,side,mix(.7*low,1.2,k),.3+1.0*k,.8*low+.1);for(const side of sides)curl(f,side,.15);shout(f,Math.max(k,.3*full))
  }],
 'Big parade':[
  // High knees and a baton that never stops.
  (f,t)=>{
    const b=t*3.64,s=sin(b*PI)
    squat(f,.06+.05*(1-Math.abs(s)),.02);const side=s>0?'R':'L',k=Math.abs(s);leg(f,side,1.42*k,.03,1.5*k,.15*k)
    f.bone.chest.rotation.set(-.14,.08*s,0);f.bone.head.rotation.set(-.1,0,.04*s);arm(f,'R',mix(1.35,2.5,wave(b/2)),.42,mix(1.45,.25,wave(b/2)));curl(f,'R',1.4);arm(f,'L',.5*s,.16,.25);curl(f,'L',1.2);shout(f,.3)
  },
  // Throws the baton, spins under it and catches it.
  (f,t)=>{
    const load=arch(t,0,.42),toss=from(t,.3,.46),spin=from(t,.5,1.3),a=spin*2*PI,catchIt=from(t,1.45,1.6),air=toss*(1-from(t,1.3,1.5))
    squat(f,.12+.35*load+.25*arch(t,1.42,1.9),.1);f.bone.hips.rotation.y=a;turnFeet(f,a);for(const q of sides)f.feet[q].pitch=.6*arch(t,.5,1.3)
    arm(f,'R',mix(.9*load+.3,2.85,Math.max(toss,catchIt))*(1-.75*arch(t,.5,1.3)),.2,mix(1.1,.1,Math.max(toss,catchIt))+.9*arch(t,.5,1.3));curl(f,'R',mix(1.3,.1,air))
    arm(f,'L',.3+.6*arch(t,.5,1.3),.35+.9*catchIt,1.4*arch(t,.5,1.3)+.2);f.bone.head.rotation.set(-.4*air,0,0);f.bone.chest.rotation.x=.2*load-.12*catchIt;shout(f,Math.max(.3*air,catchIt))
  },
  // The big bass drum: a wide swing for each side of it.
  (f,t)=>{
    const b=t/.55,n=Math.floor(b),u=b-n,side=n%2?'L':'R',s=outward(side),hit=from(u,.18,.36)*(1-from(u,.6,1)),back=arch(u,-.2,.36)
    fists(f);squat(f,.16+.1*hit,.2);f.bone.chest.rotation.set(-.12+.08*hit,-s*.3*hit+s*.25*back,-s*.05*hit);f.bone.head.rotation.set(-.05+.12*hit,0,s*.1*hit)
    for(const q of sides){const on=q===side;arm(f,q,on?mix(.9,.85,hit):.7,on?mix(.55+.95*back,.12,hit):.75,on?mix(.7,1.35,hit):.85,on?-.5*hit:0)}f.feet[side].pitch=.35*back;shout(f,.5*hit)
  }],
 'Bat flight':[
  // The cape opens and two slow beats lift him off the floor.
  (f,t)=>{
    const b=t/1.1,u=b%1,up=wave(u),k=from(t,.05,.3)*(1-from(t,1.95,2.2)),rise=arch(u,.35,1.05)
    squat(f,.12+.34*(1-rise)*k*up,.12);f.bone.hips.position.y+=.27*rise*k;if(rise*k>.03)for(const side of sides)leg(f,side,-.1*rise,.08,.5*rise*k,.65*rise*k)
    for(const side of sides){arm(f,side,.1,mix(.3,mix(.85,2.35,up),k),.2+.3*up);curl(f,side,.35)}f.bone.chest.rotation.set(.16*up-.12*rise,0,0);f.bone.head.rotation.set(-.12+.2*up,0,0);shout(f,.55*rise)
  },
  // Hides behind the cape, looks left and right over it, and jumps out.
  (f,t)=>{
    const hide=from(t,.05,.35)*(1-from(t,1.4,1.52)),out=from(t,1.42,1.6),peek=sin((t-.4)*PI*2)*hide*from(t,.4,.6)
    squat(f,.14+.34*hide,.14+.14*out);hop(f,.16*arch(t,1.42,1.78));f.bone.hips.rotation.y=-.35*hide;f.bone.chest.rotation.set(.18*hide-.15*out,0,0);f.bone.head.rotation.set(.05*hide-.08*out,.35*hide+.4*peek,0)
    arm(f,'L',1.5*hide+.2,-.55*hide+1.75*out,1.15*hide+.25,-.2*hide);arm(f,'R',.35*hide+.2,.4+1.55*out,1.1*hide+.25);for(const side of sides)curl(f,side,mix(1.2,.45,out));shout(f,out)
  },
  // A very old, very deep bow.
  (f,t)=>{
    const bow=arch(t,.3,1.5),wide=from(t,.05,.35),end=from(t,1.5,1.75)
    squat(f,.1+.2*bow,.08);f.feet.R.z=-.17*wide;f.bone.hips.rotation.x=.35*bow;f.bone.chest.rotation.set(.5*bow-.1*end,-.12*wide,0);f.bone.head.rotation.set(.12*bow-.16*end,.12*wide,0)
    hang(f,'R',mix(.1,1.15,bow)*(1-end)+.2*end,mix(.2,-.2,bow)*(1-end)+1.9*end,mix(.3,1.25,bow)*(1-end)+.1);arm(f,'L',-.2*wide,1.35*wide+.2*end,.15);for(const side of sides)curl(f,side,.2);shout(f,.55*end)
  }],
 'Turkey trot':[
  // Elbows out, and the neck goes first.
  (f,t)=>{
    const b=t*2.73,s=sin(b*PI),peck=wave(b)
    squat(f,.36,.1);f.bone.hips.rotation.set(.2,.18*s,-.08*s);f.bone.hips.position.x=.05*s
    for(const side of sides){const k=Math.max(0,outward(side)*-s);Object.assign(f.feet[side],{y:.17*k,z:.12*k,pitch:.5*k});f.bone['arm'+side].rotation.set(.35,0,outward(side)*(1.0+.35*peck));f.bone['elbow'+side].rotation.set(-.5,0,-outward(side)*2.0);curl(f,side,1.2)}
    f.bone.chest.rotation.set(.16,-.2*s,.05*s);f.bone.head.rotation.set(mix(-.24,.24,peck),0,0);f.bone.head.position.z+=.075*peck*f.headSize;shout(f,.6*(1-peck))
  },
  // Pecks up a kernel, then another, then looks up to see who saw it.
  (f,t)=>{
    const p=arch(t,.1,.7)+arch(t,.7,1.3),up=from(t,1.35,1.5),look=sin((t-1.5)*PI*3)*up
    squat(f,.24+.3*p,.16);f.bone.hips.rotation.x=.42*p;f.bone.chest.rotation.set(.55*p-.1*up,0,0);f.bone.head.rotation.set(.3*p-.1*up,.55*look,.1*look)
    for(const side of sides){f.bone['arm'+side].rotation.set(.3+.25*p,0,outward(side)*(.8+.45*p));f.bone['elbow'+side].rotation.set(-.4,0,-outward(side)*1.9);curl(f,side,1.2)}shout(f,.5*up)
  },
  // Three strikes on the fingers, and a strut for each.
  (f,t)=>{
    const n=Math.min(2,Math.floor(t/.6)),u=t/.6-n,k=from(u,0,.3),end=from(t,1.75,1.95),bob=wave(t/.6)
    squat(f,.14+.16*bob*(1-end),.16);hop(f,.12*arch(t,1.75,2.08));f.bone.hips.rotation.y=.25*(n-1)*(1-end);f.bone.chest.rotation.set(-.08,.12*(n-1),0);f.bone.head.rotation.set(-.08,-.2*(n-1),.05*sin(t*9))
    arm(f,'R',mix(1.0+.55*k,.25,end),mix(.45,2.4,end),mix(1.65-.5*k,.1,end));curl(f,'R',mix(1.35-.35*n,.1,end));if(end<.5)hip(f,'L');else arm(f,'L',.25,2.4*end,.1);curl(f,'L',.3);shout(f,Math.max(.35*k,end))
  }],
 'Jingle hop':[
  // Shakes the bells high and low while hopping from foot to foot.
  (f,t)=>{
    const b=t*3.64,n=Math.floor(b),u=b-n,s=n%2?1:-1,k=sin(u*PI),q=.12*sin(t*50),high=Math.floor(n/2)%2===0
    squat(f,.17-.06*k,.06);hop(f,.1*k,.5);f.bone.hips.position.x=s*.07*k;leg(f,n%2?'R':'L',.35*k,.3*k,.8*k)
    fists(f);for(const side of sides)arm(f,side,(high?2.2:.75)+q,.35,high?.55:1.2);f.bone.chest.rotation.set(-.06,0,-s*.1*k);f.bone.head.rotation.set(-.06,0,s*.15*k);shout(f,.45)
  },
  // The tree turns so that everyone can see all of it.
  (f,t)=>{
    const a=from(t,.1,1.7)*2*PI,end=from(t,1.65,1.88),twinkle=sin(t*18)
    squat(f,.1+.12*arch(t,1.62,2),.02);f.bone.hips.rotation.y=a;turnFeet(f,a);for(const side of sides){f.feet[side].y=.045*Math.max(0,sin(t*16+(side==='R'?0:PI)))*(1-end);arm(f,side,.1,.95+.06*twinkle+.95*end,.1);curl(f,side,.05)}
    f.bone.head.rotation.set(-.1-.1*end,0,.07*sin(t*5)*(1-end));shout(f,Math.max(.2,end))
  },
  // Unwraps a present, and it is just what they wanted.
  (f,t)=>{
    const n=t*4.2,rip=arch(t,.15,1.25),pull=Math.abs(sin(n*PI))*rip,wow=from(t,1.25,1.42)
    squat(f,.2+.1*rip-.06*wow,.14);hop(f,.17*arch(t,1.3,1.62)+.1*arch(t,1.7,1.98))
    for(const side of sides){arm(f,side,mix(1.0,2.35,wow),mix(.05+.5*pull,.45,wow),mix(1.45,.35,wow),-.3*(1-wow));curl(f,side,mix(1.1,.1,wow))}
    f.bone.chest.rotation.set(.16*rip-.12*wow,.12*sin(n*PI)*rip,0);f.bone.head.rotation.set(.3*rip-.2*wow,0,.1*sin(t*8)*wow);shout(f,Math.max(.2*rip,wow))
  }]
}
