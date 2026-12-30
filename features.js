const repository='https://github.com/rytiss78/Achevments';
function projectLink(){
 if(!/^https:\/\/github\.com\/[\w-]+\/[\w.-]+$/.test(repository))return;
 const a=$('project');a.hidden=false;a.href=repository;a.rel='noreferrer';if(!window.DragonIcon)a.target='_blank'
}
let beat,beatTimer,sound;
function silence(){
 clearTimeout(beatTimer);
 if(sound){sound.pause();sound=null}
}
function effect(file){
 silence();
 if(typeof Audio==='undefined'||document.hidden)return;
 sound=new Audio(file);sound.volume=.65;sound.play().catch(()=>{})
}
function restoreScene(){
 if(typeof window.addEventListener==='function')queueFocus()
}
function finishBeat(){
 silence();beat=null;
 if($('reveal').open)$('reveal').close();
 $('reveal').innerHTML='';
 restoreScene()
}
function celebrate(l,i){
 const d=$('reveal'),s=stageAt(l),old=stageAt(l-1);
 clearTimeout(timer);$('toast').textContent='';
 beat={l,i,s,old,next:s!==old};
 d.style.setProperty('--accent',accentFor(i));
 d.innerHTML='<small>+'+reward(i)+' XP</small><h2 id="evolved">Level up</h2>'+scene(i,true,old)+
 '<div class="roll"><span>LV '+(l-1)+'</span><span>LV '+l+'</span></div><div class="winbar"></div><button class="primary" onclick="advanceBeat()">'+(beat.next?'Next':'Continue')+'</button>'+(beat.next?'':shareButton(i));
 d.onclose=()=>{if(!d.open)finishBeat()};
 d.showModal();if(typeof window.addEventListener==='function')focusArt();
 effect('sounds/music-1.3s-5e2c868b1678.wav');
 if(beat.next)beatTimer=setTimeout(advanceBeat,1500)
}
function advanceBeat(){
 if(!beat?.next)return finishBeat();
 const {l,s,i,old}=beat;beat.next=false;
 effect('sounds/music-1.4s-c3ee6a3383f8.wav');
 const d=$('reveal');
 d.innerHTML='<div class="unfold"><small>LEVEL '+l+'</small><h2 id="evolved">Your dragon evolved!</h2>'+
 scene(i,true,s).replace('<div class="companion','<div class="fold">'+pet(old,false)+'</div><div class="companion')+
 '<strong>'+life[s].name+'</strong></div><button class="primary" onclick="finishBeat()">Continue</button>'+shareButton(i)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();else if(beat?.next)advanceBeat()});
function shareButton(i){return '<button onclick="previewShare('+i+')">Share</button>'}
function recordTools(i){
 return shareButton(i)+'<label>Completion date <input type="date" max="'+dateKey()+'" value="'+(state.dates[i]||'')+'" onchange="setDate('+i+',this.value)"></label>'
}
function validDay(k){
 return /^\d{4}-\d\d-\d\d$/.test(k)&&k>='0001-01-01'&&k<=dateKey()&&dateKey(localDay(k))===k
}
function setDate(i,k){
 if(!state.earned.includes(i))return;
 if(validDay(k))state.dates[i]=k;
 else if(!k&&state.past.includes(i))delete state.dates[i];
 else flash('Choose a date up to today');
 save();render()
}
function endCapture(){$('info').classList.remove('capture')}
function previewShare(i){
 if(!state.earned.includes(i))return;
 finishBeat();
 const d=$('info');
 d.style.setProperty('--accent',accentFor(i));
 d.innerHTML='<small>Share preview</small><section id="post">'+scene(i,true)+'<h2>'+catalogue[i][2]+'</h2><p>'+catalogue[i][3]+'</p><small id="stamp"></small></section>'+
 (state.dates[i]?'<label><input id="includeDate" type="checkbox" > Include date</label>':'')+
 '<button class="primary" id="sendPost">'+(window.ShareCard?'Share picture':navigator.share?'Share text':'Copy text')+'</button>'+
 (window.ShareCard?'<button id="sendText">Share text</button>':'')+
 '<form method="dialog"><button>Cancel</button></form>';
 d.showModal();focusArt();
 d.onclose=()=>{endCapture();if(d.open)return;d.innerHTML='';d.style.removeProperty('--accent');restoreScene()};
 function update(){
  const stamp=$('includeDate')?.checked?state.dates[i]:'';
  $('stamp').textContent=stamp;
  return [catalogue[i][2],catalogue[i][3],stamp].filter(Boolean).join('\n')
 }
 if($('includeDate'))$('includeDate').onchange=update;
 if($('sendText'))$('sendText').onclick=()=>window.ShareCard.text(update());
 $('sendPost').onclick=async()=>{
  const text=update();
  if(window.ShareCard){
   const b=$('post').getBoundingClientRect(),w=window.innerWidth;
   if(b.top<0||b.bottom>window.innerHeight){
    d.classList.add('capture');
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     if(!d.open||!$('post'))return;
     const r=$('post').getBoundingClientRect();
     if(r.top<0||r.bottom>innerHeight){endCapture();$('sendPost').textContent='Use text or rotate the phone';return}
     window.ShareCard.image(r.x/w,r.y/w,r.width/w,r.height/w)
    }));
    return
   }
   window.ShareCard.image(b.x/w,b.y/w,b.width/w,b.height/w);return
  }
  try{
   if(navigator.share)await navigator.share({text});
   else{await navigator.clipboard.writeText(text);$('sendPost').textContent='Copied'}
  }catch(e){if(e.name!=='AbortError')$('sendPost').textContent='Select the text above to copy'}
 }
}
const habits=[[2120,'Reading'],[2121,'Journaling']];
let selected,month,calendarToday;
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&page===4&&calendarToday!==dateKey()){
  if(selected===calendarToday)selected=dateKey();
  monthView()
 }
});
function localDay(key){return new Date(key+'T12:00:00')}
function moveMonth(delta){
 const d=delta?new Date(month.getFullYear(),month.getMonth()+delta,1,12):new Date();
 if(d.getFullYear()<100||d.getFullYear()>9999)return;
 selected=dateKey(d);monthView();window.scrollTo(0,0)
}
function checkDay(id){
 if(!validDay(selected)||!habits.some(([i])=>id===i))return;
 const daily=state.daily??={},set=new Set(daily[selected]);
 if(set.has(id))set.delete(id);else set.add(id);
 if(set.size)daily[selected]=[...set];else delete daily[selected];
 save();monthView()
}
function monthView(){
 printObserver?.disconnect();queueFocus();
 const today=dateKey();calendarToday=today;selected??=today;
 month=localDay(selected);month.setDate(1);
 const days={},daily=state.daily||{};
 for(const id of state.earned)if(state.dates[id])(days[state.dates[id]]??=[]).push(id);
 const wins=days[selected]||[],checks=daily[selected]||[];
 applyAccent(wins[0]??checks[0]??2120);
 const locale=Intl.Locale?new Intl.Locale(Intl.DateTimeFormat().resolvedOptions().locale):{};
 const first=(locale.getWeekInfo?.()??locale.weekInfo)?.firstDay??1;
 const start=(month.getDay()+7-first)%7,day=new Date(month);
 let grid=Array.from({length:7},(_,i)=>'<small>'+['S','M','T','W','T','F','S'][(first+i)%7]+'</small>').join('')+'<i></i>'.repeat(start);
 while(day.getMonth()===month.getMonth()){
  const k=dateKey(day),n=days[k]?.length||0,r=daily[k]?.length||0;
  grid+='<button onclick="selected=\''+k+'\';monthView()" aria-label="'+k+', '+n+' achievements, '+r+' daily activities" aria-pressed="'+(k===selected)+'" '+(k===today?'aria-current="date"':'')+'>'+day.getDate()+'<span>'+
   (n?'<b>'+(n>1?n:'')+'</b>':'')+(r?'<i></i>':'')+'</span></button>';
  day.setDate(day.getDate()+1)
 }
 $('view').innerHTML='<section id="month"><div class="line"><button aria-label="Previous month" onclick="moveMonth(-1)">‹</button><button onclick="moveMonth(0)" aria-label="Return to current month">'+month.toLocaleDateString('en',{month:'long',year:'numeric'})+'</button><button aria-label="Next month" onclick="moveMonth(1)">›</button></div>'+
 '<div class="days">'+grid+'</div><div class="legend"><b></b> Earned　<i></i> Daily</div>'+
 '<div class="line"><h2>'+localDay(selected).toLocaleDateString('en',{weekday:'short',day:'numeric',month:'short'})+'</h2><button onclick="moveMonth(0)">Jump to today</button></div>'+
 (selected<=today?'<small>Daily · No XP</small><div class="line">'+habits.map(([i,name])=>'<button class="habit" aria-pressed="'+checks.includes(i)+'" onclick="checkDay('+i+')">'+(checks.includes(i)?'✓ ':'○ ')+name+'</button>').join('')+'</div>':'')+
 (window.DailyReminders?'<button class="remind" onclick="reminderOptions()">Daily reminders</button>':'')+
 (wins.map(i=>card(i)).join('')||'<p>No achievements recorded.</p>')+
 (window.DeviceCalendar?'<button class="sync" onclick="calendarOptions()">Android calendar · '+(state.sync?(calendarPaused?'Paused':'On'):'Off')+'</button>':'')+'</section>';
 watchPrints()
}
let calendarFingerprint='',calendarMessage='',calendarPaused=false;
function calendarRows(){
 const rows=[];
 for(const i of state.earned){
  const k=state.dates[i];
  if(k)rows.push(['a'+i,k,state.sync.names?catalogue[i][3]:'Achievement earned'])
 }
 if(state.sync.daily)for(const [k,ids] of Object.entries(state.daily||{}))
  for(const id of ids)rows.push(['d'+id+'-'+k,k,state.sync.names?catalogue[id][3]:'Daily activity']);
 return rows
}
function syncCalendar(){
 if(!window.DeviceCalendar||!state.sync)return;
 const payload=JSON.stringify(calendarRows()),key=state.sync.id+':'+payload;
 if(calendarFingerprint===key)return;
 calendarFingerprint=key;window.DeviceCalendar.send(state.sync.id,payload,false)
}
function calendarOptions(){
 const d=$('info');
 d.innerHTML='<h2>Android calendar</h2><p>Send dated completions as all-day events. Your calendar provider may upload them to your account or show them to others on a shared calendar. No journal text is included.</p>'+
 '<p id="syncStatus"></p><div id="dest"><button class="primary" onclick="window.DeviceCalendar.choose()">Choose calendar</button></div>'+
 (state.sync?'<button onclick="disconnect(false)">Disconnect and keep events</button><button onclick="disconnect(true)">Disconnect and remove events</button>':'')+
 '<form method="dialog"><button>Close</button></form>';
 $('syncStatus').textContent=calendarMessage;d.showModal()
}
function calendars(items){
 if(!$('info').open||!$('dest'))return;
 if(!items.length){$('syncStatus').textContent='No writable calendars found.';return}
 $('dest').innerHTML='<select aria-label="Destination" id="target"></select><label><input id="titles" type="checkbox"> Include achievement titles</label><label><input id="daily" type="checkbox"> Include daily activities</label><button class="primary" onclick="enableCalendar()">Sync dated history and future wins</button>';
 for(const [id,name] of items)if(!state.sync||state.sync.id===id)$('target').add(new Option(name,id));
 if(!$('target').length){$('dest').textContent='Destination unavailable. Disconnect to choose another.';return}
 $('titles').checked=!!state.sync?.names;$('daily').checked=!!state.sync?.daily
}
function enableCalendar(){
 if(!$('target').value)return;
 state.sync={id:$('target').value,names:$('titles').checked,daily:$('daily').checked};
 calendarFingerprint='';$('info').close();save();monthView()
}
function disconnect(remove){
 const id=state.sync.id;
 delete state.sync;calendarFingerprint='';calendarMessage='';save();$('info').close();monthView();
 if(remove)window.DeviceCalendar.send(id,'[]',true)
}
function calendarResult(message,failed){
 // Keep failed snapshots paused until settings or completions change.
 calendarMessage=message;calendarPaused=failed;
 if(page===4&&document.querySelector('.sync'))document.querySelector('.sync').textContent='Android calendar · '+(state.sync?(failed?'Paused':'On'):'Off');
 if($('info').open&&$('syncStatus'))$('syncStatus').textContent=message;
 else if(page===4)flash(message)
}
function openDaily(){
 for(const d of document.querySelectorAll('dialog[open]'))d.close();
 finishBeat();selected=dateKey();show(4);
 document.querySelector('.habit')?.scrollIntoView({block:'center'})
}
const sentDays=new Map();
function syncReminderDays(){
 const device=window.DailyReminders;
 if(!device)return;
 for(const [id] of habits){
  const marks=new Set();
  for(const [day,ids] of Object.entries(state.daily||{}))if(ids.includes(id))marks.add(day);
  if(state.earned.includes(id)&&state.dates[id])marks.add(state.dates[id]);
  const dates=[...marks].sort().join(',');
  if(sentDays.get(id)===dates)continue;
  device.completed(id,dates);sentDays.set(id,dates)
 }
}
function reminderClock(minutes){
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':')
}
function reminderOptions(message=''){
 const d=$('info'),device=window.DailyReminders;
 d.innerHTML='<h2>Daily reminders</h2><p>Choose an approximate local time. Completing an activity silences its reminder for the day.</p><div id="reminderList">'+
 habits.map(([id,label])=>{
  const code=device.setting(id);
  const status=code<1440?'Off':device.enabled()?reminderClock(code%1440):'Blocked';
  return '<button onclick="editReminder('+id+')">'+label+'<span>'+status+' ›</span></button>'
 }).join('')+'</div><p role="status" id="reminderState"></p><form method="dialog"><button>Close</button></form>';
 $('reminderState').textContent=message;
 if(!d.open)d.showModal()
}
function editReminder(id){
 const code=window.DailyReminders.setting(id),mask=Math.floor(code/1440)||127;
 const labels=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
 $('info').innerHTML='<h2>'+habits.find(([i])=>i===id)[1]+'</h2><label>Remind me around<br><input type="time" id="reminderTime" value="'+reminderClock(code%1440)+'"></label>'+
 '<div id="reminderDays">'+labels.map((label,j)=>'<button aria-label="'+label+'" aria-pressed="'+!!(mask&(1<<j))+'">'+label[0]+'</button>').join('')+'</div>'+
 '<p role="status" id="reminderState">Only on the selected days.</p><button id="saveReminder" class="primary" onclick="saveReminder('+id+',true)">'+(code>=1440?'Save changes':'Turn on')+'</button>'+
 (code>=1440?'<button onclick="saveReminder('+id+',false)">Turn off</button>':'')+'<button onclick="reminderOptions()">Back</button>';
 for(const b of document.querySelectorAll('#reminderDays button'))b.onclick=()=>b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true')
}
function saveReminder(id,on){
 let days=0;
 document.querySelectorAll('#reminderDays button').forEach((b,j)=>{if(b.getAttribute('aria-pressed')==='true')days|=1<<j});
 const time=$('reminderTime').value;
 if(on&&(!time||!days)){$('reminderState').textContent='Choose a time and at least one day.';return}
 const [h,m]=(time||'20:00').split(':').map(Number);
 syncReminderDays();
 window.DailyReminders.configure(id,on?days:0,h*60+m)
}
function reminderResult(status){
 const message={saved:'Reminder saved.',off:'Reminder off.',blocked:'Notifications are blocked. You can still check in here. Allow notifications in Android settings to receive reminders.'}[status];
 if($('info').open&&$('reminderState'))reminderOptions(message);
 else flash(message)
}
