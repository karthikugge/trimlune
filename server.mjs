import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,timingSafeEqual} from 'node:crypto'
import {readFileSync,writeFileSync,existsSync,mkdirSync} from 'node:fs'
import {homedir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'

const files=new Set(('about.html doors.css doors.js story-scenes/day-21.jpg story-scenes/day-18.jpg story-scenes/day-27.jpg business.html it.html cinematography.html profiles.css profiles.js resume.html motion-plus.css motion-plus.js index.html portfolio.css play.css play.js gallery.js gallery.css connect.css connect.js portrait.png ku.svg inbox.html inbox.js fonts/GeistMono-latin.woff2 fonts/InterVariable.woff2 maskman/index.html maskman/shop.js maskman/feeds.js maskman/links.js maskman/ai.js maskman/logo.png maskman/shop.css maskman/prices.json').split(' '))
const types={jpg:'image/jpeg',css:'text/css',html:'text/html',js:'text/javascript',svg:'image/svg+xml',png:'image/png',json:'application/json',woff2:'font/woff2'}
const day=86400000
export function createPortfolio(folder,origin){
 mkdirSync(folder,{recursive:true,mode:0o700})
 const keyfile=join(folder,'inbox-key.txt')
 if(!existsSync(keyfile))writeFileSync(keyfile,randomBytes(32).toString('hex'),{flag:'wx',mode:0o600})
 const key=Buffer.from(readFileSync(keyfile,'utf8').trim())
 if(key.length<32)throw Error('Invalid inbox key')
 const db=new DatabaseSync(join(folder,'messages.sqlite'))
 db.exec(`PRAGMA journal_mode=WAL;
 PRAGMA secure_delete=ON;
 CREATE TABLE IF NOT EXISTS notes(
 id INTEGER PRIMARY KEY AUTOINCREMENT,kind TEXT NOT NULL CHECK(kind IN ('private','guest')),
 name TEXT NOT NULL,email TEXT NOT NULL,body TEXT NOT NULL,created INTEGER NOT NULL,
 state TEXT NOT NULL CHECK(state IN ('new','published','archived')),
 CHECK(kind='private' OR email=''),CHECK(state!='published' OR kind='guest'));
 CREATE INDEX IF NOT EXISTS notes_state ON notes(state,id DESC);`)
 const purge=()=>db.prepare("DELETE FROM notes WHERE created<? AND state!='published'").run(Date.now()-90*day)
 purge()
 const limits=new Map()
 const timer=setInterval(()=>{purge();for(const [k,v] of limits)if(v.until<Date.now())limits.delete(k)},3600000).unref()
 function allowed(name,max){
  let v=limits.get(name)
  if(!v||v.until<Date.now())limits.set(name,v={until:Date.now()+60000,count:0})
  return ++v.count<=max
 }
 function valid(v,max){return typeof v==='string'&&v.trim().length>0&&v.length<=max&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v)}
 const server=createServer(async(req,res)=>{
  const reply=(status,data)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
  const error=(status,message)=>reply(status,{error:message})
  res.setHeader('Cache-Control','no-store')
  res.setHeader('X-Content-Type-Options','nosniff')
  res.setHeader('X-Frame-Options','DENY')
  res.setHeader('Referrer-Policy','no-referrer')
  try{
   const base=origin||'http://127.0.0.1:'+server.address().port
   if(req.headers.host!==new URL(base).host||req.headers.origin&&req.headers.origin!==base)return error(403,'Invalid origin')
   const url=new URL(req.url,base),path=url.pathname
   const ip=req.socket.remoteAddress
   if(!path.startsWith('/api/')){
    const file=path==='/'?'index.html':path==='/inbox'?'inbox.html':path.slice(1)
    if(req.method!=='GET'||!files.has(file))return error(404,'Not found')
    if(file==='inbox.html')res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
    let data=readFileSync(new URL(file,import.meta.url))
    if(file==='about.html' && (data.includes('name="portfolio-api" content=""')||process.env.PORTFOLIO_LOCAL_ONLY==='1'))data=data.toString().replace('<body id="top">','<body id="top" data-backend>')
    res.setHeader('Content-Type',types[file.split('.').pop()])
    res.end(data);return
   }
   if(path==='/api/guestbook'&&req.method==='GET'){
    return reply(200,db.prepare("SELECT name,body,created FROM notes WHERE kind='guest' AND state='published' ORDER BY id DESC LIMIT 24").all())
   }
   if(path==='/api/inbox'){
    const token=Buffer.from((req.headers.authorization||'').replace(/^Bearer /,''))
    if(token.length!==key.length||!timingSafeEqual(token,key)){
     if(!allowed(ip+'login',10))return error(429,'Wait one minute before trying again.')
     return error(401,'Check your inbox key.')
    }
    if(req.method==='GET'){
     const before=Number(url.searchParams.get('before'))||Number.MAX_SAFE_INTEGER
     return reply(200,db.prepare('SELECT * FROM notes WHERE id<? ORDER BY id DESC LIMIT 50').all(before))
    }
   }
   if(req.method!=='POST'||req.headers.origin!==base||req.headers['content-type']?.split(';')[0]!=='application/json')return error(403,'Invalid request')
   const chunks=[];let size=0
   for await(const c of req){size+=c.length;if(size>12000)return error(413,'Message too large.');chunks.push(c)}
   const data=JSON.parse(Buffer.concat(chunks).toString())
   if(!data||typeof data!=='object')return error(400,'Invalid message.')
   const {kind,name,email='',body,id,state}=data
   if(path==='/api/inbox'){
    if(!Number.isSafeInteger(id)||!['published','archived','new','delete'].includes(state))return error(400,'Invalid change.')
    const row=db.prepare('SELECT kind FROM notes WHERE id=?').get(id)
    if(!row||state==='published'&&row.kind!=='guest')return error(400,'Only guestbook entries can be published.')
    if(state==='delete')db.prepare('DELETE FROM notes WHERE id=?').run(id)
    else db.prepare('UPDATE notes SET state=? WHERE id=?').run(state,id)
    return reply(200,{saved:true})
   }
   if(path!=='/api/messages')return error(404,'Not found')
   if(!allowed(ip+'submit',6))return error(429,'Please wait a minute and try again.')
   if(!['guest','private'].includes(kind)||!valid(name,60)||/[\r\n]/.test(name)||!valid(body,kind==='guest'?350:2000)||data.website)return error(400,'Check your name and message.')
   if(kind==='private'&&(!valid(email,254)||!/^\S+@[^\s@]+\.[^\s@]+$/.test(email)||email.split('@').length!==2))return error(400,'Enter a valid reply email.')
   if(kind==='guest'&&(email!==''||data.consent!==true))return error(400,'Confirm public sharing for guestbook notes.')
   const now=Date.now()
   if(db.prepare('SELECT id FROM notes WHERE kind=? AND body=? AND name=? AND created>?').get(kind,body.trim(),name.trim(),now-60000))return error(409,'This message was already received.')
   db.prepare("INSERT INTO notes(kind,name,email,body,created,state) VALUES(?,?,?,?,?,'new')").run(kind,name.trim(),email.trim(),body.trim(),now)
   reply(201,{saved:true})
  }catch(e){if(!res.headersSent)error(e instanceof SyntaxError?400:500,'Request could not be completed.');else res.end()}
 })
 server.once('close',()=>{clearInterval(timer);db.close()})
 return server
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const port=Number(process.env.PORT||7932)
 const folder=join(homedir(),'.karthik-portfolio')
 const origin=process.env.PORTFOLIO_ORIGIN
 if(origin&&(!origin.startsWith('https://')||new URL(origin).origin!==origin))throw Error('Use an exact HTTPS origin')
 createPortfolio(folder,origin).listen(port,'127.0.0.1',()=>console.log('Portfolio running on port',port))
}
