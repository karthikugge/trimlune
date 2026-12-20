const library=(()=>{
 const colors=['#c3afff','#91bfff','#ffb799','#eaa7de','#98e5f7','#8bdfc9']
 const phaseOf=d=>Math.floor((d.day-1)/5)
 const phaseColor=d=>colors[phaseOf(d)]
 const illustration=(d,lazy=true)=>`<img ${lazy?'loading="lazy"':''} src="${d.outputBrief.image.src}" alt="${d.outputBrief.image.alt}">`
 const dayLink=d=>`<a class="dayChip" href="#day-${d.day}" style="--tone:${phaseColor(d)}" aria-label="Day ${d.day}, ${d.title}${done.has(d.day)?', completed':''}">${done.has(d.day)?icon('check'):''}Day ${pad(d.day)}</a>`
 const specs={
  map:['Course map','28 sections · 6 phases','Select a day beside a section to open its practice plan. Section 27 is optional for older versions.',[5,14,30]],
  footage:['Practice footage','30 daily clips · 4 libraries','Find a clip by subject or skill. The images are generated targets. Open the source to see the actual footage.',[2,18,23]],
  research:['Course research','Course synthesis · 20 Dec 2026','How the course translates into 30 days of practice, from organizing media to screening a one-minute film.',[8,15,26]]
 }
 function hero(page){
  const [title,tag,desc,ids]=specs[page]
  return `<div class="libraryHero"><div><div class="eyebrow"><i aria-hidden="true">Pr</i>${tag}</div>
   <h1>${title}</h1><p>${desc}</p></div>
   <div class="contactSheet" aria-label="Illustrative generated targets">
   ${ids.map((id,i)=>{const d=days[id-1];return `<a href="#day-${id}" style="--tone:${phaseColor(d)};--i:${i}" aria-label="Day ${id}, ${d.title}, generated target">${illustration(d,false)}<span>Day ${pad(id)} ${icon('out')}</span></a>`}).join('')}
   <small>Generated targets · Open a day</small></div></div>`
 }
 function toolbar(map){
  return `<div class="libraryTools"><label>${icon('search')}<input type="search" aria-label="Search ${map?'sections':'footage'}" placeholder="${map?'Search sections or skills':'Search footage or skills'}"></label>
  <select aria-label="Filter by phase"><option value="">All phases</option>${phases.map((d,i)=>`<option value="${i}">${d.phase}</option>`).join('')}</select>
  <select aria-label="Filter by ${map?'progress':'source'}"><option value="">${map?'All sections':'All sources'}</option>${(map?['To practice','Completed','Optional']:['Daily clips','Extra libraries']).map(x=>`<option>${x}</option>`).join('')}</select>
  <button class="clearFilters">Reset</button></div>
  <div class="libraryCount" role="status"></div>`
 }
 const matchingDays=s=>days.filter(d=>d.sections.includes(s.section))
 function mapRow(s){
  const ds=matchingDays(s)
  return `<div class="sectionRow" data-key="${s.section}" style="--tone:${ds.length?phaseColor(ds[0]):'#bfbfc9'}">
  <span class="sectionNo">${pad(s.section)}</span><div><strong>${s.topic}</strong>
  <small>${ds.length?ds.filter(d=>done.has(d.day)).length+' of '+ds.length+(ds.length===1?' day complete':' days complete'):'Optional reference'}</small></div>
  <div class="dayLinks">${ds.length?ds.map(dayLink).join(''):link(course.url,'Open course')}</div></div>`
 }
 function clip(f){
  const d=days.find(day=>day.footageId===f.id)
  const extra=days.filter(day=>f.id===33?[15,21,25,29].includes(day.day):f.id===32?[6,7,26].includes(day.day):false)
  return `<section class="clipCard" data-key="${f.id}" style="--tone:${d?phaseColor(d):'#ded1ff'}">
  ${d?`<a href="#day-${d.day}" class="clipArt" aria-label="Day ${d.day} · ${d.title}">${illustration(d)}<span>Generated target</span></a>`:`<div class="libraryIcon">${icon('film')} Extra library</div>`}
  <div class="clipInfo"><small>${d?'Day '+pad(d.day)+' · '+d.title:f.name.split(' · ')[0]}</small>
  <h2>${link(f.url,f.name)}</h2><p>${f.use}</p>
  <details><summary>Access & usage</summary><div><p>${f.conditions}</p>${link(f.terms,'Source & terms')}</div></details>
  <div class="clipActions">${link(f.url,d?'Open clip':'Open library')}${d?dayLink(d):extra.map(dayLink).join('')}</div></div></section>`
 }
 function study(){
  return `<div class="studyLayout"><div class="contents">
  <h2>In this paper</h2><div class="readingTrack"><i></i></div>
  ${research.map(([title],i)=>`<button data-jump="${i}"><b>${pad(i+1)}</b>${title}</button>`).join('')}
  <a download href="challenge.json">Download plan & research ↓</a></div>
  <div class="studyBody"><div class="citation"><small>Primary source · Udemy</small><h2>${link(course.url,course.title)}</h2><p>${course.author} · Updated ${course.updated}</p>
  <div class="facts">${[course.level,course.lectures+' lectures',course.hours+' hours',course.language+' with captions'].map(x=>'<span>'+x+'</span>').join('')}</div><p>${scope}</p></div>
  ${research.map(([title,body],i)=>`<section class="chapter" style="--tone:${colors[i%6]}"><h2 tabindex="-1"><b>${pad(i+1)}</b>${title}</h2><p>${body}</p></section>`).join('')}
  <a class="studyEnd" href="#day-${last}">Return to day ${pad(last)} →</a></div></div>`
 }
 function make(page){
  const map=page==='map'
  return `<article class="paper library">${hero(page)}${page==='research'?study():`<div class="catalog">${toolbar(map)}<div class="shelf ${map?'sectionList':'clipGrid'}">${map?sections.map(mapRow).join(''):footage.map(clip).join('')}</div>
  ${map?'':'<p class="libraryNote">Optional external resources. Source pages and terms were checked. Individual files were not downloaded. Confirm current terms before using a clip.</p>'}</div>`}</article>`
 }
 const canMove=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.body.classList.contains('paused')
 function bind(page){
  const root=$('.library')
  const anim=(el,i)=>{if(canMove())el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:310,delay:i*35,fill:'backwards',easing:'cubic-bezier(.22,1,.36,1)'})}
  if(page==='research'){
   const chapters=[...root.querySelectorAll('.chapter')],buttons=[...root.querySelectorAll('[data-jump]')]
   buttons.forEach((b,i)=>b.onclick=()=>{
    chapters[i].querySelector('h2').focus({preventScroll:true})
    chapters[i].scrollIntoView({behavior:canMove()?'smooth':'instant',block:'start'})
   })
   const track=root.querySelector('.readingTrack i')
   function update(){
    if(!root.isConnected)return
    const top=chapters[0].getBoundingClientRect().top,end=chapters.at(-1).getBoundingClientRect().bottom
    const line=Math.min(innerHeight*.3,180)
    const active=chapters.reduce((v,c,i)=>c.getBoundingClientRect().top<=line?i:v,0)
    buttons.forEach((b,i)=>{if(i===active)b.setAttribute('aria-current','location');else b.removeAttribute('aria-current')})
    track.style.transform='scaleX('+Math.max(0,Math.min(1,(line-top)/Math.max(1,end-top-innerHeight*.65)))+')'
   }
   update()
   const resize=new ResizeObserver(update)
   resize.observe(root)
   window.addEventListener('scroll',update,{passive:true})
   window.addEventListener('resize',update)
   const watcher=new MutationObserver(()=>{if(!root.isConnected){window.removeEventListener('scroll',update);window.removeEventListener('resize',update);resize.disconnect();watcher.disconnect()}})
   watcher.observe($('#app'),{childList:true})
   return
  }
  const map=page==='map',input=root.querySelector('input'),[phase,type]=root.querySelectorAll('select')
  const rows=[...root.querySelectorAll('.shelf > *')]
  function filter(event){
   const term=input.value.trim().toLowerCase()
   let total=0
   for(const row of rows){
    const id=Number(row.dataset.key)
    const ds=map?matchingDays(sections[id-1]):days.filter(d=>d.footageId===id)
    const category=map?(!ds.length?'Optional':ds.every(d=>done.has(d.day))?'Completed':'To practice'):ds.length?'Daily clips':'Extra libraries'
    const text=map?sections[id-1].topic:footage[id].name+' '+(footage[id].provider||'')+' '+footage[id].use
    const hit=[text,...ds.map(d=>d.phase+' '+d.title+' '+d.watch+' Day '+pad(d.day)+' Day '+d.day),map?'Section '+id:''].join(' ').toLowerCase().includes(term)
    row.hidden=!(hit&&(!type.value||type.value===category)&&(!phase.value||ds.some(d=>phaseOf(d)===Number(phase.value))))
    if(!row.hidden){if(event&&total<6)anim(row,total);total++}
   }
   root.querySelector('.libraryCount').textContent=total?total+' of '+rows.length+(map?' sections':' sources'):'No matches. Try another search or reset the filters.'
  }
  input.oninput=phase.onchange=type.onchange=filter
  root.querySelector('.clearFilters').onclick=()=>{input.value=phase.value=type.value='';filter(true);input.focus()}
  for(const detail of root.querySelectorAll('details'))detail.ontoggle=()=>{if(detail.open)anim(detail.querySelector('div'),0)}
  filter()
 }
 return {make,bind}
})()
