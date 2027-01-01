'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 const local=document.body.hasAttribute('data-backend')
 const endpoint=document.querySelector('[name="portfolio-api"]').content
 const root=local?'/api':endpoint
 const apiKey=$('[name="portfolio-public-key"]').content
 const headers=local?{}:{apikey:apiKey}
 if(!local&&endpoint&&!apiKey.startsWith('sb_publishable_'))return
 async function activity(){
  const out=$('#repo')
  try{
   const r=await fetch('https://api.github.com/repos/karthikugge/maskman',{credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)})
   if(!r.ok)return
   const data=await r.json()
   if(!data.pushed_at)return
   const date=new Date(data.pushed_at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})
   out.textContent='GitHub Â· Last push '+date+(data.language?' Â· '+data.language:'')
   out.hidden=false
  }catch{}
 }
 activity()
 if(!root||(!local&&!/^https:\/\/[a-z0-9-]+\.supabase\.co\/functions\/v1\/[\w-]+$/.test(root)))return
 const form=$('#note'),fields=form.elements,status=form.querySelector('[role=status]')
 function change(){
  const guest=fields.kind.value==='guest'
  $('#reply').hidden=fields.email.disabled=guest
  $('#consent').hidden=!guest
  fields.consent.required=guest
  fields.body.maxLength=guest?350:2000
  $('#notice').textContent=guest?'Up to 350 characters. Leave out contact details. Only approved notes appear here.':local?'This stays in the local inbox for up to 90 days.':'Your message and reply email go to the private portfolio inbox. They wonâ€™t appear in the guestbook.'
  form.querySelector('button').textContent=guest?'Submit for review â†—':'Send message â†—'
  status.textContent=''
 }
 if(new URLSearchParams(location.search).has('guestbook'))fields.kind.value='guest'
 fields.kind.forEach(r=>r.onchange=change)
 change()
 async function refresh(){
  try{
   const r=await fetch(root+'/guestbook',{headers,cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(7000)})
   if(!r.ok)throw Error()
   const rows=await r.json()
   if(!Array.isArray(rows))throw Error()
   const wall=$('#entries')
   wall.replaceChildren()
   for(const row of rows){
    const note=document.createElement('blockquote'),name=document.createElement('b')
    name.textContent=row.name
    note.append(name,document.createTextNode(row.body))
    wall.append(note)
   }
   if(!rows.length)wall.textContent='No published notes yet.'
   $('#contact').hidden=$('#sayHi').hidden=$('#writeNote').hidden=false
   $('#destination').textContent=local&&location.hostname==='127.0.0.1'?'Local preview Â· Messages stay on this laptop.':'Send a private message or leave a public note for review.'
  }catch{
   $('#contact').hidden=false
   $('#destination').textContent='You can also reach me through my social profiles above.'
   $('#entries').textContent='Guestbook unavailable.'
  }
 }
 form.onsubmit=async event=>{
  event.preventDefault()
  const data=Object.fromEntries(new FormData(form))
  data.consent=fields.consent.checked
  const button=form.querySelector('button')
  button.disabled=true;status.textContent='Sendingâ€¦'
  try{
   const r=await fetch(root+'/messages',{method:'POST',headers:{...headers,'Content-Type':'application/json'},credentials:'omit',signal:AbortSignal.timeout(10000),body:JSON.stringify(data)})
   const result=await r.json()
   if(!r.ok||result.saved!==true){status.textContent=result.error||'Could not save your message.';return}
   form.reset();change()
   status.textContent=data.kind==='guest'?'Thank you. Your note is awaiting review.':'Thank you. Your private message was saved.'
  }catch{status.textContent='Could not confirm delivery. Your text is still here.'}
  finally{button.disabled=false}
 }
 refresh().then(()=>{
  if(location.hash==='#contact'&&!$('#contact').hidden)$('#contact').scrollIntoView({behavior:'instant'})
 })
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
})()
