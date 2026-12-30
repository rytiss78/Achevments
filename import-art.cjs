// Batch import. Only --apply touches catalogue art. Source PNG bytes are never edited.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),vm=require('node:vm');
const assert=require('node:assert/strict'),{PNG}=require('pngjs');
const source=path.resolve(process.argv[2]||'art.example.json'),apply=process.argv.includes('--apply');
process.chdir(__dirname);
const read=file=>fs.readFileSync(file,'utf8').replace(/^\uFEFF/,'');
const specs=JSON.parse(read(source)),guides=JSON.parse(read('depth-guides.json'));
assert(Array.isArray(specs)&&specs.length,'Expected an array of artwork specifications');
const stage=fs.mkdtempSync(path.join(fs.mkdirSync('.art-preview',{recursive:true})||path.resolve('.art-preview'),'run-'));
console.log('Preview directory',stage);
const dest=f=>path.join(stage,f),start=guides.length,used=new Set();
const rows=vm.runInNewContext(read('catalogue.js')+';catalogue');
const files=['landscapes.js','dashboard.css','depth-guides.json'];
const originals=files.map(f=>fs.readFileSync(f));
let js=read('landscapes.js');
const mapping=js.match(/const newPrints=(\{[^;]+\});/)[1];
const overrides=vm.runInNewContext('('+mapping+')');
fs.mkdirSync(dest('ink-studies'));
for(const f of fs.readdirSync('ink-studies').filter(f=>/^(print-\d+|young-copper|elder-copper)\.png$|woff2$/.test(f)))fs.copyFileSync('ink-studies/'+f,dest('ink-studies/'+f));
for(const f of ['dashboard.css','dashboard.js','Adventure.html','catalogue.js','dragon.js','features.js','backup.js','discovery.js','forms.js','Woodcut-final.png','depth-build.cjs','check.cjs','android/AndroidManifest.xml']){
 fs.mkdirSync(path.dirname(dest(f)),{recursive:true});fs.copyFileSync(f,dest(f))
}
fs.cpSync('android/res',dest('android/res'),{recursive:true});
function polygon(value){
 assert(typeof value==='string');
 for(const part of value.split('/')){
  const coords=part.trim().split(/\s+/);
  assert(coords.length>=6&&coords.length%2===0&&coords.every(n=>/^\d+$/.test(n)&&+n<=250),'Expected polygon coordinates 0–250')
 }
 return value
}
for(const spec of specs){
 const {file,achievements,accent,foot,plane,far,near}=spec,id=guides.length;
 assert(Array.isArray(achievements)&&achievements.length);
 for(const number of achievements){
  assert(Number.isInteger(number)&&rows[number-1]&&!used.has(number),'Unknown or repeated catalogue number '+number);
  overrides[number-1]=id;used.add(number)
 }
 assert(Number.isInteger(accent)&&accent>=0&&accent<8);
 assert([0,1,2].includes(plane));
 assert(Array.isArray(foot)&&foot.length===3&&foot.every(Number.isFinite));
 const [x,y,size]=foot;
 assert(x>20&&x<130&&y>65&&y<140&&size>0&&size<=1,'Foot must be inside the 150-unit proof');
 const data=fs.readFileSync(path.resolve(path.dirname(source),file));
 const width=data.readUInt32BE(16);
 assert(width===data.readUInt32BE(20)&&width>=1200&&width<=4096,'Square PNG required, 1200–4096 px');
 const png=PNG.sync.read(data);
 let ink=0;
 for(let p=0;p<width*width;p++){
  const k=p*4,[r,g,b,a]=[png.data[k],png.data[k+1],png.data[k+2],png.data[k+3]];
  assert(a===255,'Use opaque OLED black, not transparency');
  if(p<width||p>=width*(width-1)||p%width===0||p%width===width-1)assert(Math.max(r,g,b)<=24,'Bright outer edge');
  if(r-Math.max(g,b)>=97)ink++;
 }
 assert(ink>100,'Use saturated red as the source accent');
 assert(!fs.existsSync('ink-studies/print-'+id+'.png'),'Refusing to overwrite an existing original');
 fs.writeFileSync(dest('ink-studies/print-'+id+'.png'),data);
 guides.push([plane,polygon(far),polygon(near)]);
 for(const [name,value] of [['spots',accent],['perches',foot]]){
  js=js.replace(new RegExp('(const '+name+'=\\[[\\s\\S]*?)(\\n\\];)'),(_,head,tail)=>head+'\n ,'+JSON.stringify(value)+tail)
 }
}
js=js.replace('const newPrints='+mapping+';','const newPrints='+JSON.stringify(overrides)+';');
fs.writeFileSync(dest('landscapes.js'),js);fs.writeFileSync(dest('depth-guides.json'),JSON.stringify(guides,null,1)+'\n');
for(const cmd of ['depth-build.cjs','check.cjs'])cp.execFileSync(process.execPath,[cmd],{cwd:stage,stdio:'inherit'});
// The generated review file is local to the staging directory and never packaged.
const review=read('Adventure.html').replace('</html>',String.raw`<script>
 page=3;document.documentElement.dataset.page=3;document.querySelector('main').hidden=true;document.querySelector('nav').hidden=true;document.querySelector('#view').innerHTML='';
 const root=document.createElement('section');root.style='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));max-width:950px;margin:auto';document.body.append(root);
 for(const i of ${JSON.stringify(specs.map(s=>s.achievements[0]-1))})for(const form of [0,31])for(const direction of [-1,1]){
  const el=document.createElement('section');el.innerHTML='<p>'+heading(i)+' · '+(direction<0?'Left':'Right')+'</p>'+scene(i,true,form);
  const v=el.querySelector('.vista');v.style.margin='0';v.style.setProperty('--dx',direction*2.2+'%');v.style.setProperty('--dy',direction*1.6+'%');root.append(el)
 }
</script></html>`);
fs.writeFileSync(dest('review.html'),review);
console.log('Inspect both directions and dragon sizes:',dest('review.html'));
if(apply){
 const added=[];
 try{
  for(let n=start;n<guides.length;n++){
   const f='ink-studies/print-'+n+'.png';
   fs.copyFileSync(dest(f),f,fs.constants.COPYFILE_EXCL);added.push(f)
  }
  files.forEach(f=>fs.copyFileSync(dest(f),f));
 }catch(e){
  files.forEach((f,i)=>fs.writeFileSync(f,originals[i]));
  for(const f of added)fs.unlinkSync(f);
  throw e
 }
 console.log('Applied. Rebuild and run the rendering checks before packaging.')
}else console.log('Dry run. Live app untouched.')
