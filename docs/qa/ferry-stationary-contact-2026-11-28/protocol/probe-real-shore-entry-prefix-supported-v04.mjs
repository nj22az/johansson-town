import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
import {installDOM} from '/workspace/nj22az.github.io/johansson-town/tests/fixtures.mjs';
import {buildAvatar} from '/workspace/nj22az.github.io/johansson-town/src/avatars/build.js';
import {recipeFor} from '/workspace/nj22az.github.io/johansson-town/src/avatars/cast.js';
import {createAvatarAnimator} from '/workspace/johansson-onsen-clearance/animate-stopped-plan-runtime.mjs';
import {createAvatarActor,updateAvatarActor,createAvatarJohansson} from '/workspace/nj22az.github.io/johansson-town/src/avatars/actors.js';
import {createSurfaceFootGrounder} from '/workspace/johansson-onsen-clearance/surface-foot-material-stopped-settle-runtime.mjs';
import {createNativeWalkTemplate,createSurfaceGaitPlanner} from '/workspace/nj22az.github.io/johansson-town/src/avatars/surface-gait-plan.js';
import {createFerryRun} from '/workspace/nj22az.github.io/johansson-town/src/world/ferry.js';
import {createGangwayWalker} from '/workspace/nj22az.github.io/johansson-town/src/people/ferry-gangway.js';
import {createFerryGroundSample} from '/workspace/nj22az.github.io/johansson-town/src/world/ferry-ground-sample.js';
import {createFerryWalk} from '/workspace/nj22az.github.io/johansson-town/src/world/ferry-walk.js';
import {groundHeight,routeAt} from '/workspace/nj22az.github.io/johansson-town/src/world/layout.js';
import {readGangwayDrawnSupports,makeDrawnGangwayQuery} from '/workspace/nj22az.github.io/johansson-town/tests/ferry-drawn-surface-fixture.mjs';
import {GANGWAY_LENGTH} from '/workspace/nj22az.github.io/johansson-town/src/world/ferry-model.js';
installDOM();

const seed=()=>{let n=7;return ()=>(n=n*16807%2147483647)/2147483647;};
const point=new THREE.Vector3();
function shoeVertices(avatar){
 const samples=[];
 for(const mesh of avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline'))){
  const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
  for(const side of ['L','R']){
   const bone=mesh.skeleton.bones.indexOf(avatar.bones['foot'+side]),indices=[];
   for(let i=0;i<position.count;i++)if(skinIndex.getX(i)===bone&&skinWeight.getX(i)>.999)indices.push(i);
   if(indices.length){const eligible=new Set(indices),edges=[],seen=new Set(),faces=mesh.geometry.index,total=faces?.count??position.count;
    for(let j=0;j<total;j+=3){const tri=[0,1,2].map(k=>faces?faces.getX(j+k):j+k);for(const [a,b]of [[tri[0],tri[1]],[tri[1],tri[2]],[tri[2],tri[0]]]){if(!eligible.has(a)||!eligible.has(b))continue;const key=a<b?a+'/'+b:b+'/'+a;if(seen.has(key))continue;seen.add(key);edges.push([a,b]);}}
    samples.push({mesh,side,indices,edges,world:new Float64Array(position.count*3),floors:new Array(position.count)});
   }
  }
 }
 assert.ok(samples.length>=2,'both visible shoes have actual rigid skin vertices');return samples;
}
function drawnFloorBoundaries(run){
 const walk=createFerryWalk(run);walk.update();const result=[];
 for(const floor of walk.outline())for(let i=0;i<4;i++){
  const a=new THREE.Vector3(...floor.corners[i]),b=new THREE.Vector3(...floor.corners[(i+1)%4]),delta=b.clone().sub(a),length=delta.x*delta.x+delta.z*delta.z;
  if(length<1e-12)continue;result.push({a,b,delta,length,plane:new THREE.Plane().setFromNormalAndCoplanarPoint(new THREE.Vector3(delta.z,0,-delta.x).normalize(),a),x0:Math.min(a.x,b.x),x1:Math.max(a.x,b.x),z0:Math.min(a.z,b.z),z1:Math.max(a.z,b.z)});
 }
 return result;
}
function realDrawnSupport(run,movement){
 const faces=readGangwayDrawnSupports(run),drawn=makeDrawnGangwayQuery(run,faces),normals=new Map(movement.outline().map(f=>{const a=new THREE.Vector3(...f.corners[0]),n=new THREE.Vector3(...f.corners[1]).sub(a).cross(new THREE.Vector3(...f.corners[3]).sub(a)).normalize();if(n.y<0)n.negate();return [f.id,n.toArray()];}));
 const at=(x,z,y)=>{const floor=movement.floorBelow(x,z,y,.6,0);let best=floor?{y:floor.y,normal:normals.get(floor.floor.id),floor:floor.floor.id}:null;
  if(routeAt(x,z,0)){const height=groundHeight(x,z);if(Math.abs(height-y)<=.6&&(!best||height>best.y))best={y:height,normal:[0,1,0],floor:'shore'};}
  const solid=drawn(x,z,y);return solid&&(!best||solid.y>best.y)?solid:best;
 };
 at.boundaries=[...drawnFloorBoundaries(run),...drawn.boundaries];at.drawnFaceCount=faces.length;at.indexedGroupCount=drawn.indexedGroupCount;return at;
}
function gaps(shoes,sample,releaseInverse=null,boundaries=[]){
 const low={L:Infinity,R:Infinity};if(releaseInverse)low.plankMinX=Infinity;
 for(const {mesh,side,indices,edges,world,floors}of shoes){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const i of indices){
   mesh.getVertexPosition(i,point);mesh.localToWorld(point);const floor=sample(point.x,point.z,point.y);
   assert.ok(floor,'every shoe vertex is over an actual finite floor or the adjoining shore');
   world[i*3]=point.x;world[i*3+1]=point.y;world[i*3+2]=point.z;floors[i]=floor;x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);z0=Math.min(z0,point.z);z1=Math.max(z1,point.z);
   low[side]=Math.min(low[side],(point.y-floor.y)*floor.normal[1]);if(releaseInverse)low.plankMinX=Math.min(low.plankMinX,point.clone().applyMatrix4(releaseInverse).x);
  }
  // The audit derives vertical boundary planes directly from ferryWalk.outline, then intersects actual skinned
  // triangle edges with THREE’s 3D line/plane implementation. It does not reuse the helper’s cached points or 2D solve.
  const nearby=boundaries.filter(e=>e.x1>=x0&&e.x0<=x1&&e.z1>=z0&&e.z0<=z1),line=new THREE.Line3(),hit=new THREE.Vector3();
  for(const [a,b]of edges){line.start.fromArray(world,a*3);line.end.fromArray(world,b*3);
   for(const edge of nearby){if(!edge.plane.intersectLine(line,hit))continue;const along=((hit.x-edge.a.x)*edge.delta.x+(hit.z-edge.a.z)*edge.delta.z)/edge.length;if(along<0||along>1)continue;
    const on=sample(hit.x,hit.z,hit.y);if(on)low[side]=Math.min(low[side],(hit.y-on.y)*on.normal[1]);
   }
  }
 }
 return low;
}
const rigState=avatar=>({root:avatar.root.position.toArray(),rootQuaternion:avatar.root.quaternion.toArray(),rootScale:avatar.root.scale.toArray(),bones:Object.fromEntries(Object.entries(avatar.bones).map(([k,b])=>[k,[...b.position.toArray(),...b.quaternion.toArray(),...b.scale.toArray()]]))});

import {createGangwayWalker as actualTransfer,gangwayBusy as actualBusy} from './ferry-gangway-supported-turn-v03-runtime.mjs';
import {createPlayerFerryWalk as actualPlayer} from './ferry-player-walk-supported-turn-v03-runtime.mjs';
import {createAvatarJohansson as createPlayerBody} from './actors-supported-turn-v04-runtime.mjs';
import {createFerryGroundSample as actualSample} from './ferry-ground-sample-terrain-memo-runtime.mjs';
import {AIRPORT_FERRY_PORTS} from '/workspace/nj22az.github.io/johansson-town/src/world/airport-ferry.js';
import {townBoundsBlocked,standingHitsRect} from '/workspace/nj22az.github.io/johansson-town/physics.js';
import {buildPortShed} from '/workspace/nj22az.github.io/johansson-town/src/world/port-shed.js';
// Independent actual drawn foot histories. This records caches after the real update and never changes a pose.
function quaternionStep(q){if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const length=Math.hypot(q.x,q.y,q.z);return length<1e-12?new THREE.Vector3(q.x,q.y,q.z).multiplyScalar(2):new THREE.Vector3(q.x,q.y,q.z).multiplyScalar(2*Math.atan2(length,q.w)/length);}
function actualTwist(q,axis){const projection=q.x*axis.x+q.y*axis.y+q.z*axis.z,norm=Math.hypot(projection,q.w),angle=norm>1e-12?2*Math.atan2(projection,q.w):0,twist=norm>1e-12?new THREE.Quaternion(axis.x*projection/norm,axis.y*projection/norm,axis.z*projection/norm,q.w/norm):new THREE.Quaternion(),swing=q.clone().multiply(twist.clone().invert());return{local:q.toArray(),euler:new THREE.Euler().setFromQuaternion(q,'XYZ').toArray().slice(0,3),axis:axis.toArray(),twistDefined:norm>1e-12,twist:Math.atan2(Math.sin(angle),Math.cos(angle)),swing:2*Math.acos(THREE.MathUtils.clamp(Math.abs(swing.w),0,1))};}
function frameFootRows(body,raw,histories,time,dt,owned){
 const frames={};for(const part of['ship','gangway','ramp','flap']){const frame=raw.supportFrame?.(part);if(frame)frames[part]=frame.clone();}
 const diagnostic=body.surfaceContact,turn=body.surfaceTurnDiagnostic,rows=[];
 for(const side of['L','R']){const foot=body.avatar.bones['foot'+side],drawn=foot.matrixWorld.clone(),native=diagnostic?.feet?.find(f=>f.side===side),state=turn?.feet?.find(f=>f.side===side),world=new THREE.Vector3().setFromMatrixPosition(drawn),on=raw(world.x,world.z,world.y),part=native?.contact?.part||on?.part||null,history=histories[side],row={time,matrix:drawn,frames,part};history.push(row);if(history.length>3)history.shift();
  const local=entry=>{const frame=part&&entry.frames[part];return frame?frame.clone().invert().multiply(entry.matrix):entry.matrix.clone();},poses=history.map(entry=>{const p=new THREE.Vector3(),q=new THREE.Quaternion(),m=local(entry);m.decompose(p,q,new THREE.Vector3());return{p,q,m};}),current=poses.at(-1),previous=poses.at(-2),older=poses.at(-3),velocity=previous?current.p.clone().sub(previous.p).divideScalar(dt):null,previousVelocity=older?previous.p.clone().sub(older.p).divideScalar(dt):null,angular=previous?quaternionStep(current.q.clone().multiply(previous.q.clone().invert())).divideScalar(dt):null,previousAngular=older?quaternionStep(previous.q.clone().multiply(older.q.clone().invert())).divideScalar(dt):null;
  const loaded=owned&&diagnostic?.blend===1&&state?.actualOwned&&native?.freedom===0,previousRow=history.at(-2);if(loaded&&previousRow?.loaded&&previousRow.part===part)assert.ok(Math.max(...current.m.elements.map((v,i)=>Math.abs(v-previous.m.elements[i])))<1e-9,'actual loaded shoe keeps full support-frame transform '+side);
  row.loaded=!!loaded;if(owned&&diagnostic?.blend===1&&state?.targetMatrix)assert.ok(Math.max(...drawn.elements.map((v,i)=>Math.abs(v-state.targetMatrix[i])))<1e-9,'actual full-owner shoe equals its admitted/physical target '+side);
  const joints={};for(const name of['thigh','knee','foot']){const bone=body.avatar.bones[name+side],axis=(name==='thigh'?body.avatar.bones['knee'+side]:foot).position.clone().normalize();joints[name]=actualTwist(bone.quaternion.clone(),axis);}
  const knee=new THREE.Vector3().setFromMatrixPosition(body.avatar.bones['knee'+side].matrixWorld),rotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(drawn)),forward=new THREE.Vector3(0,0,-1).applyQuaternion(rotation);rows.push({side,part,loaded:!!loaded,mode:native?.mode,actualOwned:state?.actualOwned,worldMatrix:drawn.toArray(),supportMatrix:current.m.toArray(),velocity:velocity?.toArray()||null,acceleration:velocity&&previousVelocity?velocity.clone().sub(previousVelocity).divideScalar(dt).toArray():null,angularVelocity:angular?.toArray()||null,angularAcceleration:angular&&previousAngular?angular.clone().sub(previousAngular).divideScalar(dt).toArray():null,material:native?.contact?.material||null,contactWorld:native?.contact?.world||null,joints,tibiaWorld:world.clone().sub(knee).normalize().toArray(),footForward:forward.toArray(),restTick:state?.restTick});
 }
 return rows;
}
let lastPhysicalFailureSnapshot=null;
process.on('exit',code=>{if(code)console.log(JSON.stringify({kind:'pre-guard actual rig snapshot for failed physical prefix',snapshot:lastPhysicalFailureSnapshot}));});
test('actual real-shore Thuan entry prefix through reported settled completion and180 ordinary frames',()=>{
 const dt=1/60,limit=.004626292183486113,scene=new THREE.Group(),colliders=[];buildPortShed({parent:scene,colliders,register(){},onAction(){}});const run=createFerryRun({parent:scene,colliders});assert.equal(run.parkAt('town'),true);run.update(dt,600,0);
 const player=new THREE.Group();scene.add(player);const port=AIRPORT_FERRY_PORTS.town;player.position.set(port.landing[0],port.height,port.landing[1]);
 const savedRandom=Math.random;Math.random=()=>.5;let body,reference;try{body=createPlayerBody({scene,recipe:recipeFor('Thuan')});reference=createPlayerBody({scene,recipe:recipeFor('Thuan')});}finally{Math.random=savedRandom;}
 const sync=api=>{api.root.position.copy(player.position);api.root.quaternion.copy(player.quaternion);};sync(body);sync(reference);body.update(dt,{speed:0,visible:true});reference.update(dt,{speed:0,visible:true});assert.deepEqual(rigState(body.avatar),rigState(reference.avatar),'actual adapters share untouched baseline');
 const untouched=rigState(body.avatar),raw=actualSample(run),originalPrepare=raw.prepare;let prepares=0;raw.prepare=()=>{prepares++;return originalPrepare();};
 const base=createGangwayWalker(run,{radius:.32}),access=base.access(),axis=new THREE.Vector3(...access.head).sub(new THREE.Vector3(...access.foot));axis.y=0;axis.normalize();
 let plan=null,owner=false,previousFields=null,pendingRelease=false,releaseFrame=null,bodyReleaseFrame=null,reportedCompletion=null,completionFrame=null,completed=0,frame=-1,prepareMilliseconds=0,ordinarySpeed=0,lastActualSpeed=0,expectedPhase=body.surfaceGait.phase,phaseError=0,activeFrames=0,ordinaryFrames=0,avatarPrepares=0,reservationFrames=0;
 const ownKeys=['groundSample','surfacePlan','surfaceSpeed'];
 const turnConsumed=new WeakMap(),footHistories={L:[],R:[]};let turnPhaseTotal=0,turnFrames=0,turnHookCalled=false,lastCandidate=null,worstLoadedTwist=null;const originalSurfaceOwner={had:Object.hasOwn(player.userData,'surfaceMotionOwner'),value:player.userData.surfaceMotionOwner};
 const turn=(record,intent)=>{turnHookCalled=true;return body.stepSurfaceTurn(intent.dt,intent);};turn.cancel=(record,owner,options)=>body.cancelSurfaceTurn(owner,options);
 const restore=()=>{for(const key of ownKeys){const prior=previousFields[key];if(prior.had)player.userData[key]=prior.value;else delete player.userData[key];}owner=false;body.resetSurface();};
 const core=actualTransfer(run,{radius:.32,speed:1.1,turn,pace:record=>record.g.userData.surfacePlan?.maxHorizontalSpeed??0,
  release:()=>{assert.equal(pendingRelease,false);assert.equal(releaseFrame,null);releaseFrame=frame;assert.ok(actualBusy(run),'real crossing remains registered at arrival');pendingRelease=true;},
  settled:()=>body.surfaceSettled,
  complete:()=>{assert.equal(body.surfaceSettled,true,'actual helper settled before transfer completion');assert.equal(body.surfaceGait.speed,0,'settle is actually stationary');assert.equal(lastActualSpeed,0);assert.equal(body.surfaceContact.blend,0);assert.equal(actualBusy(run),false,'existing unregister happens only after settle');completed++;completionFrame=frame;restore();}
 });
 const transfer={...core,step:(record,elapsed)=>{const result=core.step(record,elapsed);if(result.done){reportedCompletion={...result};assert.equal(result.selfDistance,0,'reported completion is a real stopped result');}return result;}};
 run.setAccessGuard(()=>actualBusy(run)?'A physical transfer is still settling.':true);
 const controller=actualPlayer({run,player,transfer,turn,pace:()=>player.userData.surfacePlan?.maxHorizontalSpeed??0,
  prepare:()=>{assert.equal(owner,false);const before=rigState(body.avatar),at=performance.now(),normal=new THREE.Vector3(0,1,0).applyMatrix3(new THREE.Matrix3().getNormalMatrix(raw.supportFrame('gangway'))).normalize();plan=body.prepareSurface({normal:normal.toArray(),forward:axis.toArray()});prepareMilliseconds=performance.now()-at;assert.ok(plan&&plan.maxHorizontalSpeed<1.1,'body-derived actual route cap');assert.deepEqual(rigState(body.avatar),before,'preparing is geometry-pure');previousFields=Object.fromEntries(ownKeys.map(key=>[key,{had:Object.hasOwn(player.userData,key),value:player.userData[key]}]));player.userData.groundSample=raw;player.userData.surfacePlan=plan;player.userData.surfaceSpeed=0;owner=true;},
  sample:(x,z,r)=>{const y=groundHeight(x,z);return {y,blocked:townBoundsBlocked(x,z,r)||colliders.some(c=>!c.disabled&&(!c.only||c.only==='player')&&standingHitsRect(x,z,r,y,c))};},landing:berth=>{const p=AIRPORT_FERRY_PORTS[berth];return[p.landing[0],p.height,p.landing[1]];}
 });
 body.root.updateMatrixWorld(true);frameFootRows(body,raw,footHistories,0,dt,false);
 assert.equal(controller.begin('board'),true);assert.deepEqual(rigState(body.avatar),untouched,'no hidden placement/pose before first frame');const movement=createFerryWalk(run);movement.update();const drawn=realDrawnSupport(run,movement),shoes=shoeVertices(body.avatar),referenceShoes=shoeVertices(reference.avatar),previous=new Map(),lengthsAtRest={},seen=new Set(),stages=new Set(),crossed=new Set(),profile={},peaks={joint:{},body:{velocityStep:{dy:0},displacement:{dy:0}}},posture={standing:{m:0},moving:{m:0}};
 const captureFailureState=stage=>({frame,stage,note:'Local rig and already-computed world caches only; no pose/matrix updates',rig:rigState(body.avatar),avatarWorld:body.avatar.root.matrixWorld.toArray(),feet:Object.fromEntries(['L','R'].map(side=>[side,body.avatar.bones['foot'+side].matrixWorld.toArray()])),supportFrames:Object.fromEntries(['ship','gangway','ramp','flap'].flatMap(part=>{const matrix=raw.supportFrame?.(part);return matrix?[[part,matrix.toArray()]]:[];})),contact:body.surfaceContact,native:body.surfaceGait.nativeSnapshot?.(),turn:body.surfaceTurnDiagnostic});
 let priorHip=body.avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,priorDy=null,lastContact=null,worst=0,defaultWorst=0,sawSwing=false;
 for(const side of['L','R'])for(const name of['thigh','knee','foot']){const b=body.avatar.bones[name+side];previous.set(b,b.quaternion.clone());}
 for(frame=0;frame<5000;frame++){
  const from=player.position.clone();turnHookCalled=false;const result=reportedCompletion?{moving:false,speed:0,done:false,stage:'explicit ordinary stop after completed entry',selfDistance:0}:controller.step(dt);const moved=Math.hypot(player.position.x-from.x,player.position.z-from.z),self=result.selfDistance??0;assert.ok(Math.abs(self-moved)<1e-10,'actual static-scene self distance matches real route movement');const actualSpeed=self/dt;lastActualSpeed=actualSpeed;assert.ok(!result.blocked,'actual source route remains clear: '+result.blocked);stages.add(result.stage);
  if(owner){assert.ok(actualSpeed<=plan.maxHorizontalSpeed+1e-7,'requested1.1 movement is capped by real body plan');player.userData.surfaceSpeed=actualSpeed;expectedPhase+=Math.min(plan.nominalPhaseRate,Math.PI*actualSpeed/plan.stepSpanHorizontal)*dt;activeFrames++;}
  if(releaseFrame!==null&&!reportedCompletion){assert.ok(actualBusy(run),'reservation held throughout zero-velocity settle');assert.equal(run.parkAt('airport'),false,'production berth replacement guard sees retained reservation');reservationFrames++;}
  const turnClock=player.userData.surfaceTurn,turnDelta=turnClock?turnClock.advance-(turnConsumed.get(turnClock.owner)||0):0;if(turnClock){assert.ok(turnDelta>=0,'explicit turn phase never decreases');turnConsumed.set(turnClock.owner,turnClock.advance);}if(owner){expectedPhase+=turnDelta;turnPhaseTotal+=turnDelta;}if(turnHookCalled||turnDelta>0){assert.equal(self,0,'physical turn owns zero translational selfDistance');assert.equal(moved,0);turnFrames++;}
  ordinarySpeed=THREE.MathUtils.damp(ordinarySpeed,actualSpeed,12,dt);const state={speed:ordinarySpeed,visible:true,surfacePlan:player.userData.surfacePlan,surfaceSpeed:player.userData.surfaceSpeed,surfaceTurn:player.userData.surfaceTurn};sync(reference);reference.update(dt,state);sync(body);const preparedBefore=prepares,started=performance.now();try{body.update(dt,{...state,groundSample:player.userData.groundSample});}catch(error){lastPhysicalFailureSnapshot=captureFailureState('update threw; partial pose and possibly prior contact metadata');throw error;}const elapsed=performance.now()-started;lastPhysicalFailureSnapshot=captureFailureState('completed update before all guard assertions');
  assert.equal(prepares-preparedBefore,owner?1:0,'one sampler prepare for each owned actual player frame');avatarPrepares+=prepares-preparedBefore;phaseError=Math.max(phaseError,Math.abs(body.surfaceGait.phase-expectedPhase));assert.ok(phaseError<1e-10,'actual player bridge preserves continuous measured-distance clock');
  if(owner){assert.equal(body.surfaceGait.plan,plan);assert.ok(body.surfaceContact,'real production hook, not standalone overlay, owns contact');}else{assert.equal(reportedCompletion?.done,true);assert.equal(body.surfaceGait.plan,null);assert.deepEqual(rigState(body.avatar),rigState(reference.avatar),'exact return to ordinary animator after actual settled completion');ordinaryFrames++;}
  const bucket=owner?(result.stage==='gangway'?'real gangway':result.stage==='approach'?'real shore approach':'real planning/settle'):'ordinary default';profile[bucket]??={frames:0,milliseconds:0,maxMilliseconds:0};profile[bucket].frames++;profile[bucket].milliseconds+=elapsed;profile[bucket].maxMilliseconds=Math.max(profile[bucket].maxMilliseconds,elapsed);
  body.root.updateMatrixWorld(true);const hipY=body.avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,dy=hipY-priorHip,dv=priorDy===null?0:Math.abs(dy-priorDy);if(Math.abs(dy)>peaks.body.displacement.dy)peaks.body.displacement={dy:Math.abs(dy),frame};if(dv>peaks.body.velocityStep.dy)peaks.body.velocityStep={dy:dv,frame};assert.ok(dv<=limit+1e-5,'unchanged world-hip velocity-step bound frame'+frame+' '+dv+' '+JSON.stringify(body.surfaceContact)+' previous '+JSON.stringify(lastContact));priorHip=hipY;priorDy=dy;
  const diagnostic=body.surfaceContact;if(diagnostic){const p=Math.abs(diagnostic.pelvis-(diagnostic.frameOffset||0)),kind=actualSpeed>0?'moving':'standing';if(p>posture[kind].m)posture[kind]={m:p,frame,bodyReferenceShift:diagnostic.bodyReferenceShift};for(const f of diagnostic.feet||[])seen.add(f.floor);}
  const gap=gaps(shoes,drawn,null,drawn.boundaries);if(owner){worst=Math.min(worst,gap.L,gap.R);assert.ok(gap.L>=-1e-4&&gap.R>=-1e-4,'actual skinned shoe/solid contact frame'+frame+' '+JSON.stringify(gap));assert.ok(Math.min(gap.L,gap.R)<.004,'actual supporting shoe frame'+frame+' '+JSON.stringify(gap));}else{defaultWorst=Math.min(defaultWorst,gap.L,gap.R);assert.deepEqual(gap,gaps(referenceShoes,drawn,null,drawn.boundaries),'no added contact defect relative to exact ordinary reference');}
  sawSwing||=Math.max(gap.L,gap.R)>.015;for(const name of['foot','head','deck'])if(player.position.distanceTo(new THREE.Vector3(...access[name]))<.15)crossed.add(name);
  const up=new THREE.Vector3(0,1,0).applyQuaternion(player.quaternion);assert.ok(up.distanceTo(new THREE.Vector3(0,1,0))<1e-12,'capsule stays upright');
  for(const side of['L','R']){const h=body.avatar.bones['thigh'+side],k=body.avatar.bones['knee'+side],a=body.avatar.bones['foot'+side],hp=h.getWorldPosition(new THREE.Vector3()),kp=k.getWorldPosition(new THREE.Vector3()),ap=a.getWorldPosition(new THREE.Vector3()),upper=kp.clone().sub(hp),lower=ap.clone().sub(kp);lengthsAtRest[side]??=[upper.length(),lower.length()];[upper.length(),lower.length()].forEach((l,i)=>assert.ok(Math.abs(l-lengthsAtRest[side][i])<1e-8,'unchanged anatomical length'));assert.ok(upper.angleTo(lower)<Math.PI*.85,'anatomical knee');const line=ap.clone().sub(hp).normalize(),bend=kp.clone().sub(hp);bend.addScaledVector(line,-bend.dot(line));const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);fwd.addScaledVector(line,-fwd.dot(line)).normalize();assert.ok(bend.dot(fwd)>=-1e-7,'knee forward frame'+frame);
   for(const b of[h,k,a]){const rad=previous.get(b).angleTo(b.quaternion);if(rad>(peaks.joint[b.name]?.rad||0))peaks.joint[b.name]={rad,frame};assert.ok(rad<.3,'no flip');assert.ok(rad<=.12,'unchanged quiet .12 bound '+b.name+' frame'+frame+' rad'+rad+' '+JSON.stringify(diagnostic)+' previous '+JSON.stringify(lastContact));previous.set(b,b.quaternion.clone());assert.deepEqual(b.scale.toArray(),[1,1,1],'no bone stretch');}}
  const footRows=frameFootRows(body,raw,footHistories,(frame+1)*dt,dt,owner),turnDiagnostic=body.surfaceTurnDiagnostic,candidate=turnDiagnostic?.candidate,key=candidate?[candidate.phase0,candidate.targetYaw].join('/'):'none';if(candidate&&key!==lastCandidate){console.log(JSON.stringify({kind:'numerical admitted candidate; anatomy UNREVIEWED',frame,candidate}));lastCandidate=key;}
  for(const foot of footRows)if(foot.loaded)for(const [joint,data]of Object.entries(foot.joints))if(!worstLoadedTwist||Math.abs(data.twist)>Math.abs(worstLoadedTwist.joint.twist))worstLoadedTwist={frame,side:foot.side,jointName:joint,joint:data,foot,bodyForward:new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion).toArray(),rig:rigState(body.avatar),anatomicalVerdict:'UNREVIEWED'};
  console.log(JSON.stringify({kind:'actual-shore-v03-frame',frame,stage:result.stage,selfDistance:self,actualSpeed,turnDelta,turnAdvance:turnClock?.advance||0,phase:body.surfaceGait.phase,player:player.position.toArray(),playerQuaternion:player.quaternion.toArray(),turn:turnDiagnostic?{stage:turnDiagnostic.stage,resumeTicks:turnDiagnostic.resumeTicks,maximumNativeError:turnDiagnostic.maximumNativeError,reason:turnDiagnostic.reason,retirementRequested:turnDiagnostic.retirementRequested,releaseRequested:turnDiagnostic.releaseRequested,blend:turnDiagnostic.blend}:null,feet:footRows}));
  lastContact=diagnostic;
  // Coordinate arrival is processed with its real last movement. Begin the full stopped return after that frame.
  if(pendingRelease){body.releaseSurface();pendingRelease=false;bodyReleaseFrame=frame;}
  if(ordinaryFrames===180)break;
 }
 assert.equal(completed,1);assert.equal(reportedCompletion?.done,true);assert.equal(reportedCompletion.selfDistance,0);assert.ok(completionFrame>bodyReleaseFrame);assert.ok((completionFrame-bodyReleaseFrame-1)*dt>=.35-1e-10,'actual stopped settle receives full.35 before reported completion');assert.equal(ordinaryFrames,180);assert.equal(activeFrames,avatarPrepares);assert.ok(controller.active,'onward route remains explicitly pending, never claimed complete');assert.ok(stages.has('approach')&&stages.has('gangway'),'actual shore and gangway stages ran');assert.deepEqual([...crossed].sort(),['deck','foot','head']);assert.ok(seen.has('shore')&&seen.has('gangway')&&seen.has('car-deck'));assert.ok(sawSwing);
 assert.equal(Object.hasOwn(player.userData,'surfaceMotionOwner'),originalSurfaceOwner.had,'explicit surface owner restored');if(originalSurfaceOwner.had)assert.equal(player.userData.surfaceMotionOwner,originalSurfaceOwner.value);assert.ok(turnFrames>0&&turnPhaseTotal>0,'real supported turn phase was exercised separately from translation');
 for(const key of ownKeys)assert.equal(Object.hasOwn(player.userData,key),previousFields[key].had,'caller fields restored');for(const value of Object.values(profile))value.millisecondsPerUpdate=value.milliseconds/value.frames;
 console.log(JSON.stringify({kind:'real shore entry prefix only; onward explicitly paused after actual settled transfer completion',name:'Thuan',berth:'town',dt,requestedSpeed:1.1,plan,prepareMilliseconds,frames:frame+1,activeFrames,ordinaryFrames,releaseFrame,bodyReleaseFrame,completionFrame,reservationFrames,reportedCompletion,phaseError,posture,peaks,profile,crossed:[...crossed],stages:[...stages],worstPenetrationM:worst,unchangedDefaultMinGap:defaultWorst,bodyVelocityStepLimit:limit,onwardPending:controller.active,staticFerryPose:true,turnFrames,turnPhaseTotal,worstLoadedTwist,anatomicalVerdict:'UNREVIEWED; numerical/contact proof is not posture or visual acceptance'}));body.avatar.dispose();reference.avatar.dispose();
});
