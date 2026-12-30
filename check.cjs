const fs=require("fs"),assert=require("assert"),ui={},mem={};
const document={querySelector:()=>null,querySelectorAll:()=>[],getElementById:id=>ui[id]??={style:{setProperty(k,v){this[k]=v}},close(){this.open=false},select(){},add(){},setAttribute(k,v){this[k]=v},showModal(){this.open=true},classList:{add(){},remove(){}}},addEventListener(){}},window={innerHeight:844,scrollTo(){}},localStorage={getItem:k=>mem[k],setItem:(k,v)=>mem[k]=v},Option=class{};
const code=fs.readFileSync('catalogue.js','utf8')+fs.readFileSync('forms.js','utf8')+fs.readFileSync('dragon.js','utf8')+fs.readFileSync('landscapes.js','utf8')+fs.readFileSync('discovery.js','utf8')+fs.readFileSync('features.js','utf8')+fs.readFileSync('backup.js','utf8')+fs.readFileSync('dashboard.js','utf8');
mem['fieldbook-adventure-1']=JSON.stringify({petName:'Old name',hdr:'off',motion:false,counts:{21:1}});
eval(code+`
for(let t=0;t<=1000;t+=50)assert.deepEqual(sampleTilt(3*Math.sin(t),2*Math.cos(t),t),[0,0]);
assert(tiltResponse(15)>0&&tiltResponse(15)<.5);assert.equal(tiltResponse(6),0);
for(let t=1050;t<6000;t+=50)sampleTilt(24,18,t);
assert.deepEqual(sampleTilt(24,18,6010),[0,0]);
console.log(names.slice(1).map((_,i)=>catalogue.filter(row=>row[1]==i+1).length));

assert.equal(availableIds.length,1922);
assert.deepEqual([0,2,4,1119].map(reward),[10,20,30,40]);
{
 const orig=state;
 state={...state,earned:[0,1,2,3],past:[3]};
 assert.equal(totalXP(),60);
 state.awards={0:10,1:20,2:20,3:30};assert.equal(totalXP(),50);
 state=orig
}
assert.equal(growthTopics.length,10);
assert(!enabledTopic('Marriage and partnership')&&!enabledTopic('Parenting'));
assert(!eligible().some(i=>i>=1120&&i<1320));
state.topics={'Marriage and partnership':true,Parenting:true};refreshTopics();
while(outings[current]||reward(current)!==20)draw();let first=current;act(current,'active');while(outings[current]||reward(current)!==20)draw();let second=current;act(current,'earned');
while(current>=0) draw();
assert.equal(ids.length,2122);assert.deepEqual(catalogue.slice(2,5).map(r=>r[1]),[2,3,3]);
assert.equal(new Set(state.seen).size,ids.length);assert.equal(state.seen.length,ids.length);again();assert(![first,second].includes(current));
assert.equal(new Set(catalogue.map(r=>r[3].toLowerCase())).size,ids.length);
for(const i of ids.slice(1000)){
 assert(Number.isInteger(artFor(i))&&perches[artFor(i)]);
 assert(matchesQuery(i,catalogue[i][2]));
 assert([1,2,3,4].includes(catalogue[i][1]));
}
for(let d=1;d<=4;d++){state.d=d;again();while(current>=0){assert(fits(current));draw()}}

show(0);for(const k of ['motion','hdr'])assert(!(k in JSON.parse(mem[key])));assert(motionAllowed());assert.equal(JSON.parse(mem[key]).counts[21],1);assert(!('petName' in JSON.parse(mem[key])));
assert.equal($('xp')['aria-valuenow'],20);
assert.equal(($('xp').innerHTML.match(/--fill:100%/g)||[]).length,4);
assert.equal($('app').style['--accent'],current<0?palette[0]:accentFor(current));
assert(!$('view').innerHTML.includes(life[1].name));
act(first,'earned');assert.equal($('xp')['aria-valuenow'],0);

assert($('reveal').open);advanceBeat();assert($('reveal').innerHTML.includes('Your dragon evolved!'));
assert($('reveal').innerHTML.includes(life[1].name));finishBeat();
act(first,'active');
assert.equal($('toast').textContent,'Completion undone · Saved to pins');
{
 const previous=state,previousId=current;
 const keep=[1,5,6];
 state={...state,active:[],earned:[],past:[],skipped:ids.filter(i=>!keep.includes(i)),seen:[130,220,278],d:0,c:'',last:catalogue[1][0]};
 draw();assert.equal(current,1);
 state=previous;current=previousId;save();render()
}
assert.equal(new Set(landscapes).size,4);
assert.equal(new Set(browseOrder).size,ids.length);assert.equal(new Set(browseOrder.slice(0,5).map(i=>catalogue[i][0])).size,5);
const sceneCount=JSON.parse(fs.readFileSync('depth-guides.json')).length;assert(sceneCount>=51);assert.equal(depthCuts.length,sceneCount);
for(let n=0;n<sceneCount;n++){
 const [foot,distant,near]=depthCuts[n];
 assert([0,1,2].includes(foot));assert(distant.length&&near.length);
 const html=scene(ids.find(i=>artFor(i)===n));
 assert.equal((html.match(/class="plane z/g)||[]).length,3);
 assert(html.includes('class="companion z'+foot+'"'));
}
assert.equal(perches.length,sceneCount);for(const [x,y,scale] of perches){assert(x>20&&x<130&&y>65&&y<140&&scale>0&&scale<=1)}
assert.equal(original.length,120);assert.equal(topics.length,44);assert.equal(new Set(ids.map(artFor)).size,sceneCount);
for(const id of ids){applyAccent(id);assert(palette.includes(accentFor(id)));assert.equal($('app').style['--accent'],accentFor(id));assert(scene(id).includes('spot'+spots[artFor(id)]+')'))}
assert.equal(accentFor(5),'#ffda32');assert.equal(accentFor(7),'#28dcff');assert.equal(accentFor(104),'#c297ff');
window.innerHeight=876;
const cancelAnimationFrame=()=>{};
const box=(id,top)=>({style:{removeProperty(){}},classList:{add(){},remove(){}},dataset:{id},getBoundingClientRect:()=>({top,height:140,bottom:top+140})});
document.querySelectorAll=()=>[box(5,20),box(104,330)];focusArt();assert.equal($('app').style['--accent'],accentFor(104));
document.querySelectorAll=()=>[box(104,-200),box(7,320)];focusArt();assert.equal($('app').style['--accent'],accentFor(7));
document.querySelectorAll=()=>[];
const iconCalls=[],iconFiles=new Set();
window.DragonIcon={show:i=>iconCalls.push(i)};
const aliases=fs.readFileSync('android/AndroidManifest.xml','utf8').match(/<activity-alias [^>]+>/g);
assert.equal(aliases.length,life.length);
for(let i=0;i<life.length;i++){
 assert.equal(stageAt(thresholds[i]),i);assert.equal(stageAt(thresholds[i]-1),i-1);
 let n=0;while(level(n*20)[0]<thresholds[i])n++;
 state.earned=ids.slice(0,n);render();
 save();save();
 assert.equal(iconCalls.length,i+1);assert.equal(iconCalls.at(-1),i);
 assert(aliases[i].includes('android:name=".Dragon'+i+'"'));
 assert(aliases[i].includes('android:enabled="'+(i===0)+'"'));
 assert(aliases[i].includes('android:icon="@mipmap/form_'+i+'"'));
 assert(fs.readFileSync('android/res/mipmap-anydpi-v26/form_'+i+'.xml','utf8').includes('@drawable/form_'+i+'"'));
 iconFiles.add(fs.readFileSync('android/res/drawable-nodpi/form_'+i+'.png','base64'));
 assert(scene(5,true).includes(pet(i)));
 assert.equal(pet(i).includes('red-flame'),[3,7,23,46,68,94,100].includes(life[i].level));
}
assert.equal(iconFiles.size,life.length);
state.earned.pop();save();assert.equal(iconCalls.at(-1),30);
launcherStage=-1;save();assert.equal(iconCalls.at(-1),30);
delete window.DragonIcon;
console.log('Pass: 32 launcher stages, undo and reload');
const mid=growth.filter(f=>f.level>=30&&f.level<=60);assert.equal(mid.length,10);for(const f of mid){assert(f.detail);assert.equal(new Set(life.map((_,j)=>pet(j))).size,32)}assert.equal(growth.length,27);assert.equal(thresholds.at(-1),100);assert.equal(stageAt(level(924*20)[0]),31);show(3);console.log(level(20000),thresholds.at(-1));
state={seen:[],active:[],earned:[],skipped:[],d:0,c:'',last:'',dates:{},stops:{},past:[]};

state.stops[21]=[{label:'Private label',day:'2027-05-01',visited:true},{label:'Old plan',visited:false}];
show(5);
assert.equal(places.length,70);assert.equal(events.length,55);
assert.equal(exploreOrder[0],125);
assert.equal(new Set(places.concat(events)).size,125);
assert.equal(artFor(345),12);assert.equal(artFor(930),41);assert.equal(artFor(965),21);
assert(matchesQuery(1,'5 k'));assert(matchesQuery(408,'cafe'));assert(matchesQuery(104,'stargazing'));
refineExplore('Walks',2);assert(exploreOrder.length>0&&exploreOrder.every(id=>outingGroup[id]==='Walks'&&catalogue[id][1]===2));
refineExplore('Walks',4);assert(!exploreOrder.length&&$('view').innerHTML.includes('Clear filters'));
refineExplore('',0);
locate(930);assert(eventMode&&exploreOrder[0]===930);
act(930,'active');assert(state.active.includes(930));show(1);assert($('list').innerHTML.includes('public observatory'));act(930,'');locate(125);

assert.equal(visited(21),1);assert(!state.active.length);
assert(!$('view').innerHTML.includes('Private label'));
assert(!/<input|<form|planner|Add stop|Pin outing/.test($('view').innerHTML));
for(const i of places.concat(events)){
 const href=nearby(i).split('href="')[1].split('"')[0];
 assert.equal(new URL(href).searchParams.get('query'),outings[i][0]+' near me');
 assert.equal(new URL(href).origin,'https://www.google.com');
}
show(5);assert.notEqual(exploreOrder[0],125);
logVisit(21,1,1);logVisit(21,1,1);assert.equal(visited(21),2);
act(21,'earned');assert.equal(totalXP(),0);
state=JSON.parse(localStorage.getItem(key));assert.equal(visited(21),2);
logVisit(21,2,-1);assert.equal(visited(21),1);
logVisit(21,1,1);logVisit(21,2,1);logVisit(21,2,1);
assert.equal(totalXP(),20);assert(!state.active.includes(21));assert(state.earned.includes(21));
show(3);act(11,'past');assert.equal(totalXP(),20);
act(21,'active');assert.equal(totalXP(),0);logVisit(21,3,-1);assert.equal(visited(21),2);
show(5);switchExplore(true);assert.equal(exploreOrder.length,55);
assert(!$('view').innerHTML.includes('<input'));act(30,'earned');act(30,'earned');assert.equal(totalXP(),20);
show(0);assert.equal(totalXP(),20);assert.equal(state.earned.length,2);
for (const [id,label] of [[0,'Today'],[5,'Explore'],[3,'Collection'],[1,'Collection'],[2,'Collection']]){
 show(id);assert($('tabs').innerHTML.includes(label));assert(!$('tabs').innerHTML.includes('Pet'));
 assert.equal(($('tabs').innerHTML.match(/class="cut"/g)||[]).length,4);
 assert.equal(($('tabs').innerHTML.match(/aria-current/g)||[]).length,1);
 assert.equal($('shelves').hidden,label!=='Collection');
}
console.log('Pass: recommendations, evolution, check-ins, reload, Maps link, undo, event and past XP')

`)
