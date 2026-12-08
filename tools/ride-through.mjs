// A ride through Minato, the way the driving-towns skill checks a town: "a full lap in both directions at normal speed,
// one slow approach to each stop and one wet-night pass". Boots the whole game in software Chromium (as
// cloud-boot-smoke.mjs does), stands Johansson along each leg in third person, lets the lens settle as play would, and
// records where it was pushed in (a pole, an awning or a sign in the camera's path) or jumped between two steps (a
// flicking boom). Photographs each leg's start, middle and end by day and the wet-night pass.
//   node tools/ride-through.mjs [--source] [out-dir]          (about 6 to 10 minutes on a 4-core cloud machine)
// Writes report.json and the photographs to output/ride-through/ (out of the site). Exits 1 on a page error.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,extname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {MAIN_ROAD} from '../src/world/main-road.js';

export const RIDE=Object.freeze({
 /** Normal speed: a sample every 3 m (a second on a bicycle); the slow approach every 0.75 m (walking). */
 step:3,slowStep:.75,
 /** A lens pulled closer than this outdoors is crowded by something; a jump bigger than this between samples flicks. */
 crowded:1.6,jump:.9,settle:450,
 legs:Object.freeze([
  {name:'Main Street, north to the harbour',points:[[MAIN_ROAD.x,19],[MAIN_ROAD.x,-35]]},
  {name:'The office crossing and the quay',points:[[0,-36],[16,-36]]},
  {name:"Kitahama's south lane",points:[[6,46],[42,46]]},
  {name:'The west coast walk',points:[[-36.7,-20],[-36.7,40]]},
 ]),
 slow:Object.freeze({name:'Slow approach to Sakura Shōten on the west footway',points:[[-6.6,-8],[-6.6,-26]]}),
 night:Object.freeze({minutes:22*60+15,rain:true}),
});

const here=dirname(fileURLToPath(import.meta.url)),root=resolve(here,'..'),site=resolve(root,'..');
function samples(points,step){
 const out=[];for(let i=1;i<points.length;i++){const [a,b]=[points[i-1],points[i]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step));
  for(let k=i===1?0:1;k<=n;k++){const t=k/n;out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]))]);}}
 return out;
}
export const rideSamples=samples;

if(import.meta.url===`file://${process.argv[1]}`){
 const args=process.argv.slice(2),SOURCE=args.includes('--source');
 const out=resolve(args.find(a=>!a.startsWith('--'))||resolve(root,'output/ride-through'));await mkdir(out,{recursive:true});
 const TYPES={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.glb':'model/gltf-binary','.svg':'image/svg+xml','.hdr':'application/octet-stream','.wasm':'application/wasm'};
 const sourcePage=html=>html.replace(/<link rel="modulepreload" data-town-runtime[^>]*>\n?/g,'').replace(/import\(['"]\.\/runtime\/boot-[^'"]+['"]\)/g,"import('./src/boot.js')").replace(/from ['"]\.\/runtime\/audio-[^'"]+['"]/g,"from './src/audio/town-audio.js?snappy=1'").replace(/window\.JOHANSSON_FEED_MODULE="[^"]+"/,'window.JOHANSSON_FEED_MODULE="./src/feed/mount.js"').replace(/window\.JOHANSSON_PORTRAIT_MODULE="[^"]+"/,'window.JOHANSSON_PORTRAIT_MODULE="./src/avatars/guide-portraits.js"');
 const server=createServer(async(req,res)=>{try{const path=decodeURIComponent(new URL(req.url,'http://x').pathname);const file=resolve(site,'.'+(path.endsWith('/')?path+'index.html':path));if(!file.startsWith(site))throw Error('outside');
  let body=await readFile(file);if(SOURCE&&file===resolve(root,'index.html'))body=sourcePage(body.toString());res.writeHead(200,{'content-type':TYPES[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(body);}catch{res.writeHead(404);res.end();}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:process.env.TOWN_CHROMIUM_PATH||'/opt/pw-browsers/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
 const report={physicalDevice:false,legs:[],errors:[]},t0=Date.now(),at=()=>((Date.now()-t0)/1000).toFixed(0)+'s';
 try{
  const context=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'block'});
  await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'12:20',speed:1}));localStorage.setItem('johansson-town-view','third');Element.prototype.requestFullscreen=async()=>{};});
  const page=await context.newPage();page.setDefaultTimeout(900000);page.on('pageerror',e=>report.errors.push(e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/johansson-town/?audit&visual-audit`);
  await page.locator('#enter:not([disabled])').waitFor();await page.locator('#enter').click();
  await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);console.log(at(),'playing');
  await page.addStyleTag({content:'body>*:not(#game){visibility:hidden!important}#game{visibility:visible!important}'});
  const ride=async(leg,step,{minutes=12*60+20,rain=false,label='day',photos=true}={})=>{
   await page.evaluate(([m,r])=>window.__JOHANSSON_AUDIT__.setTime(10002*1440+m,{rain:r}),[minutes,rain]);
   const pts=samples(leg.points,step),rows=[];
   for(const [i,[x,z,yaw]] of pts.entries()){
    const r=await page.evaluate(([x,z,yaw,settle])=>{const a=window.__JOHANSSON_AUDIT__;a.camera=null;a.teleport(x,z,yaw,0);a.step(settle);a.render();const l=a.lens;return {distance:+l.distance.toFixed(2),blocked:!!l.blocked,lens:l.position.map(v=>+v.toFixed(2)),room:a.player.room};},[x,z,yaw,RIDE.settle]);
    rows.push({at:[+x.toFixed(2),+z.toFixed(2)],...r});
    if(photos&&(i===0||i===pts.length-1||i===Math.floor(pts.length/2)))await page.locator('#game').screenshot({path:resolve(out,`${leg.file}-${label}-${i}.png`)});
   }
   const crowded=rows.filter(r=>!r.room&&r.distance<RIDE.crowded).map(r=>r.at),jumps=[];
   for(let i=1;i<rows.length;i++)if(Math.abs(rows[i].distance-rows[i-1].distance)>RIDE.jump)jumps.push({from:rows[i-1].at,to:rows[i].at,distances:[rows[i-1].distance,rows[i].distance]});
   const entry={leg:leg.name,label,samples:rows.length,crowded,jumps,minDistance:Math.min(...rows.map(r=>r.distance))};report.legs.push(entry);console.log(at(),leg.name,label,`${rows.length} samples, ${crowded.length} crowded, ${jumps.length} jumps`);
   return entry;
  };
  const file=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  for(const leg of RIDE.legs){
   await ride({...leg,file:file(leg.name)},RIDE.step,{label:'day'});
   await ride({...leg,name:leg.name+' (back)',points:[...leg.points].reverse(),file:file(leg.name)+'-back'},RIDE.step,{label:'day'});
  }
  await ride({...RIDE.slow,file:'slow-approach'},RIDE.slowStep,{label:'day'});
  for(const leg of RIDE.legs.slice(0,3))await ride({...leg,file:file(leg.name)},RIDE.step*2,{...RIDE.night,label:'wet-night'});
 }finally{await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,1)+'\n');await browser.close();server.close();}
 const crowded=report.legs.reduce((s,l)=>s+l.crowded.length,0),jumps=report.legs.reduce((s,l)=>s+l.jumps.length,0);
 console.log(JSON.stringify({legs:report.legs.length,crowded,jumps,errors:report.errors}));
 if(report.errors.length)process.exit(1);
}
