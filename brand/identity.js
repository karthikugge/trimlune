;(async()=>{
 const art=`<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" width="547" height="100" viewBox="0 0 547 100"><g fill="#101014"><g class="board"><g class="hinge"><path d="M0 8H24L8 32H0ZM33 8H58L42 32H17ZM67 8H92L76 32H51ZM85 32L98 12V32Z"/></g><path fill-rule="evenodd" d="M0 40H98V83Q98 94 87 94H11Q0 94 0 83ZM39 50V84L68 67Z"/><path class="shutter" d="M38 48V86L70 67Z"/></g><g class="glyph" style="--delay:490ms"><path transform="translate(112 0)" fill-rule="evenodd" d="M9 14h16v18h15v13H25v25q0 9 9 9h6v14h-9Q9 93 9 72V45H0V32h9Z"/></g><g class="glyph" style="--delay:538ms"><path transform="translate(157 0)" fill-rule="evenodd" d="M2 32h16v10Q24 29 40 31v16Q18 45 18 66v27H2Z"/></g><g class="glyph" style="--delay:586ms"><path transform="translate(201 0)" fill-rule="evenodd" d="M3 32h16v61H3ZM2 13a9 9 0 1 0 18 0a9 9 0 1 0-18 0Z"/></g><g class="glyph" style="--delay:634ms"><path transform="translate(225 0)" fill-rule="evenodd" d="M2 32h16v7Q32 21 50 40Q58 30 72 30Q95 30 95 55v38H79V57Q79 44 67 44Q56 44 56 58v35H40V57Q40 44 29 44Q18 44 18 58v35H2Z"/></g><g class="glyph" style="--delay:682ms"><path transform="translate(326 0)" fill-rule="evenodd" d="M3 6h16v87H3Z"/></g><g class="glyph" style="--delay:730ms"><path transform="translate(350 0)" fill-rule="evenodd" d="M2 32h16v34q0 15 12 15q14 0 14-17V32h16v61H44v-7Q37 95 25 95Q2 95 2 70Z"/></g><g class="glyph" style="--delay:778ms"><path transform="translate(415 0)" fill-rule="evenodd" d="M2 32h16v7Q25 30 37 30Q60 30 60 55v38H44V59q0-15-12-15q-14 0-14 17v32H2Z"/></g><g class="glyph" style="--delay:826ms"><path transform="translate(480 0)" fill-rule="evenodd" d="M63 67H17Q19 82 33 82Q44 82 48 75H63Q57 95 33 95Q1 95 1 63Q1 30 33 30Q65 30 63 67ZM17 56H47Q45 43 32 43Q20 43 17 56Z"/></g></g></svg>`
 // A single clock keeps the wordmarks and visible chapter slates in sync.
 const visible=new Set()
 const still=()=>reduceMotion.matches||document.body.classList.contains('paused')
 let timer
 function strike(){
  clearTimeout(timer)
  for(const el of visible)el.classList.remove('strike')
  if(!visible.size||document.hidden||still())return
  void document.body.offsetWidth
  for(const el of visible)el.classList.add('strike')
  timer=setTimeout(strike,5000)
 }
 function forget(el){
  visibility.unobserve(el)
  el.classList.remove('strike')
  visible.delete(el)
  if(!visible.size)clearTimeout(timer)
 }
 const visibility=new IntersectionObserver(entries=>{
  let entered=false
  for(const {target,isIntersecting} of entries){
   if(isIntersecting&&target.isConnected){
    visible.add(target)
    entered=true
   }else{
    target.classList.remove('strike')
    visible.delete(target)
   }
  }
  if(entered||!visible.size)strike()
 })
 document.addEventListener('visibilitychange',strike)
 reduceMotion.addEventListener('change',strike)
 belt.querySelector('button').addEventListener('click',strike)
 for(const link of document.querySelectorAll('.brand')){
  link.setAttribute('aria-label','Trimlune')
  link.innerHTML=art
  visibility.observe(link)
  link.addEventListener('pointerenter',strike)
  link.addEventListener('focus',()=>{if(link.matches(':focus-visible'))strike()})
  link.addEventListener('click',strike)
 }
 const symbol=document.querySelector('.brand svg').cloneNode(true)
 symbol.querySelectorAll('.glyph').forEach(letter=>letter.remove())
 symbol.setAttribute('viewBox','0 0 100 100')
 symbol.setAttribute('width','100')
 symbol.classList.add('chapterMark')
 let movie='brand/trimlune-canva.mp4'
 if(location.protocol==='file:'){
  const source=document.createElement('script')
  source.src='brand/offline.js'
  await new Promise(resolve=>{
   source.onload=source.onerror=resolve
   document.head.append(source)
  })
  if(!window.trimluneLocalMovie)return
  movie=window.trimluneLocalMovie
 }
 const scenes={day:5,map:10,footage:15,research:20}
 const tracks=new Map()
 function attach(host,start){
  const video=document.createElement('video')
  video.muted=true
  video.playsInline=true
  video.preload='auto'
  const canvas=document.createElement('canvas')
  canvas.setAttribute('aria-hidden','true')
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  if(!ctx||!video.canPlayType('video/mp4'))return
  const mark=symbol.cloneNode(true)
  host.append(canvas,mark)
  let frame=0,request=0,active=false
  function reset(){
   request++
   cancelAnimationFrame(frame)
   video.pause()
   host.classList.remove('playing')
   active=false
  }
  function paint(){
   if(!host.isConnected||video.seeking||video.readyState<2)return
   const size=Math.min(1200,Math.max(400,Math.round(host.offsetWidth*2)))
   if(canvas.width!==size){
    canvas.width=size
    canvas.height=Math.round(size*266/1200)
   }
   ctx.drawImage(video,0,0,canvas.width,canvas.height)
   // Composite only the Canva lettering; the symbol is a separate vector.
   ctx.fillStyle='white'
   ctx.fillRect(0,0,Math.ceil(canvas.width*0.181),canvas.height)
   // The monochrome Canva export has a white background. Use its luminance
   // as opacity so that the original animation sits over the live gradient.
   const pix=ctx.getImageData(0,0,canvas.width,canvas.height)
   for(let i=0;i<pix.data.length;i+=4){
    pix.data[i+3]=(251-pix.data[i])*1.08
    pix.data[i]=pix.data[i+1]=14
    pix.data[i+2]=18
   }
   ctx.putImageData(pix,0,0)
   if(!host.classList.contains('ready')){
    host.classList.add('ready')
    visibility.observe(mark)
   }
  }
  function run(){
   if(!host.isConnected||still())return
   reset()
   const token=request
   active=true
   video.currentTime=start+.035
   let drawn=-1
   function update(){
    if(token!==request)return
    if(!host.isConnected||still()){reset();return}
    const now=video.currentTime
    if(now>=start+2.25){
     if(now<start+4.9)paint()
     reset()
     return
    }
    if(now>=start&&now!==drawn){paint();drawn=now}
    frame=requestAnimationFrame(update)
   }
   video.play().then(()=>{if(request===token)update()}).catch(()=>{if(request===token)reset()})
  }
  function settle(){
   reset()
   if(video.readyState>=1){
    video.currentTime=start+3
    video.addEventListener('seeked',()=>{if(!active)paint()},{once:true})
   }
  }
  function replay(){if(!active&&!still()&&video.readyState>=1)run()}
  const inView=new IntersectionObserver(entries=>{
   if(entries.some(e=>e.isIntersecting)){
    inView.disconnect()
    if(video.readyState>=1)still()?settle():run()
    else video.addEventListener('loadedmetadata',()=>still()?settle():run(),{once:true})
   }
  },{threshold:.18})
  inView.observe(host)
  video.src=movie
  tracks.set(host,{replay,settle,remove(){
   forget(mark);reset();inView.disconnect();video.removeAttribute('src');video.load()
  }})
 }
 function change(){
  for(const [el,track] of tracks)if(!el.isConnected){track.remove();tracks.delete(el)}
  const title=$('.picker h2')||$('.paper h1')
  if(!title||tracks.has(title))return
  title.classList.add('chapterTitle')
  attach(title,scenes[document.body.dataset.page])
 }
 new MutationObserver(change).observe($('#app'),{childList:true})
 change()
 reduceMotion.addEventListener('change',()=>tracks.forEach(t=>t.settle()))
 belt.querySelector('button').addEventListener('click',()=>tracks.forEach(t=>t.settle()))
})()
