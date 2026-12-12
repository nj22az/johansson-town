import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {mainlandWorld} from '../src/world/mainland-plan.js';
const url=new URL(process.argv[2]||'http://127.0.0.1:8805/review-checkout/'),out=resolve(process.argv[3]||'../airport-proof');
const phone=process.argv.includes('--phone');
url.searchParams.set('audit','');url.searchParams.set('visual-audit','');url.searchParams.set('graphics','safe');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.ANIME_BENCH_CHROMIUM||undefined,
 args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={url:url.href,viewport:phone?'390x844 Chromium':'1000x650 Chromium',errors:[],checkpoints:[],physicalSafari:false};
let phase='boot';
try{
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1000,height:650},hasTouch:phone,
  deviceScaleFactor:1,serviceWorkers:'block',timezoneId:'Asia/Tokyo'});
 const page=await ctx.newPage();page.setDefaultTimeout(50000);
 await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 page.on('pageerror',e=>{console.warn(phase,e.message);report.errors.push({phase,kind:'page',message:e.message});});
 page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===url.origin&&/\/(runtime|assets)\//.test(r.url()))
  report.errors.push({phase,kind:'asset',message:r.status()+' '+r.url()});});
 page.on('console',m=>{if(m.type()==='error'&&/framebuffer|shader|WebGL|INVALID_|NaN/i.test(m.text()))
  report.errors.push({phase,kind:'graphics',message:m.text()});});
 await page.goto(url.href,{waitUntil:'domcontentloaded'});
 await page.locator('#enter').click();
 await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp,
  null,{timeout:210000});
 const today=await page.evaluate(()=>Math.floor(JSON.parse(render_game_to_text()).minutes/1440)*1440);
 const E=()=>page.evaluate(()=>__JOHANSSON_AUDIT__.interact());
 const advance=ms=>page.evaluate(ms=>__JOHANSSON_AUDIT__.step(ms),ms);
 const where=()=>page.evaluate(()=>JSON.parse(render_game_to_text()).island);
 const button=pattern=>page.getByRole('button',{name:pattern}).first();
 const head=name=>page.getByRole('heading',{name,exact:true}).waitFor();
 async function place([x,z],[tx,tz],minute=null){
  await page.evaluate(({x,z,tx,tz,minute})=>{
   const a=window.__JOHANSSON_AUDIT__;a.renderFrozen=false;a.camera=null;
   if(minute!==null)a.setTime(minute,{rain:false});
   a.teleport(x,z,Math.atan2(x-tx,z-tz),0);a.step(120);
  },{x,z,tx,tz,minute:minute===null?null:today+minute});
 }
 async function snap(name){
  await page.evaluate(()=>{__JOHANSSON_AUDIT__.hud.photo(true);__JOHANSSON_AUDIT__.render();});
  await page.locator('#game').screenshot({path:resolve(out,name+'.png'),animations:'disabled'});
  await page.evaluate(()=>__JOHANSSON_AUDIT__.hud.photo(false));
 }
 phase='launch to Shiosaki';console.log(phase);await place([2.15,-76.4],[8,-76.4],439);await E();
 await head('Minato to Shiosaki');await button(/Board the launch|Wait and board/).click();
 await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.crossing?.destination==='mainland');
 await advance(12200);assert.equal((await where()).location,'mainland');
 report.checkpoints.push('Took the existing Minato–Shiosaki launch.');
 phase='load the authored loft';console.log(phase);
 await place(mainlandWorld(1.76,10.02),mainlandWorld(8.15,13.07),615);
 await page.waitForFunction(()=>__JOHANSSON_AUDIT__.scene.getObjectByName('Net Loft · Blender shell and equipment')?.visible);
 const proof=await page.evaluate(()=>{
  const a=window.__JOHANSSON_AUDIT__,s=a.scene,m=s.getObjectByName('Net Loft · Blender shell and equipment');
  const ac={mesh:0,maps:0,triangles:0};m.traverse(o=>{if(o.isMesh){ac.mesh++;ac.maps+=Boolean(o.material.map);
   ac.triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
  return {...ac,fallbackVisible:s.getObjectByName('Net mending yard · cream').visible};
 });
 assert.ok(proof.mesh<=11&&proof.maps>=7&&proof.triangles<28000&&proof.fallbackVisible===false);
 report.assets=proof;
 await snap('Shiosaki-Net-Loft-In-Game');
 phase='hand-painted notice';console.log(phase);
 await place(mainlandWorld(3.95,12.60),mainlandWorld(5.60,12.60),615);
 const before=await page.getByText('After a fishing trip, the crew rinses the salt out of the mesh',{exact:false}).first().isVisible();
 assert.equal(before,false);
 await E();
 await page.getByText('After a fishing trip, the crew rinses the salt out of the mesh',{exact:false}).first().waitFor({state:'visible',timeout:12000});
 report.checkpoints.push('The original mending notes open through deliberate interaction.');
 assert.deepEqual(report.errors,[]);
}catch(e){report.failure={phase,message:e.message};throw e;}
finally{await browser.close();await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
