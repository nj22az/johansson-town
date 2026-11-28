// EXTERNAL SHORT SAFE-ANGLE QA ONLY; independent copy, never edits stock r4.
// EXTERNAL QA ONLY. Never imports source modules into the browser or overrides a
// gull controller, stock adapter, door, resident, or actor pose after the fixture.
import assert from 'node:assert/strict';
import {prepareSafeShopView} from './gull-safe-shop-view.mjs';
import {mkdir,readFile,writeFile,rename,stat} from 'node:fs/promises';
import {resolve,relative,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFile as execFileCallback} from 'node:child_process';
import {promisify} from 'node:util';
import {createRequire} from 'node:module';
import {createFerryLookServer,launchFerryLookBrowser,captureFerrySourceIdentity,townRoot} from '/workspace/nj22az.github.io/johansson-town/tools/ferry-look-support.mjs';

const execFile=promisify(execFileCallback),site=dirname(townRoot),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const EXPECT_HEAD=process.env.GULL_ANGLES_EXPECT_HEAD||'011faa6ffd4ff0f51a3303b5f5a1f29c09b44c17';
const EXPECT_BOOT=process.env.GULL_ANGLES_EXPECT_BOOT||'boot-DRf7QIYq.js';
const EXPECT_SOURCE=process.env.GULL_ANGLES_EXPECT_SOURCE;assert.match(EXPECT_SOURCE||'',/^[a-f0-9]{64}$/,'Set exact rebuilt source identity');
const {CHILLER,SAKURA_LAYOUT}=await import('/workspace/nj22az.github.io/johansson-town/src/world/interiors/sakura-layout.js');
const {RESTROOM}=await import('/workspace/nj22az.github.io/johansson-town/src/world/interiors/sakura-restroom.js');
const CAMERA_LAYOUT={chiller:CHILLER,west:SAKURA_LAYOUT.colliders[3],middle:SAKURA_LAYOUT.colliders[1],restroom:RESTROOM,colliders:SAKURA_LAYOUT.colliders};
const FRAME_MS=Number(process.env.GULL_TIMED_FRAME_MS||1000),FIXTURE_MINUTES=Number(process.env.GULL_FIXTURE_MINUTES||600);
const NATURAL_TIMEOUT_MS=Number(process.env.GULL_NATURAL_TIMEOUT_MS||240000),SAVE_KEY='johansson-town-1988-v5';
const require=createRequire(resolve(townRoot,'package.json'));
assert.ok(Number.isFinite(FRAME_MS)&&FRAME_MS>=50&&FRAME_MS<=1000,'Timed sampling must be 50..1000 simulation ms');
assert.ok(Number.isFinite(FIXTURE_MINUTES));
const runId='gull-sandwich-angles-runtime-'+new Date().toISOString().replace(/[^a-z0-9]/gi,'-');
const out=resolve(process.env.GULL_ANGLES_OUT||'/workspace/johansson-checks/'+runId);await mkdir(out,{recursive:true});
const report={runId,startedAt:new Date().toISOString(),expectedHead:EXPECT_HEAD,mode:'compiled-runtime short phone posed-angle supplement; no full trip or natural-motion claim',cases:[],
 protocol:{fixtureMinutes:FIXTURE_MINUTES,timedFrameMilliseconds:FRAME_MS,internalSimulation:'Production audit.step uses its existing SIM_STEP; timed calls atomically unfreeze/step/refreeze so the unchanged adapter sees a running world.',naturalTimeoutMilliseconds:NATURAL_TIMEOUT_MS,saveKey:SAVE_KEY,localFaviconPolicy:'Existing ferry-look server deliberately returns204 for favicon.ico; the published live case uses its real server responses.'},
 limits:['Chromium/SwiftShader desktop and phone viewport emulation; no physical device, hardware controller or hardware FPS claim.',
 'Timed PNG frames are explicitly stepped simulation checkpoints, not natural rendered motion.',
 'This short supplement has no natural interval and stops after actual debit/three labelled frozen inspections; it does not repeat or accept the full trip.',
 'Posed silhouette stills temporarily show the same followed sprite and pose only the audit camera, with no simulation advance; they are not normal gameplay views.',
 'A real customer race, occupied shelf timeout, missing package or changed source fails this capture; no corrective stock reset or resident move is allowed.',
 'Screenshots/projection metadata require visual review for readable stock and correct silhouettes; automatic checks do not replace that review.']};
let server,browser,assetQueue=Promise.resolve();const loadedFiles=new Map(),generatedResources=new Map();
const saveReport=()=>writeFile(resolve(out,'report.json'),JSON.stringify(report,null,2)+'\n');
async function head(){return (await execFile('git',['rev-parse','HEAD'],{cwd:townRoot})).stdout.trim();}
async function identifyFile(path){const bytes=await readFile(path);return {file:relative(site,path),bytes:bytes.length,sha256:hash(bytes)};}
function nonblankPng(bytes){const {PNG}=require('pngjs'),png=PNG.sync.read(bytes),colors=new Set();let low=255,high=0,count=0;for(let y=Math.floor(png.height*.1);y<png.height*.9;y+=5)for(let x=Math.floor(png.width*.1);x<png.width*.9;x+=5){const i=(y*png.width+x)*4,r=png.data[i],g=png.data[i+1],b=png.data[i+2];colors.add((r>>4)*256+(g>>4)*16+(b>>4));low=Math.min(low,r,g,b);high=Math.max(high,r,g,b);count++;}return {width:png.width,height:png.height,sampledPixels:count,quantizedColors:colors.size,range:high-low,nonblank:colors.size>=8&&high-low>20,meaning:'Pixel variation of the actual game-canvas PNG; not proof of a specific art/action or hardware performance.'};}
function recordLoadedFile(url){
 const parsed=new URL(url);if(!['http:','https:'].includes(parsed.protocol)){generatedResources.set(url,{url,protocol:parsed.protocol,origin:parsed.origin,policy:'Runtime-generated/non-HTTP resource, retained in full request/response logs; never treated as a filesystem asset. Static parent model/texture/source inputs remain hashed.'});return;}
 if(!server||parsed.origin!==new URL(server.url).origin)return;
 const pathname=decodeURIComponent(parsed.pathname);if(pathname.endsWith('favicon.ico'))return;
 const file=resolve(site,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname));if(!file.startsWith(site+'/')||loadedFiles.has(file))return;
 loadedFiles.set(file,{pending:true});assetQueue=assetQueue.then(async()=>{try{loadedFiles.set(file,await identifyFile(file));}catch(error){loadedFiles.set(file,{file:relative(site,file),failure:String(error)});}});
}

async function installReader(page){
 await page.evaluate(saveKey=>{
  const a=window.__JOHANSSON_AUDIT__,gulls=a.world.quietLife.gulls,bird=gulls.birds.find(b=>b.id==='shio'),shop=a.scene.getObjectByName('Sakura Shōten continuous shop');
  if(!bird||!shop)throw Error('Actual Shio and persistent shop are required');
  const V=bird.root.position.constructor,M=bird.root.matrixWorld.constructor,originalRender=a.renderer.render;
  const sourceNames=['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper'],sourceMeshes=sourceNames.map(name=>shop.getObjectByName(name)),attributeIds=new WeakMap();let nextAttribute=1;
  if(sourceMeshes.some(mesh=>!mesh?.isInstancedMesh))throw Error('All three actual counted sandwich source parts are required');
  const cap={a,bird,shop,sourceSlot:23,saveKey,camera:null,renderPasses:0,perspectivePasses:0,originalRender,originalGullUpdate:gulls.update,originalRaidUpdate:null,originalRaidAfterPose:null,trajectory:[],trajectoryLimit:24000,trajectoryOverflow:false,trajectoryErrors:[],updateCalls:{all:0,positive:0,nonadvancing:0,initialUnknown:0},recordTrajectory:false,captureMode:'fixture',stepSerial:0,lastUpdateTime:null,drawRecords:[],drawRecordLimit:8192,drawOverflow:false,drawErrors:[],drawErrorOverflow:false,passCounts:{},rightEyeCameraUuid:null,lastCompletedRightEyeBeauty:null};
  const headMesh=bird.head.getObjectByName('Gull head');if(!headMesh?.isMesh)throw Error('Actual visible Gull head mesh missing');headMesh.geometry.computeBoundingBox();const headCenterLocal=headMesh.geometry.boundingBox.getCenter(new V());
  const observedGullUpdate=function(...args){
   const previousTime=cap.lastUpdateTime,result=Reflect.apply(cap.originalGullUpdate,this,args),time=args[0];if(Number.isFinite(time))cap.lastUpdateTime=time;
   cap.updateCalls.all++;if(previousTime===null)cap.updateCalls.initialUnknown++;else if(Number.isFinite(time)&&time>previousTime)cap.updateCalls.positive++;else cap.updateCalls.nonadvancing++;
   try{if(cap.recordTrajectory&&Number.isFinite(time)&&previousTime!==null&&time>previousTime){
    if(cap.trajectory.length>=cap.trajectoryLimit)cap.trajectoryOverflow=true;
    else{const b=bird,v=b.visitor,world=o=>o.getWorldPosition(new V()).toArray(),quaternion=o=>o.getWorldQuaternion(o.quaternion.clone()).toArray();cap.trajectory.push({simulationTime:time,positiveUpdateDelta:time-previousTime,townMinutes:args[1]??null,wallUnixMilliseconds:performance.timeOrigin+performance.now(),mode:cap.captureMode,stepSerial:cap.stepSerial,phase:b.state.id,u:b.state.phase,duration:b.state.duration,
     root:world(b.root),rootQuaternion:quaternion(b.root),headJoint:world(b.head),visibleHeadCenter:headMesh.localToWorld(headCenterLocal.clone()).toArray(),headQuaternion:quaternion(b.head),bill:world(b.bill),eye:world(b.eye),visibleEyes:b.eyes?.map(world)||[],wings:b.wings.map(w=>({side:w.side,innerLocal:w.inner.quaternion.toArray(),outerLocal:w.outer.quaternion.toArray(),innerWorld:quaternion(w.inner),outerWorld:quaternion(w.outer)})),held:b.observed.heldSandwich,inside:b.observed.insideShop,reserving:!!v.reserving,stock:a.activities.state.sakura.stock.sandwich.shelf,objectUuid:b.raid?.object?.uuid||b.nestReserve?.uuid||null,headPitch:b.state.headPitch,headReach:b.state.headReach,headSide:b.state.headSide,eyeLook:b.state.eyeLook,wingSpread:b.state.spread,flapEnvelope:b.flapEnvelope});}
   }}catch(error){cap.trajectoryErrors.push({time,message:error.message,stack:error.stack});}return result;
  };
  gulls.update=observedGullUpdate;cap.observedGullUpdate=observedGullUpdate;
  cap.step=ms=>{if(!a.frozen)throw Error('Explicit step requires a frozen boundary');cap.captureMode='explicit-audit-step';cap.stepSerial++;a.frozen=false;try{return a.step(ms);}finally{a.frozen=true;a.renderFrozen=false;}};
  // Passive renderer observer: identical receiver, arguments, result and
  // exception behavior. The authorized gull observer above also delegates the
  // unchanged controller; neither observer selects a pose or replaces its logic.
  const attributeId=attribute=>{if(!attribute)return null;if(!attributeIds.has(attribute))attributeIds.set(attribute,nextAttribute++);return attributeIds.get(attribute);};
  const inScene=(object,scene)=>{for(let p=object;p;p=p.parent)if(p===scene)return true;return false;};
  const ancestorsVisible=object=>{for(let p=object;p;p=p.parent)if(!p.visible)return false;return true;};
  const packedCount=(mesh,scene,camera)=>{
   if(!mesh)return {missing:true};const materials=(Array.isArray(mesh.material)?mesh.material:[mesh.material]).map(m=>({uuid:m?.uuid,name:m?.name,type:m?.type,visible:m?.visible!==false})),matrix=new M();let physicalCount=0;
   if(mesh.isInstancedMesh)for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);if(Math.abs(matrix.determinant())>1e-15)physicalCount++;}
   const sceneMember=inScene(mesh,scene),visible=ancestorsVisible(mesh),layerMatch=!!(mesh.layers.mask&camera.layers.mask),materialVisible=materials.some(m=>m.visible);
   return {name:mesh.name,uuid:mesh.uuid,geometryUuid:mesh.geometry?.uuid,isInstancedMesh:!!mesh.isInstancedMesh,instanceCount:mesh.isInstancedMesh?mesh.count:null,physicalCount:mesh.isInstancedMesh?physicalCount:null,zeroCount:mesh.isInstancedMesh?mesh.count-physicalCount:null,
    matrixAttributeId:attributeId(mesh.instanceMatrix),matrixAttributeVersion:mesh.instanceMatrix?.version??null,matrixAttributeCapacity:mesh.instanceMatrix?.count??null,meshLayers:mesh.layers.mask,sceneMember,ancestorsVisible:visible,layerMatch,materialVisible,drawEligible:sceneMember&&visible&&layerMatch&&materialVisible,materials};
  };
  const eligibleMaterials=(mesh,scene,camera)=>mesh?.isMesh&&inScene(mesh,scene)&&ancestorsVisible(mesh)&&(mesh.layers.mask&camera.layers.mask)?(Array.isArray(mesh.material)?mesh.material:[mesh.material]).filter(m=>m&&m.visible!==false):[];
  const passReference=(scene,camera)=>{
   // Prefer counted shelf geometry. Outside the shop it may be hidden while
   // Kikkou swaps only visible meshes, so identify that pass from the first
   // actually visible main-layer mesh rather than a hidden ordinary material.
   for(const mesh of sourceMeshes){const materials=eligibleMaterials(mesh,scene,camera);if(materials.length)return {mesh,materials};}
   const pending=[scene];while(pending.length){const object=pending.pop();if(!object?.visible)continue;const materials=eligibleMaterials(object,scene,camera);if(materials.length)return {mesh:object,materials};for(let i=object.children.length-1;i>=0;i--)pending.push(object.children[i]);}return null;
  };
  const beforeOriginalRender=(scene,camera)=>{
   const sceneIsActual=scene===a.scene,mainLayer=!!(camera?.layers.mask&1),mainPerspective=sceneIsActual&&camera?.isPerspectiveCamera&&camera.near===.025&&mainLayer;
   const actualRightEye=!!(mainPerspective&&a.seagull.active&&!a.seagull.held&&a.camera===null);
   if(actualRightEye){if(cap.rightEyeCameraUuid&&cap.rightEyeCameraUuid!==camera.uuid)throw Error('Actual right-eye camera identity changed');cap.rightEyeCameraUuid=camera.uuid;}
   const reference=mainPerspective?passReference(scene,camera):null,materials=reference?.materials||[],ids=materials.some(m=>m.name==='Kikkou ID'),auxiliary=!!scene?.overrideMaterial||materials.some(m=>m.isMeshNormalMaterial);
   let pass;if(!sceneIsActual)pass='postprocess-or-other-scene';else if(!mainLayer||!camera?.isPerspectiveCamera)pass='private-sprite-or-other-layer';else if(mainPerspective){const view=actualRightEye?'right-eye':a.seagull.active&&a.camera!==null?'observer-inspection':'main-world-other-view';pass=view+(ids?'-kikkou-ids':auxiliary?'-auxiliary':reference?'-beauty':'-unknown-no-visible-reference');}else pass='other-world-camera';
   cap.passCounts[pass]=(cap.passCounts[pass]||0)+1;
   // Compact rows only for actual main beauty inputs. IDs, private sprite and
   // auxiliary passes are classified/counted, never accepted as beauty evidence.
   if(!pass.endsWith('-beauty'))return null;
   const object=bird.raid?.object||bird.nestReserve||bird.raid?.ticket?.object||null,target=a.renderer.getRenderTarget?.(),row={sequence:cap.renderPasses,pass,actualRightEye,sceneIsActual,sceneUuid:scene.uuid,camera:{uuid:camera.uuid,type:camera.type,layers:camera.layers.mask,near:camera.near},auditCameraActive:a.camera!==null,observerHeld:!!a.seagull.held,
    renderTarget:target?{textureUuid:target.texture?.uuid,width:target.width,height:target.height}:null,passReference:{uuid:reference.mesh.uuid,name:reference.mesh.name,materials:materials.map(m=>({uuid:m.uuid,name:m.name,type:m.type}))},phase:bird.state.id,u:bird.state.phase,phaseSeconds:bird.state.phase*bird.state.duration,mode:cap.captureMode,frozen:a.frozen,renderFrozen:a.renderFrozen,stepSerial:cap.stepSerial,wallUnixMilliseconds:performance.timeOrigin+performance.now(),stock:a.activities.state.sakura.stock.sandwich.shelf,
    sourceParts:sourceMeshes.map(mesh=>packedCount(mesh,scene,camera)),object:object?{uuid:object.uuid,parentUuid:object.parent?.uuid??null,parentIsActualBill:object.parent===bird.bill,sceneMember:inScene(object,scene),parts:object.children.filter(o=>o.isMesh).map(mesh=>packedCount(mesh,scene,camera))}:null,completed:false,readBeforeReflectApply:true};
   if(cap.drawRecords.length>=cap.drawRecordLimit)cap.drawOverflow=true;else cap.drawRecords.push(row);return row;
  };
  const observedRender=function(...args){const camera=args[1];cap.renderPasses++;if(camera?.isPerspectiveCamera&&(camera.layers.mask&1)){cap.perspectivePasses++;if(!cap.camera||camera===cap.camera||camera.near===.025)cap.camera=camera;}
   let row=null;try{row=beforeOriginalRender(args[0],camera);}catch(error){if(cap.drawErrors.length<128)cap.drawErrors.push({sequence:cap.renderPasses,message:error.message,stack:error.stack});else cap.drawErrorOverflow=true;}
   try{const result=Reflect.apply(originalRender,this,args);if(row){row.completed=true;if(row.pass==='right-eye-beauty')cap.lastCompletedRightEyeBeauty=row;}return result;}catch(error){if(row)row.originalRenderThrew={message:error.message,stack:error.stack};throw error;}};
  a.renderer.render=observedRender;cap.observedRender=observedRender;
  const visible=o=>{for(let p=o;p;p=p.parent)if(!p.visible)return false;return true;};
  const bounds=(object,slot=null)=>{
   if(!object)return null;object.updateWorldMatrix(true,true);const low=[Infinity,Infinity,Infinity],high=[-Infinity,-Infinity,-Infinity],point=new V(),instance=new M();let count=0;
   object.traverse(mesh=>{const p=mesh.geometry?.attributes?.position;if(!mesh.isMesh||!p)return;
    const instances=mesh.isInstancedMesh?(slot===null?Array.from({length:mesh.count},(_,i)=>i):[slot]):[null];
    for(const index of instances){if(index!==null){mesh.getMatrixAt(index,instance);if(Math.abs(instance.determinant())<1e-15)continue;}
     for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i);if(index!==null)point.applyMatrix4(instance);point.applyMatrix4(mesh.matrixWorld);for(let j=0;j<3;j++){const n=point.getComponent(j);low[j]=Math.min(low[j],n);high[j]=Math.max(high[j],n);}count++;}
    }
   });return count?{min:low,max:high,verticesRead:count}:null;
  };
  const projection=box=>{if(!box||!cap.camera)return null;const points=[];for(const x of [box.min[0],box.max[0]])for(const y of [box.min[1],box.max[1]])for(const z of [box.min[2],box.max[2]])points.push(new V(x,y,z).project(cap.camera).toArray());const center=new V(...box.min).add(new V(...box.max)).multiplyScalar(.5),cameraZ=center.clone().applyMatrix4(cap.camera.matrixWorldInverse).z;
   return {ndc:points,pixelBounds:{left:Math.min(...points.map(p=>(p[0]+1)*innerWidth/2)),right:Math.max(...points.map(p=>(p[0]+1)*innerWidth/2)),top:Math.min(...points.map(p=>(1-p[1])*innerHeight/2)),bottom:Math.max(...points.map(p=>(1-p[1])*innerHeight/2))},hasInFrustumCorner:points.some(p=>Math.abs(p[0])<=1&&Math.abs(p[1])<=1&&p[2]>=-1&&p[2]<=1),intersectsViewport:cameraZ<0&&[0,1,2].every(i=>Math.min(...points.map(p=>p[i]))<=1&&Math.max(...points.map(p=>p[i]))>=-1),meaning:'Actual live render-camera projection, not a claim of opaque visibility/readability; inspect the matching PNG.'};};
  const part=mesh=>({uuid:mesh.uuid,name:mesh.name,type:mesh.type,geometryUuid:mesh.geometry?.uuid,materialUuid:Array.isArray(mesh.material)?mesh.material.map(m=>m.uuid):mesh.material?.uuid,count:mesh.count??null,layers:mesh.layers.mask,visible:visible(mesh),attributes:Object.fromEntries(Object.entries(mesh.geometry?.attributes||{}).map(([name,p])=>[name,{count:p.count,itemSize:p.itemSize,version:p.version}])),instanceTint:mesh.instanceColor?[mesh.instanceColor.getX(0),mesh.instanceColor.getY(0),mesh.instanceColor.getZ(0)]:null,atlasShift:mesh.geometry?.attributes?.atlasShift?[mesh.geometry.attributes.atlasShift.getX(0),mesh.geometry.attributes.atlasShift.getY(0)]:null});
  cap.snapshot=()=>{
   const b=bird,s=a.activities.state,raid=b.raid,ticket=raid?.ticket,object=raid?.object||b.nestReserve||ticket?.object||null;
   if(raid&&!cap.originalRaidUpdate){cap.originalRaidUpdate=raid.update;cap.originalRaidAfterPose=raid.afterPose;}
   const parts=['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper'].map(name=>{const mesh=shop.getObjectByName(name);if(!mesh)return {name,missing:true};const matrix=new M();mesh.getMatrixAt(cap.sourceSlot,matrix);const attr=mesh.geometry.attributes.atlasShift;return {name,uuid:mesh.uuid,geometryUuid:mesh.geometry.uuid,slot:cap.sourceSlot,matrix:matrix.toArray(),determinant:matrix.determinant(),count:mesh.count,visible:visible(mesh),instanceTint:mesh.instanceColor?[mesh.instanceColor.getX(cap.sourceSlot),mesh.instanceColor.getY(cap.sourceSlot),mesh.instanceColor.getZ(cap.sourceSlot)]:null,atlasShift:attr?[attr.getX(cap.sourceSlot),attr.getY(cap.sourceSlot)]:null,bounds:bounds(mesh,cap.sourceSlot)};});
   const objectBounds=bounds(object),sourceBounds=parts[0]?.bounds,savedRaw=localStorage.getItem(saveKey),saved=savedRaw?JSON.parse(savedRaw):null;
   return {wallUnixMilliseconds:performance.timeOrigin+performance.now(),performanceNow:performance.now(),raf:{...window.__GULL_CAPTURE_RAF__},townMinutes:JSON.parse(window.render_game_to_text()).minutes,
    frozen:a.frozen,renderFrozen:a.renderFrozen,paused:a.paused,blocked:a.blocked,observer:a.seagull,lens:a.lens,player:a.player,yen:s.yen,inventory:structuredClone(s.inventory),viewPreference:localStorage.getItem('johansson-town-view'),
    bird:{id:b.id,rootUuid:b.root.uuid,cardUuid:b.drawn.card.uuid,phase:b.state.id,phaseFraction:b.state.phase,phaseDuration:b.state.duration,baseElapsed:b.elapsed,activity:b.observed.activity,position:b.observed.position.toArray(),eye:b.observed.eye.toArray(),forward:b.observed.forward.toArray(),heldSandwich:b.observed.heldSandwich,insideShop:b.observed.insideShop,cardVisible:b.drawn.card.visible,flapEnvelope:b.flapEnvelope},
    ticket:ticket?{id:ticket.id,slot:ticket.slot,objectUuid:ticket.object?.uuid,contactLocal:ticket.contactLocal.toArray(),contactWorld:ticket.contactWorld.toArray(),pickupPocket:ticket.pickupPocket?.toArray(),pickupRadius:ticket.pickupRadius,committed:ticket.committed}:null,
    doors:{exterior:a.world.shopDoors?.find(d=>d.group.name==='Sakura glass storefront')?.amount,interior:shop.getObjectByName('Sakura front door')?.position.toArray(),shutter:a.world.quarters?.shutter?.open},
    stock:s.sakura.stock.sandwich.shelf,gullThefts:[...(s.sakura.gullThefts||[])],gullVisitSerial:s.sakura.gullVisitSerial??0,journalTail:s.sakura.journal.slice(-8),sourceParts:parts,
    object:object?{uuid:object.uuid,parentUuid:object.parent?.uuid??null,parentName:object.parent?.name??null,parentIsActualBill:object.parent===b.bill,visible:visible(object),bounds:objectBounds,parts:object.children.filter(o=>o.isMesh).map(part),projection:projection(objectBounds)}:null,
    sourceProjection:projection(sourceBounds),saved:saved?{minutes:saved.minutes,yen:saved.yen,inventory:saved.inventory,stock:saved.sakura?.stock?.sandwich?.shelf,gullThefts:saved.sakura?.gullThefts,gullVisitSerial:saved.sakura?.gullVisitSerial}:null,
    drawTime:{records:cap.drawRecords.length,limit:cap.drawRecordLimit,overflow:cap.drawOverflow,errorOverflow:cap.drawErrorOverflow,errors:cap.drawErrors,passCounts:{...cap.passCounts},actualRightEyeCameraUuid:cap.rightEyeCameraUuid,lastCompletedBeauty:cap.lastCompletedRightEyeBeauty},
    rendererObserverOwned:a.renderer.render===observedRender,
    controllersUnchanged:gulls.update===cap.observedGullUpdate&&(!raid||raid.update===cap.originalRaidUpdate&&raid.afterPose===cap.originalRaidAfterPose),trajectorySamples:cap.trajectory.length,trajectoryOverflow:cap.trajectoryOverflow,trajectoryErrors:cap.trajectoryErrors,renderPasses:cap.renderPasses,perspectivePasses:cap.perspectivePasses,renderInfo:a.renderInfo};
  };
  cap.restore=()=>{const renderOwn=a.renderer.render===observedRender,gullOwn=gulls.update===observedGullUpdate,pendingPose=cap.stockRestore||cap.posedRestore;cap.recordTrajectory=false;
   if(pendingPose&&cap.camera){a.camera=pendingPose.camera;bird.drawn.card.visible=pendingPose.card;cap.camera.position.fromArray(pendingPose.lens.position);cap.camera.quaternion.fromArray(pendingPose.lens.quaternion);cap.camera.updateMatrixWorld(true);delete cap.stockRestore;delete cap.posedRestore;}
   if(renderOwn)a.renderer.render=originalRender;if(gullOwn)gulls.update=cap.originalGullUpdate;return {renderObserverRestored:renderOwn,gullUpdateObserverRestored:gullOwn,gullUpdateOriginalRestored:gulls.update===cap.originalGullUpdate,unfinishedVisualPoseRecovered:!!pendingPose,trajectoryOverflow:cap.trajectoryOverflow};};
  window.__GULL_RAID_CAPTURE__=cap;
 },SAVE_KEY);
}
const snapshot=page=>page.evaluate(()=>window.__GULL_RAID_CAPTURE__.snapshot());
function assertPhysicalBeautyDraw(sample,expectedStock,unitUuid=null){
 const evidence=sample.drawTime,draw=evidence?.lastCompletedBeauty;
 assert.equal(evidence?.overflow,false,'Bounded passive beauty draw recorder must retain all compact rows');assert.equal(evidence?.errorOverflow,false);assert.deepEqual(evidence?.errors,[]);assert.equal(sample.rendererObserverOwned,true);
 assert.ok(draw?.completed&&draw.readBeforeReflectApply,'A completed actual pre-read beauty draw is required');assert.equal(draw.pass,'right-eye-beauty');assert.equal(draw.actualRightEye,true);assert.equal(draw.sceneIsActual,true);assert.equal(draw.auditCameraActive,false);assert.equal(draw.observerHeld,false);
 assert.equal(draw.camera.uuid,evidence.actualRightEyeCameraUuid);assert.ok(draw.camera.layers&1);assert.equal(draw.stock,expectedStock);assert.equal(sample.stock,expectedStock);
 assert.deepEqual(draw.sourceParts.map(p=>p.name),['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper']);assert.deepEqual(draw.sourceParts.map(p=>p.physicalCount),[expectedStock,expectedStock,expectedStock],'Actual draw-time packed source arrays must physically deplete24→23, not retain a cached shelf ghost');
 for(let i=0;i<3;i++){const part=draw.sourceParts[i];assert.equal(part.uuid,sample.sourceParts[i].uuid);assert.equal(part.isInstancedMesh,true);assert.equal(part.drawEligible,true,'All three source parts must be eligible in the actual beauty scene/layers/materials');assert.equal(part.physicalCount+part.zeroCount,part.instanceCount);}
 if(unitUuid){assert.equal(draw.object?.uuid,unitUuid);assert.equal(draw.object.parentIsActualBill,true);assert.equal(draw.object.sceneMember,true);assert.equal(draw.object.parts.length,3);assert.deepEqual(draw.object.parts.map(p=>p.physicalCount),[1,1,1]);assert.ok(draw.object.parts.every(p=>p.drawEligible),'Same held body/print/wrapper must be eligible in the actual beauty draw');assert.deepEqual(draw.object.parts.map(p=>p.uuid),sample.object.parts.map(p=>p.uuid));}
 else assert.equal(draw.object?.sceneMember,false,'Prepared exact unit must remain outside the rendered scene before transfer');
 return {sequence:draw.sequence,pass:draw.pass,mode:draw.mode,frozen:draw.frozen,renderFrozen:draw.renderFrozen,cameraUuid:draw.camera.uuid,stock:draw.stock,phase:draw.phase,phaseSeconds:draw.phaseSeconds,sourceUuids:draw.sourceParts.map(p=>p.uuid),sourcePhysicalCounts:draw.sourceParts.map(p=>p.physicalCount),sourceInstanceCounts:draw.sourceParts.map(p=>p.instanceCount),sourceMatrixVersions:draw.sourceParts.map(p=>p.matrixAttributeVersion),unitUuid:draw.object?.uuid??null,unitPartUuids:draw.object?.parts.map(p=>p.uuid)??null,heldUuid:unitUuid?draw.object.uuid:null,heldPartUuids:unitUuid?draw.object.parts.map(p=>p.uuid):null,heldPhysicalCounts:unitUuid?draw.object.parts.map(p=>p.physicalCount):null};
}
function assertSameDrawIdentity(before,after){assert.equal(after.cameraUuid,before.cameraUuid);assert.deepEqual(after.sourceUuids,before.sourceUuids);assert.equal(after.unitUuid,before.unitUuid);assert.deepEqual(after.unitPartUuids,before.unitPartUuids);}
async function shot(session,name,kind,sample=null){
 const {page,entry,dir}=session;const current=sample||await snapshot(page);const path=resolve(dir,name+'.png');await page.screenshot({path});entry.shots.push({file:relative(out,path),kind,sample:current});return current;
}
async function enterObserver(session){
 const {page,config}=session;await page.locator('#directoryButton').click();if(!await page.locator('.menu-camera').evaluate(e=>e.open))await page.locator('.menu-camera > summary').click();
 const button=page.locator('#seagullCameraButton');if(config.phone)await button.tap();else await button.click();await page.waitForFunction(()=>window.__JOHANSSON_AUDIT__.seagull.active&&!window.__JOHANSSON_AUDIT__.seagull.held);
 await page.evaluate(()=>window.__JOHANSSON_AUDIT__.step(0));
}
async function posedSilhouette(session,name,{angle=null}={}){
 const {page,entry,config}=session;const setup=await page.evaluate(({angle,phone})=>{
  const cap=window.__GULL_RAID_CAPTURE__,a=cap.a,b=cap.bird,camera=cap.camera;if(!a.frozen||!camera)throw Error('Posed still requires frozen real renderer');
  const previous={camera:a.camera,lens:a.lens,card:b.drawn.card.visible,trajectorySamples:cap.trajectory.length,updateCalls:cap.updateCalls.all},local=b.root.position.clone();
  let at,pos;if(angle){const offsets={front:[0,.35,1.35],'three-quarter':[.95,.35,.95],side:[1.4,.3,0]},offset=offsets[angle];if(!offset)throw Error('Unknown actual-bird inspection angle '+angle);at=b.root.localToWorld(new local.constructor(0,.035,.12));pos=b.root.localToWorld(new local.constructor(...offset));}
  else{at=b.root.parent.localToWorld(local.clone().add(new local.constructor(-.16,.035,0)));pos=b.root.parent.localToWorld(local.clone().add(new local.constructor(1.15,.45,.8)));}
  cap.posedRestore=previous;b.drawn.card.visible=true;a.camera={pos:pos.toArray(),at:at.toArray()};if(!phone)a.render();return {kind:'Explicitly posed third-person camera of actual bird/card/package, never normal gameplay',angle,view:a.camera,originalLens:previous.lens,previousCard:previous.card,player:a.player,stock:a.activities.state.sakura.stock.sandwich.shelf,phase:b.state.id,phaseSeconds:b.state.phase*b.state.duration,pixelCacheWallWaitMilliseconds:phone?60:0};
 },{angle,phone:!!config.phone});
 if(config.phone){await page.waitForTimeout(60);await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__;if(!cap.a.frozen)throw Error('Phone silhouette refresh requires a frozen boundary');cap.a.render();});}
 await shot(session,name,'explicit posed third-person silhouette of same actual bird/card/package');
 const restored=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,old=cap.posedRestore;cap.a.camera=old.camera;cap.bird.drawn.card.visible=old.card;cap.camera.position.fromArray(old.lens.position);cap.camera.quaternion.fromArray(old.lens.quaternion);cap.camera.updateMatrixWorld(true);cap.a.render();delete cap.posedRestore;return {card:cap.bird.drawn.card.visible,lens:cap.a.lens,player:cap.a.player,stock:cap.a.activities.state.sakura.stock.sandwich.shelf,auditCameraRestored:cap.a.camera===old.camera,simulationUnchanged:cap.trajectory.length===old.trajectorySamples,controllerCallbacksDuringView:cap.updateCalls.all-old.updateCalls};});
 assert.equal(restored.card,setup.previousCard);assert.deepEqual(restored.lens.position,setup.originalLens.position);assert.deepEqual(restored.lens.quaternion,setup.originalLens.quaternion);assert.deepEqual(restored.player,setup.player);assert.equal(restored.stock,setup.stock);assert.equal(restored.auditCameraRestored,true);assert.equal(restored.simulationUnchanged,true);assert.equal(restored.controllerCallbacksDuringView,0);entry.posedViews.push({name,...setup,restored});
}
async function safeShopView(session,candidate){
 const {page,entry}=session,setup=await page.evaluate(prepareSafeShopView,{candidate,layout:CAMERA_LAYOUT});await page.waitForTimeout(60);await page.evaluate(()=>window.__JOHANSSON_AUDIT__.render());
 await shot(session,'safe-candidate-'+candidate+(setup.accepted?'':'-REJECTED'),'Explicit phone inspection camera; candidate geometry validation '+(setup.accepted?'passed':'FAILED')+'; never normal gameplay');
 const restored=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,old=cap.posedRestore,camera=cap.camera;cap.a.camera=old.camera;cap.bird.drawn.card.visible=old.card;camera.position.fromArray(old.lens.position);camera.quaternion.fromArray(old.lens.quaternion);camera.updateMatrixWorld(true);cap.a.render();delete cap.posedRestore;return {lens:cap.a.lens,card:cap.bird.drawn.card.visible,auditCameraRestored:cap.a.camera===old.camera,callbacks:cap.updateCalls.all-old.updateCalls,rows:cap.trajectory.length-old.trajectorySamples,shape:{fov:camera.fov,aspect:camera.aspect,zoom:camera.zoom,near:camera.near,far:camera.far,projection:camera.projectionMatrix.toArray()}};});
 entry.safeViews??=[];entry.safeViews.push({...setup,restored});assert.deepEqual(restored.lens.position,setup.old.lens.position);assert.deepEqual(restored.lens.quaternion,setup.old.lens.quaternion);assert.equal(restored.card,setup.old.card);assert.equal(restored.auditCameraRestored,true);assert.equal(restored.callbacks,0);assert.equal(restored.rows,0);assert.deepEqual(restored.shape,setup.shape);assert.equal(setup.accepted,true,'Authored inspection candidate failed actual25mm camera/near-plane/fitting/sightline validation; retained rejected PNG and no corrective camera search');
}
async function fixedStockInspection(session,when){
 const {page,entry}=session;const setup=await page.evaluate(when=>{
  const cap=window.__GULL_RAID_CAPTURE__,a=cap.a,b=cap.bird;if(!a.frozen||!cap.camera)throw Error('Stock inspection requires a frozen real renderer');
  if(when==='before'){
   const ticket=b.raid?.ticket;if(!ticket)throw Error('Original actual ticket required for fixed source-slot camera');const contact=ticket.contactLocal.clone(),position=contact.clone().add(new contact.constructor(.85,.18,.8)),sample=cap.snapshot();
   cap.stockInspection={view:{pos:ticket.shopGroup.localToWorld(position).toArray(),at:ticket.shopGroup.localToWorld(contact.clone()).toArray()},contactLocal:contact.toArray(),contactWorld:ticket.contactWorld.toArray(),slot:ticket.slot,originalSourceBounds:sample.sourceParts[0].bounds,sourceParts:sample.sourceParts};
  }
  if(!cap.stockInspection)throw Error('After view cannot invent a source package or camera');
  cap.stockRestore={camera:a.camera,lens:a.lens,card:b.drawn.card.visible,trajectorySamples:cap.trajectory.length,updateCalls:cap.updateCalls.all};a.camera=cap.stockInspection.view;return {kind:'Explicit fixed stock-inspection camera, not ordinary gull POV',when,...cap.stockInspection,originalLens:cap.stockRestore.lens,card:cap.stockRestore.card,stock:a.activities.state.sakura.stock.sandwich.shelf};
 },when);
 if(session.config.phone)await page.waitForTimeout(60);await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__;if(!cap.a.frozen)throw Error('Stock inspection render requires a frozen boundary');cap.a.render();});
 await shot(session,'fixed-source-slot-'+when,'explicit fixed actual-case source-slot inspection; same camera before/after, no ghost package');
 const restored=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,old=cap.stockRestore;cap.a.camera=old.camera;cap.bird.drawn.card.visible=old.card;cap.camera.position.fromArray(old.lens.position);cap.camera.quaternion.fromArray(old.lens.quaternion);cap.camera.updateMatrixWorld(true);cap.a.render();delete cap.stockRestore;return {lens:cap.a.lens,card:cap.bird.drawn.card.visible,auditCameraRestored:cap.a.camera===old.camera,simulationUnchanged:cap.trajectory.length===old.trajectorySamples,controllerCallbacksDuringView:cap.updateCalls.all-old.updateCalls};});
 assert.equal(restored.card,setup.card);assert.deepEqual(restored.lens.position,setup.originalLens.position);assert.deepEqual(restored.lens.quaternion,setup.originalLens.quaternion);assert.equal(restored.auditCameraRestored,true);assert.equal(restored.simulationUnchanged,true);assert.equal(restored.controllerCallbacksDuringView,0);entry.stockInspections??=[];entry.stockInspections.push({...setup,restored});
 if(when==='after')assert.deepEqual(entry.stockInspections.at(-1).view,entry.stockInspections[0].view,'same fixed actual-case camera reads physical missing stock');
}
async function steppedFrame(session,label,ms){
 const before=await snapshot(session.page);await session.page.evaluate(ms=>window.__GULL_RAID_CAPTURE__.step(ms),ms);const after=await snapshot(session.page);
 const item={kind:'explicit-production-audit-step',atomicUnfreezeDuringSynchronousStep:true,noInterveningNaturalRaf:true,label,requestedMilliseconds:ms,before,after};session.entry.steps.push(item);
 await shot(session,'frames/'+String(session.entry.steps.length).padStart(4,'0')+'-'+after.bird.phase,'fixed simulation-time checkpoint; not natural motion',after);return after;
}
async function advanceUntil(session,predicate,{limitSeconds=180,stopBeforePeck=false}={}){
 let s=await snapshot(session.page),requested=0,lastPhase=null;
 while(!predicate(s)){
  if(s.bird.phase!==lastPhase){lastPhase=s.bird.phase;console.log(session.config.id+' explicit '+lastPhase+' stock'+s.stock+' requested'+(requested/1000).toFixed(2)+'s');}
  if(requested>limitSeconds*1000)throw Error('Actual simulation did not reach expected phase: '+s.bird.phase);
  let ms=FRAME_MS;
  if(stopBeforePeck&&s.bird.phase==='sakura-shelf')ms=Math.max(1,Math.min(ms,(1-s.bird.phaseFraction)*s.bird.phaseDuration*1000+1));
  if(s.bird.phase==='sakura-drop'&&s.bird.phaseFraction<.8)ms=Math.max(1,Math.min(ms,(.81-s.bird.phaseFraction)*s.bird.phaseDuration*1000));
  s=await steppedFrame(session,'continuous '+s.bird.phase,ms);requested+=ms;
  if(stopBeforePeck&&s.bird.phase==='sakura-peck'&&s.bird.phaseFraction>.08)throw Error('Deterministic pre-roll crossed too far into peck; preserve failure instead of seeking/resetting');
  if(!predicate(s)&&!s.ticket&&s.bird.phase.startsWith('sakura-')===false&&requested>10000)throw Error('Real adapter did not begin or complete the intended visit');
 }
 return s;
}

async function phonePeckCheckpoint(session,nominalSeconds,label){
 assert.equal(session.config.phone,true);assert.equal(session.config.natural,false);
 const before=await snapshot(session.page);assert.equal(before.frozen,true);assert.equal(before.bird.phase,'sakura-peck');assert.equal(before.bird.phaseDuration,4);
 const beforeSeconds=before.bird.phaseFraction*before.bird.phaseDuration;
 assert.ok(beforeSeconds<=nominalSeconds+1e-7,'Phone checkpoints only advance the actual controller; a missed checkpoint fails without seeking');
 const remainingMilliseconds=Math.max(0,(nominalSeconds-beforeSeconds)*1000);let after=remainingMilliseconds>1e-7?await steppedFrame(session,label,remainingMilliseconds):before,actualSeconds=after.bird.phaseFraction*after.bird.phaseDuration,extraTickRequests=0;
 // audit.step accepts a final partial dt, but simulate accumulates it until a
 // real town tick. Advance forward to the first actual tick in this window;
 // never write a fractional actor pose to manufacture an exact timestamp.
 while(actualSeconds<nominalSeconds-1e-7&&extraTickRequests<2){after=await steppedFrame(session,label+' next actual town tick',1000/60);actualSeconds=after.bird.phaseFraction*after.bird.phaseDuration;extraTickRequests++;}
 assert.equal(after.bird.phase,'sakura-peck');assert.ok(actualSeconds>=nominalSeconds-1e-7&&actualSeconds<=nominalSeconds+1/60+1e-6,'Actual production checkpoint must remain within one real town tick of its request');assert.equal(after.controllersUnchanged,true);
 session.entry.phonePeckTimeline??=[];session.entry.phonePeckTimeline.push({label,nominalSeconds,actualSeconds,initialRequestedMilliseconds:remainingMilliseconds,extraTickRequests,totalRequestedMilliseconds:remainingMilliseconds+extraTickRequests*1000/60,productionTownStepSeconds:1/60,meaning:'Forward-only unchanged audit.step/simulate/advanceTown. Partial requested dt is accumulated by production simulate; bounded normal steps reach the first actual town tick at or after the request, within one tick. No actor phase, pose or position is written; no exact displayed-frame claim.',sample:after});return after;
}
async function phoneFrozenEye(session,name,kind){
 const {page,entry}=session,before=await snapshot(page),calls=await page.evaluate(()=>window.__GULL_RAID_CAPTURE__.updateCalls.all);assert.equal(before.frozen,true);
 await page.waitForTimeout(60);await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__;if(!cap.a.frozen)throw Error('Phone eye-view refresh requires a frozen boundary');cap.a.render();});
 const sample=await snapshot(page);assert.ok(sample.drawTime.lastCompletedBeauty?.sequence>before.renderPasses,'Existing frozen eye render must produce fresh actual right-eye beauty evidence');await shot(session,name,kind,sample);const after=await snapshot(page);assert.equal(after.trajectorySamples,before.trajectorySamples);assert.equal(await page.evaluate(()=>window.__GULL_RAID_CAPTURE__.updateCalls.all),calls);assert.deepEqual(after.lens.position,before.lens.position);assert.deepEqual(after.lens.quaternion,before.lens.quaternion);assert.equal(after.bird.cardVisible,before.bird.cardVisible);assert.equal(after.stock,before.stock);
 entry.frozenPhoneEyeViews??=[];entry.frozenPhoneEyeViews.push({name,pixelCacheWallWaitMilliseconds:60,trajectoryUpdates:0,controllerCallbacks:0});return sample;
}
async function phonePeckTimeline(session){
 const {entry}=session,preparation=await phonePeckCheckpoint(session,.45,'phone peck preparation at0.45s');assert.equal(preparation.stock,24);assert.equal(preparation.saved.stock,24);
 for(const angle of ['front','three-quarter','side'])await posedSilhouette(session,'phone-peck-0450ms-preparation-'+angle,{angle});
 const source=await phonePeckCheckpoint(session,1.4,'phone peck still-stocked reach at1.4s');assert.equal(source.stock,24);assert.equal(source.saved.stock,24);assert.equal(source.sourceProjection?.intersectsViewport,true,'actual source package projects into the eye POV before contact');assert.ok(source.sourceParts.every(p=>p.determinant!==0));
 const sourceEye=await phoneFrozenEye(session,'phone-source-stock-before-debit','stepped phone eye POV at the actual1.4s still-stocked reach');entry.stockedDraw=assertPhysicalBeautyDraw(sourceEye,24);await fixedStockInspection(session,'before');
 const pickup=await phonePeckCheckpoint(session,2.001,'phone peck after actual debit at nominal2.001s');assert.equal(pickup.stock,23);assert.equal(pickup.saved.stock,23);assert.equal(pickup.object.uuid,entry.originalUnitUuid);assert.equal(pickup.object.parentIsActualBill,true);assert.equal(pickup.object.visible,true);assert.equal(pickup.object.parts.length,3);assert.ok(pickup.sourceParts.every(p=>p.determinant===0));
 const pickupEye=await phoneFrozenEye(session,'phone-exact-pickup-pov','stepped phone eye POV on the first actual production tick after2s contact/debit');entry.pickupDraw=assertPhysicalBeautyDraw(pickupEye,23,entry.originalUnitUuid);assertSameDrawIdentity(entry.stockedDraw,entry.pickupDraw);
 for(const angle of ['front','three-quarter','side'])await posedSilhouette(session,'phone-peck-2001ms-contact-'+angle,{angle});
 const recovery=await phonePeckCheckpoint(session,3,'phone peck recovery at3s');assert.equal(recovery.stock,23);assert.equal(recovery.saved.stock,23);assert.equal(recovery.object.uuid,entry.originalUnitUuid);assert.equal(recovery.object.parentIsActualBill,true);
 await posedSilhouette(session,'phone-peck-3000ms-recovery-three-quarter',{angle:'three-quarter'});
}

async function naturalPeck(session){
 const {page,entry}=session,start=await snapshot(page);assert.equal(start.bird.phase,'sakura-peck');assert.ok(start.bird.phaseFraction<=.08);assert.equal(start.stock,24);assert.equal(start.saved.stock,24);
 entry.stockedDraw=assertPhysicalBeautyDraw(start,24);
 const interval=entry.natural={kind:'GENUINELY UNPAUSED ordinary game frames',start,events:[],explicitStepCallsDuringInterval:0,forcedRendersDuringInterval:0,startWall:Date.now()};
 await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,a=cap.a;cap.captureMode='natural-unpaused';a.camera=null;a.frozen=false;});
 const deadline=Date.now()+NATURAL_TIMEOUT_MS;let picked=false,after,lastProgress=0;
 while(Date.now()<deadline){
  await page.waitForTimeout(250);after=await snapshot(page);interval.events.push(after);
  if(Date.now()-lastProgress>10000){lastProgress=Date.now();console.log(session.config.id+' NATURAL '+after.bird.phase+' u'+after.bird.phaseFraction.toFixed(3)+' stock'+after.stock+' wall'+((Date.now()-interval.startWall)/1000).toFixed(1)+'s');}
  assert.equal(after.frozen,false);assert.equal(after.paused,false);assert.equal(after.observer.active,true);assert.equal(after.controllersUnchanged,true);
  if(!interval.beforeDebit&&after.stock===24&&after.bird.phase==='sakura-peck'&&after.bird.phaseFraction>=.3&&after.bird.phaseFraction<.5){interval.beforeDebit=after;interval.beforeDebitDraw=assertPhysicalBeautyDraw(after,24);assertSameDrawIdentity(entry.stockedDraw,interval.beforeDebitDraw);assert.equal(interval.beforeDebitDraw.mode,'natural-unpaused');assert.equal(interval.beforeDebitDraw.frozen,false);}
  if(after.stock<24&&!picked){assert.equal(after.stock,23);assert.equal(after.saved.stock,23);assert.equal(after.bird.heldSandwich,true);assert.equal(after.object?.parentIsActualBill,true);assert.equal(after.object?.visible,true);assert.equal(after.object?.parts.length,3);assert.ok(after.sourceParts.every(p=>p.determinant===0));entry.pickupDraw=assertPhysicalBeautyDraw(after,23,entry.originalUnitUuid);assertSameDrawIdentity(entry.stockedDraw,entry.pickupDraw);assert.equal(entry.pickupDraw.mode,'natural-unpaused');assert.equal(entry.pickupDraw.frozen,false);picked=true;interval.pickup=after;await shot(session,'natural-exact-pickup-pov','ordinary unfrozen eye POV at actual stock debit',after);}
  if(picked&&(after.bird.phase==='sakura-retreat'&&after.bird.phaseFraction>=.8||after.bird.phase==='sakura-out-aisle'))break;
 }
 assert.ok(picked,'real unpaused game must perform actual contact/debit');assert.ok(after.bird.phase==='sakura-retreat'&&after.bird.phaseFraction>=.8||after.bird.phase==='sakura-out-aisle','natural interval must include real retreat');
 interval.end=after;interval.endWall=Date.now();interval.wallMilliseconds=interval.endWall-interval.startWall;interval.simulationClockMilliseconds=(after.townMinutes-start.townMinutes)*60000;interval.rafOpportunities=after.raf.frames-start.raf.frames;interval.renderPasses=after.renderPasses-start.renderPasses;interval.hardwareFpsProven=false;
 await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,a=cap.a;a.frozen=true;a.renderFrozen=false;cap.captureMode='explicit-audit-step';});
 await shot(session,'natural-retreat-pov','frozen end still of the preceding genuine unpaused sequence');
}

async function finalizeNaturalExcerpt(entry,dir,videoPath){
 if(process.env.GULL_CAPTURE_EXCERPT==='0')return;
 if(typeof entry.natural!=='object'||!entry.natural?.pickup||!entry.natural?.end){if(entry.naturalRequested)entry.video.excerpt={status:'not-recorded',reason:'No complete unpaused pickup/retreat interval exists; finalized full recording retained.'};return;}
 const meta=JSON.parse((await execFile('ffprobe',['-v','error','-show_entries','format=duration','-of','json',videoPath],{maxBuffer:1024*1024})).stdout),duration=Number(meta.format.duration),wall=(entry.videoClosingWall-entry.videoOpenedWall)/1000,drift=duration-wall;
 const natural=entry.natural,startEstimate=(natural.startWall-entry.videoOpenedWall)/1000,endEstimate=(natural.endWall-entry.videoOpenedWall)/1000,margin=Math.max(.4,Math.abs(drift)+.2),start=startEstimate+margin,end=endEstimate-margin,pickupEstimate=(natural.pickup.wallUnixMilliseconds-entry.videoOpenedWall)/1000;
 const info={source:entry.video.file,sourceDurationSeconds:duration,wallRecordingSeconds:wall,durationMinusWallSeconds:drift,estimatedNaturalIntervalSeconds:[startEstimate,endEstimate],selectedSeconds:[start,end],conservativeBoundaryMarginSeconds:margin,estimatedPickupSecond:pickupEstimate,speedChanged:false,syntheticPoseFrames:false,playwrightEncodingMayRepeatCompositorFrames:true,hardwareFpsProven:false,meaning:'A conservative excerpt from the finalized Playwright recording. Video onset is estimated from page creation; margins exceed observed recording-duration drift. Raw full video and wall/simulation event timestamps remain authoritative for review.'};
 if(Math.abs(drift)>1.5||end-start<1||start>=pickupEstimate-.1||end<=pickupEstimate+.25){entry.video.excerpt={...info,status:'requires-manual-boundary-review',reason:'Cannot conservatively isolate both real contact and retreat from the video-onset estimate; no misleading short clip made.'};return;}
 const target=resolve(dir,'natural-peck-retreat-unpaused.webm');await execFile('ffmpeg',['-hide_banner','-loglevel','error','-i',videoPath,'-ss',start.toFixed(3),'-t',(end-start).toFixed(3),'-map','0:v:0','-an','-c:v','libvpx-vp9','-deadline','realtime','-cpu-used','8','-threads','1','-crf','34','-b:v','0','-y',target],{maxBuffer:1024*1024});
 entry.video.excerpt={...info,status:'finalized',file:relative(out,target),identity:await identifyFile(target)};
}

async function liveBefore(){
 if(process.env.GULL_CAPTURE_LIVE_BEFORE==='0')return;
 const entry=report.liveBefore={url:'https://nj22az.github.io/johansson-town/',expectedPublishedHead:'298b027',expectedBoot:'boot-BCHZBtF8.js',knownPagesRun:46120207308,scope:'Separate published-before public page; this does not contain/accept the local gull feature.',certificateValidation:'Chromium default TLS verification; never disabled',errors:[],console:[],network:[],passed:false};
 const context=await browser.newContext({viewport:{width:1280,height:800},serviceWorkers:'block'});let page;
 try{await context.addInitScript(()=>{Element.prototype.requestFullscreen=async()=>{};});page=await context.newPage();page.setDefaultTimeout(240000);page.on('pageerror',e=>entry.errors.push(e.stack||e.message));page.on('console',m=>entry.console.push({type:m.type(),text:m.text(),location:m.location()}));page.on('response',r=>entry.network.push({url:r.url(),status:r.status(),resourceType:r.request().resourceType()}));page.on('requestfailed',r=>entry.errors.push({url:r.url(),failure:r.failure()}));
  await page.goto(entry.url+'?audit&visual-audit&live-before='+runId);await page.locator('#enter:not([disabled])').waitFor();await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);await page.evaluate(()=>{window.__JOHANSSON_AUDIT__.frozen=false;});await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
  entry.running=await page.evaluate(()=>({running:window.__JOHANSSON_RUNNING__,player:window.__JOHANSSON_AUDIT__.player,renderInfo:window.__JOHANSSON_AUDIT__.renderInfo,blocked:window.__JOHANSSON_AUDIT__.blocked}));const png=await page.locator('#game').screenshot();await writeFile(resolve(out,'LIVE-BEFORE.png'),png);entry.canvas=nonblankPng(png);entry.shot='LIVE-BEFORE.png';
  assert.ok(entry.network.some(r=>r.url.includes('/runtime/'+entry.expectedBoot)),'Expected published-before runtime boot identity');assert.equal(entry.running.running,true);assert.ok(entry.running.renderInfo.calls>0);assert.equal(entry.canvas.nonblank,true);assert.deepEqual(entry.errors,[]);assert.ok(!entry.network.some(r=>r.status>=400));assert.ok(!entry.console.some(m=>m.type==='error'));entry.passed=true;
 }catch(error){entry.failure=error.stack||String(error);process.exitCode=1;if(page&&!page.isClosed())try{await page.screenshot({path:resolve(out,'LIVE-BEFORE-FAILURE.png')});}catch{}
 }finally{await context.close();await writeFile(resolve(out,'LIVE-BEFORE.json'),JSON.stringify(entry,null,2)+'\n');console.log(JSON.stringify({liveBeforePassed:entry.passed,failure:entry.failure}));}
}

async function runCase(config){
 const dir=resolve(out,config.id);await mkdir(resolve(dir,'frames'),{recursive:true});
 const entry={...config,naturalRequested:config.natural,errors:[],console:[],network:{requests:[],responses:[],failures:[],shutdownAborts:[]},steps:[],shots:[],posedViews:[],passed:false};delete entry.natural;report.cases.push(entry);
 const context=await browser.newContext({viewport:config.viewport,deviceScaleFactor:1,isMobile:!!config.phone,hasTouch:!!config.phone,reducedMotion:'no-preference',serviceWorkers:'block',recordVideo:{dir:resolve(dir,'video'),size:config.viewport}});
 let page,video,session;const consoleJobs=[];
 try{
  await context.addInitScript(()=>{localStorage.setItem('johansson-town-clock',JSON.stringify({start:'10:00',speed:1}));Element.prototype.requestFullscreen=async()=>{};const t=window.__GULL_CAPTURE_RAF__={frames:0,first:null,last:null,maxGap:0};requestAnimationFrame(function frame(at){t.first??=at;if(t.last!==null)t.maxGap=Math.max(t.maxGap,at-t.last);t.last=at;t.frames++;requestAnimationFrame(frame);});});
  page=await context.newPage();video=page.video();entry.videoOpenedWall=Date.now();session={context,page,video,dir,entry,config,closing:false};page.setDefaultTimeout(360000);
  page.on('pageerror',e=>entry.errors.push({at:Date.now(),message:e.message,stack:e.stack}));
  page.on('console',m=>{const row={at:Date.now(),type:m.type(),text:m.text(),location:m.location()};entry.console.push(row);consoleJobs.push(Promise.all(m.args().map(async arg=>{try{return await arg.jsonValue();}catch(error){return {unserializable:String(error)};}})).then(args=>{row.args=args;}));});
  page.on('request',r=>entry.network.requests.push({at:Date.now(),url:r.url(),method:r.method(),resourceType:r.resourceType()}));
  page.on('response',r=>{entry.network.responses.push({at:Date.now(),url:r.url(),status:r.status(),statusText:r.statusText(),resourceType:r.request().resourceType(),fromServiceWorker:r.fromServiceWorker(),headers:r.headers()});if(r.status()<400)recordLoadedFile(r.url());});
  page.on('requestfailed',r=>{const row={at:Date.now(),url:r.url(),resourceType:r.resourceType(),failure:r.failure()};(session.closing&&row.failure?.errorText==='net::ERR_ABORTED'?entry.network.shutdownAborts:entry.network.failures).push(row);});
  console.log(config.id+' opening compiled runtime');await page.goto(server.url+'?audit&visual-audit&gull-raid-runtime='+runId);console.log(config.id+' waiting for compiled Start gate');await page.locator('#enter:not([disabled])').waitFor();console.log(config.id+' clicking Start');await page.locator('#enter').click();await page.waitForFunction(()=>window.__JOHANSSON_RUNNING__&&window.__JOHANSSON_AUDIT__&&!window.__JOHANSSON_AUDIT__.blocked.catchingUp);console.log(config.id+' real game running; loading actual nest/shop');
  await page.evaluate(minutes=>{const a=window.__JOHANSSON_AUDIT__;a.frozen=true;a.renderFrozen=false;a.activities.close();a.setTime(minutes,{rain:false});a.teleport(-5.8,-25,0);a.step(50);},FIXTURE_MINUTES);
  await page.evaluate(()=>window.__JOHANSSON_AUDIT__.world.gullNest.load());
  await page.waitForFunction(()=>{const a=window.__JOHANSSON_AUDIT__,shop=a.scene.getObjectByName('Sakura Shōten continuous shop');return a.world.gullNest.loaded&&shop?.getObjectByName('sakura-ceiling')&&shop.getObjectByName('Sakura sandwich goods');});
  await installReader(page);
  entry.fixture=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__,a=cap.a,b=cap.bird;if(b.raid||b.nestReserve)throw Error('Fresh fixture requires no prior gull raid/reserve');a.stock('sandwich',24);const target=b.life.phases.find(p=>p.id==='street-walk').to;b.elapsed=target-.001;cap.step(1000/60);a.activities.save();cap.recordTrajectory=true;return {declaredMutations:['clock/weather and one safe player parking point using existing accepted audit setup','stock24 exactly once via production audit stock API, baseline persisted through actual save','Shio base elapsed at street-walk end exactly once, then one atomically unfrozen actual simulation tick to settle the declared fixture before observation; no gull position, door, controller, adapter or resident override'],targetBaseElapsed:b.elapsed,raidStarted:!!b.raid,stock:a.shop.stock.sandwich.shelf,nestRoofY:a.world.gullNest.root.getWorldPosition(b.root.position.clone()).y,player:a.player,yen:a.activities.state.yen,inventory:structuredClone(a.activities.state.inventory),viewPreference:localStorage.getItem('johansson-town-view'),saveRaw:localStorage.getItem(cap.saveKey)};});
  await writeFile(resolve(dir,'saved-before.json'),entry.fixture.saveRaw+'\n');delete entry.fixture.saveRaw;
  assert.equal(entry.fixture.raidStarted,true,'The unchanged real adapter must admit this one fixture attempt; no retry or cycle reset is allowed');
  await enterObserver(session);entry.observerBaseline=await snapshot(page);assert.equal(entry.observerBaseline.bird.cardVisible,false);assert.equal(entry.observerBaseline.observer.active,true);
  // The only initial bird elapsed mutation is above. Every position/contact from
  // here onward comes from actual game simulation and its actual adapter/doors.
  await steppedFrame(session,'begin actual visit',1000/60);
  const near=await advanceUntil(session,s=>s.bird.phase==='sakura-peck',{limitSeconds:65,stopBeforePeck:true});
  assert.equal(near.stock,24,'No customer race or earlier debit is silently repaired');assert.equal(near.ticket?.slot,23);assert.ok(near.sourceParts.every(p=>p.determinant!==0));assert.equal(near.object?.parts.length,3);assert.equal(near.object.parentUuid,null,'prepared unit is not drawn twice before transfer');entry.originalUnitUuid=near.ticket.objectUuid;
  await phonePeckCheckpoint(session,1.4,'short phone stocked reach');const before=await phoneFrozenEye(session,'source-stocked-eye','Actual eye before unchanged debit');entry.stockedDraw=assertPhysicalBeautyDraw(before,24);
  await phonePeckCheckpoint(session,2.001,'short phone first actual post-debit tick');const pickup=await phoneFrozenEye(session,'actual-pickup-eye','Actual eye at real contact/debit, before inspection cameras');entry.pickupDraw=assertPhysicalBeautyDraw(pickup,23,entry.originalUnitUuid);assertSameDrawIdentity(entry.stockedDraw,entry.pickupDraw);assert.equal(pickup.saved.stock,23);assert.ok(pickup.sourceParts.every(p=>p.determinant===0));
  for(const candidate of ['aisle-side','raised-aisle','rear-three-quarter'])await safeShopView(session,candidate);
  const returned=await phoneFrozenEye(session,'restored-actual-eye','Original actual eye restored after three explicitly posed inspections');entry.returned=returned;assert.equal(returned.object.uuid,entry.originalUnitUuid);assert.equal(returned.object.parts.length,3);assert.equal(returned.object.parentIsActualBill,true);assert.equal(returned.stock,23);assert.equal(returned.saved.stock,23);assert.equal(returned.gullThefts.length,1);assert.deepEqual(returned.player,entry.fixture.player);assert.equal(returned.yen,entry.fixture.yen);assert.deepEqual(returned.inventory,entry.fixture.inventory);assert.equal(returned.viewPreference,entry.fixture.viewPreference);assert.equal(returned.controllersUnchanged,true);assert.equal(returned.drawTime.overflow,false);assert.deepEqual(returned.drawTime.errors,[]);
  await writeFile(resolve(dir,'saved-after.json'),await page.evaluate(key=>localStorage.getItem(key),SAVE_KEY)+'\n');await page.locator('#seagullCameraBar [data-exit]').tap();await page.waitForFunction(()=>!window.__JOHANSSON_AUDIT__.seagull.active);entry.exited=await snapshot(page);assert.deepEqual(entry.exited.player,entry.fixture.player);assert.equal(entry.exited.bird.cardVisible,true);assert.deepEqual(entry.errors,[]);assert.deepEqual(entry.network.failures,[]);assert.ok(!entry.network.responses.some(r=>r.status>=400));assert.ok(!entry.console.some(m=>m.type==='error'));assert.ok(!entry.network.responses.some(r=>/\/src\/.*\.m?js(?:\?|$)/.test(r.url)));
  entry.passed=true;
 }catch(error){entry.failure=error.stack||String(error);process.exitCode=1;if(page&&!page.isClosed()){try{entry.failureState=await snapshot(page);await page.screenshot({path:resolve(dir,'FAILURE.png')});}catch(other){entry.failureSnapshotError=String(other);}}throw error;
 }finally{
  await Promise.allSettled(consoleJobs);if(page&&!page.isClosed()){try{const trajectory=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__;if(!cap)return null;cap.a.frozen=true;cap.a.renderFrozen=false;cap.recordTrajectory=false;return {headPoint:'Visible Gull head mesh geometry bounding-box center transformed by actual mesh world matrix; headJoint is recorded separately',rows:cap.trajectory,overflow:cap.trajectoryOverflow,readerErrors:cap.trajectoryErrors,updateCalls:cap.updateCalls};});if(trajectory){await writeFile(resolve(dir,'shio-trajectory.json'),JSON.stringify(trajectory)+'\n');entry.trajectory={file:relative(out,resolve(dir,'shio-trajectory.json')),samples:trajectory.rows.length,overflow:trajectory.overflow,modes:[...new Set(trajectory.rows.map(r=>r.mode))],method:'Passive gulls.update observer delegates identical this/arguments/return/throw and records every positive actual simulation update after the one fixture tick; no source import or pose override.'};}const draws=await page.evaluate(()=>{const cap=window.__GULL_RAID_CAPTURE__;return cap?{records:cap.drawRecords,limit:cap.drawRecordLimit,overflow:cap.drawOverflow,errorOverflow:cap.drawErrorOverflow,errors:cap.drawErrors,passCounts:cap.passCounts,actualRightEyeCameraUuid:cap.rightEyeCameraUuid,method:'Passive compact counts/UUIDs/instanceMatrix versions read at actual renderer.render entry before Reflect.apply while TownSections packed arrays are installed; unchanged original draw delegates with exact receiver/arguments/result/throw. IDs/private sprites/auxiliary/posed inspection passes are excluded from right-eye beauty assertions. No extra step, render, fixture or camera operation.',eligibilityLimit:'drawEligible checks actual scene membership, ancestor/material visibility and camera layers; it does not prove frustum submission, opaque visibility or readable pixels.'}:null;});if(draws){const path=resolve(dir,'draw-time-physical-counts.json');await writeFile(path,JSON.stringify(draws)+'\n');entry.drawTimeEvidence={file:relative(out,path),records:draws.records.length,overflow:draws.overflow,errorOverflow:draws.errorOverflow,passCounts:draws.passCounts,identity:await identifyFile(path)};}entry.diagnosticsRestored=await page.evaluate(()=>window.__GULL_RAID_CAPTURE__?.restore());if(entry.passed&&(!entry.diagnosticsRestored?.renderObserverRestored||!entry.diagnosticsRestored?.gullUpdateOriginalRestored))throw Error('Capture observer restoration was not proven');}catch(error){entry.restoreFailure=String(error);entry.passed=false;entry.failure??=error.stack||String(error);process.exitCode=1;}}
  if(session)session.closing=true;entry.videoClosingWall=Date.now();await context.close();
  if(video){const path=resolve(dir,'full-finalized-playwright.webm');await rename(await video.path(),path);entry.video={file:relative(out,path),identity:await identifyFile(path),finalized:true,contains:'Startup, declared fixture/timed checkpoints, separately timed ordinary unpaused interval when enabled, explicit posed stills and continuous return. No pose-image stitching or retiming; Playwright encoding may repeat compositor frames and does not establish game FPS.'};try{await finalizeNaturalExcerpt(entry,dir,path);}catch(error){entry.video.excerpt={status:'unavailable',failure:error.stack||String(error),fullFinalizedSourceRetained:true};}}
  await writeFile(resolve(dir,'console.json'),JSON.stringify(entry.console,null,2)+'\n');await writeFile(resolve(dir,'network.json'),JSON.stringify(entry.network,null,2)+'\n');await writeFile(resolve(dir,'case.json'),JSON.stringify(entry,null,2)+'\n');await saveReport();console.log(JSON.stringify({case:config.id,passed:entry.passed,failure:entry.failure,video:entry.video?.file}));
 }
}

try{
 report.head=await head();assert.ok(report.head.startsWith(EXPECT_HEAD),'Expected frozen head '+EXPECT_HEAD+'; found '+report.head);
 report.sourceIdentity=await captureFerrySourceIdentity({source:false});assert.equal(report.sourceIdentity.runtime.matchesCurrentSources,true,'Compiled runtime must match current authored source hash');assert.equal(report.sourceIdentity.currentSourceSha256,EXPECT_SOURCE);assert.ok(Object.keys(report.sourceIdentity.runtime.files).includes('runtime/'+EXPECT_BOOT));
 report.harness={file:fileURLToPath(import.meta.url),sha256:hash(await readFile(fileURLToPath(import.meta.url))),safeHelperSha256:hash(await readFile('/workspace/gull-safe-shop-view.mjs'))};report.cameraLayout=CAMERA_LAYOUT;report.nestAsset=await identifyFile(resolve(townRoot,'assets/models/gull-nest.glb'));
 await saveReport();server=await createFerryLookServer({source:false});browser=await launchFerryLookBrowser();
 await runCase({id:'phone-safe-angles',viewport:{width:390,height:844},phone:true,natural:false});
}catch(error){report.failure=error.stack||String(error);process.exitCode=1;console.error(report.failure);
}finally{
 if(browser)await browser.close();if(server)await server.close();await assetQueue;
 report.generatedResources=[...generatedResources.values()];report.assetsBefore=[...loadedFiles.values()].sort((a,b)=>a.file.localeCompare(b.file));report.assetsAfter=[];
 for(const [file,before]of loadedFiles){try{report.assetsAfter.push(await identifyFile(file));}catch(error){report.assetsAfter.push({file:before.file,failure:String(error)});}}
 report.assetStable=report.assetsBefore.every(before=>!before.failure&&report.assetsAfter.some(after=>after.file===before.file&&after.sha256===before.sha256&&after.bytes===before.bytes));
 report.finalHead=await head();report.finalSourceIdentity=await captureFerrySourceIdentity({source:false});report.finalHarnessSha256=hash(await readFile(fileURLToPath(import.meta.url)));report.finalSafeHelperSha256=hash(await readFile('/workspace/gull-safe-shop-view.mjs'));report.harnessStable=report.harness?.sha256===report.finalHarnessSha256&&report.harness?.safeHelperSha256===report.finalSafeHelperSha256;report.sourceStable=report.head===report.finalHead&&report.sourceIdentity?.sha256===report.finalSourceIdentity.sha256&&report.finalSourceIdentity.runtime.matchesCurrentSources&&report.assetStable&&report.harnessStable;
 report.finishedAt=new Date().toISOString();report.localRuntimePassed=!!report.sourceStable&&!report.failure&&report.cases.length>0&&report.cases.every(c=>c.passed);report.passed=report.localRuntimePassed&&(!report.liveBefore||report.liveBefore.passed);report.allRequestedChecksPassed=report.passed;
 if(!report.passed)process.exitCode=1;await saveReport();console.log(JSON.stringify({out,passed:report.passed,localRuntimePassed:report.localRuntimePassed,liveBeforePassed:report.liveBefore?.passed??null,sourceStable:report.sourceStable,assetStable:report.assetStable,harnessStable:report.harnessStable,visualReviewStillRequired:true}));
}
