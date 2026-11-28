import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {createFerryLookServer,launchFerryLookBrowser,captureFerrySourceIdentity} from '/workspace/nj22az.github.io/johansson-town/tools/ferry-look-support.mjs';
const runId='warehouse-setback-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-'),out='/workspace/johansson-checks/'+runId;
await mkdir(out,{recursive:true});
const report={runId,startedAt:new Date().toISOString(),scope:'Static actual-World warehouse/ramp clearance review',limits:'Published old placement or unpublished current source as declared per case. Explicitly posed ferry and cameras; no unpaused motion or physical-device performance claim.',sourceIdentity:await captureFerrySourceIdentity({source:true}),cases:[]};
const server=await createFerryLookServer({source:true});let browser;
try{
 browser=await launchFerryLookBrowser();
 const configs=[{id:'live-before',url:'https://nj22az.github.io/johansson-town/',viewport:{width:1280,height:800},expectedBoot:'boot-B9lT_gMf.js'},{id:'source-after',url:server.url,viewport:{width:1280,height:800}},{id:'source-after-mobile',url:server.url,viewport:{width:390,height:844}}].filter(c=>(!process.argv.includes('--before-only')||c.id==='live-before')&&(!process.argv.includes('--after-only')||c.id!=='live-before'));
 report.expectedCases=configs.map(c=>c.id);
 for(const config of configs){
  const entry={...config,errors:[],requests:[],shots:[]};report.cases.push(entry);const dir=out+'/'+config.id;await mkdir(dir,{recursive:true});
  const context=await browser.newContext({viewport:config.viewport,deviceScaleFactor:1,isMobile:config.id.includes('mobile'),hasTouch:config.id.includes('mobile'),serviceWorkers:'block'});
  try{
   await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'08:20',speed:1}));Element.prototype.requestFullscreen=async()=>{};});
   const page=await context.newPage();page.setDefaultTimeout(240000);page.on('pageerror',e=>entry.errors.push(e.stack||e.message));page.on('console',m=>{if(m.type()==='error')entry.errors.push({text:m.text(),location:m.location()});});
   page.on('response',r=>{if(r.status()>=400)entry.requests.push({url:r.url(),status:r.status()});});page.on('requestfailed',r=>entry.requests.push({url:r.url(),failure:r.failure()}));
   await page.goto(config.url+'?audit&visual-audit&warehouse-review='+runId);if(config.expectedBoot)assert.ok((await page.content()).includes(config.expectedBoot),'the known published graph must be served');
   await page.locator('#enter:not([disabled])').waitFor();await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);
   await page.addStyleTag({content:'body>*:not(#game){visibility:hidden!important}#game{visibility:visible!important}'});
   entry.setup=await page.evaluate(async source=>{
    const a=window.__JOHANSSON_AUDIT__,w=a.world;a.frozen=true;a.renderFrozen=false;a.activities.close();a.setTime(500,{rain:0});
    if(w.ferry.parkAt('town')===false)throw Error('The actual ferry cannot safely park for the static clearance review');w.ferry.update(0,500,0);
    const group=w.group.getObjectByName('Harbour Warehouse'),footing=w.group.getObjectByName('Warehouse concrete footing'),door=w.group.getObjectByName('warehouse-street-door'),marker=w.group.getObjectByName('warehouse-entrance');
    if(!group||!footing||!door||!marker)throw Error('The actual warehouse parts are missing');group.updateWorldMatrix(true,true);footing.geometry.computeBoundingBox();const bounds=footing.geometry.boundingBox.clone().applyMatrix4(footing.matrixWorld);
    const position=o=>o.getWorldPosition(o.position.clone()).toArray(),place=w.warehouse?.place||w.landmarks.find(s=>s.id==='warehouse');
    const signs={};if(source){const {WAREHOUSE_FITTINGS}=await import('./src/world/warehouse-layout.js');for(const [name,expected]of [['warehouse sign',WAREHOUSE_FITTINGS.fasciaSign],['warehouse co-op sign',WAREHOUSE_FITTINGS.cooperativeSign],['warehouse fascia supports',null],['warehouse co-op sign mounts',null]]){const object=w.group.getObjectByName(name);if(!object)throw Error('Missing actual full-World sign or mounting: '+name);const p=position(object),box=bounds.clone().makeEmpty().setFromObject(object);if(expected&&p.some((n,i)=>Math.abs(n-expected[i])>1e-6))throw Error('Stale sign placement: '+name);signs[name]={position:p,expected,min:box.min.toArray(),max:box.max.toArray()};}}
    const canvas=document.querySelector('#game'),gl=canvas.getContext('webgl2')||canvas.getContext('webgl'),ext=gl?.getExtension('WEBGL_debug_renderer_info');
    return {minutes:JSON.parse(window.render_game_to_text()).minutes,ink:window.__JOHANSSON_LOOK__.state.kikkou,footing:{min:bounds.min.toArray(),max:bounds.max.toArray(),centre:bounds.getCenter(footing.position.clone()).toArray()},door:position(door),marker:position(marker),signs,place,approach:place?.exitPosition?a.navigation(place.exitPosition[0],place.exitPosition[2],.28):null,ferry:{berth:w.ferry.berth,position:w.ferry.ferry.position.toArray(),rotation:w.ferry.ferry.rotation.toArray()},gpu:gl?{renderer:gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER),vendor:gl.getParameter(ext?ext.UNMASKED_VENDOR_WEBGL:gl.VENDOR),physicalDevice:false}:null,frozen:a.frozen};
   },config.id.startsWith('source'));assert.equal(entry.setup.ink,true);assert.equal(entry.setup.ferry.berth,'town');assert.equal(entry.setup.frozen,true);
   if(config.id.startsWith('source')){assert.ok(Math.abs(entry.setup.footing.centre[0]+15.2)<1e-6);assert.ok(Math.abs(entry.setup.footing.centre[2]+41)<1e-6);assert.ok(entry.setup.approach.route&&!entry.setup.approach.staticBlocked,'the actual moved entrance remains navigable');}
   const views=config.id.includes('mobile')?[['overview',{pos:[6,18,-62],at:[-12.4,.8,-44]}]]:[['overview',{pos:[-3,12,-55],at:[-13.2,1.8,-42]}],['ramp-level',{pos:[-7.7,2.1,-49],at:[-13.5,1.4,-40.7]}],['apron',{pos:[-2,5.8,-43.2],at:[-13,1.2,-43]}]];
   for(const [name,camera]of views){const details=await page.evaluate(camera=>{const a=window.__JOHANSSON_AUDIT__;a.camera=camera;a.render();return {camera:a.camera,lens:a.lens,rendererCounters:a.renderInfo,counterLimit:'Raw audit counters may accumulate; not per-frame draw budgets.'};},camera);const file=name+'.png';await page.locator('#game').screenshot({path:dir+'/'+file});entry.shots.push({file,...details});}
   assert.deepEqual(entry.errors,[]);assert.deepEqual(entry.requests,[]);entry.passed=true;
  }catch(error){entry.failure=error.stack||String(error);entry.passed=false;process.exitCode=1;}finally{await context.close();}
  console.log(JSON.stringify({id:entry.id,passed:entry.passed,failure:entry.failure,centre:entry.setup?.footing.centre,errors:entry.errors,requests:entry.requests}));
 }
 if(report.cases.length===3&&report.cases.every(c=>c.setup)){const [before,after]=report.cases;report.measuredTranslation=after.setup.footing.centre.map((v,i)=>v-before.setup.footing.centre[i]);assert.ok(Math.abs(report.measuredTranslation[0]+1.6)<1e-6);assert.ok(Math.abs(report.measuredTranslation[2]-.4)<1e-6);}
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;}finally{
 if(browser)await browser.close();await server.close();report.finalSourceIdentity=await captureFerrySourceIdentity({source:true});report.sourceStable=report.sourceIdentity.sha256===report.finalSourceIdentity.sha256;report.passed=report.sourceStable&&!report.failure&&report.cases.length===(report.expectedCases?.length||3)&&report.cases.every(c=>c.passed);if(!report.passed)process.exitCode=1;await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({out,passed:report.passed,sourceStable:report.sourceStable}));
}
