'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const hero=$('.hero'),mix=$('.mixer'),views=[...mix.querySelectorAll('[data-view]')]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const intro=$('.intro p'),cta=$('.down'),bio=intro.textContent
 let mode='portrait',frame,visible=true
 const canvas=$('#bits'),ctx=canvas.getContext('2d')
 let width,height,px=-500,py=-500,last=0
 function draw(t=0){
  frame=0
  if(mode!=='code'||!visible)return
  if(!reduced.matches)frame=requestAnimationFrame(draw)
  if(t&&t-last<50)return
  last=t
  ctx.clearRect(0,0,width,height)
  ctx.font='13px Geist,monospace'
  ctx.fillStyle='#bcff71'
  for(let x=0;x<width;x+=23){
   for(let y=0;y<height;y+=24){
    const intensity=Math.max(0,1-Math.hypot(x-px,y-py)/160)
    const phase=Math.sin(x*389+y*.015-t*.0012)
    ctx.globalAlpha=.045+.13*phase**8+.58*intensity
    ctx.fillText('01<>/{}+'[Math.floor(x*33+y*47+t/800+phase+2)%8],x,y)
   }
  }
 }
 function resize(){
  cancelAnimationFrame(frame)
  width=canvas.clientWidth;height=canvas.clientHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=width*ratio;canvas.height=height*ratio;ctx.scale(ratio,ratio)
  draw()
 }
 new ResizeObserver(resize).observe(hero)
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;resize()}).observe(hero)
 reduced.addEventListener('change',resize)
 function point(el,event){
  const box=el.getBoundingClientRect()
  return [(event.clientX-box.left)/box.width-.5,(event.clientY-box.top)/box.height-.5]
 }
 hero.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const [x,y]=point(hero,e)
  hero.style.setProperty('--mx',x*24+'px')
  hero.style.setProperty('--my',y*22+'px')
  hero.style.setProperty('--light',e.clientX+'px '+(e.clientY-canvas.getBoundingClientRect().top)+'px')
  px=e.clientX;py=e.clientY-canvas.getBoundingClientRect().top
 })
 hero.addEventListener('pointerleave',()=>{
  px=py=-500
  for(const k of ['--mx','--my','--light'])hero.style.removeProperty(k)
 })
 const art=$('.maskArt')
 art.addEventListener('pointermove',e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const [x,y]=point(art,e)
  art.style.setProperty('--rx',-16*y+'deg')
  art.style.setProperty('--ry',20*x+'deg')
  art.style.setProperty('--dx',x*16+'px')
  art.style.setProperty('--dy',y*16+'px')
 })
 function show(next){
  mode=next
  const code=next==='code'
  document.body.classList.toggle('code',code)
  views.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.view===next)))
  intro.textContent=code?'I’m learning Java by taking algorithms apart, one step at a time.':bio
  cta.firstChild.nodeValue=code?'Try insertion sort ':'Explore my work '
  cta.href=code?'#algorithms':'#maskman'
  if(!reduced.matches){
   const frames=[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'translateY(0)'}]
   intro.animate(frames,{duration:380,easing:'ease-out'})
  }
  resize()
 }
 views.forEach(b=>b.onclick=()=>show(b.dataset.view))
 mix.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  const n=e.key==='ArrowRight'?1:-1
  views[(views.indexOf(e.target)+n+views.length)%views.length].click()
  views.find(b=>b.dataset.view===mode).focus({preventScroll:true})
 }
 mix.hidden=false

 const row=$('.numbers'),message=$('.sorter p'),advance=$('.advance')
 let values=[6,2,9,4,1,7],cursor=1
 function render(active){
  const old=new Map([...row.children].map(n=>[n.textContent,n.getBoundingClientRect().left]))
  row.replaceChildren(...values.map((v,i)=>{
   const node=document.createElement('span')
   node.textContent=v
   node.className=i===active?'current':i<cursor?'sorted':''
   return node
  }))
  if(!reduced.matches&&old.size)for(const n of row.children){
   const dx=old.get(n.textContent)-n.getBoundingClientRect().left
   n.animate([{transform:'translateX('+dx+'px)'},{transform:'none'}],{duration:330,easing:'ease-out'})
  }
  advance.textContent=cursor===values.length?'Play again ↻':'Step forward →'
 }
 function reset(){
  cursor=1
  for(let i=values.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[values[i],values[j]]=[values[j],values[i]]
  }
  message.textContent='Start with '+values[0]+'. Insert each next number into the sorted group.'
  render()
 }
 advance.onclick=()=>{
  if(cursor===values.length)return reset()
  const value=values[cursor]
  let i=cursor
  while(i>0&&values[i-1]>value){values[i]=values[i-1];i--}
  values[i]=value
  message.textContent=(i===cursor?value+' stays in place.':value+' moves before '+values[i+1]+'.')+(++cursor===values.length?' Sorted!':' '+cursor+' of '+values.length+' in order.')
  render(i)
 }
 $('.reset').onclick=reset
 $('.sorter').hidden=false
 render()
})()
