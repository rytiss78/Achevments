// Run from the project root. Every ID gets a row, including those with no flags.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const rows=vm.runInNewContext(fs.readFileSync('catalogue.js','utf8')+';catalogue');
const labels=['','Easy','Medium','Hard','Epic'];
const tokens=s=>new Set(s.toLowerCase().replace(/['’]s/g,'').match(/[a-z0-9]+/g).filter(w=>!('a an of how the to for from your with that you and on at by in this into it one or own my as using'.split(' ').includes(w))).map(w=>w.replace(/(ing|ed|s)$/,'')));
const sets=rows.map(r=>tokens(r[3])),matches=sets.map(()=>[]),seen=new Set(),counts=[0,0,0,0,0];
for(let i=0;i<rows.length;i++){
 const [,d,,rule]=rows[i],key=rule.toLowerCase().replace(/[^a-z0-9]/g,'');
 assert(labels[d]&&rule.trim()&&!seen.has(key),rule);seen.add(key);counts[d]++;
 for(let j=0;j<i;j++){
  const a=sets[i],b=sets[j];if(Math.min(a.size,b.size)*2<Math.max(a.size,b.size))continue;
  let common=0;for(const w of a)if(b.has(w))common++;
  if(common>=2&&2*common/(a.size+b.size)>=.76){matches[i].push(j+1);matches[j].push(i+1)}
 }
}
const report=rows.map(([cat,d,title,rule],i)=>{
 const flags=[];
 if(matches[i].length)flags.push('Similar to '+matches[i].join(', '));
 if(d===1&&/\b(year|monthly|marathon|season|consecutive|certificate|qualification)\b/i.test(rule))flags.push('Check effort');
 if(d>=3&&/\b(one minute|five minutes|name one|choose one|list three|write down one|try once)\b/i.test(rule))flags.push('Check scope');
 if(sets[i].size<=2||/^(Improve|Get better|Be more|Practise regularly)\b/i.test(rule))flags.push('Check specificity');
 return [i+1,cat,labels[d],title,rule,flags.join(' / ')||'-'].join('\t')
});
fs.writeFileSync('catalogue-audit.tsv',['ID\tCategory\tRating\tTitle\tCompletion rule\tReview flags',...report].join('\n')+'\n');
console.log(rows.length,'unique rules',counts.slice(1));
for(const [i,s] of report.entries())if(!s.endsWith('\t-'))console.log(i,s.split('\t').slice(-2).join(' '))
