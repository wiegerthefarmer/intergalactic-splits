// What a bowler can wear. Everyone starts with every character and a basic
// wardrobe. The rest is for sale in the pro shop, and stars are the money: one for
// each finished game, one for each strike in it and two for each achievement. The
// claw machine gives things away, and stars once there is little left to win. What a bowler has earned is worked out
// from their record. Only what they bought and what they spent has to be saved.
import {parts} from './looks.js'
import {skins} from './skins.js'

const list=text=>text.split(', ')
// Things of one kind cost about the same.
const cost=new Map(Object.entries({
 shoes:'Turquoise 2, Sunshine 3, Hot pink 3, Lime 3, Violet 3, Silver 4',
 pattern:'Panels 2, Plaid 3, Aloha 3, Checks 3, Stars 3, Leopard 4, Flames 4',
 glasses:'Visor 3, Eyepatch 4, Stars 4',
 hat:'Beanie 3, Headband 3, Headphones 4, Cowboy 5, Propeller 5, Crown 7',
 skin:'Candy 4, Melon 4, Smiley 4, Gold 5, 8 Ball 5, Tiger 5, Disco 6, Eyeball 6, Suds 4, Zombie 5, Ghoul 5, Captain 5, Skull 6, Plasma 6',
 move:'Robot 5, Spin 5, Flex 6, Air guitar 7',
 top:'Hoodie 5, Tank top 5, Varsity 6, Sweater 6, Overalls 6, Tracksuit 7, Tuxedo 8, Space suit 9'
}).flatMap(([part,text])=>list(text).map(item=>{const at=item.lastIndexOf(' ');return [part+':'+item.slice(0,at),+item.slice(at+1)]})))
export const total=cost.size
// Everything a bowler has ever earned, and what is left of it. An older claw machine
// had prizes worth a star for each new kind, and those still count.
export const starsOf=p=>p.stats.reduce((n,s)=>n+s.games+s.strikes,0)+2*p.earned.length+Object.entries(p.prizes??{}).reduce((n,[kind,won])=>n+(kind==='Stars'?2*won:won>0?1:0),0)
export const balance=p=>Math.max(0,starsOf(p)-(p.spent??0))
// Gifts for early players: what they wore before anything was locked, on every
// device with the bowling card that owns the name. Kept under a hash so their names stay out of the code.
const early='top:Sweater, pattern:Plaid, move:Robot, skin:8 Ball'
const gifts=new Map([[1185006567,'hat:Crown, top:Varsity, move:Spin, skin:Melon'],[2067384820,early],[1876213440,early]].map(([who,ids])=>[who,list(ids)]))
const hash=name=>[...name.trim().toLowerCase()].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
const gifted=(p,id)=>!!p.card&&!p.generation&&!!gifts.get(hash(p.name??''))?.includes(id)
const has=(p,id)=>!cost.has(id)||gifted(p,id)||!!p.unlocked?.includes(id)
export const unlocked=p=>id=>has(p,id)
// What the claw machine can still give them, with the full price of each.
export const missing=p=>[...cost].filter(([id])=>!has(p,id))
export const countOpen=p=>[...cost.keys()].filter(id=>has(p,id)).length
// Every day a few things are on sale, picked by chance but the same for everyone.
const hash2=text=>{let n=hash(text);n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return (n^n>>>16)>>>0}
const day=()=>Math.floor(Date.now()/86400000)
export function priceOf(id,when=day()){
 const full=cost.get(id),n=hash2(when+id),sale=n%6===0
 return {full,sale,price:sale?Math.max(1,Math.min(full-1,Math.round(full*[.5,.6,.7][(n>>>8)%3]))):full}
}
export const onSale=p=>[...cost.keys()].filter(id=>!has(p,id)&&priceOf(id).sale)
// The price tag on something that is not theirs yet, short and in full.
export const tag=id=>'★ '+priceOf(id).price
export const stars=n=>n+(n===1?' star':' stars')
export const tagged=id=>{const {price,full,sale}=priceOf(id);return 'costs '+stars(price)+(sale?', on sale from '+full:'')}
// The words on the button that buys it.
export const offer=(p,id)=>{const {price}=priceOf(id),short=price-balance(p);return short>0?'Need '+short+' more ★':'Buy for ★ '+price}
export const affordable=(p,id)=>priceOf(id).price<=balance(p)
export function title(id){
 const [part,name]=id.split(':')
 return part==='skin'?name.replace(' Ball','')+' ball':part==='shoes'?name+' shoes':part==='move'?name+' move':part==='pattern'?name+' pattern':part==='glasses'?({Visor:'Visor',Stars:'Star glasses'}[name]??name):part==='hat'&&name!=='Beanie'&&name!=='Headband'&&name!=='Headphones'&&name!=='Crown'?name+' hat':name
}
// Anything locked that a bowler already had on, for those who played before.
export const worn=p=>[...Object.keys(parts).map(key=>key+':'+p.look?.[key]),'skin:'+skins[p.skin]?.name].filter(id=>cost.has(id))
// The first version opened things by itself as stars added up, all of them by 60.
// What it had opened stays with the bowler.
const before=list('top:Hoodie, skin:Gold, hat:Beanie, move:Robot, pattern:Panels, shoes:Turquoise, skin:Candy, top:Varsity, glasses:Visor, hat:Headband, skin:Melon, pattern:Plaid, move:Spin, shoes:Sunshine, top:Sweater, skin:8 Ball, hat:Headphones, pattern:Aloha, top:Overalls, shoes:Hot pink, skin:Smiley, glasses:Eyepatch, move:Flex, hat:Cowboy, pattern:Checks, top:Tracksuit, skin:Tiger, shoes:Lime, pattern:Stars, top:Tank top, hat:Propeller, skin:Disco, glasses:Stars, shoes:Violet, pattern:Leopard, top:Tuxedo, move:Air guitar, skin:Eyeball, pattern:Flames, shoes:Silver, hat:Crown, top:Space suit')
export const openedBefore=p=>before.filter((id,i)=>starsOf(p)>=Math.ceil(60*((i+1)/before.length)**1.3)&&!has(p,id))
// The same explanation wherever stars come up.
export const starRules='Finishing a game earns 1 star, plus 1 for each strike in it. An achievement earns 2. Some things go on sale every day, and the claw machine in the lobby gives them away.'
