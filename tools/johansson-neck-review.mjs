// Fixed front/profile gameplay review and deterministically advanced walk.
// Serve the compiled build first: python3 tools/serve-audit.py --port 8785
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { chromium } from 'playwright';
const output=process.env.JOHANSSON_REVIEW_DIR||'output/neck-review';
await mkdir(output,{recursive:true});
const browser=await chromium.launch({
 executablePath:process.env.ANIME_BENCH_CHROMIUM||undefined,
 args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader']
});
const profile=process.argv.includes('--safe')?'safe':'full';
const page=await browser.newPage({viewport:{width:980,height:720},timezoneId:'Asia/Tokyo',serviceWorkers:'block'});
const errors=[];
try{
 await page.addInitScript(()=>{const D=Date,t=D.parse('2026-10-03T03:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[t]));}static now(){return t;}};
  localStorage.setItem('johansson-town-view','third');});
 await page.route('https://fonts.googleapis.com/**',r=>r.fulfill({contentType:'text/css',body:''}));
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error'&&/framebuffer|shader|WebGL|INVALID_|NaN/i.test(m.text())) errors.push(m.text());});
 await page.goto('http://127.0.0.1:8785/johansson-town/?audit&visual-audit&graphics='+profile,{waitUntil:'domcontentloaded'});
 await page.locator('#enter').click({timeout:95000});
 await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp,null,{timeout:210000});
 const shot=(name)=>page.locator('#game').screenshot({path:output+'/'+name+'.png',timeout:85000});
 const state=await page.evaluate(()=>{
  const a=__JOHANSSON_AUDIT__;a.renderFrozen=false;a.setTime(615);a.teleport(2,-18,0,0);a.hud.photo(true);
  a.step(160);
  const j=a.johansson,h=j.avatar.face.head;
  return {ink:__JOHANSSON_LOOK__?.ink,visible:j.root.visible,masked:!!h.geometry.getAttribute('ink'),recipe:j.avatar.recipe.name};
 });
 assert.equal(state.ink,profile==='full');assert.equal(state.recipe,'Johansson');assert.ok(state.visible&&state.masked);
 for(const [name,minute,x,z] of [['face-day',615,.85,-2.62],['profile-dusk',1115,2.52,-1.06],['rear-dusk',1115,.77,2.74]]){
  await page.evaluate(({minute,x,z})=>{
   const a=__JOHANSSON_AUDIT__;a.setTime(minute);
   const p=a.player.position;
   a.camera={pos:[p[0]+x,p[1]+1.39,p[2]+z],at:[p[0],p[1]+1.06,p[2]]};a.render();
  },{minute,x,z});
  await shot(name);
 }
 await page.evaluate(()=>{const a=__JOHANSSON_AUDIT__;a.camera=null;a.setTime(615);a.teleport(2,-18,0,0);a.step(220);});
 const start=await page.evaluate(()=>__JOHANSSON_AUDIT__.player.position);
 const motion=[];
 await page.keyboard.down('w');
 try{
  for(let i=0;i<4;i++){
   motion.push(await page.evaluate(()=>{const a=__JOHANSSON_AUDIT__;a.step(180);
    const j=a.johansson.avatar,b=j.bones;
    return {player:a.player.position,head:b.head.rotation.y,shoulders:[b.shoulderL.rotation.x,b.shoulderR.rotation.x]};
   }));
   if(i===1||i===3)await shot('walk-'+(i+1));
  }
 }finally{await page.keyboard.up('w');}
 const end=motion.at(-1).player;
 assert.ok(Math.hypot(start[0]-end[0],start[2]-end[2])>.25);assert.deepEqual(errors,[]);
 await writeFile(output+'/report.json',JSON.stringify({profile,state,start,end,motion,errors},null,2));
}finally{await browser.close();}
