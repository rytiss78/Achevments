// Manual progress transfer only. Never import calendar/account settings or downloaded content.
const rollbackKey='fieldbook-before-restore';
let pendingRestore;
function cleanProgress(input){
 const check=ok=>{if(!ok)throw Error('Invalid progress')};
 const valid=i=>Number.isInteger(i)&&i>=0&&i<catalogue.length;
 const date=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&dateKey(localDay(k))===k;
 const list=a=>Array.isArray(a)&&a.every(valid)&&new Set(a).size===a.length;
 const out={dates:{},counts:{},daily:{},topics:{},awards:{},stops:{},last:'',d:0,c:''};
 for(const k of ['active','earned','past','seen','skipped']){
  check(list(input[k]));out[k]=input[k].slice()
 }
 check(list([...out.earned,...out.active,...out.skipped]));
 const earned=new Set(out.earned),past=new Set(out.past);
 check(out.past.every(i=>earned.has(i)));
 for(const [k,v] of Object.entries(input.dates||{})){
  check(String(+k)===k&&earned.has(+k)&&date(v));out.dates[k]=v
 }
 for(const i of out.earned)if(!past.has(i)){
  const value=input.awards?.[i]??20;
  check([10,20,30,40].includes(value));out.awards[i]=value
 }
 for(const [k,days] of Object.entries(input.daily||{})){
  check(date(k)&&list(days)&&days.every(i=>habits.some(([id])=>id===i)));out.daily[k]=days
 }
 for(const [k,count] of Object.entries(input.counts||{})){
  check(String(+k)===k&&valid(+k)&&Number.isSafeInteger(count)&&count>=0&&count<=100000);out.counts[k]=count
 }
 for(const topic of growthTopics)if(typeof input.topics?.[topic]==='boolean')out.topics[topic]=input.topics[topic];
 if(categories.includes(input.c))out.c=input.c;
 if([1,2,3,4].includes(input.d))out.d=input.d;
 if(typeof input.gallery==='boolean')out.gallery=input.gallery;
 return out
}
function snapshot(){
 const progress=cleanProgress(state);
 for(const id of [...events,...places])if(visited(id)>0)progress.counts[id]=visited(id);
 return JSON.stringify({format:'achevments-progress',version:1,day:dateKey(),progress})
}
function backupPanel(){
 const box=$('backupBody');pendingRestore=null;
 let rollback=false;
 try{rollback=!!localStorage.getItem(rollbackKey)}catch{}
 box.innerHTML='<p>Save a private JSON file with your achievements, XP, pins, visits, topics and daily check-ins. Choose local storage to keep it on this device. This file is unencrypted.</p>'+
 '<button onclick="exportProgress()">Save backup</button><button onclick="pickBackup()">Restore from file</button>'+
 (rollback?'<button onclick="reviewBackup(localStorage.getItem(rollbackKey))">Review previous progress</button>':'')+
 '<div role="status" id="backupStatus"></div>'
}
function backupStatus(msg){if($('backupStatus'))$('backupStatus').textContent=msg}
function exportProgress(){
 try{
  const data=snapshot();
  if(new Blob([data]).size>1048576)throw Error('Size');
  if(window.ProgressFile){window.ProgressFile.write(data);return}
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
  a.download='Achevments-'+dateKey()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
 }catch{backupStatus('Could not export. Progress is unchanged.')}
}
function pickBackup(){
 pendingRestore=null;backupStatus('');
 if(window.ProgressFile){window.ProgressFile.read();return}
 const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json';
 picker.onchange=async()=>{
  const f=picker.files[0];if(!f)return;
  try{if(f.size>1048576)throw Error();reviewBackup(await f.text())}
  catch{backupStatus('Choose a readable JSON backup under 1 MB.')}
 };picker.click()
}
function reviewBackup(raw){
 pendingRestore=null;
 try{
  const data=JSON.parse(raw);
  if(data.format!=='achevments-progress'||data.version!==1)throw Error();
  const next=cleanProgress(data.progress);
  const xp=Object.values(next.awards).reduce((sum,n)=>sum+n,0);
  pendingRestore=next;
  $('backupStatus').innerHTML='<p>'+next.earned.length+' earned · '+xp+' XP · '+next.active.length+' pins · '+Object.keys(next.daily).length+' daily records</p>'+
   '<p>This replaces current progress and saves an undo copy. Existing calendar events stay in place. Sync will be off.</p>'+
   '<button class="primary" onclick="restoreProgress()">Replace progress</button><button onclick="backupPanel()">Cancel</button>'
 }catch{backupStatus('Invalid backup. Progress is unchanged.')}
}
function restoreProgress(){
 if(!pendingRestore)return;
 const next=pendingRestore;
 try{
  localStorage.setItem(rollbackKey,snapshot());
  localStorage.setItem(key,JSON.stringify(next))
 }catch{backupStatus('Could not save an undo copy or restore. Progress is unchanged.');return}
 state=next;pendingRestore=null;calendarFingerprint='';calendarMessage='';calendarPaused=false;
 selected=dateKey();current=-1;refreshTopics();$('difficulty').value=state.d;closeOptions();save();show(2);flash('Progress restored')
}
