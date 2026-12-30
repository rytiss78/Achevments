
const ids=catalogue.map((_,i)=>i),names=['','Easy','Medium','Hard','Epic'],key='fieldbook-adventure-1';
let state={seen:[],active:[],earned:[],skipped:[],d:0,c:'',last:'',dates:{},stops:{},past:[]};
let page=0,current=-1,limit=20,timer,query='',eventMode=false,exploreOrder=[];
try{Object.assign(state,JSON.parse(localStorage.getItem(key))||{})}catch{warn()}
delete state.petName;
delete state.hdr;
delete state.motion;
function warn(){$('notice').textContent='Storage unavailable. Progress lasts for this session only.'}
let launcherStage=-1;
function save(){
 try{localStorage.setItem(key,JSON.stringify(state))}catch{warn();return}
 syncCalendar();
 syncReminderDays();
 if(window.DragonIcon){
  const stage=stageAt(level(totalXP())[0]);
  if(stage!==launcherStage){
   window.DragonIcon.show(stage);
   launcherStage=stage
  }
 }
}
function dateKey(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const categories=[...new Set(catalogue.map(r=>r[0]))];
const growthTopics=categories.slice(12);
function enabledTopic(c){
 if(!growthTopics.includes(c))return true;
 const choice=state.topics?.[c];
 return typeof choice==='boolean'?choice:!['Marriage and partnership','Parenting'].includes(c)
}
let availableIds;
function refreshTopics(){
 const allowed=new Set(categories.filter(enabledTopic));
 availableIds=ids.filter(i=>allowed.has(catalogue[i][0]));
 if(!allowed.has(state.c))state.c='';
 const select=$('category');
 select.length=1;
 for(const c of allowed)select.add(new Option(c,c));
 select.value=state.c;
}
refreshTopics();
$('difficulty').value=state.d;
$('difficulty').onchange=$('category').onchange=()=>{
 state.d=+$('difficulty').value;state.c=$('category').value;
 if(page===3){limit=20;save();listing()}else draw()
};
const fits=i=>enabledTopic(catalogue[i][0])&&(!state.d||state.d===catalogue[i][1])&&(!state.c||state.c===catalogue[i][0]);
function eligible(){let used=new Set([...state.active,...state.earned,...state.skipped]);return availableIds.filter(i=>!used.has(i)&&(!state.d||state.d===catalogue[i][1])&&(!state.c||state.c===catalogue[i][0]))}
function draw(){
 window.scrollTo(0,0);
 const seen=new Set(state.seen);
 let pool=eligible().filter(i=>!seen.has(i));
 // Prefer an unfamiliar picture even when the category filter is narrow.
 // If all pictures are recent, return to the least recently shown one.
 const recent=state.seen.slice(-12).map(artFor);
 if(pool.length){
  const age=Math.min(...pool.map(i=>recent.lastIndexOf(artFor(i))));
  pool=pool.filter(i=>recent.lastIndexOf(artFor(i))===age)
 }
 // Rotate categories, recurring themes and difficulty without starving a narrow filter.
 const recentIDs=state.seen.slice(-10);
 const avoid=(key,n)=>{
  const used=new Set(recentIDs.slice(-n).map(key));
  const options=pool.filter(i=>!used.has(key(i)));
  if(options.length)pool=options
 };
 avoid(i=>catalogue[i][0],4);
 avoid(i=>catalogue[i][2],10);
 if(!state.d&&recentIDs.length>=2&&catalogue[recentIDs.at(-1)][1]===catalogue[recentIDs.at(-2)][1])avoid(i=>catalogue[i][1],1);
 const fresh=pool.filter(i=>catalogue[i][0]!==state.last);
 if(fresh.length)pool=fresh;
 const contrast=pool.filter(i=>accentFor(i)!==state.lastAccent);
 if(contrast.length)pool=contrast;
 current=pool.length?pool[Math.floor(Math.random()*pool.length)]:-1;
 if(current>=0){state.seen.push(current);state.lastAccent=accentFor(current);state.last=catalogue[current][0]}
 save();render()
}
function again(){let pool=new Set(eligible());state.seen=state.seen.filter(i=>!pool.has(i));draw()}
function show(i){
 page=i;limit=20;query='';
 if(page===5)startExplore(eventMode);
 if(!page&&(current<0||!fits(current)||state.active.includes(current)||state.earned.includes(current)))draw();
 else render();
 window.scrollTo(0,0)
}
function level(total){let l=1,cost;while(total>=(cost=l<5?20+l*20:l<10?120:l<20?160:200)){total-=cost;l++}return [l,total,cost]}
const thresholds=life.map(f=>f.level),stageAt=l=>thresholds.filter(t=>l>=t).length-1;
const reward=i=>10*catalogue[i][1];
function totalXP(){
 const past=new Set(state.past);
 return state.earned.reduce((sum,id)=>sum+(past.has(id)?0:(state.awards?.[id]??20)),0)
}
function flash(message){$('toast').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('toast').textContent='',2900)}
function act(i,mode){
 const old=level(totalXP())[0],past=mode==='past',undo=mode==='active'&&state.earned.includes(i);
 if(past||mode==='earned'){
  if(state.earned.includes(i))return;
  if(!past&&outings[i]?.[1]>1&&visited(i)<outings[i][1])return;
 }
 for(let k of ['active','earned','skipped','past'])state[k]=state[k].filter(j=>j!==i);
 delete state.dates[i];
 if(state.awards)delete state.awards[i];
 if(past){state.past.push(i);mode='earned'}
 if(mode)state[mode].push(i);
 if(mode==='earned'&&!past){state.dates[i]=dateKey();(state.awards??={})[i]=reward(i)}
 if(i===current)current=-1;
 if(page===0&&current<0)draw();else {save();render()}
 if(past)return flash('Added to your history · 0 XP');
 if(mode==='earned'){
  let l=level(totalXP())[0];
  if(l>old)return celebrate(l,i);
  else flash('Your dragon gained '+reward(i)+' XP'+(l>old?' · Level '+l:''));
  if(motionAllowed())$('xp').animate?.([{opacity:0.5},{opacity:1}],300)
 }else flash(undo?'Completion undone · Saved to pins':mode==='active'?'Pinned to Today':'Removed from pins')
}
// The IDs refer to existing catalogue entries. No user-authored quest or route is needed.
const discoveries=[
 // Existing IDs stay stable so earlier counts, pins and awards carry over.
 [125,'Walks','Heritage walking trails',8],[20,'City','Local attractions',15],
 [21,'Culture','Art galleries',18,3,'gallery'],[28,'City','Historical plaques',9],
 [22,'Walks','Public parks',6,5,'park'],[131,'Walks','Woodland sculpture trails',2],
 [23,'Culture','Historic landmarks',9,3,'site'],[340,'Culture','Museums',9],
 [26,'City','Street art murals',11,5,'mural'],[27,'Culture','Public libraries',16,2,'library'],
 [24,'City','Neighbourhoods',8,3,'area'],
 [6,'Walks','Marked hiking trails',2],[7,'Active','Public swimming pools',3],
 [121,'Walks','Scenic viewpoints',6],[123,'City','Historic streets',8],
 [124,'Walks','Sunset viewpoint',40],[126,'Walks','Canal walks',8],
 [128,'Walks','Sandy beaches',5],[134,'Walks','Rail trails',12],
 [146,'Active','Climbing gyms',2],[149,'Active','Learn to skate classes',4],
 [169,'Active','Car free cycle paths',0],[180,'Active','Rowing clubs',5],
 [181,'Active','Public pools',3],[186,'Active','Swimming lessons',3],
 [187,'Active','Guided canoe tours',5],[189,'Active','Paddleboarding lessons',5],
 [191,'Active','Guided kayak tours',5],[224,'City','Parks near transit stops',6],
 [227,'City','Tram stations',12],[249,'Culture','Exhibitions',18],
 [280,'City','Historic buildings',8],[286,'Culture','Industrial heritage sites',9],
 [300,'City','Public drinking fountains',8],[302,'Walks','Pocket parks',6],
 [307,'Walks','Pedestrian arcades',8],[309,'City','Historic landmarks',15],
 [321,'City','Outdoor chess tables',22],[324,'Walks','Memorial gardens',6],
 [327,'Walks','Waterfront promenades',5],[329,'City','Railway stations',12],
 [331,'Walks','Town squares',8],[334,'Walks','Riverside walking paths',5],
 [345,'Culture','Transport museums',12],[346,'Culture','Self guided audio tours',15],
 [347,'Culture','Interactive science centres',9],[348,'Culture','Local history museums',9],
 [350,'Culture','Museums with late openings',41],[354,'Culture','Open air heritage museums',8],
 [928,'Culture','Geology museums',9],[932,'Nature','Dark sky parks',41],
 [945,'Trips','Ferry terminals',5],[946,'Trips','Nearby villages',8],
 [947,'Trips','Sightseeing bus tours',15],[949,'Trips','Visitor information centres',15],
 [952,'Trips','Islands',5],[953,'Nature','National parks',2],
 [900,'Nature','Bird hides',7],[903,'Nature','Wildlife trails',2],
 [564,'Nature','Pollinator gardens',26],
 [1003,'Active','Bowls clubs',4],[1007,'Active','Velodromes',0],
 [1012,'Culture','Public lending libraries',16],[1014,'City','Tool lending libraries',23],
 [1022,'Walks','Memorial benches',6],[1024,'Trips','Bus terminals',12],
 [1025,'Culture','Local history museums',9],[1027,'Culture','Public sculptures',11],
 [1028,'Walks','Canal locks',5],[1103,'Nature','Geology trails',2]
];
const experiences=[
 [30,'Music','Live music venues',32],[33,'Markets','Farmers markets',10],
 [31,'Stage','Theatres',33],[38,'Film','Community cinemas',34],
 [32,'Festivals','Festival grounds',35],[34,'Talks','Lecture halls',36],
 [36,'Workshops','Art studios',18],[37,'Active','Sports stadiums',4],
 [39,'Music','Concert halls',20],[129,'Active','Walking groups',2],
 [154,'Active','Recreational sports clubs',4],[165,'Stage','Folk dance clubs',33],
 [167,'Active','Beginner yoga classes',6],[185,'Active','Aqua fitness classes',3],
 [188,'Active','Sailing schools',5],[193,'Active','Dragon boat clubs',5],
 [325,'Workshops','Community gardens',26],[333,'Stage','Park amphitheatres',6],
 [351,'Workshops','Museum workshops',9],[361,'Music','Recital halls',20],
 [365,'Stage','Open mic nights',36],[366,'Stage','Open air theatres',33],
 [368,'Stage','Comedy clubs',36],[369,'Stage','Poetry slam',17],
 [371,'Music','Opera houses',33],[374,'Workshops','Community theatre groups',33],
 [380,'Festivals','Seasonal fairs',10],[382,'Festivals','Light installations',35],
 [385,'Festivals','Kite festival',42],[386,'Festivals','Flower shows',26],
 [389,'Festivals','Food festivals',24],[401,'Markets','Charity sales',10],
 [406,'Markets','Swap meets',10],[407,'Talks','Quiz nights',39],
 [408,'Workshops','Repair cafes',23],[409,'Workshops','Board game cafes',22],
 [411,'Talks','Conference centres',36],[427,'Film','Outdoor cinemas',34],
 [429,'Film','Student film festivals',34],[430,'Film','Film clubs',34],
 [468,'Music','Community choirs',32],[491,'Talks','Language exchange meetups',39],
 [688,'Talks','Career fairs',44],[711,'Workshops','Creative writing groups',17],
 [805,'Workshops','Pottery studios',21],[806,'Workshops','Drawing classes',18],
 [808,'Workshops','Craft demonstrations',21],[813,'Stage','Improv classes',33],
 [910,'Active','Guided wildlife walks',7],[930,'Talks','Public observatories',41],
 [1033,'Stage','Community theatre groups',33],[1034,'Music','Orchestra concert halls',34],
 [1036,'Music','Independent live music venues',32],[1037,'Festivals','Short film festivals',34],
 [1066,'Active','Community running clubs',1]
];
const places=discoveries.map(r=>r[0]),events=experiences.map(r=>r[0]);
const outings={},outingGroup={},outingArt={};
for(const [id,group,term,art,goal=1,unit] of discoveries.concat(experiences)){
 outings[id]=[term,goal,unit];outingGroup[id]=group;outingArt[id]=art
}
let area='',outingDifficulty=0,outingLimit=8;
const visited=i=>state.counts?.[i]??(state.stops?.[i]||[]).filter(s=>s.visited).length;
function nearby(i){
 const query=outings[i][0]+' near me';
 return '<a class="nearby" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(query)+'" target="_blank" rel="noopener noreferrer">Google Maps ↗</a>'
}
function logVisit(i,expected,delta){
 if(state.earned.includes(i)||visited(i)!==expected)return;
 const target=outings[i][1],n=Math.max(0,Math.min(target,expected+delta));
 (state.counts??={})[i]=n;
 if(n===target){act(i,'earned');return}
 save();render()
}
function outingActions(i){
 const [,goal,unit]=outings[i],n=visited(i);
 const complete=goal===1||n>=goal;
 const label=complete?'Done · +'+reward(i)+' XP':'+1 '+unit;
 const action=complete?"act("+i+",'earned')":'logVisit('+i+','+n+',1)';
 const progress=goal===1?'':'<div class="tally"><strong>'+n+' / '+goal+'</strong>'+(n?'<button class="back" onclick="logVisit('+i+','+n+',-1)">Undo last</button>':'')+'</div>';
 return progress+'<div class="outing-actions">'+nearby(i)+'<button onclick="'+action+'">'+label+'</button></div>'
}
function openPin(i){closeOptions();show(1);$('search').value=catalogue[i][3];$('search').oninput({target:$('search')})}
function compact(i){
 const info=outings[i]&&outings[i][1]>1?visited(i)+' / '+outings[i][1]:names[catalogue[i][1]];
 return '<button class="quick" onclick="openPin('+i+')"><span>'+(i<120?catalogue[i][2]:catalogue[i][3])+'</span><small>'+info+' ›</small></button>'
}
function startExplore(tab,reset=false){
 eventMode=tab;
 if(reset){area='';outingDifficulty=0}
 outingLimit=8;
 const list=tab?events:places,key=[tab?'events':'places',area,outingDifficulty].join('/');
 const available=list.filter(i=>!state.earned.includes(i)&&(!area||outingGroup[i]===area)&&(!outingDifficulty||catalogue[i][1]===outingDifficulty));
 const offset=(available.indexOf(state.lastOuting?.[key])+1)%(available.length||1);
 const pending=available.slice(offset).concat(available.slice(0,offset));
 exploreOrder=[];
 // Interleave groups and pictures while keeping the rotation's first pick.
 while(pending.length){
  const prev=exploreOrder.at(-1),recent=exploreOrder.slice(-3).map(artFor);
  let at=pending.findIndex(i=>!recent.includes(artFor(i))&&outingGroup[i]!==outingGroup[prev]);
  if(at<0)at=pending.findIndex(i=>!recent.includes(artFor(i)));
  exploreOrder.push(pending.splice(Math.max(at,0),1)[0])
 }
 if(available.length){(state.lastOuting??={})[key]=exploreOrder[0];save()}
}
function switchExplore(tab){
 if(tab===eventMode)return;
 listingCity='';listingError='';
 startExplore(tab,true);explore();window.scrollTo(0,0)
}
function refineExplore(group,d){
 area=group;outingDifficulty=+d;startExplore(eventMode);explore();window.scrollTo(0,0)
}
function outingCard(i){
 const [,difficulty,,rule]=catalogue[i];
 const earned=state.earned.includes(i),active=state.active.includes(i);
 const toggle=earned?'':'<button class="save-outing" aria-pressed="'+active+'" onclick="act('+i+',\''+(active?'':'active')+'\')">'+icon('Pin')+(active?'Pinned':'Pin')+'</button>';
 const controls=earned?'<div class="line"><strong>✓ Earned</strong><button class="back" onclick="act('+i+',\'active\')">Undo completion</button></div>':outingActions(i);
 return '<article class="adventure">'+scene(i)+'<div class="line"><small>'+outingGroup[i]+' · '+names[difficulty]+(earned?'':' · +'+reward(i)+' XP')+'</small>'+toggle+'</div><h2>'+rule+'</h2>'+controls+'</article>'
}
function explore(){
 const choices=exploreOrder,all=eventMode?events:places;
 applyAccent(choices[0]);queueFocus();
 const groups=Array.from(new Set(all.map(i=>outingGroup[i]))).sort();
 const options=(value,label,current)=>'<option value="'+value+'"'+(current===value?' selected':'')+'>'+label+'</option>';
 const filters='<div class="outing-filters"><select aria-label="Outing type" onchange="refineExplore(this.value,outingDifficulty)">'+options('','All types',area)+groups.map(g=>options(g,g,area)).join('')+'</select><select aria-label="Outing difficulty" onchange="refineExplore(area,this.value)">'+options(0,'Difficulty',outingDifficulty)+names.slice(1).map((name,k)=>options(k+1,name,outingDifficulty)).join('')+'</select></div>';
 const empty=area||outingDifficulty?'<p>No unearned outings match these filters.</p><button class="back" onclick="refineExplore(\'\',0)">Clear filters</button>':'<h2>All earned!</h2><button onclick="show(2)">View collection</button>';
 const intro=eventMode?'Maps finds venues. Check dates with the organiser.':'Choose an outing and find a place in Maps.';
 $('view').innerHTML='<div class="explore-tabs"><button aria-pressed="'+(!eventMode)+'" onclick="switchExplore(false)">Places</button><button aria-pressed="'+eventMode+'" onclick="switchExplore(true)">Events</button></div>'+filters+listingPanel()+
 (choices.length?'<p class="guide">'+intro+'</p>'+choices.slice(0,outingLimit).map(outingCard).join('')+(choices.length>outingLimit?'<button class="more" onclick="outingLimit+=8;explore()">Show more · '+(choices.length-outingLimit)+' left</button>':''):empty)
 if(document.createElement)listingBody();
 watchPrints()
}
const symbols={Today:[30,850,122,98],Explore:[201,850,115,96],Collection:[370,851,114,95],Pin:[246,774,48,58],Another:[356,781,43,43]};
function icon(label){
 if(label==='Calendar')return '<i class="cut" aria-hidden="true" data-month></i>';
 const [x,y,w,h]=symbols[label];
 return '<i aria-hidden="true" class="cut" style="--iw:'+1536/w*100+'%;--ix:'+x/(1536-w)*100+'%;--iy:'+y/(1024-h)*100+'%;aspect-ratio:'+w+'/'+h+'"></i>'
}
function heading(i){
 const short={0:'Run 1 km',1:'Run 5 km',2:'Run 10 km',3:'Half marathon',4:'Marathon',5:'Ride 5 km',6:'Hike a trail',7:'Swim 100 m',104:'Go stargazing',187:'Try guided canoeing',190:'Swim 500 m'};
 return short[i]??catalogue[i][3]
}
function detailsFor(i){
 const [category,d,title,rule]=catalogue[i];
 $('info').innerHTML='<small>'+names[d]+' · '+category+'</small><h2>'+title+'</h2><p>'+rule+'</p>'+
 (outings[i]?nearby(i):'')+'<button class="history" onclick="this.closest(\'dialog\').close();act('+i+',\'past\')">Already did this · 0 XP</button><form method="dialog"><button class="primary">Close</button></form>';
 $('info').showModal()
}
function card(i,hero=false){
 const [category,d,title,rule]=catalogue[i],done=state.earned.includes(i),active=state.active.includes(i);
 const b=(m,t,cl='')=>'<button class="'+cl+'" onclick="act('+i+',\''+m+'\')">'+t+'</button>';
 const pin=b(active?'':'active',icon('Pin')+(active?'Unpin':'Pin'));
 const progress=outings[i]?.[1]>1&&visited(i)?' · '+visited(i)+' / '+outings[i][1]:'';
 const status=done?(state.past.includes(i)?'Past achievement':state.dates[i]||'Earned'):(active?'Pinned':names[d])+progress+' · +'+reward(i)+' XP';
 if(hero){
  const name=heading(i),size=name.length<=14?'short':name.length<=32?'medium':name.length<=54?'long':'longest';
  const tally=outings[i]?.[1]>1;
  const earn=tally?'<button class="primary" onclick="locate('+i+')">Log visits</button>':b('earned','Mark earned','primary');
  return '<article class="hero">'+scene(i,true)+'<div class="caption"><h2 class="'+size+'"><button onclick="detailsFor('+i+')">'+name+'</button></h2><button class="reward" onclick="detailsFor('+i+')" aria-label="Details and history">+'+reward(i)+' XP</button>'+(outings[i]?nearby(i):'')+'</div><div class="actions">'+earn+pin+'<button onclick="draw()">'+icon('Another')+'Another</button></div></article>'
 }
 const actions=done?recordTools(i)+b('active','Undo completion'):(outings[i]?.[1]>1?'<button class="primary" onclick="locate('+i+')">Open in Explore</button>':b('earned','Mark earned','primary')+(outings[i]?'<button class="back" onclick="locate('+i+')">Open in Explore</button>':''))+pin+b('past','Already did this · 0 XP','history');
 return '<details class="record"'+(query===rule.toLowerCase()?' open':'')+'><summary>'+scene(i)+'<div><small>'+status+' · '+category+'</small><h2>'+heading(i)+'</h2></div></summary><p>'+rule+'</p><div class="line">'+actions+'</div></details>'
}
function locate(i){
 page=5;startExplore(events.includes(i),true);exploreOrder=[i,...exploreOrder.filter(x=>x!==i)];render();window.scrollTo(0,0)
}
function normaliseSearch(value){
 return value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/(\d)\s*km?\b/g,'$1km').replace(/[^a-z0-9]+/g,' ').trim()
}
function matchesQuery(i,raw){
 if(!raw)return true;
 const words=normaliseSearch(raw).split(' ');
 const entry=normaliseSearch([catalogue[i].slice(0,4).join(' '),heading(i),outings[i]?.[0],names[catalogue[i][1]]].join(' '));
 return words.every(w=>entry.includes(w))
}
// Round-robin categories while preserving milestone order within each.
function collectionOrder(){
 const groups=new Map();
 for(const id of ids){
  const key=catalogue[id][0];
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(id)
 }
 const order=[];
 for(let row=0;order.length<ids.length;row++){
  for(const group of groups.values())if(row<group.length)order.push(group[row])
 }
 return order
}
const browseOrder=collectionOrder();
function setGallery(enabled){
 state.gallery=enabled;save();listing()
}
function listing(){
 let all=page===1?[...state.active].reverse():page===2?[...state.earned].reverse():query?ids:browseOrder;
 let matches=all.filter(i=>(page!==3||fits(i))&&matchesQuery(i,query));
 applyAccent(matches[0]);queueFocus();
 const gallery=page===2&&state.gallery!==false;
 $('list').setAttribute('class',gallery?'gallery':'compact-list');
 const controls=page===2&&all.length?'<div class="gallery-mode"><button aria-pressed="'+gallery+'" onclick="setGallery(true)">Gallery</button><button aria-pressed="'+!gallery+'" onclick="setGallery(false)">List</button></div>':'';
 $('list').innerHTML=controls+'<p class="guide">'+(query?matches.length+' matches':page===2?matches.length+' earned · '+totalXP()+' XP':page===1?matches.length+' pinned':matches.length+' achievements · '+state.earned.length+' earned')+'</p>'+matches.slice(0,limit).map(i=>card(i)).join('')+(matches.length>limit?'<button onclick="limit+=20;listing()">Show more</button>':'')+(!all.length?'<button onclick="show(0)">Find an achievement</button>':'')
 watchPrints()
}
function today(){
 printObserver?.disconnect();
 queueFocus();
 applyAccent(current);
 const pool=eligible();
 $('view').innerHTML=current>=0?card(current,true):'<article><h2>All caught up</h2><p>Try another difficulty or category.</p>'+(pool.length?'<button onclick="again()">Revisit seen suggestions</button>':'')+'</article>'
}
function openOptions(){
 projectLink();backupPanel();
 $('topics').innerHTML=growthTopics.map((c,i)=>'<button type="button" aria-pressed="'+enabledTopic(c)+'" onclick="toggleTopic('+i+',this)">'+c+'</button>').join('');
 const pins=state.active.slice(-3).reverse();
 $('pinned').innerHTML=pins.length?'<div class="line"><strong>Pinned</strong><button class="back" onclick="closeOptions();show(1)">All pins ›</button></div>'+pins.map(compact).join(''):'<strong>No pins yet</strong><p>Tap Pin on an achievement to find it here.</p>';
 $('options').showModal()
}
function toggleTopic(index,button){
 const c=growthTopics[index];
 if(!c)return;
 (state.topics??={})[c]=!enabledTopic(c);
 button.setAttribute('aria-pressed',enabledTopic(c));
 refreshTopics();
 if(page===0&&(current<0||!fits(current)))draw();
 else{
  save();
  if(page===3){limit=20;renderNavigation();listing()}
  else if(page===1||page===2)renderNavigation()
 }
}
function closeOptions(){$('options').close()}
const navigation=[[0,'Today'],[5,'Explore'],[3,'Collection'],[4,'Calendar']];
function renderNavigation(){
 const collection=[1,2,3].includes(page);
 const root=collection?3:page;
 $('tabs').innerHTML=navigation.map(([id,label])=>
  '<button '+(id===root?'aria-current="page" class="active"':'')+' onclick="show('+id+')">'+
  icon(label)+label+'</button>'
 ).join('');
 $('shelves').hidden=!collection;
 if(collection)$('shelves').innerHTML=[[3,'All '+availableIds.length.toLocaleString('en-US')],[1,'Pinned '+state.active.length],[2,'Earned '+state.earned.length]].map(([id,label])=>
  '<button aria-pressed="'+(page===id)+'" onclick="show('+id+')">'+label+'</button>'
 ).join('');
}
function render(){
 $('app').setAttribute('data-page',page);
 let [l,x,c]=level(totalXP()),s=stageAt(l);
 $('level').innerHTML='<span>LV '+String(l).padStart(2,'0')+'</span><button id="more-options" aria-label="Pins and topics" onclick="openOptions()">⋯</button><span>'+x+' / '+c+' XP</span>';

 const bar=$('xp');

 bar.setAttribute('aria-label','Your dragon · Level '+l+' experience');
 bar.setAttribute('aria-valuemax',c);
 bar.setAttribute('aria-valuenow',x);
 bar.innerHTML=Array.from({length:8},(_,i)=>{
  let fill=Math.max(0,Math.min(100,(8*x/c-i)*100));
  return '<i style="--fill:'+fill+'%"></i>'
 }).join('');
 $('filters').hidden=page!==0&&page!==3;
 renderNavigation();
 let v=$('view');
 if(page===0)today();
 else if(page===5)explore();
 else if(page===4)monthView();



 else {v.innerHTML='<input aria-label="Search achievements" placeholder="Search achievements…" id="search"><div id="list"></div>';$('search').value=query;$('search').oninput=e=>{query=e.target.value.toLowerCase();limit=20;listing()};listing()}
}
draw();
if(typeof window.addEventListener==='function')initMotion();
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!$('info').open&&!$('options').open&&page===0&&!$('reveal').open)draw()});
