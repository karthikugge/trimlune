const $=s=>document.querySelector(s),pad=n=>String(n).padStart(2,'0')
const {course,days,sections,footage,research,scope}=lab
const paths={calendar:'M3 5h18v16H3zM3 10h18M7 3v4m10-4v4',map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16',paper:'M6 2h8l5 5v15H5V2zM14 2v6h5M9 12h6m-6 4h6',
film:'M3 4h18v16H3zM7 4v16M17 4v16M3 9h4m10 0h4M3 15h4m10 0h4',out:'M6 18 18 6M7 6h11v11',left:'M14 6l-6 6 6 6',right:'M10 6l6 6-6 6',check:'M4 12l5 5L20 6',watch:'M2 5h20v14H2zM10 9l5 3-5 3z',
list:'M10 6h11M10 12h11m-11 6h11M3 6l1 1 2-3m-3 8 1 1 2-3m-3 8 1 1 2-3',
idea:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9zM10 22h4',box:'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5m-9 5v10',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6'}
function icon(k){return '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'}
let saved=true,done=new Set(),tasks=new Set(),last=1
try{let x=JSON.parse(localStorage.getItem('editlab-v1')||'{}');done=new Set(x.done);tasks=new Set(x.tasks);last=x.last||1}catch{saved=false}
function save(){try{localStorage.setItem('editlab-v1',JSON.stringify({done:[...done],tasks:[...tasks],last}))}catch{saved=false}}
const nav=[['day','Challenge','calendar'],['cinematography','Cinematography','film'],['writing','Story writing','paper'],['map','Course map','map'],['footage','Footage','film'],['research','Research','paper']]
function link(url,name){return '<a target="_blank" rel="noopener" href="'+url+'">'+name+icon('out')+'</a>'}
$('#course').href=course.url;$('#course').innerHTML='Open Udemy '+icon('out')
function to(n,txt){return '<a href="#day-'+n+'">'+txt+'</a>'}
function related(id,key){return '<div class="chips">'+days.filter(d=>key?d.sections.includes(id):d.footageId===id).map(d=>to(d.day,'Day '+pad(d.day))).join('')+'</div>'}
function resource(f,full=false){return '<div class="resource">'+(full&&f.id<30?'Day '+pad(f.id+1)+' · ':'')+link(f.url,f.name)+'<p>'+f.use+'</p><small>'+f.conditions+' '+link(f.terms,'Source & terms')+'</small>'+(full?related(f.id):'')+'</div>'}
function part(k,label,body){return '<section><h3>'+icon(k)+label+'</h3>'+body+'</section>'}
const phases=days.filter((_,i)=>i%5===0)
function timeline(){
 const colors=['#bba1ff','#88acff','#ffae91','#e99ce4','#77d3f2','#80d9c2']
 return `<section class="timeline card" aria-label="Challenge timeline">
 <div class="row bar"><h3>${icon('film')} Challenge timeline</h3><span class="time">DAY ${pad(last)} / 30</span></div>
 <div class="tracks"><div class="tracklabels" aria-hidden="true"><span>DAY</span><b>V2</b><b>V1</b><b>A1</b></div>
 <div class="clips" style="--pos:${(last-.5)/30*100}%">
 ${phases.map((d,i)=>`<a href="#day-${d.day}" class="phase" style="background:${colors[i]}" title="Start ${d.phase}">${d.phase}</a>`).join('')}
 <div class="frames">${days.map((d,i)=>{
 let bars=Array.from({length:18},(_,j)=>{let h=2+Math.abs(Math.sin((i*18+j)*.26)*Math.cos(j*17+i))*17;return '<path d="M'+(j*2)+' '+(11-h/2)+'v'+h+'"/>'}).join('')
 return `<a href="#day-${d.day}" aria-label="Go to day ${d.day}, ${d.title}" title="${d.title}" style="--c:${colors[Math.floor(i/5)]};--x:${[90,60,30,78,100,49,66][i%7]}%"><span>${pad(d.day)}</span><i>${done.has(d.day)?icon('check'):''}</i><svg viewBox="0 0 36 22" preserveAspectRatio="none" aria-hidden="true">${bars}</svg></a>`
 }).join('')}</div><div class="playhead"></div></div></div></section>`
}
function outputBrief(d){
 const b=d.outputBrief,f=footage[d.footageId]
 return `<section class="card brief" aria-labelledby="brief-title">
 <div class="row bar"><h3 id="brief-title" tabindex="-1">${icon('box')} Day ${pad(d.day)} · Finished output</h3><span>${b.label}</span></div>
 <div class="briefBody"><figure><button class="target" aria-label="Enlarge illustrative target for day ${d.day}" aria-haspopup="dialog"><img src="${b.image.src}" alt="${b.image.alt}"><span>${icon('out')} Enlarge</span></button><figcaption>${b.image.label}<br>Use the written brief for timing, cut counts and export settings.</figcaption></figure>
 <div class="briefText"><h4>${b.deliverable}</h4>
 <h5>Try it with ${link(f.url,f.name)}</h5><p>${b.practice}</p>
 <h5>What to look for</h5><p>${b.edit}</p>
 <h5>Final check</h5><p>${b.check}</p><button class="reviewAgain" data-review>Review your cut ↗</button></div></div>
 <dialog id="targetDialog" aria-labelledby="targetTitle"><form method="dialog" class="row bar"><h3 id="targetTitle">Day ${pad(d.day)} · ${f.name}</h3><button autofocus>Close ×</button></form><img alt="${b.image.alt}"><p>${b.image.label}</p></dialog>
 </section>`
}
function intro(){
const d=days[last-1]
return `<div class="intro">
<div class="heroCopy"><div class="eyebrow"><i aria-hidden="true">Pr</i> Premiere Pro challenge</div>
<h1>Edit a one-minute film <br>in 30 days.</h1>
<div class="heroActions"><button class="go">Go to day ${pad(last)} <span aria-hidden="true">↓</span></button><button data-find>${icon('search')} Find a day</button></div></div>
<div class="previewFrame">
<button class="monitor" data-review aria-haspopup="dialog"><img src="${d.outputBrief.image.src}" alt="${d.outputBrief.image.alt}"><span><b>Day ${pad(last)} · Generated target</b><strong>Review your cut ${icon('out')}</strong></span></button>
<button class="stamp" aria-label="Jump to day ${last} practice">
<svg viewBox="0 0 160 160" aria-hidden="true">
<defs><path id="orbit" d="M80 80m-62 0a62 62 0 1 1 124 0a62 62 0 1 1-124 0"/></defs>
<text class="loop" font-size="13.5" font-weight="500"><textPath href="#orbit" textLength="388">Trimlune  ✳  Adobe Premiere Pro  ✳  30-day challenge  ✳  </textPath></text>
<g transform="rotate(-10 80 80)"><path fill-rule="evenodd" d="M51 72h58v31q0 5-5 5H56q-5 0-5-5zM73 81v18l16-9z"/>
<path class="slate" fill-rule="evenodd" d="M51 68l-3-11 56-12 3 11zM58 55l6-1 10 9-6 1zm20-4 6-1 10 9-6 1z"/>
</g></svg></button></div></div>`
}
function dashboard(){
let d=days[last-1],yes=done.has(last)
return `${intro()}<div class="layout"><aside>
<div class="card picker"><div class="row"><h2>Challenge days</h2><span class="progressCount">${done.size} / 30 completed</span></div>
<progress aria-label="Days completed" max="30" value="${done.size}"></progress>
<div class="grid">${days.map(({day:n,title})=>`<a href="#day-${n}" aria-label="Day ${n}, ${title}${done.has(n)?', completed':''}" title="${title}" class="${done.has(n)?'done':''}" ${last===n?'aria-current="step"':''}>${pad(n)}${done.has(n)?icon('check'):''}</a>`).join('')}</div>
<div class="legend"><i></i>Selected<i></i>Completed <small>${saved?'Saved locally':'Session only'}</small></div></div>
<button class="searchDays" data-find>${icon('search')} Search days and skills</button></aside>
<article class="card"><div class="row top"><div><div class="meta"><b>Day ${pad(last)}</b> / ${d.phase} <div class="arrows">${last>1?to(last-1,icon('left')+'<span>Previous day</span>'):'<button disabled aria-label="Previous day">'+icon('left')+'</button>'}${last<30?to(last+1,icon('right')+'<span>Next day</span>'):'<button disabled aria-label="Next day">'+icon('right')+'</button>'}</div></div><h2 tabindex="-1">${d.title}</h2></div><button id="complete" aria-pressed="${yes}">${icon('check')}${yes?'Completed':'Mark complete'}</button></div>
<div class="tools"><button class="briefJump">${icon('box')} Target & checks</button><button data-review>${icon('film')} Review your cut</button></div>
${part('watch','Watch',`<a class="watch" href="${course.url}" target="_blank" rel="noopener"><div><strong>${d.sections.map(s=>'Section '+s+' · '+sections[s-1].topic).join('<br>')}</strong><p>${d.watch}</p></div>${icon('out')}</a>`)}
<div class="source">${icon('film')} Pexels clip ${link(footage[d.footageId].url,footage[d.footageId].name)} <button id="termsLink">Use & terms</button></div>
${part('list','Practice <span class="stepCount" aria-live="polite">'+d.practice.filter((_,i)=>tasks.has(last+'-'+i)).length+' / '+d.practice.length+' steps</span>',d.practice.map((step,i)=>`<label><input type="checkbox" value="${last}-${i}" ${tasks.has(last+'-'+i)?'checked':''}>${step}</label>`).join(''))}
<div class="pair">${part('idea','Video idea','<p>'+d.idea+'</p>')}${part('box','Deliverable','<p>'+d.deliverable+'</p><button class="briefJump">View target & checks ↓</button>')}</div>
</article></div>
<div class="bin card"><h3>${icon('film')} Challenge phases</h3>${phases.map((d,i)=>`<a class="${last>=d.day&&last<d.day+5?'active':''}" href="#day-${d.day}"><i style="background-position:${i%2*100}% ${Math.floor(i/2)*50}%"></i><span>${d.phase}<small>Days ${pad(d.day)}–${pad(d.day+4)}</small></span></a>`).join('')}</div>
${timeline()}
${outputBrief(d)}
<div class="card extra" id="terms">${part('film','Optional practice footage',resource(footage[d.footageId])+([15,21,25,29].includes(last)?resource(footage[33]):[6,7,26].includes(last)?resource(footage[32]):''))}
<div class="row bottom"><small>Daily recommendations by Trimlune</small>${last<30?to(last+1,'Next day '+icon('right')):'<a href="#map">Course map</a>'}</div></div>`}
function syncNavigation(page){
 for(const bar of document.querySelectorAll('nav')){
  if(!bar.querySelector('[data-id]')){
   bar.innerHTML=nav.map(([id,name,k])=>`<a data-id="${id}" href="#${id}">${icon(k)}${bar.classList.contains('compactLinks')?({cinematography:'Shoot',writing:'Write',map:'Map'}[id]||name):name}</a>`).join('')
   if(bar.closest('footer')){
    const external=$('#course').cloneNode(true)
    external.removeAttribute('id')
    external.className='footCourse'
    bar.append(external)
   }
  }
  for(const link of bar.querySelectorAll('[data-id]')){
   if(link.dataset.id==='day')link.href='#day-'+last
   if(link.dataset.id===page)link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
  }
 }
 document.querySelectorAll('.brand').forEach(link=>link.href='#day-'+last)
}
function pageFor(hash){if(hash==='writing'||/^story-([1-9]|[12]\d|30)$/.test(hash))return 'writing';return /^shoot-([1-9]|[12]\d|30)$/.test(hash)||hash==='cinematography'?'cinematography':['map','footage','research'].includes(hash)?hash:'day'}
function render(){
let hash=location.hash.slice(1),page=pageFor(hash)
if(/^day-([1-9]|[12]\d|30)$/.test(hash)){last=Number(hash.slice(4));save()}
syncNavigation(page)
document.body.dataset.page=page
const content=page!=='day'
$('#app').innerHTML=page==='writing'?writing.page():page==='cinematography'?cinema.page():content?library.make(page):dashboard()
if(page==='writing')writing.bind()
else if(page==='cinematography')cinema.bind()
else if(content)library.bind(page)
document.title=(content?$('h1').textContent:'Day '+last+' · '+days[last-1].title)+' | Trimlune'
}
document.addEventListener('click',e=>{
 if(e.target.closest('.briefJump')){
  $('#brief-title').focus({preventScroll:true})
  $('.brief').scrollIntoView({block:'start',behavior:motionBehavior()})
 }
 if(e.target.closest('.target')){
  const dialog=$('#targetDialog')
  dialog.querySelector('img').src=$('.target img').src
  dialog.showModal()
 }
 if(e.target.closest('.go,.stamp')){
  $('.top h2').focus({preventScroll:true})
  $('.layout').scrollIntoView({behavior:motionBehavior()})
 }
 if(e.target.closest('#termsLink')){$('#terms').scrollIntoView({behavior:motionBehavior()});$('#terms a').focus({preventScroll:true})}
 if(e.target.closest('#complete')){done.has(last)?done.delete(last):done.add(last);save();render();$('#complete').focus({preventScroll:true})}
})
document.addEventListener('change',e=>{let t=e.target;if(t.type==='checkbox'){t.checked?tasks.add(t.value):tasks.delete(t.value);save();$('.stepCount').textContent=document.querySelectorAll('.layout input:checked').length+' / '+days[last-1].practice.length+' steps'}})
function motionBehavior(){return matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'}
render()
