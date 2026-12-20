;(()=>{
 const panel=document.createElement('dialog')
 panel.className='studioPanel'
 panel.setAttribute('aria-labelledby','panelTitle')
 document.body.append(panel)
 const q=s=>panel.querySelector(s)
 const memory=new Map()
 let release=()=>{}
 panel.addEventListener('close',()=>{release();panel.ondragover=panel.ondrop=null;panel.replaceChildren()})
 window.addEventListener('hashchange',()=>panel.close())
 function start(title,body,mode){
  panel.dataset.mode=mode
  panel.innerHTML='<div class="panelTop"><h2 id="panelTitle">'+title+'</h2><button aria-label="Close" class="dismiss">×</button></div>'+body
  q('.dismiss').onclick=()=>panel.close()
 }
 function find(){
  start('Find a day','<div class="findRow"><input autofocus type="search" placeholder="Skill, footage or day number" aria-label="Search challenge days"><select aria-label="Filter days"><option>All days</option><option>In progress</option><option>Completed</option><option>Not started</option><option>With notes</option></select></div><div class="resultCount" role="status"></div><div class="results"></div>','find')
  function list(){
   const term=q('input').value.toLowerCase().trim()
   const filter=q('select').value
   const results=q('.results')
   results.replaceChildren()
   for(const d of days){
    const n=d.day,clip=footage[d.footageId].name
    const count=d.practice.filter((_,i)=>tasks.has(n+'-'+i)).length
    const hasNotes=notesFor(n).length>0
    const status=done.has(n)?'Completed':count||hasNotes?'In progress':'Not started'
    if(filter!=='All days'&&(filter==='With notes'?!hasNotes:status!==filter))continue
    if(/^\d+$/.test(term)?+term!==n:![d.title,d.phase,clip,d.watch,...d.practice,...d.sections.map(s=>sections[s-1].topic),'Day '+pad(n)].join(' ').toLowerCase().includes(term))continue
    const a=document.createElement('a')
    a.href='#day-'+n
    a.innerHTML='<img alt="" loading="lazy" src="'+d.outputBrief.image.src+'"><span><small>DAY '+pad(n)+' · '+status+(hasNotes?' · Notes':'')+'</small>'+d.title+'<em>'+clip+'</em></span><b>'+count+'/'+d.practice.length+' steps</b>'
    a.onclick=()=>{panel.close();if(location.hash===a.hash){$('.layout').scrollIntoView();$('.top h2').focus({preventScroll:true})}}
    a.style.setProperty('--index',results.childElementCount)
    results.append(a)
   }
   const total=results.childElementCount
   q('.resultCount').textContent=total?total+(total===1?' day':' days'):'No matches. Try another skill or filter.'
  }
  q('input').oninput=q('select').onchange=list
  list();panel.showModal()
 }
 const storageKey=n=>'trimlune-notes-'+n
 function notesFor(n){
  if(!memory.has(n)){
   let rows=[]
   try{rows=JSON.parse(localStorage.getItem(storageKey(n))||'[]').filter(r=>typeof r.text==='string'&&Number.isFinite(r.time))}catch{}
   memory.set(n,rows)
  }
  return memory.get(n)
 }
 function stamp(time){
  const total=Math.round(time*100)
  return pad(Math.floor(total/6000))+':'+pad(Math.floor(total/100)%60)+'.'+pad(total%100)
 }
 function review(){
  const n=last,d=days[n-1],b=d.outputBrief,notes=notesFor(n)
  let url,filename='',undo
  start('Day '+pad(n)+' · Review your cut',`
  <div class="reviewGrid"><div class="screens">
  <div class="screenRow"><figure><figcaption>Program · Your export</figcaption><div class="viewer"><video controls playsinline hidden></video><button class="pick">${icon('film')} Open a local video</button></div></figure>
  <figure><figcaption>Reference · Generated still</figcaption><img src="${b.image.src}" alt="${b.image.alt}"></figure></div>
  <div class="transport"><input type="file" accept="video/*" hidden><button class="browse">Choose video</button><button class="solo" aria-pressed="false">Hide target</button><output aria-live="off">00:00.00</output></div>
  <div class="ruler" aria-label="Review markers"></div>
  <div class="fileState" role="status">Drop a video here or choose a file. Nothing is uploaded. Reopen the same filename to activate saved markers.</div>
  <div class="checkCopy"><b>Final check</b><p>${b.check}</p></div></div>
  <div class="notes"><h3>Review notes</h3><form><textarea required maxlength="1500" aria-label="Note at playhead" placeholder="What needs another cut?"></textarea><button class="add">+ Add at playhead</button></form>
  <div class="saveState" role="status">Notes save on this device by day. Add a general note without a video.</div>
  <div class="entries"></div><div class="noteActions"><button class="undo" hidden>Undo removal</button><button class="download">Export notes ↓</button></div></div></div>`,'review')
  const video=q('video'),file=q('[type=file]'),field=q('textarea'),state=q('.fileState')
  const ready=()=>Number.isFinite(video.duration)&&video.duration>0
  const playtime=()=>ready()?video.currentTime:0
  const ruler=q('.ruler'),seek=document.createElement('input'),hint=document.createElement('span')
  seek.type='range';seek.className='seek';seek.min=0;seek.step=.01;seek.value=0;seek.disabled=true
  seek.setAttribute('aria-label','Seek through your video')
  hint.className='seekTime';hint.hidden=true
  let frame=0
  function sync(){
   const t=playtime()
   seek.disabled=!ready()
   if(ready())seek.max=video.duration
   seek.value=t
   seek.setAttribute('aria-valuetext',stamp(t))
   q('output').textContent=stamp(t)
   ruler.style.setProperty('--at',(ready()?t/video.duration*100:0)+'%')
  }
  function follow(){
   cancelAnimationFrame(frame)
   sync()
   if(!video.paused&&!video.ended&&panel.open&&!reduceMotion.matches&&!document.body.classList.contains('paused'))frame=requestAnimationFrame(follow)
  }
  seek.oninput=()=>{if(ready()){video.pause();video.currentTime=Number(seek.value);sync()}}
  seek.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key)||!ready())return
   e.preventDefault()
   video.pause()
   video.currentTime=Math.min(video.duration,Math.max(0,video.currentTime+(e.key==='ArrowRight'?1:-1)*(e.shiftKey?5:1)))
   sync()
  }
  seek.onpointermove=e=>{
   if(!ready())return
   const rect=ruler.getBoundingClientRect(),x=Math.max(0,Math.min(rect.width,e.clientX-rect.left))
   hint.textContent=stamp(video.duration*x/rect.width)
   hint.style.left=Math.max(40,Math.min(rect.width-40,x))+'px'
   hint.hidden=false
  }
  seek.onpointerleave=seek.onpointercancel=()=>hint.hidden=true
  video.onplay=follow
  video.onpause=()=>{cancelAnimationFrame(frame);sync()}
  function unload(){
   cancelAnimationFrame(frame)
   video.pause();video.removeAttribute('src');video.load()
   if(url)URL.revokeObjectURL(url)
   url=null
  }
  release=()=>{video.onplay=video.onpause=null;video.onloadedmetadata=video.onerror=video.ontimeupdate=null;unload();release=()=>{}}
  function openFile(f){
   if(!f)return
   unload()
   q('output').textContent=stamp(0);q('.ruler').style.setProperty('--at','0%')
   filename=f.name
   state.textContent='Opening '+filename
   url=URL.createObjectURL(f)
   video.src=url
   video.hidden=false;q('.pick').hidden=true
   draw()
  }
  q('.pick').onclick=q('.browse').onclick=()=>file.click()
  file.onchange=()=>{openFile(file.files[0]);file.value=''}
  panel.ondragover=e=>e.preventDefault()
  panel.ondrop=e=>{e.preventDefault();if(panel.dataset.mode==='review')openFile(e.dataTransfer.files[0])}
  video.onerror=()=>{
   state.textContent='Unable to play this file. Try an H.264 MP4.'
   video.hidden=true;q('.pick').hidden=false;filename='';draw()
  }
  video.onloadedmetadata=()=>{state.textContent=filename+' · '+stamp(video.duration)+' · Drag to seek or use ← and → for one second';draw()}
  video.ontimeupdate=sync
  q('.solo').onclick=e=>{
   const solo=q('.screenRow').classList.toggle('soloView')
   q('.screenRow figure+figure').setAttribute('aria-hidden',solo)
   e.target.textContent=solo?'Show target':'Hide target'
   e.target.setAttribute('aria-pressed',solo)
  }
  function saveNotes(){
   try{localStorage.setItem(storageKey(n),JSON.stringify(notes));q('.saveState').textContent='Saved locally · Day '+pad(n)}
   catch{q('.saveState').textContent='Session only. Export your notes to keep a copy.'}
   draw()
  }
  function draw(){
   const entries=q('.entries'),ruler=q('.ruler')
   entries.replaceChildren();ruler.replaceChildren(seek,hint);sync()
   q('.download').disabled=!notes.length
   q('.undo').hidden=!undo
   for(const r of notes){
    const row=document.createElement('div')
    row.innerHTML='<button class="jump"></button><button class="remove" aria-label="Remove note">×</button><p></p><small></small>'
    const jump=row.querySelector('.jump')
    jump.textContent=r.file?stamp(r.time):'General'
    jump.disabled=!ready()||!r.file||r.file!==filename||r.time>video.duration
    jump.onclick=()=>{video.pause();video.currentTime=r.time}
    row.querySelector('p').textContent=r.text
    row.querySelector('small').textContent=r.file||''
    row.querySelector('.remove').onclick=()=>{undo=r;notes.splice(notes.indexOf(r),1);saveNotes();q('.undo').focus()}
    if(!jump.disabled){
     const pin=document.createElement('button')
     pin.style.left=r.time/video.duration*100+'%'
     pin.title=stamp(r.time)+' '+r.text
     pin.setAttribute('aria-label',pin.title)
     pin.onclick=jump.onclick;ruler.append(pin)
    }
    entries.append(row)
   }
  }
  field.onfocus=()=>video.pause()
  q('form').onsubmit=e=>{
   e.preventDefault()
   if(!field.value.trim())return
   notes.push({time:playtime(),file:ready()?filename:'',text:field.value.trim()})
   notes.sort((a,b)=>a.time-b.time)
   field.value='';saveNotes();field.focus()
  }
  q('.undo').onclick=()=>{notes.push(undo);notes.sort((a,b)=>a.time-b.time);undo=null;saveNotes();field.focus()}
  q('.download').onclick=()=>{
   const a=document.createElement('a')
   a.download='Trimlune-Day-'+pad(n)+'-notes.txt'
   a.href=URL.createObjectURL(new Blob([d.title+'\n\n'+notes.map(r=>(r.file?stamp(r.time)+' · '+r.file:'General')+'\n'+r.text).join('\n\n')],{type:'text/plain'}))
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
  }
  draw();panel.showModal()
 }
 document.addEventListener('click',e=>{
  if(e.target.closest('[data-review]'))review()
  if(e.target.closest('[data-find]'))find()
 })
})()
