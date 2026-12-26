const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const compactNav = matchMedia('(max-width: 860px)')
const toggle = $('.menuToggle')
const head = $('.head')
const belt = document.createElement('div')
belt.className='belt'
const strip = '<span>'+['Cut','Trim','Mix','Caption','Grade','Export'].map(word=>'<b>'+word+'</b><i>✳</i>').join('')+'</span>'
belt.innerHTML='<div class="window" aria-hidden="true"><div class="reel">'+strip.repeat(2)+'</div></div><button aria-label="Pause looping motion">Ⅱ</button>'
$('footer').before(belt)
belt.querySelector('button').onclick=e=>{
 const paused=document.body.classList.toggle('paused')
 e.currentTarget.textContent=paused?'▶':'Ⅱ'
 e.currentTarget.setAttribute('aria-label',paused?'Resume looping motion':'Pause looping motion')
}
function menuState(open, focus=false){
 document.body.classList.toggle('menuOpen',open)
 toggle.setAttribute('aria-expanded',String(open))
 toggle.setAttribute('aria-label',open?'Close menu':'Open menu')
 for(const el of [$('#app'),belt,$('footer'),$('.compactLinks')]) el.inert=open
 $('#menu').inert=compactNav.matches&&!open
 if(focus)toggle.focus({preventScroll:true})
}
const isMenuOpen=()=>toggle.getAttribute('aria-expanded')==='true'
toggle.onclick=()=>menuState(!isMenuOpen(),true)
compactNav.addEventListener('change',()=>menuState(false))
menuState(false)
let fromNav=false
document.addEventListener('click',e=>{
 const link=e.target.closest('header a,footer a')
 if(!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
 if(isMenuOpen()) menuState(false,true)
 if(!link.hash)return
 if(link.hash&&link.hash===location.hash){
  e.preventDefault()
  window.scrollTo({top:0,behavior:motionBehavior()})
 }else fromNav=true
})
document.addEventListener('keydown',e=>{
 if(!isMenuOpen())return
 if(e.key==='Escape')menuState(false,true)
 if(e.key==='Tab'){
  const links=[toggle,...head.querySelectorAll('a')]
  const next=links.indexOf(document.activeElement)+(e.shiftKey?-1:1)
  e.preventDefault()
  links[(next+links.length)%links.length].focus()
 }
})
const ease='cubic-bezier(.22,1,.36,1)'
function enter(el, delay=0, distance=24){
 if(el&&!reduceMotion.matches)el.animate([{opacity:0,transform:'translateY('+distance+'px)'},{opacity:1,transform:'none'}],{duration:540,delay,easing:ease,fill:'backwards'})
}
const reveal=new IntersectionObserver(entries=>{
 entries.forEach(({target,isIntersecting})=>{
  if(!isIntersecting)return
  reveal.unobserve(target)
  if(!document.body.classList.contains("paused"))enter(target,0,26)
 })
},{rootMargin:'0px 0px -3% 0px'})
function animateView(first=false,changingPage=false){
 reveal.disconnect()
 menuState(false)
 if(reduceMotion.matches)return
 const introEl=$('.intro')
 if(introEl&&(first||changingPage)){
  introEl.classList.add('enter')
  const title=introEl.querySelector('h1')
  let n=0
  for(const part of Array.from(title.childNodes)){
   if(part.nodeType!==Node.TEXT_NODE)continue
   const frag=document.createDocumentFragment()
   for(const word of part.textContent.split(/(\s+)/)){
    if(!word.trim()){frag.append(word);continue}
    const el=document.createElement('span')
    el.className='word'
    el.textContent=word
    el.style.setProperty('--n',n++)
    frag.append(el)
   }
   part.replaceWith(frag)
  }
 }
 if(first)head.querySelectorAll('a').forEach((el,i)=>enter(el,i*45,10))
 if(changingPage){
  if(!document.body.classList.contains('paused'))enter($('.paper h1'),350,46)
 }else if(!first&&introEl){
  document.querySelectorAll('.layout article > *').forEach((el,i)=>enter(el,i*52,24))
  const marker=$('.playhead')
  if(marker&&previousDay!==last)marker.animate([{left:(previousDay-.5)/30*100+'%'},{left:(last-.5)/30*100+'%'}],{duration:580,easing:ease})
 }else{
  enter($('.paper h1'))
  enter($('.layout'),260,18)
 }
 document.querySelectorAll('.bin,.timeline,.briefBody,.extra,.paper>h2,.paper>.resource,.line,.chapter,.clipCard,.sectionRow').forEach(el=>reveal.observe(el))
 previousDay=last
}
let previousDay=last
animateView(true)
// Keep the masthead still as the old content fades and the new surface rises.
const surface=$('.pageSurface')
const stage=$('#app')
let changeId=0
const moving=new Set()
function play(el,frames,options){
 const effect=el.animate(frames,options)
 moving.add(effect)
 effect.onfinish=()=>moving.delete(effect)
 return effect
}
async function navigate(){
 const id=++changeId
 for(const effect of moving)effect.cancel()
 moving.clear()
 stage.inert=false
 const viaMenu=fromNav
 fromNav=false
 const hash=location.hash.slice(1)
 const page=pageFor(hash)
 const jumpToPanel=(page==='cinematography'&&hash.startsWith('shoot-'))||(page==='writing'&&hash.startsWith('story-'))
 const cross=page!==document.body.dataset.page
 const jumpToTask=page==='day'&&!viaMenu&&hash.startsWith('day-')
 const transition=cross&&!reduceMotion.matches&&!jumpToTask
 menuState(false)
 reveal.disconnect()
 if(transition){
  stage.inert=true
  syncNavigation(page)
  if(scrollY>head.offsetHeight)scrollTo({top:0,behavior:'instant'})
  const words=stage.querySelectorAll('.intro .word')
  words.forEach((word,i)=>play(word,[{opacity:1},{opacity:0,transform:'translateY(-.24em)'}],{
   duration:240,delay:(words.length-1-i)*25,fill:'forwards'
  }))
  const out=play(stage,[{opacity:1},{opacity:0}],{duration:380,delay:words.length?95:0,easing:'ease-in',fill:'forwards'})
  if(document.body.dataset.page!=='day'){
   play(surface,[{opacity:1},{opacity:0}],{duration:250,fill:'forwards'})
  }
  await out.finished.catch(()=>{})
  if(id!==changeId)return
  stage.getAnimations().forEach(a=>a.cancel())
  surface.getAnimations().forEach(a=>a.cancel())
 }
 render()
 stage.inert=false
 if(jumpToPanel)$('.shootPanel').scrollIntoView({behavior:'instant'})
 else if(jumpToTask)$('.layout').scrollIntoView({behavior:'instant'})
 else scrollTo({top:0,behavior:'instant'})
 if(transition&&!reduceMotion.matches){
  const timing={duration:820,delay:165,easing:'cubic-bezier(.72,0,.16,1)',fill:'backwards'}
  if(page!=='day'){
   play(surface,[{transform:'translateY(100%)'},{transform:'translateY(0)'}],timing)
   play(stage,[{transform:'translateY(100vh)'},{transform:'translateY(0)'}],timing)
  }else enter($('.layout'),530,60)
 }
 animateView(false,transition)
 const heading=jumpToPanel?$('.camBar h2'):jumpToTask?$('.top h2'):$('h1')
 heading.tabIndex=-1
 heading.focus({preventScroll:true})
}
window.addEventListener('hashchange',navigate)
reduceMotion.addEventListener('change',()=>{reveal.disconnect();document.getAnimations().forEach(a=>a.cancel())})
document.addEventListener('click',e=>{
 if(e.target.closest('#complete')&&!reduceMotion.matches){
  $('#complete').animate([{transform:'scale(.92)'},{transform:'scale(1.04)'},{transform:'scale(1)'}],{duration:350,easing:ease})
 }
})

