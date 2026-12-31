;(()=>{
 const print=document.querySelector('#printResume')
 if(print){print.hidden=false;print.onclick=()=>location.pathname.endsWith('resume.html')?window.print():window.open('resume.html?print=1','_blank','noopener')}
 if(location.pathname.endsWith('resume.html')&&new URLSearchParams(location.search).has('print')){
  addEventListener('load',()=>window.print(),{once:true})
 }
 const sheet=document.querySelector('.resume-sheet')
 if(!sheet||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 sheet.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  const r=sheet.getBoundingClientRect()
  sheet.style.transform='perspective(900px) rotateX('+((e.clientY-r.top)/r.height-.5)*-8+'deg) rotateY('+((e.clientX-r.left)/r.width-.5)*10+'deg)'
 })
 sheet.addEventListener('pointerleave',()=>sheet.style.removeProperty('transform'))
})()
