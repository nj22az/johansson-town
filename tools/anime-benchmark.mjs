// Whole-world art candidate capture; deliberately never updates golden images.
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright';
import { PNG } from 'pngjs';
import { airportWorld } from '../src/world/airport-ground.js';
import { TROPIC_PLACES } from '../src/world/tropical-island.js';
import { MAINLAND, mainlandWorld } from '../src/world/mainland-plan.js';

const args=process.argv.slice(2);
const option=(flag,fallback)=>{const index=args.indexOf(flag);return index>=0?args[index+1]:fallback;};
const url=new URL(option('--url','http://127.0.0.1:8766/johansson-town/'));
url.searchParams.set('audit','');url.searchParams.set('visual-audit','');
const safe=args.includes('--safe'), full=args.includes('--full'), software=args.includes('--swiftshader');
assert.ok(!(safe&&full),'Use either --safe or --full, not both');
if(safe||full)url.searchParams.set('graphics',safe?'safe':'full');
const output=resolve(option('--output','../output/anime-benchmark'));
const view=option('--viewport','desktop');
assert.ok(['desktop','phone'].includes(view),'--viewport must be desktop or phone');
const viewport=view==='phone'?{width:390,height:844}:{width:1280,height:800};
const only=option('--region','all');
const regions=['minato','kitano','mainland','sea'];
assert.ok(only==='all'||regions.includes(only),'Unknown region');
const wants=r=>only==='all'||only===r;
const baseline=args.includes('--expect-mainland');
const executablePath=process.env.ANIME_BENCH_CHROMIUM||undefined;
const launchArgs=software?['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']:[];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({executablePath,args:launchArgs});
const report={schema:1,url:url.href,viewport,region:only,profile:safe?'safe':full?'full':'default',browser:browser.version(),
 software,artReview:'not reviewed',deviceReview:'not tested on physical Safari',fixtures:[],errors:[]};
let phase='boot';
try{
 const ctx=await browser.newContext({viewport,hasTouch:view==='phone',deviceScaleFactor:1,serviceWorkers:'block',locale:'en-GB',timezoneId:'Asia/Tokyo'});
 await ctx.addInitScript(()=>{
  const DateBase=Date,t=DateBase.parse('2026-10-03T03:00:00Z');
  window.Date=class extends DateBase{constructor(...a){super(...(a.length?a:[t]));}static now(){return t;}};
  let seed=16787572;
  Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  Object.defineProperty(navigator,'getGamepads',{value:()=>[]});
 });
 const page=await ctx.newPage();page.setDefaultTimeout(120000);
 if(args.includes('--offline-fonts'))await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 page.on('pageerror',e=>report.errors.push({phase,kind:'page',message:e.message}));
 page.on('response',r=>{if(r.status()>=400&&new URL(r.url()).origin===url.origin&&/\/(runtime|assets)\//.test(r.url()))
  report.errors.push({phase,kind:'asset',message:r.status()+' '+r.url()});});
 page.on('console',m=>{if(m.type()==='error'&&/framebuffer|shader|WebGL|INVALID_|NaN/i.test(m.text()))
  report.errors.push({phase,kind:'graphics',message:m.text()});});
 await page.goto(url.href,{waitUntil:'domcontentloaded'});
 await page.locator('#enter').click();
 await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp,
  null,{timeout:240000});
 const settle=()=>page.waitForFunction(()=>{const a=__JOHANSSON_AUDIT__;return !a.blocked.roomLoading&&!window.__JOHANSSON_STREAMING__?.active;});
 report.gpu=await page.evaluate(()=>{
  const gl=__JOHANSSON_AUDIT__.renderer.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info');
  return gl.getParameter(d?.UNMASKED_RENDERER_WEBGL??gl.RENDERER);
 });
 const title=page.locator('#game');
 async function capture(label,focus){
  phase=label;
  await settle();
  const stats=await page.evaluate(async()=>{
   await document.fonts.ready;const a=__JOHANSSON_AUDIT__;
   a.hud.photo(true);a.renderer.info.reset();a.render();
   return {render:a.renderInfo,player:a.player,lens:a.lens.position,
    location:JSON.parse(render_game_to_text()).island.location,ink:window.__JOHANSSON_LOOK__?.ink??null};
  });
  if(full)assert.equal(stats.ink,true,'Requested full ink pipeline inactive: '+label);
  assert.ok(stats.render.calls>0, 'No draw calls: '+label);
  assert.ok(stats.lens.every(Number.isFinite), 'Invalid gameplay camera: '+label);
  await title.screenshot({path:resolve(output,label+'.png'),animations:'disabled'});
  // Only rule out broken captures, never score art from colour counts.
  const {readFile}=await import('node:fs/promises');
  const data=PNG.sync.read(await readFile(resolve(output,label+'.png'))).data;
  const samples=new Set();for(let i=0;i<data.length;i+=124)samples.add((data[i]<<16)|(data[i+1]<<8)|data[i+2]);
  assert.ok(samples.size>24,'Blank canvas: '+label);
  report.fixtures.push({label,focus,file:label+'.png',...stats});
  console.log(label,stats.render.calls+' draws',stats.render.triangles+' triangles');
 }
 async function point(x,z,tx,tz,minute,rain=false){
  phase='place player';
  await page.evaluate(({x,z,tx,tz,minute,rain})=>{
   const a=window.__JOHANSSON_AUDIT__;a.renderFrozen=false;a.camera=null;
   a.setTime(minute,{rain});a.teleport(x,z,Math.atan2(x-tx,z-tz),0);
   a.step(160);
  },{x,z,tx,tz,minute,rain});
 }
 async function walk(label,focus,duration=700){
  phase=label;
  const before=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position);
  await page.keyboard.down('w');
  try{await page.evaluate(ms=>__JOHANSSON_AUDIT__.step(ms),duration);}finally{await page.keyboard.up('w');}
  const after=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position);
  assert.ok(Math.hypot(after[0]-before[0],after[2]-before[2])>.2, 'The fixture never walked: '+label);
  await capture(label,focus);
 }
 if(wants('minato')){
  await point(2,-18,2,-33,570);
  await capture('minato-street-day','Doorways, street scale, clean silhouettes under daylight.');
  await walk('minato-street-walk','Character and pavement contact; normal third-person motion.');
  await point(2,-18,2,-33,1100,true);
  await capture('minato-street-rain','Rain value separation and readable existing shopfronts.');
  await page.evaluate(async()=>{const a=__JOHANSSON_AUDIT__;a.setTime(720);await a.enter('market');a.step(120);});
  assert.equal(await page.evaluate(()=>__JOHANSSON_AUDIT__.player.room),'market');
  await capture('minato-sakura-interior','Indoor light, stocked shelves, and the gameplay lens at entry.');
  await page.evaluate(()=>__JOHANSSON_AUDIT__.leave());
 }
 if(wants('kitano')){
  const bar=airportWorld(...TROPIC_PLACES.beachBar);
  const trail=airportWorld(-16.9,75);
  await point(...trail,...bar,950);
  await page.waitForFunction(()=>__JOHANSSON_AUDIT__.scene.getObjectByName('The Last Lantern · Blender cabana')?.parent?.visible);
  await capture('kitano-coral-bay-day','Beach-to-building scale; palms, roof, steps and shoreline depth.');
  await walk('kitano-coral-bay-walk','Guest entry, stair lip and shade transition while moving.');
  await point(...trail,...bar,1120);
  await capture('kitano-coral-bay-dusk','Warm lantern, cool coast; no global dusk wash hiding details.');
 }
 if(wants('mainland')||wants('sea')){
  const opts=await page.evaluate(()=>__JOHANSSON_AUDIT__.near(10000).some(row=>/Shiosaki/i.test(row[0]??'')));
  if(!opts) {
   if(wants('sea')){await point(1.3,-60,1,-83,615);await capture('sea-minato-quay','Existing Minato ferry harbour and horizon from the public quay.');}
   report.mainland='not present in this build';
   assert.equal(baseline,false,'Expected Shiosaki review build; the live build need not ship Shiosaki');
  } else {
   await point(2.15,-76.4,8,-76.4,439);
   await page.evaluate(()=>__JOHANSSON_AUDIT__.interact());
   await page.getByRole('heading',{name:'Minato to Shiosaki'}).waitFor({timeout:8000});
   await page.getByRole('button',{name:/Board the launch|Wait and board/}).click();
   await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.crossing?.destination==='mainland',{}, {timeout:30000});
   if(wants('sea')){
    await page.evaluate(()=>__JOHANSSON_AUDIT__.step(4000));
    await capture('sea-launch-approach','Horizon, layered shore silhouettes, hull-to-water contact in transit.');
    await page.evaluate(()=>__JOHANSSON_AUDIT__.step(8200));
   }else await page.evaluate(()=>__JOHANSSON_AUDIT__.step(12200));
   assert.equal(await page.evaluate(()=>JSON.parse(render_game_to_text()).island.location),'mainland');
   report.mainland='arrived by normal launch interaction';
   if(wants('mainland')){
    for(const [name,x,z,tx,tz,focus] of [
     ['landing',0,MAINLAND.landing[2],0,15,'Readable first decision from the passenger berth.'],
     ['fish-lane',-2.2,10.4,-5.7,11.15,'Sign proportions, trade purpose and actual façade depth.'],
     ['station',0,19,0,33,'Station reads as a landmark from the public approach.'],
     ['concourse',0,31,0,45,'Moving shade, ticket-gate readability and train reveal.']
    ]){
     await point(...mainlandWorld(x,z),...mainlandWorld(tx,tz),615);
     await capture('shiosaki-'+name,focus);
    }
    await walk('shiosaki-concourse-walk','Gate and train reveal in the normal camera.');
    if(args.includes('--net-loft')){
     await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.scene.getObjectByName('Net Loft · Blender shell and equipment')?.visible);
     const proof=await page.evaluate(()=>{
      const a=window.__JOHANSSON_AUDIT__,m=a.scene.getObjectByName('Net Loft · Blender shell and equipment');
      const old=a.scene.getObjectByName('Net mending yard · cream');
      const maps=new Set(),normalMaps=new Set();let meshes=0,triangles=0;
      m.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
       if(o.material.map)maps.add(o.material.map.uuid);
       if(o.material.normalMap)normalMaps.add(o.material.normalMap.uuid);}});
      return {meshes,maps:maps.size,normalMaps:normalMaps.size,triangles,fallbackVisible:old?.visible};
     });
     assert.ok(proof.meshes<=11&&proof.maps>=7&&proof.normalMaps>=6&&proof.triangles<28000&&proof.fallbackVisible===false);
     report.netLoft=proof;
     await point(...mainlandWorld(1.68,10.07),...mainlandWorld(8.15,13.07),615);
     await capture('shiosaki-net-loft','Street view: actual clay tile courses, nested windows, shade, net rack and bench.');
     await point(...mainlandWorld(2.94,15.46),...mainlandWorld(7.10,13.27),995);
     await capture('shiosaki-net-loft-afternoon','Low light reveals the mesh and floats without crowding the approach.');
     await point(...mainlandWorld(3.95,12.60),...mainlandWorld(5.60,12.60),615);
     await page.keyboard.press('e');
     await page.getByText('After a fishing trip, the crew rinses the salt out of the mesh',{exact:false}).first().waitFor({state:'visible',timeout:10000});
    }
    if(args.includes('--fish-detail')){
     await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.scene.getObjectByName('Morning Fish · Blender frontage')?.visible);
     const proof=await page.evaluate(()=>{
      const a=window.__JOHANSSON_AUDIT__,m=a.scene.getObjectByName('Morning Fish · Blender frontage');
      const old=a.scene.getObjectByName('Fish counter · lime');
      const maps=new Set(),normalMaps=new Set();let meshes=0;
      m.traverse(o=>{if(o.isMesh){meshes++;if(o.material.map)maps.add(o.material.map.uuid);
        if(o.material.normalMap)normalMaps.add(o.material.normalMap.uuid);}});
      return {meshes,maps:maps.size,normalMaps:normalMaps.size,fallbackVisible:old?.visible};
     });
     assert.ok(proof.meshes===11&&proof.maps>=8&&proof.normalMaps>=6&&proof.fallbackVisible===false);
     report.fishFrontage=proof;
     await point(...mainlandWorld(-3.48,9.10),...mainlandWorld(-6.19,11.50),615);
     await capture('morning-fish-close','Eye-level view of shutter rails, tile, grain and drain.');
     await point(...mainlandWorld(-3.48,9.10),...mainlandWorld(-6.19,11.50),1115);
     await capture('morning-fish-close-dusk','Close view of the same doorway after the shutter drops.');
    }
    if(args.includes('--shiosaki-rhythm')){
     const reportCounter=()=>page.evaluate(()=>{
      const a=window.__JOHANSSON_AUDIT__,s=a.scene.getObjectByName('Mainland fishing town · fish counter and the net lane'),visible=n=>s?.getObjectByName(n)?.visible;
      return {fish:visible('Morning catch · ice'),cover:visible('Morning Fish · rolled-out counter cover'),shutter:visible('Morning Fish · sliding service shutter')};
     });
     const fishShot=minute=>point(...mainlandWorld(-2.2,10.4),...mainlandWorld(-5.7,11.15),minute);
     await fishShot(615);
     if(!args.includes('--reference-before'))await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.scene.getObjectByName('Morning catch · ice')?.visible);
     if(!args.includes('--reference-before'))assert.deepEqual(await reportCounter(),{fish:true,cover:false,shutter:false});
     await capture('morning-fish-open','In daytime, seafood and ice are on the weather-sheltered counter.');
     await fishShot(1115);
     if(!args.includes('--reference-before'))await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.scene.getObjectByName('Morning Fish · sliding service shutter')?.visible);
     if(!args.includes('--reference-before'))assert.deepEqual(await reportCounter(),{fish:false,cover:true,shutter:true});
     await capture('morning-fish-dusk','At dusk, the same shop is closed, with covered equipment and a lowered shutter.');
     await point(...mainlandWorld(0,20),...mainlandWorld(0,35),1115);
     await capture('station-evening','The town clock casts an amber key against cool coastal shadow from the player’s lens.');
     await point(...mainlandWorld(0,30.5),...mainlandWorld(0,45),1115);
     await capture('station-concourse-evening','Warm fixtures on their existing circuit, with the station ceiling and readable floor contact.');
    }
    if(args.includes('--inspect-grid')){
     await point(...mainlandWorld(0,30.5),...mainlandWorld(0,45),1115);
     const setOpen=ids=>page.evaluate(ids=>{
      const a=__JOHANSSON_AUDIT__,station=a.scene.getObjectByName('Shiosaki Station'),u=station.userData.utilities;
      u.setOpen(ids);
      const glow=[];
      station.traverse(o=>{if(o.material?.userData?.powerCircuit?.startsWith('vault-'))glow.push(o.material.emissiveIntensity);});
      return {vault:u.isPowered('vault-1-0'),waiting:u.isPowered('waiting-0'),coach:u.isPowered('coach-1-0'),glow};
     },ids);
     const on=await setOpen([]);
     await capture('new-grid-energized','Station and coach supplies independent; all station branches energized.');
     const isolated=await setOpen(['vault-junction']);
     await capture('new-grid-vault-off','Only the vault branch is isolated; waiting room and coach remain fed.');
     assert.ok(on.vault&&on.waiting&&on.coach&&on.glow.some(n=>n>0));
     assert.ok(!isolated.vault&&isolated.waiting&&isolated.coach&&isolated.glow.length&&isolated.glow.every(n=>n===0));
     await setOpen([]);
    }
    if(args.includes('--inspect-atlas')){
     const atlasReady=()=>{const m=__JOHANSSON_AUDIT__.scene.getObjectByName('Shiosaki concourse · unwrapped paving');return m?.material.aoMap?.image?.width===1024&&m.material.aoMap.channel===1&&m.geometry.hasAttribute('uv1');};
     await page.waitForFunction(atlasReady);
     await point(...mainlandWorld(0,30.5),...mainlandWorld(0,45),615);
     await capture('new-apron-day','New ceiling and atlas in daylight.');
     await page.evaluate(()=>__JOHANSSON_AUDIT__.scene.traverse(o=>{if(o.name==='Shiosaki concourse · unwrapped paving')o.material.aoMapIntensity=0;}));
     await capture('new-apron-ao-off','Same view and materials, contact bake disabled.');
     await page.evaluate(()=>__JOHANSSON_AUDIT__.scene.traverse(o=>{if(o.name==='Shiosaki concourse · unwrapped paving')o.material.aoMapIntensity=.84;}));
     await point(...mainlandWorld(0,30.5),...mainlandWorld(0,45),1115);
     await capture('new-apron-dusk','Same station under dusk lights.');
    }

   }
  }
 }
 if(!report.fixtures.length&&!(only==='mainland'&&report.mainland==='not present in this build'))throw Error('No benchmark captures');
 assert.deepEqual(report.errors,[],'Runtime, graphics or local asset errors');
}catch(e){report.failure={phase,message:e.message};throw e;}
finally {try{await browser.close();}finally{await writeFile(resolve(output,'report.json'),JSON.stringify(report,null,2)+'\n');}}
