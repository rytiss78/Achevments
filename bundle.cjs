const fs=require('fs'),vm=require('vm');
const read=f=>fs.readFileSync(f,'utf8').replace(/^\uFEFF/,'');
const inline=(file,type)=>'data:'+type+';base64,'+fs.readFileSync(file).toString('base64');
const css=read('dashboard.css');
const licenses=['print','slab'].map(s=>read('ink-studies/'+s+'-license.txt')).join('\n');
let html=read('Adventure.html').replace('<link rel="stylesheet" href="dashboard.css">',()=>'<!--STYLES--><!--\n'+licenses+'\n-->');
const scripts=[];
html=html.replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>{
 const script=read(file).replace(/sounds\/[\w.-]+\.wav/g,f=>inline(f,'audio/wav'));
 if(/<\/script/i.test(script))throw Error(file);
 scripts.push(script);
 return '<script>'+script+'</script>';
});
if(scripts.length!==6||/script src=|link rel="stylesheet"/.test(html))throw Error('Missing local asset');
new vm.Script(scripts.join('\n'));
// Embed one print at a time. Avoid multiple full-size Unicode copies of
// the artwork when replacing script tags in the portable file.
const parts=html.split('<!--STYLES-->');
if(parts.length!==2)throw Error('Missing stylesheet');
const target='Achevments.html',temp=target+'.building';
const out=fs.openSync(temp,'w');
try{
 fs.writeFileSync(out,parts[0]+'<style>');
 for(const line of css.split('\n')){
  const sheet=line.match(/^\.sheet(\d+)\{/);
  if(sheet&&Array.from({length:12},(_,i)=>Number(sheet[1])*12+i).every(i=>css.includes('.print.hd'+i+'{')))continue;
  if(line.startsWith('.print.hd'))fs.writeFileSync(out,'</style><style>');
  fs.writeFileSync(out,line.replace(/url\(([\w./-]+\.(woff2|png))\)/g,(_,f,ext)=>'url("'+inline(f,ext==='png'?'image/png':'font/woff2')+'")')+'\n');
 }
 fs.writeFileSync(out,'</style>'+parts[1]);
}finally{fs.closeSync(out)}
fs.renameSync(temp,target);
fs.copyFileSync(target,'Night-Arcade.html');
console.log('Portable build verified',fs.statSync(target).size);
