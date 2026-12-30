const site='https://karthikugge.github.io'
const allowed=new Set([site,'http://127.0.0.1:7932'])
const env=(name:string)=>Deno.env.get(name)||''
const endpoint=env('SUPABASE_URL')+'/rest/v1/'
const admin=JSON.parse(env('SUPABASE_SECRET_KEYS')||'{}').default||env('SUPABASE_SERVICE_ROLE_KEY')
const publishable=Object.values(JSON.parse(env('SUPABASE_PUBLISHABLE_KEYS')||'{}'))
const valid=(v:unknown,n:number):v is string=>typeof v==='string'&&!!v.trim()&&v.length<=n&&!/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(v)
async function database(path:string,payload?:unknown){
 const response=await fetch(endpoint+path,{method:payload?'POST':'GET',headers:{apikey:admin,'Content-Type':'application/json',
 ...(admin.startsWith('eyJ')?{Authorization:'Bearer '+admin}:{})},body:payload?JSON.stringify(payload):undefined,signal:AbortSignal.timeout(6500)})
 if(!response.ok)throw Error('Storage unavailable')
 return response.json()
}
Deno.serve(async(req:Request)=>{
 const origin=req.headers.get('origin')||''
 const headers={'Access-Control-Allow-Origin':allowed.has(origin)?origin:site,'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'apikey, content-type','Cache-Control':'no-store','Vary':'Origin'}
 const send=(data:unknown,status=200)=>Response.json(data,{headers,status})
 const fail=(error:string,status:number)=>send({error},status)
 if(!allowed.has(origin))return fail('Origin denied',403)
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers})
 if(!publishable.includes(req.headers.get('apikey')))return fail('Invalid application key',401)
 const path=new URL(req.url).pathname.split('/').pop()
 try{
  if(path==='guestbook'&&req.method==='GET'){
   const rows=await database('ku_portfolio_notes?select=name,body,created:created_at&kind=eq.guest&state=eq.published&order=created_at.desc&limit=24')
   return send(rows)
  }
  if(path!=='messages'||req.method!=='POST')return fail('Unknown endpoint',404)
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json')return fail('JSON required',415)
  if(Number(req.headers.get('content-length'))>12000)return fail('Too large',413)
  const reader=req.body?.getReader()
  if(!reader)return fail('Missing body',400)
  const decoder=new TextDecoder()
  let raw='',size=0
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   size+=value.length
   if(size>12000){await reader.cancel();return fail('Too large',413)}
   raw+=decoder.decode(value,{stream:true})
  }
  const {kind,name,email='',body,consent,website}=JSON.parse(raw+decoder.decode())||{}
  if(!['guest','private'].includes(kind)||website||!valid(name,60)||/[\r\n]/.test(name)||!valid(body,kind==='guest'?350:2000))return fail('Check your name and message.',400)
  if(kind==='guest'&&(email!==''||consent!==true))return fail('Confirm publication permission.',400)
  if(kind==='private'&&(!valid(email,254)||!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)))return fail('Check your reply email.',400)
  const ip=req.headers.get('cf-connecting-ip')||req.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim()||'unknown'
  const data=new TextEncoder()
  const key=await crypto.subtle.importKey('raw',data.encode(admin),{name:'HMAC',hash:'SHA-256'},false,['sign'])
  const hash=await crypto.subtle.sign('HMAC',key,data.encode('ku-portfolio:'+ip))
  const bucket=Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('')
  const result=await database('rpc/ku_submit_note',{p_bucket:bucket,p_kind:kind,p_name:name.trim(),p_email:kind==='guest'?null:email.trim(),p_body:body.trim()})
  if(result==='limited')return fail('Wait a minute before sending another note.',429)
  if(result==='duplicate')return fail('Already received.',409)
  if(result!=='saved')throw Error('No receipt')
  return send({saved:true},201)
 }catch(e){return e instanceof SyntaxError?fail('Invalid JSON.',400):fail('Could not save or load notes.',503)}
})
