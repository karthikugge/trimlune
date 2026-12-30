'use strict'
;(()=>{
 const $=s=>document.querySelector(s)
 let key='',before=0,version=0
 function lock(){
  version++;key='';before=0
  $('#key').value='';$('#desk').hidden=true;$('#unlock').hidden=false
  $('#list').replaceChildren();$('#state').textContent=''
 }
 async function request(payload){
  const res=await fetch('/api/inbox'+(!payload&&before?'?before='+before:''),{
   method:payload?'POST':'GET',cache:'no-store',redirect:'error',
   headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
   body:payload?JSON.stringify(payload):undefined
  })
  const result=await res.json()
  if(!res.ok){if(res.status===401)lock();throw Error(result.error)}
  return result
 }
 function display(row){
  const item=document.createElement('article')
  const add=(tag,text,parent=item)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el}
  add('small',(row.kind==='guest'?'Guestbook':'Private')+' · '+row.state+' · '+new Date(row.created).toLocaleString())
  add('b',row.name)
  if(row.email)add('small',row.email)
  add('p',row.body)
  const controls=add('div','');controls.className='actions'
  function action(label,state){
   const button=add('button',label,controls)
   button.onclick=async()=>{
    if(state==='delete'&&!confirm('Permanently delete this message?'))return
    button.disabled=true
    try{
     const current=version
     await request({id:row.id,state})
     if(current!==version)return
     if(state==='delete')item.remove()
     else item.replaceWith(display({...row,state}))
     $('#state').textContent=state==='delete'?'Deleted.':'Updated.'
    }catch(e){$('#state').textContent=e.message;button.disabled=false}
   }
  }
  if(row.kind==='guest'&&row.state!=='published')action('Publish','published')
  if(row.state!=='archived')action(row.state==='published'?'Unpublish':'Archive','archived')
  else action('Restore','new')
  action('Delete','delete')
  return item
 }
 async function load(append=false){
  if(!append)before=0
  const current=++version
  $('#state').textContent='Loading…'
  try{
   const rows=await request()
   if(version!==current)return
   $('#unlock').hidden=true;$('#desk').hidden=false
   if(!append)$('#list').replaceChildren()
   for(const row of rows)$('#list').append(display(row))
   before=rows.at(-1)?.id
   $('#more').hidden=rows.length<50
   $('#state').textContent=$('#list').children.length?'Inbox updated.':'No messages yet.'
  }catch(e){$('#state').textContent=e.message}
 }
 $('#unlock').onsubmit=e=>{e.preventDefault();key=$('#key').value.trim();$('#key').value='';load()}
 $('#reload').onclick=()=>load()
 $('#more').onclick=()=>load(true)
 $('#lock').onclick=lock
 addEventListener('pagehide',lock)
})()
