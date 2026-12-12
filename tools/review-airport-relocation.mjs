import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {chromium} from 'playwright';
import {mainlandWorld} from '../src/world/mainland-plan.js';
import {SHIOSAKI_AIRPORT as A} from '../src/world/shiosaki-airport-plan.js';
import {QUICK_CROSSING} from '../src/world/ferry-quick-crossing.js';
import {airportWorld} from '../src/world/airport-ground.js';
import {AIRPORT_SHOPS} from '../src/world/airport-district-plan.js';
import {TROPIC_PLACES} from '../src/world/tropical-island.js';
const url=new URL(process.argv[2]||'http://127.0.0.1:8805/review-checkout/'),out=resolve(process.argv[3]||'../airport-proof');
const phone=process.argv.includes('--phone');
url.searchParams.set('audit','');url.searchParams.set('visual-audit','');url.searchParams.set('graphics','safe');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({executablePath:process.env.ANIME_BENCH_CHROMIUM||undefined,
 args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const report={url:url.href,viewport:phone?'390x844 Chromium':'1280x800 Chromium',errors:[],checkpoints:[],physicalSafari:false};
let phase='boot';
try{
 const ctx=await browser.newContext({viewport:phone?{width:390,height:844}:{width:1280,height:800},hasTouch:phone,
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
 phase='walk east through the airport connector';console.log(phase);
 await place(mainlandWorld(43,16.5),mainlandWorld(82,16.5),520);
 const before=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position[0]);
 await page.keyboard.down('w');try{await advance(16000);}finally{await page.keyboard.up('w');}
 const after=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position[0]);
 assert.ok(after-before>=20,'Walking did not clear the old sea/ridge boundary: '+(after-before));
 report.checkpoints.push('Walked through the former headland boundary on the east approach.');
 phase='terminal screenshot';await place(mainlandWorld(96,15.2),mainlandWorld(96,25.9));await snap('shiosaki-airport-mainland');
 phase='buy and check in at Shiosaki';console.log(phase);await place(mainlandWorld(A.counter[0],A.counter[2]),mainlandWorld(A.checkIn[0],A.checkIn[2]),520);
 const ticketBefore=(await where()).ticket;assert.equal(ticketBefore,null);
 await E();await head('Shiosaki Airport');
 assert.equal((await where()).ticket,null,'Opening the airport desk must not buy a ticket');
 await button('Buy Naha return ticket · ¥800').click();
 await button('Check in with one cabin bag').click();
 await button('Board the Naha commuter flight').click();
 await button('Wait until departure').click();
 await button('Board the Naha commuter flight').click();
 await advance(12200);
 await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.location==='naha'&&__JOHANSSON_AUDIT__.player.room==='naha-airport-arrivals');
 report.checkpoints.push('Opening the check-in desk did not buy, then explicit purchase and check-in reached Naha.');
 phase='return to the mainland terminal';console.log(phase);
 await page.evaluate(()=>__JOHANSSON_AUDIT__.stand(0,0,-1.3,0));await advance(160);await E();
 await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.crossing?.destination==='mainland');
 await advance(12200);
 const l=await where(),p=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position),[x,z]=mainlandWorld(A.counter[0],A.counter[2]);
 assert.equal(l.location,'mainland');assert.equal(l.ticket,null);assert.ok(Math.hypot(p[0]-x,p[2]-z)<1);
 report.checkpoints.push('Returned from Naha to the same Shiosaki check-in forecourt.');
 phase='existing launch back to Minato';console.log(phase);
 await place(mainlandWorld(0,-9.1),mainlandWorld(0,-10.31),510);
 await E();await head('Shiosaki to Minato');await button(/Board the launch|Wait and board/).click();
 await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.crossing?.destination==='town');
 await advance(12200);assert.equal((await where()).location,'town');
 phase='Kitano via the existing ferry sign';console.log(phase);
 const q=QUICK_CROSSING.town;await place([q.stand[0]+.68,q.stand[1]],q.at,615);
 await page.locator('#prompt').filter({hasText:'Quick crossing to Kitano-jima'}).waitFor();
 await E();await page.waitForFunction(()=>JSON.parse(render_game_to_text()).island.location==='airport');
 report.checkpoints.push('Kitano remained a ferry destination with the original berth/save key.');
 phase='small Kitano shops';console.log(phase);
 const names=await page.evaluate(()=>{const a=__JOHANSSON_AUDIT__,s=a.scene.getObjectByName('Kitano-jima island');
  const o=[];s?.traverse(x=>{if(x.visible)o.push(x.name);});return o;});
 assert.ok(names.length>0);
 assert.ok(names.every(n=>!/runway|hangar|commuter aircraft|terminal approach/i.test(n)));
 const shop=AIRPORT_SHOPS[0];
 await place(airportWorld(shop.x,shop.z-4.55),airportWorld(shop.x,shop.z-2.65),615);
 await E();await head(shop.title);
 await button('Eat Kitano noodle lunch · ¥280').click();await head('Lunch served');
 await button('Keep exploring').click();
 await place(airportWorld(shop.x+2.6,shop.z-6.1),airportWorld(shop.x+2.35,shop.z),615);await snap('kitano-ferry-market');
 phase='Coral Bay and the beach bar';
 const bar=airportWorld(...TROPIC_PLACES.beachBar);
 await place(airportWorld(-16.9,75),bar,965);
 await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.scene.getObjectByName('The Last Lantern · Blender cabana')?.parent?.visible);
 await snap('kitano-coral-bay');
 report.checkpoints.push('Opened the noodle-shop menu; followed playable fixture to the intact Last Lantern and beach.');
 assert.deepEqual(report.errors,[]);
}catch(e){report.failure={phase,message:e.message};throw e;}
finally{await browser.close();await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');}
