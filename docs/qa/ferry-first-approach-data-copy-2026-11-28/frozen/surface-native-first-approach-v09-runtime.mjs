import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
const NAMES=['hips','thighL','kneeL','footL','thighR','kneeR','footR'];
const smooth=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*(3-2*x);};
const follow=(x,v,goal,omega,dt)=>{const k=omega*dt,e=1/(1+k+.48*k*k+.235*k*k*k),c=x-goal,u=(v+omega*c)*dt;return[goal+(c+u)*e,(v-omega*u)*e];};
const vector=v=>new THREE.Vector3(...v);

// Pure companion to the real ordinary quiet WALK targets, .32s mode fade, 12/s size filter and 14/s joint filter.
// It requires a snapshot of the real private histories; reading IK-modified bones as filtered state is forbidden.
export function createNativePreparationForecast(avatar,snapshot,{plan,meta,base,currentYaw,schedule,soleSupports}){
 if(!Array.isArray(soleSupports)||!soleSupports.length)return null;
 if(!snapshot||snapshot.version!==1||snapshot.tic||snapshot.nonQuiet||!(snapshot.ticIn>schedule.duration))return null;
 if(!NAMES.every(name=>snapshot.current?.[name]?.length===3&&snapshot.baseNow?.[name]?.length===3&&snapshot.fadeFrom?.[name]?.length===3))return null;
 const current=Object.fromEntries(NAMES.map(n=>[n,vector(snapshot.current[n])])),baseNow=Object.fromEntries(NAMES.map(n=>[n,vector(snapshot.baseNow[n])])),fadeFrom=Object.fromEntries(NAMES.map(n=>[n,vector(snapshot.fadeFrom[n])])),rootPosition=new THREE.Vector3(),rootRotation=new THREE.Quaternion(),rootScale=new THREE.Vector3();avatar.root.matrixWorld.decompose(rootPosition,rootRotation,rootScale);
 const positions=Object.fromEntries(NAMES.map(n=>[n,avatar.bones[n].position.clone()])),scales=Object.fromEntries(NAMES.map(n=>[n,avatar.bones[n].scale.clone()]));
 let mode=snapshot.mode,fadeT=snapshot.fadeT,cut=snapshot.cut,size=snapshot.stepSize,velocity=snapshot.stepSizeV,time=0,nativeTime=snapshot.time,ticIn=snapshot.ticIn;
 function step(nextTime,frameDt=nextTime-time){
  const dt=frameDt;if(!(dt>0)||nextTime<=time)return null;nativeTime+=dt;const at=schedule.at(nextTime);if(!at)return null;const phase=at.phase,sine=Math.sin(phase),walking=at.moving!==false,now=walking?'walk':'stand',absoluteTime=nativeTime,target={hips:walking?new THREE.Vector3(0,sine*.14*meta.swagger,sine*meta.sway):new THREE.Vector3(0,0,Math.sin(absoluteTime*.45)*.035)};
  if(walking){[size,velocity]=follow(size,velocity,plan.nominalStepSize,12,dt);ticIn-=dt;if(ticIn<=0)return null;}else size=velocity=0;
  for(const side of['L','R']){const sign=side==='L'?1:-1;target['thigh'+side]=walking?new THREE.Vector3(-sign*sine*size,sign*meta.toe,0):new THREE.Vector3(0,0,-Math.sin(absoluteTime*.45)*.03);target['knee'+side]=walking?new THREE.Vector3((Math.max(0,Math.sin(side==='L'?phase-.9:phase+Math.PI-.9))*size*1.5+.05)*meta.legLift,0,0):new THREE.Vector3();target['foot'+side]=walking?new THREE.Vector3(sign*sine*size*.3,0,0):new THREE.Vector3();}
  if((cut||mode!==null&&mode!==now)&&mode!=='ride'&&mode!==null){for(const name of NAMES)fadeFrom[name].copy(baseNow[name]);fadeT=0;}cut=false;mode=now;
  if(fadeT<1){fadeT=Math.min(1,fadeT+dt/.32);const w=smooth(fadeT);for(const name of NAMES){const raw=target[name].clone();target[name].copy(fadeFrom[name]).lerp(raw,w);}}
  // Do not alias the raw target while applying the fade.
  const alpha=1-Math.exp(-14*dt);for(const name of NAMES){baseNow[name].set(Math.fround(target[name].x),Math.fround(target[name].y),Math.fround(target[name].z));current[name].lerp(target[name],alpha);}
  const activeBase=at.base||base,futurePosition=rootPosition.clone().add(activeBase.clone().sub(base)),futureRotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),at.yaw-currentYaw).multiply(rootRotation),rootMatrix=new THREE.Matrix4().compose(futurePosition,futureRotation,rootScale),hipsMatrix=rootMatrix.clone().multiply(new THREE.Matrix4().compose(positions.hips,new THREE.Quaternion().setFromEuler(new THREE.Euler(...current.hips.toArray())),scales.hips)),middle=new THREE.Vector3().setFromMatrixPosition(hipsMatrix);
  // Ordinary standing grounding is a rigid-sole projection, NOT the full prepared hip reference.
  // The declared upright fixture makes raw rootY/hipsY translations cancel under this exact min.
  const rise=0;
  const feet={};for(const side of['L','R']){let matrix=hipsMatrix.clone();const bones={};for(const name of['thigh','knee','foot']){const id=name+side;matrix.multiply(new THREE.Matrix4().compose(positions[id],new THREE.Quaternion().setFromEuler(new THREE.Euler(...current[id].toArray())),scales[id]));const position=new THREE.Vector3(),rotation=new THREE.Quaternion();matrix.decompose(position,rotation,new THREE.Vector3());bones[name]={position,rotation,matrix:matrix.clone()};}feet[side]=bones;}
  let lowest=Infinity;
  for(const support of soleSupports){const matrix=feet[support.side].foot.matrix;for(const point of support.samples)lowest=Math.min(lowest,point.clone().applyMatrix4(matrix).y);}
  if(!Number.isFinite(lowest))return null;
  const ordinaryProjection=activeBase.y-lowest;hipsMatrix.elements[13]+=ordinaryProjection;
  for(const side of['L','R'])for(const bone of Object.values(feet[side])){bone.position.y+=ordinaryProjection;bone.matrix.elements[13]+=ordinaryProjection;}
  const hipsRotation=new THREE.Quaternion();hipsMatrix.decompose(new THREE.Vector3(),hipsRotation,new THREE.Vector3());time=nextTime;
  return{time,phase,yaw:at.yaw,ordinaryProjection,stepSize:size,stepSizeV:velocity,hipsRotation,hipCenter:new THREE.Vector3().setFromMatrixPosition(hipsMatrix),feet,current:Object.fromEntries(NAMES.map(n=>[n,current[n].toArray()])),mode,fadeT,state:{...snapshot,time:nativeTime,ticIn,current:Object.fromEntries(NAMES.map(n=>[n,current[n].toArray()])),baseNow:Object.fromEntries(NAMES.map(n=>[n,baseNow[n].toArray()])),fadeFrom:Object.fromEntries(NAMES.map(n=>[n,fadeFrom[n].toArray()])),mode,fadeT,cut,stepSize:size,stepSizeV:velocity}};
 }
 return{step};
}

/** Copy the ordinary grounder's actual rigid-support extraction semantics without reading animated skin. */
export function ordinaryFootSamples(avatar){
 const result=[],seen=new Set(),point=new THREE.Vector3();
 for(const mesh of avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible)){
  const g=mesh.geometry;if(seen.has(g))continue;seen.add(g);
  const {position,skinIndex,skinWeight}=g.attributes;if(!skinIndex||!skinWeight)continue;
  for(const side of['L','R']){const index=mesh.skeleton.bones.indexOf(avatar.bones['foot'+side]),samples=[],unique=new Set();
   for(let i=0;i<position.count;i++){if(skinIndex.getX(i)!==index||skinWeight.getX(i)<.999)continue;
    point.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[index]);
    const id=point.toArray().map(v=>v.toFixed(6)).join('/');if(unique.has(id))continue;unique.add(id);samples.push(point.clone());}
   if(samples.length)result.push({side,samples});
  }
 }
 return result;
}
