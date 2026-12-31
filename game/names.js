// Names that other people see. The server uses this file too.
// The longest name. The field in friends.html has the same number.
export const nameLimit=15
// Words nobody should read on a public board, lightly scrambled so that nobody
// has to read them here either. The first list counts anywhere in a name, and
// the second only as a whole word.
const plain=text=>text.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ')
const strong=plain('shpx fuvg phag avttre avttn snttbg juber fyhg chffl nffubyr ovgpu onfgneq intvan qvyqb jnaxre oybjwbo unaqwbo uvgyre genaal wvmm phzfubg obyybpx nefrubyr pbpxfhpx qvpxurnq crqbcu cnrqbcu znfgheo')
const whole=plain('nff nefr pbpx qvpx phz gvgf gvg snt ubzb encr nahf nany frk pbba fcvp puvax tbbx qlxr cevpx fynt fcrez obbo obbof crqb cnrqb xxx anmv jnax ubr encvfg xvxr ergneq cbea gjng cravf ergneqrq cbeab gjngf')
// Real names and words that happen to contain one of the first list.
const fine=/scunthorpe|shita(?!s)|mishit|snigger/g
const digits={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a','$':'s','!':'i','|':'i','+':'t'}
const squeeze=text=>text.replace(/(.)\1+/g,'$1')
export function rude(name){
 const text=String(name).normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
 const read=[...text].map(c=>digits[c]??c).join(''),letters=read.replace(/[^a-z]/g,'').replace(fine,'')
 // Stretched letters are a common way around a filter.
 const stretched=/(.)\1\1/.test(letters)&&squeeze(letters)
 return strong.some(w=>letters.includes(w)||stretched&&stretched.includes(squeeze(w)))||
   [read,text].some(t=>t.split(/[^a-z]+/).some(w=>whole.includes(w)))||whole.includes(letters)
}
export const unnamed=name=>/^(player( [1-9])?)?$/i.test(String(name??'').trim())
const spare='Ace, Ziggy, Pepper, Rocket, Domino, Maple, Cosmo, Dizzy, Peaches, Turbo, Olive, Buster, Pickles, Scout, Waffles, Jet, Clover, Mango, Ringo, Tango, Poppy, Bingo, Nacho, Sparky, Pixel, Mochi, Dash, Hazel, Rusty, Kit, Lucky, Marble, Otis, Juno, Skipper, Tulip, Fizz, Bongo, Comet, Ember, Gizmo, Honey, Indigo, Jolly, Koda, Lemon, Moxie, Noodle, Onyx, Pogo'.split(', ')
// Whoever types no name gets two of these, dealt at random, so that few people share one.
const firsts='Cosmic, Turbo, Neon, Dizzy, Lucky, Fuzzy, Rocket, Groovy, Mighty, Sneaky, Jolly, Funky, Wobbly, Zippy, Golden, Lunar, Solar, Disco, Snappy, Bouncy, Sleepy, Speedy, Crispy, Jazzy, Breezy, Spicy, Magic, Velvet, Electro, Astro'.split(', ')
const lasts='Waffle, Comet, Pickle, Noodle, Badger, Otter, Mango, Rocket, Moose, Taco, Pepper, Gizmo, Falcon, Domino, Pretzel, Panda, Muffin, Walrus, Llama, Bagel, Meteor, Nacho, Penguin, Raccoon, Tulip, Yeti, Biscotti, Lobster, Marble, Pancake'.split(', ')
export function randomName(taken=[]){
 for(let i=0;i<50;i++){
   const name=firsts[Math.floor(Math.random()*firsts.length)]+' '+lasts[Math.floor(Math.random()*lasts.length)]
   if(name.length<=nameLimit&&!/^(\w+) \1$/.test(name)&&!taken.some(n=>n.toLowerCase()===name.toLowerCase()))return name
 }
 return 'Bowler '+Math.floor(1000+Math.random()*9000)
}
// The same look always gets the same name.
export function nickname(look,taken=[]){
 const n=[...Object.values(look??{}).join()].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261)
 for(let i=0;i<spare.length;i++){const name=spare[(n+i)%spare.length];if(!taken.includes(name))return name}
 return spare[0]
}
