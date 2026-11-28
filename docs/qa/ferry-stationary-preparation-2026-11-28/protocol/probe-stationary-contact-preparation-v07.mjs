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

// DRAFT import/API boundary: parent owns this NEW forwarding chain. No old-helper fallback.
import {createAvatarJohansson as createBody} from './actors-preparation-v07-runtime.mjs';
import {createAvatarJohansson as createReferenceBody} from './actors-supported-turn-v05b-runtime.mjs';
import {createFerryGroundSample as actualSample} from './ferry-ground-sample-terrain-memo-runtime.mjs';
import {AIRPORT_FERRY_PORTS} from '/workspace/nj22az.github.io/johansson-town/src/world/airport-ferry.js';
import {buildPortShed} from '/workspace/nj22az.github.io/johansson-town/src/world/port-shed.js';

// NEW source-only conformance candidate. Exactly ONE ordinary warm update;
// tick0 is its captured drawn pose, tick1 is the next actual update below.
// Source preparation only; syntax-only validation is separately authorized.
// No imports/model execution or physical run has been performed for this draft.
const dt=1/60,limit=.004626292183486113,frames=42;
const preparationWeight=tick=>{const x=THREE.MathUtils.clamp(Math.min(.35,tick*dt)/.35,0,1);return x*x*x*(x*(x*6-15)+10);};
const report={kind:'Stationary actual-support preparation v07 conformance candidate',accepted:false,framesRequested:frames,dt,rows:[],violations:[],firstFailure:null,
 fixture:'Original setup and actual guard/oracle functions; NEW both-rig normal render transform stage before actual drawn skin reads',
 materialReference:'Actual original shoe vertex and full drawn foot frame captured before first sampler update. Never recaptured from helper metadata or blend1.',
 guardMode:'Original guard bodies/formulas run passively on every bounded frame. All failures retained; final assertion fails if any guard or material invariant fails.',
 notProved:['pre-entry velocity/acceleration or C2','moving action','ordinary first-swing feasibility','original prefix acceptance','anatomy/skin','visual quality','other bodies/ports','whole ferry fix']};
const guard=(category,fn,snapshot)=>{try{fn();}catch(error){const failure={category,frame:snapshot.frame,name:error.name,message:error.message};report.violations.push(failure);report.firstFailure??={...failure,snapshot};}};
function drawnAt(shoe,index,target=new THREE.Vector3()){shoe.mesh.getVertexPosition(index,target);shoe.mesh.localToWorld(target);return target;}
function originalReferences(avatar,shoes,drawn){
 return Object.fromEntries(['L','R'].map(side=>{const bone=avatar.bones['foot'+side],matrix=bone.matrixWorld.clone(),inverse=matrix.clone().invert();let lowest=null;
  for(const shoe of shoes.filter(s=>s.side===side))for(const index of shoe.indices){const p=drawnAt(shoe,index),floor=drawn(p.x,p.z,p.y);assert.ok(floor,'original actual witness has finite support');const gap=(p.y-floor.y)*floor.normal[1];if(!lowest||gap<lowest.gap)lowest={mesh:shoe.mesh.name,index,gap,point:p.clone(),floor:{...floor},local:p.clone().applyMatrix4(inverse)};}
  assert.ok(lowest,'actual original '+side+' witness exists');return[side,{matrix,position:new THREE.Vector3().setFromMatrixPosition(matrix),local:lowest.local,world:lowest.point,initialGap:lowest.gap,initiallySupporting:Math.abs(lowest.gap)<1e-8,mesh:lowest.mesh,index:lowest.index,floor:lowest.floor.floor}];}));
}
const exportReference=ref=>({matrix:ref.matrix.toArray(),position:ref.position.toArray(),localMaterial:ref.local.toArray(),worldMaterial:ref.world.toArray(),initialGap:ref.initialGap,initiallySupporting:ref.initiallySupporting,mesh:ref.mesh,index:ref.index,floor:ref.floor});
function footRow(avatar,side,ref,diagnostic,owned){const bone=avatar.bones['foot'+side],matrix=bone.matrixWorld,material=ref.local.clone().applyMatrix4(matrix),actualAnchor=diagnostic?.contact?.material?new THREE.Vector3(...diagnostic.contact.material).applyMatrix4(matrix):null,claimedAnchor=diagnostic?.contact?.world?new THREE.Vector3(...diagnostic.contact.world):null;return{side,initiallySupporting:ref.initiallySupporting,worldMatrix:matrix.toArray(),originalMaterialWorld:material.toArray(),originalMaterialDriftM:material.distanceTo(ref.world),originalFrameMaximumError:Math.max(...matrix.elements.map((v,i)=>Math.abs(v-ref.matrix.elements[i]))),helperActualOwned:!!owned,helperMode:diagnostic?.mode,helperMaterialActualWorld:actualAnchor?.toArray()||null,helperMaterialClaimedWorld:claimedAnchor?.toArray()||null,helperMetadataResidualM:actualAnchor&&claimedAnchor?actualAnchor.distanceTo(claimedAnchor):null,helper:diagnostic};}

// NEW independent observations only. The raw oracle uses the original rigid
// skin indices/triangle edges and the exact captured foot-local points, never
// the helper's bind extraction, hull, cached contacts or fitted samples.
const maximumError=(a,b)=>{assert.equal(a.length,b.length);return Math.max(...a.map((v,i)=>Math.abs(v-b[i])));};
const finiteArray=(a,n,label)=>{assert.ok(Array.isArray(a)&&a.length===n&&a.every(Number.isFinite),label);return a;};
const matrixOf=(a,label)=>new THREE.Matrix4().fromArray(finiteArray(a,16,label));
const quaternionError=(a,b)=>Math.min(maximumError(a,b),maximumError(a,b.map(v=>-v)));
function ordinaryObservation(avatar){return{hipCenter:avatar.bones.hips.getWorldPosition(new THREE.Vector3()).toArray(),feet:Object.fromEntries(['L','R'].map(side=>{const b=avatar.bones['foot'+side];return[side,{thigh:avatar.bones['thigh'+side].getWorldPosition(new THREE.Vector3()).toArray(),knee:avatar.bones['knee'+side].getWorldPosition(new THREE.Vector3()).toArray(),ankle:b.getWorldPosition(new THREE.Vector3()).toArray(),rotation:b.getWorldQuaternion(new THREE.Quaternion()).toArray(),matrix:b.matrixWorld.toArray()}];}))};}
function capturedShoeLocals(avatar,shoes){return shoes.map(shoe=>{const inverse=avatar.bones['foot'+shoe.side].matrixWorld.clone().invert(),locals=new Map();for(const i of shoe.indices)locals.set(i,drawnAt(shoe,i).applyMatrix4(inverse));return{...shoe,locals};});}
function rawPoseGap(side,matrix,shoes,sample,boundaries){
 let vertical=Infinity,normalScaled=Infinity;const p=new THREE.Vector3(),world=new Map(),line=new THREE.Line3(),hit=new THREE.Vector3();
 const observe=p=>{const floor=sample(p.x,p.z,p.y);assert.ok(floor,'every RAW shoe point is over actual finite support');const dy=p.y-floor.y;vertical=Math.min(vertical,dy);normalScaled=Math.min(normalScaled,dy*floor.normal[1]);};
 for(const shoe of shoes.filter(s=>s.side===side)){
  world.clear();let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;
  for(const i of shoe.indices){p.copy(shoe.locals.get(i)).applyMatrix4(matrix);observe(p);world.set(i,p.clone());x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);z0=Math.min(z0,p.z);z1=Math.max(z1,p.z);}
  const nearby=boundaries.filter(e=>e.x1>=x0&&e.x0<=x1&&e.z1>=z0&&e.z0<=z1);
  for(const [a,b]of shoe.edges){line.start.copy(world.get(a));line.end.copy(world.get(b));for(const edge of nearby){if(!edge.plane.intersectLine(line,hit))continue;const along=((hit.x-edge.a.x)*edge.delta.x+(hit.z-edge.a.z)*edge.delta.z)/edge.length;if(along<0||along>1)continue;observe(hit);}}
 }
 assert.ok(Number.isFinite(vertical)&&Number.isFinite(normalScaled),'RAW finite-shoe gap exists');return{vertical,normalScaled};
}
function twistAround(q,axis){const along=q.x*axis.x+q.y*axis.y+q.z*axis.z,n=Math.hypot(along,q.w);return n>1e-12?2*Math.atan2(along/n,q.w/n):null;}
function hingeObservation(avatar,side){
 const h=avatar.bones['thigh'+side],k=avatar.bones['knee'+side],a=avatar.bones['foot'+side],hp=h.getWorldPosition(new THREE.Vector3()),kp=k.getWorldPosition(new THREE.Vector3()),ap=a.getWorldPosition(new THREE.Vector3()),upperQ=h.getWorldQuaternion(new THREE.Quaternion()),line=ap.clone().sub(hp),bend=kp.clone().sub(hp);
 if(line.lengthSq()>1e-20){line.normalize();bend.addScaledVector(line,-bend.dot(line));}
 return{worldHip:hp.toArray(),worldKnee:kp.toArray(),worldAnkle:ap.toArray(),worldUpperQuaternion:upperQ.toArray(),worldAnatomicalHingeAxis:new THREE.Vector3(1,0,0).applyQuaternion(upperQ).toArray(),hipAnkleDirection:line.toArray(),actualBend:bend.toArray(),actualBendLength:bend.length(),actualBendDirection:bend.length()>1e-9?bend.clone().normalize().toArray():null,
  localQuaternions:{thigh:h.quaternion.toArray(),knee:k.quaternion.toArray(),foot:a.quaternion.toArray()},absoluteLocalTwistRadians:{thigh:twistAround(h.quaternion,k.position.clone().normalize()),knee:twistAround(k.quaternion,a.position.clone().normalize()),foot:twistAround(a.quaternion,new THREE.Vector3(0,0,1))}};
}
// Explicit DRAFT schema boundary, to be aligned once against the parent's new
// forwarding/helper source. Missing fields reject; no legacy/fitted fallback.
function preparationView(api,owner){
 const p=api.surfacePreparation;assert.ok(p&&p.owner===owner,'same explicit preparation owner');assert.ok(Array.isArray(p.feet)&&p.feet.length===2,'two preparation foot records');
 assert.ok(p.nativeOrdinaryForecast&&p.body,'ordinary and coupled forecasts are exposed');
 return{...p,bySide:Object.fromEntries(p.feet.map(f=>[f.side,f]))};
}
let body,reference,unexpected=null,activeFrame=-1,lastObservedSnapshot=null;
try{
 const scene=new THREE.Group(),colliders=[];buildPortShed({parent:scene,colliders,register(){},onAction(){}});const run=createFerryRun({parent:scene,colliders});assert.equal(run.parkAt('town'),true);run.update(dt,600,0);
 const player=new THREE.Group();scene.add(player);const port=AIRPORT_FERRY_PORTS.town;player.position.set(port.landing[0],port.height,port.landing[1]);const initialPlayer=player.position.clone(),initialQuaternion=player.quaternion.clone();
 const savedRandom=Math.random;Math.random=()=>.5;try{body=createBody({scene,recipe:recipeFor('Thuan')});reference=createReferenceBody({scene,recipe:recipeFor('Thuan')});}finally{Math.random=savedRandom;}
 const sync=api=>{api.root.position.copy(player.position);api.root.quaternion.copy(player.quaternion);};sync(body);sync(reference);body.update(dt,{speed:0,visible:true});reference.update(dt,{speed:0,visible:true});assert.deepEqual(rigState(body.avatar),rigState(reference.avatar),'actual adapters share untouched baseline');
 // The original prefix refreshes the current rig before its drawn checks. This
 // NEW oracle also refreshes the no-sampler reference so its attached inverse is current.
 body.root.updateMatrixWorld(true);reference.root.updateMatrixWorld(true);
 const initialRig=rigState(body.avatar),initialNative=body.surfaceGait.nativeSnapshot(),initialPhase=body.surfaceGait.phase;
 for(const api of[body,reference]){assert.deepEqual(api.avatar.root.scale.toArray(),[1,1,1],'declared ordinary projection requires actual avatar-root unit scale');assert.deepEqual(api.avatar.root.parent.scale.toArray(),[1,1,1],'declared ordinary projection requires actual wrapper-parent unit scale');}
 report.projectionPrecondition='Original upright unit-scale avatar root and wrapper parent only; no wider scale conformance claim';
 const movement=createFerryWalk(run);movement.update();const drawn=realDrawnSupport(run,movement),shoes=shoeVertices(body.avatar),referenceShoes=shoeVertices(reference.avatar),refs=originalReferences(body.avatar,shoes,drawn),referenceRefs=originalReferences(reference.avatar,referenceShoes,drawn);
 assert.ok(Object.values(refs).some(r=>r.initiallySupporting),'at least one ORIGINAL actual support exists');report.originalReferences=Object.fromEntries(Object.entries(refs).map(([s,r])=>[s,exportReference(r)]));report.referenceOriginalReferences=Object.fromEntries(Object.entries(referenceRefs).map(([s,r])=>[s,exportReference(r)]));
 assert.equal(refs.R.initiallySupporting,true,'the actual original R is loaded');assert.equal(refs.L.initiallySupporting,false,'the actual original L is airborne');assert.ok(refs.L.initialGap>0,'L is not reclassified as a floor anchor');
 const rawShoes=capturedShoeLocals(body.avatar,shoes),capturedOrdinary=ordinaryObservation(body.avatar),capturedHinges=Object.fromEntries(['L','R'].map(side=>[side,hingeObservation(body.avatar,side)]));
 report.capture={tick:0,phase:initialPhase,rig:initialRig,native:initialNative,ordinary:capturedOrdinary,hinges:capturedHinges};
 const raw=actualSample(run),prepare=raw.prepare;let prepares=0;raw.prepare=()=>{prepares++;return prepare();};const access=createGangwayWalker(run,{radius:.32}).access(),axis=new THREE.Vector3(...access.head).sub(new THREE.Vector3(...access.foot));axis.y=0;axis.normalize();const normal=new THREE.Vector3(0,1,0).applyMatrix3(new THREE.Matrix3().getNormalMatrix(raw.supportFrame('gangway'))).normalize();
 const plan=body.prepareSurface({normal:normal.toArray(),forward:axis.toArray()});assert.ok(plan,'same unchanged05b actual preferred geometry plan');assert.deepEqual(rigState(body.avatar),initialRig,'pure initial preparation preserves original local rig');assert.deepEqual(body.surfaceGait.nativeSnapshot(),initialNative,'pure preparation preserves private history');report.plan=plan;
 const preparationOwner=Object.freeze({id:'stationary-preparation-v07'}),beginPrepares=prepares,begin=body.beginSurfacePreparation({owner:preparationOwner,sample:raw,plan,dt,frames});
 report.begin={...begin,prepares:prepares-beginPrepares};report.beginDiagnostics=body.surfacePreparation;
 assert.equal(begin?.accepted,true,'actual-support admission must accept explicitly; preserve rejection, never fall back');assert.ok(begin.captured,'begin exposes its captured state');
 assert.deepEqual(rigState(body.avatar),initialRig,'begin captures without changing any original authored pose');assert.deepEqual(body.surfaceGait.nativeSnapshot(),initialNative,'begin does not consume a native tick');assert.equal(body.surfaceGait.phase,initialPhase,'begin does not advance phase');
 const freeGoal=matrixOf(begin.captured.feet.L.goalMatrix,'declared fixed L goal captured before next native update'),goalPosition=new THREE.Vector3(),goalRotation=new THREE.Quaternion(),goalScale=new THREE.Vector3();freeGoal.decompose(goalPosition,goalRotation,goalScale);
 assert.ok(Math.abs(goalPosition.x-refs.L.position.x)<=1e-9&&Math.abs(goalPosition.z-refs.L.position.z)<=1e-9,'fixed free goal uses the ORIGINAL L ankle XZ');
 report.capture.freeGoalMatrix=freeGoal.toArray();report.capture.freeGoalGap=rawPoseGap('L',freeGoal,rawShoes,drawn,drawn.boundaries);
 assert.ok(Math.abs(report.capture.freeGoalGap.vertical)<1e-8,'one declared fixed L destination is actually placed on the real finite support');
 const previous=new Map(),lengthsAtRest={},owner=true;let priorHip=body.avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,priorDy=null,lastContact=null,landing=null,stoppedFollowups=0;
 for(const side of['L','R'])for(const name of['thigh','knee','foot']){const b=body.avatar.bones[name+side];previous.set(b,b.quaternion.clone());}
 for(let frame=0;frame<frames;frame++){
  activeFrame=frame;
  const state={speed:0,surfaceSpeed:0,surfacePlan:plan,visible:true},preparedBefore=prepares;sync(reference);reference.update(dt,state);sync(body);try{body.update(dt,{...state,groundSample:raw});}catch(error){unexpected=error;const snapshot={frame,stage:'actual update threw; partial/current caches',rig:rigState(body.avatar),native:body.surfaceGait.nativeSnapshot(),contact:body.surfacePreparation};report.firstFailure??={category:'update exception',frame,name:error.name,message:error.message,snapshot};report.rows.push(snapshot);break;}
  // Same current-rig transform order as original; explicit analogous reference
  // pass is a documented fixture delta, never a re-ground or animation update.
  body.root.updateMatrixWorld(true);reference.root.updateMatrixWorld(true);
  lastObservedSnapshot={frame,stage:'actual update/render caches before oracle reads',rig:rigState(body.avatar),native:body.surfaceGait.nativeSnapshot(),contact:body.surfacePreparation,feet:Object.fromEntries(['L','R'].map(side=>[side,body.avatar.bones['foot'+side].matrixWorld.toArray()]))};
  const preparation=preparationView(body,preparationOwner),diagnostic=preparation,native=body.surfaceGait.nativeSnapshot(),nativeReference=reference.surfaceGait.nativeSnapshot(),hipY=body.avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,referenceHipY=reference.avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,dy=hipY-priorHip,dv=priorDy===null?0:Math.abs(dy-priorDy),gap=gaps(shoes,drawn,null,drawn.boundaries),referenceGap=gaps(referenceShoes,drawn,null,drawn.boundaries);
  const ordinary=ordinaryObservation(reference.avatar),actual=ordinaryObservation(body.avatar),hinges=Object.fromEntries(['L','R'].map(side=>[side,hingeObservation(body.avatar,side)])),rawMatrices=Object.fromEntries(['L','R'].map(side=>[side,matrixOf(preparation.bySide[side].rawTargetMatrix,side+' RAW target matrix')])),rawGaps=Object.fromEntries(['L','R'].map(side=>[side,rawPoseGap(side,rawMatrices[side],rawShoes,drawn,drawn.boundaries)]));
  const feet=['L','R'].map(side=>footRow(body.avatar,side,refs[side],{...preparation.bySide[side],mode:preparation.stage,contact:{material:preparation.original[side].material,world:preparation.original[side].world}},preparation.bySide[side].actualOwned)),referenceFeet=['L','R'].map(side=>footRow(reference.avatar,side,referenceRefs[side],null,false)),nativeHipY=preparation.nativeOrdinaryForecast.hipCenter[1],loadedLimit=preparation.body.loadedLimit;
  const snapshot={frame,stage:'stationary preparation actual drawn before passive guards',player:player.position.toArray(),phase:body.surfaceGait.phase,rig:rigState(body.avatar),native,nativeReference,contact:diagnostic,feet,referenceFeet,hip:{actualY:hipY,independentOrdinaryY:referenceHipY,actualMinusOrdinaryM:hipY-referenceHipY,reportedNativeMinusIndependentM:nativeHipY-referenceHipY,dy,velocityStepM:dv,nativeReferenceY:nativeHipY,wanted:preparation.body.wanted,loadedLimit,appliedPelvis:preparation.body.pelvis,supportY:preparation.body.supportY,predictedByReportedCorrection:nativeHipY+preparation.body.pelvis+preparation.body.supportY},gap,referenceGap,prepares:prepares-preparedBefore};
  Object.assign(snapshot,{tick:frame+1,preparation,ordinary,actual,hinges,rawGaps,entryForwardDifferences:{hipVelocity:dy/dt,hipVelocityDifference:priorDy===null?null:(dy-priorDy)/dt,preEntryVelocity:null,preEntryAcceleration:null}});
  guard('sampler/clock',()=>{assert.equal(prepares-preparedBefore,owner?1:0,'one sampler prepare for each owned actual player frame');assert.deepEqual(player.position.toArray(),initialPlayer.toArray(),'no root travel in baseline');assert.deepEqual(player.quaternion.toArray(),initialQuaternion.toArray(),'no root turn in baseline');assert.equal(body.surfaceGait.phase,initialPhase,'no translational or turn phase advance');assert.deepEqual(native,nativeReference,'same-input ordinary private native history is exact');},snapshot);
  guard('original hip guard',()=>assert.ok(dv<=limit+1e-5,'unchanged world-hip velocity-step bound frame'+frame+' '+dv+' '+JSON.stringify(body.surfaceContact)+' previous '+JSON.stringify(lastContact)),snapshot);
  guard('original actual contact guards',()=>{assert.ok(gap.L>=-1e-4&&gap.R>=-1e-4,'actual skinned shoe/solid contact frame'+frame+' '+JSON.stringify(gap));assert.ok(Math.min(gap.L,gap.R)<.004,'actual supporting shoe frame'+frame+' '+JSON.stringify(gap));},snapshot);
  const up=new THREE.Vector3(0,1,0).applyQuaternion(player.quaternion);guard('original upright guard',()=>assert.ok(up.distanceTo(new THREE.Vector3(0,1,0))<1e-12,'capsule stays upright'),snapshot);
  for(const side of['L','R']){const h=body.avatar.bones['thigh'+side],k=body.avatar.bones['knee'+side],a=body.avatar.bones['foot'+side],hp=h.getWorldPosition(new THREE.Vector3()),kp=k.getWorldPosition(new THREE.Vector3()),ap=a.getWorldPosition(new THREE.Vector3()),upper=kp.clone().sub(hp),lower=ap.clone().sub(kp);lengthsAtRest[side]??=[upper.length(),lower.length()];
   const [restA,restB]=lengthsAtRest[side],guardLength=Math.sqrt(restA*restA+restB*restB+2*restA*restB*Math.cos(15*Math.PI/180)),actualDistance=hp.distanceTo(ap),actualFlex=upper.angleTo(lower);snapshot.legs??={};snapshot.legs[side]={hip:hp.toArray(),knee:kp.toArray(),ankle:ap.toArray(),upperLength:upper.length(),lowerLength:lower.length(),hipAnkleDistance:actualDistance,actualFlexRadians:actualFlex,actualFlexDegrees:actualFlex*180/Math.PI,fullBlendGuardLength:guardLength,fullBlendReachSlackM:guardLength-actualDistance};
   if(diagnostic?.blend===1)guard('ADDITIONAL full-blend15-degree readiness',()=>assert.ok(actualDistance<=guardLength,'actual full-blend15-degree reach reserve '+side+' slackM'+(guardLength-actualDistance)),snapshot);
   guard('original length/anatomy guards',()=>{[upper.length(),lower.length()].forEach((l,i)=>assert.ok(Math.abs(l-lengthsAtRest[side][i])<1e-8,'unchanged anatomical length'));assert.ok(upper.angleTo(lower)<Math.PI*.85,'anatomical knee');const line=ap.clone().sub(hp).normalize(),bend=kp.clone().sub(hp);bend.addScaledVector(line,-bend.dot(line));const fwd=new THREE.Vector3(0,0,-1).applyQuaternion(player.quaternion);fwd.addScaledVector(line,-fwd.dot(line)).normalize();assert.ok(bend.dot(fwd)>=-1e-7,'knee forward frame'+frame);},snapshot);
   for(const b of[h,k,a]){const rad=previous.get(b).angleTo(b.quaternion);(snapshot.adjacentJointRadians??={})[b.name]=rad;guard('original joint/scale guards',()=>{assert.ok(rad<.3,'no flip');assert.ok(rad<=.12,'unchanged quiet .12 bound '+b.name+' frame'+frame+' rad'+rad+' '+JSON.stringify(diagnostic)+' previous '+JSON.stringify(lastContact));assert.deepEqual(b.scale.toArray(),[1,1,1],'no bone stretch');},snapshot);previous.set(b,b.quaternion.clone());}}
  for(const f of feet)if(f.initiallySupporting)guard('ORIGINAL actual support/material invariance',()=>{assert.ok(f.originalMaterialDriftM<=1e-9,'original actual material must stay planted '+f.side+' driftM'+f.originalMaterialDriftM);assert.ok(f.originalFrameMaximumError<=1e-9,'original complete supporting shoe frame must stay fixed '+f.side+' error'+f.originalFrameMaximumError);},snapshot);
  guard('NEW ordinary and coupled forecast conformance',()=>{
   assert.equal(preparation.tick,frame+1,'tick0 was the capture; this is the next real tick');assert.equal(preparation.blend,preparationWeight(frame+1),'exact declared .35 progress uses only real update ticks');assert.equal(preparation.bySide.L.terminal,preparationWeight(frame+1)===1,'L terminal occurs at the declared .35 endpoint');assert.deepEqual(preparation.nativeOrdinaryForecast.native,nativeReference,'forecast ordinary private state equals independent no-sampler actor');
   assert.ok(maximumError(finiteArray(preparation.nativeOrdinaryForecast.hipCenter,3,'ordinary predicted hip'),ordinary.hipCenter)<=1e-9,'absolute ordinary hip forecast agrees with actual no-sampler actor');
   for(const side of['L','R']){const predicted=preparation.nativeOrdinaryForecast.feet[side];assert.ok(maximumError(finiteArray(predicted.ankle,3,side+' ordinary predicted ankle'),ordinary.feet[side].ankle)<=1e-9,'absolute ordinary ankle '+side);assert.ok(quaternionError(finiteArray(predicted.rotation,4,side+' ordinary predicted rotation'),ordinary.feet[side].rotation)<=1e-9,'ordinary foot rotation '+side);}
   assert.ok(maximumError(finiteArray(preparation.body.expectedHipCenter,3,'coupled predicted hip'),actual.hipCenter)<=1e-9,'coupled partial-body forecast agrees with actual hip');
   const expectedWanted=(plan.hipHeight(initialPhase)-(referenceHipY-initialPlayer.y)-plan.postureDrop)*diagnostic.blend,r=ordinary.feet.R,hp=new THREE.Vector3(...r.thigh),kp=new THREE.Vector3(...r.knee),ap=new THREE.Vector3(...r.ankle),A=hp.distanceTo(kp),B=kp.distanceTo(ap),length=Math.sqrt(A*A+B*B+2*A*B*Math.cos(15*Math.PI/180*diagnostic.blend)),target=new THREE.Vector3().setFromMatrixPosition(rawMatrices.R),horizontal=Math.hypot(hp.x-target.x,hp.z-target.z),independentLoadedLimit=horizontal<=length?target.y+Math.sqrt(length*length-horizontal*horizontal)-hp.y:-Infinity;
   snapshot.hip.independentWanted=expectedWanted;snapshot.hip.independentLoadedRLimit=independentLoadedLimit;assert.ok(Math.abs(preparation.body.wanted-expectedWanted)<=1e-9,'partial body uses ordinary projected absolute hip');assert.ok(Number.isFinite(independentLoadedLimit)&&Math.abs(preparation.body.loadedLimit-independentLoadedLimit)<=1e-9,'ONLY actual loaded R supplies the preparation limit');assert.ok(Math.abs(preparation.body.pelvis-Math.min(independentLoadedLimit,expectedWanted))<=1e-9,'forecast preserves min(loaded R,wanted)');
   for(const key of['wanted','pelvis','supportY'])assert.ok(Number.isFinite(preparation.body[key]),'finite coupled forecast '+key);assert.ok(Math.abs(hipY-(referenceHipY+preparation.body.pelvis+preparation.body.supportY))<=1e-9,'actual hip includes applied partial pelvis and final support projection');
  },snapshot);
  guard('NEW immutable support and raw target conformance',()=>{
   for(const side of['L','R']){const f=preparation.bySide[side];assert.ok(maximumError(finiteArray(f.originalMatrix,16,side+' original captured matrix'),refs[side].matrix.toArray())<=1e-9,'original audit frame is never rewritten '+side);assert.ok(maximumError(finiteArray(f.actualMatrix,16,side+' actual matrix'),actual.feet[side].matrix)<=1e-9,'reported actual matrix agrees with drawn bone '+side);assert.ok(maximumError(rawMatrices[side].toArray(),actual.feet[side].matrix)<=1e-9,'declared WORLD target is applied exactly once '+side);assert.ok(Number.isFinite(f.rawGap)&&Math.abs(f.rawGap-rawGaps[side].vertical)<=1e-9,'independent vertical RAW gap '+side);assert.equal(f.fittedRepairM,0,'no upward fitted repair '+side);assert.equal(f.reachProjectionM,0,'no reach projection '+side);assert.equal(f.solveClampM,0,'no hidden two-link target clamp '+side);assert.ok(Number.isFinite(f.poseError)&&f.poseError<=1e-9,'actual raw-target pose residual '+side);assert.ok(rawGaps[side].vertical>=-1e-9,'raw finite shoe is clear '+side);assert.ok(maximumError(finiteArray(f.hingeBasis,3,side+' captured hinge axis'),capturedHinges[side].worldAnatomicalHingeAxis)<=1e-9,'helper retains actual captured hinge '+side);finiteArray(f.pole,3,side+' transported pole');}
   assert.ok(maximumError(rawMatrices.R.toArray(),refs.R.matrix.toArray())<=1e-9,'R uses ORIGINAL full-frame target without neutralization');assert.equal(preparation.bySide.R.actualOwned,true,'R stays the real loaded support');const right=feet.find(f=>f.side==='R');assert.ok(right.helperMetadataResidualM!==null&&right.helperMetadataResidualM<=1e-9,'R claimed material agrees with actual drawn material');
   const q=new THREE.Quaternion(...ordinary.feet.L.rotation).slerp(goalRotation,diagnostic.blend),p=new THREE.Vector3(...ordinary.feet.L.ankle).lerp(goalPosition,diagnostic.blend),expected=new THREE.Matrix4().compose(p,q,goalScale);
   assert.ok(maximumError(rawMatrices.L.toArray(),expected.toArray())<=1e-9,'L raw target is exactly one declared native-to-fixed-goal family');
   if(!preparation.bySide.L.terminal){assert.equal(preparation.bySide.L.actualOwned,false,'airborne L is not a loaded anchor');assert.ok(rawGaps.L.vertical>0,'free L remains clear before declared landing');}
  },snapshot);
  if(preparation.bySide.L.terminal){guard('NEW actual L landing and stopped continuation',()=>{assert.equal(preparation.bySide.L.actualOwned,true,'L earns real ownership at actual landing');assert.ok(Math.abs(gap.L)<1e-8,'actual complete finite L sole lands');assert.ok(maximumError(actual.feet.L.matrix,freeGoal.toArray())<=1e-9,'actual L terminal frame equals fixed captured goal');if(!landing){landing={frame,tick:frame+1,matrix:[...actual.feet.L.matrix],worldMaterial:feet.find(f=>f.side==='L').originalMaterialWorld};}else{assert.ok(maximumError(actual.feet.L.matrix,landing.matrix)<=1e-9,'real stopped L frame remains fixed');stoppedFollowups++;}},snapshot);}
  guard('NEW real stopped-row counter',()=>{assert.equal(preparation.bySide.L.twoStoppedRows,stoppedFollowups,'reported stopped rows match actual post-landing samples');assert.equal(preparation.stage,stoppedFollowups>=2?'ready':'preparing','ready is earned by actual landing plus two later stopped rows');},snapshot);
  snapshot.landing=landing;snapshot.actualStoppedFollowups=stoppedFollowups;snapshot.fullBlendClaim=diagnostic?.blend===1;snapshot.genuineReadiness=preparation.stage==='ready'&&(diagnostic?.blend===1)&&feet.every(f=>f.helperActualOwned)&&Math.abs(gap.L)<1e-8&&Math.abs(gap.R)<1e-8&&!!landing&&stoppedFollowups>=2&&preparation.bySide.L.twoStoppedRows>=2&&report.violations.length===0;
  report.rows.push(snapshot);priorHip=hipY;priorDy=dy;lastContact=diagnostic;
 }
 report.framesRecorded=report.rows.length;report.finalReadiness=report.rows.at(-1)?.genuineReadiness||false;report.accepted=!unexpected&&report.violations.length===0&&report.rows.length===frames&&report.finalReadiness;
}catch(error){unexpected=error;report.rejectedOrPartialPreparation=body?.surfacePreparation||null;report.firstFailure??={category:'setup or diagnostic exception',frame:activeFrame,name:error.name,message:error.message,snapshot:lastObservedSnapshot||report.capture||null};}
finally{console.log(JSON.stringify(report));body?.avatar.dispose();reference?.avatar.dispose();}
if(unexpected)throw unexpected;
assert.equal(report.violations.length,0,'stationary v07 original guards, original support and actual/raw forecast conformance');
assert.equal(report.framesRecorded,frames,'all bounded stationary rows recorded');

assert.equal(report.finalReadiness,true,'final preparation requires both actual supports and no original-reference violation');
