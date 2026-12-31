// What a strike or a spare is called, and how big a moment it is. flair.js draws the
// effects and effects.js has the sounds and the calls.
import {mirrorPin} from './lessons.js'

// How often each split falls in this game when somebody knows the line and throws the way
// people do, from 150 throws at each. Rare ones went down at most 5 times in 100, and tough
// ones at most 55. 2-3 and 8-9 are as far apart as 4-5. The others are easier. Mirror images count too.
const rare='7-10 4-6-7-10 4-6-7-8-10 4-6-7-9-10 4-6-7-8-9-10 4-6 4-6-10 7-9 8-10 7-8-10 5-7-10 4-10'.split(' ')
const tough='4-7-10 6-7-10 4-5-7 4-5 2-3 8-9 2-5-10 4-7-9'.split(' ')
const names={'7-10':['7-10 SPLIT!','The goalposts'],'4-6-7-10':['BIG FOUR!'],'4-6-7-8-10':['GREEK CHURCH!'],'5-7-10':['THE LILY!'],
 '2-7-10':['CHRISTMAS TREE!'],'2-7':['BABY SPLIT!'],'1-2-10':['WASHOUT MADE!'],'1-2-4-10':['WASHOUT MADE!'],'1-2-4-7-10':['WASHOUT MADE!']}
const flip=up=>up.map(n=>mirrorPin[n-1]).sort((a,b)=>a-b).join('-')
const runs=['STRIKE!','DOUBLE!','TURKEY!','HAMBONE!','FIVE-BAGGER!','SIX PACK!']

// Each celebration does another one than the last time.
export const strikes=['burst','comets','fountain','confetti','rays'],spares=['burst','sweep','pops']
const before={}
function next(kind,list,random){
 const left=list.filter(e=>e!==before[kind])
 return before[kind]=left[Math.floor(random()*left.length)]
}
// `tier` runs from 0 for the usual to 3 for the shots people tell each other about. `call`
// is what the PA says, and `left` the pins that stood, if the effect draws them.
export function spareFeat({left,split=false,random=Math.random}){
 const id=left.join('-'),other=flip(left),find=list=>list.includes(id)||list.includes(other)
 if(left.length===10)return {title:'COMEBACK!',sub:'All ten with the second ball',tier:2,call:'comeback',effects:['fountain','rays'],left:[]}
 const [title,sub=id]=names[id]??names[other]??[]
 if(!split){
   // A washout leaves the head pin up, so it is no split, but it is harder than most.
   if(title)return {title,sub,tier:1,call:'split',effects:['zap'],left}
   return {title:'SPARE!',sub:['2-4-5-8','3-5-6-9'].includes(id)?'The bucket':left.length>5?left.length+' pins with one ball':'',tier:0,call:'spare',effects:[next('spare',spares,random)],left}
 }
 const tier=find(rare)?3:find(tough)||left.length>4?2:1
 return {title:title??['','SPLIT MADE!','TOUGH SPLIT!','NO WAY!'][tier],sub:title?sub:id+' split',tier,left,
   call:id==='7-10'?'goalposts':['','split','tough','legend'][tier],effects:[['zap'],['zap','fountain'],['zap','dark','rays','pins','salvo']][tier-1]}
}
// How long the last pin of a strike may stand after the one before it, in seconds.
const hesitation=.45
// `row` counts the strikes in a row, `x` is where the ball met the head pin's row, and
// `from` where it was let go. `wait` is how long the last pin held out.
export function strikeFeat({row=1,full=10,x=0,from=0,hand=1,wait=0,loft=0,whirl=0,backup=false,random=Math.random}){
 if(full>10)return {title:'ALL '+full+' PINS!',sub:row>1?row+' in a row':'',tier:full>=45?3:2,call:'fire',effects:full>=45?['dark','rays','pins','salvo']:['pins','rays'],left:[]}
 const late=wait>=hesitation,brooklyn=!late&&from*hand>.05&&x*hand<-.05
 const sub=late?'The last pin gave up':brooklyn?'Brooklyn: in from the other side':whirl?'With a spinner':loft>.2?'Through the air':backup?'With a backup ball':''
 const title=runs[row-1]??row+' IN A ROW!'
 // A run of strikes grows from pins raining down to the whole sky.
 const run=[[],[],['comets','burst'],['pins','fountain'],['pins','rays'],['pins','rays','comets'],['dark','pins','rays','salvo']][Math.min(6,row)]
 return {title,sub,tier:row>5?3:row>2?2:row>1||sub?1:0,left:[],
   call:row>1?{2:'double',3:'turkey',4:'hambone',6:'sixpack'}[row]??'fire':late?'late':'strike',
   effects:row>1?run:late?['topple','burst']:brooklyn?['comets','rays']:whirl||loft>.2||backup?['fountain','comets']:[next('strike',strikes,random)]}
}
