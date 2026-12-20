// Local canvas effects. The page and every link remain usable without these layers.
;(()=>{
 const root=document.body
 const paused=()=>reduceMotion.matches||root.classList.contains('paused')
 const sky=$('#sky'), dusk=$('#dusk')
 const light=sky.getContext('2d'), dark=dusk.getContext('2d')
 if(!light||!dark)return
 const pointer={x:.5,y:.45,tx:.5,ty:.45}
 const visible=new Set()
 let tick=0, elapsed=0, prior=0, pulse=0
 const watch=new IntersectionObserver(entries=>{
  for(const {target,isIntersecting} of entries){
   if(isIntersecting)visible.add(target)
   else visible.delete(target)
  }
  resume()
 })
 watch.observe(sky)
 watch.observe(dusk)
 function glow(g,x,y,r,color){
  const shade=g.createRadialGradient(x,y,0,x,y,r)
  shade.addColorStop(0,color)
  shade.addColorStop(.44,color+'b0')
  shade.addColorStop(1,color+'00')
  g.fillStyle=shade
  g.fillRect(0,0,1,1)
 }
 function paint(ctx,night,t){
  const {width,height}=ctx.canvas
  const s=Math.sin(t*.62),c=Math.cos(t*.47)
  const x=(pointer.x-.5)*.23, y=(pointer.y-.5)*.22
  ctx.setTransform(width,0,0,height,0,0)
  ctx.fillStyle=night?'#0e0f20':'#e9d8ce'
  ctx.fillRect(0,0,1,1)
  glow(ctx,.05+s*.18-x,.08+c*.15,.7,night?'#13142f':'#dfb2a3')
  glow(ctx,.21+c*.18+x,.65+s*.12,.62,night?'#310a18':'#ffd6a8')
  glow(ctx,.91+s*.14-x,.55+c*.19+y,.64,night?'#2f2055':'#bcb2e1')
  glow(ctx,.83+c*.16+x,.07+s*.1-y,.55,night?'#092c2a':'#a9ebf4')
  glow(ctx,pointer.x,pointer.y,.3+pulse*.35,night?'#372758':'#f6dccc')
 }
 function frame(now){
  tick=0
  if(paused()||document.hidden||!visible.size)return
  const dt=Math.min(65,now-prior)
  if(dt>=32){
   prior=now
   elapsed+=dt*.001
   pointer.x+=(pointer.tx-pointer.x)*.11
   pointer.y+=(pointer.ty-pointer.y)*.11
   pulse*=.89
   if(visible.has(sky))paint(light,false,elapsed)
   if(visible.has(dusk))paint(dark,true,elapsed)
  }
  resume()
 }
 function resume(){
  if(!tick&&!paused()&&visible.size&&!document.hidden)tick=requestAnimationFrame(frame)
 }
 paint(light,false,0)
 paint(dark,true,0)
 root.classList.add('painted')
 document.addEventListener('visibilitychange',resume)
 reduceMotion.addEventListener('change',resume)
 belt.querySelector('button').addEventListener('click',resume)
 window.addEventListener('hashchange',()=>{pulse=1;resume()})
 document.addEventListener('pointermove',e=>{
  pointer.tx=e.clientX/innerWidth
  pointer.ty=e.clientY/innerHeight
 },{passive:true})
 // Keep one spring-driven indicator per navigation bar across route changes.
 for(const bar of document.querySelectorAll('nav')){
  const dot=document.createElement('canvas')
  dot.className='navDot'
  dot.setAttribute('aria-hidden','true')
  bar.append(dot)
  const ctx=dot.getContext('2d')
  if(!ctx)continue

  let x=0,y=0,vx=0,vy=0,tx=0,ty=0,raf=0,initialized=false,hover=null,stamp=0
  function draw(now){
   raf=0
   const dt=Math.min(2,Math.max(.5,(now-stamp)/16.67))
   stamp=now
   vx=(vx+(tx-x)*.122*dt)*Math.pow(.60,dt)
   vy=(vy+(ty-y)*.122*dt)*Math.pow(.60,dt)
   x+=vx*dt
   y+=vy*dt
   const rest=paused()||Math.abs(tx-x)+Math.abs(ty-y)+Math.abs(vx)+Math.abs(vy)<.2
   if(rest){x=tx;y=ty;vx=vy=0}
   ctx.clearRect(0,0,dot.width,dot.height)
   ctx.fillStyle=bar.closest('footer')||bar.closest('#menu')&&compactNav.matches?'#fff':'#191420'
   ctx.beginPath()
   const speed=Math.min(16,Math.hypot(vx,vy)*.6)
   ctx.ellipse(x,y,3.7+speed,3.7-speed*.07,Math.atan2(vy,vx),0,Math.PI*2)
   ctx.fill()
   if(!rest)raf=requestAnimationFrame(draw)
  }
  function aim(resize=false){
   const a=hover||bar.querySelector('a[aria-current]')
   if(!a||!bar.offsetWidth)return
   if(resize||!initialized){
    const ratio=Math.min(2,window.devicePixelRatio||1)
    dot.width=Math.ceil((bar.offsetWidth+40)*ratio)
    dot.height=Math.ceil((bar.offsetHeight+40)*ratio)
    ctx.setTransform(ratio,0,0,ratio,0,0)
   }
   tx=a.offsetLeft+a.offsetWidth/2+20
   ty=a.offsetTop+a.offsetHeight+27
   if(!initialized||resize){x=tx;y=ty;initialized=true}
   if(!raf)raf=requestAnimationFrame(draw)
  }
  for(const a of bar.querySelectorAll('a')){
   a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){hover=a;aim()}})
   a.addEventListener('focus',()=>{if(a.matches(':focus-visible')){hover=a;aim()}})
   a.addEventListener('blur',()=>{hover=null;aim()})
  }
  bar.addEventListener('pointerleave',()=>{hover=null;aim()})
  new ResizeObserver(()=>aim(true)).observe(bar)
  new MutationObserver(()=>{hover=null;aim()}).observe(bar,{attributes:true,subtree:true,attributeFilter:['aria-current']})
  bar.classList.add('tracking')
  aim(true)
 }
 // A short burst of timeline colours marks completion.
 document.addEventListener('click',e=>{
  if(!e.target.closest('#complete')||!done.has(last)||paused())return
  const button=$('#complete').getBoundingClientRect()
  const canvas=document.createElement('canvas')
  canvas.className='burst'
  canvas.setAttribute('aria-hidden','true')
  canvas.width=360;canvas.height=240
  canvas.style.left=button.left+button.width/2-180+'px'
  canvas.style.top=button.top+button.height/2-120+'px'
  root.append(canvas)
  const ctx=canvas.getContext('2d'),start=performance.now()
  function scatter(now){
   const t=(now-start)/840
   if(t>=1||paused()){canvas.remove();return}
   ctx.clearRect(0,0,360,240)
   ctx.globalAlpha=1-t*t
   for(let i=0;i<28;i++){
    const a=i*2.4,r=1-(1-t)**3
    ctx.save()
    ctx.translate(180+Math.cos(a)*r*(92+i%5*14),120+Math.sin(a)*r*85-70*t+105*t*t)
    ctx.rotate(t*(i+3))
    ctx.fillStyle=['#f76643','#6643c8','#138674','#ffb51e'][i%4]
    ctx.fillRect(-4,-2,8,4)
    ctx.restore()
   }
   requestAnimationFrame(scatter)
  }
  requestAnimationFrame(scatter)
 })
})()

