import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {once} from 'node:events'
import {createPortfolio} from './server.mjs'
test('Privacy, moderation, persistence and limits',async t=>{
 const folder=mkdtempSync(join(tmpdir(),'portfolio-test-'))
 let server,base
 async function start(){
  server=createPortfolio(folder).listen(0,'127.0.0.1')
  await once(server,'listening')
  base='http://127.0.0.1:'+server.address().port
 }
 await start()
 t.after(()=>server.close())
 const Authorization='Bearer '+readFileSync(join(folder,'inbox-key.txt'),'utf8')
 const req=(path,body,headers={})=>fetch(base+'/api/'+path,{method:body?'POST':'GET',headers:{origin:base,'content-type':'application/json',...headers},body:body?JSON.stringify(body):undefined})
 const wall=async()=>await (await req('guestbook')).json()
 const admin=data=>req('inbox',data,{Authorization})
 const note={name:'Fixture',kind:'private',email:'test@example.org',body:'Private fixture'}
 const guest={name:'Preview',kind:'guest',body:'<b>Test</b>',consent:true}
 assert.equal((await req('inbox')).status,401)
 assert.equal((await req('messages',note,{origin:'https://example.org'})).status,403)
 assert.equal((await req('messages',note)).status,201)
 assert.equal((await req('messages',note)).status,409)
 assert.equal((await req('messages',{...guest,consent:false})).status,400)
 assert.equal((await req('messages',{...guest,email:note.email})).status,400)
 assert.equal((await req('messages',guest)).status,201)
 assert.deepEqual(await wall(),[])
 assert.equal((await admin({id:1,state:'published'})).status,400)
 assert.equal((await admin({id:2,state:'published'})).status,200)
 const publicRows=await wall()
 assert.equal(publicRows.length,1)
 assert.deepEqual(Object.keys(publicRows[0]).sort(),['body','created','name'])
 assert.equal(publicRows[0].body,guest.body)
 assert.equal((await req('messages',{...guest,body:' '})).status,400)
 assert.equal((await req('messages',guest)).status,429)
 server.close();await once(server,'close');await start()
 assert.equal((await (await admin()).json()).length,2)
 assert.deepEqual(await wall(),publicRows)
 assert.equal((await admin({id:2,state:'archived'})).status,200)
 assert.deepEqual(await wall(),[])
 assert.equal((await admin({id:1,state:'delete'})).status,200)
 assert.equal((await (await admin()).json()).length,1)
 assert.equal((await fetch(base+'/inbox-key.txt')).status,404)
})
