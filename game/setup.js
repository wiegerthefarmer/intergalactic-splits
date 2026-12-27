// Player setup: who is bowling, plus the bowlers saved on this device.
const key='neon-lanes.players',limit=12,seats=4
const $=s=>document.querySelector(s)
const same=(a,b)=>a.trim().toLowerCase()===b.trim().toLowerCase()
const isDefault=name=>/^(Player [1-4])?$/i.test(name.trim())
const blank=()=>({name:'',hand:1,bumpers:false})
function clean(list,max){
 return (Array.isArray(list)?list:[]).filter(p=>typeof p?.name==='string').slice(0,max)
  .map(p=>({name:p.name.trim().slice(0,12),hand:p.hand===-1?-1:1,bumpers:p.bumpers===true}))
}
// Storage can be blocked or hold bad data. The game still starts, without saved players.
function load(){
 let data
 try{data=JSON.parse(localStorage.getItem(key))}catch{}
 return {known:clean(data?.known,limit).filter(p=>p.name),lineup:clean(data?.lineup,seats)}
}
function save(data){
 try{localStorage.setItem(key,JSON.stringify(data))}catch{}
}
export const lastLineup=()=>load().lineup
export function remember(players){
 const lineup=players.map(({name,hand,bumpers})=>({name:isDefault(name)?'':name,hand,bumpers}))
 const known=[]
 for(const p of [...lineup,...load().known])
  if(p.name&&!known.some(k=>same(k.name,p.name)))known.push(p)
 save({known:known.slice(0,limit),lineup})
}
function forget(name){
 const data=load()
 data.known=data.known.filter(p=>!same(p.name,name))
 save(data)
}
function button(text,action){
 const b=document.createElement('button')
 b.textContent=text;b.onclick=action
 return b
}
// Fills the setup form and returns a function that reads the chosen players.
export function playerSetup(lineup,start){
 const rows=Array.from({length:seats},(_,i)=>{
  const p=lineup[i]
  return p?{name:isDefault(p.name)?'':p.name,hand:p.hand,bumpers:p.bumpers}:blank()
 })
 let count=Math.max(1,lineup.length),editing=false
 const names=$('#names'),counts=$('#counts'),previous=$('#previous'),chips=$('#chips'),edit=$('#edit')
 const seat=name=>rows.slice(0,count).findIndex(p=>same(p.name,name))
 function select(n){
  for(let i=count;i<n;i++)if(rows.slice(0,i).some(p=>p.name&&same(p.name,rows[i].name)))rows[i]=blank()
  count=n;render()
 }
 function choose(p){
  const taken=seat(p.name)
  if(taken>=0){
   rows.splice(taken,1);rows.push(blank())
   count=Math.max(1,count-1)
  }else{
   let i=seat('')
   if(i<0)i=count++
   rows[i]={...p}
  }
  render()
 }
 function renderChips(){
  const {known}=load()
  previous.hidden=!known.length
  edit.textContent=editing?'Done':'Edit'
  const full=count===seats&&seat('')<0
  chips.replaceChildren(...known.map(p=>{
   if(editing){
    const b=button(p.name+' ×',()=>{forget(p.name);renderChips();(chips.firstChild??names.querySelector('input')).focus()})
    b.setAttribute('aria-label','Forget '+p.name)
    return b
   }
   const playing=seat(p.name)>=0
   const b=button(p.name,()=>{
    choose(p)
    Array.from(chips.children).find(el=>el.textContent===p.name)?.focus()
   })
   b.setAttribute('aria-pressed',String(playing))
   b.disabled=full&&!playing
   return b
  }))
 }
 function render(){
  counts.replaceChildren(...rows.map((_,i)=>{
   const b=button(i+1,()=>{select(i+1);counts.children[i].focus()})
   b.setAttribute('aria-label',i?i+1+' players':'1 player')
   b.setAttribute('aria-pressed',String(i+1===count))
   return b
  }))
  names.replaceChildren(...rows.slice(0,count).map((p,i)=>{
   const row=document.createElement('div'),input=document.createElement('input'),hand=document.createElement('select')
   row.className='playerRow'
   input.placeholder='Player '+(i+1);input.maxLength=12;input.value=p.name
   input.autocomplete='off';input.enterKeyHint=i<count-1?'next':'go'
   input.setAttribute('aria-label',input.placeholder)
   hand.setAttribute('aria-label',input.placeholder+' throwing hand')
   hand.add(new Option('Right','1'));hand.add(new Option('Left','-1'))
   const rails=button('',()=>{p.bumpers=!p.bumpers;show()})
   rails.setAttribute('aria-label',input.placeholder+' bumpers')
   function show(){
    hand.value=String(p.hand)
    rails.textContent=p.bumpers?'On':'Off'
    rails.setAttribute('aria-pressed',String(p.bumpers))
   }
   show()
   input.onfocus=()=>input.select()
   input.oninput=()=>{
    p.name=input.value
    // Typing a saved name brings back that bowler's settings.
    const saved=load().known.find(k=>same(k.name,p.name))
    if(saved){p.hand=saved.hand;p.bumpers=saved.bumpers;show()}
    renderChips()
   }
   input.onkeydown=e=>{
    if(e.key!=='Enter'||e.isComposing)return
    e.preventDefault()
    if(i<count-1)names.children[i+1].firstChild.focus()
    else start()
   }
   hand.onchange=()=>p.hand=+hand.value
   row.append(input,hand,rails)
   return row
  }))
  renderChips()
 }
 edit.onclick=()=>{editing=!editing;renderChips()}
 render()
 return ()=>rows.slice(0,count).map((p,i)=>({...p,name:p.name.trim()||'Player '+(i+1)}))
}
