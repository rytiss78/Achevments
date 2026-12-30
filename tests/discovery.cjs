const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {publicPlaces,publicEvents,eventRows}=vm.runInNewContext(fs.readFileSync('discovery.js','utf8')+';({publicPlaces,publicEvents,eventRows})');
async function load(url){
 const r=await fetch(url,{headers:{'User-Agent':'Achevments/0.6 (https://github.com/rytiss78/Achevments)'},redirect:'error',signal:AbortSignal.timeout(16000)});
 assert.equal(r.status,200);
 const s=await r.text();assert(Buffer.byteLength(s)<2000000);return JSON.parse(s)
}
(async()=>{
 const event={id:'a',title:'Activity',start:100,end:200};
 assert.equal(eventRows([event,event,{...event,id:'b',end:120}],150).length,1);
 assert.equal(eventRows([event],200).length,0);
 assert.equal((await publicEvents('Helsinki',async()=>({data:[{event_status:'EventCancelled'}]}))).length,0);
 assert.equal((await publicPlaces('Test',async()=>({error:{code:'missingtitle'}}))).length,0);
 if(!process.argv.includes('--live'))return;
 for(const city of ['Vilnius','Helsinki','Paris','London','Trakai']){
  const places=await publicPlaces(city,load);
  console.log(city,'landmarks',places.length);
  if(city!=='Trakai')assert(places.length>0);
  if(['London','Trakai'].includes(city))continue;
  const rows=await publicEvents(city,load);
  console.log(city,'live listings',rows.length);
  assert(rows.length>0);
  assert(rows.every(e=>e.end>Date.now()&&e.title&&e.venue));
  assert.equal(new Set(rows.map(r=>r.id)).size,rows.length)
 }
})().catch(err=>{console.error(err.message,err.cause?.message);process.exitCode=1})
