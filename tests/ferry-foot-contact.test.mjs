import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildAvatar} from '../src/avatars/build.js';
import {recipeFor} from '../src/avatars/cast.js';
import {createAvatarAnimator} from '../src/avatars/animate.js';
import {createAvatarActor,updateAvatarActor,createAvatarJohansson} from '../src/avatars/actors.js';
import {createSurfaceFootGrounder} from '../src/avatars/surface-foot-ground.js';
import {createNativeWalkTemplate,createSurfaceGaitPlanner} from '../src/avatars/surface-gait-plan.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createGangwayWalker} from '../src/people/ferry-gangway.js';
import {createFerryGroundSample} from '../src/world/ferry-ground-sample.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {groundHeight,routeAt} from '../src/world/layout.js';
import {readGangwayDrawnSupports,makeDrawnGangwayQuery} from './ferry-drawn-surface-fixture.mjs';
import {GANGWAY_LENGTH} from '../src/world/ferry-model.js';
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

test('optional surface grounding leaves absent, seated, riding and airborne state exactly unchanged',()=>{
 const avatar=buildAvatar(recipeFor('Thuan')),anim=createAvatarAnimator(avatar,{random:seed(),initialTime:0}),surface=createSurfaceFootGrounder(avatar);
 const sample=()=>({y:0,normal:[0,1,0],floor:'flat'});let prepared=0;sample.prepare=()=>prepared++;
 for(const state of [{speed:1.1},{seated:true,seatHeight:.5},{riding:true},{airborne:true},{climbing:true},{sleeping:true},{lying:true}]){
  anim.update(1/60,state);const before=rigState(avatar);
  assert.equal(surface(1/60,{...state,...(state.speed?{}:{groundSample:sample})}),false);
  assert.deepEqual(rigState(avatar),before,'no unrequested pose or root changes');
 }
 assert.equal(prepared,0,'inactive paths do not prepare or sample a floor');
 for(let i=0;i<60;i++)anim.update(1/60,{speed:1.1});surface(1/60,{speed:1.1,groundSample:sample,surfaceGait:anim.surfaceGait});const beforeReset=rigState(avatar);surface.reset();assert.deepEqual(rigState(avatar),beforeReset,'reset clears cache without touching the rendered pose');assert.equal(surface.diagnostics,null);avatar.dispose();
});

test('the pure ferry gait template matches the actual unchanged native animator',t=>{
 for(const name of ['Thuan','Johansson','Sverker']){
  const avatar=buildAvatar(recipeFor(name),{shadows:false}),holder=new THREE.Group();holder.rotation.y=Math.PI/2;holder.add(avatar.root);
  const anim=createAvatarAnimator(avatar,{random:seed(),initialTime:0}),template=createNativeWalkTemplate(avatar),peaks={hip:0,legHip:0,ankle:0,rotation:0};
  for(let frame=0;frame<240;frame++){
   anim.update(1/60,{speed:1.1});holder.updateMatrixWorld(true);const before=rigState(avatar),virtual=template.step(anim.surfaceGait);
   assert.deepEqual(rigState(avatar),before,'virtual filtering and FK never change the displayed native pose');
   for(const side of ['L','R']){
    const actual={hip:avatar.bones.hips.getWorldPosition(new THREE.Vector3()),legHip:avatar.bones['thigh'+side].getWorldPosition(new THREE.Vector3()),ankle:avatar.bones['foot'+side].getWorldPosition(new THREE.Vector3()),rotation:avatar.bones['foot'+side].getWorldQuaternion(new THREE.Quaternion())};
    for(const key of ['hip','legHip','ankle','rotation'])peaks[key]=Math.max(peaks[key],key==='rotation'?actual[key].angleTo(virtual[side][key]):actual[key].distanceTo(virtual[side][key]));
   }
  }
  for(const key of ['hip','legHip','ankle'])assert.ok(peaks[key]<1e-12,`${name}: pure ${key} differs from actual native animation by ${peaks[key]}m`);
  assert.ok(peaks.rotation<1e-6,`${name}: native shoe orientation is preserved to quaternion roundoff`);
  const meta=anim.surfaceGait,planner=createSurfaceGaitPlanner(avatar).configure({nominalStepSize:meta.stepSize,nominalPhaseRate:meta.phaseRate,legLift:meta.legLift,toe:meta.toe,sway:meta.sway,swagger:meta.swagger,filterRate:meta.filterRate}),before=rigState(avatar);
  for(const slope of [0,.407,-.407]){
   const request={normal:[slope,1,0],forward:[-1,0,0]},plan=planner.plan(request);assert.ok(plan,'the three measured bodies have a forward physical step plan');
   assert.ok(plan.stepSpanHorizontal>0&&plan.stepSpanHorizontal<=plan.reachCeilingHorizontal+1e-10,'style placement stays within exact leg reach');
   assert.ok(plan.maxHorizontalSpeed<1.1,'the original requested pace is constrained by the physical step');
   assert.equal(planner.plan(request),plan,'an identical physical request reuses its immutable plan');assert.ok(Object.isFrozen(plan));
  }
  assert.deepEqual(rigState(avatar),before,'planning does not change native bone transforms');t.diagnostic(JSON.stringify({name,peaks}));avatar.dispose();
 }
});

test('real Minato and Kitano planks support complete gaits and finite shore/head/deck joins on three bodies',t=>{
 const scene=new THREE.Group(),run=createFerryRun({parent:scene,colliders:[]}),walker=createGangwayWalker(run,{radius:.32});
 const sample=createFerryGroundSample(run),movement=createFerryWalk(run);
 for(const berth of ['town','airport']){
  assert.equal(run.parkAt(berth),true);run.update(1/60,600,0);sample.prepare();movement.update();const drawnSupport=realDrawnSupport(run,movement),floorBoundaries=drawnSupport.boundaries,movementNormals=new Map(movement.outline().map(f=>{const a=new THREE.Vector3(...f.corners[0]),n=new THREE.Vector3(...f.corners[1]).sub(a).cross(new THREE.Vector3(...f.corners[3]).sub(a)).normalize();if(n.y<0)n.negate();return [f.id,n.toArray()];}));
  const access=walker.access(),foot=new THREE.Vector3(...access.foot),head=new THREE.Vector3(...access.head),deck=new THREE.Vector3(...access.deck),out=foot.clone().sub(head);out.y=0;out.normalize();
  assert.ok(access.shore,'the shared walk exposes its safe .70m shore endpoint');const shore=new THREE.Vector3(...access.shore),shoreFloor=sample(shore.x,shore.z,shore.y);assert.ok(shoreFloor);shore.y=groundHeight(shore.x,shore.z);
  // One whole shore→foot→head→deck pass: multiple complete gait cycles and every finite surface join, at 60 fps.
  const basePath=[shore,foot,head,deck];
  for(const name of ['Thuan','Johansson','Sverker'])for(const direction of ['board','alight']){
   const path=direction==='board'?basePath:[...basePath].reverse(),lengths=path.slice(1).map((p,i)=>p.distanceTo(path[i])),total=lengths.reduce((a,b)=>a+b,0),frames=Math.ceil(total/1.1*60);
   const avatar=buildAvatar(recipeFor(name),{shadows:false}),holder=new THREE.Group();holder.add(avatar.root);scene.add(holder);
   const anim=createAvatarAnimator(avatar,{random:seed(),initialTime:0}),surface=createSurfaceFootGrounder(avatar),shoes=shoeVertices(avatar),previous=new Map(),flatPrevious=new Map(),lengthsAtRest={},peaks={flat:{},corrected:{},body:{flatOffset:{dy:0},correctedWorld:{dy:0},correctedOffset:{dy:0}}};
   const sign=direction==='board'?1:-1;holder.rotation.y=Math.atan2(-sign*(head.x-foot.x),-sign*(head.z-foot.z));
   const prepared={count:0,calls:0,milliseconds:0},ground=(x,z,y)=>{prepared.calls++;return sample(x,z,y);};ground.prepare=()=>{prepared.count++;sample.prepare();};ground.boundaries=()=>sample.boundaries();ground.supportFrame=part=>sample.supportFrame(part);
   let worst=0,defaultWorst=0,sawSwing=false,previousContact=null,releaseClearance=Infinity,priorFlatY=null,priorWorldY=null,priorOffsetY=null,priorHolder=null,tangentPeak=0;const bodySteps=[],profile={};const seen=new Set(),lastFrame=frames+180,releaseInverse=new THREE.Matrix4().copy(run.ferry.userData.gangway.matrixWorld).invert();
   const recordPeak=(group,bone,prior,frame)=>{if(!prior)return;const part=bone.name.startsWith('thigh')?'thigh':bone.name.startsWith('knee')?'knee':'ankle',rad=prior.angleTo(bone.quaternion);if(!peaks[group][part]||rad>peaks[group][part].rad)peaks[group][part]={rad,frame,bone:bone.name};};
   for(let frame=0;frame<=lastFrame;frame++){
    let distance=Math.min(total,frame*1.1/60),segment=0;
    while(segment<lengths.length-1&&distance>lengths[segment])distance-=lengths[segment++];
    holder.position.copy(path[segment]).lerp(path[segment+1],Math.min(1,distance/lengths[segment]));
    const support=movement.floorBelow(holder.position.x,holder.position.z,holder.position.y,.6,0);holder.position.y=support?support.y:groundHeight(holder.position.x,holder.position.z);if(priorHolder){const n=support?movementNormals.get(support.floor.id):[0,1,0],dy=-(n[0]*(holder.position.x-priorHolder.x)+n[2]*(holder.position.z-priorHolder.z))/n[1];tangentPeak=Math.max(tangentPeak,Math.abs(dy));}priorHolder=holder.position.clone();
    // The normal animator receives no sampler here: exercise this optional overlay exactly once, independently of its
    // production hook, and keep a real baseline gait (not a hand-authored test pose).
    anim.update(1/60,{speed:frame?1.1:0});
    const flatY=avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y-holder.position.y;if(priorFlatY!==null&&Math.abs(flatY-priorFlatY)>peaks.body.flatOffset.dy)peaks.body.flatOffset={dy:Math.abs(flatY-priorFlatY),frame};priorFlatY=flatY;
    for(const side of ['L','R'])for(const joint of ['thigh','knee','foot']){const bone=avatar.bones[joint+side];recordPeak('flat',bone,flatPrevious.get(bone),frame);flatPrevious.set(bone,bone.quaternion.clone());}
    const callsBefore=prepared.calls,started=performance.now();const attached=frame<=frames,beforeRelease=!attached?rigState(avatar):null;assert.equal(surface(1/60,{speed:frame?1.1:0,surfaceGait:anim.surfaceGait,...(attached?{groundSample:ground}:{})}),attached);if(!attached)assert.deepEqual(rigState(avatar),beforeRelease,'after actual endpoint release, the default animator remains exactly unchanged');const usedMs=performance.now()-started;prepared.milliseconds+=usedMs;holder.updateMatrixWorld(true);const local=holder.position.clone().applyMatrix4(releaseInverse),kind=frame>frames?'endpoint stress':local.x>.75&&local.x<GANGWAY_LENGTH-.75?'midplank':'finite joins/approach';profile[kind]??={frames:0,calls:0,ms:0};profile[kind].frames++;profile[kind].calls+=prepared.calls-callsBefore;profile[kind].ms+=usedMs;
    const bodyY=avatar.bones.hips.getWorldPosition(new THREE.Vector3()).y,offsetY=bodyY-holder.position.y;if(priorWorldY!==null&&Math.abs(bodyY-priorWorldY)>peaks.body.correctedWorld.dy)peaks.body.correctedWorld={dy:Math.abs(bodyY-priorWorldY),frame};if(priorOffsetY!==null&&Math.abs(offsetY-priorOffsetY)>peaks.body.correctedOffset.dy)peaks.body.correctedOffset={dy:Math.abs(offsetY-priorOffsetY),frame};if(priorWorldY!==null)bodySteps.push({dy:bodyY-priorWorldY,frame});priorWorldY=bodyY;priorOffsetY=offsetY;
    assert.equal(prepared.count,Math.min(frame,frames)+1,'one prepare per attached avatar frame, none after release');
    const gap=gaps(shoes,drawnSupport,direction==='alight'&&frame>=frames?releaseInverse:null,floorBoundaries),label=`${berth} ${name} ${direction} frame ${frame}`;if(attached)worst=Math.min(worst,gap.L,gap.R);else defaultWorst=Math.min(defaultWorst,gap.L,gap.R);
    if(attached)assert.ok(gap.L>=-1e-4&&gap.R>=-1e-4,`${label}: shoes penetrate ${JSON.stringify(gap)}`);
    if(attached)assert.ok(Math.min(gap.L,gap.R)<.004,`${label}: no supporting shoe on its floor ${JSON.stringify(gap)}`);
    sawSwing||=Math.max(gap.L,gap.R)>.015;if(direction==='alight'&&frame>=frames){releaseClearance=Math.min(releaseClearance,gap.plankMinX-GANGWAY_LENGTH);assert.ok(gap.plankMinX>GANGWAY_LENGTH+1e-4,`${label}: every shoe clears the finite plank at .70m through every gait phase`);}
    for(const footState of surface.diagnostics?.feet||[])seen.add(footState.floor);
    assert.deepEqual(holder.rotation.toArray(),[0,holder.rotation.y,0,'XYZ'],'the entity and capsule stay upright');
    for(const side of ['L','R']){
     const hip=avatar.bones['thigh'+side],knee=avatar.bones['knee'+side],ankle=avatar.bones['foot'+side];
     const h=hip.getWorldPosition(new THREE.Vector3()),k=knee.getWorldPosition(new THREE.Vector3()),a=ankle.getWorldPosition(new THREE.Vector3()),upper=k.clone().sub(h),lower=a.clone().sub(k);
     const lengthsNow=[upper.length(),lower.length()];lengthsAtRest[side]??=lengthsNow;
     lengthsNow.forEach((l,i)=>assert.ok(Math.abs(l-lengthsAtRest[side][i])<1e-8,`${label}: unchanged bone lengths`));
     assert.ok(upper.angleTo(lower)<Math.PI*.85,`${label}: anatomical knee bend`);
     const line=a.clone().sub(h).normalize(),bend=k.clone().sub(h);bend.addScaledVector(line,-bend.dot(line));
     const forward=new THREE.Vector3(0,0,-1).applyQuaternion(holder.quaternion);forward.addScaledVector(line,-forward.dot(line)).normalize();
     assert.ok(bend.dot(forward)>=-1e-7,`${label}: knee must not bend backwards`);
     for(const bone of [hip,knee,ankle]){
      const prior=previous.get(bone);recordPeak('corrected',bone,prior,frame);if(prior)assert.ok(prior.angleTo(bone.quaternion)<.3,`${label}: ${bone.name} changes ${prior.angleTo(bone.quaternion)}rad between adjacent frames ${JSON.stringify(surface.diagnostics)} previous ${JSON.stringify(previousContact)} profile ${prepared.milliseconds/(frame+1)}ms/${prepared.calls/(frame+1)}calls`);
      if(prior)assert.ok(prior.angleTo(bone.quaternion)<=.12,`${label}: everyday ${bone.name} support adaptation exceeds .12rad/frame (${prior.angleTo(bone.quaternion)}) ${JSON.stringify(surface.diagnostics)} previous ${JSON.stringify(previousContact)} body ${JSON.stringify(peaks.body)} profile ${prepared.milliseconds/(frame+1)}ms/${prepared.calls/(frame+1)}calls ${JSON.stringify(profile)}`);
      previous.set(bone,bone.quaternion.clone());assert.deepEqual(bone.scale.toArray(),[1,1,1],`${label}: no bone stretching`);
     }
    }
    if(surface.diagnostics)previousContact=surface.diagnostics;
   }
   assert.ok(sawSwing,`${berth} ${name}: preserves the gait's swing clearance`);
   assert.ok(seen.has('gangway')&&seen.has('car-deck')&&seen.has('shore'),`${berth} ${name}: finite plank/deck/shore joins exercised (${[...seen]})`);
   assert.ok(worst>=-1e-4);
   let velocityStep={dy:0,frame:0};for(let i=1;i<bodySteps.length;i++){const dy=Math.abs(bodySteps[i].dy-bodySteps[i-1].dy);if(dy>velocityStep.dy)velocityStep={dy,frame:bodySteps[i].frame};}
   // ANIMATION-STANDARD ease rule: a one-frame velocity change is at most half its ordinary motion scale. Derive
   // that scale from the unchanged flat gait plus actual floor-tangent travel, never this overlay's own peak.
   const bodyVelocityStepLimit=.5*(peaks.body.flatOffset.dy+tangentPeak);peaks.body.velocityStep=velocityStep;peaks.body.velocityStepLimit=bodyVelocityStepLimit;peaks.body.floorTangentPeak=tangentPeak;
   assert.ok(velocityStep.dy<=bodyVelocityStepLimit+1e-5,`${berth} ${name} ${direction}: body velocity steps ${velocityStep.dy}m/frame atf${velocityStep.frame}, beyond ordinary-gait + floor-tangent bound ${bodyVelocityStepLimit}`);
   for(const group of Object.values(profile)){group.callsPerFrame=group.calls/group.frames;group.millisecondsPerUpdate=group.ms/group.frames;}
   t.diagnostic(JSON.stringify({berth,name,direction,frames:lastFrame+1,peaks,profile,releaseClearanceM:Number.isFinite(releaseClearance)?releaseClearance:null,samples:previousContact?.feet.map(f=>f.samples)||[],samplerCallsPerFrame:prepared.calls/(lastFrame+1),millisecondsPerUpdate:prepared.milliseconds/(lastFrame+1),worstPenetrationM:worst,unchangedDefaultDeckPenetrationM:defaultWorst}));
   avatar.dispose();holder.removeFromParent();
  }
 }
});


test('both production actor adapters forward the real floor sampler through the animator hook',()=>{
 const scene=new THREE.Group(),run=createFerryRun({parent:scene,colliders:[]});run.parkAt('town');run.update(1/60,600,0);
 const walker=createGangwayWalker(run,{radius:.32}),access=walker.access(),at=new THREE.Vector3(...access.foot).lerp(new THREE.Vector3(...access.head),.5),sample=createFerryGroundSample(run);
 let prepared=0;const ground=(x,z,y)=>sample(x,z,y);ground.prepare=()=>{prepared++;sample.prepare();};ground.boundaries=()=>sample.boundaries();const movement=createFerryWalk(run);movement.update();const drawnSupport=realDrawnSupport(run,movement),floorBoundaries=drawnSupport.boundaries;
 const entity=new THREE.Group();scene.add(entity);entity.position.copy(at);entity.rotation.y=-Math.PI/2;entity.userData.groundSample=ground;
 const resident=createAvatarActor(entity,'Thuan');updateAvatarActor(resident,1/60,0);entity.updateMatrixWorld(true);
 assert.equal(prepared,1,'resident forwards callback; prepare is called exactly once by production animation');
 let gap=gaps(shoeVertices(resident.avatar),drawnSupport,null,floorBoundaries);assert.ok(Math.min(gap.L,gap.R)>=-1e-4&&Math.min(gap.L,gap.R)<.004,JSON.stringify(gap));
 const player=createAvatarJohansson({scene,recipe:recipeFor('Thuan')});player.root.position.copy(at);player.root.rotation.y=-Math.PI/2;
 player.update(1/60,{visible:true,groundSample:ground});player.root.updateMatrixWorld(true);
 assert.equal(prepared,2,'player forwards callback through the same production hook');
 gap=gaps(shoeVertices(player.avatar),drawnSupport,null,floorBoundaries);assert.ok(Math.min(gap.L,gap.R)>=-1e-4&&Math.min(gap.L,gap.R)<.004,JSON.stringify(gap));
 resident.avatar.dispose();player.avatar.dispose();
});


test('production bypasses clear active contact before same-position standing re-entry',()=>{
 const scene=new THREE.Group(),run=createFerryRun({parent:scene,colliders:[]});run.parkAt('town');run.update(1/60,600,0);
 const access=createGangwayWalker(run,{radius:.32}).access(),at=new THREE.Vector3(...access.foot).lerp(new THREE.Vector3(...access.head),.5),sample=createFerryGroundSample(run);
 const cases=[{seated:true,seatHeight:.5},{riding:true},{sleeping:true},{lying:true},{gesture:'CarriedPlank'}];
 const putRig=(avatar,snapshot)=>{avatar.root.position.fromArray(snapshot.root);avatar.root.quaternion.fromArray(snapshot.rootQuaternion);avatar.root.scale.fromArray(snapshot.rootScale);for(const [name,state]of Object.entries(snapshot.bones)){const b=avatar.bones[name];b.position.fromArray(state,0);b.quaternion.fromArray(state,3);b.scale.fromArray(state,7);}avatar.root.updateWorldMatrix(true,true);};
 for(const inactive of cases){
  const avatar=buildAvatar(recipeFor('Thuan'),{shadows:false}),reference=buildAvatar(recipeFor('Thuan'),{shadows:false}),holder=new THREE.Group(),other=new THREE.Group();holder.add(avatar.root);other.add(reference.root);scene.add(holder,other);holder.position.copy(at);other.position.copy(at);holder.rotation.y=other.rotation.y=-Math.PI/2;
  const anim=createAvatarAnimator(avatar,{random:seed(),initialTime:0}),fresh=createSurfaceFootGrounder(reference);let prepared=0,capture=null,watch=false;
  const ground=(x,z,y)=>sample(x,z,y);ground.prepare=()=>{prepared++;sample.prepare();if(watch&&!capture)capture=rigState(avatar);};ground.boundaries=()=>sample.boundaries();
  for(let i=0;i<60;i++)anim.update(1/60,{speed:1.1,groundSample:ground});if(inactive.gesture)assert.equal(anim.play(inactive.gesture,10,true),true,'real authored carried gesture starts');const wasPrepared=prepared;assert.ok(wasPrepared>0,'real production contact was active before bypass');
  for(let i=0;i<90;i++)anim.update(1/60,{...inactive,groundSample:ground});assert.equal(prepared,wasPrepared,'inactive production branch does not sample or prepare a floor');
  if(inactive.gesture)anim.stop();watch=true;for(let i=0;i<120&&!capture;i++)anim.update(1/60,{speed:1.1,groundSample:ground});assert.ok(capture,'standing contact resumes at the same physical location');
  putRig(reference,capture);fresh(1/60,{speed:1.1,groundSample:sample,surfaceGait:anim.surfaceGait});
  const actual=rigState(avatar),expected=rigState(reference);for(const key of ['root','rootQuaternion','rootScale'])actual[key].forEach((v,i)=>assert.ok(Math.abs(v-expected[key][i])<1e-9,`${JSON.stringify(inactive)}: fresh ${key} at re-entry`));
  for(const [name,state]of Object.entries(actual.bones))state.forEach((v,i)=>assert.ok(Math.abs(v-expected.bones[name][i])<1e-8,`${JSON.stringify(inactive)}: no stale ${name} contact cache`));
  avatar.dispose();reference.dispose();holder.removeFromParent();other.removeFromParent();
 }
});
