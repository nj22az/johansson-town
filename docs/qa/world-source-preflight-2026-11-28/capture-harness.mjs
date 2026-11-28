import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import pngjs from '/workspace/nj22az.github.io/johansson-town/node_modules/pngjs/lib/png.js';
import {createFerryLookServer,launchFerryLookBrowser,captureFerrySourceIdentity} from '/workspace/nj22az.github.io/johansson-town/tools/ferry-look-support.mjs';
const {PNG}=pngjs,runId='world-source-preflight-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const out='/workspace/johansson-checks/'+runId;await mkdir(out,{recursive:true});
const hash=b=>createHash('sha256').update(b).digest('hex');
const report={runId,startedAt:new Date().toISOString(),scope:'Full World source modules: title, ordinary gameplay and actual animal-card raster visibility',limits:'Unpublished source preflight; unfinished ferry/drink candidates are not approved by these captures. SwiftShader, not physical-device performance. Posed animal views are separate from ordinary gameplay.',sourceIdentity:await captureFerrySourceIdentity({source:true}),scenarios:[]};
const server=await createFerryLookServer({source:true});let browser;
function difference(a,b){
 const A=PNG.sync.read(a),B=PNG.sync.read(b);assert.equal(A.width,B.width);assert.equal(A.height,B.height);let pixels=0,energy=0,x0=A.width,y0=A.height,x1=-1,y1=-1;
 for(let i=0;i<A.data.length;i+=4){let d=0;for(let c=0;c<3;c++)d+=Math.abs(A.data[i+c]-B.data[i+c]);energy+=d;if(d>9){const p=i/4,x=p%A.width,y=Math.floor(p/A.width);pixels++;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);}}
 return {pixels,absoluteRgbDifference:energy,bbox:pixels?[x0,y0,x1,y1]:null,width:A.width,height:A.height};
}
try{
 browser=await launchFerryLookBrowser();
 for(const [mode,viewport]of [['desktop',{width:1280,height:800}],['mobile',{width:390,height:844}]]){
  const entry={mode,viewport,errors:[],network:[],shots:[],animalPairs:[]};report.scenarios.push(entry);const dir=out+'/'+mode;await mkdir(dir,{recursive:true});
  const context=await browser.newContext({viewport,deviceScaleFactor:1,isMobile:mode==='mobile',hasTouch:mode==='mobile',serviceWorkers:'block'});
  try{
   await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'08:00',speed:1}));Element.prototype.requestFullscreen=async()=>{};});
   const page=await context.newPage();page.setDefaultTimeout(240000);page.on('pageerror',e=>entry.errors.push(e.stack||e.message));
   page.on('response',r=>{if(r.status()>=400)entry.network.push({url:r.url(),status:r.status()});});page.on('requestfailed',r=>entry.network.push({url:r.url(),failure:r.failure()}));
   page.on('console',m=>{if(m.type()==='error')entry.errors.push({text:m.text(),location:m.location()});});
   const started=Date.now();await page.goto(server.url+'?audit&visual-audit');await page.locator('#enter:not([disabled])').waitFor();await page.evaluate(()=>document.fonts.ready);
   await page.screenshot({path:dir+'/title.png'});entry.shots.push({file:'title.png',state:'actual ready title',camera:'title'});
   entry.title=await page.evaluate(()=>({width:innerWidth,documentWidth:document.documentElement.scrollWidth,font:getComputedStyle(document.querySelector('#enter')).fontFamily,logos:[...document.querySelectorAll('img[alt="Johansson Animation Studios"]')].map(i=>({src:i.getAttribute('src'),complete:i.complete,width:i.naturalWidth})),button:(()=>{const r=document.querySelector('#enter').getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};})()}));
   assert.ok(entry.title.logos.every(i=>i.complete&&i.width>0),'actual studio logos loaded');assert.ok(entry.title.documentWidth<=viewport.width+1,'title has no horizontal document overflow');
   await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);entry.enterToPlayWallMilliseconds=Date.now()-started;
   entry.initial=await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;return {ink:window.__JOHANSSON_LOOK__.state.kikkou,player:a.player,renderer:a.renderInfo,minutes:JSON.parse(window.render_game_to_text()).minutes};});assert.equal(entry.initial.ink,true);
   await page.screenshot({path:dir+'/ordinary-gameplay.png'});entry.shots.push({file:'ordinary-gameplay.png',state:'active ordinary gameplay after Start click',camera:'ordinary gameplay'});
   entry.animals=await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.frozen=true;a.renderFrozen=false;a.setTime(480,{rain:0});a.step(50);return {tama:{state:a.world.tama.state,position:a.world.tama.cat.root.position.toArray(),card:a.world.tama.sprite.card.name},gulls:a.world.quietLife.gulls.birds.map(b=>({position:b.root.position.toArray(),card:b.drawn.card.name}))};});
   assert.ok(entry.animals.tama.position[0]>20&&entry.animals.tama.position[0]<40);assert.equal(entry.animals.gulls.length,4);
   for(const animal of ['tama','gulls']){
    const setup=await page.evaluate(animal=>{const a=window.__JOHANSSON_AUDIT__,p=a.world.tama.cat.root.position;window.__PREFLIGHT_CARDS__=animal==='tama'?[a.world.tama.sprite.card]:a.world.quietLife.gulls.birds.map(b=>b.drawn.card);window.__PREFLIGHT_CARD_VIS__=window.__PREFLIGHT_CARDS__.map(c=>c.visible);
     a.camera=animal==='tama'?{pos:[p.x+1.1,p.y+.8,p.z+1.2],at:[p.x,p.y+.2,p.z]}:{pos:[50,6,-29],at:[25,7,-48]};a.render();return {camera:a.camera,cards:window.__PREFLIGHT_CARDS__.map(c=>({name:c.name,visible:c.visible,outline:!!c.userData.outline,noInk:!!c.material.userData.noInk}))};},animal);
    let pair;
    for(let attempt=0;attempt<3;attempt++){
     await page.evaluate(()=>{window.__PREFLIGHT_CARDS__.forEach(c=>c.visible=false);window.__JOHANSSON_AUDIT__.render();});
     const off=await page.locator('#game').screenshot({path:dir+'/'+animal+'-off.png'});
     await page.evaluate(()=>{window.__PREFLIGHT_CARDS__.forEach((c,i)=>c.visible=window.__PREFLIGHT_CARD_VIS__[i]);window.__JOHANSSON_AUDIT__.render();});
     const on=await page.locator('#game').screenshot({path:dir+'/'+animal+'-on.png'});
     await page.evaluate(()=>{window.__PREFLIGHT_CARDS__.forEach(c=>c.visible=false);window.__JOHANSSON_AUDIT__.render();});
     const offAgain=await page.locator('#game').screenshot();
     pair={animal,setup,attempt,offSha256:hash(off),onSha256:hash(on),backgroundStable:difference(off,offAgain),cardRaster:difference(off,on)};
     await page.evaluate(()=>{window.__PREFLIGHT_CARDS__.forEach((c,i)=>c.visible=window.__PREFLIGHT_CARD_VIS__[i]);window.__JOHANSSON_AUDIT__.render();});
     if(pair.backgroundStable.pixels===0)break;
    }
    entry.animalPairs.push(pair);assert.equal(pair.backgroundStable.pixels,0,'paired animal comparison must have stable background');assert.ok(pair.cardRaster.pixels>8,'the actual animal cards must contribute visible pixels with full World ink');
   }
   entry.renderCost=await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__,times=[];for(let i=0;i<3;i++){const t=performance.now();a.render();times.push(performance.now()-t);}return {synchronousRenderWallMilliseconds:times,renderer:a.renderInfo,meaning:'Software render call wall time only; GPU completion/presented FPS and physical-device cost are not established.'};});
   assert.deepEqual(entry.network,[]);assert.deepEqual(entry.errors,[]);entry.passed=true;
  }catch(error){entry.failure=error.stack||String(error);entry.passed=false;process.exitCode=1;}finally{await context.close();}
  console.log(JSON.stringify({mode,passed:entry.passed,failure:entry.failure,pairs:entry.animalPairs.map(p=>({animal:p.animal,pixels:p.cardRaster.pixels,backgroundStable:p.backgroundStable.pixels===0})),renderCost:entry.renderCost}));
 }
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;}finally{
 if(browser)await browser.close();await server.close();report.finalSourceIdentity=await captureFerrySourceIdentity({source:true});report.sourceStable=report.sourceIdentity.sha256===report.finalSourceIdentity.sha256;report.passed=report.sourceStable&&report.scenarios.length===2&&report.scenarios.every(s=>s.passed);if(!report.passed)process.exitCode=1;await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({out,passed:report.passed,sourceStable:report.sourceStable}));
}
