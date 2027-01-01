;(()=>{
 const $=s=>document.querySelector(s)
 const runway=$('.runway'),hero=$('.hero'),pic=$('.photo img'),stage=$('#mosaic'),ctx=stage.getContext('2d')
 const cards=[...document.querySelectorAll('.deck button')],dialog=$('#piece')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)')
 const home=$('.replay')
 let start=-Infinity
 if(!home){
 const entries=[
  ['Featured project','MaskMan','#maskman p','Open MaskMan ↗',$('#maskTitle a').href],
  ['Java practice','Algorithms','#algorithms .project p','Try insertion sort ↓','#algorithms'],
  ['Learning goal','Cinematography','#cinematography-goal p','See my interests ↓','#cinematography-goal'],
  ['Technical skill','Databases','#database p','See my skills ↓','#database']
 ]
 function openEntry(i){
  const [type,title,selector,label,href]=entries[i]
  $('.print').replaceChildren(cards[i].firstElementChild.cloneNode(true))
  $('.info .meta').textContent=type
  $('#piece-title').textContent=title
  $('.info p').textContent=$(selector).textContent
  const link=$('.info a')
  link.href=href;link.textContent=label
  link.onclick=()=>{
   if(href.startsWith('#')&&$(href).matches('details'))$(href).open=true
   dialog.close()
  }
  dialog.showModal()
  if(!reduce.matches)dialog.animate([{opacity:0,translate:'0 16px'},{opacity:1,translate:'0 0'}],{duration:300})
 }
 cards.forEach((b,i)=>b.onclick=()=>openEntry(i))
 $('.dismiss').onclick=()=>dialog.close()
 dialog.onclick=e=>{if(e.target===dialog){
  const r=dialog.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
 }}
 }
 const texture=document.createElement('canvas')
 texture.width=842;texture.height=844
 const paint=texture.getContext('2d')
 const clamp=x=>Math.min(1,Math.max(x,0)),lerp=(a,b,t)=>a+(b-a)*t
 function smooth(t){t=clamp(t);return t*t*(3-2*t)}
 let tiles=[],w,h,cx,cy,size,small,raf=0,dx=0,dy=0,tx=0,ty=0,loaded=false
 function prepare(){
  paint.save()
  paint.scale(2,2)
  const outline=new Path2D($('#silhouette path').getAttribute('d'))
  paint.clip(outline)
  paint.filter='grayscale(100%) contrast(125%)'
  paint.drawImage(pic,0,0)
  paint.restore()

  let seed=193
  const random=()=>((seed=seed*16807%2147483647)/2147483647)
  for(let y=0;y<844;y+=24)for(let x=0;x<842;x+=24){
   if(![2,21].some(i=>[2,21].some(j=>paint.isPointInPath(outline,(x+i)/2,(y+j)/2))))continue
   const u=(x+12)/842-.5,v=(y+12)/844-.5
   const border=Math.abs(u)>.24||v>.265
   tiles.push({x,y,u,v,z:random(),a:random()*2-1,b:random()*2-1,loose:border&&random()<.25})
  }
  tiles.sort((a,b)=>a.z-b.z)
  loaded=true
  if(home)start=performance.now()
  else $('.deck').hidden=false
  document.body.classList.add('ready')
  measure()
 }
 function measure(){
  if(!loaded)return
  const box=stage.getBoundingClientRect(),photo=$('.photo').getBoundingClientRect()
  w=box.width;h=box.height;size=photo.width;cx=photo.left-box.left+size/2;cy=photo.top-box.top+size/2
  small=w<=750&&h>=w
  const scale=Math.min(devicePixelRatio,2)
  stage.width=w*scale;stage.height=h*scale
  ctx.setTransform(scale,0,0,scale,0,0)
  request()
 }
 function request(){if(!raf)raf=requestAnimationFrame(render)}
 function render(){
  raf=0
  if(!loaded)return
  const top=runway.getBoundingClientRect().top
  const progress=clamp(-top/Math.max(1,runway.offsetHeight-h)/.84)
  const elapsed=(performance.now()-start)/1250
  const p=home?(reduce.matches?0:Math.max(smooth(-top/h),.76*(1-smooth(elapsed)))):reduce.matches?+(progress>.49):smooth(progress)
  if(home&&!reduce.matches&&elapsed<1)request()
  dx=lerp(dx,tx,.16);dy=lerp(dy,ty,.16)
  const copy=1-smooth(p*3),labels=smooth((p-.68)/.32)
  hero.style.setProperty('--copy',copy)
  hero.style.setProperty('--labels',labels)
  if(!home) $('.intro').inert=$('.scrollcue').inert=copy<.1
  ctx.clearRect(0,0,w,h)
  if(p<1)for(const t of tiles){
   const depth=1/Math.max(.12,1-p*(.8+t.z*.56))
   const alpha=1-smooth((p-.24-t.z*.22)/.48)
   if(alpha<.01)continue
   const drift=t.loose?.052:0
   const x=cx+(t.u+t.a*(drift+p*.31))*size*depth+dx*(5+t.z*12)
   const y=cy+(t.v+t.b*(drift+p*.24))*size*depth+dy*(5+t.z*10)
   const side=size*24/842*depth*(t.loose?.79:home?1.065:.974)
   ctx.save();ctx.translate(x,y)
   ctx.rotate(t.a*(p*1.8+drift*3))
   ctx.globalAlpha=alpha*(t.loose?.64:.92+.08*t.z)*(1-smooth((t.v-.18)/.32))
   ctx.drawImage(texture,t.x,t.y,24,24,-side/2,-side/2,side,side)
   ctx.restore()
  }
  if(p<.85){
   for(let i=0;i<112;i++){
    const t=tiles[i*3],d=1+p*3+t.z*.25
    const side=(.002+t.z**4*.018)*size*d
    const a=i*2.4,r=size*(.32+.17*t.a)*d
    const x=cx+Math.cos(a)*r+dx*t.z*90,y=cy+Math.sin(a)*r+dy*t.z*70
    if(Math.abs(x-cx)<size*.295||y<h*.12||y>h*.91||x<w*(small?.04:.355))continue
    ctx.save();ctx.translate(x,y);ctx.rotate(t.a*d)
    ctx.globalAlpha=(.12+.42*t.z)*(1-smooth(p/.85))
    ctx.fillStyle=i%3?'#9898b5':'#cfbdfd'
    ctx.fillRect(-side/2,-side/2,side,side)
    ctx.restore()
   }
  }
  const positions=small?[[.145,.31,-14],[.86,.32,10],[.14,.53,9],[.87,.51,-12]]:[[.43,.30,-12],[.92,.27,11],[.435,.66,9],[.91,.67,-12]]
  cards.forEach((card,i)=>{
   const [x,y,angle]=positions[i],k=smooth((p-i*.035)/.88)
   const endX=small?(i%2?.735:.265):.137+i*.242
   const endY=small?(i<2?.33:.68):.51
   const homeX=small?x:.68+(x-.68)*Math.min(1,h*1.86/w)
   const left=lerp(homeX,endX,k)*w-(w-hero.offsetWidth)/2
   const up=lerp(y,endY,k)*h
   const d=1-k
   card.style.left=left+'px';card.style.top=up+'px'
   card.style.transform='translate(-50%,-50%) translate3d('+(dx*angle*2*d)+'px,'+(dy*angle*2*d)+'px,0) rotateY('+(angle*d)+'deg) rotateZ('+(angle*d)+'deg) scale('+lerp(small?.45:.38,1,k)+')'
  })
  if(Math.abs(tx-dx)+Math.abs(ty-dy)>.002)request()
 }
 if(home){
  home.onclick=()=>{start=performance.now();request()}
  const sync=()=>{home.disabled=reduce.matches}
  sync();reduce.addEventListener('change',sync)
 }
 hero.addEventListener('pointermove',e=>{
  if(reduce.matches||e.pointerType==='touch')return
  const rect=stage.getBoundingClientRect()
  tx=(e.clientX-rect.left)/w-.5;ty=(e.clientY-rect.top)/h-.5;request()
 })
 hero.addEventListener('pointerleave',()=>{tx=ty=0;request()})
 addEventListener('scroll',request,{passive:true})
 reduce.addEventListener('change',()=>{tx=ty=dx=dy=0;measure()})
 new ResizeObserver(measure).observe(hero)
 if(pic.complete&&pic.naturalWidth)prepare()
 else pic.addEventListener('load',prepare,{once:true})
})()
