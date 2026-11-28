import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
import {createSurfaceGaitPlanner,createNativeWalkTemplate} from '/workspace/johansson-onsen-clearance/surface-gait-plan-fixed-v05b-runtime.mjs';
import {createDrawnContactHistory,createC2RestTrajectory} from './surface-contact-history-v02-runtime.mjs';
import {prepareSupportedTurn} from './surface-turn-plan-v03-runtime.mjs';
import {worldStanceRotation} from './surface-stance-basis-v05-runtime.mjs';
import {createSupportedPreparation} from './surface-preparation-transfer-v10-runtime.mjs';
import {createFirstApproachGrounding} from './surface-first-approach-v11-runtime.mjs';
import {createNativeTurnForecast,forecastSolvedLeg} from './surface-native-turn-forecast-v02-runtime.mjs';
const UP=new THREE.Vector3(0,1,0),SIDES=['L','R'],TAU=Math.PI*2,REACH_KNEE=15*Math.PI/180;
const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const wrap=x=>(x%TAU+TAU)%TAU;
/** Optional physically placed ferry steps. Ordinary animation without a real sampler is an exact geometry no-op. */
export function createSurfaceFootGrounder(avatar){
 const {root,bones}=avatar,gaitPlanner=createSurfaceGaitPlanner(avatar),feet=SIDES.map(side=>({side,bone:bones['foot'+side],upper:bones['thigh'+side],lower:bones['knee'+side],samples:[],edges:[],drawnHistory:createDrawnContactHistory()}));
 const point=new THREE.Vector3(),base=new THREE.Vector3(),up=new THREE.Vector3(),turn=new THREE.Quaternion(),parentQ=new THREE.Quaternion();
 let turnAction=null,queuedTurn=null,quietConfiguration=null,retirementRequested=false,retirementDt=null,lastFrameDt=null,lastStaticFrames={},retirementFrames=null;const bodyHistory=[];let contactTime=0;let auditFrame=-1;let releaseRequested=false;let signature='',diagnostics=null,pelvis=0,frameOffset=0,previousFloor=null,frameBoundaries=[],blend=0,blendFrom=0,blendTo=0,blendTime=0,hasFrame=false,previousBase=null,floorOffsetFrom=0,floorOffsetTime=.35;
 function refresh(){
  const meshes=root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline'));
  const key=meshes.map(o=>o.uuid).join('/');if(key===signature)return;signature=key;
  for(const foot of feet){foot.samples=[];foot.edges=[];foot.normal=null;foot.offset=null;foot.anchor=null;foot.swing=null;foot.mode=null;foot.lastMatrix=null;foot.lastPart=null;foot.normalRef=null;foot.stanceOffset=null;foot.restLanding=null;foot.drawnHistory.clear();foot.settleAudit=null;foot.previousDrawn=null;const seen=new Map(),edgeKeys=new Set();
   for(const mesh of meshes){
    const {position,skinIndex,skinWeight}=mesh.geometry.attributes,index=mesh.skeleton.bones.indexOf(foot.bone);
    if(index<0||!skinIndex||!skinWeight)continue;const vertexIndices=new Map();
    for(let i=0;i<position.count;i++){
     if(skinIndex.getX(i)!==index||skinWeight.getX(i)<.999)continue;
     point.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[index]);
     const id=point.toArray().map(v=>v.toFixed(6)).join('/');if(!seen.has(id)){seen.set(id,foot.samples.length);foot.samples.push(point.clone());}vertexIndices.set(i,seen.get(id));
    }
    const faces=mesh.geometry.index,total=faces?.count??position.count;
    for(let i=0;i<total;i+=3){const tri=[0,1,2].map(k=>vertexIndices.get(faces?faces.getX(i+k):i+k));for(const [a,b]of [[tri[0],tri[1]],[tri[1],tri[2]],[tri[2],tri[0]]]){
     if(a===undefined||b===undefined||a===b)continue;const key=a<b?a+'/'+b:b+'/'+a;if(edgeKeys.has(key))continue;edgeKeys.add(key);foot.edges.push([a,b]);}}
   }
  }
 }
 const valid=s=>s&&Number.isFinite(s.y)&&s.normal?.length===3&&s.normal.every(Number.isFinite)&&s.normal[1]>.15;
 const sampleAt=(sample,p)=>{const s=sample(p.x,p.z,p.y);return valid(s)?s:null;};
 const planeHeight=(plane,p)=>plane.y-(plane.normal[0]*(p.x-plane.x)+plane.normal[2]*(p.z-plane.z))/plane.normal[1];
 // The projected gangway is convex. Four bounds corners on its actual finite rectangle prove the entire shoe lies on
 // that same plane; all real shoe vertices are still evaluated. A join, edge or any other floor uses the full sampler.
 function plankPlane(foot,matrix,sample){
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,y=-Infinity;
  for(const p of foot.samples){point.copy(p).applyMatrix4(matrix);x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);z0=Math.min(z0,point.z);z1=Math.max(z1,point.z);y=Math.max(y,point.y);}
  let plane=null;
  for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){
   point.set(x,y,z);const on=sampleAt(sample,point);if(on?.floor!=='gangway')return null;
   if(!plane)plane={...on,x,z};else if(on.surfaceId!==plane.surfaceId||Math.abs(planeHeight(plane,point)-on.y)>1e-5)return null;
  }
  // Four plate corners do not rule out a narrow raised tread through the footprint's interior. Its real top-edge
  // bounds invalidate the proof whenever they are above this plane; a whole shoe on one tread still proves its own top.
  for(const edge of frameBoundaries){if(!edge.raised||edge.surfaceId===plane.surfaceId)continue;
   if(Math.max(edge.a[0],edge.b[0])<x0||Math.min(edge.a[0],edge.b[0])>x1||Math.max(edge.a[2],edge.b[2])<z0||Math.min(edge.a[2],edge.b[2])>z1)continue;
   if(edge.a[1]-planeHeight(plane,{x:edge.a[0],z:edge.a[2]})>1e-5||edge.b[1]-planeHeight(plane,{x:edge.b[0],z:edge.b[2]})>1e-5)return null;
  }
  return plane;
 }
 // A finite raised lip can cross the interior of a drawn shoe triangle while every original vertex clears it.
 // Audit its real rigid edges where floor identity changes, locating both sides of that actual finite boundary.
 function soleGap(foot,matrix,sample,contacts=null){
  const plane=plankPlane(foot,matrix,sample);let gap=Infinity;const vertices=[],floors=[];
  for(const p of foot.samples){const v=p.clone().applyMatrix4(matrix),on=plane||sampleAt(sample,v);vertices.push(v);floors.push(on);if(on){const y=plane?planeHeight(plane,v):on.y;gap=Math.min(gap,v.y-y);contacts?.push({p:v,y,normal:on.normal,supportNormal:on.supportNormal||on.normal,floor:on.floor,part:on.part,hit:on});}}
  if(plane)return gap;
  if(frameBoundaries.length){
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const v of vertices){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
   const nearby=frameBoundaries.filter(e=>Math.max(e.a[0],e.b[0])>=x0&&Math.min(e.a[0],e.b[0])<=x1&&Math.max(e.a[2],e.b[2])>=z0&&Math.min(e.a[2],e.b[2])<=z1);
   for(const [ia,ib]of foot.edges){const a=vertices[ia],b=vertices[ib],dx=b.x-a.x,dz=b.z-a.z;
    for(const edge of nearby){const ex=edge.b[0]-edge.a[0],ez=edge.b[2]-edge.a[2],cross=dx*ez-dz*ex;if(Math.abs(cross)<1e-12)continue;
     const ax=edge.a[0]-a.x,az=edge.a[2]-a.z,t=(ax*ez-az*ex)/cross,u=(ax*dz-az*dx)/cross;if(t<0||t>1||u<0||u>1)continue;
     point.copy(a).lerp(b,t);const on=sampleAt(sample,point),edgeY=THREE.MathUtils.lerp(edge.a[1],edge.b[1],u),reachable=edgeY<=point.y+.6&&point.y-edgeY<=.6;
     const height=reachable?Math.max(edgeY,on?.y??-Infinity):on?.y;if(Number.isFinite(height)){const normal=reachable&&edgeY>=(on?.y??-Infinity)?edge.normal:on.normal;gap=Math.min(gap,point.y-height);contacts?.push({p:point.clone(),y:height,normal:normal||on?.normal,supportNormal:edge.supportNormal||on?.supportNormal||normal||on?.normal,floor:edge.floor,part:edge.part||on?.part,hit:{...on,...edge,y:height}});}
    }
   }
  }else{
  for(const [ia,ib]of foot.edges){const a=vertices[ia],b=vertices[ib],sa=floors[ia],sb=floors[ib];if(!sa||!sb||sa.floor===sb.floor)continue;let lo=0,hi=1;
   for(let n=0;n<12;n++){const mid=(lo+hi)*.5;point.copy(a).lerp(b,mid);const on=sampleAt(sample,point);if(on?.floor===sa.floor)lo=mid;else hi=mid;}
   for(const t of [lo,hi]){point.copy(a).lerp(b,t);const on=sampleAt(sample,point);if(on){gap=Math.min(gap,point.y-on.y);contacts?.push({p:point.clone(),y:on.y,normal:on.normal,supportNormal:on.supportNormal||on.normal,floor:on.floor,part:on.part,hit:on});}}
  }
  }
  return gap;
 }
 // The same analytic two-bone construction used by bicycle-pose.js: a fixed bend pole, exact bone lengths, no scales.
 function aim(bone,child,target){
  const start=bone.getWorldPosition(new THREE.Vector3()),from=child.getWorldPosition(new THREE.Vector3()).sub(start).normalize(),to=target.clone().sub(start).normalize();
  turn.setFromUnitVectors(from,to).multiply(bone.getWorldQuaternion(parentQ));
  bone.quaternion.copy(bone.parent.getWorldQuaternion(parentQ).invert().multiply(turn));bone.updateWorldMatrix(false,true);
 }
 function solve(foot){
  const start=foot.upper.getWorldPosition(new THREE.Vector3()),mid=foot.lower.getWorldPosition(new THREE.Vector3()),tip=foot.bone.getWorldPosition(new THREE.Vector3());
  const a=start.distanceTo(mid),b=mid.distanceTo(tip),dir=foot.target.clone().sub(start),d=THREE.MathUtils.clamp(dir.length(),Math.abs(a-b)+1e-5,a+b-1e-5);dir.normalize();foot.flex=Math.acos(THREE.MathUtils.clamp((d*d-a*a-b*b)/(2*a*b),-1,1));
  const forward=new THREE.Vector3(0,0,-1).transformDirection(root.parent?.matrixWorld||root.matrixWorld);
  // A body-forward pole is the same stable anatomical choice as the bicycle solve. Inferring a pole from a nearly
  // straight animated knee can change sign at a footfall and twist the thigh, even while the ankle stays supported.
  const bend=forward.addScaledVector(dir,-forward.dot(dir)).normalize(),nativeDirection=foot.nativeAnkle.clone().sub(foot.nativeHip).normalize(),native=foot.nativeKnee.clone().sub(foot.nativeHip);native.addScaledVector(nativeDirection,-native.dot(nativeDirection));if(native.lengthSq()>1e-12){native.normalize().applyQuaternion(new THREE.Quaternion().setFromUnitVectors(nativeDirection,dir));bend.copy(native.lerp(bend,blend).normalize());}
  const along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
  aim(foot.upper,foot.lower,start.clone().addScaledVector(dir,along).addScaledVector(bend,height));
  aim(foot.lower,foot.bone,start.clone().addScaledVector(dir,d));
  foot.bone.quaternion.copy(foot.bone.parent.getWorldQuaternion(parentQ).invert().multiply(foot.rotation));foot.bone.updateWorldMatrix(false,true);
 }
 function makeRef(world,normal,part,sample){
  const frame=sample.supportFrame?.(part),local=world.clone(),n=normal.clone();if(frame){local.applyMatrix4(frame.clone().invert());n.applyMatrix3(new THREE.Matrix3().getNormalMatrix(frame).invert()).normalize();}
  return{part:frame?part:null,local,normal:n,world:world.clone(),worldNormal:normal.clone()};
 }
 function readRef(ref,sample){const frame=ref.part&&sample.supportFrame?.(ref.part);return{point:frame?ref.local.clone().applyMatrix4(frame):ref.world.clone(),normal:frame?ref.normal.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(frame)).normalize():ref.worldNormal.clone()};}
 function capture(foot,matrix,sample,supplied=null){
  const contacts=supplied||[];if(!supplied)soleGap(foot,matrix,sample,contacts);let lowest=null;for(const c of contacts)if(!lowest||c.p.y-c.y<lowest.p.y-lowest.y)lowest=c;if(!lowest)return null;
  const world=lowest.p.clone();world.y=lowest.y;return{material:lowest.p.clone().applyMatrix4(matrix.clone().invert()),support:makeRef(world,new THREE.Vector3(...lowest.supportNormal),lowest.part,sample),floor:lowest.floor};
 }
 function aligned(q,normal){return new THREE.Quaternion().setFromUnitVectors(up,normal).multiply(q);}
 function fitted(foot,ankle,rotation,sample,plant=true){
  const matrix=new THREE.Matrix4().compose(ankle,rotation,foot.scale),contacts=[],gap=soleGap(foot,matrix,sample,contacts);if(!Number.isFinite(gap))return null;
  const delta=plant?-gap:Math.max(0,-gap);ankle.y+=delta;for(const c of contacts)c.p.y+=delta;matrix.setPosition(ankle);return{ankle,rotation,matrix,gap:gap+delta,contacts};
 }
 function frameOfLast(foot,sample){const frame=foot.lastPart&&sample.supportFrame?.(foot.lastPart);return frame?frame.clone().multiply(foot.lastMatrix):foot.lastMatrix?.clone();}
 function keepLast(foot,sample,displayed=null){const matrix=(displayed||foot.bone.matrixWorld).clone(),part=foot.anchor?.support.part,frame=part&&sample.supportFrame?.(part);foot.lastPart=frame?part:null;foot.lastMatrix=frame?frame.clone().invert().multiply(matrix):matrix;}
 // Transfer contact ownership from the actual final full-contact foot pose, not the stale launch anchor or a
 // reconstructed native orientation. Partial activation keeps the pre-existing unblended-target separation.
 function inheritLanding(foot,sample){
  const previous=frameOfLast(foot,sample);if(!previous)return false;
  const position=new THREE.Vector3(),rotation=new THREE.Quaternion();previous.decompose(position,rotation,new THREE.Vector3());
  const landed=fitted(foot,position,rotation,sample);if(!landed)return false;
  const anchor=capture(foot,landed.matrix,sample,landed.contacts);if(!anchor)return false;
  const support=readRef(anchor.support,sample);foot.anchor=anchor;
  foot.normalRef=makeRef(landed.ankle,support.normal,anchor.support.part,sample);
  foot.stanceOffset=aligned(foot.nativeRotation,support.normal).invert().multiply(landed.rotation);
  return true;
 }
 function rigidPose(foot,matrix,sample){
  const ankle=new THREE.Vector3(),rotation=new THREE.Quaternion();matrix.decompose(ankle,rotation,new THREE.Vector3());const contacts=[],gap=soleGap(foot,matrix,sample,contacts);return Number.isFinite(gap)?{ankle,rotation,matrix:matrix.clone(),gap,contacts}:null;
 }
 function restWorld(rest,sample){const frame=rest.part&&sample.supportFrame?.(rest.part);return frame?frame.clone().multiply(rest.matrix):rest.matrix.clone();}
 function saveLanding(foot,pose,sample,actualOwned=false){const anchor=capture(foot,pose.matrix,sample,pose.contacts);if(!anchor)return null;const part=anchor.support.part,frame=part&&sample.supportFrame?.(part);return{part,matrix:frame?frame.clone().invert().multiply(pose.matrix):pose.matrix.clone(),anchor,normal:readRef(anchor.support,sample).normal,actualOwned};}
 function neutralRotation(normal,forward,foot,prepared){if(!prepared)return new THREE.Quaternion().setFromUnitVectors(UP,normal).multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,0,-1),forward));return worldStanceRotation(actualPlan(prepared,normal,forward),foot.side,forward);}
 function admittedStoppedReturn(foot,curve,landing,sample,dt,prepared,meta,forward){
  const support=feet.find(f=>f!==foot),fixed=support?.restLanding;if(!fixed?.actualOwned||bodyHistory.length<2||!feet.every(f=>f.actualLocal))return false;
  const supportPose=rigidPose(support,restWorld(fixed,sample),sample);if(!supportPose||Math.abs(supportPose.gap)>1e-8)return false;
  const center=new THREE.Vector3().setFromMatrixPosition(bones.hips.matrixWorld),rise=base.y+prepared.hipHeight(meta.phase)-prepared.postureDrop-center.y,hipsRotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(bones.hips.matrixWorld)),shift=v=>v.clone().add(new THREE.Vector3(0,rise,0));
  const first={hipCenter:shift(center),hipsRotation,feet:Object.fromEntries(feet.map(f=>[f.side,{thigh:{position:shift(f.nativeHip),rotation:f.nativeUpperRotation.clone()},knee:{position:shift(f.nativeKnee),rotation:f.nativeLowerRotation.clone()},foot:{position:shift(f.nativeAnkle),rotation:f.nativeRotation.clone()}}]))},yaw=Math.atan2(-forward.x,-forward.z),schedule={duration:curve.duration,at:()=>({phase:meta.phase,yaw,base,moving:false})},snapshot=meta.nativeSnapshot?.(),forecast=createNativeTurnForecast(avatar,snapshot,{plan:prepared,meta:{...quietConfiguration,...meta},base,currentYaw:yaw,schedule});if(!forecast)return false;
  const proof=[];let expectedNativeTime=snapshot.time;const previous=Object.fromEntries(feet.map(f=>[f.side,Object.fromEntries(Object.entries(f.actualLocal).map(([name,q])=>[name,q.clone()]))]));let previousY=bodyHistory.at(-1).position.y,previousDy=bodyHistory.at(-1).position.y-bodyHistory.at(-2).position.y;
  for(let i=1;i<=Math.ceil(curve.duration/dt);i++){const elapsed=Math.min(curve.duration,i*dt),native=i===1?first:forecast.step((i-1)*dt,dt),frame=landing.part&&sample.supportFrame?.(landing.part),free=curve.at(elapsed,frame);if(!native||!free)return false;
   if(i>1)expectedNativeTime+=dt;proof.push({tick:i-1,dt,nativeTime:expectedNativeTime,nativeState:i===1?snapshot:native.state,base:base.toArray()});
   for(const f of feet){const pose=f===foot?free:supportPose,gap=soleGap(f,pose.matrix,sample);if(!Number.isFinite(gap)||gap< -1e-9)return false;const solved=forecastSolvedLeg(native.feet[f.side],pose.ankle,pose.rotation,native.hipsRotation,forward);if(!solved)return false;for(const name of['thigh','knee','foot']){if(previous[f.side][name].angleTo(solved[name])>.12)return false;previous[f.side][name]=solved[name];}}
   const dy=native.hipCenter.y-previousY;if(Math.abs(dy-previousDy)>.004626292183486113)return false;previousY=native.hipCenter.y;previousDy=dy;
  }
  return{dt,rows:proof};
 }
 function beginRest(foot,normal,forward,sample,dt,prepared,meta){
  // This is a NEW real landing in a neutral orientation, not the old swing transform relabelled as contact.
  const rotation=neutralRotation(normal,forward,foot,prepared),landed=fitted(foot,foot.nativeAnkle.clone(),rotation,sample);if(!landed)return null;
  const anchor=capture(foot,landed.matrix,sample,landed.contacts);if(!anchor)return null;
  const part=anchor.support.part,frame=part&&sample.supportFrame?.(part),matrix=frame?frame.clone().invert().multiply(landed.matrix):landed.matrix.clone(),curve=createC2RestTrajectory({history:foot.drawnHistory,part,restMatrix:matrix,duration:.35});if(!curve)return null;
  // Admit the actual Hermite descent and rotation, including all real sole/finite-boundary samples. A C2 lift
  // corrects necessary interior clearance without moving either endpoint or changing its first two derivatives.
  const nodes=Math.ceil(curve.duration*120);let lift=0;
  for(let i=1;i<nodes;i++){const pose=curve.at(curve.duration*i/nodes,frame);if(!pose)return null;const gap=soleGap(foot,pose.matrix,sample);if(!Number.isFinite(gap))return null;if(gap<0&&pose.bump>0)lift=Math.max(lift,-gap/pose.bump);}
  curve.setLift(lift);
  for(let i=0;i<=nodes;i++){const pose=curve.at(curve.duration*i/nodes,frame),gap=pose&&soleGap(foot,pose.matrix,sample);if(!Number.isFinite(gap)||gap< -1e-9)return null;}
  const landing={part,matrix,anchor,normal:normal.clone(),actualOwned:false},proof=admittedStoppedReturn(foot,curve,landing,sample,dt,prepared,meta,forward);if(!proof)return null;
  return{curve,proof,tick:0,staticFrames:Object.fromEntries(Object.entries(lastStaticFrames).map(([part,values])=>[part,[...values]])),elapsed:0,landing,from:new THREE.Vector3().setFromMatrixPosition(frameOfLast(foot,sample)||foot.bone.matrixWorld),rotation:foot.nativeRotation.clone()};
 }
 function turnClock(action){return Object.freeze({owner:action.owner,advance:action.advance,active:!['preparing','cancelling','cancelled'].includes(action.stage)&&!(action.candidate?.preparationOnly&&['ready','turning','landed'].includes(action.stage)),holding:!['retired','cancelled'].includes(action.stage)});}
 function turnResponse(action,yaw,done=false,blocked=null){return{yaw,done,blocked,clock:turnClock(action)};}
 function requestTurn(dt,intent){
  if(!intent?.id||typeof intent.id!=='object'||![intent.currentYaw,intent.targetYaw,intent.phase].every(Number.isFinite))throw new Error('A physical turn requires an owned finite intent');
  if(turnAction&&turnAction.owner!==intent.id&&!['retired','cancelled'].includes(turnAction.stage)){queuedTurn={...intent};turnAction.cancelRequested=true;return{yaw:intent.currentYaw,done:false,blocked:null,clock:Object.freeze({owner:intent.id,advance:0,active:false,holding:true})};}
  if(!turnAction||turnAction.owner!==intent.id){turnAction={owner:intent.id,intent:{...intent},stage:'preparing',advance:0,advanceBase:0,elapsed:0,awaitingApply:false,cancelRequested:false,reason:null};}
  const action=turnAction;action.intent={...intent};
  if(action.stage==='landed'){
   if(action.candidate.finalSegment){action.stage='resume';return turnResponse(action,intent.currentYaw,true);}
   action.stage='await-next';action.advanceBase=action.advance;action.candidate=null;return turnResponse(action,intent.currentYaw);
  }
  if(action.stage==='ready'||action.stage==='turning'){
   if(action.awaitingApply)return turnResponse(action,intent.currentYaw);
   const candidate=action.candidate;if(Math.abs(dt-candidate.dt)>1e-12)throw new Error('External turn prototype requires the admitted fixed frame interval');action.stage='turning';action.turnTicks=(action.turnTicks||0)+1;const terminal=action.turnTicks>=Math.round(candidate.duration/candidate.dt);action.elapsed=terminal?candidate.duration:action.turnTicks*candidate.dt;action.advance=action.advanceBase+candidate.phaseSpan*ease(action.elapsed/candidate.duration);action.awaitingApply=true;
   const yaw=candidate.startYaw+(candidate.targetYaw-candidate.startYaw)*ease(action.elapsed/candidate.duration);return turnResponse(action,yaw);
  }
  return turnResponse(action,intent.currentYaw,action.stage==='resume'||action.stage==='retired',action.reason);
 }
 function cancelTurn(owner,{handoff=false}={}){
  if(!owner||typeof owner!=='object')throw new Error('Cancellation needs its explicit owner');if(releaseRequested&&blend===0)return{settled:true,requiresSampler:false,clock:null};
  if(queuedTurn?.id===owner){queuedTurn=null;if(turnAction)turnAction.cancelOwner=owner;}
  if(turnAction&&['retired','cancelled'].includes(turnAction.stage)&&(turnAction.owner===owner||turnAction.cancelOwner===owner))return{settled:true,requiresSampler:false,clock:Object.freeze({...turnClock(turnAction),owner,advance:owner===turnAction.owner?turnAction.advance:0})};
  if(!turnAction||['retired','cancelled'].includes(turnAction.stage)){if(!hasFrame)return{settled:true,requiresSampler:false,clock:null};turnAction={owner,intent:null,stage:'cancelling',advance:0,advanceBase:0,elapsed:0,cancelRequested:true};}
  const action=turnAction,owned=action.owner===owner||action.cancelOwner===owner;if(!owned)return handoff?{settled:true,requiresSampler:false,clock:null}:{settled:false,requiresSampler:true,requiresHandoff:true,clock:null,blocked:'A different physical owner must retire first'};
  action.cancelRequested=true;action.cancelHandoff=action.cancelHandoff||handoff;action.stage='cancelling';
  const settled=['retired','cancelled'].includes(action.stage),clock=Object.freeze({...turnClock(action),owner,advance:owner===action.owner?action.advance:0});return{settled,requiresSampler:!settled,requiresHandoff:!!action.requiresHandoff,clock};
 }
 function turnLanding(foot,{yaw,base:at,phase,plan:prepared},sample){
  const forward=new THREE.Vector3(0,0,-1).applyAxisAngle(UP,yaw),left=new THREE.Vector3().crossVectors(UP,forward).normalize(),floor=sampleAt(sample,at);if(!floor)return null;const normal=new THREE.Vector3(...(floor.supportNormal||floor.normal)),localPlan=actualPlan(prepared,normal,forward),pose=localPlan?.stancePose?.(foot.side,((phase-(foot.side==='L'?Math.PI/2:Math.PI*1.5))%TAU+TAU)%TAU/Math.PI),mark=localPlan?.landings?.[foot.side];if(!pose||!mark)return null;
  const u=((phase-(foot.side==='L'?Math.PI/2:Math.PI*1.5))%TAU+TAU)%TAU/Math.PI,a=pose.ankle,grade=-normal.dot(forward)/normal.y,position=at.clone().addScaledVector(forward,mark.offset-a[0]-prepared.stepSpanHorizontal*u).addScaledVector(left,a[2]);position.y=at.y+a[1]+grade*(mark.offset-prepared.stepSpanHorizontal*u);
  const rotation=worldStanceRotation(localPlan,foot.side,forward),fit=fitted(foot,position,rotation,sample);if(!fit)return null;const anchor=capture(foot,fit.matrix,sample,fit.contacts);if(!anchor)return null;const part=anchor.support.part,frame=part&&sample.supportFrame?.(part);return{part,matrix:frame?frame.clone().invert().multiply(fit.matrix):fit.matrix.clone(),anchor,normal};
 }
 function anchoredStep(foot,anchor,rotation,sample){const contact=readRef(anchor.support,sample),ankle=contact.point.clone().sub(anchor.material.clone().multiply(foot.scale).applyQuaternion(rotation)),pose=fitted(foot,ankle,rotation,sample);if(!pose)return null;const next=capture(foot,pose.matrix,sample,pose.contacts);return next?{pose,anchor:next}:null;}
 function nativeDifference(expected,actual){let maximum=0;for(const field of['current','baseNow','fadeFrom'])for(const name of Object.keys(expected[field]))for(let i=0;i<3;i++)maximum=Math.max(maximum,Math.abs(expected[field][name][i]-actual[field][name][i]));for(const field of['fadeT','stepSize','stepSizeV'])maximum=Math.max(maximum,Math.abs(expected[field]-actual[field]));if(expected.mode!==actual.mode||expected.cut!==actual.cut)return Infinity;return maximum;}
 function verifyStaticFrames(candidate,sample){for(const [part,at]of Object.entries(candidate.staticFrames||{})){const frame=sample.supportFrame?.(part);if(!frame||frame.elements.some((value,i)=>Math.abs(value-at[i])>1e-10))throw new Error('External physical prototype requires its admitted static ferry frames');}}
 function actionPoses(meta,sample){
  if(firstApproach.active)return firstApproach.poses(meta,sample,base);
  const action=turnAction;if(!action||!action.candidate||!['turning','landed','await-next','resume'].includes(action.stage))return null;const c=action.candidate,result={};verifyStaticFrames(c,sample);if(Math.abs(meta.dt-c.dt)>1e-12)throw new Error('Owned physical action changed its admitted frame interval');
  if(action.cancelRequested){action.stage='cancelling';return null;}
  if(action.stage==='resume'){
   const tick=action.resumeTicks||0,expected=c.resumeProof[tick];if(!expected)throw new Error('Actual resume exceeded its admitted tick sequence');const observed=meta.nativeSnapshot?.(),selfDistance=(meta.speed||0)*meta.dt,stateError=observed?nativeDifference(expected.nativeState,observed):Infinity;if(Math.abs(selfDistance-expected.selfDistance)>1e-9||new THREE.Vector3(...expected.base).distanceTo(base)>1e-8||Math.abs(meta.phase-expected.phase)>1e-9||Math.abs((observed?.time??Infinity)-expected.nativeTime)>1e-9||stateError>1e-9)throw new Error('Actual resume timing/filter history differs from its admitted tick '+tick+' '+JSON.stringify({selfDistance,expectedDistance:expected.selfDistance,stateError,phase:meta.phase,expectedPhase:expected.phase}));action.resumeTicks=tick+1;action.maximumNativeError=Math.max(action.maximumNativeError||0,stateError);
   const progress=Math.max(0,(meta.phase-c.endPhase)/Math.PI),distance=progress*c.scheduleSpan;
   const standing=feet.find(f=>f.side===c.free),swing=feet.find(f=>f.side===c.support);
   if(!(meta.speed>0)&&meta.phase<c.resumeEndPhase){
    if(action.resumeStarted){action.stage='cancelling';action.cancelRequested=true;return null;}
    // Keep the terminal owner and both real landings through the actual stopped completion frame. Rebase the next
    // stance to the most recent HELD native orientation, so a converging filter is not counted as an ankle jump.
    for(const foot of feet)result[foot.side]={pose:rigidPose(foot,restWorld(foot.restLanding,sample),sample),free:false};
    const fixed=result[standing.side].pose;action.resumeOffset=standing.nativeRotation.clone().invert().multiply(fixed.rotation);return result;
   }
   action.resumeStarted=true;
   const stance=rigidPose(standing,restWorld(standing.restLanding,sample),sample);if(!stance)throw new Error('Admitted resumed fixed support became unavailable');result[standing.side]={pose:stance,free:false};
   const frame=c.resumeLanding.part&&sample.supportFrame?.(c.resumeLanding.part),t=expected.time-c.resumeStart,pose=c.resumeCurve.at(t,frame);if(!pose)throw new Error('Admitted first-resume swing became unavailable');result[swing.side]={pose:rigidPose(swing,pose.matrix,sample),free:true,terminal:meta.phase>=c.resumeEndPhase};return result;
  }
  for(const foot of feet){if(foot.side===c.free&&action.stage==='turning'){const frame=c.landing.part&&sample.supportFrame?.(c.landing.part),at=c.curve.at(action.elapsed,frame);result[foot.side]={pose:at&&rigidPose(foot,at.matrix,sample),free:action.elapsed<c.duration,terminal:action.elapsed>=c.duration};}
   else{const rest=foot.restLanding||(foot.side===c.support?c.supportLanding:c.landing);result[foot.side]={pose:rigidPose(foot,restWorld(rest,sample),sample),free:false};}}
  return result;
 }
 function actualPlan(prepared,normal,forward){const result=gaitPlanner.plan({normal:normal.toArray(),forward:forward.toArray(),stepSpanHorizontal:prepared.stepSpanHorizontal,postureDrop:prepared.postureDrop});if(!result)throw new Error('External fixed stance has no admitted local plane for its owned posture/span '+JSON.stringify({normal:normal.toArray(),forward:forward.toArray(),postureDrop:prepared.postureDrop,stepSpanHorizontal:prepared.stepSpanHorizontal}));return result;}
 function plantedPose(foot,plan,phaseU,sample,forward,left,normal){
  const pose=plan.stancePose?.(foot.side,phaseU),landing=plan.landings[foot.side];let at=foot.nativeAnkle.clone();
  if(pose){const a=pose.ankle,g=-normal.dot(forward)/normal.y;at.copy(base).addScaledVector(forward,landing.offset-a[0]-plan.stepSpanHorizontal*phaseU).addScaledVector(left,a[2]);at.y=base.y+a[1]+g*(landing.offset-plan.stepSpanHorizontal*phaseU);}
  return fitted(foot,at,worldStanceRotation(plan,foot.side,forward,phaseU),sample);
 }
 function swingForecast(foot,meta,endPhase,forward){
  const rate=Math.abs(meta.phaseRate),dt=1/60,predict=createNativeWalkTemplate(avatar,{fromPose:true}),yaw=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1,0,0),forward),frames=[{u:0,rotation:foot.nativeRotation.clone().premultiply(yaw.clone().invert()),lift:foot.lift}],duration=(endPhase-meta.phase)/rate;let phase=meta.phase;
  while(phase<endPhase-1e-8){const delta=Math.min(dt,(endPhase-phase)/rate);phase+=rate*delta;const future=predict.step({...meta,phase,dt:delta}),pose=future[foot.side];let minimum=Infinity;for(const p of pose.locals)minimum=Math.min(minimum,p.clone().applyMatrix4(pose.matrix).y);frames.push({u:(phase-meta.phase)/(endPhase-meta.phase),rotation:pose.rotation.clone(),lift:Math.max(0,minimum)});}
  let peak=0,peakU=.5;for(const f of frames)if(f.lift>peak){peak=f.lift;peakU=f.u;}
  // A zero-motion/native grazing flight still has the real foot's own visible height as a quiet clearance scale.
  peak=Math.max(peak,1e-4);let lo=0,hi=1;for(let i=0;i<20;i++){const mid=(lo+hi)*.5;if(ease(mid)<peakU)lo=mid;else hi=mid;}peakU=THREE.MathUtils.clamp((lo+hi)*.5,1/frames.length,1-1/frames.length);
  return{frames,peak,peakU,duration};
 }
 function predictedRotation(flight,u){const i=flight.frames.findIndex(f=>f.u>=u),b=flight.frames[i<0?flight.frames.length-1:i],a=flight.frames[Math.max(0,(i<0?flight.frames.length-1:i)-1)],w=a===b?0:(u-a.u)/(b.u-a.u);return a.rotation.clone().slerp(b.rotation,THREE.MathUtils.clamp(w,0,1));}
 function bump(u,peak){return u<=peak?ease(u/peak):ease((1-u)/(1-peak));}
 function rotationRef(rotation,part,sample){const frame=part&&sample.supportFrame?.(part),q=frame?new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(frame)):null;return{part:frame?part:null,rotation:q?q.invert().multiply(rotation):rotation.clone()};}
 function readRotation(ref,sample){const frame=ref.part&&sample.supportFrame?.(ref.part);return frame?new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(frame)).multiply(ref.rotation):ref.rotation.clone();}
 function flightRotation(path,u,sample){const w=ease(u),native=predictedRotation(path,w),baseline=path.frames[0].rotation.clone().slerp(path.frames.at(-1).rotation,w),residual=baseline.invert().multiply(native),amplitude=64*u*u*u*(1-u)*(1-u)*(1-u);return readRotation(path.startRotation,sample).slerp(readRotation(path.endRotation,sample),w).multiply(new THREE.Quaternion().slerp(residual,amplitude));}
 function beginSwing(foot,prepared,meta,endPhase,sample,forward,left){
  const last=frameOfLast(foot,sample)||foot.bone.matrixWorld.clone(),start=new THREE.Vector3().setFromMatrixPosition(last),startOn=sampleAt(sample,start);if(!startOn)return null;
  const travel=prepared.stepSpanHorizontal*(endPhase-meta.phase)/Math.PI;let landingPlan=prepared,end=null,on=null;
  for(let i=0;i<3;i++){const placement=landingPlan.landings[foot.side];end=base.clone().addScaledVector(forward,travel+placement.ankleForward).addScaledVector(left,placement.ankleLateral);end.y=base.y+placement.ankleHeight;on=sampleAt(sample,end);if(!on)break;landingPlan=actualPlan(prepared,new THREE.Vector3(...(on.supportNormal||on.normal)),forward);}
  if(!on)return null;const endNormal=new THREE.Vector3(...(on.supportNormal||on.normal)),flight=swingForecast(foot,meta,endPhase,forward),yaw=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1,0,0),forward),endNative=flight.frames.at(-1).rotation.clone().premultiply(yaw),endPose=fitted(foot,end,neutralRotation(endNormal,forward,foot,prepared),sample);if(!endPose)return null;
  const startNormal=foot.normalRef?readRef(foot.normalRef,sample).normal:new THREE.Vector3(...(startOn.supportNormal||startOn.normal)),startRef=makeRef(start,startNormal,foot.anchor?.support.part||startOn.part,sample),endRef=makeRef(endPose.ankle,endNormal,on.part,sample),path={...flight,startRef,endRef,startPhase:meta.phase,endPhase,height:flight.peak,landingPlan,startRotation:rotationRef(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(last)),startRef.part,sample),endRotation:rotationRef(endPose.rotation,endRef.part,sample)};
  const lastQ=new THREE.Quaternion();last.decompose(new THREE.Vector3(),lastQ,new THREE.Vector3());flight.frames[0].rotation.copy(lastQ).premultiply(new THREE.Quaternion().setFromUnitVectors(up,startNormal).invert()).premultiply(yaw.clone().invert());
  // One actual step is planned once: measure the real finite solids along its whole rigid shoe path, retaining
  // the native lift's amplitude and asymmetric peak timing rather than per-frame future floor ownership switches.
  const nodes=[];
  for(let i=1;i<16;i++){const u=i/16,weight=ease(u),a=readRef(startRef,sample),b=readRef(endRef,sample),at=a.point.lerp(b.point,weight),normal=a.normal.lerp(b.normal,weight).normalize(),rotation=flightRotation(path,u,sample),matrix=new THREE.Matrix4().compose(at,rotation,foot.scale),contacts=[],gap=soleGap(foot,matrix,sample,contacts);let witness=null;for(const c of contacts)if(!witness||c.p.y-c.y<witness.p.y-witness.y)witness=c;nodes.push({u,gap,floor:witness?.floor,part:witness?.part,feature:witness?.hit?.feature});}
  // Native timing is the preference, not a command to lift thirty centimetres over an early three-centimetre strip.
  // Among actual-clearance curves, minimize peak lift-arc vertical speed; retain native timing whenever its ordinary
  // speed bound is already sufficient. The quintic derivative maximum is exactly1.875.
  const originalPeak=path.peakU,nativeBound=flight.peak/Math.min(originalPeak,1-originalPeak),required=peak=>{let height=flight.peak,limiting=null;for(const node of nodes){const arc=bump(node.u,peak);if(!Number.isFinite(node.gap)||arc<=1e-8)continue;const candidate=-node.gap/arc+flight.peak;if(candidate>height){height=candidate;limiting=node;}}return{height,limiting};};
  const assess=peak=>{const fit=required(peak);return{peak,...fit,cost:Math.max(nativeBound,fit.height/Math.min(peak,1-peak))};};let best=assess(originalPeak);
  for(let i=1;i<64;i++){const next=assess(i/64);if(next.cost<best.cost-1e-9||Math.abs(next.cost-best.cost)<=1e-9&&Math.abs(next.peak-originalPeak)<Math.abs(best.peak-originalPeak))best=next;}
  path.height=best.height;path.peakU=best.peak;path.nativeHeight=flight.peak;path.nativePeak=originalPeak;path.clearanceNodes=nodes;path.limiting=best.limiting;path.nativeArcSpeedBound=1.875*nativeBound/path.duration;path.arcSpeedBound=1.875*best.cost/path.duration;
  return path;
 }
 function swingPose(foot,path,phase,sample,forward){
  const u=THREE.MathUtils.clamp((phase-path.startPhase)/(path.endPhase-path.startPhase),0,1),weight=ease(u),a=readRef(path.startRef,sample),b=readRef(path.endRef,sample),at=a.point.lerp(b.point,weight),normal=a.normal.lerp(b.normal,weight).normalize();at.y+=path.height*bump(u,path.peakU);const yaw=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(-1,0,0),forward);return fitted(foot,at,flightRotation(path,u,sample),sample,false);
 }
 function reset(){turnAction=queuedTurn=null;retirementRequested=false;retirementDt=lastFrameDt=null;lastStaticFrames={};retirementFrames=null;bodyHistory.length=0;contactTime=0;auditFrame=-1;releaseRequested=false;pelvis=frameOffset=blend=blendFrom=blendTo=blendTime=0;hasFrame=false;previousFloor=previousBase=null,floorOffsetFrom=0,floorOffsetTime=.35;diagnostics=null;frameBoundaries=[];for(const f of feet){f.anchor=f.swing=f.mode=f.lastMatrix=f.lastPart=f.normalRef=f.settle=f.stanceOffset=f.restLanding=f.settleAudit=f.previousDrawn=null;f.drawnHistory.clear();}}
 function boundsNow(){const b={x0:Infinity,x1:-Infinity,z0:Infinity,z1:-Infinity};for(const edge of frameBoundaries)if(edge.part==='gangway')for(const p of [edge.a,edge.b]){b.x0=Math.min(b.x0,p[0]);b.x1=Math.max(b.x1,p[0]);b.z0=Math.min(b.z0,p[2]);b.z1=Math.max(b.z1,p[2]);}return b.x0<Infinity?b:null;}
 function overBounds(foot,matrix,b){if(!b)return false;let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const p of foot.samples){point.copy(p).applyMatrix4(matrix);x0=Math.min(x0,point.x);x1=Math.max(x1,point.x);z0=Math.min(z0,point.z);z1=Math.max(z1,point.z);}return x1>=b.x0&&x0<=b.x1&&z1>=b.z0&&z0<=b.z1;}
 function updateBlend(demand,coldTerrain,dt){const next=demand?1:0;if(!hasFrame){blend=coldTerrain?next:0;blendFrom=blend;blendTo=next;blendTime=coldTerrain?.35:0;hasFrame=true;}if(next!==blendTo){blendFrom=blend;blendTo=next;blendTime=0;}blendTime=Math.min(.35,blendTime+Math.max(0,dt));blend=THREE.MathUtils.lerp(blendFrom,blendTo,ease(blendTime/.35));}
 function apply(dt,state={}){
  if(preparation.active)return preparation.update(dt,state);
  if(firstApproach.active&&(typeof state.groundSample!=='function'||state.seated||state.riding||state.airborne||state.climbing||state.sleeping||state.lying))throw new Error('Admitted first approach cannot discard support through another pose');
  const sample=state.groundSample;if(typeof sample!=='function'||state.seated||state.riding||state.airborne||state.climbing||state.sleeping||state.lying){reset();return false;}
  lastFrameDt=dt;if(retirementRequested&&Math.abs(dt-retirementDt)>1e-12)throw new Error('External retirement proof requires its admitted fixed frame interval');contactTime+=Math.max(0,dt);auditFrame++;sample.prepare?.();lastStaticFrames=Object.fromEntries(['ship','gangway','ramp','flap'].flatMap(part=>{const frame=sample.supportFrame?.(part);return frame?[[part,frame.toArray()]]:[];}));if(retirementRequested&&retirementFrames)verifyStaticFrames({staticFrames:retirementFrames},sample);frameBoundaries=sample.boundaries?.()||[];refresh();root.updateWorldMatrix(true,true);const parent=root.parent;
  up.copy(UP);if(parent)up.transformDirection(parent.matrixWorld);base.set(0,Number(state.floorHeight)||0,0);if(parent)base.applyMatrix4(parent.matrixWorld);
  const forward=new THREE.Vector3(0,0,-1).transformDirection(parent?.matrixWorld||root.matrixWorld);forward.y=0;forward.normalize();const left=new THREE.Vector3().crossVectors(UP,forward).normalize(),meta=state.surfaceGait||{},frame=sample.supportFrame?.('gangway'),broad=frame?UP.clone().applyMatrix3(new THREE.Matrix3().getNormalMatrix(frame)).normalize():up.clone(),ownedPlan=meta.plan||state.surfacePlan,prepared=ownedPlan||gaitPlanner.plan({normal:broad.toArray(),forward:forward.toArray()});
  const nativeHipHeight=bones.hips.getWorldPosition(new THREE.Vector3()).y-base.y,authoredRoot=root.position.clone(),floor=sample.movementFloor?.(base.x,base.z,base.y)||sampleAt(sample,base);let step=0;if(previousFloor&&base.distanceTo(previousFloor.at)<.5){const n=previousFloor.normal;step=previousFloor.at.y-(n[0]*(base.x-previousFloor.at.x)+n[2]*(base.z-previousFloor.at.z))/n[1]-base.y;pelvis+=step;}frameOffset+=step;if(Math.abs(step)>1e-6){floorOffsetFrom=frameOffset;floorOffsetTime=0;}previousFloor=floor?{at:base.clone(),normal:floor.supportNormal||floor.normal}:null;
  const bounds=boundsNow();let coldTerrain=false,radius=0;for(const f of feet){f.bone.updateWorldMatrix(true,false);f.nativeAnkle=f.bone.getWorldPosition(new THREE.Vector3());f.nativeRotation=f.bone.getWorldQuaternion(new THREE.Quaternion());f.nativeKnee=f.lower.getWorldPosition(new THREE.Vector3());f.nativeHip=f.upper.getWorldPosition(new THREE.Vector3());f.nativeUpperRotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(f.upper.matrixWorld));f.nativeLowerRotation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(f.lower.matrixWorld));f.scale=f.bone.getWorldScale(new THREE.Vector3());let lift=Infinity;for(const p of f.samples){point.copy(p).applyMatrix4(f.bone.matrixWorld);lift=Math.min(lift,point.clone().sub(base).dot(up));radius=Math.max(radius,Math.hypot(point.x-f.nativeAnkle.x,point.z-f.nativeAnkle.z));}f.lift=Math.max(0,lift);coldTerrain||=overBounds(f,frameOfLast(f,sample)||f.bone.matrixWorld,bounds);}
  const dx=bounds?Math.max(bounds.x0-base.x,0,base.x-bounds.x1):Infinity,dz=bounds?Math.max(bounds.z0-base.z,0,base.z-bounds.z1):Infinity,toward=bounds?new THREE.Vector3((bounds.x0+bounds.x1)*.5-base.x,0,(bounds.z0+bounds.z1)*.5-base.z).dot(forward)>0:false,approaching=!!meta.moving&&toward&&Math.hypot(dx,dz)<(prepared?.stepSpanHorizontal||0)+radius,demand=!releaseRequested&&(!!ownedPlan||coldTerrain||approaching);
  updateBlend(demand,coldTerrain,dt);
  if(!prepared&&meta.moving||blend===0&&!demand&&Math.abs(frameOffset)<1e-12){let minimum=Infinity;for(const f of feet)if(f.samples.length)minimum=Math.min(minimum,soleGap(f,f.bone.matrixWorld,sample));const supportY=Number.isFinite(minimum)?-minimum:0;if(supportY){const world=root.getWorldPosition(new THREE.Vector3());world.y+=supportY;root.position.copy(parent?parent.worldToLocal(world):world);root.updateWorldMatrix(true,true);}pelvis=0;for(const f of feet){f.anchor=f.swing=f.mode=f.lastMatrix=f.lastPart=f.normalRef=f.settle=f.stanceOffset=f.restLanding=f.settleAudit=f.previousDrawn=null;f.drawnHistory.clear();}if(turnAction?.stage==='cancelling'&&releaseRequested&&blend===0)turnAction.stage='cancelled';diagnostics={releaseRequested,settled:releaseRequested&&blend===0,pelvis:0,supportY,frameOffset,blend,terrainDemand:demand,phase:meta.phase,baseY:base.y,feet:[]};previousBase=base.clone();return true;}
  const controlled=actionPoses(meta,sample);if(turnAction&&['turning','landed','await-next','resume'].includes(turnAction.stage)&&turnAction.candidate&&(!controlled||feet.some(f=>!controlled[f.side]?.pose)))throw new Error('Admitted physical action lost a controlled pose');
  const active=[];for(const f of feet){if(!f.samples.length)continue;const at=sampleAt(sample,f.nativeAnkle);if(!at)continue;const normal=new THREE.Vector3(...(at.supportNormal||at.normal)),start=f.side==='L'?Math.PI/2:Math.PI*1.5,sidePhase=wrap((meta.phase||0)-start),moving=!!meta.moving&&Math.abs(meta.phaseRate||0)>1e-6&&!!prepared,kind=moving?(sidePhase<Math.PI?'stance':'swing'):'standing';let pose=null;
   const actionFoot=controlled?.[f.side];
   if(actionFoot?.pose){pose=actionFoot.pose;f.mode=actionFoot.ordinary?(actionFoot.free?'ordinary-admitted-swing':'ordinary-admitted-stance'):(actionFoot.free?'turn-swing':'turn-stance');f.settle=null;}
   else if(kind==='swing'){
    if(f.mode!=='swing'||!f.swing){f.swing=beginSwing(f,prepared,meta,(meta.phase||0)+TAU-sidePhase,sample,forward,left);f.stanceOffset=null;f.restLanding=null;f.mode='swing';f.settle=f.settleAudit=null;}
    if(f.swing)pose=swingPose(f,f.swing,meta.phase||0,sample,forward);
   }else if(kind==='stance'){
    if(f.mode==='swing'&&f.swing){pose=swingPose(f,f.swing,f.swing.endPhase,sample,forward);if(pose){f.restLanding=saveLanding(f,pose,sample,false);f.pendingPlant=true;}}
    else if(f.restLanding)pose=rigidPose(f,restWorld(f.restLanding,sample),sample);
    else{const localPlan=actualPlan(prepared,normal,forward);pose=localPlan&&plantedPose(f,localPlan,sidePhase/Math.PI,sample,forward,left,normal);if(pose){f.restLanding=saveLanding(f,pose,sample,false);f.pendingPlant=true;}}
    f.mode='stance';
   }else if(kind==='standing'&&(f.mode==='swing'||f.mode==='turn-swing')&&(f.swing||turnAction?.cancelRequested)){
    // During partial activation keep the existing unblended target separate. The actual drawn history is recorded
    // below; launching a Hermite path only at full ownership avoids feeding that displayed pose through blend twice.
    if(blend!==1)pose=f.swing?swingPose(f,f.swing,meta.phase||0,sample,forward):rigidPose(f,frameOfLast(f,sample)||f.bone.matrixWorld,sample);
    else{
     if(!f.settle){f.settle=beginRest(f,normal,forward,sample,dt,prepared,meta);if(!f.settle)throw new Error('External stopped return has no admitted support/reach path '+JSON.stringify({side:f.side,phase:meta.phase,dt,stage:turnAction?.stage,history:f.drawnHistory.size}));f.settleAudit={rows:[],remaining:null};}
     if(f.settle){verifyStaticFrames(f.settle,sample);const expected=f.settle.proof.rows[f.settle.tick++],observed=meta.nativeSnapshot?.();if(!expected||Math.abs(dt-expected.dt)>1e-12||Math.abs((observed?.time??Infinity)-expected.nativeTime)>1e-9||!observed||nativeDifference(expected.nativeState,observed)>1e-9||new THREE.Vector3(...expected.base).distanceTo(base)>1e-8)throw new Error('Stopped return changed its admitted timing/filter history');const rest=f.settle,frame=rest.landing.part&&sample.supportFrame?.(rest.landing.part);rest.elapsed=rest.tick>=rest.proof.rows.length?rest.curve.duration:rest.tick*rest.proof.dt;const curvePose=rest.curve.at(rest.elapsed,frame);pose=curvePose&&rigidPose(f,curvePose.matrix,sample);
      if(curvePose?.terminal&&pose){const landed=capture(f,pose.matrix,sample,pose.contacts);if(landed){f.anchor=landed;f.restLanding=rest.landing;f.restLanding.actualOwned=false;f.pendingRestLanding=true;f.normalRef=makeRef(pose.ankle,rest.landing.normal,landed.support.part,sample);f.stanceOffset=null;f.pendingRestNormal=rest.landing.normal.clone();}}
     }else pose=f.swing?swingPose(f,f.swing,meta.phase||0,sample,forward):rigidPose(f,frameOfLast(f,sample)||f.bone.matrixWorld,sample);
    }
   }else if(kind==='standing'){
    if(f.restLanding)pose=rigidPose(f,restWorld(f.restLanding,sample),sample);
    else{pose=fitted(f,f.nativeAnkle.clone(),neutralRotation(normal,forward,f,prepared),sample);if(pose){f.restLanding=saveLanding(f,pose,sample,false);f.anchor=f.restLanding?.anchor||null;f.mode='standing';}}
   }
   if(!pose&&f.settle)continue; // Unavailable current rest support cannot complete or replace an in-progress settle.
   if(!pose){
    if(f.mode!==kind||!f.anchor){if(f.mode==='swing'&&f.swing){f.anchor=null;f.stanceOffset=null;inheritLanding(f,sample);}
     if(!f.anchor){const localPlan=prepared?actualPlan(prepared,normal,forward):null,last=localPlan&&kind==='stance'?plantedPose(f,localPlan,sidePhase/Math.PI,sample,forward,left,normal):fitted(f,f.nativeAnkle.clone(),aligned(f.nativeRotation,normal),sample);if(last){f.anchor=capture(f,last.matrix,sample);f.normalRef=makeRef(last.ankle,normal,at.part,sample);}}
     f.mode=kind;f.swing=f.settle=null;}
    if(f.anchor){const anchor=readRef(f.anchor.support,sample),orientation=f.normalRef?readRef(f.normalRef,sample).normal:anchor.normal,rotation=aligned(f.nativeRotation,orientation);if(f.stanceOffset)rotation.multiply(f.stanceOffset);const ankle=anchor.point.clone().sub(f.anchor.material.clone().multiply(f.scale).applyQuaternion(rotation));pose=fitted(f,ankle,rotation,sample);}
   }
   if(!pose)continue;f.physical=pose;f.result=pose;f.target=f.nativeAnkle.clone().lerp(pose.ankle,blend);f.rotation=f.nativeRotation.clone().slerp(pose.rotation,blend);f.floor=f.anchor?.floor||at.floor;f.normal=normal;f.free=actionFoot?!!actionFoot.free:kind==='swing'||!!f.settle||f.mode==='swing'||f.mode==='turn-swing';f.drop=Infinity;const hip=f.upper.getWorldPosition(new THREE.Vector3()),a=hip.distanceTo(f.nativeKnee),b=f.nativeKnee.distanceTo(f.nativeAnkle),length=Math.sqrt(a*a+b*b+2*a*b*Math.cos(REACH_KNEE*blend)),horizontal=Math.hypot(hip.x-f.target.x,hip.z-f.target.z);if(!f.free)f.drop=f.target.y+Math.sqrt(Math.max(0,length*length-horizontal*horizontal))-hip.y;f.length=length;active.push(f);
  }
  if(!active.length){diagnostics=null;previousBase=base.clone();return false;}
  const limit=Math.min(...active.filter(f=>!f.free).map(f=>f.drop)),ownedBodyOffset=firstApproach.active?firstApproach.bodyOffset():0,wanted=frameOffset+((prepared?.hipHeight?prepared.hipHeight(meta.phase||0)-nativeHipHeight:0)-(prepared?.postureDrop||0))*blend+ownedBodyOffset;if(firstApproach.active&&(blend!==1||frameOffset!==0||wanted>limit))throw new Error('Frozen body action lost full owned wanted/min branch');pelvis=Math.min(limit,wanted);root.position.y+=pelvis/Math.max(.15,up.y);root.updateWorldMatrix(true,true);
  // A free shoe shortens its own placement if a changed intent makes it unreachable; it cannot pull the pelvis away
  // from the actual supporting foot. All current solids are rechecked after that physical horizontal correction.
  for(const f of active)if(f.free){if(f.settle||controlled?.[f.side]){const hipNow=f.upper.getWorldPosition(new THREE.Vector3());if(hipNow.distanceTo(f.target)>f.length+1e-9||soleGap(f,new THREE.Matrix4().compose(f.target,f.rotation,f.scale),sample)<-1e-9)throw new Error('Admitted contact path changed reach or clearance');continue;}const hip=f.upper.getWorldPosition(new THREE.Vector3());for(let i=0;i<2;i++){if(hip.y-f.target.y>f.length)f.target.y=hip.y-f.length;const dy=hip.y-f.target.y,horizontal=Math.hypot(hip.x-f.target.x,hip.z-f.target.z),reach=Math.sqrt(Math.max(0,f.length*f.length-dy*dy));if(horizontal>reach){f.target.x=hip.x+(f.target.x-hip.x)*reach/horizontal;f.target.z=hip.z+(f.target.z-hip.z)*reach/horizontal;}const fit=fitted(f,f.target,f.rotation,sample,false);if(fit){f.target.copy(fit.ankle);f.result=fit;}}}
  for(const f of active)solve(f);
  let minimum=Infinity;for(const f of active){f.poseError=Math.max(...f.bone.matrixWorld.elements.map((v,i)=>Math.abs(v-f.result.matrix.elements[i])));if(blend===1&&f.poseError<1e-9){f.finalContacts=f.result.contacts;f.finalGap=f.result.gap;}else{f.finalContacts=[];f.finalGap=soleGap(f,f.bone.matrixWorld,sample,f.finalContacts);}minimum=Math.min(minimum,f.finalGap);}let supportY=0;if(Number.isFinite(minimum)){supportY=-minimum;const world=root.getWorldPosition(new THREE.Vector3());world.y+=supportY;root.position.copy(parent?parent.worldToLocal(world):world);root.updateWorldMatrix(true,true);}
  for(const f of active){for(const c of f.finalContacts)c.p.y+=supportY;f.finalGap+=supportY;if(!firstApproach.active&&!f.free&&!f.restLanding?.actualOwned)f.anchor=blend===1?capture(f,f.bone.matrixWorld,sample,f.finalContacts):capture(f,f.physical.matrix,sample,f.physical.contacts);keepLast(f,sample,blend===1?null:f.physical.matrix);}
  for(const f of active)if(f.restLanding&&!f.restLanding.actualOwned&&blend===1&&(f.pendingRestLanding||!f.free)){
   if(f.poseError>=1e-9||Math.abs(f.finalGap)>1e-8)throw new Error('Planned landing did not become exact actual drawn contact');
   f.restLanding=saveLanding(f,{matrix:f.bone.matrixWorld,contacts:f.finalContacts},sample,true);f.anchor=f.restLanding.anchor;f.pendingPlant=false;
   if(f.pendingRestLanding){f.pendingRestLanding=false;f.free=false;f.mode='standing';f.swing=f.settle=null;f.settleAudit.remaining=2;f.settleAudit.terminalFrame=auditFrame;}
   else if(f.mode==='stance')f.swing=f.settle=null;
  }
  if(turnAction?.candidate&&controlled){const action=turnAction,c=action.candidate;for(const f of active){const control=controlled[f.side];if(!control?.terminal)continue;if(f.poseError>=1e-9||Math.abs(f.finalGap)>1e-8)throw new Error('Turn endpoint failed actual drawn landing verification');const landed=capture(f,f.bone.matrixWorld,sample,f.finalContacts);if(!landed)continue;const frame=landed.support.part&&sample.supportFrame?.(landed.support.part);f.anchor=landed;f.restLanding={part:landed.support.part,matrix:frame?frame.clone().invert().multiply(f.bone.matrixWorld):f.bone.matrixWorld.clone(),anchor:landed,normal:f.normal.clone(),actualOwned:true};f.stanceOffset=f.nativeRotation.clone().invert().multiply(new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(f.bone.matrixWorld)));f.mode='standing';f.swing=f.settle=null;
    if(action.stage==='turning'&&f.side===c.free){action.resumeOffset=f.stanceOffset.clone();action.stage='landed';action.awaitingApply=false;}
    else if(action.stage==='resume'&&f.side===c.support){action.stage='retired';}}
   action.awaitingApply=false;
  }
  // Store actual solved/drawn history independently of frameOfLast's possibly unblended physical target.
  const historyFrames={};for(const part of['ship','gangway','ramp','flap']){const frame=sample.supportFrame?.(part);if(frame)historyFrames[part]=frame;}
  for(const f of active)f.drawnHistory.push({time:contactTime,matrix:f.bone.matrixWorld,frames:historyFrames});
  for(const f of active)f.actualLocal={thigh:f.upper.quaternion.clone(),knee:f.lower.quaternion.clone(),foot:f.bone.quaternion.clone()};
  bodyHistory.push({time:contactTime,position:new THREE.Vector3().setFromMatrixPosition(bones.hips.matrixWorld)});if(bodyHistory.length>3)bodyHistory.shift();
  if(firstApproach.active)firstApproach.completeFrame({meta,base,sample,bodyHistory});
  if(retirementRequested&&active.length===2&&active.every(f=>!f.free&&!f.settle&&f.restLanding?.actualOwned&&Math.abs(f.finalGap)<1e-8))releaseRequested=true;
  if(turnAction?.stage==='cancelling'&&active.length===2&&active.every(f=>!f.free&&!f.settle&&f.finalGap>=-1e-9)){
   const action=turnAction,shore=active.every(f=>f.finalContacts.length&&f.finalContacts.every(c=>c.floor==='shore'&&c.normal?.[1]>.999999));
   if(queuedTurn||action.cancelHandoff){action.stage='cancelled';action.requiresHandoff=false;}
   else if(shore){releaseRequested=true;action.requiresHandoff=false;if(blend===0)action.stage='cancelled';}
   else action.requiresHandoff=true;
   if(action.stage==='cancelled'&&queuedTurn){const intent=queuedTurn;queuedTurn=null;turnAction={owner:intent.id,intent,stage:'preparing',advance:0,advanceBase:0,elapsed:0,awaitingApply:false,cancelRequested:false,reason:null};}
  }
  if(turnAction&&['preparing','await-next'].includes(turnAction.stage)&&blend===1&&bodyHistory.length===3){const action=turnAction,snapshot=meta.nativeSnapshot?.(),candidate=prepareSupportedTurn({avatar,feet,sample,plan:prepared,meta:{...quietConfiguration,...meta},base:base.clone(),intent:{...action.intent,currentYaw:action.intent.currentYaw},snapshot,dt,bodyHistory,newLanding:(foot,goal)=>turnLanding(foot,goal,sample),soleGap:(foot,matrix)=>soleGap(foot,matrix,sample),stepAnchored:(foot,anchor,rotation)=>anchoredStep(foot,anchor,rotation,sample)});action.reason=candidate.waiting?null:candidate.ok?null:candidate.reason;action.diagnostic=candidate;if(candidate.ok&&!candidate.aligned){candidate.scheduleSpan=prepared.stepSpanHorizontal;action.candidate=candidate;action.elapsed=0;action.turnTicks=0;action.stage='ready';}}

  // External proof-only trace: actual drawn transforms on both sides of the stopped contact handoff.
  for(const f of active){const drawn=f.bone.getWorldPosition(new THREE.Vector3()),velocity=f.previousDrawn&&dt>0?drawn.clone().sub(f.previousDrawn).divideScalar(dt):null;
   if(f.settleAudit){const audit=f.settleAudit,terminal=audit.terminalFrame===auditFrame;const row={frame:auditFrame,phase:meta.phase,mode:f.mode,terminal,drawnAnkle:drawn.toArray(),velocity:velocity?.toArray()||null,drawnSoleGap:f.finalGap,fittedSoleGap:f.result.gap,kneeRadians:f.flex};audit.rows.push(row);if(audit.remaining===null&&audit.rows.length>2)audit.rows.shift();if(audit.remaining!==null&&!terminal){audit.remaining--;if(audit.remaining===0){console.log(JSON.stringify({kind:'physical stopped-settle boundary',side:f.side,terminalFrame:audit.terminalFrame,rows:audit.rows}));f.settleAudit=null;}}}
   f.previousDrawn=drawn;
  }
  diagnostics={releaseRequested,settled:releaseRequested&&blend===0,pelvis,supportY,frameOffset,blend,terrainDemand:demand,phase:meta.phase,wanted,baseY:base.y,bodyReferenceShift:prepared?.hipHeight?prepared.hipHeight(meta.phase||0)-nativeHipHeight:0,plan:prepared?{span:prepared.stepSpanHorizontal,maxHorizontalSpeed:prepared.maxHorizontalSpeed,posture:prepared.postureDrop}:null,feet:active.map(f=>({side:f.side,mode:f.mode,poseError:f.poseError,lift:f.lift,gap:f.finalGap,offset:f.target.y-f.nativeAnkle.y,pitchCorrection:0,freedom:f.free?1:0,normal:f.normal.toArray(),floor:f.floor,target:f.target.toArray(),drop:f.drop,kneeDegrees:f.flex*180/Math.PI,samples:f.samples.length,edges:f.edges.length,contact:f.anchor?{part:f.anchor.support.part,material:f.anchor.material.toArray(),world:readRef(f.anchor.support,sample).point.toArray()}:null,swing:f.swing?{height:f.swing.height,peak:f.swing.peakU,nativeHeight:f.swing.nativeHeight,nativePeak:f.swing.nativePeak,arcSpeedBound:f.swing.arcSpeedBound,limiting:f.swing.limiting}:null}))};
  floorOffsetTime=Math.min(.35,floorOffsetTime+Math.max(0,dt));frameOffset=floorOffsetFrom*(1-ease(floorOffsetTime/.35));previousBase=base.clone();return true;
 }
 const preparation=createSupportedPreparation(avatar,{feet,refresh:sample=>{frameBoundaries=sample.boundaries?.()||[];refresh();},soleGap,capture,neutralRotation});
 const firstApproach=createFirstApproachGrounding(avatar,{feet,soleGap,actualPlan,saveLanding});
 apply.installFirstApproach=({packet,clock,owner,meta})=>{
  if(!preparation.active||preparation.diagnostics?.owner!==packet?.owner||preparation.diagnostics?.tick!==42||turnAction||queuedTurn||hasFrame)throw new Error('First approach cannot overwrite a foreign physical owner');
  if(meta.phase!==packet.phase||JSON.stringify(meta.nativeSnapshot())!==JSON.stringify(packet.native))throw new Error('Ready native state changed before atomic first approach install');
  for(const side of['L','R']){const current=feet.find(f=>f.side===side).bone.matrixWorld,held=packet.actualHistory.at(-1).feet[side];if(Math.max(...current.elements.map((v,i)=>Math.abs(v-held.elements[i])))>1e-9)throw new Error('Actual ready foot changed before first approach install');}
  const verdict=firstApproach.admit({packet,clock,owner});if(!verdict.accepted)return verdict;
  for(const f of feet){const held=packet.verifiedLanding[f.side];f.restLanding=held;f.anchor=held.anchor;f.scale=packet.scales[f.side].clone();f.mode='standing';f.actualLocal=Object.fromEntries(['thigh','knee','foot'].map(name=>[name,packet.actualHistory.at(-1).locals[f.side][name].clone()]));f.lastPart=held.part;f.lastMatrix=held.matrix.clone();f.normalRef=makeRef(new THREE.Vector3().setFromMatrixPosition(held.matrix),held.normal,held.part,packet.sample);f.drawnHistory.clear();for(const row of packet.actualHistory)f.drawnHistory.push({time:row.time,matrix:row.feet[f.side],frames:row.frames});}
  blend=blendFrom=blendTo=1;blendTime=.35;hasFrame=true;pelvis=packet.actualHistory.at(-1).pelvis;frameOffset=floorOffsetFrom=0;floorOffsetTime=.35;previousBase=packet.base.clone();previousFloor={at:packet.base.clone(),normal:[0,1,0]};contactTime=packet.actualHistory.at(-1).time;bodyHistory.length=0;for(const row of packet.actualHistory)bodyHistory.push({time:row.time,position:row.hip.clone()});
  return{accepted:true,owner};
 };
 Object.defineProperty(apply,'firstApproachDiagnostics',{get:()=>firstApproach.diagnostics});
 Object.defineProperty(apply,'firstApproachAdmission',{get:()=>firstApproach.admissionAudit});
 apply.beginPreparation=request=>{if(hasFrame||turnAction||queuedTurn||retirementRequested)throw new Error('A foreign or previous physical action cannot be overwritten by preparation');return preparation.begin(request);};
 apply.consumePreparation=(owner,accept)=>preparation.consume(owner,accept);
 Object.defineProperty(apply,'preparationDiagnostics',{get:()=>preparation.diagnostics});
 apply.claim=()=>{if(preparation.active||firstApproach.active)throw new Error('Preparation ownership cannot be replaced by a gait claim');releaseRequested=false;retirementRequested=false;retirementDt=null;retirementFrames=null;return apply;};apply.turn=(dt,intent)=>{if(preparation.active||firstApproach.active)throw new Error('Preparation contacts require explicit action handoff');return requestTurn(dt,intent);};apply.cancelTurn=(owner,options)=>{if(preparation.active||firstApproach.active)throw new Error('A turn cancellation cannot discard preparation contacts');return cancelTurn(owner,options);};apply.turnSettled=owner=>!turnAction||turnAction.owner!==owner&&turnAction.cancelOwner!==owner||['retired','cancelled'].includes(turnAction.stage);apply.reset=()=>{if(preparation.active||firstApproach.active)throw new Error('Owned preparation cannot discard contacts through reset');reset();};apply.release=()=>{if(preparation.active||firstApproach.active)throw new Error('Preparation contacts require acknowledged handoff');retirementRequested=true;retirementDt=lastFrameDt;retirementFrames=Object.fromEntries(Object.entries(lastStaticFrames).map(([part,values])=>[part,[...values]]));return apply;};Object.defineProperty(apply,'settled',{get:()=>releaseRequested&&blend===0});apply.configure=meta=>{if(preparation.active||firstApproach.active)throw new Error('Preparation geometry cannot be reconfigured');quietConfiguration={...meta};gaitPlanner.configure(meta);return apply;};apply.plan=state=>gaitPlanner.plan(state);Object.defineProperty(apply,'diagnostics',{get:()=>diagnostics});Object.defineProperty(apply,'turnDiagnostics',{get:()=>({stage:turnAction?.stage||null,advance:turnAction?.advance||0,resumeTicks:turnAction?.resumeTicks||0,maximumNativeError:turnAction?.maximumNativeError||0,reason:turnAction?.reason||null,retirementRequested,retirementDt,releaseRequested,blend,candidate:turnAction?.candidate?{dt:turnAction.candidate.dt,phase0:turnAction.candidate.phase0,endPhase:turnAction.candidate.endPhase,resumeEndPhase:turnAction.candidate.resumeEndPhase,startYaw:turnAction.candidate.startYaw,targetYaw:turnAction.candidate.targetYaw,duration:turnAction.candidate.duration,preparationOnly:turnAction.candidate.preparationOnly,peak:turnAction.candidate.peak}:null,feet:feet.map(f=>({side:f.side,mode:f.mode,actualOwned:!!f.restLanding?.actualOwned,pendingRestLanding:!!f.pendingRestLanding,restTick:f.settle?.tick??null,targetMatrix:f.result?.matrix?.toArray()||null}))})});return apply;
}
