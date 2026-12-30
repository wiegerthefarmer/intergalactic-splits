// The same look gets the same finish on the approach, watching and on other lanes.
import {ease,sin,PI} from './poses.js'
import {outward} from './limbs.js'

const kinds={
 Cat:'sleepy',Robot:'mechanical',Alien:'elastic',Skeleton:'loose',Yeti:'heavy',
 Pumpkin:'clumsy',Pin:'cocky',Octopus:'elegant',Dinosaur:'animal',Dragon:'fierce',
 Frog:'springy',Mummy:'controlled',Ghost:'floaty',Fishbowl:'nervous','Gumball machine':'clumsy'
}
// Keep each local's delivery when they change clothes. The second value
// sets the height of the balancing arm, the third the lean into the slide.
const locals={
 Maya:['elegant',.32,-.08], James:['controlled',-.38,.04],
 Priya:['springy',.22,.08], Marcus:['heavy',-.28,.09],
 Sophie:['cocky',.44,-.12], Daniel:['controlled',.12,-.09],
 Grace:['controlled',-.55,.12], Walter:['sleepy',-.42,.07],
 Rosa:['whip',.38,.09], Theo:['loose',.27,-.1],
 Nina:['elastic',.42,-.09], Ivy:['elegant',-.42,.1],
 Frankie:['clumsy',-.2,.06], Penny:['nervous',.14,.08],
 Leon:['loose',-.46,.12], Gia:['floaty',.23,-.1],
 June:['heavy',.26,-.08], Kofi:['fierce',-.24,.11],
 Bea:['whip',-.35,-.08]
}
const personal=look=>['Man','Woman'].includes(look.kind)?locals[look.from]:null
export function signature(look){
 const {kind,mood,build,hair}=look
 if(kinds[kind])return kinds[kind]
 if(personal(look))return personal(look)[0]
 if(mood==='Fierce')return build==='Stout'?'fierce':'whip'
 if(mood==='Cool')return build==='Small'?'controlled':'cocky'
 if(mood==='Goofy')return 'elastic'
 if(mood==='Sleepy')return 'sleepy'
 if(build==='Strong'||build==='Stout')return 'heavy'
 if(build==='Small')return 'springy'
 if(hair==='Afro')return 'loose'
 return 'elegant'
}

// Speed bias, final arm height, torso pitch, outward sweep, elbow fold,
// wrist flick. Angles are in radians. Positive speed brings the peak forward.
const styles={
 heavy:      [-.32,.78,.18,.14,.12,.08],
 springy:    [.56,.96,-.08,.14,.12,.24],
 whip:       [.82,.83,.05,.08,.35,.48],
 elegant:    [-.12,1,-.07,.32,.04,.18],
 clumsy:     [.32,.76,.13,.28,.18,.26],
 controlled: [.24,.93,0,.02,0,.04],
 loose:      [.08,.73,.06,.27,.44,.38],
 elastic:    [.65,.91,-.04,.21,.26,.35],
 fierce:     [.72,.99,.14,.04,.08,.32],
 floaty:     [-.52,1,-.1,.22,.08,.12],
 sleepy:     [-.42,.76,.21,.1,.32,.05],
 cocky:      [.4,.94,-.12,.23,.3,.42],
 nervous:    [.25,.86,.08,.09,.2,.16],
 mechanical: [.5,.9,0,.06,.35,0],
 animal:     [.48,.78,.2,.33,.24,.22]
}
export function followPose(f,finish,recover=0){
 const type=signature(f.look),[speed,height,pitch,sweep,fold,flick]=styles[type]
 const u=Math.max(0,Math.min(1,finish)),hold=1-recover
 const t=u+speed*u*(1-u),rise=1.4*t*(1-t)**2+ease(t)
 const late=ease((u-.36)/.64),pulse=sin(PI*u)
 const [,balance=0,lean=0]=personal(f.look)??[]
 let after=rise+(height-1)*late,tilt=0,lift=0,drift=0
 // Rise, give back some momentum, then settle without a snap at either end.
 const rebound=ease((u-.4)/.23)*(1-ease((u-.63)/.37))
 switch(type){
   case 'mechanical':after=.52*ease(u/.32)+.38*ease((u-.46)/.32);break
   case 'springy':
     after+=.16*pulse*pulse-.36*rebound
     // Compress the planted knee on the second beat.
     lift=f.look.kind==='Frog'?-.105*rebound:0
     break
   case 'floaty':
     if(f.look.kind==='Ghost'){
       // Move the whole sheet in an arc. The hem follows the shoulders.
       lift=.24*pulse*pulse+.08*late
       drift=.16*pulse*sin(2*PI*u)
       tilt=.22*pulse*sin(2*PI*u)-.1*late
     }
     break
   case 'elastic':after+=.15*pulse*sin(3*PI*u);break
   case 'whip':
     after+=.24*pulse*pulse-.37*rebound
     tilt=-.16*rebound
     break
   case 'clumsy':tilt=.26*pulse*sin(2*PI*u);break
   case 'nervous':tilt=.08*pulse*sin(8*PI*u);break
   case 'loose':tilt=.15*pulse;break
 }
 return {after:Math.min(1.04,after),pitch:pitch*late*hold,tilt:(tilt+lean*late)*hold,
   balance:balance*ease(u/.85)*hold,lift:lift*hold,drift:drift*hold,
   sweep:(personal(f.look)?Math.max(.27,sweep):sweep)*ease(u/.8)*hold,fold:fold*late*hold,flick:flick*sin(PI*ease((u-.22)/.78))*hold}
}

// Apply after the delivery-specific arm poses, before the spine and IK solve.
export function accent({bone},pose,side){
 const {pitch,tilt,sweep,fold,flick}=pose,s=side?outward(side):1
 bone.hips.position.y+=pose.lift
 bone.hips.position.x+=s*pose.drift
 bone.chest.rotation.x+=pitch
 bone.head.rotation.x-=pitch*.65
 bone.chest.rotation.z+=s*tilt
 bone.head.rotation.z-=s*tilt*.6
 for(const arm of ['R','L']){
   const lead=!side||arm===side
   bone['arm'+arm].rotateZ(outward(arm)*(lead?sweep:pose.balance-sweep*.7))
   if(lead){
     bone['elbow'+arm].rotation.x-=fold
     bone['wrist'+arm].rotation.x-=flick
   }
 }
}

// Final slide, knee compression, cross behind, toe lift and time to sweep.
// Distances are fractions of leg length so the short builds keep their footing.
const stances={
 heavy:      [.32,.10,.40,0,.83],
 springy:    [.36,.075,.54,.24,.58],
 whip:       [.42,.09,.67,.16,.48],
 elegant:    [.39,.06,.58,.065,.78],
 clumsy:     [.33,.08,.49,.13,.87],
 controlled: [.35,.05,.50,.01,.61],
 loose:      [.40,.07,.68,.21,.82],
 elastic:    [.36,.08,.57,.18,.68],
 fierce:     [.39,.09,.60,.08,.52],
 floaty:     [.36,.04,.53,.12,.98],
 sleepy:     [.31,.075,.41,0,.96],
 cocky:      [.38,.065,.56,.02,.72],
 nervous:    [.32,.06,.45,.04,.55],
 mechanical: [.34,.055,.48,0,.42],
 animal:     [.34,.105,.46,.025,.66]
}
export function slide(f,s,finish){
 const type=signature(f.look)
 const [stride,depth,cross,kick,time]=stances[type]
 const leg=f.hip-.15,sweep=ease(finish/time),settle=ease((finish-time)/(1-time))
 const bounce=type==='springy'?ease((finish-.5)/.17)*(1-ease((finish-.67)/.33)):0
 const reach=cross-.34
 return {
   front:{x:-s*.035,z:leg*stride,yaw:0},
   trail:{x:-s*(f.stance*.6+leg*(.34+reach*sweep)),
     z:-leg*(.66-.55*reach*sweep),y:leg*kick*(sweep-.68*settle+.35*bounce),
     pitch:.85+.18*sweep,yaw:-s*(.5+.32*sweep)},
   sink:depth*(.65+.35*sweep)-.035*settle,
   lean:.085*sweep
 }
}
