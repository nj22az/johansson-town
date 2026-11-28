// Shared capture plumbing only. The actual game owns every character and ferry movement.
import {chromium} from 'playwright';
import {createServer} from 'node:http';
import {readFile,mkdir,rename} from 'node:fs/promises';
import {resolve,dirname,extname,relative} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {runtimeSourceHash} from '../scripts/runtime-source.mjs';
export const townRoot=resolve(dirname(fileURLToPath(import.meta.url)),'..');
// Both capture reports identify the controllers, moving floors, actual rig/solver
// and ink draw used by the pass. A render-only merge must not inherit old evidence.
export const FERRY_CAPTURE_SOURCE_FILES=Object.freeze([
 'index.html','vendor/three.module.js','src/game.js','src/island/play.js','src/island/ferry-player-walk.js',
 'src/people/schedules.js','src/people/residents.js','src/people/social.js',
 'src/people/ferry-crew-aboard.js','src/people/master-commute.js','src/people/ferry-crew-walk.js','src/people/heading-turn.js','src/people/neighbours.js','src/people/ferry-gangway.js',
 'src/world/ferry.js','src/world/ferry-model.js','src/world/ferry-interior.js','src/world/ferry-walk.js','src/world/ferry-ground-sample.js',
 'src/avatars/actors.js','src/avatars/animate.js','src/avatars/build.js','src/avatars/foot-ground.js','src/avatars/surface-foot-ground.js','src/render/kikkou-ids.js',
 'tools/ferry-look-support.mjs','tools/ferry-crew-look.mjs','tools/ferry-passenger-look.mjs','tests/ferry-drawn-surface-fixture.mjs',
]);
const site=resolve(townRoot,'..');
const types={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.hdr':'application/octet-stream','.wasm':'application/wasm','.mp3':'audio/mpeg','.ogg':'audio/ogg'};
const sourcePage=html=>html.replace(/<link rel="modulepreload" data-town-runtime[^>]*>\n?/g,'')
 .replace(/import\(['"]\.\/runtime\/boot-[^'"]+['"]\)/g,"import('./src/boot.js')")
 .replace(/from ['"]\.\/runtime\/title-menu-[^'"]+['"]/g,"from './title-menu.js'")
 .replace(/from ['"]\.\/runtime\/audio-[^'"]+['"]/g,"from './src/audio/town-audio.js?snappy=1'")
 .replace(/window\.JOHANSSON_FEED_MODULE="[^"]+"/,'window.JOHANSSON_FEED_MODULE="./src/feed/mount.js"')
 .replace(/window\.JOHANSSON_PORTRAIT_MODULE="[^"]+"/,'window.JOHANSSON_PORTRAIT_MODULE="./src/avatars/guide-portraits.js"');
export async function createFerryLookServer({source=true}={}){
 const server=createServer(async(req,res)=>{try{
  const path=decodeURIComponent(new URL(req.url,'http://x').pathname);
  // A deliberately empty favicon is an identified fixture response, never an unlabelled missing resource.
  if(path==='/favicon.ico'||path==='/johansson-town/favicon.ico'){res.writeHead(204,{'cache-control':'no-store'});res.end();return;}
  const file=resolve(site,'.'+(path.endsWith('/')?path+'index.html':path));
  if(!file.startsWith(site+'/'))throw Error('outside workspace');
  let body=await readFile(file);if(source&&file===resolve(townRoot,'index.html'))body=sourcePage(body.toString());
  res.writeHead(200,{'content-type':types[extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(body);
 }catch{res.writeHead(404,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'});res.end('Missing capture resource: '+req.url);}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 return {url:`http://127.0.0.1:${server.address().port}/johansson-town/`,close:()=>new Promise(r=>server.close(r))};
}
export const captureSourceHashes=async files=>Object.fromEntries(await Promise.all(files.map(async file=>[file,createHash('sha256').update(await readFile(resolve(townRoot,file))).digest('hex')])));
/** The same identity contract for both runners, checked again after capture. The canonical runtime source hash covers
 * every authored src/scripts/root JS module; explicit files additionally cover the entry page, vendor and capture tools.
 * This is source/build identity, not a claim to hash every external texture/model asset. */
export async function captureFerrySourceIdentity({source=true}={}){
 const files=await captureSourceHashes(FERRY_CAPTURE_SOURCE_FILES),currentSourceSha256=await runtimeSourceHash(townRoot);
 let runtime=null;
 if(!source){
  const manifestBytes=await readFile(resolve(townRoot,'runtime/.vite/manifest.json')),manifest=JSON.parse(manifestBytes),recorded=JSON.parse(await readFile(resolve(townRoot,'runtime/source.json'),'utf8'));
  const activeFiles=[...new Set(Object.values(manifest).flatMap(entry=>[entry.file,...entry.css||[],...entry.assets||[]]))].sort();
  runtime={recordedSourceSha256:recorded.sha256,matchesCurrentSources:recorded.sha256===currentSourceSha256,manifestSha256:createHash('sha256').update(manifestBytes).digest('hex'),files:await captureSourceHashes(activeFiles.map(file=>'runtime/'+file))};
 }
 const identity={mode:source?'source-modules':'runtime',currentSourceSha256,files,runtime};
 return {...identity,sha256:createHash('sha256').update(JSON.stringify(identity)).digest('hex'),coverage:'Canonical authored JS source hash, explicit capture/entry/vendor files, and active runtime graph when requested; external model/texture assets are not exhaustively hashed.'};
}
export async function finishFerrySourceIdentity(report,{source=true}={}){
 report.finalSourceIdentity=await captureFerrySourceIdentity({source});
 report.sourceUnchanged=report.sourceIdentity.sha256===report.finalSourceIdentity.sha256;
 if(!report.sourceUnchanged||report.finalSourceIdentity.runtime&&!report.finalSourceIdentity.runtime.matchesCurrentSources){
  report.passed=false;process.exitCode=1;
  const reason=!report.sourceUnchanged?'Source/build identity changed during capture.':'Runtime does not match the current authored sources.';
  report.failure=report.failure?report.failure+'\n'+reason:reason;
 }
}
export const launchFerryLookBrowser=()=>chromium.launch({executablePath:process.env.TOWN_CHROMIUM_PATH||'/usr/bin/chromium',args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox']});
export async function openFerryLookPage({browser,url,out,clock={start:'06:04',speed:1},save=null,saveKey=null,errors=[],viewport={width:1600,height:1000}}){
 await mkdir(out,{recursive:true});
 const context=await browser.newContext({viewport,serviceWorkers:'block',recordVideo:{dir:resolve(out,'video'),size:viewport}});
 await context.addInitScript(({clock,save,saveKey})=>{
  localStorage.setItem('johansson-town-clock',JSON.stringify(clock));
  if(save&&saveKey)localStorage.setItem(saveKey,JSON.stringify(save));
  Element.prototype.requestFullscreen=async()=>{};
  // Observe browser-presented frame opportunities; do not claim that explicit
  // 60 Hz simulation sampling makes this software browser a 60 fps device.
  const timing=window.__FERRY_LOOK_FRAME_TIMING__={frames:0,first:null,last:null,maxGap:0};
  const frame=at=>{if(timing.last!==null)timing.maxGap=Math.max(timing.maxGap,at-timing.last);timing.first??=at;timing.last=at;timing.frames++;requestAnimationFrame(frame);};
  requestAnimationFrame(frame);
 },{clock,save,saveKey});
 const page=await context.newPage(),video=page.video(),videoOpenedWall=Date.now();page.setDefaultTimeout(600000);page.on('pageerror',e=>errors.push(e.message));
 const network={httpErrors:[],failedRequests:[],consoleErrors:[],shutdownAborts:[],faviconPolicy:'The fixture server deliberately returns 204 for /favicon.ico and /johansson-town/favicon.ico.'};
 const session={context,page,video,videoOpenedWall,network,closing:false};
 page.on('response',response=>{if(response.status()<400)return;const issue={url:response.url(),status:response.status(),statusText:response.statusText(),resourceType:response.request().resourceType()};network.httpErrors.push(issue);errors.push('HTTP '+issue.status+' '+issue.url);});
 page.on('requestfailed',request=>{const issue={url:request.url(),method:request.method(),resourceType:request.resourceType(),failure:request.failure()?.errorText||'unknown request failure'};
  if(session.closing&&issue.failure==='net::ERR_ABORTED'){network.shutdownAborts.push(issue);return;}
  network.failedRequests.push(issue);errors.push('Request failed '+issue.url+' ('+issue.failure+')');
 });
 page.on('console',message=>{if(message.type()!=='error')return;const issue={text:message.text(),location:message.location()};network.consoleErrors.push(issue);errors.push('Console error '+issue.text+' '+(issue.location?.url||''));});
 try{
  await page.goto(url+'?audit&visual-audit');await page.locator('#enter:not([disabled])').waitFor();await page.locator('#enter').click();
  await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);
  await page.addStyleTag({content:'body>*:not(#game){visibility:hidden!important}#game{visibility:visible!important}'});
  await installFerryLookDiagnostics(page);return session;
 }catch(error){session.closing=true;await context.close();throw error;}
}
export async function closeFerryLookPage(session,out,file){
 if(!session.page.isClosed())session.finalDiagnostics=await session.page.evaluate(()=>{const d=window.__FERRY_LOOK_DIAGNOSTICS__;return d?{animators:d.animatorSnapshot(),restoration:d.restoreAnimators()}:null;});
 session.closing=true;await session.context.close();const target=resolve(out,file);await rename(await session.video.path(),target);return relative(out,target);
}
export const ferryLookFrameTiming=page=>page.evaluate(()=>({...window.__FERRY_LOOK_FRAME_TIMING__,sampledAt:performance.now()}));
export const ferryLookAnimatorTiming=page=>page.evaluate(()=>window.__FERRY_LOOK_DIAGNOSTICS__.animatorSnapshot());
export function ferryLookFrameInterval(start,end){
 const frames=end.frames-start.frames,milliseconds=end.sampledAt-start.sampledAt;
 return {rafOpportunities:frames,wallMilliseconds:milliseconds,observedRafOpportunitiesPerSecond:milliseconds>0?1000*frames/milliseconds:null,renderedFrameRate:null,rendered60HzProven:false,softwareRendering:true,hardwarePerformanceValid:false,meaning:'rAF callbacks are opportunities, not a render/presentation counter. Natural game frames and explicit audit renders coexist. Neither 16.667 ms requests nor animator-update counts establish rendered 60 Hz motion; inspect the finalized video.'};
}

/** Browser-only observer. It never selects a pose or changes actor ownership. Real world vertices are refreshed on
 * every read; only mesh topology is cached. The triangle-edge check is independent of the foot solver's point cache. */
export async function installFerryLookDiagnostics(page){
 await page.evaluate(async()=>{
  const [THREE,{createFerryWalk},{groundHeight,routeAt},{readGangwayDrawnSupports,makeDrawnGangwayQuery}]=await Promise.all([
   import('./vendor/three.module.js'),import('./src/world/ferry-walk.js'),import('./src/world/layout.js'),import('./tests/ferry-drawn-surface-fixture.mjs')]);
  const topology=new WeakMap(),observed=new Map();let explicit=false,lastClock=null,observationId=0;
  const clock=()=>JSON.parse(window.render_game_to_text()).minutes;
  function observeAnimator(actor,entity,name){
   const animator=actor?.animator;if(!animator||typeof animator.update!=='function')return null;
   let entry=observed.get(animator);if(entry&&animator.update===entry.wrapper)return entry;
   const original=animator.update;
   entry={animator,original,wrapper:null,id:++observationId,name:name||entity?.userData?.name||null,entityUuid:entity?.uuid||null,avatarUuid:actor.avatar?.root?.uuid||null,count:0,totalDt:0,minDt:Infinity,maxDt:-Infinity,explicitUpdates:0,outsideExplicitUpdates:0,firstAt:null,lastAt:null,lastDt:null,tinyPositiveUpdates:0,zeroUpdates:0,throws:0,bins:new Map(),recent:[]};
   entry.wrapper=function(...args){
    const dt=args[0],at=performance.now(),kind=explicit?'explicit-audit-step':'outside-explicit-step';entry.count++;entry.firstAt??=at;entry.lastAt=at;entry.lastDt=dt;
    if(Number.isFinite(dt)){entry.totalDt+=dt;entry.minDt=Math.min(entry.minDt,dt);entry.maxDt=Math.max(entry.maxDt,dt);if(dt===0)entry.zeroUpdates++;else if(dt>0&&dt<1e-9)entry.tinyPositiveUpdates++;const key=dt>0&&dt<1e-9?'positive-below1ns':String(dt);entry.bins.set(key,(entry.bins.get(key)||0)+1);}
    if(explicit)entry.explicitUpdates++;else entry.outsideExplicitUpdates++;
    entry.recent.push({at,dt,kind,rafOpportunity:window.__FERRY_LOOK_FRAME_TIMING__?.frames??null});if(entry.recent.length>16)entry.recent.shift();
    try{return Reflect.apply(original,this,args);}catch(error){entry.throws++;throw error;}
   };
   animator.update=entry.wrapper;observed.set(animator,entry);return entry;
  }
  const animatorCounters=e=>e?{observationId:e.id,entityUuid:e.entityUuid,avatarUuid:e.avatarUuid,updates:e.count,totalDt:e.totalDt,lastDt:e.lastDt,minDt:Number.isFinite(e.minDt)?e.minDt:null,maxDt:Number.isFinite(e.maxDt)?e.maxDt:null,explicitUpdates:e.explicitUpdates,outsideExplicitUpdates:e.outsideExplicitUpdates,tinyPositiveUpdates:e.tinyPositiveUpdates,lastAt:e.lastAt}:null;
  function animatorSnapshot(){return {pageTimeOrigin:performance.timeOrigin,sampledAt:performance.now(),method:'Passive animator.update wrappers delegate identical this/arguments/return/throw; no authored pose, clock, controller or ownership is altered.',incrementUnit:'seconds supplied to the real animator.update call; tiny positive remainders are recorded separately',outsideExplicitMeaning:'Calls outside the synchronous audit step, including normal game frame updates or other game paths; not assumed to be one per rendered frame.',actors:[...observed.values()].map(e=>({...animatorCounters(e),name:e.name,firstAt:e.firstAt,zeroUpdates:e.zeroUpdates,throws:e.throws,dtCounts:[...e.bins].map(([dt,count])=>({dt,count})),recent:e.recent,wrapperStillInstalled:e.animator.update===e.wrapper}))};}
  function restoreAnimators(){return [...observed.values()].map(e=>{const restored=e.animator.update===e.wrapper;if(restored)e.animator.update=e.original;return {observationId:e.id,entityUuid:e.entityUuid,restored,reason:restored?'original method restored':'method changed elsewhere; no overwrite'};});}
  function step(ms){
   const before=clock(),at=performance.now(),between=lastClock===null?null:(before-lastClock)*60000,rafBefore=window.__FERRY_LOOK_FRAME_TIMING__?.frames??null;
   if(ms){explicit=true;try{window.__JOHANSSON_AUDIT__.step(ms);}finally{explicit=false;}}
   const after=clock();lastClock=after;
   return {requestedMilliseconds:ms,beforeTownMinutes:before,afterTownMinutes:after,observedTownClockMilliseconds:(after-before)*60000,betweenSampleTownClockMilliseconds:between,wallExecutionMilliseconds:performance.now()-at,rafBefore,rafAfter:window.__FERRY_LOOK_FRAME_TIMING__?.frames??null,meaning:'Observed clock deltas are not a rendered-frame count. Between-sample advance includes normal game execution and separately declared clock jumps; actual animator dt is recorded independently.'};
  }
  function createShoeContactReader(run,productionSample,providedWalk=null){
   const walk=providedWalk||createFerryWalk(run);let boundaries=[],drawn=null,normals=new Map(),drawnFaceCount=0,indexedGroupCount=0;
   function prepare(){
    productionSample.prepare?.();walk.update();boundaries=[];normals=new Map();
    for(const floor of walk.outline()){
     const origin=new THREE.Vector3(...floor.corners[0]),normal=new THREE.Vector3(...floor.corners[1]).sub(origin).cross(new THREE.Vector3(...floor.corners[3]).sub(origin)).normalize();if(normal.y<0)normal.negate();normals.set(floor.id,normal.toArray());
     // The continuous capsule plane is not the visible gangway's raised solid geometry.
     if(floor.part==='gangway')continue;
     for(let i=0;i<floor.corners.length;i++){
      const a=new THREE.Vector3(...floor.corners[i]),b=new THREE.Vector3(...floor.corners[(i+1)%floor.corners.length]),delta=b.clone().sub(a),length=delta.x*delta.x+delta.z*delta.z;
      if(length<1e-12)continue;
      boundaries.push({floor:floor.id,part:floor.part,index:i,a,b,delta,length,normal:normal.toArray(),plane:new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(delta.z,0,-delta.x).normalize(),a),x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z)});
     }
    }
    const faces=readGangwayDrawnSupports(run);drawn=makeDrawnGangwayQuery(run,faces);boundaries.push(...drawn.boundaries);drawnFaceCount=faces.length;indexedGroupCount=drawn.indexedGroupCount;
   }
   function support(x,z,y){
    const floor=walk.floorBelow(x,z,y,.6,0);let best=floor&&floor.floor.part!=='gangway'&&y-floor.y<=.6?{y:floor.y,normal:normals.get(floor.floor.id),floor:floor.floor.id,part:floor.floor.part}:null;
    if(routeAt(x,z,0)){const height=groundHeight(x,z);if(Math.abs(y-height)<=.6&&(!best||height>best.y))best={y:height,normal:[0,1,0],floor:'shore',part:'shore'};}
    const hit=drawn?.(x,z,y);if(hit&&(!best||hit.y>best.y)){
     const {y,normal,supportNormal,floor,part,surfaceId,faceId,feature,raised,localTop}=hit;best={y,normal,supportNormal,floor,part,surfaceId,faceId,feature,raised,localTop};
    }
    return best;
   }
   function movementSupport(x,z,y){
    const floor=walk.floorAt(x,z,y,.6,0);let best=floor?{y:floor.y,normal:normals.get(floor.floor.id),floor:floor.floor.id,part:floor.floor.part}:null;
    if(routeAt(x,z,0)){const height=groundHeight(x,z);if(Math.abs(y-height)<=.6&&(!best||Math.abs(y-height)<Math.abs(y-best.y)))best={y:height,normal:[0,1,0],floor:'shore',part:'shore'};}
    return best;
   }
   function shoes(actor,entity,name){
    const timing=animatorCounters(observeAnimator(actor,entity,name)),avatar=actor?.avatar;
    if(!avatar)return {available:false,reason:'No actual avatar is attached',animatorTiming:timing};
    const meshes=[];avatar.root.traverse(o=>{if(!o.isSkinnedMesh||!o.visible||o.userData?.outline||/outline/i.test(o.name))return;for(let p=o.parent;p&&p!==avatar.root;p=p.parent)if(!p.visible)return;meshes.push(o);});
    const signature=meshes.map(m=>[m.uuid,m.geometry.uuid,m.geometry.attributes.position?.count,m.geometry.attributes.position?.version,m.geometry.attributes.skinIndex?.count,m.geometry.attributes.skinIndex?.version,m.geometry.attributes.skinWeight?.count,m.geometry.attributes.skinWeight?.version,m.geometry.index?.count,m.geometry.index?.version,m.skeleton.uuid,avatar.bones?.footL?.uuid,avatar.bones?.footR?.uuid].join(':')).join('/');
    let cached=topology.get(avatar);
    if(!cached||cached.signature!==signature){
     cached={signature,feet:[]};topology.set(avatar,cached);
     for(const mesh of meshes){const {position,skinIndex,skinWeight}=mesh.geometry.attributes;if(!position||!skinIndex||!skinWeight)continue;
      for(const side of ['L','R']){const boneIndex=mesh.skeleton.bones.indexOf(avatar.bones?.['foot'+side]);if(boneIndex<0)continue;const indices=[];
       for(let i=0;i<skinIndex.count;i++)if(skinIndex.getX(i)===boneIndex&&skinWeight.getX(i)>.999)indices.push(i);if(!indices.length)continue;
       const eligible=new Set(indices),edges=[],seen=new Set(),faces=mesh.geometry.index,total=faces?.count??position.count;
       for(let j=0;j+2<total;j+=3){const tri=[0,1,2].map(k=>faces?faces.getX(j+k):j+k);for(const [a,b]of [[tri[0],tri[1]],[tri[1],tri[2]],[tri[2],tri[0]]]){if(!eligible.has(a)||!eligible.has(b))continue;const key=a<b?a+'/'+b:b+'/'+a;if(seen.has(key))continue;seen.add(key);edges.push([a,b]);}}
       cached.feet.push({side,mesh,indices,edges,world:new Float64Array(position.count*3)});
      }
     }
    }
    if(!cached.feet.length)return {available:false,reason:'No actual rigid foot/shoe topology exposed by this rig',pixar:!!avatar.pixar,animatorTiming:timing};
    avatar.root.updateWorldMatrix(true,true);const feet={},point=new THREE.Vector3(),line=new THREE.Line3(),intersection=new THREE.Vector3();
    const makeFoot=()=>({vertices:0,supported:0,unsupported:0,firstUnsupported:null,triangleEdges:0,edgeIntersections:0,edgeSupported:0,edgeUnsupported:0,firstUnsupportedEdge:null,vertexMinClearance:Infinity,edgeMinClearance:Infinity,minClearance:Infinity,nearestClearance:Infinity,minimum:null,nearest:null,vertexMinimum:null,edgeMinimum:null,floors:[]});
    function record(f,p,kind,detail){
     const hit=support(p.x,p.z,p.y),length=hit?.normal?.length===3&&hit.normal.every(Number.isFinite)?Math.hypot(...hit.normal):0,valid=hit&&Number.isFinite(hit.y)&&length>1e-6&&hit.normal[1]/length>.15;
     if(!valid){const issue={world:p.toArray(),reason:hit?'invalid actual floor plane or normal':'no finite floor or adjoining shore',...detail};if(kind==='vertex'){f.unsupported++;f.firstUnsupported??=issue;}else{f.edgeUnsupported++;f.firstUnsupportedEdge??=issue;}return;}
     const unitNormal=hit.normal.map(v=>v/length),clearance=(p.y-hit.y)*unitNormal[1],contact={kind,world:p.toArray(),surfaceY:hit.y,normal:[...hit.normal],unitNormal,supportNormal:hit.supportNormal?[...hit.supportNormal]:null,floor:hit.floor,part:hit.part,surfaceId:hit.surfaceId??null,faceId:hit.faceId??null,feature:hit.feature??null,raised:hit.raised??false,localTop:hit.localTop??null,clearance,...detail};
     if(kind==='vertex'){f.supported++;if(clearance<f.vertexMinClearance){f.vertexMinClearance=clearance;f.vertexMinimum=contact;}}else{f.edgeSupported++;if(clearance<f.edgeMinClearance){f.edgeMinClearance=clearance;f.edgeMinimum=contact;}}
     if(!f.floors.includes(hit.floor))f.floors.push(hit.floor);if(clearance<f.minClearance){f.minClearance=clearance;f.minimum=contact;}if(Math.abs(clearance)<Math.abs(f.nearestClearance)){f.nearestClearance=clearance;f.nearest=contact;}
    }
    for(const {side,mesh,indices,edges,world}of cached.feet){
     const f=feet[side]??=makeFoot();let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
     for(const i of indices){mesh.getVertexPosition(i,point);mesh.localToWorld(point);world[i*3]=point.x;world[i*3+1]=point.y;world[i*3+2]=point.z;f.vertices++;x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);z0=Math.min(z0,point.z);z1=Math.max(z1,point.z);record(f,point,'vertex',{mesh:mesh.uuid,vertex:i});}
     f.triangleEdges+=edges.length;
     const nearby=boundaries.filter(edge=>edge.x1>=x0&&edge.x0<=x1&&edge.z1>=z0&&edge.z0<=z1);
     for(const [a,b]of edges){line.start.fromArray(world,a*3);line.end.fromArray(world,b*3);for(const edge of nearby){if(!edge.plane.intersectLine(line,intersection))continue;const along=((intersection.x-edge.a.x)*edge.delta.x+(intersection.z-edge.a.z)*edge.delta.z)/edge.length;if(along<0||along>1)continue;f.edgeIntersections++;record(f,intersection,'triangle-edge',{mesh:mesh.uuid,vertices:[a,b],boundary:{floor:edge.floor,part:edge.part,index:edge.index??null,surfaceId:edge.surfaceId??null,faceId:edge.faceId??null,feature:edge.feature??null,raised:edge.raised??false,normal:edge.normal??null,supportNormal:edge.supportNormal??null,along}});}}
    }
    for(const f of Object.values(feet))for(const key of ['vertexMinClearance','edgeMinClearance','minClearance','nearestClearance'])if(!Number.isFinite(f[key]))f[key]=null;
    return {available:true,feet,pixar:!!avatar.pixar,animatorTiming:timing,clearanceMetric:'signed metres along the sampled actual unit floor normal',penetrationTolerance:.001,outlinesExcluded:true,boundaryCount:boundaries.length,drawnGangwayFaceCount:drawnFaceCount,drawnGangwayIndexedGroupCount:indexedGroupCount,worldPosesRefreshed:true,topologyOnlyCached:true,method:'Actual skinned vertices and independent THREE.Plane.intersectLine of rigid triangle edges against actual merged gangway solid boundaries, including raised cleats and pitched risers; adjoining non-gangway ferry floors and finite routeAt/groundHeight shore complete the support envelope. Capsule movement planes are reported separately.'};
   }
   return {prepare,shoes,support,movementSupport};
  }
  window.__FERRY_LOOK_DIAGNOSTICS__={step,observeAnimator,animatorSnapshot,restoreAnimators,createShoeContactReader};
 });
}
export async function captureFerryFrame(page,{out,file,view='gameplay',focusWorld=null}){
 const camera=await page.evaluate(({view,focusWorld})=>{
  const a=window.__JOHANSSON_AUDIT__,ship=a.world.ferry.ferry,V=ship.position.constructor;
  if(view==='gameplay')a.camera=null;
  else if(window.__FERRY_LOOK_MOTION__)throw Error('Posed still requested during declared gameplay motion interval');
  else if(view==='pier')a.camera={pos:[20,23,-18],at:[-17,2,-46]};
  else if(view==='gangway'){
   const p=ship.userData.gangway.localToWorld(new V(2,.03,0));a.camera={pos:[p.x+8,p.y+4.8,p.z+6],at:[p.x,p.y+1,p.z]};
  }else if(view==='duty'&&focusWorld){
   const p=new V(...focusWorld),local=ship.worldToLocal(p.clone()),cam=ship.localToWorld(local.clone().add(new V(1.7,1.6,1.8)));
   a.camera={pos:cam.toArray(),at:[p.x,p.y+1,p.z]};
  }else throw Error('Unknown capture view '+view);
  a.render();return {override:a.camera,ordinaryGameplayCamera:view==='gameplay',frozen:a.frozen,lens:a.lens};
 },{view,focusWorld});
 await page.locator('#game').screenshot({path:resolve(out,file)});return camera;
}
export const escapeCaptureHtml=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
