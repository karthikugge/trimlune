document.querySelectorAll('.topic-grid article,.profile-links a').forEach(el=>{
 el.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  const r=el.getBoundingClientRect()
  el.style.setProperty('--px',(e.clientX-r.left)/r.width*100+'%')
  el.style.setProperty('--py',(e.clientY-r.top)/r.height*100+'%')
  el.classList.add('lit')
 })
 el.addEventListener('pointerleave',()=>el.classList.remove('lit'))
})
