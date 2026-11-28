// EXTERNAL, UNRUN SOURCE-ONLY PREVIEW. One minimal Canvas2D page per variant;
// no town startup, WebGL renderer, published runtime or product write.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {resolve,dirname,extname,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {createRequire} from 'node:module';
const here=dirname(fileURLToPath(import.meta.url)),root='/workspace/nj22az.github.io/johansson-town';
const {chromium}=createRequire(resolve(root,'package.json'))('playwright');
const sha=b=>createHash('sha256').update(b).digest('hex');
const manifestPath=resolve(here,'manifest.json'),manifestBytes=await readFile(manifestPath),manifest=JSON.parse(manifestBytes);
const productPaths=Object.keys(manifest).filter(p=>p!=='patchSha256');
const runId='atlas-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const out=resolve(process.env.SANDWICH_LABEL_OUT||resolve(here,runId));
assert.ok(out!==root&&!out.startsWith(root+'/'),'Diagnostic output must remain outside the product checkout');
await mkdir(out,{recursive:false});
const self=await readFile(fileURLToPath(import.meta.url)),patch=await readFile(resolve(here,'sandwich-flavour-words.patch'));
assert.equal(sha(patch),manifest.patchSha256,'Reviewed patch bytes');
const inputs=new Map(),overrides=new Map();
async function retain(path){if(!inputs.has(path)){const bytes=await readFile(path);inputs.set(path,{path,bytes,sha256:sha(bytes)});}return inputs.get(path).bytes;}
for(const p of productPaths){
 assert.equal(sha(await retain(resolve(root,p))),manifest[p].baseSha256,'Current product remains the reviewed base: '+p);
 for(const variant of ['baseline','candidate']){const path=resolve(here,variant,p),bytes=await retain(path);assert.equal(sha(bytes),manifest[p][variant==='baseline'?'baseSha256':'candidateSha256'],'Frozen override: '+path);overrides.set(variant+'/'+p,bytes);}
}
await retain(manifestPath);await retain(resolve(here,'sandwich-flavour-words.patch'));await retain(fileURLToPath(import.meta.url));
const report={runId,startedAt:new Date().toISOString(),mode:'External baseline/candidate runtime Canvas2D source preview',harnessSha256:sha(self),patchSha256:sha(patch),cases:[],errors:[],limits:['No product mutation, full town startup, WebGL, compiled-runtime verification, animation acceptance, hardware/performance claim or publication.','Crops are actual 256x128 atlas pixels; the comparison panel enlarges them 3x for reading.','Only the written flavour identity changes; the existing food-window artwork, hue turns and English ribbon remain.','No asynchronous painted-image loads are invoked by createLabelAtlas. A manual original-cell redraw exercises the real flavour repaint entry point.','Written-word assertions use actual fillText and ImageData-copy provenance, not OCR; inspect retained native PNGs for visual legibility.']};
let browser,server;const requestRecords=[];
async function save(){await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
const html='<!doctype html><html lang="en"><meta charset="utf-8"><link rel="icon" href="data:,"><title>Sandwich atlas source diagnostic</title><body style="margin:20px;background:#faf4e8;color:#203c44;font:16px sans-serif"><p>Canvas2D source diagnostic — no town runtime</p></body></html>';
try{
 server=createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://localhost'),parts=decodeURIComponent(url.pathname).split('/').filter(Boolean),variant=parts.shift();
  if(!['baseline','candidate'].includes(variant)){res.writeHead(404);res.end('Unknown diagnostic variant');return;}
  if(parts.length===0||parts.join('/')==='index.html'){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});res.end(html);return;}
  const key=parts.join('/'),path=resolve(root,key);if(!path.startsWith(root+'/'))throw Error('Outside product root');
  const body=overrides.get(variant+'/'+key)||await retain(path);requestRecords.push({variant,file:key,sha256:sha(body),override:overrides.has(variant+'/'+key)});
  res.writeHead(200,{'content-type':{'.js':'text/javascript','.mjs':'text/javascript','.json':'application/json'}[extname(path)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
 }catch(e){report.errors.push('Server: '+String(e));res.writeHead(500);res.end('Diagnostic server failure');}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,executablePath:process.env.TOWN_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
 const cropData={};
 for(const variant of ['baseline','candidate']){
  const context=await browser.newContext({viewport:{width:1680,height:1320},deviceScaleFactor:1}),page=await context.newPage();page.setDefaultTimeout(60000);
  page.on('pageerror',e=>report.errors.push(variant+' page: '+String(e)));page.on('console',m=>{if(m.type()==='error')report.errors.push(variant+' console: '+m.text());});
  page.on('requestfailed',r=>report.errors.push(variant+' request: '+r.url()+' '+r.failure()?.errorText));page.on('response',r=>{if(r.status()>=400)report.errors.push(variant+' HTTP '+r.status()+' '+r.url());});
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  try{
   await page.goto(origin+'/'+variant+'/');
   const result=await page.evaluate(async variant=>{
    await document.fonts.load('bold 14px "Noto Sans CJK JP"','たまごサンド ふんわり玉子 ハムサンド ハム入り ツナサンド ツナ入り');await document.fonts.ready;
    const mod=await import('./src/world/interiors/store-advertising.js'),fresh=await import('./src/commerce/fresh-labels.js'),{PRODUCT_BY_ID}=await import('./src/commerce/products-data.js');
    const {createLabelAtlas,paintFlavourCell,cellOrigin,packagingSlot,flavourShift,ATLAS_COLS,ATLAS_ROWS,ATLAS_SPAN}=mod;
    // Track actual text draws AND their ImageData copies. The old flavour cells
    // inherit Japanese pixels from the base without another fillText call. This is
    // draw/copy provenance, not OCR; the retained PNGs remain the visual evidence.
    const words=[],prototype=CanvasRenderingContext2D.prototype,original=prototype.fillText,originalGet=prototype.getImageData,originalPut=prototype.putImageData,imageWords=new WeakMap(),contextIds=new WeakMap();let nextContext=0,fillTextCalls=0;
    const contextId=ctx=>{if(!contextIds.has(ctx))contextIds.set(ctx,++nextContext);return contextIds.get(ctx);};
    prototype.fillText=function(...args){const at=new DOMPoint(args[1],args[2]).matrixTransform(this.getTransform());fillTextCalls++;words.push({context:contextId(this),via:'fillText',text:String(args[0]),x:at.x,y:at.y,font:this.font,maxWidth:args[3]??null});return Reflect.apply(original,this,args);};
    prototype.getImageData=function(...args){const data=Reflect.apply(originalGet,this,args),[x,y,w,h]=args,id=contextId(this);imageWords.set(data,words.filter(v=>v.context===id&&v.x>=x&&v.x<x+w&&v.y>=y&&v.y<y+h).map(v=>({...v,x:v.x-x,y:v.y-y})));return data;};
    prototype.putImageData=function(...args){const result=Reflect.apply(originalPut,this,args),[data,x,y]=args;for(const v of imageWords.get(data)||[])words.push({...v,context:contextId(this),via:'putImageData',x:v.x+x,y:v.y+y});return result;};
    let atlas;try{atlas=createLabelAtlas();}finally{prototype.fillText=original;prototype.getImageData=originalGet;prototype.putImageData=originalPut;}
    const ctx=atlas.getContext('2d',{willReadFrequently:true}),TW=atlas.width/ATLAS_SPAN,TH=atlas.height/ATLAS_ROWS,sandwich=PRODUCT_BY_ID.sandwich;
    const digest=async bytes=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(v=>v.toString(16).padStart(2,'0')).join('');
    const rect=(cell,right)=>{const [x,y]=cellOrigin(cell,right);return {x,y,width:TW,height:TH};};
    const mappings={dimensions:[atlas.width,atlas.height],ATLAS_COLS,ATLAS_ROWS,ATLAS_SPAN,base:{cell:packagingSlot('sandwich'),rect:rect(packagingSlot('sandwich'),false)},flavours:sandwich.cells.flavours.map((f,i)=>({...f,rect:rect(f.cell,true),uvShift:flavourShift('sandwich',i+1)}))};
    const variants=[{key:'original',cell:packagingSlot('sandwich'),right:false},...sandwich.cells.flavours.map(f=>({key:f.name,cell:f.cell,right:true}))],crops={};
    for(const v of variants){const r=rect(v.cell,v.right),canvas=document.createElement('canvas');canvas.width=TW;canvas.height=TH;canvas.getContext('2d').drawImage(atlas,r.x,r.y,TW,TH,0,0,TW,TH);crops[v.key]={png:canvas.toDataURL('image/png'),sha256:await digest(canvas.getContext('2d').getImageData(0,0,TW,TH).data),words:words.filter(w=>w.x>=r.x&&w.x<r.x+TW&&w.y>=r.y&&w.y<r.y+TH)};}
    const others=ctx.getImageData(0,0,atlas.width,atlas.height);for(const f of sandwich.cells.flavours){const r=rect(f.cell,true);for(let y=r.y;y<r.y+TH;y++)others.data.fill(0,(y*atlas.width+r.x)*4,(y*atlas.width+r.x+TW)*4);}
    const unchangedRegionSha256=await digest(others.data),repaints=[];
    for(const f of sandwich.cells.flavours){const from=cellOrigin(packagingSlot('sandwich')),to=cellOrigin(f.cell,true),hash=async()=>digest(ctx.getImageData(...to,TW,TH).data),initial=await hash();
     ctx.save();try{ctx.translate(...from);fresh.drawFreshLabel(ctx,'sandwich',TW,TH);}finally{ctx.restore();}
     if(!paintFlavourCell(ctx,from,to,{id:'sandwich',...f}))throw Error('Real flavour repaint failed');const afterBaseRedraw=await hash();
     if(!paintFlavourCell(ctx,from,to,{id:'sandwich',...f}))throw Error('Repeated real flavour repaint failed');repaints.push({name:f.name,initial,afterBaseRedraw,afterRepeat:await hash()});
    }
    const control=PRODUCT_BY_ID.tea,controlFlavour=control.cells.flavours[0],from=cellOrigin(packagingSlot(control.id)),to=cellOrigin(controlFlavour.cell,true),beforeControl=await digest(ctx.getImageData(...to,TW,TH).data);
    if(!paintFlavourCell(ctx,from,to,{id:control.id,...controlFlavour}))throw Error('Real non-sandwich repaint failed');const nonSandwich={id:control.id,flavour:controlFlavour,from,to,before:beforeControl,after:await digest(ctx.getImageData(...to,TW,TH).data)};
    const unknownCanvas=document.createElement('canvas');unknownCanvas.width=1024;unknownCanvas.height=512;const unknownCtx=unknownCanvas.getContext('2d'),unknownWords=[],fill=unknownCtx.fillText;
    unknownCtx.fillText=function(...args){unknownWords.push(String(args[0]));return Reflect.apply(fill,this,args);};fresh.drawFreshLabel(unknownCtx,'sandwich',1024,512,'toString');
    return {variant,mappings,crops,unchangedRegionSha256,repaints,nonSandwich,unknownWords,observerRestored:prototype.fillText===original&&prototype.getImageData===originalGet&&prototype.putImageData===originalPut,actualFillTextCalls:fillTextCalls,textProvenanceRecords:words.length,atlas:atlas.toDataURL('image/png')};
   },variant);
   const png=data=>Buffer.from(data.slice(data.indexOf(',')+1),'base64');cropData[variant]={};
   await writeFile(resolve(out,variant+'-full-atlas.png'),png(result.atlas));delete result.atlas;
   for(const [name,crop]of Object.entries(result.crops)){const safe=name.toLowerCase();await writeFile(resolve(out,variant+'-'+safe+'-native-256x128.png'),png(crop.png));cropData[variant][name]=crop.png;delete crop.png;}
   report.cases.push(result);await save();
  }finally{await context.close();}
 }
 const [before,after]=report.cases;
 assert.equal(before.observerRestored,true);assert.equal(after.observerRestored,true);
 assert.deepEqual(after.mappings,before.mappings,'Exact cells/UV shifts/dimensions stay unchanged');assert.equal(after.mappings.base.cell,33);assert.deepEqual(after.mappings.flavours.map(f=>[f.name,f.cell]),[['Ham',40],['Tuna',41]]);
 const list=(item,name)=>item.crops[name].words.map(w=>w.text),egg=['たまごサンド','ふんわり玉子'];
 for(const item of report.cases){for(const w of egg)assert.ok(list(item,'original').includes(w),'Original egg claim remains');for(const name of ['original','Ham','Tuna'])for(const w of ['KOMUGI','¥230'])assert.ok(list(item,name).includes(w),'Brand and price remain');for(const r of item.repaints)assert.equal(r.initial,r.afterBaseRedraw,'Repaint after base redraw: '+r.name);for(const r of item.repaints)assert.equal(r.initial,r.afterRepeat,'Repeated repaint: '+r.name);assert.equal(item.nonSandwich.before,item.nonSandwich.after);}
 for(const [name,title,subtitle]of [['Ham','ハムサンド','ハム入り'],['Tuna','ツナサンド','ツナ入り']]){const old=list(before,name),now=list(after,name);for(const w of egg){assert.ok(old.includes(w),'Negative control exposes original egg wording');assert.ok(!now.includes(w),'Candidate removes incorrect egg wording');}assert.ok(now.includes(title)&&now.includes(subtitle)&&now.includes(name),'Actual Japanese and English flavour words');}
 assert.ok(after.unknownWords.includes('サンドイッチ')&&after.unknownWords.includes('toString'));assert.ok(!after.unknownWords.includes('undefined'));for(const w of egg)assert.ok(!after.unknownWords.includes(w),'Inherited dictionary name never claims egg');
 assert.equal(after.crops.original.sha256,before.crops.original.sha256,'Original pixels unchanged');assert.equal(after.unchangedRegionSha256,before.unchangedRegionSha256,'Every pixel outside the two sandwich variants unchanged');assert.deepEqual(after.nonSandwich,before.nonSandwich,'Actual tea variant is an unchanged equality control');
 const panel=await browser.newPage({viewport:{width:1640,height:1320},deviceScaleFactor:1});
 try{await panel.setContent('<!doctype html><meta charset="utf-8"><title>Actual sandwich atlas comparison</title><style>body{margin:16px;background:#faf4e8;color:#203c44;font:18px sans-serif}main{display:grid;grid-template-columns:768px 768px;gap:10px 20px}h1{font-size:24px;margin:0 0 10px}h2{font-size:20px;margin:0 0 6px}figure{margin:0}figcaption{font-size:16px;margin:3px 0}img{display:block;width:768px;height:384px;image-rendering:auto}</style><h1>Actual 256×128 atlas crops, enlarged 3× for reading</h1><main id="grid"></main>');await panel.evaluate(data=>{const grid=document.querySelector('#grid');for(const label of ['Baseline: existing egg wording','Candidate: truthful flavour wording']){const h=document.createElement('h2');h.textContent=label;grid.append(h);}for(const key of ['original','Ham','Tuna'])for(const variant of ['baseline','candidate']){const figure=document.createElement('figure'),caption=document.createElement('figcaption'),img=document.createElement('img');caption.textContent=key+' — '+variant;img.src=data[variant][key];figure.append(caption,img);grid.append(figure);}},cropData);await panel.evaluate(()=>Promise.all([...document.images].map(img=>img.decode())));await panel.screenshot({path:resolve(out,'comparison-readable-3x.png'),fullPage:true});}finally{await panel.close();}
 report.checksPassed=true;
}catch(e){report.failure=e.stack||String(e);process.exitCode=1;}
finally{
 if(browser)await browser.close();if(server)await new Promise(r=>server.close(r));
 report.requests=requestRecords;report.inputs=[];report.inputsStable=true;
 for(const input of inputs.values()){const finalSha256=sha(await readFile(input.path));report.inputs.push({path:input.path,bytes:input.bytes.length,sha256:input.sha256,finalSha256});if(input.sha256!==finalSha256)report.inputsStable=false;}
 report.harnessStable=sha(await readFile(fileURLToPath(import.meta.url)))===sha(self);report.manifestStable=sha(await readFile(manifestPath))===sha(manifestBytes);report.finishedAt=new Date().toISOString();report.passed=!!report.checksPassed&&report.inputsStable&&report.harnessStable&&report.manifestStable&&report.errors.length===0;
 if(!report.passed)process.exitCode=1;await save();console.log(JSON.stringify({out,passed:report.passed,inputsStable:report.inputsStable,visualInspectionRequired:true,failure:report.failure||null}));
}
