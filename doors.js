const $=s=>document.querySelector(s)
const still=matchMedia('(prefers-reduced-motion:reduce)')
if($('.blue canvas')){
 const canvas=$('.blue canvas'),ctx=canvas.getContext('2d')
 let turn=0,hover=false,last=-100
 canvas.parentElement.onpointerenter=()=>hover=true
 canvas.parentElement.onpointerleave=()=>hover=false
 function draw(t){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(t-last>33||canvas.width!==2*w||canvas.height!==2*h){
   last=t
   canvas.width=2*w;canvas.height=2*h
   ctx.translate(w,h*.95)
   ctx.strokeStyle='#ccfaff';ctx.lineWidth=1.35
   const scale=Math.min(w,h)*.59
   for(let j=0;j<64;j++){
    const a=j*Math.PI/32+turn
    ctx.beginPath()
    for(let k=0;k<=56;k++){
     const b=k*Math.PI/28,r=1+.46*Math.cos(b)
     const x=r*Math.cos(a),y=r*Math.sin(a)*.57+.42*Math.sin(b)+.18*Math.sin(a*3+turn)
     ctx.lineTo(scale*(x*.84+y*.54),scale*(y*.84-x*.54))
    }
    ctx.stroke()
   }
   if(!still.matches)turn+=hover?.018:.004
  }
  if(!still.matches)requestAnimationFrame(draw)
 }
 new ResizeObserver(()=>{if(still.matches)draw(performance.now()+100)}).observe(canvas)
 still.onchange=()=>draw(performance.now()+100)
 draw(0)
}
if($('#bars')){
 let values=[7,3,10,1,8,5,4,9,2,6],index=1,timer
 function show(){
  if(!$('#bars').children.length)values.forEach(()=>$('#bars').append(document.createElement('i')))
  values.forEach((v,i)=>{
   const bar=$('#bars').children[i]
   bar.style.height=v*10+'%'
   bar.classList.toggle('active',i===index)
  })
  $('output').textContent=(index===values.length?'Sorted · ':'')+values.join(' ')
 }
 function pause(){clearInterval(timer);timer=null;$('#run').textContent=index===values.length?'Replay ▷':'Run sort ▷'}
 function shuffle(){
  pause()
  for(let i=values.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[values[i],values[j]]=[values[j],values[i]]
  }
  index=1;pause();show()
 }
 function step(){
  if(index===values.length)shuffle()
  let j=index,v=values[j]
  while(j>0&&values[j-1]>v){values[j]=values[j-1];j--}
  values[j]=v;index++;show()
  if(index===values.length)pause()
 }
 $('#step').onclick=()=>{pause();step()}
 $('#reset').onclick=shuffle
 $('#run').onclick=()=>{
  if(timer)return pause()
  if(index===values.length)shuffle()
  timer=setInterval(step,550);$('#run').textContent='Pause II'
 }
 show()
}
if($('.frames')){
 const studies=[['Framing',$('.caption p').textContent],['Eyeline','I want to follow his gaze across the photographs, then cut to the face that made him stop.'],['Lighting','I want to balance the cool light outside the window with the warm lamp behind him, keeping his eyes visible.']]
 const frames=[...document.querySelectorAll('.frames img')]
 let current=0
 function change(by){
  current=(current+by+frames.length)%frames.length
  frames.forEach((el,i)=>el.classList.toggle('on',i===current))
  $('h1').textContent=studies[current][0]
  $('.caption p').textContent=studies[current][1]
  $('output').textContent='0'+(current+1)+' / 03'
  if(!still.matches)$('.caption div').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:650})
 }
 document.querySelectorAll('.controls button').forEach((button,i)=>button.onclick=()=>change(i?1:-1))
 document.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft')change(-1)
  if(e.key==='ArrowRight')change(1)
 })
}
