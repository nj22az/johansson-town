// EXTERNAL SOURCE-MODE DIAGNOSTIC ONLY. No video, natural interval, posed camera,
// source imports into the page, actor/controller replacement, retry or stock reset.
import assert from 'node:assert/strict';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFile as execFileCallback} from 'node:child_process';
import {promisify} from 'node:util';
import {createFerryLookServer,launchFerryLookBrowser,captureFerrySourceIdentity,townRoot} from '/workspace/nj22az.github.io/johansson-town/tools/ferry-look-support.mjs';

const execFile=promisify(execFileCallback),site=dirname(townRoot),self=fileURLToPath(import.meta.url);
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const EXPECT_HEAD=process.env.GULL_EYE_EXPECT_HEAD||'974d968a28dbacfc84ac5823fcce6622e68d80bd';
const EXPECT_SOURCE=process.env.GULL_EYE_EXPECT_SOURCE||'c71e5997909185b7a7c6baa946818fa8973673b32e8f42d51dfa097b2cf701c8';
const CASE_TIMEOUT_MS=Number(process.env.GULL_EYE_TIMEOUT_MS||300000),SAVE_KEY='johansson-town-1988-v5';
assert.match(EXPECT_HEAD,/^[a-f0-9]{40}$/);assert.match(EXPECT_SOURCE,/^[a-f0-9]{64}$/);
assert.ok(Number.isFinite(CASE_TIMEOUT_MS)&&CASE_TIMEOUT_MS>=60000&&CASE_TIMEOUT_MS<=600000);
const runId='gull-eye-source-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const out=resolve(process.env.GULL_EYE_OUT||'/workspace/johansson-checks/'+runId);
await mkdir(out,{recursive:true});
const configs=[{id:'desktop',viewport:{width:1280,height:800},phone:false}];
if(process.env.GULL_EYE_PHONE==='1')configs.push({id:'phone',viewport:{width:390,height:844},phone:true});
const report={runId,mode:'source-modules; explicitly stepped eye-readability diagnostic',startedAt:new Date().toISOString(),expectedHead:EXPECT_HEAD,expectedSource:EXPECT_SOURCE,
 declaredCaptures:configs.flatMap(c=>['peck-stocked-1400ms','peck-pickup-2001ms'].map(state=>({case:c.id,viewport:c.viewport,state}))),cases:[],
 limits:['Source mode executes authored modules through createFerryLookServer({source:true}); it cannot accept the compiled runtime.',
 'Two frozen actual-eye POV checkpoints after forward-only production audit.step; no natural motion, video, FPS, full route, roof return, physical-device or publication claim.',
 'Actual-camera/AABB projection is geometry metadata, not an opaque-pixel visibility or artwork-readability test. Root must inspect both PNGs.',
 'One declared fixture per fresh context; a real customer race, failed admission or missed checkpoint fails without retry/reset.',
 'No fixed shelf-inspection view is attempted: this small probe never overrides the actual seagull lens.'],
 compiledRuntimeAccepted:false,visualReviewRequired:true,visualAcceptance:'pending root review'};
let server,browser,assetQueue=Promise.resolve();const assets=new Map();
const saveReport=()=>writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
async function identify(path){const bytes=await readFile(path);return {file:relative(site,path),bytes:bytes.length,sha256:hash(bytes)};}
async function identity(){
 const source=await captureFerrySourceIdentity({source:true}),runtimeBytes=await readFile(resolve(townRoot,'runtime/source.json'));
 const runtime=JSON.parse(runtimeBytes),[head,status,diff]=await Promise.all([
  execFile('git',['rev-parse','HEAD'],{cwd:townRoot}),execFile('git',['status','--porcelain=v1','--untracked-files=no'],{cwd:townRoot}),
  execFile('git',['diff','--binary','HEAD'],{cwd:townRoot,maxBuffer:16*1024*1024})]);
 return {head:head.stdout.trim(),source,trackedStatus:status.stdout,trackedDiffSha256:hash(diff.stdout),
  compiledRuntime:{record:runtime,recordFileSha256:hash(runtimeBytes),matchesCurrentSource:runtime.sha256===source.currentSourceSha256,executed:false},harnessSha256:hash(await readFile(self))};
}
function noteAsset(url){
 const u=new URL(url);if(!['http:','https:'].includes(u.protocol)||u.origin!==new URL(server.url).origin||u.pathname.endsWith('favicon.ico'))return;
 const pathname=decodeURIComponent(u.pathname),file=resolve(site,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));
 if(!file.startsWith(site+'/')||assets.has(file))return;assets.set(file,{pending:true});
 assetQueue=assetQueue.then(async()=>{try{assets.set(file,await identify(file));}catch(error){assets.set(file,{file:relative(site,file),failure:String(error)});}});
}

async function installReader(page){
 await page.evaluate(saveKey=>{
  const a=window.__JOHANSSON_AUDIT__,gulls=a.world.quietLife.gulls,b=gulls.birds.find(b=>b.id==='shio');
  const shop=a.scene.getObjectByName('Sakura Shōten continuous shop');if(!b||!shop)throw Error('Actual Shio/shop missing');
  const V=b.root.position.constructor,M=b.root.matrixWorld.constructor;
  const names=['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper'],attributeIds=new WeakMap();let nextAttribute=1;
  const cap={a,b,shop,saveKey,camera:null,renderPasses:0,updateCalls:0,stepCalls:0,originalRender:a.renderer.render,originalUpdate:gulls.update,raid:null,raidUpdate:null,raidAfterPose:null,
   drawRecords:[],drawRecordLimit:2048,drawOverflow:false,drawErrors:[],passCounts:{},sourceReferences:{},rightEyeCameraUuid:null,lastCompletedRightEyeBeauty:null};
  const attributeId=attribute=>{if(!attribute)return null;if(!attributeIds.has(attribute))attributeIds.set(attribute,nextAttribute++);return attributeIds.get(attribute);};
  const inScene=(object,scene)=>{for(let p=object;p;p=p.parent)if(p===scene)return true;return false;};
  const ancestorsVisible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
  function packedPart(mesh,scene,camera){
   if(!mesh)return {missing:true};const materials=(Array.isArray(mesh.material)?mesh.material:[mesh.material]).map(m=>({uuid:m?.uuid,name:m?.name,type:m?.type,visible:m?.visible!==false,isMeshNormalMaterial:!!m?.isMeshNormalMaterial,opacity:m?.opacity,depthWrite:m?.depthWrite})),matrices=[];let physicalCount=0;
   if(mesh.isInstancedMesh){const matrix=new M();for(let index=0;index<mesh.count;index++){mesh.getMatrixAt(index,matrix);const determinant=matrix.determinant();if(Math.abs(determinant)>1e-15)physicalCount++;matrices.push({packedIndex:index,matrix:matrix.toArray(),determinant});}}
   const member=inScene(mesh,scene),visible=ancestorsVisible(mesh),layerMatch=!!(mesh.layers.mask&camera.layers.mask),materialVisible=materials.some(m=>m.visible);
   return {name:mesh.name,uuid:mesh.uuid,geometryUuid:mesh.geometry?.uuid,isInstancedMesh:!!mesh.isInstancedMesh,instanceCount:mesh.isInstancedMesh?mesh.count:null,physicalCount:mesh.isInstancedMesh?physicalCount:null,zeroCount:mesh.isInstancedMesh?mesh.count-physicalCount:null,
    matrixAttributeId:attributeId(mesh.instanceMatrix),matrixAttributeVersion:mesh.instanceMatrix?.version??null,matrixAttributeCapacity:mesh.instanceMatrix?.count??null,matrixArrayLength:mesh.instanceMatrix?.array.length??null,matrices,
    meshLayers:mesh.layers.mask,layerMatch,sceneMember:member,ancestorsVisible:visible,materialVisible,drawEligible:member&&visible&&layerMatch&&materialVisible,frustumCulled:mesh.frustumCulled,materials,
    meaning:'Actual instanceMatrix/count installed at renderer.render entry, before original draw and while TownSections packing is active. drawEligible covers scene/visibility/material/layers, not final per-pixel occlusion or frustum submission.'};
  }
  function beforeOriginalRender(scene,camera){
   const sourceMeshes=names.map(name=>shop.getObjectByName(name)),materials=sourceMeshes.flatMap(mesh=>Array.isArray(mesh?.material)?mesh.material:[mesh?.material]).filter(Boolean),sceneIsActual=scene===a.scene,mainLayer=!!(camera?.layers.mask&1);
   if(sceneIsActual&&camera?.isPerspectiveCamera&&camera.near===.025&&a.seagull.active){if(cap.rightEyeCameraUuid&&cap.rightEyeCameraUuid!==camera.uuid)throw Error('Actual right-eye camera identity changed');cap.rightEyeCameraUuid=camera.uuid;}
   const actualEye=sceneIsActual&&camera?.isPerspectiveCamera&&camera.uuid===cap.rightEyeCameraUuid&&mainLayer&&a.seagull.active;
   let pass='other-camera';if(!sceneIsActual)pass='postprocess-or-other-scene';else if(!mainLayer||!camera?.isPerspectiveCamera)pass='private-sprite-or-other-layer';else if(actualEye){if(materials.some(m=>m.name==='Kikkou ID'))pass='right-eye-kikkou-ids';else if(scene.overrideMaterial||materials.some(m=>m.isMeshNormalMaterial))pass='right-eye-auxiliary';else pass='right-eye-beauty';}else pass='main-world-other-view';
   cap.passCounts[pass]=(cap.passCounts[pass]||0)+1;const object=b.raid?.object||b.raid?.ticket?.object||null,target=a.renderer.getRenderTarget?.(),row={sequence:cap.renderPasses,pass,actualRightEye:actualEye,sceneUuid:scene.uuid,sceneIsActual,sceneOverrideMaterial:scene.overrideMaterial?{uuid:scene.overrideMaterial.uuid,name:scene.overrideMaterial.name,type:scene.overrideMaterial.type}:null,
    camera:{uuid:camera.uuid,type:camera.type,layers:camera.layers.mask,near:camera.near,position:camera.position.toArray(),quaternion:camera.quaternion.toArray()},renderTarget:target?{textureUuid:target.texture?.uuid,width:target.width,height:target.height}:null,
    phase:b.state.id,phaseSeconds:b.state.phase*b.state.duration,stock:a.activities.state.sakura.stock.sandwich.shelf,sourceParts:sourceMeshes.map(mesh=>packedPart(mesh,scene,camera)),
    object:object?{uuid:object.uuid,parentUuid:object.parent?.uuid??null,parentIsActualBill:object.parent===b.bill,sceneMember:inScene(object,scene),parts:object.children.filter(o=>o.isMesh).map(mesh=>packedPart(mesh,scene,camera))}:null,
    completed:false,readBeforeReflectApply:true,meaning:'Passive pre-draw read of actual render inputs; original renderer receiver/arguments/result/throw are preserved. Camera UUID+layer+material pass classify beauty separately from IDs/private sprites.'};
   if(cap.drawRecords.length>=cap.drawRecordLimit)cap.drawOverflow=true;else cap.drawRecords.push(row);return row;
  }
  const observedRender=function(...args){const c=args[1];if(c?.isPerspectiveCamera&&(!cap.camera||c===cap.camera||c.near===.025))cap.camera=c;cap.renderPasses++;let row=null;try{row=beforeOriginalRender(args[0],c);}catch(error){cap.drawErrors.push({sequence:cap.renderPasses,message:error.message,stack:error.stack});}
   try{const result=Reflect.apply(cap.originalRender,this,args);if(row){row.completed=true;if(row.pass==='right-eye-beauty')cap.lastCompletedRightEyeBeauty=row;}return result;}catch(error){if(row)row.originalRenderThrew={message:error.message,stack:error.stack};throw error;}};
  const observedUpdate=function(...args){const result=Reflect.apply(cap.originalUpdate,this,args);cap.updateCalls++;return result;};
  a.renderer.render=observedRender;gulls.update=observedUpdate;
  cap.step=ms=>{if(!a.frozen)throw Error('Production step requires frozen boundary');cap.stepCalls++;a.frozen=false;try{return a.step(ms);}finally{a.frozen=true;a.renderFrozen=false;}};
  const world=o=>o.getWorldPosition(new V()).toArray();
  const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
  const bounds=(object,slot=null)=>{
   if(!object)return null;object.updateWorldMatrix(true,true);const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity],p=new V(),m=new M();let n=0;
   object.traverse(mesh=>{const attr=mesh.geometry?.attributes?.position;if(!mesh.isMesh||!attr)return;
    const indices=mesh.isInstancedMesh?(slot===null?Array.from({length:mesh.count},(_,i)=>i):[slot]):[null];
    for(const i of indices){if(i!==null){mesh.getMatrixAt(i,m);if(Math.abs(m.determinant())<1e-15)continue;}
     for(let j=0;j<attr.count;j++){p.fromBufferAttribute(attr,j);if(i!==null)p.applyMatrix4(m);p.applyMatrix4(mesh.matrixWorld);for(let k=0;k<3;k++){low[k]=Math.min(low[k],p.getComponent(k));high[k]=Math.max(high[k],p.getComponent(k));}n++;}
    }
   });return n?{min:low,max:high,verticesRead:n}:null;
  };
  const projection=box=>{
   if(!box||!cap.camera)return null;const points=[];for(const x of [box.min[0],box.max[0]])for(const y of [box.min[1],box.max[1]])for(const z of [box.min[2],box.max[2]])points.push(new V(x,y,z).project(cap.camera).toArray());
   const center=new V(...box.min).add(new V(...box.max)).multiplyScalar(.5),cameraZ=center.clone().applyMatrix4(cap.camera.matrixWorldInverse).z;
   return {worldAabb:box,ndc:points,cameraZ,pixelBounds:{left:Math.min(...points.map(p=>(p[0]+1)*innerWidth/2)),right:Math.max(...points.map(p=>(p[0]+1)*innerWidth/2)),top:Math.min(...points.map(p=>(1-p[1])*innerHeight/2)),bottom:Math.max(...points.map(p=>(1-p[1])*innerHeight/2))},
    intersectsViewport:cameraZ<0&&[0,1,2].every(i=>Math.min(...points.map(p=>p[i]))<=1&&Math.max(...points.map(p=>p[i]))>=-1),meaning:'Actual render-camera AABB projection only; no occlusion or opaque readability assertion.'};
  };
  const part=mesh=>({uuid:mesh.uuid,name:mesh.name,geometryUuid:mesh.geometry?.uuid,materialUuid:Array.isArray(mesh.material)?mesh.material.map(m=>m.uuid):mesh.material?.uuid,count:mesh.count??null,scale:mesh.scale.toArray(),visible:mesh.visible,layers:mesh.layers.mask,
   attributes:Object.fromEntries(Object.entries(mesh.geometry?.attributes||{}).map(([k,p])=>[k,{count:p.count,itemSize:p.itemSize,version:p.version}])),
   instanceTint:mesh.instanceColor?[mesh.instanceColor.getX(0),mesh.instanceColor.getY(0),mesh.instanceColor.getZ(0)]:null,
   atlasShift:mesh.geometry?.attributes?.atlasShift?[mesh.geometry.attributes.atlasShift.getX(0),mesh.geometry.attributes.atlasShift.getY(0)]:null});
  cap.snapshot=()=>{
   const s=a.activities.state,raid=b.raid,ticket=raid?.ticket,object=raid?.object||ticket?.object||null;
   if(raid&&!cap.raid){cap.raid=raid;cap.raidUpdate=raid.update;cap.raidAfterPose=raid.afterPose;}
   const sourceParts=names.map(name=>{
    const mesh=shop.getObjectByName(name);if(!mesh?.isInstancedMesh)return {name,missing:true};const m=new M();mesh.getMatrixAt(23,m);
    const result={name,uuid:mesh.uuid,geometryUuid:mesh.geometry.uuid,slot:23,matrix:m.toArray(),determinant:m.determinant(),count:mesh.count,visible:visible(mesh),bounds:bounds(mesh,23)};
    // This snapshot executes outside the render stack, after TownSections has
    // restored original arrays. Retain the actual full source-slot identity.
    if(s.sakura.stock.sandwich.shelf===24&&Math.abs(result.determinant)>1e-15&&!cap.sourceReferences[name])cap.sourceReferences[name]={uuid:result.uuid,slot:23,matrix:result.matrix.slice()};return result;
   });
   const savedRaw=localStorage.getItem(saveKey),saved=savedRaw?JSON.parse(savedRaw):null,c=cap.camera;
   return {townMinutes:JSON.parse(window.render_game_to_text()).minutes,frozen:a.frozen,paused:a.paused,blocked:a.blocked,auditCamera:a.camera,
    observer:a.seagull,lens:a.lens,camera:c?{uuid:c.uuid,position:c.position.toArray(),quaternion:c.quaternion.toArray(),fov:c.fov,aspect:c.aspect,near:c.near,far:c.far,zoom:c.zoom,projectionMatrix:c.projectionMatrix.toArray()}:null,
    bird:{id:b.id,name:b.name,phase:b.state.id,u:b.state.phase,duration:b.state.duration,rootUuid:b.root.uuid,cardUuid:b.drawn.card.uuid,cardVisible:b.drawn.card.visible,
     heldSandwich:b.observed.heldSandwich,insideShop:b.observed.insideShop,eyeIsActualRightMesh:b.eye===b.eyes[1]&&b.eye.isMesh===true,eyeLocal:b.eye.position.toArray(),eyeWorld:world(b.eye),billWorld:world(b.bill),eyeUuid:b.eye.uuid,billUuid:b.bill.uuid,forward:b.observed.forward.toArray()},
    player:a.player,yen:s.yen,inventory:structuredClone(s.inventory),viewPreference:localStorage.getItem('johansson-town-view'),
    stock:s.sakura.stock.sandwich.shelf,gullThefts:[...(s.sakura.gullThefts||[])],journalTail:s.sakura.journal.slice(-8),sourceParts,sourceProjection:projection(sourceParts[0]?.bounds),
    ticket:ticket?{id:ticket.id,slot:ticket.slot,objectUuid:ticket.object?.uuid,committed:ticket.committed,contactWorld:ticket.contactWorld.toArray()}:null,
    object:object?{uuid:object.uuid,parentUuid:object.parent?.uuid??null,parentName:object.parent?.name??null,parentIsActualBill:object.parent===b.bill,visible:visible(object),scale:object.scale.toArray(),parts:object.children.filter(o=>o.isMesh).map(part),projection:projection(bounds(object))}:null,
    saved:saved?{stock:saved.sakura?.stock?.sandwich?.shelf,gullThefts:saved.sakura?.gullThefts,yen:saved.yen,inventory:saved.inventory}:null,
    drawTime:{records:cap.drawRecords.length,limit:cap.drawRecordLimit,overflow:cap.drawOverflow,errors:cap.drawErrors,passCounts:{...cap.passCounts},actualRightEyeCameraUuid:cap.rightEyeCameraUuid,sourceReferences:cap.sourceReferences,lastCompletedBeauty:cap.lastCompletedRightEyeBeauty},
    controllerUnchanged:gulls.update===observedUpdate&&(!raid||raid===cap.raid&&raid.update===cap.raidUpdate&&raid.afterPose===cap.raidAfterPose),rendererObserverOwned:a.renderer.render===observedRender,updateCalls:cap.updateCalls,stepCalls:cap.stepCalls,renderPasses:cap.renderPasses};
  };
  cap.restore=()=>{const renderOwned=a.renderer.render===observedRender,updateOwned=gulls.update===observedUpdate;if(renderOwned)a.renderer.render=cap.originalRender;if(updateOwned)gulls.update=cap.originalUpdate;
   return {renderObserverRestored:renderOwned,updateObserverRestored:updateOwned,originalUpdateRestored:gulls.update===cap.originalUpdate};};
  window.__GULL_EYE_SOURCE__=cap;
 },SAVE_KEY);
}
const snapshot=page=>page.evaluate(()=>window.__GULL_EYE_SOURCE__.snapshot());
function protectedPlayer(sample,baseline){
 assert.deepEqual(sample.player,baseline.player);assert.equal(sample.yen,baseline.yen);assert.deepEqual(sample.inventory,baseline.inventory);assert.equal(sample.viewPreference,baseline.viewPreference);
 assert.equal(sample.saved.yen,baseline.yen);assert.deepEqual(sample.saved.inventory,baseline.inventory);
 assert.equal(sample.controllerUnchanged,true);assert.equal(sample.rendererObserverOwned,true);assert.equal(sample.auditCamera,null);assert.equal(sample.observer.active,true);assert.equal(sample.observer.held,false);
 assert.equal(sample.observer.name,'Shio');assert.equal(sample.bird.cardVisible,false);assert.equal(sample.bird.eyeIsActualRightMesh,true);
}
function assertPhysicalBeautyDraw(sample,expectedStock,unitUuid=null){
 const evidence=sample.drawTime,draw=evidence?.lastCompletedBeauty;
 assert.equal(evidence?.overflow,false,'Bounded passive draw observer must retain all records');assert.deepEqual(evidence?.errors,[]);
 assert.ok(draw?.completed&&draw.readBeforeReflectApply,'An actual completed pre-read renderer draw is required');assert.equal(draw.pass,'right-eye-beauty');assert.equal(draw.actualRightEye,true);assert.equal(draw.sceneIsActual,true);
 assert.equal(draw.camera.uuid,sample.camera.uuid);assert.equal(draw.camera.uuid,evidence.actualRightEyeCameraUuid);assert.ok(draw.camera.layers&1);assert.equal(draw.stock,expectedStock);
 assert.deepEqual(draw.sourceParts.map(p=>p.name),['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper']);
 assert.deepEqual(draw.sourceParts.map(p=>p.physicalCount),[expectedStock,expectedStock,expectedStock],'All3 actual draw-time packed arrays must physically deplete24→23');
 for(let i=0;i<3;i++){const part=draw.sourceParts[i];assert.equal(part.uuid,sample.sourceParts[i].uuid);assert.equal(part.isInstancedMesh,true);assert.equal(part.drawEligible,true,'Each source part must belong to the actual visible main-camera draw');assert.equal(part.matrices.length,part.instanceCount);assert.equal(part.physicalCount+part.zeroCount,part.instanceCount);}
 if(unitUuid){assert.equal(draw.object.uuid,unitUuid);assert.equal(draw.object.parentIsActualBill,true);assert.equal(draw.object.sceneMember,true);assert.equal(draw.object.parts.length,3);assert.deepEqual(draw.object.parts.map(p=>p.physicalCount),[1,1,1]);assert.ok(draw.object.parts.every(p=>p.drawEligible),'The same held body/print/wrapper must also be eligible in the actual beauty draw');}
 else assert.equal(draw.object?.sceneMember,false,'Prepared unit must not be drawn before real transfer');
 return {sequence:draw.sequence,pass:draw.pass,cameraUuid:draw.camera.uuid,cameraLayers:draw.camera.layers,stock:expectedStock,packedPhysicalCounts:draw.sourceParts.map(p=>p.physicalCount),packedInstanceCounts:draw.sourceParts.map(p=>p.instanceCount),heldUuid:draw.object?.sceneMember?draw.object.uuid:null,heldPhysicalCounts:draw.object?.sceneMember?draw.object.parts.map(p=>p.physicalCount):null};
}
async function step(session,ms,label){
 const before=await snapshot(session.page);await session.page.evaluate(ms=>window.__GULL_EYE_SOURCE__.step(ms),ms);const after=await snapshot(session.page);
 session.entry.steps.push({label,requestedMilliseconds:ms,before:{phase:before.bird.phase,u:before.bird.u,duration:before.bird.duration,stock:before.stock,townMinutes:before.townMinutes},after:{phase:after.bird.phase,u:after.bird.u,duration:after.bird.duration,stock:after.stock,townMinutes:after.townMinutes}});
 return after;
}
async function checkpoint(session,seconds){
 const before=await snapshot(session.page);assert.equal(before.bird.phase,'sakura-peck');assert.equal(before.bird.duration,4);
 const at=before.bird.u*before.bird.duration;assert.ok(at<=seconds+1e-7,'Missed peck checkpoint; no rewind allowed');
 const ms=Math.max(0,(seconds-at)*1000);let sample=ms>1e-7?await step(session,ms,'toward peck '+seconds+'s'):before,extra=0;
 while(sample.bird.phase==='sakura-peck'&&sample.bird.u*sample.bird.duration<seconds-1e-7&&extra<2){sample=await step(session,1000/60,'next real town tick');extra++;}
 assert.equal(sample.bird.phase,'sakura-peck');const actual=sample.bird.u*sample.bird.duration;
 assert.ok(actual>=seconds-1e-7&&actual<=seconds+1/60+1e-6,'Checkpoint must be the first actual tick within one town tick');
 session.entry.checkpoints.push({nominalSeconds:seconds,actualSeconds:actual,requestedMilliseconds:ms,extraNormalTickRequests:extra,sample});return sample;
}
async function frozenEye(session,name){
 const before=await snapshot(session.page);assert.equal(before.frozen,true);assert.equal(before.auditCamera,null);
 // Refresh the real 24 Hz pixel cache without changing the simulation or lens.
 await session.page.waitForTimeout(60);await session.page.evaluate(()=>{const cap=window.__GULL_EYE_SOURCE__;if(!cap.a.frozen||cap.a.camera!==null)throw Error('Frozen actual-eye render required');cap.a.render();});
 const sample=await snapshot(session.page),path=resolve(session.dir,name+'.png');await session.page.screenshot({path});const after=await snapshot(session.page);
 assert.equal(after.updateCalls,before.updateCalls);assert.equal(after.townMinutes,before.townMinutes);assert.equal(after.bird.phase,before.bird.phase);assert.equal(after.bird.u,before.bird.u);
 assert.deepEqual(after.lens,before.lens);assert.equal(after.bird.cardVisible,before.bird.cardVisible);assert.equal(after.stock,before.stock);
 assert.ok(sample.drawTime?.lastCompletedBeauty?.sequence>before.renderPasses,'The frozen view must contain a fresh actual right-eye beauty draw, not a stale snapshot');
 session.entry.shots.push({file:relative(out,path),kind:'Frozen actual seagull-eye POV following forward-only production steps',pixelCacheWallWaitMilliseconds:60,controllerCallbacksDuringView:0,sample});
 return sample;
}

async function runCase(config){
 const dir=resolve(out,config.id);await mkdir(dir,{recursive:true});
 const entry={...config,errors:[],console:[],network:[],shutdownAborts:[],steps:[],checkpoints:[],shots:[],mechanicalChecksPassed:false};report.cases.push(entry);
 const context=await browser.newContext({viewport:config.viewport,deviceScaleFactor:1,isMobile:config.phone,hasTouch:config.phone,reducedMotion:'no-preference',serviceWorkers:'block'});
 let page,closing=false;const started=Date.now(),timer=setTimeout(()=>{entry.wallTimeout=true;closing=true;void context.close().catch(error=>{entry.timeoutCloseFailure=String(error);});},CASE_TIMEOUT_MS);
 try{
  await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'10:00',speed:1}));Element.prototype.requestFullscreen=async()=>{};});
  page=await context.newPage();page.setDefaultTimeout(CASE_TIMEOUT_MS);page.setDefaultNavigationTimeout(CASE_TIMEOUT_MS);
  page.on('pageerror',e=>entry.errors.push({kind:'pageerror',message:e.message,stack:e.stack}));
  page.on('console',m=>{entry.console.push({type:m.type(),text:m.text(),location:m.location()});});
  page.on('response',r=>{entry.network.push({url:r.url(),status:r.status(),resourceType:r.request().resourceType()});if(r.status()<400)noteAsset(r.url());});
  page.on('requestfailed',r=>{const issue={kind:'requestfailed',url:r.url(),failure:r.failure()};(closing&&issue.failure?.errorText==='net::ERR_ABORTED'?entry.shutdownAborts:entry.errors).push(issue);});
  console.log(config.id+' SOURCE diagnostic starting');await page.goto(server.url+'?audit&visual-audit&gull-eye-source='+runId);
  await page.locator('#enter:not([disabled])').waitFor();await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);
  await page.evaluate(()=>{const a=window.__JOHANSSON_AUDIT__;a.frozen=true;a.renderFrozen=false;a.activities.close();a.setTime(600,{rain:false});a.teleport(-5.8,-25,0);a.step(50);});
  await page.evaluate(()=>window.__JOHANSSON_AUDIT__.world.gullNest.load());await page.waitForFunction(()=>{const a=window.__JOHANSSON_AUDIT__,s=a.scene.getObjectByName('Sakura Shōten continuous shop');return a.world.gullNest.loaded&&s?.getObjectByName('sakura-ceiling')&&s.getObjectByName('Sakura sandwich goods');});
  await installReader(page);entry.fixture=await page.evaluate(()=>{
   const cap=window.__GULL_EYE_SOURCE__,a=cap.a,b=cap.b;if(b.raid||b.nestReserve)throw Error('Fresh fixture already has raid/reserve');
   a.stock('sandwich',24);const target=b.life.phases.find(p=>p.id==='street-walk').to;b.elapsed=target-.001;cap.step(1000/60);a.activities.save();
   return {clockMinutes:600,parkedPlayer:[-5.8,-25,0],stockWrites:1,stockValue:24,baseElapsedWrites:1,declaredBaseElapsed:target-.001,actualElapsedAfterFixture:b.elapsed,raidStarted:!!b.raid,
    player:a.player,yen:a.activities.state.yen,inventory:structuredClone(a.activities.state.inventory),viewPreference:localStorage.getItem('johansson-town-view'),saveRaw:localStorage.getItem(cap.saveKey)};
  });
  await writeFile(resolve(dir,'saved-before.json'),entry.fixture.saveRaw+'\n');delete entry.fixture.saveRaw;
  assert.equal(entry.fixture.raidStarted,true,'One real admission attempt must succeed; never retry/reset');
  await page.locator('#directoryButton').click();if(!await page.locator('.menu-camera').evaluate(e=>e.open))await page.locator('.menu-camera > summary').click();
  if(config.phone)await page.locator('#seagullCameraButton').tap();else await page.locator('#seagullCameraButton').click();
  await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.seagull.active&&!window.__JOHANSSON_AUDIT__.seagull.held);await page.evaluate(()=>window.__JOHANSSON_AUDIT__.step(0));
  const session={page,dir,entry};entry.observerBaseline=await snapshot(page);protectedPlayer(entry.observerBaseline,entry.fixture);
  let sample=await step(session,1000/60,'begin actual admitted visit'),requested=1000/60,lastPhase=null;
  while(sample.bird.phase!=='sakura-peck'){
   if(Date.now()-started>CASE_TIMEOUT_MS||requested>65000)throw Error('Actual visit did not reach peck within bound');
   if(sample.bird.phase!==lastPhase){lastPhase=sample.bird.phase;console.log(config.id+' stepped '+lastPhase+' stock'+sample.stock);}
   let ms=1000;if(sample.bird.phase==='sakura-shelf')ms=Math.max(1,Math.min(ms,(1-sample.bird.u)*sample.bird.duration*1000+1));
   sample=await step(session,ms,'actual continuous '+sample.bird.phase);requested+=ms;
   if(sample.bird.phase==='sakura-peck'&&sample.bird.u>.08)throw Error('Pre-roll missed beginning of peck; no seek/reset');
   if(!sample.ticket&&!sample.bird.phase.startsWith('sakura-')&&requested>10000)throw Error('Actual visit ended/was refused');
  }
  assert.equal(sample.stock,24);assert.equal(sample.saved.stock,24);assert.equal(sample.ticket.slot,23);assert.equal(sample.object.parentUuid,null);assert.equal(sample.object.parts.length,3);assert.ok(sample.sourceParts.every(p=>!p.missing&&p.determinant!==0));
  entry.originalUnitUuid=sample.object.uuid;entry.originalParts=sample.object.parts;
  await checkpoint(session,1.4);const before=await frozenEye(session,'peck-stocked-1400ms');protectedPlayer(before,entry.fixture);
  assert.equal(before.stock,24);assert.equal(before.saved.stock,24);assert.ok(before.sourceParts.every(p=>p.determinant!==0));assert.equal(before.object.parentUuid,null);
  entry.stockedDraw=assertPhysicalBeautyDraw(before,24);
  await checkpoint(session,2.001);const pickup=await frozenEye(session,'peck-pickup-2001ms');protectedPlayer(pickup,entry.fixture);
  assert.ok(pickup.bird.u*pickup.bird.duration<=2.15,'Still inside real contact hold');assert.equal(pickup.stock,23);assert.equal(pickup.saved.stock,23);
  assert.equal(pickup.bird.heldSandwich,true);assert.equal(pickup.object.uuid,entry.originalUnitUuid);assert.equal(pickup.object.parentIsActualBill,true);assert.equal(pickup.object.visible,true);assert.equal(pickup.object.parts.length,3);
  assert.deepEqual(pickup.object.parts,entry.originalParts,'Same original body/print/wrapper without geometry, material, tint, atlas or scale substitution');
  assert.deepEqual(pickup.object.scale,before.object.scale);assert.ok(pickup.sourceParts.every(p=>p.determinant===0&&p.matrix.every((v,i)=>v===(i===15?1:0))),'All three exact slot23 instances use the real display zero-scale matrix (homogeneous bottom-right remains1)');
  assert.deepEqual(pickup.sourceParts.map(p=>p.uuid),before.sourceParts.map(p=>p.uuid));assert.equal(pickup.gullThefts.length,1);assert.equal(pickup.saved.gullThefts.length,1);
  entry.pickupDraw=assertPhysicalBeautyDraw(pickup,23,entry.originalUnitUuid);assert.equal(entry.pickupDraw.cameraUuid,entry.stockedDraw.cameraUuid);
  entry.pickup=pickup;await writeFile(resolve(dir,'saved-after.json'),await page.evaluate(key=>localStorage.getItem(key),SAVE_KEY)+'\n');
  assert.ok(entry.network.some(r=>r.url.includes('/src/boot.js')),'Actual source boot must have loaded');assert.ok(!entry.network.some(r=>/\/runtime\/boot-[^/]+\.js/.test(r.url)),'Compiled boot must not execute in source diagnostic');
  assert.deepEqual(entry.errors,[]);assert.ok(!entry.network.some(r=>r.status>=400));assert.ok(!entry.console.some(m=>m.type==='error'));entry.mechanicalChecksPassed=true;
 }catch(error){entry.failure=error.stack||String(error);process.exitCode=1;if(page&&!page.isClosed())try{await page.screenshot({path:resolve(dir,'FAILURE.png'),timeout:15000});}catch{}}
 finally{
  clearTimeout(timer);if(page&&!page.isClosed())try{const draws=await page.evaluate(()=>{const cap=window.__GULL_EYE_SOURCE__;return cap?{records:cap.drawRecords,overflow:cap.drawOverflow,errors:cap.drawErrors,passCounts:cap.passCounts,actualRightEyeCameraUuid:cap.rightEyeCameraUuid,sourceReferences:cap.sourceReferences,method:'Passive renderer.render input snapshots read before Reflect.apply while actual TownSections packed arrays are installed. Beauty camera UUID/layers are explicit; IDs/private sprites/auxiliary/postprocess are retained and excluded from beauty assertions. No extra draw, step, pose or visibility mutation.'}:null;});if(draws){const file=resolve(dir,'draw-time-packed-matrices.json');await writeFile(file,JSON.stringify(draws,null,2)+'\n');entry.drawTimeEvidence={file:relative(out,file),records:draws.records.length,overflow:draws.overflow,passCounts:draws.passCounts,identity:await identify(file)};}entry.readerRestoration=await page.evaluate(()=>window.__GULL_EYE_SOURCE__?.restore());if(entry.mechanicalChecksPassed)assert.deepEqual(entry.readerRestoration,{renderObserverRestored:true,updateObserverRestored:true,originalUpdateRestored:true});}catch(error){entry.restorationFailure=String(error);entry.mechanicalChecksPassed=false;process.exitCode=1;}
  closing=true;await context.close();entry.wallMilliseconds=Date.now()-started;await writeFile(resolve(dir,'case.json'),JSON.stringify(entry,null,2)+'\n');await saveReport();
  console.log(JSON.stringify({case:config.id,mechanicalChecksPassed:entry.mechanicalChecksPassed,failure:entry.failure,visualReviewRequired:true}));
 }
}

try{
 report.before=await identity();assert.equal(report.before.head,EXPECT_HEAD);assert.equal(report.before.source.currentSourceSha256,EXPECT_SOURCE);
 await saveReport();server=await createFerryLookServer({source:true});browser=await launchFerryLookBrowser();for(const config of configs)await runCase(config);
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;console.error(report.failure);}
finally{
 if(browser)try{await browser.close();}catch(error){report.browserCloseFailure=String(error);process.exitCode=1;}
 if(server)try{await server.close();}catch(error){report.serverCloseFailure=String(error);process.exitCode=1;}
 await assetQueue;report.loadedAssetsBefore=[...assets.values()];report.loadedAssetsAfter=[];
 for(const [path,before]of assets)try{report.loadedAssetsAfter.push(await identify(path));}catch(error){report.loadedAssetsAfter.push({file:before.file,failure:String(error)});}
 report.loadedAssetsStable=report.loadedAssetsBefore.every(b=>!b.failure&&report.loadedAssetsAfter.some(a=>a.file===b.file&&a.sha256===b.sha256));
 try{report.after=await identity();report.sourceStable=report.before?.head===report.after.head&&report.before?.source.sha256===report.after.source.sha256&&report.before?.harnessSha256===report.after.harnessSha256;
  report.trackedTreeUnchanged=report.before?.trackedDiffSha256===report.after.trackedDiffSha256&&report.before?.trackedStatus===report.after.trackedStatus;
  report.runtimeRecordUnchanged=report.before?.compiledRuntime.recordFileSha256===report.after.compiledRuntime.recordFileSha256;
 }catch(error){report.finalIdentityFailure=String(error);report.sourceStable=false;}
 report.sourceDiagnosticPassed=!report.failure&&!report.browserCloseFailure&&!report.serverCloseFailure&&report.sourceStable&&report.loadedAssetsStable&&report.cases.length===configs.length&&report.cases.every(c=>c.mechanicalChecksPassed&&!c.wallTimeout);
 report.finishedAt=new Date().toISOString();if(!report.sourceDiagnosticPassed)process.exitCode=1;await saveReport();
 console.log(JSON.stringify({out,sourceDiagnosticPassed:report.sourceDiagnosticPassed,sourceStable:report.sourceStable,runtimeMatchesCurrentSource:report.after?.compiledRuntime.matchesCurrentSource,compiledRuntimeAccepted:false,visualReviewRequired:true}));
}
