// Use a confirmed GitHub origin and an optional verified funding page.
const fs=require('node:fs'),cp=require('node:child_process');
const origin=cp.execFileSync('git',['remote','get-url','origin'],{encoding:'utf8'}).trim();
const match=origin.match(/^(?:https:\/\/github\.com\/|git@github\.com:)([\w-]+\/[\w.-]+?)(?:\.git)?$/);
if(!match)throw Error('Use a GitHub origin without embedded credentials.');
const url='https://github.com/'+match[1];
const funding=process.argv[2];
if(funding){
 const u=new URL(funding);
 if(u.protocol!=='https:'||u.username||u.password||u.search||u.hash||!/^https:\/\/[\w.-]+\/[\w./-]+$/.test(funding))
  throw Error('Provide a public HTTPS funding page with no credentials or tracking parameters.');
 fs.mkdirSync('.github',{recursive:true});
 const owner=match[1].split('/')[0];
 const native=funding==='https://github.com/sponsors/'+owner;
 fs.writeFileSync('.github/FUNDING.yml',native?'github: '+owner+'\n':'custom: ['+JSON.stringify(funding)+']\n');
 const readme=fs.readFileSync('README.md','utf8');
 fs.writeFileSync('README.md',readme.replace(/## Donate\n[\s\S]*$/,()=> '## Donate\n\n[Support development]('+funding+'). Donations are optional. All features remain free.\n'));
}
const source=fs.readFileSync('features.js','utf8');
fs.writeFileSync('features.js',source.replace(/^const repository='[^']*';/,"const repository='"+url+"';"));
console.log('Configured',url);
