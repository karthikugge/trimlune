const cinema=(()=>{
 const {shoots,stages,photos,sources,image,scope,setup}=phoneCourse
 const key='trimlune-camera-v1'
 let saved=true,state={current:1,completed:[]},grid=false
 try{
  const value=JSON.parse(localStorage.getItem(key))
  if(value&&shoots[value.current-1]&&Array.isArray(value.completed))state=value
 }catch{saved=false}
 function store(){try{localStorage.setItem(key,JSON.stringify(state))}catch{saved=false}}
 function photo(n){
  return '<span role="img" aria-label="'+photos[n-1].join('. ')+'" class="still" style="--col:'+((n-1)%3)+';--row:'+Math.floor((n-1)/3)+'"></span>'
 }
 function page(){
  const id=Number(location.hash.split('-')[1])
  if(shoots[id-1]&&Number.isInteger(id)){state.current=id;store()}
  const d=shoots[state.current-1],n=d.number
  return `<article class="cameraLab">
  <div class="camHero"><div><div class="eyebrow">Phone only　 /　 30 shoots</div>
  <h1>Cinematography</h1><p>One phone, a window and a mug. Learn to frame a scene, shape light and direct a one-minute film.</p></div>
  <div class="cameraProgress"><b>${state.completed.length} / 30 filmed</b><progress aria-label="Shoots filmed" value="${state.completed.length}" max="30"></progress><small>${saved?'Saved on this device':'Session only'} · Separate from editing</small></div></div>
  <div class="shootPanel">
  <div class="camBar"><div><small>${n<11?'Beginner':n<21?'Intermediate':'Advanced'} · ${stages[d.stage]}</small><h2 tabindex="-1">Shoot ${pad(n)} · ${d.title}</h2></div>
  <select aria-label="Choose a shoot">${stages.map((name,i)=>'<optgroup label="'+name+'">'+shoots.filter(x=>x.stage===i).map(x=>'<option value="'+x.number+'" '+(n===x.number?'selected':'')+'>'+(state.completed.includes(x.number)?'✓ ':'')+pad(x.number)+' · '+x.title+'</option>').join('')+'</optgroup>').join('')}</select></div>
  <div class="camColumns"><div class="camExamples">
  <div class="camTabs">${d.photos.map((num,i)=>'<button data-still="'+num+'" aria-pressed="'+(i===0)+'">'+photos[num-1][0]+'</button>').join('')}</div>
  <div class="viewfinder"></div>
  <div class="camCaption"><small>AI-generated photo example</small><button class="thirds" aria-pressed="${grid}">Thirds grid</button></div>
  <p class="camTip" aria-live="polite"></p>
  <details><summary>Phone setup</summary><p>${setup}</p></details>
  </div><div class="camSteps"><h3>Try this shot</h3><ol>${d.steps.map(x=>'<li>'+x+'</li>').join('')}</ol>
  <div class="camCheck"><b>Playback check</b><p>${d.output}</p></div>
  <div class="camControls">${n>1?'<a href="#shoot-'+(n-1)+'" aria-label="Previous shoot">←</a>':''}<button id="filmed" aria-pressed="${state.completed.includes(n)}">${state.completed.includes(n)?'✓ Filmed':'Mark filmed'}</button>${n<30?'<a href="#shoot-'+(n+1)+'">Next →</a>':'<a href="#shoot-1">Restart →</a>'}</div>
  <small>Optional Premiere practice</small><a class="editPair" href="#day-${d.editingDay}">Day ${pad(d.editingDay)} · ${days[d.editingDay-1].title} ↗</a></div></div></div>
  <section class="photoIndex"><h2>Shot reference board</h2><p>Tap a photo to study the framing. All 12 examples are AI-generated.</p>
  <div class="camGallery">${photos.map(([name],i)=>'<button data-enlarge="'+(i+1)+'">'+photo(i+1)+'<span>'+name+' ↗</span></button>').join('')}</div></section>
  <dialog id="lightbox" aria-labelledby="photoName"><form method="dialog"><h3 id="photoName"></h3><button>Close ×</button></form><div class="viewfinder"></div><p></p><small>AI-generated reference</small></dialog>
  <section class="cameraSources"><h2>Why this order?</h2>
  <p>Start with still framing so you can spot what changes when the camera moves. Then isolate focus, light and movement one at a time. Once a single frame works, match actions across two angles. The final five shoots combine those decisions into a short film. Repeat a shoot whenever its playback check fails.</p>
  <p>${scope}</p>
  ${sources.map(([name,url,body],i)=>'<details '+(i===d.source?'open':'')+'><summary>'+(i===d.source?'For this shoot · ':'')+name+'</summary><p>'+body+'</p>'+link(url,'Read source')+'</details>').join('')}
  <a download href="cinematography.json">Download all shoots and research ↓</a></section></article>`
 }
 function bind(){
  const root=$('.cameraLab'),n=state.current,d=shoots[n-1],buttons=[...root.querySelectorAll('[data-still]')]
  const viewer=root.querySelector('.viewfinder')
  function choose(num){
   buttons.forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.still)===num))
   viewer.innerHTML=photo(num)
   viewer.classList.toggle('guides',grid)
   $('.camTip').textContent=photos[num-1][1]
  }
  choose(d.photos[0])
  buttons.forEach(b=>b.onclick=()=>choose(Number(b.dataset.still)))
  let start
  viewer.onpointerdown=e=>{start=e.clientX;viewer.setPointerCapture(e.pointerId)}
  viewer.onpointerup=e=>{
   const dx=e.clientX-start
   if(Math.abs(dx)<30)return
   const i=buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
   buttons[(i+(dx<0?1:-1)+buttons.length)%buttons.length].click()
  }
  $('.thirds').onclick=e=>{grid=!grid;e.currentTarget.setAttribute('aria-pressed',grid);viewer.classList.toggle('guides',grid)}
  $('.camBar select').onchange=e=>location.hash='shoot-'+e.target.value
  $('#filmed').onclick=e=>{
   const add=!state.completed.includes(n)
   state.completed=add?[...state.completed,n]:state.completed.filter(x=>x!==n)
   store()
   $('.cameraProgress b').textContent=state.completed.length+' / 30 filmed'
   $('.cameraProgress progress').value=state.completed.length
   if(!saved)$('.cameraProgress small').textContent='Session only'
   e.currentTarget.textContent=add?'✓ Filmed':'Mark filmed'
   e.currentTarget.setAttribute('aria-pressed',add)
   const option=$('.camBar select').selectedOptions[0]
   option.textContent=(add?'✓ ':'')+pad(n)+' · '+d.title
  }
  const dialog=$('#lightbox')
  root.querySelectorAll('[data-enlarge]').forEach(b=>b.onclick=()=>{
   const i=Number(b.dataset.enlarge)
   $('#photoName').textContent=photos[i-1][0]
   dialog.querySelector('.viewfinder').innerHTML=photo(i)
   dialog.querySelector('p').textContent=photos[i-1][1]
   dialog.showModal()
  })
 }
 return {page,bind}
})()
