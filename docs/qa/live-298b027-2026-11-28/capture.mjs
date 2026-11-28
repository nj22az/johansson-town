import {chromium} from './nj22az.github.io/johansson-town/node_modules/playwright/index.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='/workspace/johansson-checks/live-298b027-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
await mkdir(out,{recursive:true});
const report={url:'https://nj22az.github.io/johansson-town/',expectedMain:'298b027816502c47033d3c3e076cffa75e36b664',expectedBoot:'boot-BCHZBtF8.js',pagesRun:46120207308,engine:'Chromium / SwiftShader desktop emulation',certificateValidation:'Default Chromium TLS verification; not disabled',physicalDevice:false,errors:[],failedRequests:[],httpFailures:[],console:[],steps:[]};
const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
let context,page;
try{
 context=await browser.newContext({viewport:{width:1280,height:900},serviceWorkers:'block'});
 page=await context.newPage();page.setDefaultTimeout(180000);
 page.on('pageerror',e=>report.errors.push(e.stack||e.message));
 page.on('requestfailed',r=>report.failedRequests.push({url:r.url(),failure:r.failure()}));
 page.on('response',r=>{if(r.status()>=400)report.httpFailures.push({url:r.url(),status:r.status()});});
 page.on('console',m=>report.console.push({type:m.type(),text:m.text()}));
 await page.goto(report.url+'?audit&visual-audit&check=live-298b027');
 assert.ok((await page.content()).includes('./runtime/'+report.expectedBoot),'Exact published main runtime must be served');
 await page.locator('#enter:not([disabled])').waitFor();
 await page.screenshot({path:out+'/title.png'});await page.locator('#enter').click();
 await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);
 report.steps.push('Exact published runtime entered real gameplay');
 report.animals=await page.evaluate(()=>{
  const a=window.__JOHANSSON_AUDIT__,t=a.world.tama,g=a.world.quietLife.gulls;
  a.frozen=true;a.renderFrozen=false;a.setTime(480,{rain:false});a.step(50);
  return {tama:{state:t.state,position:t.cat.root.position.toArray(),card:t.drawn?.card?.name??a.world.group.getObjectByName('Tama, drawn')?.name},gulls:g.birds.map(b=>({position:b.root.position.toArray(),card:b.drawn.card.name,visible:b.drawn.card.visible}))};
 });
 assert.ok(report.animals.tama.position[0]>20&&report.animals.tama.position[0]<40,'Tama must remain on the east quay');
 assert.equal(report.animals.tama.card,'Tama, drawn');assert.equal(report.animals.gulls.length,4);
 assert.ok(report.animals.gulls.every(b=>b.visible&&b.position[1]>3));
 const p=report.animals.tama.position;
 await page.evaluate(p=>{const a=window.__JOHANSSON_AUDIT__;a.camera={pos:[p[0]+1.1,p[1]+.8,p[2]+1.2],at:[p[0],p[1]+.2,p[2]]};a.render();},p);
 await page.screenshot({path:out+'/tama-east-quay.png'});
 await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.camera={pos:[50,6,-29],at:[25,7,-48]};a.render();});
 await page.screenshot({path:out+'/gulls-over-quay.png'});
 report.steps.push('Actual Tama and four gull pixel cards captured at the east quay');
 assert.deepEqual(report.errors,[]);assert.deepEqual(report.failedRequests,[]);assert.deepEqual(report.httpFailures,[]);
 assert.ok(!report.console.some(m=>m.type==='error'));report.passed=true;
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;if(page&&!page.isClosed())try{await page.screenshot({path:out+'/FAILURE.png'});}catch{}}
finally{await context?.close();await browser.close();await writeFile(out+'/report.json',JSON.stringify(report,null,2)+'\n');}
console.log(JSON.stringify({out,...report}));
