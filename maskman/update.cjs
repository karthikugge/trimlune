const fs=require('node:fs')
const {pollStores,record}=require('./feeds.js')
const path=__dirname+'/prices.json'
async function main(){
 const snapshot=fs.existsSync(path)?JSON.parse(fs.readFileSync(path)):{feeds:{},history:{}}
 const results=await pollStores()
 let count=0
 for(const r of results){
  if(r.status==='rejected'){console.error(r.reason.message);continue}
  const {store,time,items}=r.value
  count+=items.length
  snapshot.feeds[store]=r.value
  for(const p of items)snapshot.history[p.id]=record(snapshot.history[p.id],time,p.price)
  console.log(store,items.length)
 }
 if(!count)throw Error('All feeds unavailable')
 for(const [id,points] of Object.entries(snapshot.history))if(Date.now()-points.at(-1)[0]>90*86400000)delete snapshot.history[id]
 fs.writeFileSync(path,JSON.stringify(snapshot)+'\n')
 if(results.some(r=>r.status==='rejected'))process.exitCode=1
}
main()
