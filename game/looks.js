// What a bowler can look like. Looks are saved by name so these lists can grow.
export const tones=[
 {name:'Porcelain',color:'#ffd9bf'},{name:'Peach',color:'#f7b78e'},{name:'Honey',color:'#dd9560'},{name:'Bronze',color:'#b96f42'},
 {name:'Umber',color:'#8a4d2e'},{name:'Espresso',color:'#6b3d29'},{name:'Bone',color:'#f3ecd9'},{name:'Steel',color:'#9fb0c8'},
 {name:'Marmalade',color:'#f28a2e'},{name:'Slime',color:'#79d65a'},{name:'Frost',color:'#a9e2f7'},{name:'Grape',color:'#9a6be8'},
 {name:'Bubblegum',color:'#ff8fc4'},{name:'Smoke',color:'#5d6073'}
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
 kind:{label:'Character',list:[{name:'Man'},{name:'Woman'},{name:'Human',label:'Cartoon'},...named('Cat, Robot, Alien, Skeleton, Yeti, Pumpkin, Pin')]},
 build:{label:'Build',list:named('Classic, Tall, Stout, Small, Strong')},
 tone:{label:'Skin, fur or shell',list:tones},
 mood:{label:'Mood',list:named('Happy, Cool, Fierce, Goofy, Sleepy')},
 glasses:{label:'Glasses',list:named('None, Round, Shades, Visor, Stars, Eyepatch')},
 hair:{label:'Hair',list:named('None, Crop, Pompadour, Afro, Mohawk, Long, Bob, Bun, Braids, Curls, Spikes, Side part, Ponytail, Waves, Short afro')},
 beard:{label:'Beard',list:named('None, Moustache, Handlebar, Goatee, Full beard, Stubble')},
 dye:{label:'Hair color',list:dyes},
 hat:{label:'Hat',list:named('None, Cap, Beanie, Headband, Cowboy, Crown, Headphones, Propeller')},
 top:{label:'Outfit',list:named('Bowling shirt, Varsity, Hoodie, Overalls, Tank top, Tuxedo, Tracksuit, Space suit, T-shirt, Polo, Shirt, Sweater')},
 pattern:{label:'Pattern',list:named('Solid, Panels, Stripes, Aloha, Plaid, Flames, Leopard, Stars, Checks')},
 main:{label:'Main color',list:dyes},
 trim:{label:'Second color',list:dyes},
 bottom:{label:'Bottoms',list:named('Trousers, Flares, Shorts, Skirt, Jeans')},
 legs:{label:'Bottoms color',list:dyes},
 move:{label:'Victory move',list:named('Disco, Robot, Air guitar, Flex, Spin, Shuffle, Power punch, Drum solo, Moon bounce, Surf, Windmill, Victory march')},
 // Rental shoes take the shirt's colors unless a pair is picked.
 shoes:{label:'Bowling shoes',list:[{name:'Match',color:'linear-gradient(135deg,#fff 48%,#24212f 52%)'},...dyes]}
}
export const tabs=[
 {name:'Bowlers',keys:[]},
 {name:'Body',keys:['kind','build','tone']},
 {name:'Face',keys:['mood','glasses','beard']},
 {name:'Hair',keys:['hair','dye','hat']},
 {name:'Outfit',keys:['top','pattern','main','trim','bottom','legs','shoes']},
 {name:'Move',keys:['move']}
]
const order=Object.keys(parts)
const bowler=(name,text)=>{
 const picks=text.split(', ')
 return {name,look:Object.fromEntries(order.map((key,i)=>[key,picks[i]??'Match']))}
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
// Twelve characters.
export const characters=[
 bowler('Duke','Human, Tall, Peach, Cool, Shades, Pompadour, None, Ink, None, Bowling shirt, Panels, Turquoise, Cream, Trousers, Ink, Air guitar'),
 bowler('Dolores','Human, Stout, Porcelain, Fierce, Round, Curls, None, Lilac, None, Bowling shirt, Leopard, Hot pink, Sunshine, Skirt, Ink, Shuffle'),
 bowler('Disco Ray','Human, Classic, Umber, Happy, Stars, Afro, Handlebar, Ink, None, Tuxedo, Solid, Violet, Sunshine, Flares, Violet, Disco'),
 bowler('Kiki','Human, Classic, Honey, Fierce, None, Mohawk, None, Lime, None, Tank top, Flames, Ink, Tangerine, Trousers, Cherry, Air guitar'),
 bowler('Big Mo','Human, Strong, Peach, Happy, None, None, Full beard, Tangerine, None, Overalls, Plaid, Cherry, Ink, Trousers, Cobalt, Flex'),
 bowler('Zuzu','Human, Small, Bronze, Cool, None, Braids, None, Hot pink, Propeller, Hoodie, Stars, Sunshine, Cobalt, Shorts, Cobalt, Spin'),
 bowler('Biscuit','Cat, Stout, Marmalade, Sleepy, None, None, None, Ink, None, Bowling shirt, Aloha, Cobalt, Coral, Shorts, Cream, Shuffle'),
 bowler('Bolt','Robot, Classic, Steel, Happy, None, None, None, Ink, None, Space suit, Solid, Tangerine, Turquoise, Trousers, Silver, Robot'),
 bowler('Glorp','Alien, Small, Slime, Goofy, None, None, None, Ink, Headphones, Hoodie, Checks, Violet, Hot pink, Trousers, Ink, Disco'),
 bowler('Slim Bones','Skeleton, Tall, Bone, Happy, None, None, None, Ink, Cowboy, Tuxedo, Solid, Ink, Cherry, Trousers, Ink, Robot'),
 bowler('Brrnard','Yeti, Strong, Frost, Goofy, None, None, None, Cream, Beanie, Varsity, Stripes, Cherry, Cream, Shorts, Cobalt, Flex'),
 bowler('Kingpin','Pin, Classic, Bone, Cool, None, None, Moustache, Ink, Crown, Varsity, Solid, Cherry, Sunshine, Trousers, Ink, Spin')
]
// People in the hall behind the lanes, who are never seen bowling.
export const locals=[
 bowler('Gus','Man, Classic, Espresso, Happy, Round, Short afro, Moustache, Silver, None, Sweater, Checks, Tangerine, Brown, Trousers, Brown, Shuffle'),
 bowler('Rosa','Woman, Classic, Umber, Happy, None, Curls, None, Ink, None, T-shirt, Stripes, Sunshine, Navy, Jeans, Denim, Disco'),
 bowler('Theo','Man, Tall, Peach, Cool, None, Waves, Stubble, Auburn, None, Hoodie, Solid, Cobalt, Cream, Jeans, Ink, Shuffle'),
 bowler('Nina','Woman, Small, Honey, Goofy, Stars, Bun, None, Hot pink, None, Tank top, Solid, Violet, Sunshine, Skirt, Ink, Spin'),
 bowler('Ivy','Woman, Tall, Porcelain, Happy, None, Bob, None, Auburn, None, Tracksuit, Panels, Cherry, Cream, Trousers, Cherry, Spin'),
 bowler('Frankie','Man, Small, Honey, Goofy, Shades, Pompadour, None, Ink, None, Varsity, Solid, Cobalt, Sunshine, Jeans, Navy, Air guitar'),
 bowler('Omar','Man, Stout, Bronze, Happy, None, Crop, Full beard, Ink, None, Shirt, Stripes, Cherry, Cream, Trousers, Ink, Flex'),
 bowler('Penny','Woman, Classic, Peach, Happy, Round, Braids, None, Blonde, None, Overalls, Checks, Turquoise, Cream, Trousers, Denim, Disco'),
 bowler('Leon','Man, Classic, Umber, Happy, Shades, Afro, None, Ink, None, Shirt, Aloha, Tangerine, Sunshine, Flares, Cream, Disco'),
 bowler('Gia','Woman, Classic, Bronze, Happy, None, Long, None, Brown, None, T-shirt, Stars, Hot pink, Cream, Flares, Violet, Shuffle'),
 bowler('June','Woman, Stout, Porcelain, Happy, Round, Curls, None, Silver, None, Sweater, Solid, Lilac, Cream, Skirt, Navy, Shuffle'),
 bowler('Kofi','Man, Tall, Espresso, Cool, None, Crop, Goatee, Ink, Cap, T-shirt, Solid, Lime, Ink, Jeans, Denim, Robot'),
 bowler('Bea','Woman, Small, Honey, Happy, None, Ponytail, None, Brown, Headband, Hoodie, Solid, Coral, Cream, Jeans, Navy, Spin')
]
// The regulars nobody plays as bowl on the lanes next door, a mix of both.
export const cast=characters.flatMap((c,i)=>people[i]?[c,people[i]]:[c])
// Anything missing or unknown falls back, so an old or damaged save still works.
export function cleanLook(look){
 if(!look||typeof look!=='object')return null
 return Object.fromEntries(order.map(key=>[key,parts[key].list.some(o=>o.name===look[key])?look[key]:cast[0].look[key]]))
}
export const sameLook=(a,b)=>!!a&&!!b&&order.every(key=>a[key]===b[key])
const pick=list=>list[Math.floor(Math.random()*list.length)]
export function randomLook(open=()=>true){
 const look=Object.fromEntries(order.map(key=>[key,pick(parts[key].list.filter(o=>open(key+':'+o.name))).name]))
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
 if(Math.random()<.5)look.glasses='None'
 if(Math.random()<.45)look.hat='None'
 while(look.trim===look.main)look.trim=pick(dyes).name
 return look
}
// A regular nobody else in the group is using.
export function dealLook(taken){
 const free=cast.filter(c=>!taken.some(look=>sameLook(look,c.look)))
 return {...pick(free.length?free:cast).look}
}
export const colorOf=(list,name)=>list.find(o=>o.name===name).color
