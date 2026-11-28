// Actual scheduled Thuan, fresh workday contexts at 21:29 and 08:29.
// No NPC positions, visibility or ownership flags are set by this runner.
// TOWN_CHROMIUM_PATH=/usr/bin/chromium node tools/ferry-passenger-look.mjs [out-dir] [--runtime]
// Run alone only after the shared GPU/browser slot has been released.
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {townCalendarAt,realTownMinutes} from '../src/town-clock.js';
import {residentPlan} from '../src/people/social.js';
import {RESIDENTS} from '../src/people/residents.js';
import {FERRY_TIMETABLE} from '../src/world/ferry-timetable.js';
import {SAVE_KEY} from '../src/save.js';
import {townRoot as root,createFerryLookServer,captureFerrySourceIdentity,finishFerrySourceIdentity,launchFerryLookBrowser,openFerryLookPage,closeFerryLookPage,captureFerryFrame,escapeCaptureHtml,ferryLookFrameTiming,ferryLookFrameInterval,ferryLookAnimatorTiming} from './ferry-look-support.mjs';
const args=process.argv.slice(2),source=!args.includes('--runtime'),runId='ferry-passenger-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const FRAME_MS=1000/60;
const out=resolve(args.find(a=>!a.startsWith('--'))||resolve(root,'output',runId));await mkdir(out,{recursive:true});
const profile=RESIDENTS.find(p=>p.name==='Thuan');
let workday=null;
for(let offset=0;offset<14;offset++){
 const day=Math.floor(realTownMinutes()/1440)+offset,base=day*1440,calendar=townCalendarAt(base+1289);
 const evening=residentPlan(profile,base+1289,false,{},true),morning=residentPlan(profile,base+510,false,{},true);
 if(calendar.weekday>=1&&calendar.weekday<=5&&evening.place==='bus'&&morning.place==='bus'){
  workday={day,base,date:calendar.date.toISOString(),weekday:calendar.weekday,eveningPlan:evening,morningPlan:morning};break;
 }
}
assert.ok(workday,'no real workday with the scheduled evening queue and morning arrival was found');
const sourceIdentity=await captureFerrySourceIdentity({source}),sourceFiles=sourceIdentity.files;
const report={runId,startedAt:new Date().toISOString(),source,sourceFiles,sourceIdentity,workday,softwareRendering:true,physicalDevice:false,hardwarePerformanceValid:false,viewport:[1600,1000],supportChecks:{rootAnchor:'Continuous capsule movement floor or finite shore; maximum3mm anchor error.',visibleShoes:'Independent actual merged gangway solid envelope, including cleat tops/risers, adjoining ferry floors and finite shore; maximum1mm penetration along the actual face unit normal.'},
 setup:'Separate clean contexts; only absolute clock minutes are saved. Workday selected using actual townCalendarAt/residentPlan. Observer is placed on verified clear pier ground. No NPC placement or flag changes. Only stationary waiting may be omitted between separately declared unpaused intervals.',scenarios:[],qualityReviewRequired:true};
const server=await createFerryLookServer({source});let browser;
try{
 assert.ok(!sourceIdentity.runtime||sourceIdentity.runtime.matchesCurrentSources,'runtime capture requires a freshly generated current-source build');
 browser=await launchFerryLookBrowser();
 for(const scenario of [{id:'departure',minute:1289,direction:'board'},{id:'arrival',minute:509,direction:'alight'}]){
  const dir=resolve(out,scenario.id);await mkdir(dir,{recursive:true});
  const entry={...scenario,startMinute:workday.base+scenario.minute,errors:[],issues:[],shots:[],timeline:[],motion:{method:'Playwright unpaused ordinary-camera video plus actual-game diagnostics',pausedScreenshotHook:false,stepping:{maximumRequestedMilliseconds:FRAME_MS,policy:'Each explicit request is at most 1000/60 ms, while the normal unpaused game loop also runs. The requested interval is not proof of one animator update or one rendered frame. Actual animator increments, clock deltas and rAF opportunities are recorded separately. The declared stationary queue omission is the only intra-scenario clock jump.'},intervals:[]},observed:{deck:false,plank:false,foot:false,shoreClear:false}};
  report.scenarios.push(entry);let session;
  try{
   session=await openFerryLookPage({browser,url:server.url,out:dir,clock:{start:'saved',speed:1},saveKey:SAVE_KEY,save:{minutes:entry.startMinute},errors:entry.errors});
   const {page}=session;entry.motion.videoOpenedWall=session.videoOpenedWall;
   entry.initial=await page.evaluate(async()=>{
    const a=window.__JOHANSSON_AUDIT__,person=a.world.people.find(p=>p.profile.name==='Thuan');if(!person)throw Error('The actual scheduled Thuan is missing');
    const [{createFerryWalk},{createGangwayWalker,gangwayBusy},{createFerryGroundSample},{residentPlan},{townCalendarAt}]=await Promise.all([
     import('./src/world/ferry-walk.js'),import('./src/people/ferry-gangway.js'),import('./src/world/ferry-ground-sample.js'),import('./src/people/social.js'),import('./src/town-clock.js')]);
    const run=a.world.ferry,walk=createFerryWalk(run),access=createGangwayWalker(run,{radius:.32}),surface=createFerryGroundSample(run),g=person.g;
    a.frozen=true;a.renderFrozen=false;a.activities.close();
    const observer={x:2,z:-66},navigation=a.navigation(observer.x,observer.z,.32);if(!navigation.route||navigation.staticBlocked)throw Error('Observer setup is not clear supported pier ground: '+JSON.stringify(navigation));
    const target=run.ferry.userData.gangway.localToWorld(g.position.clone().set(2,.03,0));observer.yaw=Math.atan2(observer.x-target.x,observer.z-target.z);a.teleport(observer.x,observer.z,observer.yaw,0);
    const diagnostics=window.__FERRY_LOOK_DIAGNOSTICS__,contact=diagnostics.createShoeContactReader(run,surface,walk);
    diagnostics.observeAnimator(g.userData.character,g,'Thuan');
    window.__PASSENGER_LOOK__={person,uuid:g.uuid,run,walk,access,surface,contact,gangwayBusy,residentPlan,townCalendarAt};
    const minutes=JSON.parse(window.render_game_to_text()).minutes;
    return {minutes,uuid:g.uuid,visible:g.visible,observer:{...observer,position:a.player.position,navigation},plan:residentPlan(person.profile,minutes,false,a.activities.state,true),calendar:{weekday:townCalendarAt(minutes).weekday,date:townCalendarAt(minutes).date.toISOString()},rigSource:g.userData.visualSource};
   });
   assert.ok(Math.abs(entry.initial.minutes-entry.startMinute)<.02,'the fresh context must start on the requested actual workday');
   assert.equal(entry.initial.calendar.weekday,workday.weekday);
   const sample=async ms=>page.evaluate(ms=>{
    const a=window.__JOHANSSON_AUDIT__,d=window.__PASSENGER_LOOK__,simulation=window.__FERRY_LOOK_DIAGNOSTICS__.step(ms);
    const {g}=d.person,u=g.userData,actor=u.character,p=g.getWorldPosition(g.position.clone()),access=d.access.access();d.contact.prepare();
    const physical=d.contact.support(p.x,p.z,p.y),movementSupport=d.contact.movementSupport(p.x,p.z,p.y),productionPhysical=d.surface(p.x,p.z,p.y),floor=d.walk.floorAt(p.x,p.z,p.y,.002),q=d.run.ferry.userData.gangway.worldToLocal(p.clone());
    const transfers=a.world.people.some(p=>!!p.gangwayWalk||p.g.userData.ferryGangwayOwned)||a.ferryCrew.some(p=>['boarding','alighting'].includes(p.mode));
    const queueSpot=Number.isFinite(u.busQueue)?d.run.queueSpot(u.busQueue):null;
    const nearby=[...a.world.people.map(p=>p.g),...(a.world.neighbours||[]),a.world.portShed?.fujita].filter(other=>other&&other!==g&&other.visible).map(other=>{const q=other.getWorldPosition(other.position.clone());return {name:other.userData.name,distance:Math.hypot(q.x-p.x,q.z-p.z),heightDifference:Math.abs(q.y-p.y)};}).filter(other=>other.heightDifference<1.8&&other.distance<1.5);
    return {minutes:JSON.parse(window.render_game_to_text()).minutes,simulation,uuid:g.uuid,visible:g.visible,paused:a.paused,frozen:a.frozen,cameraOverride:a.camera!==null,observer:a.player,lens:a.lens,
     position:p.toArray(),localPlank:q.toArray(),access,physical,movementSupport,productionPhysical,floor:floor?{id:floor.floor.id,part:floor.floor.part,y:floor.y}:null,standingClear:!d.walk.blocked(p.x,p.y,p.z,.32),active:!!u.ferryGangwayOwned,direction:d.person.gangwayWalk?.direction||null,
     callback:{present:typeof u.groundSample==='function',prepare:typeof u.groundSample?.prepare==='function',matchesTransfer:!!d.person.gangwayWalk&&u.groundSample===d.person.gangwayWalk.sample},
     actor:{moving:!!actor?.moving,walking:!!u.walking,owned:!!(u.ferryGangwayOwned||u.ferryCrewOwned),speed:actor?.speed??null,gesture:actor?.animator?.gesture??null,clip:actor?.current||null,visualReady:!!u.visualReady},shoes:d.contact.shoes(actor,g,'Thuan'),
     place:u.place,activity:u.activity,queue:Number.isFinite(u.busQueue)?u.busQueue:null,queueSpot,nearby,plan:d.residentPlan(d.person.profile,JSON.parse(window.render_game_to_text()).minutes,false,a.activities.state,true),
     berth:d.run.berth,operation:d.run.operation?.stage||null,transfersBusy:transfers||d.gangwayBusy(d.run)};
   },ms);
   const shot=async(label,state,view='gameplay')=>{
    const file=String(entry.shots.length+1).padStart(2,'0')+'-'+label+'.png',camera=await captureFerryFrame(page,{out:dir,file,view});
    entry.shots.push({file,label,state,camera});console.log(scenario.id,'photographed',file);
   };
   const beginMotion=async name=>{
    await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.camera=null;a.frozen=false;window.__FERRY_LOOK_MOTION__=true;});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    const m={name,startWall:Date.now(),startTownMinutes:(await sample(0)).minutes,ordinaryGameplayCamera:true,unpaused:true,frameTimingStart:await ferryLookFrameTiming(page),animatorTimingStart:await ferryLookAnimatorTiming(page)};entry.motion.intervals.push(m);return m;
   };
   const endMotion=async(m,state)=>{
    m.endWall=Date.now();m.endTownMinutes=state.minutes;m.complete=true;
    m.frameTimingEnd=await ferryLookFrameTiming(page);m.rendering=ferryLookFrameInterval(m.frameTimingStart,m.frameTimingEnd);
    m.animatorTimingEnd=await ferryLookAnimatorTiming(page);
    await page.evaluate(()=>{window.__FERRY_LOOK_MOTION__=false;window.__JOHANSSON_AUDIT__.frozen=true;});
   };
   let state=await sample(0);await shot('whole-pier-before',state,'pier');let motion=await beginMotion(scenario.id==='departure'?'queue-approach':'waiting-for-scheduled-arrival');
   let jumped=false,started=false,ended=false,stableQueue=0,lastPosition=null,elapsed=0,plankBands=new Set();
   for(;elapsed<600&&!ended;){
    const ms=FRAME_MS,previous=state;state=await sample(ms);elapsed+=ms/1000;
    assert.equal(state.uuid,entry.initial.uuid,'the actual scheduled actor changed identity');
    assert.equal(state.paused,false);assert.equal(state.frozen,false);assert.equal(state.cameraOverride,false,'motion must use the ordinary game camera');
    entry.timeline.push({elapsed,explicitStepMilliseconds:ms,stepClass:state.visible&&(state.active||state.actor.owned||state.actor.moving||state.actor.walking)?'passenger-motion':'stationary-or-hidden',...state});
    if(state.active){
     started=true;assert.equal(state.visible,true,'the passenger cannot disappear on the gangway');
     assert.ok(state.movementSupport,'a real capsule movement floor or finite shore must support the actor');assert.ok(Math.abs(state.position[1]-state.movementSupport.y)<.003,'capsule root anchor remains on its movement floor within3mm');assert.ok(state.physical,'the independent visible-solid support envelope must exist under the actor');assert.equal(state.standingClear,true,'the full adult transfer envelope clears rails/doors/vehicles');
     entry.observed.deck||=state.floor?.part==='ship';entry.observed.plank||=state.floor?.part==='gangway';
     const f=state.access.foot;entry.observed.foot||=Math.hypot(state.position[0]-f[0],state.position[2]-f[2])<.15;
     if(!state.callback.present&&!entry.issues.some(x=>x.kind==='missing-ground-callback'))entry.issues.push({kind:'missing-ground-callback',minutes:state.minutes});
     if(!state.shoes.available&&!entry.issues.some(x=>x.kind==='shoe-diagnostics-unavailable'))entry.issues.push({kind:'shoe-diagnostics-unavailable',reason:state.shoes.reason,minutes:state.minutes});
     if(state.shoes.available)for(const [side,foot] of Object.entries(state.shoes.feet)){
      if((foot.unsupported||foot.edgeUnsupported)&&!entry.issues.some(x=>x.kind==='shoe-support-missing'&&x.side===side))entry.issues.push({kind:'shoe-support-missing',side,vertices:foot.unsupported,edgeIntersections:foot.edgeUnsupported,firstUnsupported:foot.firstUnsupported,firstUnsupportedEdge:foot.firstUnsupportedEdge,minutes:state.minutes});
      if(foot.minClearance!==null&&foot.minClearance<-.001){
       const issue=entry.issues.find(x=>x.kind==='shoe-penetration'&&x.side===side);
       if(!issue)entry.issues.push({kind:'shoe-penetration',side,clearance:foot.minClearance,minimum:foot.minimum,tolerance:.001,minutes:state.minutes});
       else if(foot.minClearance<issue.clearance){issue.clearance=foot.minClearance;issue.minimum=foot.minimum;issue.worstAt=state.minutes;}
      }
     }
     if(state.floor?.part==='gangway'){
      const band=Math.min(4,Math.floor(state.localPlank[0]));if(!plankBands.has(band)){plankBands.add(band);await shot('plank-'+band,state);}
     }
    }
    if(started&&previous.active&&!state.active){
     if(scenario.direction==='board'){
      assert.equal(state.visible,false,'the scheduled actor is hidden only after boarding is complete');assert.equal(state.place,'away');
      assert.ok(Math.hypot(...state.position.map((v,i)=>v-state.access.deck[i]))<.04,'completed boarding reaches the actual supported deck endpoint');entry.observed.deck=true;
     }else{
      assert.equal(state.visible,true);assert.ok(state.physical&&state.physical.floor==='shore','alighting completes on actual shore');
      const foot=state.access.foot,head=state.access.head,len=Math.hypot(foot[0]-head[0],foot[2]-head[2]),clear=((state.position[0]-foot[0])*(foot[0]-head[0])+(state.position[2]-foot[2])*(foot[2]-head[2]))/len;
      assert.ok(clear>=.65,'the last heel clears the foot before ownership ends');entry.observed.shoreClear=true;entry.shoreClearance=clear;
     }
     ended=true;await shot('physical-transfer-complete',state);await endMotion(motion,state);break;
    }
    // Omit stationary queue time only: this uses the actual incoming timetable,
    // never an actor edit and never a jump while anyone owns the gangway.
    if(scenario.direction==='board'&&!jumped&&!started&&state.visible&&state.queue!==null&&state.queueSpot&&state.physical?.floor==='shore'&&!state.active&&!state.transfersBusy&&Math.hypot(state.position[0]-state.queueSpot[0],state.position[2]-state.queueSpot[1])<.18&&state.nearby.every(p=>p.distance>.64)){
     const moved=lastPosition?Math.hypot(...state.position.map((v,i)=>v-lastPosition[i])):Infinity;
     stableQueue=moved<.002&&!state.actor.moving?stableQueue+ms/1000:0;lastPosition=[...state.position];
     if(stableQueue>=2){
      const minute=state.minutes%1440,incoming=FERRY_TIMETABLE.find(s=>s.to==='town'&&s.arrives>minute);
      if(incoming){
       const target=Math.floor(state.minutes/1440)*1440+incoming.arrives-.25;
       if(target-state.minutes>2){
        await endMotion(motion,state);await shot('distinct-stationary-queue',state,'pier');
        const before=state;await page.evaluate(target=>window.__JOHANSSON_AUDIT__.setTime(target),target);const after=await sample(0);
        assert.equal(after.uuid,before.uuid);assert.equal(after.visible,before.visible);assert.ok(Math.hypot(...after.position.map((v,i)=>v-before.position[i]))<1e-6,'omitting stationary wait must not move Thuan');
        entry.omittedWait={from:before.minutes,to:after.minutes,timetable:incoming,actorBefore:{uuid:before.uuid,position:before.position,visible:before.visible},actorAfter:{uuid:after.uuid,position:after.position,visible:after.visible},noActiveTransfer:!before.transfersBusy};
        state=after;motion=await beginMotion('scheduled-queue-to-supported-deck');
       }
      }
      jumped=true;
     }
    }
   }
   assert.ok(started&&ended,'the actual scheduled physical transfer must start and complete');
   assert.ok(entry.observed.deck&&entry.observed.plank&&entry.observed.foot,'actual deck, plank and physical foot must all be observed');
   if(scenario.direction==='alight')assert.ok(entry.observed.shoreClear,'a .70m shore-clear endpoint must be observed');
   entry.final=state;await shot('whole-pier-after',state,'pier');assert.deepEqual(entry.errors,[]);entry.motionComplete=true;entry.passed=entry.issues.length===0;
  }catch(error){entry.failure=error.stack||error.message;entry.passed=false;process.exitCode=1;}
  finally{
   if(session){entry.motion.file=await closeFerryLookPage(session,dir,'thuan-'+scenario.id+'-unpaused.webm');entry.motion.finalDiagnostics=session.finalDiagnostics;entry.network=session.network;if(entry.errors.length){entry.passed=false;process.exitCode=1;}}
   await writeFile(resolve(dir,'report.json'),JSON.stringify(entry,null,2)+'\n');
  }
 }
 report.passed=report.scenarios.every(s=>s.passed);if(!report.passed)process.exitCode=1;
}catch(error){report.failure=error.stack||error.message;process.exitCode=1;}
finally{
 await browser?.close();await server.close();await finishFerrySourceIdentity(report,{source});await writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
 const esc=escapeCaptureHtml,html='<!doctype html><meta charset="utf-8"><title>Actual scheduled Thuan ferry routes</title><style>body{font:16px system-ui;background:#fff5df;color:#33434a;margin:24px}main{display:grid;grid-template-columns:repeat(auto-fit,minmax(400px,1fr));gap:24px}figure{margin:0}img,video{width:100%}figcaption{padding:8px}</style><h1>Actual scheduled Thuan ferry routes</h1><p>'+esc(report.setup)+'</p>'+report.scenarios.map(s=>'<h2>'+esc(s.id)+'</h2>'+(s.motion.file?'<video controls src="'+esc(s.id+'/'+s.motion.file)+'"></video>':'')+'<p>'+esc(s.failure||JSON.stringify({passed:s.passed,issues:s.issues,observed:s.observed,omittedWait:s.omittedWait}))+'</p><main>'+s.shots.map(p=>'<figure><a href="'+esc(s.id+'/'+p.file)+'"><img src="'+esc(s.id+'/'+p.file)+'"></a><figcaption>'+esc(p.label+' · '+p.state.minutes.toFixed(4))+'</figcaption></figure>').join('')+'</main>').join('');
 await writeFile(resolve(out,'index.html'),html+'\n');console.log(JSON.stringify({passed:report.passed,runId,sourceHash:report.finalSourceIdentity.sha256,sourceUnchanged:report.sourceUnchanged,scenarios:report.scenarios.map(s=>({id:s.id,passed:s.passed,motionComplete:s.motionComplete,issues:s.issues,failure:s.failure}))}));
}
