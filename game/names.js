// Names that other people see. The server uses this file too.
// The longest name. The field in friends.html has the same number.
export const nameLimit=15
// Words nobody should read on a public board, lightly scrambled so that nobody
// has to read them here either. The first list counts anywhere in a name, and
// the second only as a whole word.
const plain=text=>text.replace(/[a-z]/g,c=>String.fromCharCode((c.charCodeAt(0)-84)%26+97)).split(' ')
const strong=plain('shpx fuvg phag avttre avttn snttbg juber fyhg chffl nffubyr ovgpu onfgneq intvan qvyqb jnaxre oybjwbo unaqwbo uvgyre genaal wvmm phzfubg obyybpx nefrubyr pbpxfhpx qvpxurnq crqbcu cnrqbcu znfgheo avtyrg wvtnobb wvttnobb jrgonpx enturnq gbjryurnq fnaqavt qvpxsnpr qvpxubyr qvpxfhpx qvpxyvpx qvpxjnq qvpxont qvpxyrff qvpxohgg qvpxcvp ovtqvpx ovtpbpx uhtrpbpx uhtrqvpx zlpbpx zlqvpx fznyyqvpx gvalqvpx fhpxzl yvpxzl rngzlnff xvffzlnff oybjzr wnpxnff qhzonff sngnff nffung nffjvcr nffsnpr nffyvpx nffzhapu ohggubyr ohggcyht ohggshpx ohggfrk onyyfnpx tnatonat evzwbo sbbgwbo qrrcguebng wrexbss wnpxbss jnaxbss pyvgbevf oyhzcxva ohxxnxr phaavyvat sryyngvb rwnphyng betnfz fpebghz grfgvpyr uragnv cbeauho cbeafgne furznyr ynqlobl wnvyonvg orfgvnyvgl pnzrygbr dhrrs fjnfgvxn fvrturvy juvgrcbjre arbanmv ubybpnhfg nhfpujvgm xvyylbhefrys xvyyhefrys puvyqzbyrfg zbyrfgre encrlbh ovngpu orrbgpu sphx sipx cuhpx ohatubyr pernzcvr tbngfr crqborne cbeabt shx spx ahgfnpx zbgures inssnaphyb nefpuybpu uherafbua')
const whole=new Set(plain('nff nefr pbpx qvpx phz gvgf gvg snt ubzb encr nahf nany frk pbba fcvp puvax tbbx qlxr cevpx fynt fcrez obbo obbof crqb cnrqb xxx anmv jnax ubr encvfg xvxr ergneq cbea gjng cravf ergneqrq cbeab gjngf nffrf nefrf pbpxf qvpxf pyvg pyvgf fchax ubeal cnxv cnxvf jbt jbtf tlccb avt avtf avtt sntf ubzbf encrq encre encrf encvat encvfgf puvaxf fcvpf tbbxf xvxrf ubrf obare obaref crqbf cnrqbf anmvf ergneqf cevpxf fyntf jnaxf jnaxvat genaavrf abapr phzf cravfrf cvff cvffrq cvffvat cvffre cvffbss fug ovpurf cuhx shd ahqrf gvggl gvggvrf obbovrf obbovr zvys zvysf srypu ornare ornaref qnexvr qnexvrf pbbaf tlcb fcnfgvp dhrns cbba fbqbzl encrl ahqr rebgvp frkb ubront xlf vaprfg chor chorf fpuybat cbbagnat chgn chgb chgnf zvreqn pnoeba craqrwb znevpba chgnva fnybcr pbaaneq raphyr fpurvffr sbgmr jvpufre pnmmb fgebamb xhejn puhw'))
// Real names and words that happen to contain one of the first list.
const fine=new RegExp(plain('fphagubecr|fuvgn(?!f)|zvfuvg|favttre|fuvgpu(?=pbpx|ra|zna|vat)|fyhg(?=u|geryy|fx|mx|ba|grezna)|fyhgm|penturnq|yvifuvg|yvsfuvg|ehfuvg|zbevfuvg|lbfuvg|juvgyre|qnphagb|onfgneqv$|onfgneqb$|shxhqn|shxh|shxv|shxn|shxr').join(' '),'g')
const digits={0:'o',1:'i',3:'e',4:'a',5:'s',6:'g',7:'t',8:'b',9:'g','@':'a','$':'s','!':'i','|':'i','+':'t','€':'e'}
// Letters of other alphabets that look like ours, for names that mix them.
const twins=Object.fromEntries([...'аaеeоoрpсcуyхxіiѕsјjкkтtмmнhвbαaεeοoρpυuιiκkτtνv'.matchAll(/(.)(.)/gu)].map(m=>[m[1],m[2]]))
const squeeze=text=>text.replace(/(.)\1+/g,'$1')
// A strong word inside one part of a name counts. Across a space it has to fill whole
// parts, so that someone's first and last name do not make one together.
function holds(parts,list){
 const all=parts.join(''),edges=new Set([0]);let n=0
 for(const p of parts)edges.add(n+=p.length)
 return list.some(w=>{
   if(parts.some(p=>p.includes(w)))return true
   for(let i=all.indexOf(w);i>=0;i=all.indexOf(w,i+1))if(edges.has(i)&&edges.has(i+w.length))return true
   return false
 })
}
// The boards ask about the same names over and over.
const known=new Map()
export function rude(name){
 name=String(name)
 if(!known.has(name)){
   if(known.size>=5000)known.clear()
   known.set(name,judge(name))
 }
 return known.get(name)
}
function judge(name){
 const typed=name.normalize('NFKD').replace(/[\p{M}\p{Cf}]/gu,''),mixed=/[a-z]/i.test(typed)
 // "BigWord" is two words.
 const text=[...typed.replace(/(\p{Ll})(\p{Lu})/gu,'$1 $2').toLowerCase()].map(c=>mixed&&twins[c]||c).join('')
 const joined=[...typed.toLowerCase()].map(c=>mixed&&twins[c]||c).join('')
 const read=(text,one)=>[...text].map(c=>one&&'1!|'.includes(c)?'l':digits[c]??c).join('')
 // Some are also real names, as in Dick Weber and Dick Van Dyke.
 const words=t=>t.replace('van '+plain('qlxr')[0],'vandam').replace(/^(\w{4}) (?=[a-z]{3,}$|vandam)/,(all,w)=>w===plain('qvpx')[0]?'':all).split(/[^a-z]+/)
 for(const t of new Set([text,read(text),read(text,true)]))if(words(t).some(w=>whole.has(w)))return true
 for(const t of new Set([joined,read(joined),read(joined,true)])){
   const parts=t.split(/\s+/).map(p=>p.replace(/[^a-z]/g,'').replace(fine,w=>'.'.repeat(w.length))).filter(Boolean),letters=parts.join('')
   // Stretched letters are a common way around a filter.
   if(holds(parts,strong)||parts.some(p=>/(.)\1\1/.test(p))&&holds(parts.map(squeeze),strong.map(squeeze)))return true
   // Letters apart, like "a b c" or "a.b.c". A single last letter is more likely an initial.
   if((parts.length<2||parts.every(p=>p.length===1)||parts.at(-1).length>1)&&whole.has(letters))return true
 }
 // Stars in place of letters.
 return (joined.match(/[a-z][a-z*#]*[*#][a-z*#]*[a-z]/g)??[]).some(w=>{const like=new RegExp('^'+w.replace(/[*#]/g,'.')+'$');return strong.some(s=>like.test(s))||[...whole].some(s=>like.test(s))})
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
