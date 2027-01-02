// What a bowler can look like. Looks are saved by name so these lists can grow.
import {costumes,isPrize} from './costumes.js'
export const tones=[
 {name:'Porcelain',color:'#ffd9bf'},{name:'Peach',color:'#f7b78e'},{name:'Honey',color:'#dd9560'},{name:'Bronze',color:'#b96f42'},
 {name:'Umber',color:'#8a4d2e'},{name:'Espresso',color:'#6b3d29'},{name:'Bone',color:'#f3ecd9'},{name:'Steel',color:'#9fb0c8'},
 {name:'Marmalade',color:'#f28a2e'},{name:'Slime',color:'#79d65a'},{name:'Frost',color:'#a9e2f7'},{name:'Grape',color:'#9a6be8'},
 {name:'Bubblegum',color:'#ff8fc4'},{name:'Smoke',color:'#5d6073'},{name:'Fern',color:'#4fa457'},{name:'Candy red',color:'#e02a3f'},
 {name:'Linen',color:'#e0d2ae'},{name:'Snow',color:'#f6f5fb'}
]
export const dyes=[
 {name:'Ink',color:'#24212f'},{name:'Cream',color:'#fff1d6'},{name:'Cherry',color:'#e2283f'},{name:'Coral',color:'#ff7355'},
 {name:'Tangerine',color:'#ff9a1f'},{name:'Sunshine',color:'#ffd23b'},{name:'Lime',color:'#9be136'},{name:'Forest',color:'#1f7a4d'},
 {name:'Turquoise',color:'#1fc7bd'},{name:'Sky',color:'#4fb4ff'},{name:'Cobalt',color:'#2c4fd6'},{name:'Violet',color:'#8042e6'},
 {name:'Hot pink',color:'#ff3f9f'},{name:'Lilac',color:'#cbb2f5'},{name:'Brown',color:'#70432a'},{name:'Silver',color:'#bfc6d6'},
 {name:'Blonde',color:'#dcae62'},{name:'Auburn',color:'#8f3c20'},{name:'Navy',color:'#23305e'},{name:'Denim',color:'#46699c'},{name:'Sand',color:'#cdb48c'},{name:'Olive',color:'#6d7440'}
]
const named=text=>text.split(', ').map(name=>({name}))
// Every part of a look, in the order the locker room shows them.
export const parts={
 kind:{label:'Character',list:[{name:'Man'},{name:'Woman'},{name:'Human',label:'Cartoon'},...named('Cat, Robot, Alien, Skeleton, Yeti, Pumpkin, Pin, Octopus, Dinosaur, Dragon, Frog, Mummy, Ghost, Fishbowl, Gumball machine')]},
 build:{label:'Build',list:named('Classic, Tall, Stout, Small, Strong')},
 tone:{label:'Skin, fur or shell',list:tones},
 mood:{label:'Mood',list:named('Happy, Cool, Fierce, Goofy, Sleepy')},
 glasses:{label:'Glasses',list:named('None, Round, Shades, Visor, Stars, Eyepatch')},
 hair:{label:'Hair',list:named('None, Crop, Pompadour, Afro, Mohawk, Long, Bob, Bun, Braids, Curls, Spikes, Side part, Ponytail, Waves, Short afro, Mullet, Wolf cut, Fade, Textured fringe, Curtains, Curly top, Undercut, Pixie, Space buns, Top knot, Locs, Box braids, Cornrows')},
 beard:{label:'Beard',list:named('None, Moustache, Handlebar, Goatee, Full beard, Stubble')},
 dye:{label:'Hair color',list:dyes},
 hat:{label:'Hat',list:named('None, Cap, Beanie, Headband, Cowboy, Crown, Headphones, Propeller')},
 top:{label:'Shirt or jacket',list:named('T-shirt, Bowling shirt, Polo, Shirt, Tank top, Hoodie, Sweater, Varsity, Tracksuit, Tuxedo, Space suit')},
 pattern:{label:'Pattern',list:named('Solid, Panels, Stripes, Aloha, Plaid, Flames, Leopard, Stars, Checks')},
 main:{label:'Shirt color',list:dyes},
 trim:{label:'Second color',list:dyes},
 bottom:{label:'Pants, shorts or skirt',list:named('Trousers, Jeans, Shorts, Skirt, Flares, Track pants, Suit pants, Overalls, Space pants')},
 legs:{label:'Color',list:dyes},
 move:{label:'Victory move',list:named('Disco, Robot, Air guitar, Flex, Spin, Shuffle, Power punch, Drum solo, Moon bounce, Surf, Windmill, Victory march').concat(costumes.map(c=>({name:c.move})))},
 // Rental shoes take the shirt's colors unless another is picked, and other pairs have their own.
 shoes:{label:'Shoe color',list:[{name:'Match',label:'Standard'},...dyes]},
 hem:{label:'Stripe and hem color',list:[{name:'Match',label:'Match shirt'},...dyes]},
 // Won in the ranked seasons, and worn over everything else.
 costume:{label:'Costumes of the month',list:[{name:'None',label:'Own clothes'},...costumes.map(({name})=>({name}))]},
 // The pair itself. Shoes are drawn in footwear.js.
 footwear:{label:'Shoes',list:named('Bowling shoes, High-tops, Trainers, Slip-ons, Loafers, Sandals, High heels, Disco boots, Sheepskin boots, Cowboy boots, Combat boots, Roller skates, Bunny slippers')}
}
export const tabs=[
 {name:'Who',keys:[]},
 {name:'Body',keys:['kind','build','tone']},
 {name:'Face',keys:['mood','glasses','beard']},
 {name:'Hair',keys:['hair','dye','hat']},
 {name:'Shirt',keys:['top','pattern','main','trim']},
 {name:'Pants',keys:['bottom','legs','hem']},
 {name:'Shoes',keys:['footwear','shoes']},
 {name:'Move',keys:['move']},
 {name:'Prizes',keys:['costume']}
]
const order=Object.keys(parts)
const bowler=(name,text)=>{
 const picks=text.split(', ')
 return {name,look:{...Object.fromEntries(order.map((key,i)=>[key,picks[i]??(key==='costume'?'None':key==='footwear'?'Bowling shoes':'Match')])),from:name}}
}
// Everyday people.
export const people=[
 bowler('Maya','Woman, Classic, Honey, Happy, None, Waves, None, Brown, None, T-shirt, Solid, Coral, Cream, Jeans, Denim, Disco'),
 bowler('James','Man, Classic, Peach, Happy, None, Side part, None, Brown, None, Polo, Solid, Navy, Cream, Trousers, Sand, Shuffle'),
 bowler('Priya','Woman, Small, Bronze, Happy, None, Long, None, Ink, None, Shirt, Solid, Turquoise, Cream, Trousers, Navy, Shuffle'),
 bowler('Marcus','Man, Strong, Espresso, Happy, None, Short afro, Goatee, Ink, None, T-shirt, Solid, Olive, Cream, Jeans, Navy, Flex'),
 bowler('Sophie','Woman, Tall, Porcelain, Cool, None, Ponytail, None, Blonde, None, Polo, Solid, Cream, Navy, Skirt, Navy, Spin'),
 bowler('Daniel','Man, Tall, Honey, Cool, None, Crop, Stubble, Ink, None, Shirt, Plaid, Cherry, Navy, Jeans, Denim, Air guitar'),
 bowler('Grace','Woman, Classic, Umber, Happy, None, Bun, None, Ink, None, Sweater, Stripes, Cream, Forest, Jeans, Navy, Disco'),
 bowler('Walter','Man, Stout, Porcelain, Happy, Round, Side part, Moustache, Silver, None, Sweater, Solid, Forest, Sand, Trousers, Brown, Robot')
]
// Twenty characters.
export const characters=[
 bowler('Duke','Human, Tall, Peach, Cool, Shades, Pompadour, None, Ink, None, Bowling shirt, Panels, Turquoise, Cream, Trousers, Ink, Air guitar'),
 bowler('Dolores','Human, Stout, Porcelain, Fierce, Round, Curls, None, Lilac, None, Bowling shirt, Leopard, Hot pink, Sunshine, Skirt, Ink, Shuffle'),
 bowler('Disco Ray','Human, Classic, Umber, Happy, Stars, Afro, Handlebar, Ink, None, Tuxedo, Solid, Violet, Sunshine, Flares, Violet, Disco'),
 bowler('Kiki','Human, Classic, Honey, Fierce, None, Mohawk, None, Lime, None, Tank top, Flames, Ink, Tangerine, Trousers, Cherry, Air guitar'),
 bowler('Big Mo','Human, Strong, Peach, Happy, None, None, Full beard, Tangerine, None, T-shirt, Plaid, Cherry, Ink, Overalls, Cobalt, Flex'),
 bowler('Zuzu','Human, Small, Bronze, Cool, None, Braids, None, Hot pink, Propeller, Hoodie, Stars, Sunshine, Cobalt, Shorts, Cobalt, Spin'),
 bowler('Biscuit','Cat, Stout, Marmalade, Sleepy, None, None, None, Ink, None, Bowling shirt, Aloha, Cobalt, Coral, Shorts, Cream, Shuffle'),
 bowler('Bolt','Robot, Classic, Steel, Happy, None, None, None, Ink, None, Space suit, Solid, Tangerine, Turquoise, Space pants, Silver, Robot'),
 bowler('Glorp','Alien, Small, Slime, Goofy, None, None, None, Ink, Headphones, Hoodie, Checks, Violet, Hot pink, Trousers, Ink, Disco'),
 bowler('Slim Bones','Skeleton, Tall, Bone, Happy, None, None, None, Ink, Cowboy, Tuxedo, Solid, Ink, Cherry, Suit pants, Ink, Robot'),
 bowler('Brrnard','Yeti, Strong, Frost, Goofy, None, None, None, Cream, Beanie, Varsity, Stripes, Cherry, Cream, Shorts, Cobalt, Flex'),
 bowler('Kingpin','Pin, Classic, Bone, Cool, None, None, Moustache, Ink, Crown, Varsity, Solid, Cherry, Sunshine, Trousers, Ink, Spin'),
 bowler('Octavia','Octopus, Classic, Bubblegum, Happy, None, None, None, Ink, None, Bowling shirt, Solid, Turquoise, Sunshine, Trousers, Navy, Drum solo'),
 bowler('Wrecks','Dinosaur, Stout, Fern, Fierce, None, None, None, Ink, None, Varsity, Solid, Violet, Sunshine, Jeans, Navy, Power punch'),
 bowler('Gumbo','Gumball machine, Stout, Candy red, Goofy, None, None, None, Ink, None, Polo, Solid, Sunshine, Cherry, Trousers, Cobalt, Shuffle'),
 bowler('Finley','Fishbowl, Classic, Marmalade, Happy, None, None, None, Ink, None, Space suit, Solid, Cream, Coral, Space pants, Cream, Moon bounce'),
 bowler('Boolinda','Ghost, Classic, Snow, Goofy, None, None, None, Ink, None, T-shirt, Solid, Lilac, Turquoise, Trousers, Ink, Spin'),
 bowler('Ribbert','Frog, Small, Slime, Happy, None, None, None, Ink, None, Polo, Stripes, Coral, Cream, Shorts, Cobalt, Moon bounce'),
 bowler('Ember','Dragon, Tall, Grape, Cool, None, None, None, Ink, None, T-shirt, Flames, Ink, Tangerine, Trousers, Ink, Air guitar'),
 bowler('Wrapunzel','Mummy, Tall, Linen, Sleepy, None, None, None, Ink, None, Tank top, Aloha, Coral, Turquoise, Shorts, Forest, Windmill')
]
// People in the hall behind the lanes, who are never seen bowling.
// Some of them show what is new in the pro shop.
const seen={Rosa:{footwear:'Roller skates'},Theo:{hair:'Curtains',footwear:'High-tops'},Nina:{hair:'Space buns',footwear:'Bunny slippers'},Ivy:{hair:'Wolf cut',footwear:'Trainers'},Frankie:{hair:'Mullet',footwear:'Cowboy boots'},Leon:{footwear:'Disco boots'},Gia:{hair:'Box braids',footwear:'High heels'},June:{footwear:'Sheepskin boots'},Kofi:{hair:'Locs',hat:'None',footwear:'High-tops'}}
export const locals=[
 bowler('Rosa','Woman, Classic, Umber, Happy, None, Curls, None, Ink, None, T-shirt, Stripes, Sunshine, Navy, Jeans, Denim, Disco'),
 bowler('Theo','Man, Tall, Peach, Cool, None, Waves, Stubble, Auburn, None, Hoodie, Solid, Cobalt, Cream, Jeans, Ink, Shuffle'),
 bowler('Nina','Woman, Small, Honey, Goofy, Stars, Bun, None, Hot pink, None, Tank top, Solid, Violet, Sunshine, Skirt, Ink, Spin'),
 bowler('Ivy','Woman, Tall, Porcelain, Happy, None, Bob, None, Auburn, None, Tracksuit, Panels, Cherry, Cream, Track pants, Cherry, Spin'),
 bowler('Frankie','Man, Small, Honey, Goofy, Shades, Pompadour, None, Ink, None, Varsity, Solid, Cobalt, Sunshine, Jeans, Navy, Air guitar'),
 bowler('Penny','Woman, Classic, Peach, Happy, Round, Braids, None, Blonde, None, T-shirt, Checks, Turquoise, Cream, Overalls, Denim, Disco'),
 bowler('Leon','Man, Classic, Umber, Happy, Shades, Afro, None, Ink, None, Shirt, Aloha, Tangerine, Sunshine, Flares, Cream, Disco'),
 bowler('Gia','Woman, Classic, Bronze, Happy, None, Long, None, Brown, None, T-shirt, Stars, Hot pink, Cream, Flares, Violet, Shuffle'),
 bowler('June','Woman, Stout, Porcelain, Happy, Round, Curls, None, Silver, None, Sweater, Solid, Lilac, Cream, Skirt, Navy, Shuffle'),
 bowler('Kofi','Man, Tall, Espresso, Cool, None, Crop, Goatee, Ink, Cap, T-shirt, Solid, Lime, Ink, Jeans, Denim, Robot'),
 bowler('Bea','Woman, Small, Honey, Happy, None, Ponytail, None, Brown, Headband, Hoodie, Solid, Coral, Cream, Jeans, Navy, Spin')
].map(b=>({...b,look:{...b.look,...seen[b.name]}}))
// Who stands behind the counters. Their kinds are in staff.js, and not for sale.
export const keepers={
 shop:bowler('Gloop','Blob, Classic, Fern, Happy, None, None, None, Ink, None, Shirt, Stripes, Cream, Turquoise, Trousers, Brown, Shuffle'),
 snacks:bowler('Webster','Spider, Classic, Grape, Happy, None, None, None, Ink, None, T-shirt, Stripes, Hot pink, Cream, Trousers, Ink, Disco')
}
// The regulars nobody plays as bowl on the lanes next door, a mix of both.
// Everybody, with old and new characters and people taking turns.
export const cast=characters.map((_,i)=>characters[i*7%characters.length]).flatMap((c,i)=>people[i]?[c,people[i]]:[c])
// What some characters have no place for. A sheet hides a shirt, but not its pattern, and
// a ghost floats, so it has no use for pants or shoes.
const smooth=['Frog','Mummy','Ghost','Fishbowl','Gumball machine']
export const shows=(key,{kind})=>!(smooth.includes(kind)&&['hair','beard','dye'].includes(key)||kind==='Ghost'&&['top','bottom','legs','hem','shoes','footwear'].includes(key))
export const sameLook=(a,b)=>!!a&&!!b&&order.every(key=>a[key]===b[key])
// `from` names the ready-made bowler a look started as. Without it, it is the one
// who has the most in common.
const ready=[...people,...characters],alike=(a,b)=>order.filter(key=>a[key]===b[key]).length
export const originOf=look=>ready.find(c=>c.name===look.from)??ready.reduce((best,c)=>alike(c.look,look)>alike(best.look,look)?c:best)
// Shirts and pants used to come in one piece.
const sets={Tuxedo:'Suit pants',Tracksuit:'Track pants','Space suit':'Space pants'}
const apart=look=>look.top==='Overalls'?{...look,top:'T-shirt',bottom:'Overalls'}:look.bottom==='Trousers'&&sets[look.top]?{...look,bottom:sets[look.top]}:look
// Anything missing or unknown falls back, so an old or damaged save still works.
export function cleanLook(look){
 if(!look||typeof look!=='object')return null
 const {from}=look,now=typeof from==='string'?look:apart(look)
 const clean=Object.fromEntries(order.map(key=>[key,parts[key].list.some(o=>o.name===now[key])?now[key]:cast[0].look[key]]))
 return {...clean,from:originOf({...clean,from}).name}
}
// What the pro shop calls a part of a look. One dye does for shirts, pants and trims.
const dyed=['main','trim','legs','hem']
export const itemOf=(key,name)=>(dyed.includes(key)&&name!=='Match'?'color':key)+':'+name
// The clothes, shoes and move that come with the bowler a look started as.
export const ownOf=look=>{const {look:own}=originOf(look);return new Set(order.map(key=>itemOf(key,own[key])))}
// The same bowler without what they may not wear. Their own clothes take its place.
export const fitted=(look,may)=>{const {look:own}=originOf(look);return {...look,...Object.fromEntries(order.filter(key=>!may(itemOf(key,look[key]))).map(key=>[key,own[key]]))}}
const pick=list=>list[Math.floor(Math.random()*list.length)]
// Colors that suit the newer characters.
const suits={Octopus:['Bubblegum','Grape','Candy red'],Dinosaur:['Fern','Slime','Marmalade'],Dragon:['Grape','Candy red','Fern'],Frog:['Slime','Fern'],Mummy:['Linen','Bone'],Ghost:['Snow','Linen'],Fishbowl:['Marmalade','Candy red','Frost'],'Gumball machine':['Candy red','Steel','Frost']}
// Someone new in the clothes of a ready-made bowler, mixed with whatever else is `open`.
export function randomLook(open=()=>true){
 // A prize is only worn on purpose.
 const from=pick(ready).name,own=ownOf({from}),choice=key=>parts[key].list.filter(o=>!isPrize(itemOf(key,o.name))&&(own.has(itemOf(key,o.name))||open(itemOf(key,o.name))))
 const look={...Object.fromEntries(order.map(key=>[key,pick(choice(key)).name])),from}
 // Most are people, in human skin tones. Creatures rarely wear hair.
 if(Math.random()<.6)look.kind=pick(['Man','Woman','Human'])
 if(['Man','Woman','Human'].includes(look.kind)){
   look.tone=pick(tones.slice(0,6)).name
   if(look.kind==='Woman')look.beard='None'
   if(look.kind!=='Human')look.dye=pick(['Ink','Brown','Auburn','Blonde','Silver'])
 }
 else{look.hair=Math.random()<.75?'None':look.hair;look.beard=Math.random()<.8?'None':look.beard}
 if(look.kind==='Skeleton'||look.kind==='Pin')look.tone='Bone'
 if(look.kind==='Pumpkin')look.tone='Marmalade'
 if(suits[look.kind]&&Math.random()<.7)look.tone=pick(suits[look.kind])
 if(smooth.includes(look.kind))look.hair=look.beard='None'
 if(Math.random()<.5)look.glasses='None'
 if(Math.random()<.45)look.hat='None'
 look.trim=pick(choice('trim').filter(o=>o.name!==look.main)).name
 return look
}
// A regular nobody else in the group is using.
export function dealLook(taken){
 const free=cast.filter(c=>!taken.some(look=>sameLook(look,c.look)))
 return {...pick(free.length?free:cast).look}
}
export const colorOf=(list,name)=>list.find(o=>o.name===name).color
