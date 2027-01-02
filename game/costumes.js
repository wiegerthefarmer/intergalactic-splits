// The prizes of the ranked seasons: a whole costume and a set of moves for every
// month, for the three best bowlers of its season. A costume goes over whatever
// somebody wears, on any body, and leaves the face and the hair. What is made
// for it alone is in regalia.js, and its moves are in seasonal.js.
const costume=(name,move,about,wear,rise=.3)=>({name,move,about,rise,wear:{...wear,footwear:'Bowling shoes'}})
// From January to December. `rise` is how far the hat stands above the head.
export const costumes=[
 costume('Frost Monarch','Blizzard','An ice crown, a fur collar and a frozen cape',{top:'Tuxedo',pattern:'Solid',main:'Sky',trim:'Cream',bottom:'Suit pants',legs:'Cream',hem:'Sky',shoes:'Silver'},.3),
 costume('Heartbreaker','Bullseye','Feathered wings, hearts on springs and a red velvet suit',{top:'Tuxedo',pattern:'Solid',main:'Cherry',trim:'Hot pink',bottom:'Suit pants',legs:'Cherry',hem:'Hot pink',shoes:'Hot pink'},.36),
 costume('Lucky Charm','Lucky jig','A buckled top hat, tails and a pot’s worth of gold',{top:'Tuxedo',pattern:'Solid',main:'Forest',trim:'Sunshine',bottom:'Suit pants',legs:'Ink',hem:'Sunshine',shoes:'Ink'},.42),
 costume('Cloudburst','Puddle jump','A rain hat, tall boots and a storm cloud of your own',{top:'Hoodie',pattern:'Solid',main:'Sunshine',trim:'Cobalt',bottom:'Track pants',legs:'Sunshine',hem:'Cobalt',shoes:'Cherry'},.72),
 costume('Royal Bee','Waggle dance','Four wings, a fuzzy collar and a sting',{top:'Sweater',pattern:'Stripes',main:'Sunshine',trim:'Ink',bottom:'Trousers',legs:'Ink',hem:'Sunshine',shoes:'Sunshine'},.36),
 costume('Solstice','Sunrise','A blazing sun behind your head and gold all over',{top:'T-shirt',pattern:'Flames',main:'Tangerine',trim:'Sunshine',bottom:'Flares',legs:'Cream',hem:'Sunshine',shoes:'Sunshine'},.42),
 costume('Firecracker','Lift-off','A star helmet, a fuse and two rockets on your back',{top:'Tracksuit',pattern:'Stars',main:'Cobalt',trim:'Cream',bottom:'Track pants',legs:'Cobalt',hem:'Cherry',shoes:'Cherry'},.32),
 costume('Shark Attack','Feeding time','Rows of teeth, a fin and a tail',{top:'Sweater',pattern:'Solid',main:'Denim',trim:'Silver',bottom:'Trousers',legs:'Denim',hem:'Silver',shoes:'Navy'},.36),
 costume('Drum Major','Big parade','A plumed hat, gold braid and epaulettes',{top:'Sweater',pattern:'Solid',main:'Cherry',trim:'Sunshine',bottom:'Suit pants',legs:'Cream',hem:'Cherry',shoes:'Ink'},.68),
 costume('Count Strikeula','Bat flight','Bat ears, a blood-red collar and a cape with claws',{top:'Tuxedo',pattern:'Solid',main:'Ink',trim:'Cherry',bottom:'Suit pants',legs:'Ink',hem:'Cherry',shoes:'Cherry'},.32),
 costume('Turkey Legend','Turkey trot','Three strikes in a row, with all the feathers',{top:'Sweater',pattern:'Solid',main:'Brown',trim:'Tangerine',bottom:'Trousers',legs:'Brown',hem:'Tangerine',shoes:'Tangerine'},.3),
 costume('Evergreen','Jingle hop','A tree with a star on top, and all the lights on',{top:'Sweater',pattern:'Solid',main:'Forest',trim:'Cherry',bottom:'Track pants',legs:'Forest',hem:'Sunshine',shoes:'Cherry'},.72)
]
export const months=['January','February','March','April','May','June','July','August','September','October','November','December']
// What a season is played for. The same costumes come around every year.
export const prizeOf=season=>costumes[(season-1)%12]
export const idsOf=({name,move})=>['costume:'+name,'move:'+move]
const mine=new Set(costumes.flatMap(idsOf))
export const isPrize=id=>mine.has(id)
export const monthFor=id=>months[costumes.findIndex(c=>idsOf(c).includes(id))]
const named=new Map(costumes.map(c=>[c.name,c]))
export const costumeOf=look=>named.get(look?.costume)
const covered=[...Object.keys(costumes[0].wear),'hat']
// Puts one thing on. Clothes would be hidden under a costume, so it comes off for
// them, and a costume brings its own move.
export function wear(look,key,name){
 const now={...look,[key]:name}
 if(covered.includes(key)||key==='glasses'&&name==='Visor')now.costume='None'
 if(key==='costume'&&costumeOf(now))now.move=costumeOf(now).move
 return now
}
// The look with the costume on. Its hat is one that only regalia.js knows.
export function dressed(look){
 const c=costumeOf(look)
 return c&&look.hat!==c.name?{...look,...c.wear,hat:c.name,glasses:look.glasses==='Visor'?'None':look.glasses}:look
}
