const $=id=>document.getElementById(id)
const data=catalog.map(([name,group,mrp,price],id)=>({name,group,mrp,price,id,save:mrp-price,discount:100*(mrp-price)/mrp}))
const cats=['All',...new Set(data.map(p=>p.group))]
const money=n=>'₹'+n.toLocaleString('en-IN')
const pct=p=>Math.round(p.discount)+'%'
const key='maskman-saved-v1'
let saved=new Set(),chosen=new Set(),category='All',only=false
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(id=>data[id]))}catch{$('storage').textContent='Session only'}
const paths=[
'M31 9h38q6 0 6 6v70q0 6-6 6H31q-6 0-6-6V15q0-6 6-6M44 17h12M44 82h12',
'M13 69V19h74v50ZM5 70h90l-7 10H12ZM42 75h16',
'M10 65l6-34q17 17 31 0l17 19 26 10q5 2 5 10v6H9ZM10 67h84M44 47l11-7M51 55l11-8',
'M35 23l3-17h24l3 17M35 77l3 17h24l3-17M50 20a30 30 0 1 0 .1 0M50 32v18l14 8',
'M8 48l42-35 42 35M20 39v46h60V39M41 85V57h18v28',
'M32 40h36v48H32ZM40 40V26h20v14M50 26V12h17M40 55h20M40 64h12'
]
const colors=['#c3b0fc','#a4e3fa','#ffc395','#ddf89b','#fac0d9','#a5e7cf']
function art(p){
 const n=cats.indexOf(p.group)-1
 return `<div class="art" style="background:${colors[n]}"><small>${p.group}</small><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${paths[n]}"/></svg><b>−${pct(p)}</b></div>`
}
$('categories').innerHTML=cats.map(c=>`<button>${c}</button>`).join('')
function render(){
 const terms=$('search').value.toLowerCase().split(/\s+/)
 const max=$('budget').value===''?Infinity:Math.max(0,Number($('budget').value))
 const items=data.filter(p=>(!only||saved.has(p.id))&&(category==='All'||category===p.group)&&p.price<=max&&terms.every(t=>(p.name+' '+p.group).toLowerCase().includes(t)))
 const sort={low:(a,b)=>a.price-b.price,high:(a,b)=>b.price-a.price,discount:(a,b)=>b.discount-a.discount,save:(a,b)=>b.save-a.save}[$('sort').value]
 if(sort)items.sort(sort)
 $('saved').textContent=(only?'♥':'♡')+' Saved ('+saved.size+')'
 $('saved').setAttribute('aria-pressed',only)
 for(const el of $('categories').children)el.setAttribute('aria-pressed',el.textContent===category)
 $('count').textContent=items.length+(only?' saved':'')+(items.length===1?' product':' products')
 $('results').innerHTML=items.map(p=>`<article>${art(p)}<h3>${p.name}</h3><div class="price">${money(p.price)} <s>${money(p.mrp)}</s></div><p>Save ${money(p.save)}</p><div class="row"><button data-add="${p.id}" aria-label="Compare ${p.name}" aria-pressed="${chosen.has(p.id)}">${chosen.has(p.id)?'✓ Added':'+ Compare'}</button><button data-save="${p.id}" aria-label="Save ${p.name}" aria-pressed="${saved.has(p.id)}">${saved.has(p.id)?'♥':'♡'}</button></div></article>`).join('')||'<p>'+(only&&!saved.size?'Tap the heart on a product to save it.':'No matches. Try another brand or raise the budget.')+'</p>'
 $('tray').hidden=!chosen.size
 $('status').textContent=chosen.size===1?'Pick one more':chosen.size+' of 3 selected'
 $('compare').disabled=chosen.size<2
}
function reset(){
 category='All';only=false
 $('search').value=$('budget').value=''
 $('sort').value='default'
 render()
}
$('categories').onclick=e=>{if(e.target.matches('button')){category=e.target.textContent;render()}}
$('saved').onclick=()=>{only=!only;render()}
$('search').oninput=$('budget').oninput=$('sort').onchange=render
$('reset').onclick=reset
$('clear').onclick=()=>{chosen.clear();render();$('count').tabIndex=-1;$('count').focus({preventScroll:true})}
$('results').onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const saving=b.hasAttribute('data-save'),id=Number(b.dataset.save??b.dataset.add),set=saving?saved:chosen
 if(set.has(id))set.delete(id)
 else if(!saving&&set.size===3){$('status').textContent='Limit 3 · Remove one';return}
 else set.add(id)
 if(saving)try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{$('storage').textContent='Session only'}
 render()
 const next=document.querySelector('[data-'+(saving?'save':'add')+'="'+id+'"]')
 ;(next||$('saved')).focus({preventScroll:true})
}
$('compare').onclick=()=>{
 const list=[...chosen].map(id=>data[id]).sort((a,b)=>a.price-b.price)
 $('comparison').innerHTML=list.map(p=>`<section><small>${p.group}</small><h3>${p.name}</h3><div class="price">${money(p.price)}</div><p>${p.price===list[0].price?'Lowest price':money(p.price-list[0].price)+' more'}</p><hr><div>MRP　${money(p.mrp)}<br>Discount　${pct(p)}<br>Save　${money(p.save)}</div><button data-remove="${p.id}">Remove</button></section>`).join('')
 if(!document.querySelector('dialog').open)document.querySelector('dialog').showModal()
}
$('comparison').onclick=e=>{
 if(!e.target.matches('button'))return
 chosen.delete(Number(e.target.dataset.remove));render()
 if(chosen.size<2)document.querySelector('dialog').close()
 else{$('compare').click();document.querySelector('dialog form button').focus()}
}
render()
