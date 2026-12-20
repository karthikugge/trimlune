;(()=>{
 const still=()=>reduceMotion.matches||document.body.classList.contains('paused')
 const effects=new Set()
 function animate(el,frames,duration=400){
  if(!el||still())return
  const a=el.animate(frames,{duration,easing:'cubic-bezier(.22,1,.36,1)'})
  effects.add(a)
  a.onfinish=a.oncancel=()=>effects.delete(a)
  return a
 }
 const tip=document.createElement('div')
 tip.className='dayPeek'
 tip.hidden=true
 tip.setAttribute('aria-hidden','true')
 tip.innerHTML='<img alt=""><small></small><b></b>'
 document.body.append(tip)
 let current,delay
 function hide(){
  clearTimeout(delay)
  current=null
  tip.hidden=true
  const cursor=$('.playhead')
  if(cursor)cursor.style.removeProperty('left')
 }
 function preview(a){
  if(current===a)return
  current=a
  clearTimeout(delay)
  const n=Number(a.hash.slice(5)),d=days[n-1]
  if(!d)return
  if(a.closest('.frames'))$('.playhead').style.left=((n-.5)/30*100)+'%'
  delay=setTimeout(()=>{
   if(!a.isConnected||a!==current)return
   const first=tip.hidden
   const image=tip.querySelector('img')
   image.src=d.outputBrief.image.src
   tip.querySelector('small').textContent='DAY '+pad(n)+' · GENERATED TARGET'
   tip.querySelector('b').textContent=d.title
   tip.hidden=false
   const rect=a.getBoundingClientRect()
   const left=Math.max(8,Math.min(innerWidth-tip.offsetWidth-12,rect.left+(rect.width-tip.offsetWidth)/2))
   const above=rect.top-tip.offsetHeight-12
   tip.style.left=left+'px'
   tip.style.top=(above>6?above:rect.bottom+12)+'px'
   if(first)animate(tip,[{opacity:0,transform:'translateY(6px) scale(.96)'},{opacity:1,transform:'none'}],220)
   else animate(image,[{opacity:.55},{opacity:1}],190)
  },tip.hidden?180:35)
 }
 function bind(){
  hide()
  for(const container of document.querySelectorAll('.grid,.frames,.dayLinks,.clipActions')){
   for(const a of container.querySelectorAll('a[href^="#day-"]')){
    a.removeAttribute('title')
    a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')preview(a)})
    a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))preview(a)})
    a.addEventListener('blur',hide)
   }
   container.addEventListener('pointerleave',hide)
   container.addEventListener('click',hide)
  }
 }
 bind()
 new MutationObserver(bind).observe($('#app'),{childList:true})
 window.addEventListener('scroll',hide,true)
 window.addEventListener('resize',hide)
 document.addEventListener('keydown',e=>{if(e.key==='Escape')hide()})
 function halt(){
  hide()
  for(const effect of effects)effect.cancel()
 }
 reduceMotion.addEventListener('change',halt)
 belt.querySelector('button').addEventListener('click',halt)
 let prior=last
 new MutationObserver(()=>{
  const from=prior
  prior=last
  const grid=$('.grid')
  if(!grid||still()||from===last)return
  const old=grid.children[from-1],dest=grid.children[last-1]
  const marker=document.createElement('i')
  marker.className='dayGlide'
  marker.setAttribute('aria-hidden','true')
  Object.assign(marker.style,{left:dest.offsetLeft+'px',top:dest.offsetTop+'px',width:dest.offsetWidth+'px',height:dest.offsetHeight+'px'})
  grid.append(marker)
  dest.classList.add('landing')
  const dx=old.offsetLeft-dest.offsetLeft,dy=old.offsetTop-dest.offsetTop
  const slide=animate(marker,[{transform:'translate('+dx+'px,'+dy+'px)',opacity:.45},{transform:'none',opacity:1}],460)
  const cleanup=()=>{marker.remove();dest.classList.remove('landing')}
  slide.finished.then(cleanup,cleanup)
  animate($('.meta b'),[{transform:'translateX('+(from<last?14:-14)+'px)',opacity:.4},{transform:'none',opacity:1}],370)
 }).observe($('#app'),{childList:true})
 document.addEventListener('change',e=>{
  if(!e.target.matches('.layout input[type=checkbox]'))return
  const el=e.target.closest('label')
  animate(el,[{backgroundColor:e.target.checked?'#7de5c12e':'#b7a0ff26'},{backgroundColor:'transparent'}],640)
  animate($('.stepCount'),[{transform:'translateY(5px)',opacity:.35},{transform:'none',opacity:1}],330)
 })
 document.addEventListener('click',e=>{
  if(!e.target.closest('#complete')||still())return
  const count=done.size
  const progress=$('.picker progress')
  const bar=document.createElement('div')
  bar.style.cssText='position:absolute;pointer-events:none;background:#393a45;border-radius:8px;overflow:hidden'
  const bounds=progress.getBoundingClientRect(),parent=progress.offsetParent.getBoundingClientRect()
  Object.assign(bar.style,{left:bounds.left-parent.left+'px',top:bounds.top-parent.top+'px',width:bounds.width+'px',height:bounds.height+'px'})
  const fill=document.createElement('div')
  fill.style.cssText='height:100%;background:#7de5c1;transform-origin:left'
  bar.append(fill);progress.after(bar)
  const start=count+(done.has(last)?-1:1)
  const effect=animate(fill,[{transform:'scaleX('+start/30+')'},{transform:'scaleX('+count/30+')'}],640)
  effect.finished.then(()=>bar.remove(),()=>bar.remove())
  animate($('.progressCount'),[{opacity:.3,transform:'translateY(-6px)'},{opacity:1,transform:'none'}])
 })
})()
