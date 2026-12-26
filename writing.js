const writing=(()=>{
 const {plots,stages,scope,sources}=storyCourse
 const prefix='trimlune-writing-v1-'
 const memory=new Map()
 let local=true
 function read(key){
  if(memory.has(key))return memory.get(key)
  try{return localStorage.getItem(prefix+key)||''}catch{local=false;return ''}
 }
 function save(key,value){
  memory.set(key,value)
  try{localStorage.setItem(prefix+key,value)}catch{local=false}
 }
 const finished=n=>read('done-'+n)==='1'
 const count=()=>plots.filter(p=>finished(p.day)).length
 const status=n=>finished(n)?'✓ ':read('draft-'+n).trim()?'• ':''
 let n=1
 function page(){
  const day=Number(location.hash.slice(7))||Number(read('current'))
  n=plots[day-1]?.day||1
  save('current',String(n))
  const d=plots[n-1],ref=sources[d.source]
  return `<article class="cameraLab writers">
   <div class="camHero"><div><div class="eyebrow">30 plots　 /　 30 days</div><h1>Story writing</h1>
   <p>Start with a dilemma. Write the choices, the consequences and the ending in your own voice.</p></div>
   <div class="cameraProgress"><b>${count()} / 30 written</b><progress aria-label="Stories completed" value="${count()}" max="30"></progress><small>Independent writing practice</small></div></div>
   <section class="shootPanel writingDesk">
   <div class="camBar"><div><small>Day ${pad(n)} · ${stages[d.stage]}</small><h2 tabindex="-1">${d.title}</h2></div>
   <select aria-label="Choose a plot">${stages.map((name,i)=>'<optgroup label="'+name+'">'+plots.filter(p=>p.stage===i).map(p=>'<option value="'+p.day+'" '+(p.day===n?'selected':'')+'>'+status(p.day)+pad(p.day)+' · '+p.title+'</option>').join('')+'</optgroup>').join('')}</select></div>
   <div class="writingGrid"><div class="storyBrief"><div class="storyTags"><span>${d.genre}</span><span>${d.skill}</span></div>
   <figure class="storyFrame">
    <button type="button" class="sceneOpen" aria-label="Enlarge scene for ${d.title}" aria-haspopup="dialog">
     <img src="${d.image.src}" alt="${d.image.alt}" decoding="async">
     <span aria-hidden="true">⤢　Enlarge</span>
    </button>
    <figcaption>${d.image.label}</figcaption>
   </figure>
   <dialog class="sceneViewer" aria-labelledby="sceneTitle">
    <form method="dialog"><strong id="sceneTitle">${pad(n)} · ${d.title}</strong><button autofocus>Close</button></form>
    <img src="${d.image.src}" alt="${d.image.alt}">
    <div><small>${d.image.label}</small><a href="${d.image.src}" download="Trimlune-story-${pad(n)}.jpg">Save image ↓</a></div>
   </dialog>
   <p class="storySeed">${d.plot}</p>
   <h3>Your task</h3><p>${d.task}</p>
   <div class="camCheck"><b>Check your draft</b><p>${d.check}</p></div>
   ${n===30?'<a class="filmStory" href="#shoot-30">Film your version of The Last Cup →</a>':''}
   <details><summary>Craft note · ${d.skill}</summary><p>${ref[2]}</p>${link(ref[1],ref[0])}</details>
   </div>
   <div class="notebook"><div class="draftBar"><label for="storyText">Your draft</label><small>Try ${d.suggestedLength}</small></div>
   <textarea id="storyText" placeholder="Write in any language…" dir="auto" aria-describedby="draftStatus"></textarea>
   <div class="draftBar"><small id="draftCount"></small><small id="draftStatus"></small></div>
   <div class="camControls">${n>1?'<a href="#story-'+(n-1)+'" aria-label="Previous plot">←</a>':''}
   <button class="written" aria-pressed="${finished(n)}">${finished(n)?'✓ Written':'Mark written'}</button>
   ${n<30?'<a href="#story-'+(n+1)+'">Next →</a>':'<a href="#story-1">Day 01</a>'}</div>
   <div class="draftBar exports"><button id="storyExport">Save as .txt ↓</button><button id="allExport">Export all drafts ↓</button></div>
   <p class="writingHint">Drafts stay in this browser. Export a copy before switching phones or clearing site data. You can also write on paper and mark the day here.</p></div></div></section>
   <section class="cameraSources"><h2>Why these exercises?</h2>
   <p>Days 1–10 build a story from a character’s choice and its consequences. Days 11–20 explore what speakers hide and how viewpoint changes what readers believe. Days 21–30 ask you to plant clues, revise and tell a story through images.</p>
   <p>${scope}</p>
   ${sources.map(([name,url,body])=>'<details><summary>'+name+'</summary><p>'+body+'</p>'+link(url,'Read source')+'</details>').join('')}
   <a download href="stories.json">Download 30 plots and craft notes ↓</a></section></article>`
 }
 function bind(){
  const day=n,field=$('#storyText'),select=$('.writingDesk select'),key='draft-'+day
  field.value=read(key)
  const viewer=$('.sceneViewer')
  $('.sceneOpen').onclick=()=>viewer.showModal()
  viewer.onclick=e=>{
   if(e.target===viewer){
    const r=viewer.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)viewer.close()
   }
  }
  const words=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'word'}):null
  function refresh(){
   const total=words?Array.from(words.segment(field.value)).filter(s=>s.isWordLike).length:(field.value.match(/\S+/g)||[]).length
   $('#draftCount').textContent=total+' word'+(total===1?'':'s')
   $('#draftStatus').textContent=local?(field.value?'Saved in this browser':'Autosave on'):'Session only · Export a copy'
   select.selectedOptions[0].textContent=status(day)+pad(day)+' · '+plots[day-1].title
   $('#storyExport').disabled=!field.value.trim()
   $('#allExport').disabled=!plots.some(p=>read('draft-'+p.day).trim())
  }
  field.oninput=()=>{save(key,field.value);refresh()}
  select.onchange=()=>location.hash='story-'+select.value
  $('.written').onclick=e=>{
   save('done-'+day,finished(day)?'0':'1')
   e.currentTarget.textContent=finished(day)?'✓ Written':'Mark written'
   e.currentTarget.setAttribute('aria-pressed',finished(day))
   $('.cameraProgress b').textContent=count()+' / 30 written'
   $('.cameraProgress progress').value=count()
   refresh()
  }
  function download(all){
   const items=plots.filter(p=>(all||p.day===day)&&read('draft-'+p.day).trim())
   const text=items.map(p=>'Day '+pad(p.day)+' · '+p.title+'\n\n'+read('draft-'+p.day)).join('\n\n———\n\n')
   const a=document.createElement('a')
   a.download='Trimlune-'+(all?'stories':'story-'+pad(day))+'.txt'
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
  }
  $('#storyExport').onclick=()=>download(false)
  $('#allExport').onclick=()=>download(true)
  refresh()
 }
 return {page,bind}
})()
