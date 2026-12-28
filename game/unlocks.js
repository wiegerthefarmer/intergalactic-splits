// What a bowler can wear. Everyone starts with every character and a basic
// wardrobe. The rest opens with stars, which add up and are never spent: one for
// each finished game, one for each strike in it, two for each achievement and one
// for each kind of claw machine prize. The full set takes 150 stars, which is
// about 40 games with two strikes in each. They are worked out from the bowler's
// record, so nothing extra has to be saved.
import {parts} from './looks.js'
import {skins} from './skins.js'

const list=text=>text.split(', ')
// In the order they open, mixing big and small rewards.
const order=list('top:Hoodie, skin:Gold, hat:Beanie, move:Robot, pattern:Panels, shoes:Turquoise, skin:Candy, top:Varsity, glasses:Visor, hat:Headband, skin:Melon, pattern:Plaid, move:Spin, shoes:Sunshine, top:Sweater, skin:8 Ball, hat:Headphones, pattern:Aloha, top:Overalls, shoes:Hot pink, skin:Smiley, glasses:Eyepatch, move:Flex, hat:Cowboy, pattern:Checks, top:Tracksuit, skin:Tiger, shoes:Lime, pattern:Stars, top:Tank top, hat:Propeller, skin:Disco, glasses:Stars, shoes:Violet, pattern:Leopard, top:Tuxedo, move:Air guitar, skin:Eyeball, pattern:Flames, shoes:Silver, hat:Crown, top:Space suit')
// The first few open quickly, then the gaps grow.
const prices=(full,curve)=>new Map(order.map((id,i)=>[id,Math.ceil(full*((i+1)/order.length)**curve)]))
const full=150,cost=prices(full,1.5)
// The first version opened everything at 60 stars. What it had opened stays open.
const before=prices(60,1.3)
export const openedBefore=p=>order.filter(id=>starsOf(p)>=before.get(id)&&!has(p,id))
// Without this they would wait a long time for the next one, so what is still
// locked is spread from the stars they have now up to the full set.
export function spread(p,kept){
 const now=starsOf(p),rest=order.filter(id=>!has(p,id)&&!kept.includes(id))
 return Object.fromEntries(rest.map((id,i)=>[id,now+Math.ceil(Math.max(0,full-now)*((i+1)/rest.length)**1.1)]))
}
export const total=order.length
export const starsOf=p=>p.stats.reduce((n,s)=>n+s.games+s.strikes,0)+2*p.earned.length+Object.values(p.prizes??{}).filter(n=>n>0).length
// Gifts for early players: what they wore before anything was locked,
// open on every device with the
// bowling card that owns the name. Kept under a hash so their names stay out of the code.
const early='top:Sweater, pattern:Plaid, move:Robot, skin:8 Ball'
const gifts=new Map([[1185006567,'hat:Crown, top:Varsity, move:Spin, skin:Melon'],[2067384820,early],[1876213440,early]].map(([who,ids])=>[who,list(ids)]))
const hash=name=>[...name.trim().toLowerCase()].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
const gifted=(p,id)=>!!p.card&&!!gifts.get(hash(p.name??''))?.includes(id)
// Someone who kept a lot has their own prices for the rest.
const price=(p,id)=>Math.min(cost.get(id),p.later?.[id]??Infinity)
const has=(p,id)=>!cost.has(id)||gifted(p,id)||!!p.unlocked?.includes(id)||starsOf(p)>=price(p,id)
export const unlocked=p=>id=>has(p,id)
export const countOpen=p=>order.filter(id=>has(p,id)).length
export const starsNeeded=(p,id)=>has(p,id)?0:price(p,id)-starsOf(p)
export const nextUp=p=>order.find(id=>!has(p,id))
// How many more stars something takes, short enough for a badge.
export const badge=n=>'+'+n+' ★'
// What opened between two versions of the same bowler.
export const opened=(before,after)=>order.filter(id=>has(after,id)&&!has(before,id))
export function title(id){
 const [part,name]=id.split(':')
 return part==='skin'?name.replace(' Ball','')+' ball':part==='shoes'?name+' shoes':part==='move'?name+' move':part==='pattern'?name+' pattern':part==='glasses'?({Visor:'Visor',Stars:'Star glasses'}[name]??name):part==='hat'&&name!=='Beanie'&&name!=='Headband'&&name!=='Headphones'&&name!=='Crown'?name+' hat':name
}
export const list3=ids=>ids.slice(0,3).map(title).join(', ')+(ids.length>3?' and '+(ids.length-3)+' more':'')
export const moreStars=n=>n+' more '+(n===1?'star':'stars')
// Anything locked that a bowler already had on, for those who played before.
export const worn=p=>[...Object.keys(parts).map(key=>key+':'+p.look?.[key]),'skin:'+skins[p.skin]?.name].filter(id=>cost.has(id))
// The same explanation wherever stars come up.
export const starRules='Stars add up and are never spent. You get 1 for each finished game, 1 for each strike, 2 for each achievement and 1 for each new claw machine prize.'
export const nextStep=p=>{const id=nextUp(p);return id?'Next to open: '+title(id)+', with '+moreStars(starsNeeded(p,id))+'.':'Everything is open.'}
