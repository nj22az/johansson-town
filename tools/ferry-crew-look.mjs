// Source-game software evidence of the SAME crew actors signing on and off.
// Run alone after the shared browser slot is released:
// TOWN_CHROMIUM_PATH=/usr/bin/chromium node tools/ferry-crew-look.mjs [out-dir] [--runtime]
// Source modules are the default; --runtime requires a freshly generated runtime.
// The clock jumps only between the morning and evening sequences. No crew actor is
// positioned, hidden, cloned or reparented by this tool. The normal game does it all.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {townRoot as root,createFerryLookServer,captureFerrySourceIdentity,finishFerrySourceIdentity,launchFerryLookBrowser,openFerryLookPage,closeFerryLookPage,captureFerryFrame,escapeCaptureHtml,ferryLookFrameTiming,ferryLookFrameInterval,ferryLookAnimatorTiming} from './ferry-look-support.mjs';
const args=process.argv.slice(2),runId='ferry-crew-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const source=!args.includes('--runtime'),out=resolve(args.find(a=>!a.startsWith('--'))||resolve(root,'output',runId));
await mkdir(out,{recursive:true});
const server=await createFerryLookServer({source});
const sourceIdentity=await captureFerrySourceIdentity({source}),sourceFiles=sourceIdentity.files;
const FRAME_MS=1000/60;
const report={runId,startedAt:new Date().toISOString(),sourceFiles,sourceIdentity,source,softwareRendering:true,physicalDevice:false,hardwarePerformanceValid:false,viewport:[1600,1000],supportChecks:{rootAnchor:'Continuous capsule movement floor or finite shore; maximum3mm anchor error.',visibleShoes:'Independent actual merged gangway solid envelope, including cleat tops/risers, adjoining ferry floors and finite shore; maximum1mm penetration along the actual face unit normal.'},setup:'Normal 06:04 start. No crew actor placement. Observer player placed on the quay. Unpaused ordinary gameplay-camera sequences use the normal simulation plus explicit audit time steps on software Chromium; only an inter-sequence clock jump to 23:09:45.',errors:[],issues:[],shots:[],timeline:[],motion:{method:'Playwright video plus timed unpaused game diagnostics',pausedScreenshotHook:false,stepping:{maximumRequestedMilliseconds:FRAME_MS,policy:'Each explicit request, including waiting and look input, is at most 1000/60 ms. The normal unpaused loop also runs. Request frequency is not proof of one animator update or one rendered frame; actual animator dt, clock advance and rAF opportunities are recorded separately.'},sequences:[]}};
let browser,session;
try{
 assert.ok(!sourceIdentity.runtime||sourceIdentity.runtime.matchesCurrentSources,'runtime capture requires a freshly generated current-source build');
 browser=await launchFerryLookBrowser();
 session=await openFerryLookPage({browser,url:server.url,out,errors:report.errors});
 const {page}=session;report.motion.videoOpenedWall=session.videoOpenedWall;
 const initial=await page.evaluate(async()=>{
  const a=window.__JOHANSSON_AUDIT__,w=a.world,names=['Mr Fujita','Chin','Erik','Kōji'];a.frozen=true;a.renderFrozen=false;a.activities.close();
  const {createFerryGroundSample}=await import('./src/world/ferry-ground-sample.js'),diagnostics=window.__FERRY_LOOK_DIAGNOSTICS__;
  window.__CREW_LOOK_CONTACT__=diagnostics.createShoeContactReader(w.ferry,createFerryGroundSample(w.ferry));
  const observer={x:2,z:-66},navigation=a.navigation(observer.x,observer.z,.32);
  if(!navigation.route||navigation.staticBlocked)throw Error('Observer setup is not supported clear pier ground: '+JSON.stringify(navigation));
  const plank=w.ferry.ferry.userData.gangway,at=plank.localToWorld(plank.position.clone().set(2,.03,0));
  observer.yaw=Math.atan2(observer.x-at.x,observer.z-at.z);
  a.teleport(observer.x,observer.z,observer.yaw,0);
  window.__CREW_FILM_ACTORS__=names.map(name=>({name,g:w.people.find(p=>p.profile.name===name)?.g||w.neighbours?.find(g=>g.userData.name===name)||(name==='Mr Fujita'?w.portShed.fujita:null)})).filter(p=>p.g);
  const minutes=JSON.parse(window.render_game_to_text()).minutes;
  return {minutes,observer:{...observer,position:a.player.position,navigation},actors:window.__CREW_FILM_ACTORS__.map(({name,g})=>{
   const actor=g.userData.character||(name==='Mr Fujita'?w.portShed.actor:null),m=actor?.avatar?.measure;
   diagnostics.observeAnimator(actor,g,name);
   return {name,uuid:g.uuid,source:g.userData.visualSource,position:g.getWorldPosition(g.position.clone()).toArray(),shoulderEnvelope:m?2*(m.shoulderX+m.armR):null};
  })};
 });
 report.initial=initial;assert.ok(initial.minutes%1440<365,'the game must begin before sign-on, never with station-seeded crew');
 const day=Math.floor(initial.minutes/1440);await page.evaluate(m=>window.__JOHANSSON_AUDIT__.setTime(m),day*1440+364.95);
 const sample=async ms=>page.evaluate(ms=>{
  const a=window.__JOHANSSON_AUDIT__,simulation=window.__FERRY_LOOK_DIAGNOSTICS__.step(ms),w=a.world,ship=w.ferry.ferry,gangway=ship.userData.gangway,contact=window.__CREW_LOOK_CONTACT__;contact.prepare();
   const crew=a.ferryCrew;
   return {minutes:JSON.parse(window.render_game_to_text()).minutes,simulation,paused:a.paused,frozen:a.frozen,cameraOverride:a.camera!==null,observer:a.player,lens:a.lens,berth:w.ferry.berth,operation:w.ferry.operation?.stage||null,
   motionActive:crew.some(c=>['approaching','boarding','alighting','to-exit','returning'].includes(c.mode)||['walking','climbing','turning'].includes(c.state)),
   actors:window.__CREW_FILM_ACTORS__.map(({name,g})=>{const c=a.ferryCrew.find(c=>c.name===name),p=g.getWorldPosition(g.position.clone()),q=gangway.worldToLocal(p.clone()),actor=g.userData.character||(name==='Mr Fujita'?w.portShed.actor:null);
    return {name,uuid:g.uuid,position:p.toArray(),parent:g.parent===ship?'ship':'shore',visible:g.visible,owned:!!g.userData.ferryCrewOwned,aboard:!!g.userData.aboardFerry,walking:!!g.userData.walking,mode:c?.mode||'ashore',state:c?.state||g.userData.activity,atStation:!!c?.atStation,post:c?.post||null,blocked:c?.blocked||null,plank:[q.x,q.y,q.z],visualReady:!!g.userData.visualReady,rigHeight:actor?.height??null,movementSupport:contact.movementSupport(p.x,p.z,p.y),physical:contact.support(p.x,p.z,p.y),shoes:contact.shoes(actor,g,name)};})};
 },ms);
 const shot=async(sequence,label,state,view='gameplay',focus=null)=>{
  const name=`${String(report.shots.length+1).padStart(2,'0')}-${sequence}-${label.replace(/[^a-z0-9]+/gi,'-').toLowerCase()}-${view}.png`;
  const focusWorld=view==='duty'?state.actors.find(p=>p.name===focus)?.position:null;
  const camera=await captureFerryFrame(page,{out,file:name,view,focusWorld});
  report.shots.push({file:name,sequence,label,view,focus,camera,state});console.log('photographed',name);
 };
 const runSequence=async(sequence)=>{
  const seen=new Set(),plankShots=new Set();let state=await sample(0),seconds=0;
  await shot(sequence,'whole-pier-before',state,'pier');
  await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.camera=null;a.frozen=false;window.__FERRY_LOOK_MOTION__=true;});
  await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  const motion={sequence,startWall:Date.now(),startTownMinutes:state.minutes,ordinaryGameplayCamera:true,unpaused:true,frameTimingStart:await ferryLookFrameTiming(page),animatorTimingStart:await ferryLookAnimatorTiming(page)};report.motion.sequences.push(motion);
  if(sequence==='sign-on'){
   for(const key of ['l','j']){
    await page.keyboard.down(key);
    for(let frame=0;frame<8;frame++){state=await sample(FRAME_MS);seconds+=FRAME_MS/1000;report.timeline.push({sequence,seconds,explicitStepMilliseconds:FRAME_MS,stepClass:state.motionActive?'crew-motion':'stationary-waiting',lookInput:key,...state});}
    await page.keyboard.up(key);
   }
   report.motion.controls=['START click','normal look right/left using L/J'];
  }
  for(;seconds<420;){
   const ms=FRAME_MS;state=await sample(ms);assert.equal(state.paused,false,'motion evidence must be unpaused');assert.equal(state.frozen,false,'motion evidence cannot use the paused screenshot hook');assert.equal(state.cameraOverride,false,'ordinary gameplay motion cannot have a camera override');seconds+=ms/1000;report.timeline.push({sequence,seconds,explicitStepMilliseconds:ms,stepClass:state.motionActive?'crew-motion':'stationary-waiting',...state});
   for(const p of state.actors){
    assert.equal(p.uuid,initial.actors.find(q=>q.name===p.name).uuid,'crew actor identity changed');
    if(p.owned)assert.equal(p.visible,true,p.name+' became invisible during a ferry journey');
    if(['boarding','alighting'].includes(p.mode)){assert.ok(p.movementSupport,p.name+' has no real capsule movement floor or finite shore');assert.ok(Math.abs(p.position[1]-p.movementSupport.y)<.003,p.name+' capsule root anchor leaves its movement floor by more than3mm');assert.ok(p.physical,p.name+' has no independent actual visible-solid support');}
    if(['boarding','alighting'].includes(p.mode)&&!p.shoes.available&&!report.issues.some(x=>x.kind==='shoe-diagnostics-unavailable'&&x.name===p.name))report.issues.push({kind:'shoe-diagnostics-unavailable',name:p.name,reason:p.shoes.reason,minutes:state.minutes});
    if(['boarding','alighting'].includes(p.mode)&&p.shoes.available)for(const [side,foot]of Object.entries(p.shoes.feet)){
     if((foot.unsupported||foot.edgeUnsupported)&&!report.issues.some(x=>x.kind==='shoe-support-missing'&&x.name===p.name&&x.side===side))report.issues.push({kind:'shoe-support-missing',name:p.name,side,vertices:foot.unsupported,edgeIntersections:foot.edgeUnsupported,firstUnsupported:foot.firstUnsupported,firstUnsupportedEdge:foot.firstUnsupportedEdge,minutes:state.minutes});
     if(foot.minClearance!==null&&foot.minClearance<-.001){const issue=report.issues.find(x=>x.kind==='shoe-penetration'&&x.name===p.name&&x.side===side);if(!issue)report.issues.push({kind:'shoe-penetration',name:p.name,side,clearance:foot.minClearance,minimum:foot.minimum,tolerance:.001,minutes:state.minutes});else if(foot.minClearance<issue.clearance){issue.clearance=foot.minClearance;issue.minimum=foot.minimum;issue.worstAt=state.minutes;}}
    }
    if(['boarding','alighting'].includes(p.mode)&&['Mr Fujita','Chin'].includes(p.name)&&Math.abs(p.plank[2])<.7&&p.plank[0]>=0&&p.plank[0]<=4){
     const band=Math.min(4,Math.floor(p.plank[0])),key=p.name+':'+band;
     if(!plankShots.has(key)){plankShots.add(key);await shot(sequence,p.name+'-plank-'+band,state,'gameplay',p.name);}
    }
    if(p.mode==='approaching'&&!seen.has('approach')){seen.add('approach');await shot(sequence,'shore-approach',state);}
    if(p.state==='waiting at gangway queue'&&!seen.has('queue')){seen.add('queue');await shot(sequence,'separate-shore-queue',state);}
    if(p.mode==='to-exit'&&!seen.has('exit')){seen.add('exit');await shot(sequence,'walking-from-stations',state);}
    if(p.mode==='returning'&&!seen.has('return')){seen.add('return');await shot(sequence,'walking-home-from-gangway',state);}
   }
   const targets=state.actors.filter(p=>p.name!=='Kōji'||p.owned||p.aboard);
   const complete=sequence==='sign-on'?targets.filter(p=>p.name!=='Kōji').every(p=>p.aboard&&p.atStation):targets.filter(p=>p.name!=='Kōji').every(p=>!p.owned&&!p.aboard);
   if(complete){
    motion.endWall=Date.now();motion.endTownMinutes=state.minutes;motion.complete=true;
    motion.frameTimingEnd=await ferryLookFrameTiming(page);motion.rendering=ferryLookFrameInterval(motion.frameTimingStart,motion.frameTimingEnd);
    motion.animatorTimingEnd=await ferryLookAnimatorTiming(page);
    await page.evaluate(()=>{window.__FERRY_LOOK_MOTION__=false;window.__JOHANSSON_AUDIT__.frozen=true;});
    await shot(sequence,'whole-pier-complete',state,'pier');
    if(sequence==='sign-on')for(const p of state.actors.filter(p=>['Mr Fujita','Chin'].includes(p.name)&&p.atStation))await shot(sequence,p.name+'-duty',state,'duty',p.name);
    return state;
   }
  }
  throw Error(sequence+' did not complete '+JSON.stringify(state));
 };
 report.signOn=await runSequence('sign-on');
 // The existing ferry timetable returns her to Minato before the last watch ends.
 await page.evaluate(m=>window.__JOHANSSON_AUDIT__.setTime(m),day*1440+1409.75);
 report.signOff=await runSequence('sign-off');
 assert.deepEqual(report.errors,[]);report.passed=report.issues.length===0;if(!report.passed)process.exitCode=1;
}catch(e){report.failure=e.stack||e.message;process.exitCode=1;}
finally{
 if(session){report.motion.file=await closeFerryLookPage(session,out,'crew-unpaused.webm');report.motion.finalDiagnostics=session.finalDiagnostics;report.network=session.network;if(report.errors.length){report.passed=false;process.exitCode=1;}}
 await browser?.close();await server.close();
 await finishFerrySourceIdentity(report,{source});
 await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 const esc=escapeCaptureHtml;
 const html='<!doctype html><meta charset="utf-8"><title>Actual crew boarding and alighting</title><style>body{font:16px system-ui;background:#fff5df;color:#33434a;margin:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(400px,1fr));gap:24px}figure{margin:0}img,video{width:100%;display:block}figcaption{padding:8px}p{max-width:75ch}</style><h1>Actual crew boarding and alighting</h1><p>Software game captures. '+esc(report.setup)+'</p><p>Result: '+(report.passed?'passed':'incomplete; see report.json')+'</p>'+(report.motion.file?'<video controls src="'+esc(report.motion.file)+'"></video>':'')+'<main>'+report.shots.map(s=>'<figure><a href="'+esc(s.file)+'"><img src="'+esc(s.file)+'"></a><figcaption>'+esc(s.sequence+' · '+s.label+' · '+s.state.minutes.toFixed(3)+' town minutes')+'</figcaption></figure>').join('')+'</main>';
 await writeFile(resolve(out,'index.html'),html+'\n');console.log(JSON.stringify({passed:!!report.passed,sourceHash:report.finalSourceIdentity.sha256,sourceUnchanged:report.sourceUnchanged,shots:report.shots.length,errors:report.errors,issues:report.issues,failure:report.failure??null}));
}
