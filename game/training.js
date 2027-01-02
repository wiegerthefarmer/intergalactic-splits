// Lessons with the pro, on the real lane: every throw, then the spares and splits it is
// good for. This file holds what is taught, how each way of playing makes the throw and
// what the pro says about a ball. pro.js shows it and game.js puts it on the lane.
import {lessons,shot,swipePoints,mirrorPin,spots} from './lessons.js'
import {curve,shotName,styles,heldAs} from './shots.js'
import {bowlQuietly} from './unseen.js'

export const pro='Rollanda'
export const look={kind:'Woman',build:'Tall',tone:'Umber',mood:'Happy',glasses:'None',hair:'Ponytail',beard:'None',dye:'Ink',hat:'Headband',top:'Bowling shirt',pattern:'Panels',main:'Cherry',trim:'Cream',bottom:'Trousers',legs:'Ink',move:'Shuffle',shoes:'Match',hem:'Match',costume:'None',footwear:'Bowling shoes',from:'Grace'}
// The ways to play, in the order of the buttons. `keys` is for a keyboard and `pad` for
// a controller. A finger and a mouse draw the same shapes.
export const ways=[{id:'touch',name:'Finger'},{id:'mouse',name:'Mouse'},{id:'keys',name:'Keyboard'},{id:'pad',name:'Controller'}]

// A throw is one of the lessons on the How to play page. The pro has the bowler in the
// right spot already, so it is all about the shape. A pin lesson has a `line` instead:
// where to stand and the angle, for a straight ball, and how hard if it matters. `enough`
// is for layouts that nobody clears on purpose. `thin` is for a pin that has to slide
// across the lane: what she says after a ball that is too soft, too full on that pin or
// past it. `real` is a ball in a normal game, see assist.js: the bowler walks to the spot
// and keeps their own style. `two` is for a spare with both hands, and `starts` for the style they come in
// with if they have to switch. {in} is the side of the other hand and {out} that of the
// bowling hand.
const thrown=(name,says,after,mouse,extra)=>{const like={...lessons.find(l=>l.name===name),...extra};return {id:name,name,like,pins:like.pins,says,after,mouse,does:like.does}}
const rack=(name,pins,line,says,after,{enough=pins.length,...more}={})=>({id:pins.join('-'),name,pins,line,says,after,enough,...more})
const brush={
 soft:'Right line, but too soft. Throw it harder and the 6 slides all the way across.',
 full:'You hit the 6 too full, so it went back and not across. Move your line a hair to the right.',
 past:'You slid past the 6. Move your line a hair to the left.'
}
export const chapters=[
 {name:'Throws',about:'The shape of your throw makes the shot.',drills:[
   thrown('Straight ball','A straight ball goes where you point it. It’s your tool for picking off pins.','See? No tricks. It goes where you point it.','Click the ball, then flick straight up.'),
   thrown('Hook','This is the strike ball. It curls into the pocket, the gap beside the head pin.','It came in from the side, and that’s what makes the pins mix.','Click the ball, then flick up and bend toward your {in}.'),
   thrown('Late hook','Same ball, more patience. It runs straight for longer, then snaps in hard.','Did you see it wait? All the bend is in the last bit.','Click the ball, flick straight up, then bend {in} at the very end.'),
   thrown('Curve','The opposite of a late hook. It bends early and swings in from the side.','A wide arc, and it was turning from the start.','Click the ball, bend {in} early, then finish in a straight line.'),
   thrown('Backup ball','This one turns the other way. It’s handy for the pins on your {out}.','It moved {out} all the way. Most people don’t see that coming.','Click the ball, then flick up and bend toward your {out}.'),
   thrown('Loft','Fly it over the first boards. The ball saves its hook for the end.','It landed soft and still had its hook left.','Drag the ball well back until LOFT shows, then swing up and bend {in}.'),
   thrown('Spinner','It spins like a top, runs straight and slings the pins sideways.','Look how far the pins flew sideways.','Click the ball, then flick up in an S.'),
   thrown('Granny','Two hands, between the knees. It’s slow and steady, and it hooks half as much.','Laugh all you like. It works.','Click the ball, then flick straight up.',{place:-.15,does:['Swipe straight up.']})
 ]},
 {name:'Two hands',about:'Both hands on the ball, all the way to the line. More hook from less bend.',drills:[
   thrown('Two-handed hook','Keep both hands on the ball and it turns much more. So bend half as much as you’re used to.','That’s power. A small bend, a big hook, and the pins fly.','Click the ball, then flick up and bend a little toward your {in}.',{does:['Swipe up and bend a little toward your {in}.']}),
   rack('Two-handed spare',[2,4,5],[.45,-53],'On a spare, all that hook works against you. Swipe dead straight and let the line do the work.','No bend, no trouble. Straight is the hard part with two hands.',{id:'two-spare',two:true}),
   rack('Change hands',[10],[-.3,87],'You threw the first ball with two hands, and the 10 is still up. You can change before any ball, so go back to one hand and pick it off.','Two hands for the strike, one for the spare. The rules are fine with it.',{id:'change-hands',starts:{two:true}})
 ]},
 {name:'Spares',about:'A good second ball is worth more than a lucky first one.',drills:[
   rack('Ten pin',[10],[-.3,87],'For a corner pin, stand on the other side and throw across the lane.','Corner to corner. That keeps the ball out of the gutter.'),
   rack('Seven pin',[7],[.3,-87],'The other corner, so everything turns around. Start right and throw across to the left.','The same shot in the mirror.'),
   rack('The sleeper',[2,8],[0,-25],'The 8 is asleep right behind the 2. Hit the 2 full in the face and it wakes the 8.','Full on the 2, and the ball did the rest.'),
   rack('The right rail',[3,6,10],[0,40],'Three in a row. Hit the 3 on its right side and the ball rolls on through the others.','Always play the pin in front. The rest follow.'),
   rack('The bucket',[2,4,5,8],[.65,-69],'Four pins in a diamond. Come in from the right, between the 2 and the 5.','The ball took the middle and the pins took care of the sides.'),
   rack('The washout',[1,2,10],[0,-13],'The head pin has to fly over to the 10. So hit it on its left side.','The head pin did the long trip, not the ball.')
 ]},
 {name:'Splits',about:'There’s a gap where you’d like a pin to be.',drills:[
   rack('Baby 3-10',[3,10],[-.26,66],'A baby split. The gap is one ball wide, so send it right between them and it touches both.','One ball, two pins. It just fits.'),
   rack('Baby 2-7',[2,7],[.26,-66],'The other baby split. Same gap, same ball, this time from the right.','It just fits on this side too.'),
   rack('The 5-7',[5,7],[.26,0],'Clip the 5 on its right side, and it slides across into the 7.','The thinner you hit the 5, the more it goes sideways.'),
   rack('The 5-10',[5,10],[-.26,0],'Clip the 5 on its left this time, and it slides over to the 10.','The 5 did the work. You only showed it the way.'),
   rack('The 6-7-10',[6,7,10],[.7,14,12],'Throw it hard down the right edge. Brush the 6 and it slides all the way over to the 7.','Thin on the 6, and the ball went on to the 10.',{thin:brush}),
   rack('The Big Four',[4,6,7,10],[.7,14,12],'Two on each side, and nobody gets all four. Brush the 6 again and take three.','The 6 took one from the other side. Three of four is good bowling.',{enough:3,thin:brush}),
   rack('The 7-10',[7,10],[-.3,87],'The hardest leave in bowling. A pro takes one of them, and smiles.','One is a win here. Trust me.',{enough:1})
 ]}
]
export const drills=chapters.flatMap(c=>c.drills)
// How many good balls finish a lesson.
export const needed=2
// Any pins the bowler picks, without a line until the pro has found one.
export const ownRack=pins=>({id:'own',name:'Your pins',own:true,pins,enough:pins.length,says:'Your pins, your rules. Give me a second to look at them.',after:'That’s how I’d do it.'})

// The pins of a lesson for this hand. Only the throws have a side.
export const standing=(drill,hand=1)=>drill.pins?drill.like&&hand<0?drill.pins.map(n=>mirrorPin[n-1]):drill.pins:[1,2,3,4,5,6,7,8,9,10]
export const setPins=(drill,hand=1)=>{const up=standing(drill,hand);return spots.flatMap(({x,z},i)=>up.includes(i+1)?[{x,z,n:i+1}]:[])}
// The throw the pro makes. On her own pins she has none until one is found.
export function proShot(drill,hand=1){
 if(drill.like){
   const s=shot(drill.like,hand),[offset,aim]=drill.spot??[s.offset,s.aim]
   return {...s,offset,aim}
 }
 const [offset,aim,pace=10.5]=drill.line??[0,0]
 return {offset,aim,spin:0,snap:0,whirl:0,loft:0,granny:!!drill.granny,two:!!drill.two,pace}
}
export const shapeOf=(drill,hand=1)=>swipePoints(drill.like??{},hand)
// Where the ball crosses the head pin's row, which is what has to be right.
export const row=13.7
const across=s=>s.offset+s.aim*.011*row/14
// Whether somebody stands where the pro would, and whether their line ends there too.
export const stands=(now,want)=>Math.abs(now.offset-want.offset)<.05
export const points=(now,want)=>Math.abs(across(now)-across(want))<.032
// Close to the gold line is good enough: the spot first, and the angle once that is right.
// This takes in everything that `stands` and `points` call right, and a brush along the
// edge, which is too small an angle to set with a finger.
export function settled(now,want){
 const offset=Math.abs(now.offset-want.offset)<.09?want.offset:now.offset
 return {offset,aim:offset===want.offset&&Math.abs(now.aim-want.aim)<8.5?want.aim:now.aim}
}
const sides=hand=>hand>0?['left','right']:['right','left']
export function tell(text,hand=1){const [inward,outward]=sides(hand);return text.replaceAll('{in}',inward).replaceAll('{out}',outward)}

// How often to press the key or the button that goes through the styles.
const presses=(now,want)=>(styles.indexOf(heldAs(want))-styles.indexOf(heldAs(now))+styles.length)%styles.length
// What to do next, step by step, for one way of playing. Each step says what it takes
// and whether that is done, so that the list follows the bowler along.
//   now    offset, aim, spin, snap, loft, whirl, granny, two, and `aiming` for the keys
//   keys   what to press. `stick` is a stick on the controller and where it goes
export function steps(drill,way,now,hand=1){
 const want=proShot(drill,hand),[inward,outward]=sides(hand),list=[],add=(id,done,text,more)=>list.push({id,done,text,...more})
 const keys=way==='keys',pad=way==='pad',free=drill.own&&!drill.line
 const side=d=>d<0?'left':'right',key=side=>side==='left'?'A':'D'
 const {name:to,two}=heldAs(want),times=presses(now,want)
 if(times)add('style',false,keys||pad?'Switch to '+to:(way==='mouse'?'Click ':'Tap ')+to+' under the lane',{keys:Array(times).fill(keys?'G':'Y')})
 else if((want.granny||two)&&!drill.real)add('style',true,two?'2 hands on the ball':to+' style',{keys:[keys?'G':'Y']})
 if(!free&&(!drill.like||drill.real||!stands(now,want))){
   const done=stands(now,want),d=want.offset-now.offset
   if(keys&&!done&&now.aiming)add('back',false,'Back to moving',{keys:['Enter']})
   add('place',done,keys||pad?'Stand on the gold ring':(way==='mouse'?'Drag':'Slide')+' the ball onto the gold ring',{keys:[d<0?'←':'→'],stick:['Left stick',Math.sign(d),0]})
   const turned=done&&points(now,want),turn=across(want)-across(now)
   if(want.aim||Math.abs(now.aim)>2){
     if(keys&&!turned)add('aimMode',!!now.aiming,'Switch to aiming',{keys:['Enter']})
     add('angle',turned,keys||pad?'Match the gold line':(way==='mouse'?'Drag':'Slide')+' the lane to match the gold line',{keys:[turn<0?'←':'→'],press:'A',stick:['Left stick',Math.sign(turn),0]})
   }
 }
 const hooked=Math.abs(want.spin)>=8,loft=want.loft>.2,percent=Math.round(Math.min(70,Math.abs(want.spin))/5)*5
 if(keys){
   if(hooked){const n=Math.sign(want.spin)*now.spin;add('hook',n>=percent-10,'Add hook, '+Math.max(0,n)+'% of '+percent+'%',{keys:[key(side(want.spin))],held:true})}
   else if(Math.abs(now.spin)>=8)add('hook',false,'Take the hook off',{keys:['Esc']})
   if(want.snap)add('snap',want.snap*now.snap>.45,want.snap>0?'Break later, three times':'Break earlier, three times',{keys:[want.snap>0?'E':'Q']})
   if(loft)add('loft',now.loft>.2,now.loft>.2?'Loft '+Math.round(now.loft*100)+'%':'Loft',{keys:['F']})
   if(want.whirl)add('whirl',!!now.whirl,'Spinner',{keys:['X']})
   add('throw',false,'Throw',{keys:['Space']})
 }else if(pad){
   const hold=loft?'Left trigger':want.whirl?'Right trigger':''
   add('throw',false,'Pull the right stick back, then flick it '+(drill.thin?'hard and straight forward':want.whirl||!hooked?'straight forward':want.snap>0?'forward and finish '+inward:want.snap<0?inward+' early, then straight':'forward, bending '+side(want.spin)),{hold,stick:['Right stick',0,1]})
 }else add('throw',false,tell(way==='mouse'?drill.mouse??'Click the ball, then flick straight up'+(drill.thin?', and fast.':'.'):drill.does?.[0]??'Swipe straight up'+(drill.thin?', and fast.':'.'),hand))
 return list
}

// What the pro thinks of a ball. `ball` holds the throw as it was made, `down` the numbers
// of the pins that fell and `gutter` whether it left the lane. A throw is good when it has
// the right shape. A layout is good when enough pins are down.
export function judge(drill,ball,{down,gutter},way,hand=1){
 const want=proShot(drill,hand),up=standing(drill,hand),all=down.length===up.length,[inward,outward]=sides(hand)
 const swipe=way==='touch'?'Swipe':'Flick',pick=list=>list[Math.floor(Math.random()*list.length)]
 const x=ball.x??curve(row,ball),far=x-curve(row,want),boards=Math.round(Math.abs(far)/(2/39)),side=far<0?'left':'right',other=far<0?'right':'left'
 // Some lessons are about the hands. The others take any style.
 if((want.granny||want.two||drill.starts)&&heldAs(ball)!==heldAs(want)){
   const {name:to}=heldAs(want),times=presses(ball,want)>1?' twice':''
   return {say:'That was '+(ball.granny?'a granny roll':ball.two?'two-handed':'one-handed')+'. '+(way==='keys'?'Press G'+times:way==='pad'?'Press Y'+times:(way==='mouse'?'Click ':'Tap ')+to)+' first.'}
 }
 if(!drill.like){
   if(down.length>=drill.enough)return {good:true,all,say:all?up.length===1?pick(['Got it. Clean as a whistle.','That’s the one. Lovely.','One pin, one ball. Perfect.']):pick(['All of them! That’s how it’s done.','Clean lane. I’d sign that one.','Every last pin. Beautiful.']):down.length===1?'That’s one. On this leave, that’s a win.':down.length===2?'That’s the pair. Exactly what we wanted.':down.length+' of '+up.length+'. Exactly what we wanted.'}
   if(gutter)return {say:'Gutter. You went too far '+(ball.end<0?'left':'right')+'. Aim a little more to the '+(ball.end<0?'right':'left')+'.'}
   if(Math.abs(ball.spin)>=20&&boards>=2)return {say:'That one hooked '+boards+' boards off my line. Keep it straight for these.'}
   if(!drill.own&&boards>=2)return {say:'You were '+boards+' boards too far '+side+'. Move your line a touch '+other+'.'}
   if(drill.thin&&Math.abs(ball.spin)>=8)return {say:'That one bent a little. Keep it dead straight for this split.'}
   if(drill.thin)return {say:drill.thin[Math.abs(far)<.005?'soft':far<0?'full':'past']}
   const left=up.filter(n=>!down.includes(n))
   return {say:(down.length?'So close. The '+left.join(' and the ')+' stayed up. ':'Just past it. ')+(drill.own?pick(['Try a hair to one side.','Move your line a touch.']):'Get right on the gold line and send it again.')}
 }
 const kind=shotName(ball,hand),name=drill.name
 const strike=all&&up.length===10?' And a strike with it!':all?' And you cleared the pins!':''
 const well=say=>({good:true,all,say:say+strike})
 if(name==='Granny')return gutter?{say:'Good swing, but it found the gutter. Keep it straight.'}:well('That’s a proper granny roll.')
 const right=name==='Two-handed hook'?['Hook','Late hook','Curve'].includes(kind):name==='Loft'?ball.loft>.2:name==='Spinner'?!!ball.whirl:kind===name
 if(right&&gutter)return {say:'Right shape, but it ran off the lane. Bend it a bit less.'}
 if(right)return well(pick({
   'Straight ball':['Straight as an arrow.','Dead straight. Good.'],Hook:['That’s a hook!','Now that’s a hook. Feel the difference?'],'Late hook':['Ooh, that snapped. That’s a late hook.','You waited for it. That’s a late hook.'],
   Curve:['What an arc. That’s a curve.','Early turn, easy finish. That’s a curve.'],'Backup ball':['There’s the backup ball!','It went the other way. Exactly.'],'Two-handed hook':['Look at it turn! That’s two hands for you.','Both hands, one big hook. Lovely.'],Loft:['Up and over. Nice loft.','Clean landing. Nice loft.'],Spinner:['Spinning like a top!','Look at it whirl. That’s a spinner.']}[name]))
 // What to change, for the way they play.
 const got='That was a '+kind.toLowerCase()+'. ',bends=Math.abs(ball.spin)>=8,mine=ball.spin*hand<0
 const fix={
   'Straight ball':{keys:'Leave A and D alone, and just press Space.',pad:'Push the stick straight forward.'},
   Hook:ball.whirl?{keys:'Leave X alone for this one.',pad:'Let go of the right trigger.',swipe:'One smooth bend to the '+inward+', without swinging back.'}
     :bends&&mine?{keys:'Leave Q and E alone for this one.',pad:'Bend it evenly, all the way.',swipe:'Bend it evenly, from start to finish.'}:{keys:'Hold '+(inward==='left'?'A':'D')+' until it says 50%.',pad:'Bend the flick more to the '+inward+'.',swipe:'Bend it more to the '+inward+'.'},
   'Two-handed hook':ball.whirl?{keys:'Leave X alone for this one.',pad:'Let go of the right trigger.',swipe:'One smooth bend to the '+inward+', without swinging back.'}
     :{keys:'Hold '+(inward==='left'?'A':'D')+' until it says 40%.',pad:'Bend the flick a little to the '+inward+'.',swipe:'Bend it a little to the '+inward+'.'},
   'Late hook':bends&&mine?{keys:'Press E three times so it breaks later.',pad:'Go straight for longer, then finish '+inward+'.',swipe:'Go straight for longer. Bend only at the very end.'}:{keys:'Hold '+(inward==='left'?'A':'D')+' for hook, then press E three times.',pad:'Finish the flick to the '+inward+'.',swipe:'Finish with a clear flick to the '+inward+'.'},
   Curve:bends&&mine?{keys:'Press Q three times so it breaks earlier.',pad:'Start the bend sooner, then finish straight.',swipe:'Start the bend sooner, then finish straight.'}:{keys:'Hold '+(inward==='left'?'A':'D')+' for hook, then press Q three times.',pad:'Start the flick to the '+inward+'.',swipe:'Set off to the '+inward+', then straighten up.'},
   'Backup ball':{keys:'Hold '+(outward==='left'?'A':'D')+' until it says 50%.',pad:'Bend the flick more to the '+outward+'.',swipe:way==='touch'?'Bend it far to the '+outward+'. A small bend still counts as straight.':'Bend it more to the '+outward+'.'},
   Loft:{keys:'Press F before you throw.',pad:'Hold the left trigger while you flick.',swipe:'Pull the ball further back before you swing up.'},
   Spinner:{keys:'Press X before you throw.',pad:'Hold the right trigger while you flick.',swipe:'Swing out to one side, then back across to the other.'}
 }[name][way==='keys'||way==='pad'?way:'swipe']??swipe+' straight up and down the middle.'
 return {say:(name==='Loft'?'That one stayed on the lane. ':got)+fix}
}

// The pro looks for a line on pins without a lesson: from three places at every edge of
// every pin, or of the front three in a big rack. If that leaves some, she tries to brush
// each pin so that it slides across to the others, which takes a harder ball: `hard`. She
// throws two paces, because the line has to work for both, and a slice at a time so a
// phone stays awake. `n` is how many pins she can count on. The pins are numbers, or
// places when they no longer stand on their spots. A line that may already do goes first,
// and next(true) asks for the best one so far.
export function* findLine(pins,line){
 const at=pins[0].z?pins:setPins({pins}),tries=line?[[line[0],line[0]+line[1]*.011,[9,12]]]:[]
 const goals=[...new Set((pins.length>5?at.slice(0,3):at).flatMap(p=>[0,-.1,.1,-.18,.18].map(d=>Math.round((p.x+d)*100)/100)))].filter(x=>Math.abs(x)<.78)
 for(const x of goals)for(const from of [-Math.sign(x)*.3,Math.sign(x)*.3,0])tries.push([from,x,[9,12]])
 if(pins.length<=5)for(const p of at)for(const side of [-1,1]){
   const x=p.x+side*.26
   if(Math.abs(x)<.93&&at.some(o=>(p.x-o.x)*side>0))tries.push([Math.max(-.75,Math.min(.75,Math.round((x-side*.09)*100)/100)),x,[10,13]])
 }
 let best={n:0,sum:0}
 for(const [from,x,paces] of tries){
   const aim=Math.round((x-from)/.011);if(Math.abs(aim)>100)continue
   const fell=[]
   for(const pace of paces){
     const ball=bowlQuietly(at.map(p=>({...p})),{offset:from,aim,spin:0,pace},{wobble:{aim:0,spin:0,speed:1}})
     let r;while(!(r=ball.next()).done)if(yield)return best
     fell.push(r.value.n)
   }
   const sum=fell[0]+fell[1]
   if(sum>best.sum)best={n:Math.min(...fell)||1,sum,line:[from,aim,fell[0]<fell[1]?12:paces[0]],hard:paces[0]>9}
   if(sum===2*pins.length)break
 }
 return best
}
