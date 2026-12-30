// Build only geometry. Snap art-directed cut lines to dark gaps in the ink.
// A minimum cut keeps continuous bright strokes together while penalizing
// distance from their assigned planes. Source PNGs remain untouched.
const fs=require('fs'),{PNG}=require('pngjs'),assert=require('assert');
const n=181,N=n*n,A=N,B=N+1;
const guides=JSON.parse(fs.readFileSync('depth-guides.json','utf8'));
const sceneSource=fs.readFileSync('landscapes.js','utf8');
const perches=Array.from(sceneSource.match(/const perches=\[([\s\S]*?)\];/)[1].matchAll(/\[([\d., ]+)\]/g),m=>m[1].split(',').map(Number));
assert.equal(perches.length,guides.length);
function mask(spec){
 const inside=new Uint8Array(N);
 for(const points of spec.split('/')){
  const p=points.trim().split(/\s+/).map(v=>Number(v)*n/250);
  assert.equal(p.length%2,0);
  for(let y=.5;y<n;y++){
   let hits=[];
   for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if((p[i+1]>y)!==(p[j+1]>y))hits.push(p[i]+(p[j]-p[i])*(y-p[i+1])/(p[j+1]-p[i+1]));
   }
   hits.sort((a,b)=>a-b);
   for(let k=0;k<hits.length;k+=2)inside.fill(1,(y-.5)*n+Math.round(hits[k]),(y-.5)*n+Math.round(hits[k+1]));
  }
 }
 return inside;
}
function solve(seed,ink,exclude){
 const head=new Int32Array(N+2).fill(-1),to=new Int32Array(6*N),next=new Int32Array(6*N),cap=new Int32Array(6*N);
 let end=0;
 function arc(a,b,c){next[end]=head[a];head[a]=end;to[end]=b;cap[end++]=c}
 function pair(a,b){
  const c=3+Math.round(1150*Math.min(ink[a],ink[b])+45*Math.max(ink[a],ink[b]));
  arc(a,b,c);arc(b,a,c)
 }
 const distance=new Int32Array(N).fill(100);
 for(let i=0;i<N;i++){
  if(i%n){pair(i,i-1);if(seed[i]!=seed[i-1])distance[i]=distance[i-1]=0}
  if(i>=n){pair(i,i-n);if(seed[i]!=seed[i-n])distance[i]=distance[i-n]=0}
 }
 for(let i=0;i<N;i++)distance[i]=Math.min(distance[i],i%n?distance[i-1]+1:100,i>=n?distance[i-n]+1:100);
 for(let i=N-1;i>=0;i--){
  distance[i]=Math.min(distance[i],i%n<n-1?distance[i+1]+1:100,i+n<N?distance[i+n]+1:100);
  const c=exclude?.[i]?99999:1+Math.min(150,Math.round(distance[i]*distance[i]*.32));
  if(seed[i]&&!exclude?.[i]){arc(A,i,c);arc(i,A,0)}else{arc(i,B,c);arc(B,i,0)}
 }
 const q=new Int32Array(N+2),level=new Int32Array(N+2),it=new Int32Array(N+2);
 function send(u,f){
  if(u===B)return f;
  for(let e=it[u];e!==-1;e=it[u]=next[e]){
   if(!cap[e]||level[to[e]]!==level[u]+1)continue;
   const val=send(to[e],Math.min(cap[e],f));
   if(val){cap[e]-=val;cap[e^1]+=val;return val}
  }
  return 0
 }
 for(;;){
  level.fill(-1);level[A]=0;q[0]=A;let count=1;
  for(let k=0;k<count;k++){
   let u=q[k];
   for(let e=head[u];e!==-1;e=next[e])if(cap[e]&&level[to[e]]===-1){
    level[to[e]]=level[u]+1;q[count++]=to[e]
   }
  }
  if(level[B]===-1)return Uint8Array.from(level.subarray(0,N),v=>v>=0?1:0);
  it.set(head);while(send(A,999999)){}
 }
}
function trace(zone){
 const edges=new Map(),W=n+1;
 function edge(a,b){if(!edges.has(a))edges.set(a,[]);edges.get(a).push(b)}
 for(let i=0;i<N;i++)if(zone[i]){
  const x=i%n,p=i+Math.floor(i/n);
  if(!zone[i-n])edge(p,p+1);
  if(x===n-1||!zone[i+1])edge(p+1,p+1+W);
  if(!zone[i+n])edge(p+1+W,p+W);
  if(x===0||!zone[i-1])edge(p+W,p)
 }
 const result=[];
 while(edges.size){
  let a=edges.keys().next().value,u=a,prev=-999,poly=[];
  do{
   const options=edges.get(u),b=options.pop();
   if(!options.length)edges.delete(u);
   if(b-u!==prev)poly.push(u%W,Math.floor(u/W));
   prev=b-u;u=b;
  }while(u!==a);
  if(poly.length>=6)result.push(poly.map(v=>Math.round(v*25000/n)/100))
 }
 return result
}
const singles=[];
let minGainPixels=Infinity,maxEdge=0;
let png,smallest=Infinity,worst;
const out=guides.map(([anchor,f,b],id)=>{
 const source='ink-studies/print-'+id+'.png';
 const individual=fs.existsSync(source);
 if(id%12===0)png=null;
 if(!individual&&!png)png=PNG.sync.read(fs.readFileSync('ink-studies/scene'+Math.floor(id/12)+'.png'));
 const image=individual?PNG.sync.read(fs.readFileSync(source)):png;
 const w=individual?image.width:image.width/3,h=individual?image.height:image.height/4;
 assert(w===h&&Number.isInteger(w),'Scene '+id+' must be square');
 if(individual){
  assert(w>=1200,'Use a new original at least 1200 px square for '+source);
  // Mirror the native renderer's excess-red gain rule. A bright neutral
  // paper pixel must never need the HDR channel to remain visible.
  let accents=0,edge=0;
  for(let i=0;i<w*h;i++){
   const j=4*i,r=image.data[j],g=image.data[j+1],b=image.data[j+2];
   if(r-Math.max(g,b)>=97)accents++;
   if(i<w||i>=w*(h-1)||i%w===0||i%w===w-1)edge=Math.max(edge,r,g,b)
  }
  minGainPixels=Math.min(minGainPixels,accents);
  maxEdge=Math.max(maxEdge,edge);
  assert(accents>100,'Missing saturated spot ink on '+source);
  if(edge>24)console.warn('Inspect edge',id,edge);
  singles.push(id);
 }
 const ox=individual?0:id%3*w,oy=individual?0:Math.floor(id%12/3)*h;
 // Only the tracing guide is sampled down. Render the original at full size.
 const ink=new Float32Array(N);
 for(let i=0;i<N;i++){
  const left=ox+Math.floor(i%n*w/n),right=ox+Math.floor((i%n+1)*w/n);
  const row=Math.floor(i/n),top=oy+Math.floor(row*h/n),bottom=oy+Math.floor((row+1)*h/n);
  let red=0;
  for(let y=top;y<bottom;y++)for(let x=left;x<right;x++)red+=image.data[4*(y*image.width+x)];
  ink[i]=red/(255*(right-left)*(bottom-top))
 }
 const fore=solve(mask(b),ink),back=solve(mask(f),ink,fore);
 // Check the supporting ink around the feet independently of the CSS transform.
 const [footX,footY]=perches[id].map(v=>Math.round(v*n/150));
 const support=[0,0,0];
 for(let row=footY-2;row<=footY+4;row++)for(let col=footX-6;col<=footX+6;col++){
  const i=row*n+col;
  support[fore[i]?2:back[i]?0:1]+=ink[i]
 }
 assert(support[anchor]>=1&&support[anchor]>=Math.max(...support)*.75,
  'Check foot support in '+id+' on plane '+anchor+' with ink '+support.map(v=>v.toFixed(1)));
 const counts=[0,0,0];
 for(let i=0;i<N;i++)counts[fore[i]?2:back[i]?0:1]+=ink[i];
 if(Math.min(...counts)<smallest){smallest=Math.min(...counts);worst=id}
 assert(Math.min(...counts)>18,'Empty plane in '+id);
 return [anchor,trace(back),trace(fore)];
});
console.log(out.length,'scenes, minimum ink coverage',Math.round(smallest),'at',worst);
if(singles.length)console.log(singles.length,'HD originals, minimum full gain pixels',minGainPixels,'brightest border channel',maxEdge);
let js=fs.readFileSync('landscapes.js','utf8');
js=js.replace(/const depthCuts=[\s\S]*?;\s*function layerDefs/,()=> 'const depthCuts='+JSON.stringify(out)+';\nfunction layerDefs');
js=js.replace(/const hdScenes=\[.*?\];/,()=> 'const hdScenes='+JSON.stringify(singles)+';');
fs.writeFileSync('landscapes.js',js);
const css=fs.readFileSync('dashboard.css','utf8').split('/* Individual high-resolution prints */')[0].trimEnd();
const rules=singles.map(id=>'.print.hd'+id+'{background-image:url(ink-studies/print-'+id+'.png);background-size:100% 100%}').join('\n');
fs.writeFileSync('dashboard.css',css+'\n/* Individual high-resolution prints */\n'+rules+'\n');

