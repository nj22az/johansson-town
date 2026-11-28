import * as THREE from '../../vendor/three.module.js';
const SIDES=['L','R'];
/** Pure virtual FK for the unchanged standing walk. All output is in an upright canonical entity frame facing -X.
 * The ordinary scalar sole projection cancels the hips' common vertical bounce, so its exact grounded result needs
 * the real rigid shoe minimum, not a copied body-height curve. Actual bones and animator state are never mutated. */
export function createNativeWalkTemplate(avatar,{fromPose=false}={}){
 const point=new THREE.Vector3(),q=new THREE.Quaternion(),local=new THREE.Matrix4(),hipMatrix=new THREE.Matrix4(),hipPosition=avatar.bones.hips.position.clone();hipPosition.y=avatar.measure.hipY;
 const rootMatrix=new THREE.Matrix4().makeRotationY(Math.PI/2).multiply(new THREE.Matrix4().compose(new THREE.Vector3(),new THREE.Quaternion().setFromEuler(new THREE.Euler(0,avatar.root.rotation.y,0)),avatar.root.scale));
 const angles=bone=>fromPose?new THREE.Vector3(bone.rotation.x,bone.rotation.y,bone.rotation.z):new THREE.Vector3(),current={hips:angles(avatar.bones.hips)},feet=SIDES.map(side=>({side,locals:[],upper:avatar.bones['thigh'+side],lower:avatar.bones['knee'+side],foot:avatar.bones['foot'+side],matrix:new THREE.Matrix4()}));
 for(const f of feet){for(const name of['thigh','knee','foot'])current[name+f.side]=angles(avatar.bones[name+f.side]);const seen=new Set();for(const mesh of avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline'))){const{position,skinIndex,skinWeight}=mesh.geometry.attributes,index=mesh.skeleton.bones.indexOf(f.foot);if(index<0)continue;for(let i=0;i<position.count;i++){if(skinIndex.getX(i)!==index||skinWeight.getX(i)<.999)continue;point.fromBufferAttribute(position,i).applyMatrix4(mesh.bindMatrix).applyMatrix4(mesh.skeleton.boneInverses[index]);const key=point.toArray().map(v=>v.toFixed(6)).join('/');if(!seen.has(key)){seen.add(key);f.locals.push(point.clone());}}}}
 function step(meta){
  const {phase,stepSize:A,legLift,swagger,sway,toe}=meta,k=1-Math.exp(-(meta.dt||1/60)*(meta.filterRate||14)),sine=Math.sin(phase),knee=Math.sin(phase-.9);
  current.hips.lerp(new THREE.Vector3(0,sine*.14*swagger,sine*sway),k);hipMatrix.copy(rootMatrix).multiply(local.compose(hipPosition,q.setFromEuler(new THREE.Euler(...current.hips.toArray())),avatar.bones.hips.scale));
  let minimum=Infinity;
  for(const f of feet){const sign=f.side==='L'?1:-1;current['thigh'+f.side].lerp(new THREE.Vector3(-sign*sine*A,sign*toe,0),k);current['knee'+f.side].lerp(new THREE.Vector3((Math.max(0,sign*knee)*A*1.5+.05)*legLift,0,0),k);current['foot'+f.side].lerp(new THREE.Vector3(sign*sine*A*.3,0,0),k);
   f.matrix.copy(hipMatrix);for(const[name,bone]of[['thigh',f.upper],['knee',f.lower],['foot',f.foot]]){f.matrix.multiply(local.compose(bone.position,q.setFromEuler(new THREE.Euler(...current[name+f.side].toArray())),bone.scale));if(name==='thigh')f.legHip=new THREE.Vector3().setFromMatrixPosition(f.matrix);}
   for(const p of f.locals){point.copy(p).applyMatrix4(f.matrix);minimum=Math.min(minimum,point.y);}
  }
  const hip=new THREE.Vector3().setFromMatrixPosition(hipMatrix);hip.y-=minimum;
  return Object.fromEntries(feet.map(f=>{const ankle=new THREE.Vector3(),rotation=new THREE.Quaternion(),scale=new THREE.Vector3();f.matrix.decompose(ankle,rotation,scale);ankle.y-=minimum;const legHip=f.legHip.clone();legHip.y-=minimum;return[f.side,{hip:hip.clone(),legHip,ankle,rotation,scale,matrix:f.matrix.clone().setPosition(ankle),locals:f.locals}];}));
 }
 return{step};
}

const STANCE_SAMPLES=120,TAU=Math.PI*2,GUARD=15*Math.PI/180,PREFERRED=40*Math.PI/180;
const mix=(a,b,t)=>a.clone().lerp(b,t);
/** A cached, purely geometric gait plan. The real animator supplies its exact nominal walking configuration.
 * Planning planes bound reach only; actual shoe support still comes from the caller's finite solid sampler. */
export function createSurfaceGaitPlanner(avatar){
 let configuration=null,signature='',template=null,generation=0;const plans=new Map();
 const meshKey=()=>avatar.root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline')).map(o=>o.uuid).join('/');
 function configure(meta){
  for(const key of['nominalStepSize','nominalPhaseRate','legLift','toe','sway','swagger','filterRate'])if(!Number.isFinite(meta?.[key]))throw new TypeError('Surface gait configuration needs finite '+key);
  if(meta.nominalStepSize<=0||meta.nominalPhaseRate<=0||meta.filterRate<=0)throw new RangeError('Surface gait requires a positive walking cadence, size and filter');
  const next={...meta};if(JSON.stringify(next)!==JSON.stringify(configuration)){configuration=next;signature='';template=null;plans.clear();}return api;
 }
 function prepare(){
  if(!configuration)return false;const key=meshKey();if(template&&key===signature)return true;signature=key;plans.clear();
  const native=createNativeWalkTemplate(avatar),dt=1/60,rate=configuration.nominalPhaseRate,feet=SIDES.map((side,i)=>({side,start:Math.PI*(i?3.5:2.5),poses:[]}));let phase=0;
  while(phase<Math.PI*4.6){phase+=rate*dt;const frame=native.step({...configuration,phase,stepSize:configuration.nominalStepSize,dt});for(const f of feet)if(phase>=f.start-rate*dt*2&&phase<=f.start+Math.PI+rate*dt*2)f.poses.push({phase,...frame[f.side]});}
  for(const f of feet){const poses=[];for(let i=0;i<=STANCE_SAMPLES;i++){const phase=f.start+Math.PI*i/STANCE_SAMPLES,index=f.poses.findIndex(p=>p.phase>=phase),right=f.poses[index],left=f.poses[Math.max(0,index-1)],weight=left===right?0:(phase-left.phase)/(right.phase-left.phase);poses.push({u:i/STANCE_SAMPLES,phase,hip:mix(left.legHip,right.legHip,weight),nativeAnkle:mix(left.ankle,right.ankle,weight),rotation:left.rotation.clone().slerp(right.rotation,weight),scale:left.scale.clone(),locals:left.locals});}f.poses=poses;}
  const a=avatar.bones.kneeL.position.length(),b=avatar.bones.footL.position.length(),length=angle=>Math.sqrt(a*a+b*b+2*a*b*Math.cos(angle));
  template={feet,thigh:a,shin:b,guard:length(GUARD),posture:a+b-length(PREFERRED)};generation++;return true;
 }
 function rolling(normal){
  const terrain=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),normal),g=normal.x/normal.y,h=normal.z/normal.y,point=new THREE.Vector3();
  return template.feet.map(f=>{let contact=null;const poses=[];for(const p of f.poses){const rotation=p.rotation.clone().premultiply(terrain);let ankle=contact?contact.world.clone().sub(contact.local.clone().multiply(p.scale).applyQuaternion(rotation)):new THREE.Vector3(p.nativeAnkle.x,0,p.nativeAnkle.z),low=Infinity,lowest=null;
    for(const local of p.locals){point.copy(local).multiply(p.scale).applyQuaternion(rotation).add(ankle);const gap=point.y+g*point.x+h*point.z;if(gap<low){low=gap;lowest=local;}}
    ankle.y-=low;contact={local:lowest.clone(),world:lowest.clone().multiply(p.scale).applyQuaternion(rotation).add(ankle)};poses.push({...p,ankle});}
   return{side:f.side,poses};});
 }
 function constraintsFor(normal){
  const g=normal.x/normal.y,feet=rolling(normal),sides=[];let minimum=0,maximum=Infinity;
  for(const f of feet){const constraints=[];let meanU=0,meanB=0;for(const p of f.poses){const x=p.ankle.x-p.hip.x,y=p.ankle.y-p.hip.y+template.posture,z=p.ankle.z-p.hip.z,aa=1+g*g,bb=2*(x-g*y),cc=x*x+y*y+z*z-template.guard*template.guard,discriminant=bb*bb-4*aa*cc;
    if(discriminant<0)return null;constraints.push({u:p.u,min:(-bb-Math.sqrt(discriminant))/(2*aa),max:(-bb+Math.sqrt(discriminant))/(2*aa)});meanU+=p.u;meanB+=p.nativeAnkle.x-p.ankle.x;}
   meanU/=f.poses.length;meanB/=f.poses.length;let covariance=0,variance=0;for(const p of f.poses){const du=p.u-meanU;covariance+=du*(p.nativeAnkle.x-p.ankle.x-meanB);variance+=du*du;}
   for(const a of constraints)for(const b of constraints){const du=a.u-b.u;if(du>1e-12)maximum=Math.min(maximum,(a.max-b.min)/du);else if(du< -1e-12)minimum=Math.max(minimum,(a.max-b.min)/du);else if(a.max<b.min-1e-10)return null;}
   sides.push({side:f.side,poses:f.poses,constraints,meanU,meanB,covariance,variance});
  }
  return maximum>=minimum&&maximum>0?{normal,g,minimum,maximum,sides,preferred:sides.reduce((sum,f)=>sum+f.covariance,0)/sides.reduce((sum,f)=>sum+f.variance,0)}:null;
 }
 function plan({normal=[0,1,0],forward=[0,0,-1],stepSpanHorizontal=null}={}){
  if(!prepare())return null;const n=new THREE.Vector3(...normal).normalize(),f=new THREE.Vector3(...forward);f.y=0;if(n.y<=.15||f.lengthSq()<1e-10)return null;f.normalize();const left=new THREE.Vector3().crossVectors(new THREE.Vector3(0,1,0),f),canonical=new THREE.Vector3(-n.dot(f),n.y,n.dot(left)).normalize(),key=canonical.toArray().map(v=>v.toFixed(12)).join('/')+'/'+stepSpanHorizontal;if(plans.has(key))return plans.get(key);
  const flat=constraintsFor(new THREE.Vector3(0,1,0)),tilted=canonical.y>1-1e-12?flat:constraintsFor(canonical);if(!flat||!tilted)return null;
  const minimum=Math.max(flat.minimum,tilted.minimum),ceiling=Math.min(flat.maximum,tilted.maximum),preferred=Math.min(flat.preferred,tilted.preferred);if(ceiling<minimum||ceiling<=0)return null;
  if(stepSpanHorizontal!==null&&(!Number.isFinite(stepSpanHorizontal)||stepSpanHorizontal<minimum-1e-9||stepSpanHorizontal>ceiling+1e-9))return null;
  const span=stepSpanHorizontal??THREE.MathUtils.clamp(preferred,minimum,ceiling),landings={};for(const side of tilted.sides){const low=Math.max(...side.constraints.map(c=>span*c.u-c.max)),high=Math.min(...side.constraints.map(c=>span*c.u-c.min));if(low>high+1e-9)return null;const offset=(low+high)*.5,first=side.poses[0];landings[side.side]=Object.freeze({offset,ankleForward:offset-first.ankle.x,ankleLateral:first.ankle.z,ankleHeight:first.ankle.y+tilted.g*offset,offsetMinimum:low,offsetMaximum:high});}
  const result={stepSpanHorizontal:span,reachCeilingHorizontal:ceiling,preferredSpanHorizontal:preferred,nominalPhaseRate:configuration.nominalPhaseRate,maxHorizontalSpeed:span*configuration.nominalPhaseRate/Math.PI,postureDrop:template.posture,landings:Object.freeze(landings),normal:Object.freeze(canonical.toArray()),generation};
  Object.defineProperty(result,'stancePose',{value:(side,u)=>{const poses=tilted.sides.find(f=>f.side===side)?.poses;if(!poses)return null;const at=THREE.MathUtils.clamp(u,0,1)*STANCE_SAMPLES,index=Math.min(STANCE_SAMPLES-1,Math.floor(at)),weight=at-index,a=poses[index],b=poses[index+1];return{ankle:mix(a.ankle,b.ankle,weight).toArray(),rotation:a.rotation.clone().slerp(b.rotation,weight).toArray(),phase:THREE.MathUtils.lerp(a.phase,b.phase,weight)};}});
  Object.freeze(result);
  if(plans.size>=8)plans.delete(plans.keys().next().value);plans.set(key,result);return result;
 }
 const api={configure,plan};return api;
}
