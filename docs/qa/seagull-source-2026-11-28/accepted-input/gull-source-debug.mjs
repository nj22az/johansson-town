import assert from 'node:assert/strict';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {createFerryLookServer,launchFerryLookBrowser,captureFerrySourceIdentity} from '/workspace/nj22az.github.io/johansson-town/tools/ferry-look-support.mjs';

const runId='seagull-source-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-'),out='/workspace/johansson-checks/'+runId;
await mkdir(out,{recursive:true});
const report={runId,startedAt:new Date().toISOString(),scope:'Actual World source: Sakura rooftop nest, real seagull observer and input ownership',limits:'Chromium/SwiftShader at desktop and phone viewports, not physical devices. Static roof shots are explicitly posed. Input checks use ordinary running frames. No complete natural 278-second life-cycle/performance claim.',sourceIdentity:await captureFerrySourceIdentity({source:true}),assetSha256:createHash('sha256').update(await readFile('/workspace/nj22az.github.io/johansson-town/assets/models/gull-nest.glb')).digest('hex'),cases:[]};
const server=await createFerryLookServer({source:true});let browser;
try{
 browser=await launchFerryLookBrowser();
 for(const config of [{id:'desktop',viewport:{width:1280,height:800},reducedMotion:'no-preference'},{id:'phone',viewport:{width:390,height:844},reducedMotion:'reduce'}]){
  const entry={...config,errors:[],network:[],shots:[],input:[]};report.cases.push(entry);const dir=out+'/'+config.id;await mkdir(dir,{recursive:true});
  const context=await browser.newContext({viewport:config.viewport,deviceScaleFactor:1,isMobile:config.id==='phone',hasTouch:config.id==='phone',serviceWorkers:'block',reducedMotion:config.reducedMotion});
  try{
   await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'10:00',speed:1}));Element.prototype.requestFullscreen=async()=>{};});
   const page=await context.newPage();page.setDefaultTimeout(240000);
   page.on('pageerror',e=>{entry.errors.push(e.stack||e.message);console.error(config.id+' PAGE ERROR '+e.stack);});page.on('console',m=>{if(m.type()==='error')entry.errors.push({text:m.text(),location:m.location()});});
   page.on('response',r=>{if(r.status()>=400)entry.network.push({url:r.url(),status:r.status()});});page.on('requestfailed',r=>entry.network.push({url:r.url(),failure:r.failure()}));
   console.log(config.id+' navigating');await page.goto(server.url+'?audit&visual-audit&gull-review='+runId);console.log(config.id+' waiting ready');await page.locator('#enter:not([disabled])').waitFor();console.log(config.id+' clicking Start');await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);
   console.log(config.id+' running');await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.frozen=true;a.renderFrozen=false;a.activities.close();a.setTime(600,{rain:0});a.teleport(-5.8,-25,0);a.step(50);});
   console.log(config.id+' loading nest');console.log(JSON.stringify({nestLoad:await page.evaluate(()=>window.__JOHANSSON_AUDIT__.world.gullNest.load())}));await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.world.gullNest.loaded);
   console.log(config.id+' waiting mounted shop');await page.waitForFunction(()=>!!window.__JOHANSSON_AUDIT__.scene.getObjectByName('Sakura Shōten continuous shop'));console.log(config.id+' capturing roof');
   entry.setup=await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__,w=a.world,n=w.gullNest,box=n.root.position.clone(),g=w.quietLife.gulls;return {ink:window.__JOHANSSON_LOOK__.state.kikkou,nest:{status:n.status,local:n.root.position.toArray(),world:n.root.getWorldPosition(box).toArray(),meshes:n.root.children[0]?.children?.length},birds:g.birds.map(b=>({id:b.id,activity:b.observed.activity,position:b.observed.position.toArray(),card:b.drawn.card.visible})),player:a.player,stock:a.shop.stock.sandwich};});
   assert.equal(entry.setup.ink,true);assert.equal(entry.setup.nest.status,'ready');assert.equal(entry.setup.birds.length,4);
   const nest=entry.setup.nest.world;
   for(const [name,view]of [['roof-overview',{pos:[nest[0]+3.2,nest[1]+2.5,nest[2]+3],at:[nest[0]+.25,nest[1]+.12,nest[2]+.1]}],['roof-low',{pos:[nest[0]+1.2,nest[1]+.62,nest[2]+1.3],at:[nest[0],nest[1]+.045,nest[2]]}]]){
    await page.evaluate(view=>{const a=window.__JOHANSSON_AUDIT__;a.camera=view;a.render();},view);await page.locator('#game').screenshot({path:dir+'/'+name+'.png'});entry.shots.push({file:name+'.png',kind:'posed actual-World roof camera',view});
   }
   await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.camera=null;a.frozen=false;});
   await page.locator('#directoryButton').click();await page.locator('.menu-camera > summary').click();await page.locator('#seagullCameraButton').click();await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.seagull.active);
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
   entry.entered=await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__,bar=document.querySelector('#seagullCameraBar');return {seagull:a.seagull,lens:a.lens,player:a.player,documentWidth:document.documentElement.scrollWidth,buttons:[...bar.querySelectorAll('button')].map(b=>{const r=b.getBoundingClientRect();return {text:b.textContent,x:r.x,y:r.y,width:r.width,height:r.height};}),card:a.world.quietLife.gulls.observe('shio').card.visible,focus:document.activeElement?.textContent};});
   assert.equal(entry.entered.seagull.held,config.reducedMotion==='reduce');assert.equal(entry.entered.card,false);assert.ok(entry.entered.buttons.every(b=>b.height>=44&&b.x>=0&&b.x+b.width<=config.viewport.width));assert.ok(entry.entered.documentWidth<=config.viewport.width+1);
   await page.screenshot({path:dir+'/seagull-view.png'});entry.shots.push({file:'seagull-view.png',kind:'actual real-input seagull observation'});
   // Native input is sent to the real page, not to the camera controller directly.
   const before=await page.evaluate(()=>({player:window.__JOHANSSON_AUDIT__.player,prefs:localStorage.getItem('johansson-town-view')}));
   await page.keyboard.down('w');await page.keyboard.press('v');await page.keyboard.press('o');await page.keyboard.press('e');await page.mouse.click(70,100);await page.mouse.wheel(0,200);await page.keyboard.up('w');
   const after=await page.evaluate(()=>({player:window.__JOHANSSON_AUDIT__.player,prefs:localStorage.getItem('johansson-town-view'),blocked:window.__JOHANSSON_AUDIT__.blocked,seagull:window.__JOHANSSON_AUDIT__.seagull}));entry.input.push({kind:'ordinary keyboard/pointer inputs while following',before,after});assert.deepEqual(after.player,before.player);assert.equal(after.prefs,before.prefs);assert.equal(after.seagull.active,true);assert.equal(after.blocked.directory,false);entry.input.at(-1).passed=true;
   await page.keyboard.press('Tab');const focus1=await page.evaluate(()=>document.activeElement?.getAttribute('data-hold')!==null);await page.keyboard.press('Tab');const focus2=await page.evaluate(()=>document.activeElement?.getAttribute('data-exit')!==null);assert.ok(focus1&&focus2,'Tab cycles observation controls');entry.input.push({kind:'keyboard focus loop',passed:true});
   const hold=page.locator('#seagullCameraBar [data-hold]');if(config.id==='phone')await hold.tap();else await hold.click();await page.waitForFunction(held=>window.__JOHANSSON_AUDIT__.seagull.held===held,config.reducedMotion!=='reduce');
   if(config.reducedMotion==='reduce'){await hold.tap();await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.seagull.held);}
   const held=await page.evaluate(()=>window.__JOHANSSON_AUDIT__.lens);await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));const heldAgain=await page.evaluate(()=>window.__JOHANSSON_AUDIT__.lens);assert.deepEqual(heldAgain.position,held.position);assert.deepEqual(heldAgain.quaternion,held.quaternion);entry.input.push({kind:'real Hold control across running frames',passed:true});
   await page.screenshot({path:dir+'/held-view.png'});entry.shots.push({file:'held-view.png',kind:'actual held view while gull life runs'});
   if(config.id==='phone')await page.locator('#seagullCameraBar [data-exit]').tap();else await page.keyboard.press('Escape');await page.waitForFunction(()=>!window.__JOHANSSON_AUDIT__.seagull.active);
   const returned=await page.evaluate(()=>({player:window.__JOHANSSON_AUDIT__.player,prefs:localStorage.getItem('johansson-town-view'),card:window.__JOHANSSON_AUDIT__.world.quietLife.gulls.observe('shio').card.visible,barHidden:document.querySelector('#seagullCameraBar').hidden}));assert.deepEqual(returned.player,before.player);assert.equal(returned.prefs,before.prefs);assert.equal(returned.card,true);assert.equal(returned.barHidden,true);entry.input.push({kind:config.id==='phone'?'real touch return':'real Escape return',returned,passed:true});
   await page.screenshot({path:dir+'/returned-to-town.png'});entry.shots.push({file:'returned-to-town.png',kind:'returned ordinary gameplay'});
   // Exercise the production navigator.getGamepads polling path with explicit
   // software pad samples. This is controller-path proof, not a hardware test.
   await page.evaluate(()=>{const pad={connected:true,mapping:'standard',index:0,id:'Seagull QA software pad',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false,value:0}))};window.__GULL_QA_PAD__=pad;Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[pad]});});
   const frames=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));await frames();
   await page.locator('#directoryButton').click();if(!await page.locator('.menu-camera').evaluate(element=>element.open))await page.locator('.menu-camera > summary').click();await page.locator('#seagullCameraButton').click();await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.seagull.active);await frames();
   const padBefore=await page.evaluate(()=>({player:window.__JOHANSSON_AUDIT__.player,held:window.__JOHANSSON_AUDIT__.seagull.held,prefs:localStorage.getItem('johansson-town-view')}));
   await page.evaluate(()=>{window.__GULL_QA_PAD__.axes=[1,-1,1,1];});await frames();const padAfterMove=await page.evaluate(()=>window.__JOHANSSON_AUDIT__.player);assert.deepEqual(padAfterMove,padBefore.player);
   await page.evaluate(()=>{window.__GULL_QA_PAD__.axes=[0,0,0,0];});await frames();await page.evaluate(()=>{window.__GULL_QA_PAD__.buttons[0]={pressed:true,value:1};});await page.waitForFunction(held=>window.__JOHANSSON_AUDIT__.seagull.held!==held,padBefore.held);
   await page.evaluate(()=>{window.__GULL_QA_PAD__.buttons[0]={pressed:false,value:0};});await frames();await page.evaluate(()=>{window.__GULL_QA_PAD__.buttons[1]={pressed:true,value:1};});await page.waitForFunction(()=>!window.__JOHANSSON_AUDIT__.seagull.active);
   const padReturned=await page.evaluate(()=>({player:window.__JOHANSSON_AUDIT__.player,prefs:localStorage.getItem('johansson-town-view')}));assert.deepEqual(padReturned.player,padBefore.player);assert.equal(padReturned.prefs,padBefore.prefs);entry.input.push({kind:'software standard-pad polling: blocked movement/look, A hold/follow, B return',before:padBefore,returned:padReturned,passed:true,physicalController:false});
   assert.deepEqual(entry.errors,[]);assert.deepEqual(entry.network,[]);entry.passed=true;
  }catch(error){entry.passed=false;entry.failure=error.stack||String(error);process.exitCode=1;console.error(entry.failure);throw error;}finally{await context.close();}
  console.log(JSON.stringify({id:entry.id,passed:entry.passed,failure:entry.failure,errors:entry.errors,network:entry.network}));
 }
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;}finally{
 if(browser)await browser.close();await server.close();report.finalSourceIdentity=await captureFerrySourceIdentity({source:true});report.sourceStable=report.sourceIdentity.sha256===report.finalSourceIdentity.sha256;report.passed=report.sourceStable&&!report.failure&&report.cases.length===2&&report.cases.every(c=>c.passed);if(!report.passed)process.exitCode=1;await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({out,passed:report.passed,sourceStable:report.sourceStable}));
}
