const maker=artistsOS.find(a=>a.id==='shams')
const routes=['artists','objects','decks']
let returnFocus
function sheetClosed(){
  $('sheet').inert=true
  if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true})
  returnFocus=null
}
$('sheet').inert=true
new MutationObserver(()=>{
  if(!$('sheet').classList.contains('on'))return
  $('sheet').inert=false
  $('panel').scrollTop=0
  $('panel').querySelector('.x')?.focus({preventScroll:true})
}).observe($('sheet'),{attributes:true,attributeFilter:['class']})
$('bagbtn').addEventListener('click',()=>{returnFocus=$('bagbtn')},true)
document.addEventListener('keydown',e=>{
 if(V.classList.contains('on')){
   if(e.key==='Tab'){
     const buttons=[...V.querySelectorAll('button')].filter(b=>b.offsetWidth)
     e.preventDefault()
     buttons[(buttons.indexOf(document.activeElement)+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus()
   }
   return
 }
 if(!$('sheet').classList.contains('on'))return
 if(e.key==='Escape')closeSheet()
 if(e.key!=='Tab')return
 const items=$('panel').querySelectorAll('button,a,select')
 const first=items[0],last=items[items.length-1]
 if(e.shiftKey&&document.activeElement===first){last.focus();e.preventDefault()}
 if(!e.shiftKey&&document.activeElement===last){first.focus();e.preventDefault()}
})
function piece(i,b){
 returnFocus=b
 openPiece(i)
 const preview=$('panel').querySelector('.cut')
 const photo=$('panel').querySelector('.ph')
 function zoomable(img,mode){
   const btn=document.createElement('button')
   btn.className='zoom-piece'
   btn.setAttribute('aria-label',mode==='use'?'Enlarge in-use photo':'Enlarge piece')
   img.replaceWith(btn)
   btn.append(img)
   btn.onclick=()=>openViewer(i,mode)
   return btn
 }
 const cut=zoomable(preview,'cut')
 if(photo){
   const use=zoomable(photo,'use')
   use.hidden=true
   const toggle=document.createElement('button')
   toggle.className='alt-photo'
   toggle.textContent='See it in use'
   toggle.onclick=()=>{
     use.hidden=!use.hidden
     cut.hidden=!use.hidden
     toggle.textContent=use.hidden?'See it in use':'See the piece'
   }
   cut.after(toggle)
 }
}
function changeJourney(st){
 if(st==='room')PARENT.room='door'
 if($('sheet').classList.contains('on'))closeSheet()
 $('journey').hidden=!routes.includes(st)
 for(const id of routes)$(id).hidden=id!==st
 document.querySelectorAll('#journey header button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.route===st))
}
const bags=['Shab','Mehrab','Dhoop-Chhaon','Mehfil','Basant']
for(const card of grid.children)if(bags.includes(P[card.dataset.i][0]))card.classList.add('bag-piece')
const collections={
 All:()=>true,
 Ornaments:name=>!bags.includes(name),
 Bags:name=>bags.includes(name)
}
Object.assign(FAM,{
 horses:[...FAM.horses,'Chetak'],dogs:[...FAM.dogs,'Topiwala'],
 festive:[...FAM.festive,'Deodar','Jaam'],home:[...FAM.home,'Gharonda','Nazar'],
 sea:['Lehar'],flowers:['Mehfil','Basant']
})
let category='All'
const motif=document.createElement('button')
const choices=document.createElement('div')
choices.id='motifList'
motif.setAttribute('aria-controls',choices.id)
function expandMotifs(open){
 choices.hidden=!open
 motif.setAttribute('aria-expanded',open)
 motif.textContent=(motif.value||'All motifs')+(open?'  −':'  +')
}
motif.onclick=()=>expandMotifs(choices.hidden)
function showObjects(group,filter=''){
 category=group
 const entries=P.map((p,i)=>({p,i})).filter(({p})=>collections[group](p[0]))
 motif.value=filter
 expandMotifs(false)
 choices.replaceChildren()
 for(const [key,list] of [['',[]],...Object.entries(FAM)]){
  if(key&&!entries.some(({p})=>list.includes(p[0])))continue
  const option=document.createElement('button')
  option.textContent=key||'All motifs'
  option.setAttribute('aria-pressed',key===filter)
  option.onclick=()=>{showObjects(group,key);motif.focus({preventScroll:true})}
  choices.append(option)
 }
 for(const b of $('families').querySelectorAll(':scope > button'))if(b!==motif)b.setAttribute('aria-pressed',b.textContent===group)
 shutAll(null)
 for(const c of grid.children){
  const name=P[c.dataset.i][0]
  c.hidden=!collections[group](name)||!!(filter&&!FAM[filter].includes(name))
 }
}
function browse(group,push=true){
 showObjects(group)
 if(cur!=='coll')go('coll',push)
 else scrollTo(0,0)
 $('families').querySelector('[aria-pressed=true]').focus({preventScroll:true})
}
for(const group of Object.keys(collections)){
 if(!P.some(p=>collections[group](p[0])))continue
 const tab=document.createElement('button')
 tab.textContent=group
 tab.onclick=()=>browse(group)
 $('families').append(tab)
}
for(const [i,group] of ['Ornaments','Bags','Boxes'].entries()){
 const deck=document.createElement('button')
 const soon=group==='Boxes'
 const pile=document.createElement('span')
 pile.className='pile'
 for(let j=2;j>=0;j--){
  const layer=document.createElement('span')
  layer.className='card dr sheer w2 '+(i===1?'r':'g')
  layer.dataset.c=['g','r','b'][i]
  const frame=grid.children[[0,2,3][i]].querySelector('.frame').cloneNode(true)
  frame.querySelectorAll('.s2').forEach(el=>el.remove())
  frame.querySelector('.inside').replaceChildren()
  layer.append(frame)
  layer.style.setProperty('--turn',(j===2?-9:j===1?6:0)+'deg')
  pile.append(layer)
 }
 const count=document.createElement('small')
 count.textContent=soon?'Coming soon':P.filter(p=>collections[group](p[0])).length+' pieces'
 if(!soon&&!P.some(p=>collections[group](p[0])))count.textContent='Coming soon'
 deck.append(pile,group,count)
 deck.disabled=soon||!P.some(p=>collections[group]?.(p[0]))
 deck.onclick=()=>browse(group)
 $('stacks').append(deck)
}
$('allPieces').onclick=()=>browse('All')
motif.onchange=()=>showObjects(category,motif.value)
$('families').append(motif,choices)
for(const a of artistsOS){
 const el=document.createElement('article')
 el.innerHTML='<img src="'+a.image+'" alt=""><div><small>'+a.place+' · '+a.craft+'</small><h2>'+a.name+'</h2><a href="'+a.film+'">Experience →</a><a href="'+a.shop+'">Shop objects →</a></div>'
 if(a===maker)for(const link of el.querySelectorAll('a[href$="#objects"]'))link.onclick=e=>{e.preventDefault();go(link.hash.slice(1))}
 $('directory').append(el)
}
for(const b of document.querySelectorAll('#journey [data-route]'))b.onclick=()=>{
 if(b.dataset.route==='objects'){browse('All');return}
 if(cur!==b.dataset.route)go(b.dataset.route)
}
PARENT.room='door'
$('otherRoad').onclick=()=>go('objects')
bagCount()
if(arrival==='coll')go('coll',false)
if(routes.includes(arrival)){
 addEventListener('load',()=>{if(cur===arrival)scrollTo(0,0)},{once:true})
 history.replaceState({st:arrival},'','#'+arrival)
 go(arrival,false)
}
