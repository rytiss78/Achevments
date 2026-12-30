// Package the same atlas frames used by dragon.js as static launcher resources.
const fs=require('node:fs'),path=require('node:path'),{PNG}=require('pngjs');
const read=p=>fs.readFileSync(path.join(__dirname,p));
const write=(p,data)=>fs.writeFileSync(path.join(__dirname,p),data);
const filter='<intent-filter><action android:name="android.intent.action.MAIN"/><category android:name="android.intent.category.LAUNCHER"/></intent-filter>';
let aliases='';
for(const [group,sheet] of ['young','elder'].entries()){
 const src=PNG.sync.read(read('../ink-studies/'+sheet+'-copper.png'));
 for(let cell=0;cell<16;cell++){
  const stage=16*group+cell,icon='form_'+stage;
  const edge=x=>Math.round(x*src.width/4);
  const col=cell%4,row=Math.floor(cell/4);
  const x=edge(col),y=edge(row),width=edge(col+1)-x,height=edge(row+1)-y;
  let radius=0;
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
   if(src.data[4*((y+j)*src.width+x+i)+3]>40)
    radius=Math.max(radius,Math.hypot(i-width/2,j-height/2));
  }
  if(radius<60)throw Error('Missing dragon '+stage);
  // Keep the entire silhouette in the adaptive icon safe circle.
  const size=Math.max(width,height,Math.ceil((radius+2)*108/33));
  const frame=new PNG({width:size,height:size});
  frame.data.fill(0);
  PNG.bitblt(src,frame,x,y,width,height,Math.floor((size-width)/2),Math.floor((size-height)/2));
  write('res/drawable-nodpi/'+icon+'.png',PNG.sync.write(frame));
  write('res/mipmap-anydpi-v26/'+icon+'.xml',
   '<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android"><background android:drawable="@android:color/black"/><foreground android:drawable="@drawable/'+icon+'"/></adaptive-icon>\n');
  aliases+='  <activity-alias android:name=".Dragon'+stage+'" android:targetActivity=".MainActivity" android:exported="true" android:enabled="'+(stage===0)+'" android:icon="@mipmap/'+icon+'">\n   '+filter+'\n  </activity-alias>\n';
 }
}
const manifest=read('AndroidManifest.xml').toString();
const block=/  <!-- Dragon launchers -->[\s\S]*?  <!-- End launchers -->/;
if(!block.test(manifest))throw Error('Missing launcher markers');
write('AndroidManifest.xml',manifest.replace(block,'  <!-- Dragon launchers -->\n'+aliases+'  <!-- End launchers -->'));
console.log('32 adaptive launcher resources');
