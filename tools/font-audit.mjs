// Which typeface actually draws the island's Latin words, including all ten macrons and every plain vowel.
//   TOWN_CHROMIUM_PATH=/usr/bin/chromium node tools/font-audit.mjs [out-dir]
// The owner's 27 November UI direction replaces LINE Seed JP with one complete, self-hosted Figtree variable family.
// Inspect real rendered glyphs at several weights: no mixed faces within a word, no missing macrons or system-font pass.
// This is an offline typography check, not a game startup check. Hold the boot import, block nonlocal requests and
// expose the existing title for measurement; never construct the town or wait for its renderer.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),site=resolve(root,'..'),name=root.slice(site.length+1);
const out=resolve(process.argv[2]||resolve(root,'output/font-audit'));await mkdir(out,{recursive:true});
const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.webmanifest':'application/manifest+json'};
const server=createServer(async(req,res)=>{try{const path=decodeURIComponent(new URL(req.url,'http://x').pathname);
 const file=resolve(site,'.'+(path.endsWith('/')?path+'index.html':path));if(!file.startsWith(site+sep))throw Error('outside');
 const bytes=await readFile(file);res.writeHead(200,{'content-type':TYPES[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(bytes);}catch{res.writeHead(404);res.end();}});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({executablePath:process.env.TOWN_CHROMIUM_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
const report={viewport:[390,664],physicalDevice:false,requiresGameBoot:false,network:{externalBlocked:[],fonts:[],bootHeld:false},elements:{},failures:[]};
let releaseBoot;const bootHold=new Promise(resolve=>{releaseBoot=resolve;});
try{
 const context=await browser.newContext({viewport:{width:390,height:664},deviceScaleFactor:3,isMobile:true,hasTouch:true,serviceWorkers:'block',reducedMotion:'reduce'});
 await context.route('**/*',async route=>{
  const request=route.request(),url=new URL(request.url());
  if(url.origin!==origin){report.network.externalBlocked.push({url:url.href,type:request.resourceType()});await route.abort('blockedbyclient');return;}
  if(/\/runtime\/boot-[A-Za-z0-9_-]+\.js$/.test(url.pathname)){report.network.bootHeld=true;await bootHold;try{await route.abort('aborted');}catch{}return;}
  if(request.resourceType()==='font')report.network.fonts.push(url.pathname);
  await route.continue();
 });
 const page=await context.newPage();
 await page.goto(`${origin}/${name}/`,{waitUntil:'domcontentloaded',timeout:30000});
 await page.waitForSelector('#titleLogo .logo-main',{state:'attached',timeout:10000});
 const LONG='āēīōūĀĒĪŌŪ',PROBE='JOHANSSON WORLD Sakura Shōten Kōji Ōshiro Aa Ee Ii Oo Uu';
 const weights=[300,400,500,600,700,800,900];
 await page.evaluate(({long,probe,weights})=>{
  // Layout only: the unchanged title becomes visible without claiming that the island is ready or clicking Start.
  document.querySelector('#start').classList.remove('loading-island');
  const enter=document.querySelector('#enter');enter.classList.remove('loading');
  const add=(id,text,weight)=>{const p=document.createElement('p');p.id=id;p.textContent=text;p.dataset.fontAudit='';p.style.cssText=`position:fixed;left:0;top:0;opacity:.01;pointer-events:none;font:normal ${weight} 20px var(--world-font)`;document.body.append(p);};
  add('fontAuditLong',long,700);for(const weight of weights)add('fontAuditWeight'+weight,probe+' '+long,weight);
 },{long:LONG,probe:PROBE,weights});
 const loaded=await page.evaluate(async({text,weights})=>{
  const loads=await Promise.all(weights.map(w=>document.fonts.load(`${w} 20px Figtree`,text)));await document.fonts.ready;
  return loads.map((fonts,i)=>({weight:weights[i],faces:fonts.map(f=>({family:f.family,weight:f.weight,status:f.status}))}));
 },{text:PROBE+' '+LONG,weights});report.loaded=loaded;
 const fail=message=>report.failures.push(message);
 for(const load of loaded)if(!load.faces.length||load.faces.some(f=>f.status!=='loaded'))fail(`Figtree weight ${load.weight} did not load from the local faces`);
 const cdp=await context.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const {root:doc}=await cdp.send('DOM.getDocument');
 const drawn=async selector=>{const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:doc.nodeId,selector});if(!nodeId)return null;
  const {fonts}=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});return fonts.map(f=>({family:f.familyName,web:f.isCustomFont,glyphs:f.glyphCount}));};
 const selectors={wordmark:'#titleLogo .logo-main',world:'#titleLogo .logo-town',tag:'.title-tag',stamp:'.title-wip',player:'#titlePlayerName',load:'#titleLoad',long:'#fontAuditLong',...Object.fromEntries(weights.map(w=>['weight'+w,'#fontAuditWeight'+w]))};
 for(const [key,selector] of Object.entries(selectors)){
  const element=await page.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const c=getComputedStyle(e);return {text:e.textContent.trim(),fontFamily:c.fontFamily,weight:c.fontWeight};},selector),faces=await drawn(selector);
  if(!faces||!element){fail(`${key}: ${selector} is not on the title screen`);continue;}
  report.elements[key]={...element,faces};
  if(!faces.length||!faces.some(f=>f.glyphs>0))fail(`${key}: no rendered glyphs to inspect`);
  const other=faces.filter(f=>!/^Figtree(?:\s|$)/.test(f.family)||!f.web);
  if(other.length)fail(`${key}: Latin glyphs drawn by ${other.map(f=>f.family+(f.web?'':' (system)')).join(', ')} instead of the self-hosted Figtree family`);
  if(/^weight/.test(key)&&element.weight!==key.slice('weight'.length))fail(`${key}: requested variable weight was not retained (${element.weight})`);
 }
 for(const file of ['figtree-latin-wght-normal.woff2','figtree-latin-ext-wght-normal.woff2'])if(!report.network.fonts.some(url=>url.endsWith('/'+file)))fail(file+' was not requested from this site');
 for(const request of report.network.externalBlocked)if(request.type==='font'||/fonts\.(googleapis|gstatic)\.com/.test(request.url))fail('External font dependency: '+request.url);
 if(!report.network.bootHeld)fail('The real-game boot import was not held; this audit must remain a typography-only check');
 report.gameRunning=await page.evaluate(()=>!!window.__JOHANSSON_RUNNING__);if(report.gameRunning)fail('The game unexpectedly started during the font audit');
 await page.locator('[data-font-audit]').evaluateAll(nodes=>nodes.forEach(n=>n.remove()));
 const logo=await page.locator('#titleLogo').boundingBox();
 if(logo)await page.screenshot({path:resolve(out,'title-wordmark.png'),clip:{x:Math.max(0,logo.x-20),y:Math.max(0,logo.y-12),width:Math.min(390,logo.width+40),height:logo.height+24}});
 await page.screenshot({path:resolve(out,'title-phone.png')});
}catch(error){report.failures.push(String(error.message||error).split('\n')[0]);}
finally{releaseBoot();await browser.close();server.close();}
report.passed=report.failures.length===0;
await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,1)+'\n');
for(const [key,e] of Object.entries(report.elements))console.log(key.padEnd(9),JSON.stringify(e.text).slice(0,48).padEnd(50),e.faces.map(f=>`${f.family} ×${f.glyphs}`).join(' + '));
for(const f of report.failures)console.log('FAIL',f);
console.log(report.passed?'font audit: self-hosted Figtree for every Latin glyph and weight, including all ten macrons':'font audit failed');
process.exit(report.passed?0:1);
