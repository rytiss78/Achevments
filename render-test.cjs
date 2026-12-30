const {chromium}=require('playwright-core'),assert=require('node:assert'),path=require('node:path');
const fs=require('node:fs');
// A portable preview can be checked while subsequent prints are in production.
// The default release test always requires every original on disk.
const bundled=process.argv.includes('--snapshot');
const count=require('./depth-guides.json').length;
const required=Array.from({length:count},(_,i)=>fs.existsSync('ink-studies/print-'+i+'.png'));
(async()=>{
 const browser=await chromium.launch({executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true});
 try {
 const p=await browser.newPage({viewport:{width:390,height:844},offline:true});
 p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.goto(require('url').pathToFileURL(path.resolve(process.argv[2]||'Achevments.html')).href);
 await p.evaluate(()=>document.fonts.ready);
 const selected=await p.evaluate(()=>Array.from({length:depthCuts.length},(_,i)=>hdScenes.includes(i)));
 if(!bundled)assert.deepEqual(selected,required);
 console.log('HD scene count',selected.filter(Boolean).length);
 await p.evaluate(()=>{
  resetTilt();
  sampleTilt(179,55,0);
  for(let t=50;t<=3000;t+=50){
   const x=179+4*Math.sin(t/170);
   if(sampleTilt(x>180?x-360:x,55+3*Math.cos(t/60),t).some(Boolean))throw Error('Hand tremor caused travel');
  }
  if(sampleTilt(-151,55,3300)[0]<.6)throw Error('Intentional tilt ignored');
  for(let t=3350;t<=8600;t+=50)sampleTilt(-151,55,t);
  if(sampleTilt(-151,55,8650).some(Boolean))throw Error('Steady grip failed to settle');
  resetTilt()
 });
 console.log('load',errors,await p.evaluate(()=>['.vista','.plate','.print','.drake'].map(s=>{let e=document.querySelector(s),b=e.getBoundingClientRect();return [s,b.x,b.y,b.width,b.height,getComputedStyle(e).transform]})));
 async function snap(name){await p.waitForTimeout(450);await p.evaluate(()=>{document.querySelector("#toast").textContent="";for(const s of [".print",".cut",".drake i"])assertImage(s);function assertImage(s){let e=document.querySelector(s);if(e&&(getComputedStyle(e).backgroundImage==="none"||e.getBoundingClientRect().width<10))throw Error("Missing "+s)}});await p.screenshot({path:'screen-'+name+'.png'})}
 for(const [id,name] of [[5,'ride'],[1,'run'],[6,'trail'],[104,'stars'],[187,'water'],[50,'pot'],[40,'book'],[22,'park'],[230,'driving'],[188,'sailing'],[465,'guitar']]){
 await p.evaluate(id=>{state.earned=[10,11,12,13,14,15,16]; current=id;render()},id);
 await snap(name);
 }
 for(const id of [5,1,6,104,187,50,40,22,230,188,465]){
  await p.evaluate(id=>{current=id;render()},id);
  await p.waitForTimeout(220);
  const position=async sign=>{
   await p.evaluate(k=>shift(k,.65*k),sign);
   await p.waitForTimeout(340);
   const report=await p.evaluate(()=>{
    const rect=el=>el.getBoundingClientRect().left;
    const art=document.querySelector('.hero .vista');
    const perch=depthCuts[artFor(current)][0];
    const planes=[...art.querySelectorAll('.plane')].map(rect);
    return {planes,dragon:rect(art.querySelector('.companion')),perch,header:rect(document.querySelector('header'))}
   });
   await p.locator('.hero .vista').screenshot({path:'tilt-'+id+'-'+(sign===1?'right':'left')+'.png'});
   return report;
  };
  const a=await position(-1),b=await position(1);
  const dx=b.planes.map((v,i)=>v-a.planes[i]);
  console.log('tilt',id,dx.map(Math.round));
  assert(dx[0]<-6 && dx[1]>1 && dx[2]>10 && dx[2]<19);
  assert.equal(a.header,b.header);
  for(const sample of [a,b])assert(Math.abs(sample.dragon-sample.planes[sample.perch])<.2);
 }
 await p.evaluate(()=>{current=104;render()});await p.locator('.caption h2 button').click();await p.locator('#info form button').click();
 await p.locator('.actions button').nth(1).click();
 await p.locator('.tabs button').nth(1).click();await snap('explore');
 await p.evaluate(()=>{
  window.queries=[];
  window.PublicListings={download(id,url){
   queries.push(url);
   publicReply(id,JSON.stringify({query:{geosearch:[{title:'City Park <img src=x>',lat:12,lon:13,pageid:44,dist:300}]}}))
  }}
 });
 await p.locator('#nearbyPanel summary').click();
 assert.equal(await p.evaluate(()=>queries.length),0);
 await p.locator('#city').fill('Tallinn');
 await p.locator('#download button').click();
 await p.waitForSelector('.listing');
 assert.equal(await p.locator('.listing img').count(),0);
 assert(await p.evaluate(()=>queries.length===1&&queries[0].includes('gspage=Tallinn&')&&state.listings.places.rows.length===1));
 await p.evaluate(()=>{window.PublicListings.download=id=>publicReply(id,'')});
 await p.locator('#download button').click();
 await p.waitForFunction(()=>$('feedMessage').textContent.includes('failed'));
 assert.equal(await p.locator('.listing').count(),1);
 await p.locator('#nearbyBody>button').click();
 assert.equal(await p.locator('.listing').count(),0);
 await p.locator('#nearbyPanel summary').click();
 await p.evaluate(()=>{delete window.PublicListings;delete window.queries});
 await p.getByLabel('Outing type').selectOption({label:'Walks'});
 await p.getByLabel('Outing difficulty').selectOption({label:'Medium'});
 assert(await p.locator('.adventure').count()>0);
 await p.locator('.adventure .save-outing').first().click();
 assert.equal(await p.locator('.adventure .save-outing').first().getAttribute('aria-pressed'),'true');
 await p.locator('.adventure .save-outing').first().click();
 await p.getByText('Events',{exact:true}).click();
 await p.getByLabel('Outing type').selectOption({label:'Film'});
 assert.equal(await p.locator('.adventure').count(),4);
 await p.getByText('Places',{exact:true}).click();
 await p.locator('.more').click();assert.equal(await p.locator('.adventure').count(),16);

 await p.locator('.tabs button').nth(2).click();await snap('collection');
 await p.locator('#shelves button').last().click();
 await p.waitForTimeout(300);
 assert.equal(await p.locator('.gallery .record').count(),7);
 assert(await p.locator('.gallery .deferred .plate:not(:visible)').count()>0);
 assert(await p.locator('.gallery .focused .plate').isVisible());
 assert.equal(await p.locator('.gallery .companion').count(),7);
 assert.equal(await p.locator('.gallery .focused .live').count(),1);
 assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='breathe').length),1);
 await snap('earned');
 await p.evaluate(()=>window.scrollBy(0,250));
 await p.waitForTimeout(60);
 assert.equal(await p.locator('.gallery .focused').count(),0);
 await p.locator('.gallery .record').nth(3).scrollIntoViewIfNeeded();
 await p.waitForTimeout(400);
 assert.equal(await p.locator('.gallery .focused').count(),1);
 assert(await p.locator('.gallery .record').nth(3).locator('.plate').isVisible());
 await p.evaluate(()=>shift(1,1));
 await p.waitForTimeout(300);
 assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.gallery .vista:not(.focused) .plane')].some(el=>getComputedStyle(el).transform!=='none')),false);
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await p.evaluate(()=>document.getAnimations().filter(a=>a.animationName==='breathe').length),0);
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.waitForTimeout(100);
 assert.equal(await p.locator('.gallery .focused').evaluate(el=>el.style.getPropertyValue('--dx')),'');
 await p.locator('.gallery-mode button').last().click();
 assert.equal(await p.locator('.compact-list .record').count(),7);
 await p.locator('#shelves button').first().click();
 await p.locator('#search').fill('Find a constellation and trace');await p.locator('.record summary').click();await p.locator('.record summary').click();
 await p.locator('.tabs button').first().click();
 await p.setViewportSize({width:320,height:640});
 await p.evaluate(()=>{state.earned=ids.slice(0,930);current=ids.reduce((a,b)=>heading(a).length>heading(b).length?a:b);render()});
 await snap('small');
 console.log('layout',await p.evaluate(()=>[document.body.scrollWidth,document.querySelector('.actions').getBoundingClientRect().bottom,document.querySelector('.tabs').getBoundingClientRect().top]));
 assert.equal(await p.evaluate(()=>document.body.scrollWidth),320);
 await p.evaluate(()=>{state.active=[11,12,13];render()});
 for(const [width,height] of [[320,568],[360,640],[390,844],[452,920],[740,360]]){
  await p.setViewportSize({width,height});
  await p.waitForTimeout(230);
  await p.mouse.wheel(0,600);
  const metrics=await p.evaluate(()=>{
   const box=s=>document.querySelector(s).getBoundingClientRect();
   return [scrollY,document.documentElement.scrollHeight,box('.actions').bottom,box('.tabs').top,box('.hero .plate').width,box('.hero .vista').height]
  });
  console.log('Today',width,height,metrics);
  assert(metrics[0]===0&&metrics[1]<=height&&metrics[2]<=metrics[3]+1&&metrics[4]>60&&metrics[4]<=metrics[5]+1);
 }
 await p.setViewportSize({width:390,height:844});
 await p.locator('#more-options').click();assert.equal(await p.locator('#pinned .quick').count(),3);
 await p.locator('#options form button').click();
 await p.evaluate(()=>{state.active=[]});
 await p.evaluate(()=>{state.earned=[];state.active=[];state.past=[];state.seen=[];state.d=0;state.c='';current=5;render()});
 await p.setViewportSize({width:390,height:844});await snap('start');
 await p.locator('.actions .primary').click();
 assert.equal(await p.locator('#xp').getAttribute('aria-valuenow'),'20');
 await p.reload();await p.waitForSelector('.hero');
 assert.equal(await p.locator('#xp').getAttribute('aria-valuenow'),'20');
 await p.evaluate(()=>{current=7;render()});
 await p.locator('.actions .primary').click();await p.waitForSelector('#reveal .unfold');await p.locator('#reveal .primary').click();
 await p.locator('.tabs button').nth(1).click();await p.waitForTimeout(300);
 assert.equal(await p.locator('.focused').count(),1);
 await p.locator('.adventure').nth(5).scrollIntoViewIfNeeded();await p.waitForTimeout(350);
 assert.equal(await p.locator('.focused').count(),1);
 assert.equal(await p.evaluate(()=>document.querySelectorAll('.focused .drake').length),1);
 await p.locator('#more-options').click();assert.equal(await p.locator('#motion,#hdr,#options input,#options select').count(),0);await p.locator('#options form button').click();
 await p.waitForFunction(()=>document.getAnimations().filter(a=>a.animationName==='breathe').length===1);
 await p.evaluate(()=>{
  state.seen=ids.slice(0,1120);state.active=[11];state.earned=[5,7];state.past=[7];
  state.d=0;state.c='';save();
 });
 await p.reload();await p.waitForSelector('.hero');
 assert(await p.evaluate(()=>current>=1320&&state.active.includes(11)&&totalXP()===20));
 await p.locator('.tabs button').nth(2).click();
 assert.equal(await p.locator('#shelves button').first().textContent(),'All 1,922');
 assert.equal(await p.locator('#category option[value="Parenting"]').count(),0);
 await p.locator('#more-options').click();
 await p.locator('#preferences summary').click();
 assert.equal(await p.locator('#topics button').count(),10);
 await p.locator('#topics button').nth(0).click();
 await p.locator('#topics button').nth(1).click();
 await p.locator('#options form button').click();
 assert.equal(await p.locator('#shelves button').first().textContent(),'All 2,122');
 await p.locator('#category').selectOption('Parenting');
 assert(await p.evaluate(()=>[...document.querySelectorAll('.vista')].every(e=>catalogue[e.dataset.id][0]==='Parenting')));
 await p.reload();await p.waitForSelector('.hero');
 assert(await p.evaluate(()=>catalogue[current][0]==='Parenting'&&availableIds.length===2122));
 await p.evaluate(()=>{act(1220,'active');act(1221,'past')});
 await p.locator('#more-options').click();
 await p.locator('#preferences summary').click();
 await p.locator('#topics button').nth(1).click();
 await p.locator('#options form button').click();
 assert(await p.evaluate(()=>state.c===''&&catalogue[current][0]!=='Parenting'&&state.active.includes(1220)&&state.earned.includes(1221)&&totalXP()===20));
 await p.locator('.tabs button').nth(2).click();
 await p.locator('#search').fill('Clockmaker');
 assert.equal(await p.locator('.record').count(),1);
 await p.locator('.record summary').click();
 await p.locator('.record .primary').click();
 assert(await p.evaluate(()=>state.earned.includes(1119)&&totalXP()===60));
 await p.evaluate(()=>{if($('reveal').open)$('reveal').close();act(1119,'active')});
 assert(await p.evaluate(()=>state.active.includes(1119)&&totalXP()===20));
 await p.evaluate(()=>{
  state.earned=[1,5,7];state.past=[7];state.dates={1:'2024-02-29',5:'2024-02-29'};
  selected='2024-02-29';show(4);checkDay(2120)
 });
 assert.equal(await p.locator('.days button').count(),29);
 assert.equal(await p.locator('.days b').innerText(),'2');
 assert.equal(await p.locator('.days span i').count(),1);
 await snap('calendar');
 await p.locator('.habit').first().click();
 assert.equal(await p.locator('.days span i').count(),0);
 await p.locator('.habit').last().click();
 assert.equal(await p.locator('.remind').count(),0);
 await p.evaluate(()=>{
  window.reminderMock={settings:{},marks:{},calls:[],allowed:false};
  window.DailyReminders={
   setting:id=>reminderMock.settings[id]??1200,enabled:()=>reminderMock.allowed,
   completed:(id,dates)=>reminderMock.marks[id]=dates,
   configure:(id,days,time)=>{
    reminderMock.calls.push([id,days,time]);
    if(days&&!reminderMock.allowed)return reminderResult('blocked');
    reminderMock.settings[id]=days*1440+time;reminderResult(days?'saved':'off')
   }
  };
  window.xpBefore=totalXP();openDaily()
 });
 assert(await p.evaluate(()=>selected===dateKey()&&totalXP()===xpBefore&&reminderMock.calls.length===0));
 await p.locator('.remind').click();
 await p.locator('#reminderList button').first().click();
 await p.locator('#saveReminder').click();
 assert.match(await p.locator('#reminderState').textContent(),/blocked/);
 await p.evaluate(()=>reminderMock.allowed=true);
 await p.locator('#reminderList button').first().click();
 await p.locator('#reminderTime').fill('19:35');
 await p.locator('#reminderDays button').last().click();
 await p.locator('#saveReminder').click();
 assert.deepEqual(await p.evaluate(()=>reminderMock.calls.at(-1)),[2120,63,1175]);
 await p.locator('#info form button').click();
 await p.locator('.habit').first().click();
 assert(await p.evaluate(()=>reminderMock.marks[2120].includes(dateKey())&&totalXP()===xpBefore));
 await p.locator('.habit').first().click();
 assert(await p.evaluate(()=>!reminderMock.marks[2120].includes(dateKey())));
 await p.locator('.remind').click();await p.locator('#reminderList button').first().click();
 await snap('reminders');
 await p.locator('#info button').filter({hasText:'Turn off'}).click();
 assert.deepEqual(await p.evaluate(()=>reminderMock.calls.at(-1)),[2120,0,1175]);
 await p.locator('#info form button').click();
 await p.evaluate(()=>{delete window.DailyReminders;selected='2024-02-29';monthView()});
 console.log('Reminder UI, simulated notification tap, permission denial, day selection, completion and undo passed');
 await p.evaluate(()=>moveMonth(1));assert.equal(await p.locator('.days button').count(),31);
 await p.evaluate(()=>{moveMonth(-1);selected='2024-02-29';monthView();previewShare(1)});
 await snap('share');
 assert.equal(await p.locator('#stamp').textContent(),'');
 await p.locator('#includeDate').check();
 assert.equal(await p.locator('#stamp').textContent(),'2024-02-29');
 await p.locator('#info form button').click();
 assert(await p.evaluate(()=>{
  const sends=[];window.DeviceCalendar={send:(id,json,del)=>sends.push([id,JSON.parse(json),del])};
  save();if(sends.length)return false;
  calendarOptions();calendars([['9','Test calendar']]);enableCalendar();save();
  if(sends.length!==1||sends[0][1].length!==2||sends[0][1][0][2]!=='Achievement earned')return false;
  calendarResult('Access unavailable',true);save();
  if(sends.length!==1||!document.querySelector('.sync').textContent.includes('Paused'))return false;
  calendarResult('Updated',false);
  state.sync.daily=true;save();if(sends.at(-1)[1].length!==3)return false;
  act(1,'active');if(sends.at(-1)[1].length!==2)return false;
  disconnect(true);delete window.DeviceCalendar;
  return sends.at(-1)[2]&&totalXP()===20&&!validDay('2023-02-29')
 }));
 await p.setViewportSize({width:320,height:568});
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=320));
 await p.evaluate(()=>{
  window.ShareCard={image(...rect){window.crop=rect;endCapture()},text(t){window.sent=t}};
  previewShare(5)
 });
 await p.locator('#sendPost').click();
 await p.waitForFunction(()=>window.crop?.length===4);
 assert(await p.evaluate(()=>crop[1]>=0&&(crop[1]+crop[3])*innerWidth<=innerHeight));
 await p.locator('#sendText').click();
 assert(await p.evaluate(()=>!sent.includes('2024')&&sent.includes(catalogue[5][3])));
 await p.locator('#info form button').click();
 await p.setViewportSize({width:390,height:844});
 await p.evaluate(()=>{delete window.ShareCard;celebrate(4,5)});
 assert.equal(await p.locator('.roll').count(),1);
 await p.locator('#reveal .primary').click();
 assert.equal(await p.locator('#reveal[open]').count(),0);
 await p.evaluate(()=>{celebrate(2,5);advanceBeat()});
 await p.waitForTimeout(1400);await snap('evolution');
 await p.evaluate(()=>finishBeat());
 console.log('Calendar, private share preview, sync payloads and celebration order passed');
 await p.evaluate(()=>{
  state.earned=[1,5,7];state.past=[7];state.active=[11];state.skipped=[];state.awards={5:20,1:20};
  state.dates={1:'2024-02-29',5:'2024-03-01'};state.sync={id:'secret'};
  state.listings={places:{city:'private-location'}};state.seen=[4,5];state.daily={'2024-03-01':[2121]};
  openOptions();$('backupPanel').open=true;window.testSave=snapshot()
 });
 assert(await p.evaluate(()=>!testSave.includes('private-location')&&!testSave.includes('secret')));
 await p.evaluate(()=>{
  const broken=JSON.parse(testSave);broken.progress.earned=[-1];reviewBackup(JSON.stringify(broken));
 });
 assert.match(await p.locator('#backupStatus').innerText(),/Invalid/);
 await p.evaluate(()=>{
  state.earned=[];state.past=[];state.dates={};state.awards={};state.active=[];state.daily={};
  reviewBackup(testSave)
 });
 await p.locator('#backupStatus .primary').click();
 assert(await p.evaluate(()=>totalXP()===40&&state.daily['2024-03-01'][0]===2121&&state.active.includes(11)&&!state.sync));
 await p.evaluate(()=>{openOptions();reviewBackup(localStorage.getItem(rollbackKey));restoreProgress()});
 assert(await p.evaluate(()=>totalXP()===0&&state.earned.length===0));
 console.log('Backup, validation, privacy, restore and rollback passed');
 await p.setViewportSize({width:1200,height:150*Math.ceil(count/8)});
 await p.waitForTimeout(300);
 await p.evaluate(()=>{
  clearTimeout(focusTimer);pauseScene();
  document.querySelector('main').remove();document.querySelector('nav').remove();document.body.insertAdjacentHTML('beforeend','<div id="proof"></div>');
  // Keep the project's SVG definitions on the page.

  const root=document.querySelector('#proof');
  root.style.cssText='display:grid;grid-template-columns:repeat(8,150px)';
  root.innerHTML=Array.from({length:depthCuts.length},(_,i)=>scene(ids.find(id=>artFor(id)===i),true)).join('');
  for(const el of root.children)el.style.cssText+=';margin:0;width:150px;height:150px';
 });
 const reports=[];
 for(const sign of [-1,1]){
  await p.evaluate(sign=>{for(const el of document.querySelectorAll('.vista')){el.style.setProperty('--dx',sign*2.2+'%');el.style.setProperty('--dy',sign*1.6+'%')}},sign);
  await p.waitForTimeout(500);
  reports.push(await p.evaluate(()=>[...document.querySelectorAll('#proof .vista')].map((el,id)=>{
   if(artFor(+el.dataset.id)!==id)throw Error('Missing art '+id);
   const xy=e=>{const r=e.getBoundingClientRect();return [r.x,r.y]};
   const layers=[...el.querySelectorAll('.plane')].map(xy);
   const support=layers[depthCuts[id][0]],pet=xy(el.querySelector('.companion'));
   if(pet.some((v,i)=>Math.abs(v-support[i])>.1))throw Error('Detached dragon '+id);
   return layers
  })));
  const proof=require('pngjs').PNG.sync.read(await p.screenshot({path:'proof'+sign+'.png'}));
  // A positioned but missing print would otherwise pass the geometry test.
  for(let id=0;id<count;id++){
   const ox=(id%8)*150,oy=Math.floor(id/8)*150;
   let paper=0;
   for(let y=oy;y<oy+150;y++)for(let x=ox;x<ox+150;x++){
    const n=(y*proof.width+x)*4;
    if(Math.min(proof.data[n],proof.data[n+1],proof.data[n+2])>115)paper++;
   }
   assert(paper>150,'Missing visible ink '+id+' at tilt '+sign);
  }
  // Capture the exact values crossing the Android bridge without an APK.
  await p.evaluate(requireHD=>{
   let tile,geometry;
   [...document.querySelectorAll('#proof .vista')].forEach((el,id)=>{
    if(requireHD[id]&&!el.querySelector('.print.hd'+id))throw Error('Missing HD print '+id);
   });
   window.InkDisplay={
    show(seq,id,accent,hd,cuts){
     tile=id;
     if(id>=0&&JSON.stringify(depthCuts[id].slice(1))!==cuts)throw Error('Incorrect native cuts');
     if(id>=0&&hd!==requireHD[id])throw Error('Wrong native source '+id);
     geometry=null;
    },
    position(seq,...coords){geometry=coords.map(v=>v*innerWidth)}
   };
   try{
    [...document.querySelectorAll('#proof .vista')].forEach((el,id)=>{
     syncInk(el,true);inkReady(inkSeq);
     const expected=[...el.querySelectorAll('.plane')].flatMap(plane=>{
      const box=plane.getBoundingClientRect();return [box.left,box.top+scrollY]
     });
     expected.push(el.querySelector('.plate').getBoundingClientRect().width);
     if(id!==tile||!geometry||expected.some((v,i)=>Math.abs(v-geometry[i])>.01))throw Error('Native coordinates '+id);
    });
   }finally{syncInk(null,true);delete window.InkDisplay}
  },bundled?selected:required);
 }
 assert.equal(reports[0].length,count);
 reports[0].forEach((planes,id)=>planes.forEach((point,z)=>point.forEach((value,k)=>{
  const expected=144*2*[.022,.016][k]*[-.64,.18,1][z];
  assert(Math.abs(reports[1][id][z][k]-value-expected)<.15,'Travel mismatch '+[id,z,k])
 })));
 console.log(count,'scenes passed opposing tilt and perch checks');
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
