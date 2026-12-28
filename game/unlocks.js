// What a bowler can wear. Everyone starts with every character and a basic
// wardrobe. The rest opens with stars, which add up and are never spent: one for
// each finished game, one for each strike in it, two for each achievement and one
// for each kind of claw machine prize. The full set takes 60 stars, which is
// about 20 games with a strike in each. They are worked out from the bowler's
// record, so nothing extra has to be saved.
import {parts} from './looks.js'
import {skins} from './skins.js'

const list=text=>text.split(', ')
// In the order they open, mixing big and small rewards.
const order=list('top:Hoodie, skin:Gold, hat:Beanie, move:Robot, pattern:Panels, shoes:Turquoise, skin:Candy, top:Varsity, glasses:Visor, hat:Headband, skin:Melon, pattern:Plaid, move:Spin, shoes:Sunshine, top:Sweater, skin:8 Ball, hat:Headphones, pattern:Aloha, top:Overalls, shoes:Hot pink, skin:Smiley, glasses:Eyepatch, move:Flex, hat:Cowboy, pattern:Checks, top:Tracksuit, skin:Tiger, shoes:Lime, pattern:Stars, top:Tank top, hat:Propeller, skin:Disco, glasses:Stars, shoes:Violet, pattern:Leopard, top:Tuxedo, move:Air guitar, skin:Eyeball, pattern:Flames, shoes:Silver, hat:Crown, top:Space suit')
// The first few open quickly, then the gaps grow.
const full=60
const cost=new Map(order.map((id,i)=>[id,Math.ceil(full*((i+1)/order.length)**1.3)]))
export const total=order.length
export const starsOf=p=>p.stats.reduce((n,s)=>n+s.games+s.strikes,0)+2*p.earned.length+Object.values(p.prizes??{}).filter(n=>n>0).length
const has=(p,id)=>!cost.has(id)||!!p.unlocked?.includes(id)||starsOf(p)>=cost.get(id)
export const unlocked=p=>id=>has(p,id)
export const countOpen=p=>order.filter(id=>has(p,id)).length
export const starsNeeded=(p,id)=>has(p,id)?0:cost.get(id)-starsOf(p)
export const nextUp=p=>order.find(id=>!has(p,id))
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
