import {dayNumber} from './clock.js'
// What a bowler can wear. Every bowler and character is there from the start in their
// own clothes, and so are bodies, faces, hair and four house balls. Everything else
// is for sale in the pro shop, and stars are the money: one for each finished game,
// one for each strike in it and two for each achievement. The claw machine gives
// things away, and stars once there is little left to win. What a bowler has earned
// is worked out from their record. Only what they bought and what they spent has to
// be saved.
import {itemOf,ownOf,shows} from './looks.js'
import {skins} from './skins.js'
import {isPrize,monthFor} from './costumes.js'

const list=text=>text.split(', ')
// Things of one kind cost about the same.
const cost=new Map(Object.entries({
 color:'Ink 1, Cream 1, Forest 1, Brown 1, Blonde 1, Auburn 1, Navy 1, Denim 1, Sand 1, Olive 1, Cherry 2, Coral 2, Tangerine 2, Sunshine 2, Lime 2, Turquoise 2, Sky 2, Cobalt 2, Violet 2, Hot pink 2, Lilac 2, Silver 2',
 shoes:'Ink 2, Cream 2, Forest 2, Brown 2, Blonde 2, Auburn 2, Navy 2, Denim 2, Sand 2, Olive 2, Turquoise 2, Cherry 3, Coral 3, Tangerine 3, Sunshine 3, Lime 3, Sky 3, Cobalt 3, Violet 3, Hot pink 3, Lilac 3, Silver 4',
 footwear:'Sandals 2, High-tops 3, Trainers 3, Slip-ons 3, Loafers 3, High heels 4, Sheepskin boots 4, Combat boots 4, Cowboy boots 5, Bunny slippers 5, Disco boots 6, Roller skates 6',
 pattern:'Stripes 2, Panels 2, Plaid 3, Aloha 3, Checks 3, Stars 3, Leopard 4, Flames 4',
 glasses:'Round 2, Shades 3, Visor 3, Eyepatch 4, Stars 4',
 hat:'Cap 2, Beanie 3, Headband 3, Headphones 4, Cowboy 5, Propeller 5, Crown 7',
 skin:'Crystal 3, Sunburst 3, Jade 3, Pearl 3, Mike 4, Comet 4, Racing 4, Zenith 4, Candy 4, Melon 4, Smiley 4, Suds 4, Neon 5, Yarn 5, Spectrum 5, Gold 5, 8 Ball 5, Tiger 5, Zombie 5, Ghoul 5, Captain 5, Dice 6, Disco 6, Eyeball 6, Skull 6, Plasma 6',
 move:'Disco 4, Shuffle 4, Robot 5, Spin 5, Power punch 5, Windmill 5, Victory march 5, Drum solo 6, Moon bounce 6, Surf 6, Flex 6, Air guitar 7',
 top:'T-shirt 2, Bowling shirt 3, Polo 3, Shirt 3, Hoodie 5, Tank top 5, Varsity 6, Sweater 6, Tracksuit 6, Tuxedo 7, Space suit 8',
 bottom:'Trousers 2, Jeans 2, Shorts 2, Skirt 2, Flares 3, Track pants 3, Suit pants 4, Space pants 4, Overalls 5'
}).flatMap(([part,text])=>list(text).map(item=>{const at=item.lastIndexOf(' ');return [part+':'+item.slice(0,at),+item.slice(at+1)]})))
export const total=cost.size
// Everything a bowler has ever earned, and what is left of it. An older claw machine
// had prizes worth a star for each new kind, and those still count.
export const starsOf=p=>p.stats.reduce((n,s)=>n+s.games+s.strikes+(s.earlier??0),0)+2*p.earned.length+Object.entries(p.prizes??{}).reduce((n,[kind,won])=>n+(kind==='Stars'?2*won:won>0?1:0),0)+(p.bonus??0)
export const balance=p=>Math.max(0,starsOf(p)-(p.spent??0))
// Gifts for early players: what they wore before anything was locked, on every
// device with the bowling card that owns the name. Kept under a hash so their names stay out of the code.
const early='top:Sweater, pattern:Plaid, move:Robot, skin:8 Ball'
const gifts=new Map([[1185006567,'hat:Crown, top:Varsity, move:Spin, skin:Melon'],[2067384820,early],[1876213440,early]].map(([who,ids])=>[who,list(ids)]))
const hash=name=>[...name.trim().toLowerCase()].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
const gifted=(p,id)=>!!p.card&&!p.generation&&!!gifts.get(hash(p.name??''))?.includes(id)
// Overalls were sold as a shirt before they were pants.
// Balls for bowling this many days in a row, which stars cannot buy. See streak.js.
const streakPrizes=new Map([['skin:Supernova',7],['skin:Black Hole',30]])
export const daysFor=id=>streakPrizes.get(id)
export const prizeAt=days=>[...streakPrizes].find(([,n])=>n===days)?.[0]
// Won, in one way or another, and never for sale.
export const wonOnly=id=>isPrize(id)||streakPrizes.has(id)
const has=(p,id)=>!cost.has(id)&&!wonOnly(id)||gifted(p,id)||!!p.unlocked?.includes(id)||id==='bottom:Overalls'&&!!p.unlocked?.includes('top:Overalls')
export const unlocked=p=>id=>has(p,id)
// The same for someone dressed in this look, who also has the clothes it came with.
export const wearable=(p,look)=>{const own=ownOf(look);return id=>own.has(id)||has(p,id)}
// What the claw machine can still give them, with the full price of each.
export const missing=p=>[...cost].filter(([id])=>!has(p,id))
export const countOpen=p=>[...cost.keys()].filter(id=>has(p,id)).length
// Every day a few things are on sale, picked by chance but the same for everyone.
const hash2=text=>{let n=hash(text);n=Math.imul(n^n>>>15,2246822519);n=Math.imul(n^n>>>13,3266489917);return (n^n>>>16)>>>0}
const day=()=>dayNumber()
export function priceOf(id,when=day()){
 const full=cost.get(id),n=hash2(when+id),sale=full>1&&n%6===0
 return {full,sale,price:sale?Math.max(1,Math.min(full-1,Math.round(full*[.5,.6,.7][(n>>>8)%3]))):full}
}
export const onSale=p=>[...cost.keys()].filter(id=>!has(p,id)&&priceOf(id).sale)
// The price tag on something that is not theirs yet, short and in full.
export const tag=id=>daysFor(id)?daysFor(id)+' days':isPrize(id)?'Top 3':'★ '+priceOf(id).price
export const stars=n=>n+(n===1?' star':' stars')
export const tagged=id=>{if(daysFor(id))return 'a prize for bowling '+daysFor(id)+' days in a row';if(isPrize(id))return 'a prize for the top three of the '+monthFor(id)+' season';const {price,full,sale}=priceOf(id);return 'costs '+stars(price)+(sale?', on sale from '+full:'')}
// The words on the button that buys it.
export const offer=(p,id)=>{const {price}=priceOf(id),short=price-balance(p);return short>0?'Need '+short+' more ★':'Buy for ★ '+price}
export const affordable=(p,id)=>priceOf(id).price<=balance(p)
// Something in the shop to look forward to: the best they can afford, or else the
// cheapest thing. Which one of several is a matter of luck, and stays put for a game.
export function pickOffer(record,look,seed){
 const own=ownOf(look)
 const luck=id=>[...seed+id].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
 const all=missing(record).map(([id])=>({id,price:priceOf(id).price,key:id.split(':')[0]}))
   .filter(({id,key})=>key!=='color'&&!own.has(id)&&(key==='skin'||shows(key,look)))
 if(!all.length)return
 const can=all.filter(o=>affordable(record,o.id)),dear=Math.max(...can.map(o=>o.price)),least=Math.min(...all.map(o=>o.price))
 return (can.length?can.filter(o=>o.price>=dear-1):all.filter(o=>o.price===least)).sort((a,b)=>luck(a.id)-luck(b.id))[0].id
}
// The present of a full week: something they do not have yet and can wear, or else stars.
export function pickGift(record,look){
 const all=missing(record).map(([id])=>id).filter(id=>{const key=id.split(':')[0];return key!=='color'&&(key==='skin'||!look||!ownOf(look).has(id)&&shows(key,look))})
 const good=all.filter(id=>cost.get(id)>3),from=good.length?good:all
 return from[Math.floor(Math.random()*from.length)]
}
export function title(id){
 const [part,name]=id.split(':')
 return part==='costume'?name+' costume':part==='color'?name+' dye':part==='skin'?name.replace(' Ball','')+' ball':part==='shoes'?name+' shoes':part==='move'?name+' move':part==='pattern'?name+' pattern':part==='glasses'?({Visor:'Visor',Stars:'Star glasses'}[name]??name):part==='hat'&&name!=='Beanie'&&name!=='Headband'&&name!=='Headphones'&&name!=='Crown'?name+' hat':name
}
// Anything for sale in a look or a ball that did not come with the bowler, for those
// who had it before it cost anything.
export const worn=({look,skin})=>{const own=look&&ownOf(look);return [...Object.keys(look??{}).map(key=>itemOf(key,look[key])).filter(id=>!own.has(id)),'skin:'+skins[skin]?.name].filter(id=>cost.has(id))}
// A suit bought in one piece keeps its pants.
const suits={'top:Tuxedo':'bottom:Suit pants','top:Tracksuit':'bottom:Track pants','top:Space suit':'bottom:Space pants'}
export const pantsFor=ids=>ids.map(id=>suits[id]).filter(Boolean)
// The first version opened things by itself as stars added up, all of them by 60.
// What it had opened stays with the bowler.
const before=list('top:Hoodie, skin:Gold, hat:Beanie, move:Robot, pattern:Panels, shoes:Turquoise, skin:Candy, top:Varsity, glasses:Visor, hat:Headband, skin:Melon, pattern:Plaid, move:Spin, shoes:Sunshine, top:Sweater, skin:8 Ball, hat:Headphones, pattern:Aloha, bottom:Overalls, shoes:Hot pink, skin:Smiley, glasses:Eyepatch, move:Flex, hat:Cowboy, pattern:Checks, top:Tracksuit, skin:Tiger, shoes:Lime, pattern:Stars, top:Tank top, hat:Propeller, skin:Disco, glasses:Stars, shoes:Violet, pattern:Leopard, top:Tuxedo, move:Air guitar, skin:Eyeball, pattern:Flames, shoes:Silver, hat:Crown, top:Space suit')
export const openedBefore=p=>before.filter((id,i)=>starsOf(p)>=Math.ceil(60*((i+1)/before.length)**1.3)&&!has(p,id))
// The same explanation wherever stars come up.
export const starRules='Finishing a game earns 1 star, plus 1 for each strike in it. An achievement earns 2, and so does a goal of the Alley Tour. The first game of the day earns more for every day in a row. Some things go on sale every day, and the claw machine in the lobby gives them away.'
