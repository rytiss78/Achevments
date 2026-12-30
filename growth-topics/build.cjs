// Keep source groups and their lines in order. Existing IDs are stored on phones.
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
process.chdir(__dirname+'/..');
const read=p=>fs.readFileSync(p,'utf8').replace(/^\uFEFF/,'');
const topics=['Marriage and partnership','Parenting','Friendship','Kindness and integrity','Emotional intelligence','Everyday life skills','Discipline and habits','Communication','Learning techniques','Confidence and courage'];
const quota=[100,100,75,100,100,150,100,100,75,100];
const labels=['','Easy','Medium','Hard','Epic'];
const seeds=read('Personal-growth.md').split(/\r?\n/).filter(s=>/^\| .*? \| (Easy|Medium|Hard) \|/.test(s));
assert.equal(seeds.length,60);
const art=[29,43,28,17,15,29,34,23,36,17,16,18,24,16,17,29,17,18,20,46,36,39,27,37,30,43,36,27,43,46,39,27,31,6,27,37,39,20,31,40,39,31,38,19,6,39,43,36,16,29,23,46,17,31,1,6,15,46,16,27];
const ratings=JSON.parse(read("growth-topics/ratings.json"));
const adds=topics.map(()=>[]);
seeds.forEach((s,i)=>{
 const [,title,d,rule]=s.split('|').map(v=>v.trim().replaceAll('**',''));
 const t=[5,8,3,0,7,6][Math.floor(i/10)];
 adds[t].push([topics[t],labels.indexOf(d),title,rule.replace(/\.$/,''),art[i]]);
});
const source=read('catalogue.js'),marker='// Personal growth additions';
const old=vm.runInNewContext(source+';catalogue');
const head=source.split(marker)[0].trimEnd().replace(/\s*\];$/,'').replace(/,$/,'');
let doc='## Personal growth · 1,121–2,120\n\n[Research and examples](Personal-growth.md)\n\n';
let next=1120;
topics.forEach((name,t)=>{
 const groups=read('growth-topics/'+t+'.txt').trim().split(/\r?\n/);
 for(const line of groups){
  const [meta,...tasks]=line.split('|'),[focus,image]=meta.split('@');
  assert.equal(tasks.length,t===2?15:t===8?13:10,focus);
  tasks.forEach((action,i)=>{
   const pos=i/tasks.length;
   const d=pos<.3?1:pos<.7?2:i===tasks.length-1&&[1,2,3,5,6,7,8,9].includes(t)?4:3;
   adds[t].push([name,d,focus,action,+image]);
  });
 }
 assert.equal(adds[t].length,quota[t]);
 adds[t].forEach((row,k)=>{if(ratings[next+k])row[1]=ratings[next+k]});
 doc+='### '+name+(t<2?' (opt-in)':'')+'\n\n| ID | Difficulty | Focus | Earn when you complete this action |\n|---|---|---|---|\n';
 for(const [,d,title,rule,img] of adds[t]){
  assert(labels[d]&&title&&rule&&!/[<>&]/.test(rule)&&Number.isInteger(img)&&img>=0&&img<48,rule);
  doc+='| '+(++next)+' | '+labels[d]+' | '+title+' | '+rule+' |\n';
 }
 doc+='\n';
});
const daily=[['Personal projects',1,'A quiet chapter','Read a book for ten minutes',16],['Personal projects',1,'A page of my own','Write a journal entry',17]];
doc+='### Optional daily activities\n\n'+daily.map((r,n)=>(2121+n)+'. '+r[3]).join('\n')+'\n\n';
const output=head+',\n'+marker+'\n'+adds.flat().concat(daily).map(r=>JSON.stringify(r)).join(',\n')+'\n];\n';
const rows=vm.runInNewContext(output+';catalogue');
assert.equal(rows.length,2122);
assert.equal(JSON.stringify(old.slice(0,1120)),JSON.stringify(rows.slice(0,1120)));
const actions=new Set();
for(const r of rows){
 const norm=r[3].toLowerCase().replace(/[^a-z0-9]/g,'');
 assert(!actions.has(norm),r[3]);actions.add(norm);
}
const original=read('Achievements.md').replace(/## Personal growth · 1,121–2,120[\s\S]*?(?=## What goes on Today)/,'');
fs.writeFileSync('Achievements.md',original.replace(/# Achevments · [\d,]+ achievements/,'# Achevments · 2,122 achievements').replace('## What goes on Today',()=>doc+'## What goes on Today'));
fs.writeFileSync('catalogue.js',output);
console.log(rows.length,'unique actions, original 1120 preserved');
