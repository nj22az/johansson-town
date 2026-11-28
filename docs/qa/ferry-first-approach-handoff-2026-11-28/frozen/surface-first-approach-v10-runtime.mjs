import {copyNativePlain} from './surface-native-plain-copy-v10-runtime.mjs';
import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
import {createNativePreparationForecast,ordinaryFootSamples} from './surface-native-first-approach-v09-runtime.mjs';
import {forecastSolvedLeg} from './surface-native-turn-forecast-v02-runtime.mjs';
import {createC2RestTrajectory} from './surface-contact-history-v02-runtime.mjs';
import {worldStanceRotation} from './surface-stance-basis-v05-runtime.mjs';
import {fitFirstApproachBody,auditFrozenFirstApproachBody} from './surface-first-approach-body-v09-runtime.mjs';
const SIDES=['L','R'],UP=new THREE.Vector3(0,1,0),GUARD=15*Math.PI/180;
const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
const error=(a,b)=>Math.max(...a.elements.map((v,i)=>Math.abs(v-b.elements[i])));
const json=value=>copyNativePlain(value);
const footPosition=matrix=>new THREE.Vector3().setFromMatrixPosition(matrix);
const quaternionError=(a,b)=>{const aa=a.toArray(),bb=b.toArray();return Math.min(Math.max(...aa.map((v,i)=>Math.abs(v-bb[i]))),Math.max(...aa.map((v,i)=>Math.abs(v+bb[i]))));};
const plainNative=frame=>({hipCenter:frame.hipCenter.toArray(),feet:Object.fromEntries(SIDES.map(side=>[side,{hip:frame.feet[side].thigh.position.toArray(),knee:frame.feet[side].knee.position.toArray(),ankle:frame.feet[side].foot.position.toArray(),upperRotation:frame.feet[side].thigh.rotation.toArray(),lowerRotation:frame.feet[side].knee.rotation.toArray(),rotation:frame.feet[side].foot.rotation.toArray()}])),native:json(frame.state)});

/** ONLY the first retained static-shore approach. Preparation, turns and generic cancellation stay separate. */
export function createFirstApproachGrounding(avatar,{feet,soleGap,actualPlan,saveLanding}){
 const {root,bones}=avatar;let action=null,diagnostics=null;
 const footOf=side=>feet.find(f=>f.side===side);
 const authorA=bones.kneeL.position.length(),authorB=bones.footL.position.length(),authorL=angle=>Math.sqrt(authorA*authorA+authorB*authorB+2*authorA*authorB*Math.cos(angle)),authorP40=authorA+authorB-authorL(40*Math.PI/180),bodyBudget={minimum:authorP40,maximum:authorP40+authorL(GUARD)-authorL(40*Math.PI/180),source:'unchanged planner P40 and P40+(L15-L40), authoring cap not anatomy',thigh:authorA,shin:authorB};
 function bodyContext(a){return{clock:a.clock,packet:a.packet,plan:a.plan,natives:a.natives,rawRows:a.clock.rows.map(row=>targets(a,row.tick)),budget:bodyBudget};}
 function bodyAudit(a,detail){return{...detail,nativeFullHorizon:a.natives.map(frame=>frame&&plainNative(frame)),clockRows:a.clock.rows.map(row=>({tick:row.tick,time:row.time,base:row.base.toArray(),selfDistance:row.selfDistance,speed:row.speed,phase:row.phase,moving:row.moving})),note:'all rows are predictions; actual ready contact/history remains separate'};}
 const pose=(foot,matrix,sample)=>{const ankle=new THREE.Vector3(),rotation=new THREE.Quaternion();matrix.decompose(ankle,rotation,new THREE.Vector3());return{matrix:matrix.clone(),ankle,rotation,gap:soleGap(foot,matrix,sample),contacts:[]};};
 function goal(side,row,a){
  const plan=actualPlan(a.plan,UP,a.forward),u=THREE.MathUtils.clamp((row.phase-(side==='L'?Math.PI*.5:Math.PI*1.5))/Math.PI,0,1),stance=plan.stancePose(side,u),mark=plan.landings[side],left=new THREE.Vector3().crossVectors(UP,a.forward),ankle=row.base.clone().addScaledVector(a.forward,mark.offset-stance.ankle[0]-plan.stepSpanHorizontal*u).addScaledVector(left,stance.ankle[2]);ankle.y=row.base.y+stance.ankle[1];
  const rotation=worldStanceRotation(plan,side,a.forward),matrix=new THREE.Matrix4().compose(ankle,rotation,a.packet.scales[side]),gap=soleGap(footOf(side),matrix,a.sample);if(!Number.isFinite(gap)){a.goalFailures??={};a.goalFailures[side]={tick:row.tick,phase:row.phase,matrixBeforeLandingPlacement:matrix.toArray(),gap};return null;}ankle.y-=gap;matrix.setPosition(ankle);
  return{matrix,ankle,rotation,goalHeightPlacementM:-gap};
 }
 function historyFor(rows,side){return{snapshot:()=>rows.map(row=>({time:row.time,matrix:row.feet[side].clone(),frames:Object.fromEntries(Object.entries(row.frames).map(([part,matrix])=>[part,matrix.clone()]))}))};}
 function predictedHeldCurve(startMatrix,endMatrix,duration){
  const start=new THREE.Vector3(),startQ=new THREE.Quaternion(),scale=new THREE.Vector3(),end=new THREE.Vector3(),endQ=new THREE.Quaternion();startMatrix.decompose(start,startQ,scale);endMatrix.decompose(end,endQ,new THREE.Vector3());
  return{duration,derivativeSource:'PREDICTION from a fixed held-frame constraint; actual R history confirmation is mandatory',at(time){const u=THREE.MathUtils.clamp(time/duration,0,1),w=ease(u),ankle=start.clone().lerp(end,w),rotation=startQ.clone().slerp(endQ,w);return{u,ankle,rotation,matrix:new THREE.Matrix4().compose(ankle,rotation,scale)};}};
 }
 function flight(side,start,end,fromTick,toTick,a,actualHistory=null){
  const duration=(toTick-fromTick)*a.clock.dt,sourceRows=actualHistory?.snapshot(),failure={side,fromTick,toTick,duration,startMatrix:start.toArray(),goalMatrix:end.matrix.toArray(),historyKind:actualHistory?'ACTUAL DRAWN':'PREDICTED HELD FRAME',actualHistory:sourceRows?.map(row=>({time:row.time,matrix:row.matrix.toArray(),frames:Object.fromEntries(Object.entries(row.frames).map(([part,matrix])=>[part,matrix.toArray()]))}))};
  const reject=(reason,detail={})=>{a.flightFailures??={};a.flightFailures[side]={...failure,reason,...detail};return null;};
  if(!(duration>0))return reject('nonpositive frozen flight interval');
  const curve=actualHistory?createC2RestTrajectory({history:{snapshot:()=>sourceRows},restMatrix:end.matrix,duration}):predictedHeldCurve(start,end.matrix,duration);if(!curve)return reject('actual-history Hermite construction rejected');
  // Retain the actual authored free interval's clearance magnitude/asymmetric peak, not a guessed high step.
  let height=0,peak=.5;for(let tick=fromTick+1;tick<toTick;tick++){const native=a.natives[tick],matrix=native.feet[side].foot.matrix;let low=Infinity;for(const p of footOf(side).samples)low=Math.min(low,p.clone().applyMatrix4(matrix).y-a.clock.rows[tick].base.y);if(low>height){height=low;peak=(tick-fromTick)/(toTick-fromTick);}}
  failure.nativeHeight=height;failure.chosenNativePeak=peak;failure.curveInitial=curve.initial&&json(curve.initial);
  if(!(height>0))return reject('selected authored free interval has no positive native clearance');
  const bump=u=>u<=peak?ease(u/peak):ease((1-u)/(1-peak)),raw=(tick,lift=height)=>{const t=(tick-fromTick)*a.clock.dt,p=curve.at(t);if(!p)return null;p.ankle.y+=lift*bump(p.u);p.matrix.setPosition(p.ankle);return p;};
  // The ONE planned arc is checked before motion. There is no per-frame fit/reach repair.
  let required=height;for(let tick=fromTick+1;tick<toTick;tick++){const p=raw(tick,0),gap=p&&soleGap(footOf(side),p.matrix,a.sample),b=p&&bump(p.u);if(!Number.isFinite(gap))return reject('base flight has no finite raw support',{tick,rawMatrix:p?.matrix.toArray(),gap});if(gap<0&&b>0)required=Math.max(required,-gap/b);}
  height=required;for(let tick=fromTick;tick<=toTick;tick++){const p=raw(tick),gap=p&&soleGap(footOf(side),p.matrix,a.sample);if(!Number.isFinite(gap)||gap< -1e-9)return reject('planned native/clearance arc rejected',{tick,height,peak,rawMatrix:p?.matrix.toArray(),gap});}
  return{side,fromTick,toTick,duration,curve,actualHistory:!!actualHistory,height,nativeHeight:failure.nativeHeight,preflightClearanceLiftAddedM:height-failure.nativeHeight,peak,raw,goal:end,derivativeSource:curve.derivativeSource};
 }
 function nativeFrames(a,snapshot,fromTick=0){
  const start=a.clock.rows[fromTick],schedule={duration:(a.clock.totalTicks-fromTick)*a.clock.dt,at(time){const row=a.clock.rows[fromTick+Math.round(time/a.clock.dt)];return row&&{...row,yaw:a.yaw};}},forecast=createNativePreparationForecast(avatar,snapshot,{plan:a.plan,meta:snapshot.quiet,base:start.base,currentYaw:a.yaw,schedule,soleSupports:ordinaryFootSamples(avatar)});
  if(!forecast){a.nativeFailure={fromTick,reason:'native forecast constructor refused the declared history',snapshot:json(snapshot)};return false;}
  for(let tick=fromTick+1;tick<=a.clock.totalTicks;tick++){const frame=forecast.step((tick-fromTick)*a.clock.dt,a.clock.dt);if(!frame){a.nativeFailure={fromTick,tick,reason:'native forecast step refused the frozen row',previousPrivateState:tick>fromTick+1?json(a.natives[tick-1].state):json(snapshot)};return false;}a.natives[tick]=frame;}
  return true;
 }
 function targets(a,tick){
  const K=a.clock.firstLanding,N=a.clock.count,result={};
  result.L=tick<=K?pose(footOf('L'),a.flights.L.raw(tick).matrix,a.sample):pose(footOf('L'),a.goals.L.matrix,a.sample);
  result.R=tick<=K?pose(footOf('R'),a.packet.originalR.matrix,a.sample):tick<=N?pose(footOf('R'),a.flights.R.raw(tick).matrix,a.sample):pose(footOf('R'),a.goals.R.matrix,a.sample);
  return{poses:result,free:{L:tick<K,R:tick>K&&tick<N},terminal:{L:tick===K,R:tick===N},launch:{L:tick===1,R:tick===K+1}};
 }
 function coupled(a,tick){
  const native=a.natives[tick],row=a.clock.rows[tick],control=targets(a,tick),drops={},lengths={},rawGap=Object.fromEntries(SIDES.map(side=>[side,control.poses[side].gap]));
  for(const side of SIDES){const f=native.feet[side],hip=f.thigh.position,A=hip.distanceTo(f.knee.position),B=f.knee.position.distanceTo(f.foot.position),length=Math.sqrt(A*A+B*B+2*A*B*Math.cos(GUARD)),p=control.poses[side];lengths[side]=length;if(!Number.isFinite(p.gap)||p.gap< -1e-9)return{accepted:false,reason:'raw first flight needs clearance repair',tick,side,gap:p.gap,control,rawGap};
   const horizontal=Math.hypot(hip.x-p.ankle.x,hip.z-p.ankle.z);drops[side]=horizontal<=length?p.ankle.y+Math.sqrt(length*length-horizontal*horizontal)-hip.y:-Infinity;}
  const nominalWanted=a.plan.hipHeight(row.phase)-(native.hipCenter.y-row.base.y)-a.plan.postureDrop,bodyOffset=a.body.offsets[tick].offset,wanted=nominalWanted+bodyOffset,loadedLimit=Math.min(...SIDES.filter(side=>!control.free[side]).map(side=>drops[side])),pelvis=Math.min(wanted,loadedLimit),solved={};
  if(pelvis!==wanted)return{accepted:false,reason:'frozen body action lost scheduled wanted branch',tick,control,rawGap,nominalWanted,bodyOffset,wanted,loadedLimit,pelvis};
  if(!Number.isFinite(pelvis))return{accepted:false,reason:'no actual loaded support reach',tick,control,rawGap,nominalWanted,bodyOffset,wanted,loadedLimit,pelvis};
  for(const side of SIDES){const frame=native.feet[side],shifted=Object.fromEntries(Object.entries(frame).map(([name,b])=>[name,{...b,position:b.position.clone().add(new THREE.Vector3(0,pelvis,0))}])),p=control.poses[side],distance=shifted.thigh.position.distanceTo(p.ankle),A=shifted.thigh.position.distanceTo(shifted.knee.position),B=shifted.knee.position.distanceTo(shifted.foot.position);
   if(THREE.MathUtils.clamp(distance,Math.abs(A-B)+1e-5,A+B-1e-5)!==distance)return{accepted:false,reason:'first flight would require numerical solve clamp',tick,side,distance,A,B,control,rawGap,nominalWanted,bodyOffset,wanted,loadedLimit,pelvis,solved};
   const result=forecastSolvedLeg(shifted,p.ankle,p.rotation,native.hipsRotation,a.forward);if(!result)return{accepted:false,reason:'first flight would require reach projection',tick,side,distance,guard:lengths[side],control,rawGap,nominalWanted,bodyOffset,wanted,loadedLimit,pelvis,solved};solved[side]=result;}
  const supportY=-Math.min(...SIDES.map(side=>control.poses[side].gap)),hip=native.hipCenter.clone().add(new THREE.Vector3(0,pelvis+supportY,0));
  return{accepted:true,tick,control,rawGap,nominalWanted,bodyOffset,wanted,loadedLimit,pelvis,supportY,hip,solved,lengths};
 }
 function verifyRows(a,fromTick,history){
  let previous=history.at(-1).locals,hipY=history.at(-1).hip.y,priorDy=history.at(-1).hip.y-history.at(-2).hip.y;
  for(let tick=fromTick+1;tick<=a.clock.totalTicks;tick++){const row=coupled(a,tick);a.rows[tick]=row;if(!row.accepted)return row;
   for(const side of SIDES)for(const name of['thigh','knee','foot']){const delta=previous[side][name].angleTo(row.solved[side][name]);if(!(delta<.3&&delta<=.12))return{accepted:false,reason:'unchanged first-flight joint bound',tick,side,name,delta};}
   const dy=row.hip.y-hipY,step=Math.abs(dy-priorDy);if(step>.004626292183486113+1e-5)return{accepted:false,reason:'unchanged first-flight hip bound',tick,step};previous=row.solved;hipY=row.hip.y;priorDy=dy;}
  return{accepted:true};
 }
 function admit({packet,clock,owner}){
  if(action||!owner||typeof owner!=='object'||!packet||packet.actualHistory.length!==3||packet.actualHistory.at(-1).tick!==42||packet.phase!==0||clock?.kind!=='retained-static-shore-first-approach')return{accepted:false,reason:'first approach has no exact supported preparation owner/history'};
  const matrix=packet.parentMatrix?.elements,rootMatrix=root.matrixWorld.elements;if(!matrix||Math.abs(rootMatrix[4])>1e-12||Math.abs(rootMatrix[5]-1)>1e-12||Math.abs(rootMatrix[6])>1e-12||root.scale.x!==1||root.scale.y!==1||root.scale.z!==1||Math.abs(matrix[1])>1e-12||Math.abs(matrix[4])>1e-12||Math.abs(matrix[6])>1e-12||Math.abs(matrix[9])>1e-12||Math.abs(matrix[5]-1)>1e-12||Math.abs(matrix[0]*matrix[0]+matrix[2]*matrix[2]-1)>1e-12||Math.abs(matrix[8]*matrix[8]+matrix[10]*matrix[10]-1)>1e-12||Math.abs(matrix[0]*matrix[8]+matrix[2]*matrix[10])>1e-12||Math.abs(matrix[0]*matrix[10]-matrix[2]*matrix[8]-1)>1e-12)return{accepted:false,reason:'body action declares only upright unit parent/root basis'};
  if(!packet.ordinaryReady||JSON.stringify(packet.ordinaryReady.state)!==JSON.stringify(packet.native))return{accepted:false,reason:'actual-confirmed ordinary ready forecast/private history unavailable'};
  const initial=packet.actualHistory.at(-1);if(initial.base.distanceTo(clock.rows[0].base)>1e-12||packet.forward.distanceTo(clock.axis)>1e-10)return{accepted:false,reason:'first route is not the actual retained straight heading'};
  for(const side of SIDES)if(!packet.verifiedLanding[side]?.actualOwned||error(initial.feet[side],packet.verifiedLanding[side].matrix)>1e-9)return{accepted:false,reason:'consume did not supply actual held contacts',side};
  const a={owner,packet,clock,plan:packet.plan,sample:packet.sample,forward:packet.forward.clone(),yaw:Math.atan2(-packet.forward.x,-packet.forward.z),tick:0,natives:[packet.ordinaryReady],rows:[],flights:{},goals:{},history:[...packet.actualHistory],stage:'initial-admission',originalFullPrediction:null,RActualConfirmation:null,controlsSnapshot:clock.rows.map(row=>({tick:row.tick,time:row.time,base:row.base.toArray(),selfDistance:row.selfDistance,phase:row.phase,moving:row.moving}))};
  diagnostics={owner,stage:'initial-whole-admission',actualPacketHistory:packet.actualHistory.map(exportHistory)};
  if(!nativeFrames(a,packet.native)){diagnostics={...diagnostics,stage:'rejected-initial-native',failure:a.nativeFailure};return{accepted:false,reason:'exact walking native timer/filter forecast unavailable',failure:a.nativeFailure};}
  a.goals.L=goal('L',clock.rows[clock.firstLanding],a);a.goals.R=goal('R',clock.rows[clock.count],a);if(!a.goals.L||!a.goals.R){diagnostics={...diagnostics,stage:'rejected-initial-goal',preflightGoals:exportGoals(a),failure:a.goalFailures};return{accepted:false,reason:'first landing has no finite real support',failure:a.goalFailures};}
  a.flights.L=flight('L',initial.feet.L,a.goals.L,0,clock.firstLanding,a,historyFor(packet.actualHistory,'L'));
  a.flights.R=flight('R',packet.originalR.matrix,a.goals.R,clock.firstLanding,clock.count,a);
  if(!a.flights.L||!a.flights.R){diagnostics={owner,stage:'rejected-first-curve',failure:a.flightFailures,actualPacketHistory:packet.actualHistory.map(exportHistory),preflightGoals:exportGoals(a)};return{accepted:false,reason:'declared C2 first flight has no native/finite-clearance path',failure:a.flightFailures};}
  a.originalCurveAudit=exportCurves(a);a.originalGoalsAudit=exportGoals(a);
  const body=fitFirstApproachBody(bodyContext(a));a.initialBodyAudit=bodyAudit(a,body.audit);if(!body.accepted){diagnostics={owner,stage:'rejected-initial-body-admission',failure:{accepted:false,reason:body.reason},initialAdmissionAttempt:{actualPacketHistory:packet.actualHistory.map(exportHistory),ordinaryReadySource:packet.ordinaryReadySource,goals:exportGoals(a),curves:exportCurves(a),bodyAction:a.initialBodyAudit},scope:'initial WHOLE body prediction; no actual moving/history claim'};return{accepted:false,reason:body.reason,diagnostic:diagnostics};}a.body=body.action;
  const verdict=verifyRows(a,0,packet.actualHistory);if(!verdict.accepted){diagnostics={owner,stage:'rejected-initial-whole-admission',failure:verdict,failedPrediction:a.rows[verdict.tick]&&plainRow(a,a.rows[verdict.tick]),initialAdmissionAttempt:{actualPacketHistory:packet.actualHistory.map(exportHistory),goals:exportGoals(a),curves:exportCurves(a),bodyAction:a.initialBodyAudit,predictedRows:a.rows.map(row=>row&&plainRow(a,row))},scope:'initial WHOLE schedule prediction; no actual R-history claim'};return{...verdict,scope:diagnostics.scope};}
  a.originalFullPrediction=a.rows.map(row=>row&&plainRow(a,row));a.stage='installed-await-first-tick';action=a;diagnostics={owner,stage:a.stage,initialWholeAdmission:true,bodyAction:a.initialBodyAudit,retainedRoute:clock.points.map(p=>p.toArray()),clock:{count:clock.count,firstLanding:clock.firstLanding,totalTicks:clock.totalTicks,dt:clock.dt,phase0:clock.phase0,terminalPhase:clock.terminalPhase,peak:clock.peak,length:clock.length},install:{actualTick:42,actualHistory:packet.actualHistory.map(exportHistory),contacts:Object.fromEntries(SIDES.map(side=>[side,{matrix:packet.verifiedLanding[side].matrix.toArray(),material:packet.verifiedLanding[side].anchor.material.toArray(),support:packet.verifiedLanding[side].anchor.support.world.toArray(),earnedTick:packet.verifiedLanding[side].earnedTick??0}]))},predictionOnlyR:true};
  return{accepted:true,owner,action:a,diagnostic:diagnostics};
 }
 function exportHistory(row){return{time:row.time,tick:row.tick,phase:row.phase,base:row.base.toArray(),parentMatrix:row.parentMatrix.toArray(),hip:row.hip.toArray(),knees:row.knees&&Object.fromEntries(SIDES.map(side=>[side,row.knees[side].toArray()])),native:json(row.native),feet:Object.fromEntries(SIDES.map(side=>[side,row.feet[side].toArray()])),locals:Object.fromEntries(SIDES.map(side=>[side,Object.fromEntries(['thigh','knee','foot'].map(name=>[name,row.locals[side][name].toArray()]))])),frames:Object.fromEntries(Object.entries(row.frames).map(([part,matrix])=>[part,matrix.toArray()]))};}
 function exportGoals(a){return Object.fromEntries(SIDES.map(side=>[side,a.goals[side]?{matrix:a.goals[side].matrix.toArray(),onePreflightGoalHeightPlacementM:a.goals[side].goalHeightPlacementM}:null]));}
 function exportCurves(a){return Object.fromEntries(SIDES.map(side=>[side,{height:a.flights[side].height,nativeHeight:a.flights[side].nativeHeight,preflightClearanceLiftAddedM:a.flights[side].preflightClearanceLiftAddedM,peak:a.flights[side].peak,fromTick:a.flights[side].fromTick,toTick:a.flights[side].toTick,derivativeSource:a.flights[side].derivativeSource,initial:a.flights[side].curve.initial&&json(a.flights[side].curve.initial)}]));}
 function controlsMatch(a){return JSON.stringify(a.controlsSnapshot)===JSON.stringify(a.clock.rows.map(row=>({tick:row.tick,time:row.time,base:row.base.toArray(),selfDistance:row.selfDistance,phase:row.phase,moving:row.moving})));}
 function plainRow(a,row){return{accepted:row.accepted,reason:row.reason,tick:row.tick,side:row.side,distance:row.distance,guard:row.guard,A:row.A,B:row.B,nativeOrdinaryForecast:a.natives[row.tick]&&plainNative(a.natives[row.tick]),body:{expectedHipCenter:row.hip?.toArray(),nominalWanted:row.nominalWanted,bodyOffset:row.bodyOffset,wanted:row.wanted,loadedLimit:row.loadedLimit,pelvis:row.pelvis,supportY:row.supportY},worldSolvedPositionsBeforeFinalSupportY:true,feet:row.control?SIDES.map(side=>({side,free:row.control.free[side],terminal:row.control.terminal[side],launch:row.control.launch[side],rawTargetMatrix:row.control.poses[side].matrix.toArray(),rawGap:row.rawGap[side],fittedRepairM:0,reachProjectionM:0,solveClampM:0})):null,solved:row.solved&&Object.fromEntries(Object.entries(row.solved).map(([side,leg])=>[side,{locals:Object.fromEntries(['thigh','knee','foot'].map(name=>[name,leg[name].toArray()])),hip:leg.hipPosition.toArray(),knee:leg.kneePosition.toArray(),ankle:leg.anklePosition.toArray(),reachSlack:leg.reachSlack,flex:leg.flex}]))};}
 function poses(meta,sample,base){
  const a=action;if(!a)return null;const tick=a.tick+1,row=a.rows[tick],clock=a.clock.rows[tick];if(!row||!clock||meta.dt!==a.clock.dt||sample!==a.sample||meta.plan!==a.plan)throw new Error('First approach changed its bounded owner/clock');
  diagnostics={...diagnostics,uncommittedActualTick:plainRow(a,row)};
  for(const [part,matrix]of Object.entries(a.packet.actualHistory.at(-1).frames)){const current=sample.supportFrame?.(part);if(!current||error(current,matrix)>1e-12)throw new Error('First approach changed its admitted static ferry support frames');}
  if(Math.abs(meta.phase-clock.phase)>1e-10||base.distanceTo(clock.base)>1e-9||Math.abs(meta.speed*meta.dt-clock.selfDistance)>1e-12||JSON.stringify(meta.nativeSnapshot())!==JSON.stringify(a.natives[tick].state))throw new Error('Actual first approach root/phase/native history differs from admitted schedule');
  for(const i of[0,1,2,4,5,6,8,9,10])if(Math.abs(root.parent.matrixWorld.elements[i]-a.packet.parentMatrix.elements[i])>1e-12)throw new Error('First approach changed its declared body heading or scale');
  let nativeError=new THREE.Vector3().setFromMatrixPosition(bones.hips.matrixWorld).distanceTo(a.natives[tick].hipCenter);for(const side of SIDES){const f=footOf(side),predicted=a.natives[tick].feet[side];nativeError=Math.max(nativeError,f.nativeHip.distanceTo(predicted.thigh.position),f.nativeKnee.distanceTo(predicted.knee.position),f.nativeAnkle.distanceTo(predicted.foot.position));if(f.nativeRotation.angleTo(predicted.foot.rotation)>1e-7)throw new Error('First approach ordinary foot rotation forecast differs');}if(nativeError>1e-9)throw new Error('First approach ordinary absolute projection forecast differs '+nativeError);
  diagnostics.nativeMaximumPositionError=nativeError;
  if(tick>a.clock.firstLanding&&!a.RActualConfirmation)throw new Error('R cannot launch without actual held-history confirmation');
  for(const side of SIDES)if(row.control.launch[side]){const f=footOf(side);f.restLanding=null;f.swing=f.settle=null;}
  return Object.fromEntries(SIDES.map(side=>[side,{pose:row.control.poses[side],free:row.control.free[side],terminal:row.control.terminal[side],ordinary:true}]));
 }
 function completeFrame({meta,base,sample,bodyHistory}){
  const a=action;if(!a)return;const tick=a.tick+1,row=a.rows[tick],actualHip=new THREE.Vector3().setFromMatrixPosition(bones.hips.matrixWorld),actual={time:meta.nativeSnapshot().time,tick,phase:meta.phase,base:base.clone(),parentMatrix:root.parent.matrixWorld.clone(),hip:actualHip,knees:{},locals:{},feet:{},frames:{},native:json(meta.nativeSnapshot())};
  for(const part of['ship','gangway','ramp','flap']){const matrix=sample.supportFrame?.(part);if(matrix)actual.frames[part]=matrix.clone();}
  for(const side of SIDES){const f=footOf(side);actual.feet[side]=f.bone.matrixWorld.clone();actual.knees[side]=new THREE.Vector3().setFromMatrixPosition(f.lower.matrixWorld);actual.locals[side]={thigh:f.upper.quaternion.clone(),knee:f.lower.quaternion.clone(),foot:f.bone.quaternion.clone()};}
  diagnostics={...diagnostics,actualConformanceAttempt:{tick,actual:exportHistory(actual),predicted:plainRow(a,row)}};
  for(const side of SIDES){const f=footOf(side),matrix=actual.feet[side],gap=soleGap(f,matrix,sample);if(error(matrix,row.control.poses[side].matrix)>1e-9||gap< -1e-9)throw new Error('Actual first-flight raw contact differs from admitted target');
   for(const name of['thigh','knee','foot'])if(quaternionError(actual.locals[side][name],row.solved[side][name])>1e-9)throw new Error('Actual first-flight local joint differs from admitted two-link pole/twist '+side+' '+name);
   const expectedKnee=row.solved[side].kneePosition.clone();expectedKnee.y+=row.supportY;if(actual.knees[side].distanceTo(expectedKnee)>1e-9)throw new Error('Actual first-flight world knee differs after final supportY '+side);
   if(row.control.terminal[side]){if(Math.abs(gap)>1e-8)throw new Error('Actual first landing did not earn contact');const contacts=[];soleGap(f,matrix,sample,contacts);f.restLanding=saveLanding(f,{matrix,contacts},sample,true);if(!f.restLanding)throw new Error('Actual first landing has no real material');f.anchor=f.restLanding.anchor;}}
  if(actualHip.distanceTo(row.hip)>1e-9)throw new Error('Actual first-flight coupled body differs from admitted body');if(bodyHistory.at(-1)?.position.distanceTo(actualHip)>1e-9)throw new Error('Existing actual body history was not continued');a.tick=tick;a.history.push(actual);if(a.history.length>3)a.history.shift();
  if(tick===a.clock.firstLanding){
   const held=packetHeldError(a);if(held>1e-9)throw new Error('R actual history was not the original held frame');
   const attempt={tick,actualHeldRows:a.history.map(exportHistory),maximumOriginalRFrameError:held,stage:'actual-history-remainder-admission',routePhaseTimingUnchanged:controlsMatch(a)};
   diagnostics={...diagnostics,RActualHistoryAttempt:attempt};if(!attempt.routePhaseTimingUnchanged)throw new Error('Actual R launch changed the frozen route/phase/timing');
   a.goals.L={...a.goals.L,matrix:actual.feet.L.clone(),ankle:footPosition(actual.feet.L),rotation:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(actual.feet.L))};
   if(!nativeFrames(a,actual.native,tick)){attempt.stage='rejected-native-replay';throw new Error('Actual R launch native history cannot replay frozen remainder');}
   a.flights.R=flight('R',actual.feet.R,a.goals.R,tick,a.clock.count,a,historyFor(a.history,'R'));if(!a.flights.R){attempt.stage='rejected-actual-curve';attempt.curveFailure=a.flightFailures?.R;throw new Error('Actual R launch has no C2 supported path');}
   attempt.curveInitial=json(a.flights.R.curve.initial);attempt.derivativeSource=a.flights.R.derivativeSource;attempt.curve={height:a.flights.R.height,nativeHeight:a.flights.R.nativeHeight,preflightClearanceLiftAddedM:a.flights.R.preflightClearanceLiftAddedM,peak:a.flights.R.peak,fromTick:a.flights.R.fromTick,toTick:a.flights.R.toTick};
   const frozenBody=auditFrozenFirstApproachBody({...bodyContext(a),fromTick:tick},a.body);attempt.frozenBodyAction=bodyAudit(a,frozenBody);if(!frozenBody.accepted){attempt.stage='rejected-frozen-body-remainder';throw new Error('Actual contacts/native history refused frozen body action');}
   const verdict=verifyRows(a,tick,a.history);if(!verdict.accepted){attempt.stage='rejected-frozen-remainder';attempt.failure=verdict;attempt.failedStoredPrediction=a.rows[verdict.tick]&&plainRow(a,a.rows[verdict.tick]);throw new Error('Actual R history failed unchanged remaining admission '+JSON.stringify(verdict));}
   a.confirmedRemainingPrediction=a.rows.slice(tick+1).map(row=>plainRow(a,row));
   a.RActualConfirmation={...attempt,stage:'accepted',remainingScheduleUnchanged:true,rawMatricesBitIdentityClaim:false};
  }
  if(tick===a.clock.count){
   const attempt={tick,actualRows:a.history.map(exportHistory),stage:'actual-terminal-supported-tail-admission',routePhaseTimingUnchanged:controlsMatch(a)};
   diagnostics={...diagnostics,terminalContactAttempt:attempt};if(!attempt.routePhaseTimingUnchanged)throw new Error('Actual terminal contact changed the fixed stopped schedule');
   // Hold the real R frame/material earned THIS frame, exactly as for L at K.
   a.goals.R={...a.goals.R,matrix:actual.feet.R.clone(),ankle:footPosition(actual.feet.R),rotation:new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().extractRotation(actual.feet.R))};
   if(!nativeFrames(a,actual.native,tick)){attempt.stage='rejected-terminal-native-replay';throw new Error('Actual terminal native history cannot replay fixed stopped tail');}
   const frozenBody=auditFrozenFirstApproachBody({...bodyContext(a),fromTick:tick},a.body);attempt.frozenBodyAction=bodyAudit(a,frozenBody);if(!frozenBody.accepted){attempt.stage='rejected-frozen-body-remainder';throw new Error('Actual contacts/native history refused frozen body action');}
   const verdict=verifyRows(a,tick,a.history);if(!verdict.accepted){attempt.stage='rejected-terminal-stopped-tail';attempt.failure=verdict;attempt.failedStoredPrediction=a.rows[verdict.tick]&&plainRow(a,a.rows[verdict.tick]);throw new Error('Actual terminal contacts failed fixed stopped-tail admission '+JSON.stringify(verdict));}
   a.confirmedStoppedTailPrediction=a.rows.slice(tick+1).map(row=>plainRow(a,row));a.terminalContactConfirmation={...attempt,stage:'accepted',actualRMaterial:footOf('R').restLanding.anchor.material.toArray(),actualRSupport:footOf('R').restLanding.anchor.support.world.toArray(),actualRMatrix:actual.feet.R.toArray()};
  }
  a.stage=tick===a.clock.totalTicks?'approach-supported':tick>a.clock.count?'actual-queue-supported-tail':'first-approach';
  diagnostics={...diagnostics,...plainRow(a,row),owner:a.owner,stage:a.stage,actual:exportHistory(actual),RActualConfirmation:a.RActualConfirmation,terminalContactConfirmation:a.terminalContactConfirmation,predictionOnlyR:!a.RActualConfirmation,actualQueue:tick>=a.clock.count,stoppedTail:Math.max(0,tick-a.clock.count),approachCompleteReadyForNextAction:tick===a.clock.totalTicks,wholeFerryDone:false};
 }
 function packetHeldError(a){return Math.max(...a.history.map(row=>error(row.feet.R,a.packet.originalR.matrix)));}
 return{admit,poses,completeFrame,bodyOffset(){if(!action||!action.body.offsets[action.tick+1])throw new Error('No frozen next owned body offset');return action.body.offsets[action.tick+1].offset;},get active(){return!!action;},get state(){return action;},get diagnostics(){return diagnostics;},get admissionAudit(){return action?{kind:'initial, actual-R-history and actual-terminal stopped-tail predictions are distinct',preflightGoals:action.originalGoalsAudit,initialCurves:action.originalCurveAudit,initialBodyAction:action.initialBodyAudit,initialWholePrediction:action.originalFullPrediction,actualRHistoryAttempt:diagnostics?.RActualHistoryAttempt,actualRConfirmation:action.RActualConfirmation,actualHistoryRegeneratedRemainingPrediction:action.confirmedRemainingPrediction||null,actualTerminalContactAttempt:diagnostics?.terminalContactAttempt,actualTerminalConfirmation:action.terminalContactConfirmation,actualTerminalRegeneratedStoppedPrediction:action.confirmedStoppedTailPrediction||null,routePhaseTimingUnchanged:controlsMatch(action)}:diagnostics;}};
}
