const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
(async()=>{
 const browser=await chromium.launch({executablePath:'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',headless:true});
 try {
  const page=await browser.newPage({offline:true}),errors=[];
  page.on('pageerror',e=>errors.push(e.message.slice(0,120)));
  await page.goto(pathToFileURL(process.argv[2]).href);
  assert.deepEqual(errors,[]);
  const frames=await page.locator('body>section .vista').evaluateAll(nodes=>nodes.map(v=>Array.from(v.querySelectorAll('.plane'),p=>getComputedStyle(p).transform)));
  assert(frames.length>0&&frames.length%4===0);
  frames.forEach((f,i)=>{
   assert.equal(f.length,3);
   assert.equal(new Set(f).size,3);
   if(i%2) f.forEach((t,k)=>assert.notEqual(t,frames[i-1][k]));
  });
  console.log(frames.length,'preview frames passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,400));process.exitCode=1});
