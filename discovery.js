// Public feeds are fetched only by the explicit download button. No saved progress is sent.
const cityFeeds={
 Vilnius:['Vilnius municipality','Europe/Vilnius'],
 Helsinki:['Helsinki Linked Events','Europe/Helsinki'],
 Paris:['City of Paris · Paris Data','Europe/Paris'],
 'New York':['NYC Parks · NYC Open Data','America/New_York'],
 Brisbane:['Brisbane City Council','Australia/Brisbane']
};
const municipal='https://services1.arcgis.com/usA3lHW20rGU6glp/ArcGIS/rest/services/renginiai_vilniuje_viesas/FeatureServer';
const pendingPublic=new Map();
let publicSeq=0,listingBusy=false,listingError='',openListings=false,listingCity='';
function publicReply(id,body){
 const task=pendingPublic.get(id);
 if(!task)return;
 pendingPublic.delete(id);
 try{task.resolve(JSON.parse(body))}catch{task.reject(new Error('Feed unavailable'))}
}
async function requestPublic(url){
 if(window.PublicListings)return new Promise((resolve,reject)=>{
  const id=++publicSeq;
  pendingPublic.set(id,{resolve,reject});
  window.PublicListings.download(id,url);
  setTimeout(()=>{if(pendingPublic.delete(id))reject(new Error('Timeout'))},22000)
 });
 const ctrl=new AbortController(),timeout=setTimeout(()=>ctrl.abort(),18000);
 try{
  const response=await fetch(url,{signal:ctrl.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',cache:'no-store'});
  if(!response.ok)throw Error('Feed unavailable');
  const raw=await response.text();
  if(raw.length>2000000)throw Error('Response too large');
  return JSON.parse(raw)
 }finally{clearTimeout(timeout)}
}
function eventRows(rows,now=Date.now()){
 const unique=new Map();
 for(const r of rows){
  if(!r.title||!r.id||!Number.isFinite(r.start)||!Number.isFinite(r.end)||r.end<=now||r.end<r.start)continue;
  const old=unique.get(r.id);
  if(!old||old.start>r.start)unique.set(r.id,r)
 }
 return [...unique.values()].sort((a,b)=>(a.start<now)-(b.start<now)||a.start-b.start).slice(0,30)
}
// NYC Parks publishes local wall-clock timestamps without an offset.
function newYorkTime(local){
 const ms=Date.parse(local+'Z');
 if(!Number.isFinite(ms))return NaN;
 const formatter=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit',year:'numeric',month:'2-digit',day:'2-digit'});
 for(const hours of [4,5]){
  const candidate=ms+hours*3600000;
  const parts=Object.fromEntries(formatter.formatToParts(candidate).map(p=>[p.type,p.value]));
  if(local.slice(0,19)===parts.year+'-'+parts.month+'-'+parts.day+'T'+parts.hour+':'+parts.minute+':'+parts.second)return candidate
 }
 return NaN
}
async function publicEvents(city,load=requestPublic){
 if(city==='New York'){
  const data=await load('https://data.cityofnewyork.us/resource/w3wp-dpdi.json?$limit=250&$order=starttime&$select=title,guid,location,parknames,starttime,endtime,coordinates');
  return eventRows(data.filter(r=>r.location||r.parknames).map(r=>({id:r.guid,title:r.title,venue:r.location||r.parknames,map:r.coordinates,start:newYorkTime(r.starttime),end:newYorkTime(r.endtime)})))
 }
 if(city==='Brisbane'){
  const data=await load('https://data.brisbane.qld.gov.au/api/explore/v2.1/catalog/datasets/brisbane-city-council-events/records?limit=50&where=start_datetime%3Enow()&order_by=start_datetime');
  return eventRows(data.results.filter(r=>r.location&&!/cancelled/i.test(r.subject)).map(r=>({id:r.web_link,title:r.subject,venue:r.location,start:Date.parse(r.start_datetime),end:Date.parse(r.end_datetime)})))
 }
 if(city==='Vilnius'){
  const schedule=await load('https://services1.arcgis.com/usA3lHW20rGU6glp/ArcGIS/rest/services/renginiai_vilniuje_viesas/FeatureServer/1/query?f=json&returnGeometry=false&where=RENGINIO_PABAIGA%3ECURRENT_TIMESTAMP&orderByFields=RENGINIO_PRADZIA&outFields=RENGINIO_GUID,RENGINIO_PRADZIA,RENGINIO_PABAIGA&resultRecordCount=100');
  const times=schedule.features.map(f=>f.attributes).filter(t=>/^[a-f0-9-]{36}$/i.test(t.RENGINIO_GUID));
  const ids=[...new Set(times.map(t=>t.RENGINIO_GUID))],events=new Map();
  for(let offset=0;offset<ids.length;offset+=32){
   const filter="BUSENA=3 AND GlobalID IN ("+ids.slice(offset,offset+32).map(id=>"'"+id+"'").join(',')+")";
   const data=await load(municipal+'/0/query?f=json&returnGeometry=true&outSR=4326&outFields=GlobalID,PAVADINIMAS,VIETA&where='+encodeURIComponent(filter).replaceAll("'","%27"));
   for(const {attributes:a,geometry:g} of data.features){
    const point=g?.rings?.[0]?.[0];
    events.set(a.GlobalID,{id:a.GlobalID,title:a.PAVADINIMAS,venue:a.VIETA||city,map:point?point[1]+','+point[0]:''})
   }
  }
  return eventRows(times.map(t=>({...events.get(t.RENGINIO_GUID),start:t.RENGINIO_PRADZIA,end:t.RENGINIO_PABAIGA})))
 }
 if(city==='Paris'){
  const data=await load('https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/que-faire-a-paris-/records?limit=30&where=date_start%3Enow()&order_by=date_start');
  return eventRows(data.results.filter(r=>r.address_name||r.address_street).map(r=>({id:r.id,title:r.title,venue:[r.address_name,r.address_street,r.address_city].filter(Boolean).join(', '),start:Date.parse(r.date_start),end:Date.parse(r.date_end||r.date_start)})))
 }
 if(city!=='Helsinki')throw Error('Unsupported city');
 const end=new Date(Date.now()+3*86400000).toISOString().slice(0,10);
 const data=await load('https://api.hel.fi/linkedevents/v1/event/?start=today&end='+end+'&include=location&page_size=60&sort=-start_time');
 const name=v=>v?.en||v?.fi||v?.sv||'';
 return eventRows(data.data.filter(r=>['EventScheduled','EventRescheduled'].includes(r.event_status)&&r.location&&(name(r.location.name)||name(r.location.street_address))).map(r=>({
  id:r.id,title:name(r.name),venue:[name(r.location.name),name(r.location.street_address)].filter(Boolean).join(', '),
  start:Date.parse(r.start_time),end:Date.parse(r.end_time||r.start_time)
 })))
}
async function publicPlaces(city,load=requestPublic){
 if(/^(new york|nyc)$/i.test(city))city='New York City';
 const data=await load('https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gspage='+encodeURIComponent(city)+'&gsradius=10000&gslimit=100&format=json&origin=*');
 if(data.error?.code==='invalidtitle'||data.error?.code==='missingtitle')return [];
 const all=data.query?.geosearch;
 if(!all){if(data.error)return [];throw Error('Missing places')}
 const good=/museum|park\b|gardens?|cathedral|castle|palace|bridge|gallery|square|monument|church|market|theatr|library|tower|memorial|fortress|temple|beach|waterfall|trail|harbou?r|stadium|zoo\b/i;
 return all.filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon)&&good.test(r.title))
 .slice(0,24).map(r=>({id:r.pageid,title:r.title,venue:r.dist<1000?Math.round(r.dist)+' m from centre':(r.dist/1000).toFixed(1)+' km from centre',map:r.lat+','+r.lon}))
}
function listingPanel(){
 return '<details id="nearbyPanel"'+(openListings?' open':'')+' ontoggle="openListings=this.open;queueFocus()"><summary>'+(eventMode?'Find upcoming events':'Find local landmarks')+'</summary><div id="nearbyBody"></div></details>'
}
function listingBody(){
 const box=$('nearbyBody');if(!box)return;
 const type=eventMode?'events':'places',saved=state.listings?.[type];
 const rows=(saved?.rows||[]).filter(r=>!eventMode||r.end>Date.now());
 box.innerHTML='<form id="download"><div class="line">'+(eventMode?'<select id="city" aria-label="Event city">'+Object.keys(cityFeeds).map(c=>'<option>'+c+'</option>').join('')+'</select>':'<input id="city" aria-label="City" autocomplete="off" placeholder="City in English" maxlength="70" required>')+
 '<button class="primary" '+(listingBusy?'disabled':'')+'>'+(listingBusy?'Loading…':'Download')+'</button></div><p>'+(eventMode?'Choose one of five city feeds. Your selected city’s public service receives the request.':'Wikipedia receives this city name to find landmarks within 10 km of its centre.')+' No GPS or progress is sent.</p></form><p id="feedMessage" role="status"></p>';
 const input=$('city');
 if(!eventMode||Object.hasOwn(cityFeeds,listingCity||saved?.city))input.value=listingCity||saved?.city||'';
 $('download').onsubmit=e=>{e.preventDefault();downloadListings(input.value)};
 $('feedMessage').textContent=listingError;
 if(!saved)return;
 const add=(tag,body,parent=box)=>{const el=document.createElement(tag);el.textContent=body;parent.append(el);return el};
 add('strong',saved.city+' · '+rows.length+' '+type);
 add('p',(eventMode?cityFeeds[saved.city][0]:'Wikipedia · CC BY-SA')+' · '+new Date(saved.at).toLocaleString());
 if(!rows.length)add('p',eventMode?'No upcoming listings found. Check the venue suggestions below.':'No landmarks found. Try the full English place name or search in Maps below.');
 else add('p',(Date.now()-saved.at>86400000?'Saved results may be stale. ':'')+(eventMode?'Times are local to the venue. Confirm access and dates with the organiser.':'Check public access before visiting.'));
 const clear=add('button','Clear downloaded '+type);
 clear.onclick=()=>{delete state.listings[type];listingCity='';listingError='';save();listingBody()};
 const fmt=eventMode?new Intl.DateTimeFormat('en-GB',{timeZone:cityFeeds[saved.city][1],month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}):null;
 for(const r of rows){
  const line=add('div','');line.className='listing';
  if(fmt)add('small',r.start<Date.now()?'Ongoing until '+fmt.format(r.end):fmt.format(r.start),line);
  add('div',r.title,line);add('small',r.venue||saved.city,line);
  if(!eventMode&&Number.isInteger(r.id)){
   const source=add('a','Wikipedia ↗',line);source.href='https://en.wikipedia.org/?curid='+r.id;source.rel='noreferrer';if(!window.PublicListings)source.target='_blank'
  }
  const a=add('a','Google Maps ↗',line);a.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(r.map||[r.venue||r.title,saved.city].join(', '));a.rel='noreferrer';if(!window.PublicListings)a.target='_blank'
 }
 queueFocus()
}
async function downloadListings(raw){
 if(listingBusy)return;
 const city=raw.trim().replace(/\s+/g,' '),mode=eventMode;
 if(!city||city.length>70||mode&&!Object.hasOwn(cityFeeds,city))return;
 listingBusy=true;listingCity=city;listingError='';listingBody();
 try{
  const rows=mode?await publicEvents(city):await publicPlaces(city);
  (state.listings??={})[mode?'events':'places']={city,rows,at:Date.now()};
  save()
 }catch{listingError='Download failed. Earlier results are unchanged. Try again when online.'}
 finally{listingBusy=false;listingBody()}
}
