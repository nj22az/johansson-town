import * as THREE from '../../vendor/three.module.js';
import {createSurfaceGaitPlanner} from './surface-gait-plan.js';

const UP=new THREE.Vector3(0,1,0),SIDES=['L','R'],PREFERRED_KNEE=40*Math.PI/180,REACH_KNEE=15*Math.PI/180;

/** Optional contact overlay for the ordinary gait. The entity/capsule stays upright; only its visual pelvis and legs
 * adapt to the floor. Shoe support comes from the actual rigidly skinned visible geometry, refreshed with the outfit.
 * No sampler (or a seated/riding/airborne body) is a strict no-op. The normal gait still owns phase, swing and toe style.
 *
 * After animate.js has applied its ordinary scalar foot grounding, call `surfaceFeet(dt,state)` once. The optional
 * state.groundSample(worldX,worldZ,worldY) returns {y,normal:[x,y,z],floor?} or null; its prepare() runs once per frame.
 */
export function createSurfaceFootGrounder(avatar){
 const {root,bones}=avatar,feet=SIDES.map(side=>({side,bone:bones['foot'+side],upper:bones['thigh'+side],lower:bones['knee'+side],samples:[],normal:null}));
 const gaitPlanner=createSurfaceGaitPlanner(avatar);
 const point=new THREE.Vector3(),base=new THREE.Vector3(),up=new THREE.Vector3();
 const turn=new THREE.Quaternion(),parentQ=new THREE.Quaternion();
 let signature='',pelvis=0,diagnostics=null,previousFloor=null,blend=0,blendFrom=0,blendTo=0,blendTime=0,hasFrame=false,frameOffset=0,frameBoundaries=[],gaitPrevious=null,gaitStarts={L:null,R:null};
 function refresh(){
  const meshes=root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.name.includes('outline'));
  const key=meshes.map(o=>o.uuid).join('/');if(key===signature)return;signature=key;
  for(const foot of feet){foot.samples=[];foot.edges=[];foot.normal=null;foot.offset=null;foot.reserve=0;foot.pitchCorrection=0;foot.previousBaseUp=null;foot.previousLift=null;foot.liftPeak=0;foot.releasePeak=0;foot.descending=false;const seen=new Map(),edgeKeys=new Set();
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
  for(const p of foot.samples){const v=p.clone().applyMatrix4(matrix),on=plane||sampleAt(sample,v);vertices.push(v);floors.push(on);if(on){const y=plane?planeHeight(plane,v):on.y;gap=Math.min(gap,v.y-y);contacts?.push({p:v,y,normal:on.normal,supportNormal:on.supportNormal||on.normal,floor:on.floor});}}
  if(plane)return gap;
  if(frameBoundaries.length){
   let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity;for(const v of vertices){x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);z0=Math.min(z0,v.z);z1=Math.max(z1,v.z);}
   const nearby=frameBoundaries.filter(e=>Math.max(e.a[0],e.b[0])>=x0&&Math.min(e.a[0],e.b[0])<=x1&&Math.max(e.a[2],e.b[2])>=z0&&Math.min(e.a[2],e.b[2])<=z1);
   for(const [ia,ib]of foot.edges){const a=vertices[ia],b=vertices[ib],dx=b.x-a.x,dz=b.z-a.z;
    for(const edge of nearby){const ex=edge.b[0]-edge.a[0],ez=edge.b[2]-edge.a[2],cross=dx*ez-dz*ex;if(Math.abs(cross)<1e-12)continue;
     const ax=edge.a[0]-a.x,az=edge.a[2]-a.z,t=(ax*ez-az*ex)/cross,u=(ax*dz-az*dx)/cross;if(t<0||t>1||u<0||u>1)continue;
     point.copy(a).lerp(b,t);const on=sampleAt(sample,point),edgeY=THREE.MathUtils.lerp(edge.a[1],edge.b[1],u),reachable=edgeY<=point.y+.6&&point.y-edgeY<=.6;
     const height=reachable?Math.max(edgeY,on?.y??-Infinity):on?.y;if(Number.isFinite(height)){const normal=reachable&&edgeY>=(on?.y??-Infinity)?edge.normal:on.normal;gap=Math.min(gap,point.y-height);contacts?.push({p:point.clone(),y:height,normal:normal||on?.normal,supportNormal:edge.supportNormal||on?.supportNormal||normal||on?.normal,floor:edge.floor});}
    }
   }
  }else{
  for(const [ia,ib]of foot.edges){const a=vertices[ia],b=vertices[ib],sa=floors[ia],sb=floors[ib];if(!sa||!sb||sa.floor===sb.floor)continue;let lo=0,hi=1;
   for(let n=0;n<12;n++){const mid=(lo+hi)*.5;point.copy(a).lerp(b,mid);const on=sampleAt(sample,point);if(on?.floor===sa.floor)lo=mid;else hi=mid;}
   for(const t of [lo,hi]){point.copy(a).lerp(b,t);const on=sampleAt(sample,point);if(on){gap=Math.min(gap,point.y-on.y);contacts?.push({p:point.clone(),y:on.y,normal:on.normal,supportNormal:on.supportNormal||on.normal,floor:on.floor});}}
  }
  }
  return gap;
 }
 // Local fixed-contact support envelope: b(theta)=max(e_i-theta*s_i). Its minimum transfers support between
 // rear heel/lip and foretoe. The proposal is bounded by authored pitch, actual adjacent floor pitches and the real
 // heel→foretoe height chord; it never invents present contacts. The rotated real shoe is resampled afterward.
 function supportingPitch(contacts,ankle,authoredUp,posedUp,forward,preferred=0){
  if(!contacts.length)return null;const plane=contacts[0],n=plane.normal;
  if(contacts.every(c=>Math.abs(c.y-(plane.y-(n[0]*(c.p.x-plane.p.x)+n[2]*(c.p.z-plane.p.z))/n[1]))<1e-5&&c.normal[0]*n[0]+c.normal[1]*n[1]+c.normal[2]*n[2]>1-1e-7))return null;
  const pitch=v=>Math.atan2(-v.dot(forward),v.y),current=pitch(posedUp),authored=pitch(authoredUp),lines=[];
  let low=Math.min(0,authored-current),high=Math.max(0,authored-current),s0=Infinity,s1=-Infinity;
  for(const c of contacts){const x=c.p.clone().sub(ankle).dot(forward),e=c.y-c.p.y,normal=new THREE.Vector3(...(c.supportNormal||c.normal)),bound=authored+pitch(normal)-current;lines.push({s:x,e});s0=Math.min(s0,x);s1=Math.max(s1,x);low=Math.min(low,bound);high=Math.max(high,bound);}
  let rear=null,front=null;for(const l of lines){if(l.s<=s0+(s1-s0)*.25&&(!rear||l.e>rear.e))rear=l;if(l.s>=s1-(s1-s0)*.25&&(!front||l.e>front.e))front=l;}
  if(rear&&front&&front.s>rear.s){const chord=Math.atan((front.e-rear.e)/(front.s-rear.s));low=Math.min(low,chord);high=Math.max(high,chord);}
  const at=theta=>{let height=-Infinity,s=0;for(const l of lines){const b=l.e-theta*l.s;if(b>height){height=b;s=l.s;}}return {height,s};};
  const prior=THREE.MathUtils.clamp(preferred,low,high);
  for(let i=0;i<20;i++){const mid=(low+high)*.5,result=at(mid);if(result.s>0)low=mid;else high=mid;}
  const theta=(low+high)*.5;return at(prior).height-at(theta).height<=1e-6?prior:theta;
 }
 // Keep a finite boundary feature alive before, through and after a shoe crosses it. Its real signed leading/
 // trailing distances give quintic weights with zero influence and derivative at the outer preview limits. A
 // first-contact footprint proposes pitch continuously; it never supplies a fictional present contact.
 function previewPitch(foot,posed,ankle,authoredUp,forward,contacts,speed,sample){
  const posedUp=UP.clone().applyQuaternion(foot.rotation),present=supportingPitch(contacts,ankle,authoredUp,posedUp,forward,foot.pitchCorrection),distance=Math.min(.48,Math.abs(speed||0)*.35);
  if(!frameBoundaries.length)return {pitch:present??0,influence:present===null?0:1};
  const ease=x=>{x=THREE.MathUtils.clamp(x,0,1);return x*x*x*(x*(x*6-15)+10);};
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,s0=Infinity,s1=-Infinity;for(const c of contacts){x0=Math.min(x0,c.p.x);x1=Math.max(x1,c.p.x);z0=Math.min(z0,c.p.z);z1=Math.max(z1,c.p.z);const along=c.p.clone().sub(ankle).dot(forward);s0=Math.min(s0,along);s1=Math.max(s1,along);}
  // Reach full finite-feature preparation one real shoe length before its leading edge arrives. The outer
  // horizon still begins at zero value/velocity, and comes in continuously with actual walking speed.
  const shoeLength=Math.max(1e-6,s1-s0),preparation=shoeLength*THREE.MathUtils.smoothstep(distance,0,shoeLength),horizon=distance+preparation;
  const dx=Math.abs(forward.x)*horizon,dz=Math.abs(forward.z)*horizon,proposals=new Map();let sum=0,weights=0,influence=0;
  for(const edge of frameBoundaries){
   if(Math.max(edge.a[0],edge.b[0])<x0-dx||Math.min(edge.a[0],edge.b[0])>x1+dx||Math.max(edge.a[2],edge.b[2])<z0-dz||Math.min(edge.a[2],edge.b[2])>z1+dz)continue;
   const ex=edge.b[0]-edge.a[0],ez=edge.b[2]-edge.a[2],length=ex*ex+ez*ez,den=forward.x*ez-forward.z*ex;if(length<1e-12||Math.abs(den)<1e-8)continue;
   let enter=Infinity,exit=-Infinity;for(const c of contacts){const d=((edge.a[0]-c.p.x)*ez-(edge.a[2]-c.p.z)*ex)/den;enter=Math.min(enter,d);exit=Math.max(exit,d);}
   let weight=distance>1e-6?ease(1-(enter-preparation)/distance)*ease(1+exit/distance):enter<=0&&exit>=0?1:0;if(weight<=0)continue;
   // Anticipate this boundary's real leading contact, rather than imposing the later centre-foot roll.
   // Once it reaches the footprint the current real support constraints themselves own its pitch.
   const shift=Math.max(0,enter);
   let u0=Infinity,u1=-Infinity;for(const c of contacts){const u=((c.p.x+forward.x*shift-edge.a[0])*ex+(c.p.z+forward.z*shift-edge.a[2])*ez)/length;u0=Math.min(u0,u);u1=Math.max(u1,u);}if(u1<0||u0>1)continue;
   const middle=THREE.MathUtils.clamp((u0+u1)*.5,0,1),height=THREE.MathUtils.lerp(edge.a[1],edge.b[1],middle);if(Math.abs(height-ankle.y)>.6)continue;
   // A continuous shore/plank fold needs slope alignment, not a two-contact step roll that erases the toe rocker.
   // Read each real side and extend its own plane only back to this boundary to measure the true height jump.
   const centre=new THREE.Vector3(THREE.MathUtils.lerp(edge.a[0],edge.b[0],middle),ankle.y,THREE.MathUtils.lerp(edge.a[2],edge.b[2],middle)),near=centre.clone().addScaledVector(forward,-.002),far=centre.clone().addScaledVector(forward,.002),back=sampleAt(sample,near),ahead=sampleAt(sample,far);
   if(!back||!ahead)continue;const h=(on,p)=>on.y-(on.normal[0]*(centre.x-p.x)+on.normal[2]*(centre.z-p.z))/on.normal[1],jump=Math.abs(h(back,near)-h(ahead,far));weight*=THREE.MathUtils.smoothstep(jump,0,avatar.measure.foot*.25);if(weight<=0)continue;
   // Adjacent real faces can share the exact same feature-centred shoe pose. Reuse its geometry result,
   // retaining every original boundary weight so this cache cannot change the selected motion.
   let centred=proposals.get(shift);if(!proposals.has(shift)){const future=posed.clone();future.elements[12]+=forward.x*shift;future.elements[14]+=forward.z*shift;
    const proposalContacts=[];soleGap(foot,future,sample,proposalContacts);const futureAnkle=ankle.clone().addScaledVector(forward,shift);centred=supportingPitch(proposalContacts,futureAnkle,authoredUp,posedUp,forward,foot.pitchCorrection);proposals.set(shift,centred);}if(centred===null)continue;
   const half=Math.max(1e-6,(exit-enter)*.5),currentShare=ease(1-Math.abs((enter+exit)*.5)/half),target=present===null?centred:THREE.MathUtils.lerp(centred,present,currentShare);
   sum+=weight*target;weights+=weight;influence=Math.max(influence,weight);
  }
  return {pitch:weights?influence*sum/weights:0,influence:weights?influence:0};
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
  const bend=forward.addScaledVector(dir,-forward.dot(dir)).normalize();
  const along=(a*a-b*b+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along));
  aim(foot.upper,foot.lower,start.clone().addScaledVector(dir,along).addScaledVector(bend,height));
  aim(foot.lower,foot.bone,start.clone().addScaledVector(dir,d));
  foot.bone.quaternion.copy(foot.bone.parent.getWorldQuaternion(parentQ).invert().multiply(foot.rotation));foot.bone.updateWorldMatrix(false,true);
 }
 // Forecast actual native contacts by advancing the same authored targets through their real joint filter. A
 // constant Euler offset is not a phase lag: it can create a new nearer root midway through a step. This forward FK
 // starts at the untouched current bones, observes real flight starts, and uses the same metadata as the production hook.
 function authoredFreedom(meta,up){
  if(!meta?.moving||!Number.isFinite(meta.phase)||!meta.phaseRate||!Number.isFinite(meta.legLift)||!Number.isFinite(meta.filterRate)||meta.stepSize<.01){gaitPrevious=null;gaitStarts={L:null,R:null};return null;}
  const direction=meta.phaseRate<0?-1:1,phase=meta.phase*direction,rate=Math.abs(meta.phaseRate),A=meta.stepSize,lift=meta.legLift,dt=Math.max(1/240,Math.min(1/30,meta.dt||1/60)),alpha=1-Math.exp(-meta.filterRate*dt),period=Math.PI*2;
  const hipParent=bones.hips.parent.matrixWorld.clone(),hips=bones.hips.rotation.clone(),legs=feet.map((f,i)=>({foot:f,sign:i?-1:1,upper:f.upper.rotation.clone(),knee:f.lower.rotation.clone(),ankle:f.bone.rotation.clone()}));
  const local=new THREE.Matrix4(),hip=new THREE.Matrix4(),world=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  const difference=()=>{const minima=[];hip.copy(hipParent).multiply(local.compose(bones.hips.position,q.setFromEuler(hips),bones.hips.scale));
   for(const leg of legs){const f=leg.foot;world.copy(hip).multiply(local.compose(f.upper.position,q.setFromEuler(leg.upper),f.upper.scale));world.multiply(local.compose(f.lower.position,q.setFromEuler(leg.knee),f.lower.scale));world.multiply(local.compose(f.bone.position,q.setFromEuler(leg.ankle),f.bone.scale));
    let low=Infinity;for(const v of f.samples){point.copy(v).applyMatrix4(world);low=Math.min(low,point.dot(up));}minima.push(low);}
   return minima[0]-minima[1];
  };
  const current=difference(),sign=Math.abs(current)<1e-6?0:current>0?1:-1,side=sign>0?'L':'R';
  if(gaitPrevious&&(gaitPrevious.direction!==direction||phase<gaitPrevious.phase||phase-gaitPrevious.phase>Math.PI)){gaitPrevious=null;gaitStarts={L:null,R:null};}
  if(sign&&gaitPrevious&&sign!==gaitPrevious.sign){const before=gaitPrevious,weight=Math.abs(before.value)/(Math.abs(before.value)+Math.abs(current)||1);gaitStarts[side]=THREE.MathUtils.lerp(before.phase,phase,weight);}
  gaitPrevious={phase,value:current,sign,direction};if(!sign)return {L:0,R:0};
  let end=null,bootstrap=null,previous=current,at=phase;
  const unknown=gaitStarts[side]===null,max=Math.ceil(period/(rate*dt))+1;
  for(let i=0;i<max;i++){
   const next=at+rate*dt,p=next*direction,sine=Math.sin(p),knee=Math.sin(p-.9);
   hips.x=THREE.MathUtils.lerp(hips.x,0,alpha);hips.y=THREE.MathUtils.lerp(hips.y,sine*.14*meta.swagger,alpha);hips.z=THREE.MathUtils.lerp(hips.z,sine*meta.sway,alpha);
   for(const leg of legs){const z=leg.sign;leg.upper.x=THREE.MathUtils.lerp(leg.upper.x,-z*sine*A,alpha);leg.upper.y=THREE.MathUtils.lerp(leg.upper.y,z*meta.toe,alpha);leg.upper.z*=1-alpha;
    leg.knee.x=THREE.MathUtils.lerp(leg.knee.x,(Math.max(0,z*knee)*A*1.5+.05)*lift,alpha);leg.knee.y*=1-alpha;leg.knee.z*=1-alpha;
    leg.ankle.x=THREE.MathUtils.lerp(leg.ankle.x,z*sine*A*.3,alpha);leg.ankle.y*=1-alpha;leg.ankle.z*=1-alpha;}
   const value=difference();if(end===null&&sign*value<=0){const w=Math.abs(previous)/(Math.abs(previous)+Math.abs(value)||1);end=THREE.MathUtils.lerp(at,next,w);}
   if(unknown&&sign*previous<=0&&sign*value>0){const w=Math.abs(previous)/(Math.abs(previous)+Math.abs(value)||1);bootstrap=THREE.MathUtils.lerp(at,next,w)-period;}
   previous=value;at=next;if(end!==null&&!unknown)break;
  }
  if(end===null)return null;if(unknown)gaitStarts[side]=bootstrap??phase-period;
  const start=gaitStarts[side];if(end<=start)return null;
  const progress=THREE.MathUtils.clamp((phase-start)/(end-start),0,1),free=Math.sin(Math.PI*progress)**2;
  return {L:sign>0?free:0,R:sign<0?free:0,window:[start,end],phase};
 }
 function contactFreedom(foot){
  let free=0;if(foot.lift===0){foot.liftPeak=0;foot.releasePeak=0;foot.descending=false;}
   else{if(foot.previousLift===null||foot.previousLift===0){foot.liftPeak=foot.lift;foot.descending=false;}else if(foot.lift<foot.previousLift-1e-6)foot.descending=true;
    foot.liftPeak=Math.max(foot.liftPeak,foot.lift);if(!foot.descending){free=THREE.MathUtils.smoothstep(foot.lift,0,avatar.measure.foot*.25);foot.releasePeak=free;}else free=foot.releasePeak*Math.pow(THREE.MathUtils.smoothstep(foot.lift,0,foot.liftPeak),2);}
  foot.previousLift=foot.lift;
  return free;
 }
 function reset(){
  pelvis=0;diagnostics=null;previousFloor=null;blend=0;blendFrom=0;blendTo=0;blendTime=0;hasFrame=false;frameOffset=0;for(const foot of feet){foot.normal=null;foot.offset=null;foot.reserve=0;foot.pitchCorrection=0;foot.previousBaseUp=null;foot.previousLift=null;foot.liftPeak=0;foot.releasePeak=0;foot.descending=false;}frameBoundaries=[];gaitPrevious=null;gaitStarts={L:null,R:null};
 }
 function apply(dt,state={}){
  const sample=state.groundSample;
  if(typeof sample!=='function'||state.seated||state.riding||state.airborne||state.climbing||state.sleeping||state.lying){
   reset();return false;
  }
  sample.prepare?.();frameBoundaries=sample.boundaries?.()||[];refresh();root.updateWorldMatrix(true,true);
  const authoredRoot=root.position.clone(),authoredLegs=new Map();for(const foot of feet)for(const bone of [foot.upper,foot.lower,foot.bone])authoredLegs.set(bone,bone.quaternion.clone());let terrainDemand=false,presentTerrain=false;
  const parent=root.parent;
  if(parent){up.copy(UP).transformDirection(parent.matrixWorld);base.set(0,Number(state.floorHeight)||0,0).applyMatrix4(parent.matrixWorld);}
  else{up.copy(UP);base.set(0,Number(state.floorHeight)||0,0);}
  // Let the visual pelvis bridge a small physical step at a joined floor. The capsule still takes the real floor
  // height immediately; the legs keep their actual contacts while the body settles, instead of popping both knees.
  const baseSurface=sampleAt(sample,base);
  let supportStep=0;if(previousFloor&&base.distanceTo(previousFloor.at)<.5){const n=previousFloor.normal;supportStep=previousFloor.at.y-(n[0]*(base.x-previousFloor.at.x)+n[2]*(base.z-previousFloor.at.z))/n[1]-base.y;pelvis+=supportStep;}
  frameOffset+=supportStep;
  previousFloor=baseSurface?{at:base.clone(),normal:baseSurface.supportNormal||baseSurface.normal}:null;
  const authored=authoredFreedom(state.surfaceGait,up),normalAlpha=1-Math.exp(-Math.max(0,dt)*8),active=[],forward=new THREE.Vector3(0,0,-1).transformDirection(parent?.matrixWorld||root.matrixWorld);forward.y=0;forward.normalize();
  for(const foot of feet){
   if(!foot.samples.length)continue;
   foot.bone.updateWorldMatrix(true,false);const ankle=foot.bone.getWorldPosition(new THREE.Vector3()),surface=sampleAt(sample,ankle);if(!surface){foot.normal=null;continue;}
   const currentPlane=surface.floor==='gangway'?plankPlane(foot,foot.bone.matrixWorld,sample):null;
   let lift=Infinity,rawGap=Infinity,frontScore=Infinity,rearExtent=Infinity,frontExtent=-Infinity,count=0,sx=0,sz=0,sh=0,sxx=0,sxz=0,szz=0,sxh=0,szh=0;
   const front=new THREE.Vector3(),measuredNormal=new THREE.Vector3();
   for(const p of foot.samples){
    point.copy(p).applyMatrix4(foot.bone.matrixWorld);const on=currentPlane||sampleAt(sample,point);
    if(on){
     if(on.floor==='gangway'||Math.acos(THREE.MathUtils.clamp(on.normal[1],-1,1))>.01){terrainDemand=true;presentTerrain=true;}
     const height=currentPlane?planeHeight(currentPlane,point):on.y,x=point.x-ankle.x,z=point.z-ankle.z,h=height-surface.y;rawGap=Math.min(rawGap,point.y-height);
     count++;sx+=x;sz+=z;sh+=h;sxx+=x*x;sxz+=x*z;szz+=z*z;sxh+=x*h;szh+=z*h;
     const broad=on.supportNormal||on.normal;measuredNormal.x+=broad[0];measuredNormal.y+=broad[1];measuredNormal.z+=broad[2];
    }
    const alongFoot=(point.x-ankle.x)*forward.x+(point.z-ankle.z)*forward.z;rearExtent=Math.min(rearExtent,alongFoot);frontExtent=Math.max(frontExtent,alongFoot);
    const score=point.y-.5*alongFoot;if(score<frontScore){frontScore=score;front.copy(point);}
    lift=Math.min(lift,point.sub(base).dot(up));
   }
   foot.lift=lift>1e-6?lift:0;foot.floor=surface.floor;foot.freedom=foot.lift===0?0:authored?.[foot.side]??contactFreedom(foot);
   // A foot spanning a low deck and a raised lip needs a toe-UP support chord before it follows the downhill plank.
   // Face-normal averaging misses the 3 cm height difference and aims the toe into that lip. Fit actual sampled
   // support heights instead; on a single plane this is exactly its own normal.
   let normal=count?measuredNormal.normalize():new THREE.Vector3(...(surface.supportNormal||surface.normal)).normalize(),a=-normal.x/normal.y,b=-normal.z/normal.y,c=0;
   if(count){const xx=sxx-sx*sx/count,xz=sxz-sx*sz/count,zz=szz-sz*sz/count,xh=sxh-sx*sh/count,zh=szh-sz*sh/count,det=xx*zz-xz*xz;
    if(det>1e-12){a=(xh*zz-zh*xz)/det;b=(zh*xx-xh*xz)/det;c=sh/count-a*sx/count-b*sz/count;}}
   let grade=a*forward.x+b*forward.z;
   // Forward chords also retain an upcoming higher crest; a lower far face cannot aim the toe into its raised lip.
   for(let d=.04;d<=.480001;d+=.04){
    point.copy(front).addScaledVector(forward,d);const on=sampleAt(sample,point);if(!on)continue;if(on.floor==='gangway'||Math.acos(THREE.MathUtils.clamp(on.normal[1],-1,1))>.01)terrainDemand=true;
    const x=point.x-ankle.x,z=point.z-ankle.z,along=x*forward.x+z*forward.z;
    if(along>.03&&on.y>surface.y+c+a*x+b*z+1e-5){const chord=(on.y-surface.y)/along;
     if(chord>grade){const next=THREE.MathUtils.lerp(grade,chord,1-d/.52),change=next-grade;a+=forward.x*change;b+=forward.z*change;grade=next;}}
   }
   normal=new THREE.Vector3(-a,1,-b).normalize();
   if(!foot.normal)foot.normal=normal;else foot.normal.lerp(normal,normalAlpha).normalize();
   const authoredRotation=foot.bone.getWorldQuaternion(new THREE.Quaternion()),authoredUp=UP.clone().applyQuaternion(authoredRotation),axis=new THREE.Vector3().crossVectors(up,foot.normal),angle=Math.acos(THREE.MathUtils.clamp(up.dot(foot.normal),-1,1));
   // Keep the authored toe rocker. Only add inclination beyond a rocker already helping in the terrain direction;
   // flattening the shoe on an ordinary flat floor changes its ankle height, while adding its pitch twice overtilts it.
   let extra=0;if(axis.lengthSq()>1e-12){axis.normalize();const authored=Math.atan2(axis.dot(new THREE.Vector3().crossVectors(up,authoredUp)),up.dot(authoredUp));extra=Math.max(0,angle-Math.max(0,authored));}
   foot.rotation=new THREE.Quaternion().setFromAxisAngle(axis,extra).multiply(authoredRotation);
   const scale=foot.bone.getWorldScale(new THREE.Vector3()),posed=new THREE.Matrix4().compose(ankle,foot.rotation,scale),currentContacts=[];
   let gap=soleGap(foot,posed,sample,currentContacts);
   const preview=previewPitch(foot,posed,ankle,authoredUp,forward,currentContacts,state.speed,sample),baseUp=UP.clone().applyQuaternion(foot.rotation);
   // The obstacle asks for an absolute supported shoe inclination. Rebase the retained correction when
   // authored toe-down changes underneath it, so a changing native rocker cannot cancel early preparation.
   // Finite-feature influence and authored stance share make this inactive on ordinary uniform terrain/free swing.
   if(foot.previousBaseUp){const pitch=v=>Math.atan2(-v.dot(forward),v.y),delta=pitch(foot.previousBaseUp)-pitch(baseUp);foot.pitchCorrection+=Math.atan2(Math.sin(delta),Math.cos(delta))*preview.influence*(1-foot.freedom);}
   foot.previousBaseUp=baseUp;
   foot.pitchCorrection=THREE.MathUtils.lerp(foot.pitchCorrection,preview.pitch,normalAlpha);
   if(Math.abs(foot.pitchCorrection)>1e-8){const lateral=new THREE.Vector3().crossVectors(forward,UP).normalize();foot.rotation.premultiply(new THREE.Quaternion().setFromAxisAngle(lateral,foot.pitchCorrection));posed.compose(ankle,foot.rotation,scale);}

   // A planted heel/foretoe is the roll pivot, not the ankle. Moving the ankle around that real sole region keeps
   // toe preparation from merely extending a nearly straight leg. The free share of the step keeps its authored arc.
   const change=foot.rotation.clone().multiply(authoredRotation.clone().invert()),changedUp=UP.clone().applyQuaternion(change),toeUp=-changedUp.dot(forward)>=0;
   let pivot=null,pivotY=Infinity;for(const p of foot.samples){point.copy(p).applyMatrix4(foot.bone.matrixWorld);const along=point.clone().sub(ankle).dot(forward),end=toeUp?along<=rearExtent+(frontExtent-rearExtent)*.25:along>=frontExtent-(frontExtent-rearExtent)*.25;
    if(end&&p.y<pivotY){pivotY=p.y;pivot=point.clone();}}
   const anchor=ankle.clone();if(pivot){const rolled=ankle.clone().sub(pivot).applyQuaternion(change).add(pivot);anchor.lerp(rolled,1-foot.freedom);}
   posed.compose(anchor,foot.rotation,scale);gap=soleGap(foot,posed,sample);
   if(!Number.isFinite(gap))continue;
   // Actual authored flight preserves its world ankle arc (with only necessary upward solid clearance).
   // The same native contact interval settles onto exact stance; rotating a free toe must not lower its ankle.
   const planted=foot.lift-gap,free=Math.max(frameOffset,-gap),ideal=THREE.MathUtils.lerp(planted,free,foot.freedom);foot.gap=gap;

   foot.offset=ideal;
   foot.target=anchor.clone();foot.target.y+=foot.offset;
   const hip=foot.upper.getWorldPosition(new THREE.Vector3()),knee=foot.lower.getWorldPosition(new THREE.Vector3()),thighLength=hip.distanceTo(knee),shinLength=knee.distanceTo(ankle);
   // Prepare a comfortable 40-degree incline posture, independently of the 15-degree physical reach guard. The
   // preferred posture keeps ordinary landing height changes away from the straight-leg IK singularity; the guard
   // need not snap the hips down at every changing ankle target. Both return to the authored flat gait below.
   const selectedUp=UP.clone().applyQuaternion(foot.rotation),supportSlope=Math.acos(THREE.MathUtils.clamp(foot.normal.dot(up),-1,1)),toePreparation=Math.acos(THREE.MathUtils.clamp(authoredUp.dot(selectedUp),-1,1)),slope=Math.max(supportSlope,toePreparation),reserve=PREFERRED_KNEE*THREE.MathUtils.smoothstep(slope,0,.04);
   foot.reserve=THREE.MathUtils.lerp(foot.reserve,reserve,1-Math.exp(-Math.max(0,dt)*6));
   const length=Math.sqrt(thighLength*thighLength+shinLength*shinLength+2*thighLength*shinLength*Math.cos(foot.reserve*REACH_KNEE/PREFERRED_KNEE)),comfortableLength=Math.sqrt(thighLength*thighLength+shinLength*shinLength+2*thighLength*shinLength*Math.cos(foot.reserve));
   const horizontal=Math.hypot(hip.x-foot.target.x,hip.z-foot.target.z);
   foot.postureDip=thighLength+shinLength-Math.sqrt(thighLength*thighLength+shinLength*shinLength+2*thighLength*shinLength*Math.cos(PREFERRED_KNEE));foot.drop=foot.target.y+Math.sqrt(Math.max(0,length*length-horizontal*horizontal))-hip.y;foot.comfortDrop=foot.target.y+Math.sqrt(Math.max(0,comfortableLength*comfortableLength-horizontal*horizontal))-hip.y;
   active.push(foot);
  }
  if(!active.length){pelvis=0;diagnostics=null;return false;}
  // The last heel leaving the slope begins a small, finite settle back into the authored everyday gait. A 160 ms
  // release is ten 60 Hz frames: the final .70 m clearance contains it even for the widest shoe at normal pace.
  // An exponential tail never quite returned the knee to its original pose before sampler ownership ended.
  const nextBlend=terrainDemand?1:0;if(!hasFrame){blend=presentTerrain?nextBlend:0;blendFrom=blend;blendTo=nextBlend;blendTime=presentTerrain?.35:0;hasFrame=true;}
  if(nextBlend!==blendTo){blendFrom=blend;blendTo=nextBlend;blendTime=0;}
  const blendDuration=blendTo?.35:.16;blendTime=Math.min(blendDuration,blendTime+Math.max(0,dt));const t=blendTime/blendDuration,ease=t*t*t*(t*(t*6-15)+10);blend=THREE.MathUtils.lerp(blendFrom,blendTo,ease);
  const limit=Math.min(...active.map(f=>f.drop)),wanted=Math.min(frameOffset,...active.map(f=>f.comfortDrop),frameOffset-Math.max(...active.map(f=>f.postureDip))*blend);
  // A reach limit is physical and immediate. Only the release back to the gait's own pelvis height settles softly.
  pelvis=Math.min(limit,wanted,THREE.MathUtils.lerp(pelvis,wanted,1-Math.exp(-Math.max(0,dt)*8)));
  root.position.y+=pelvis/Math.max(.15,up.y);
  // Translate the visual body and both targets together, exactly vertically in world space, so at least one real
  // sole supports the body and no shoe penetrates. This common contact projection cannot change a knee angle.
  const supportY=-Math.min(...active.map(f=>f.gap+f.offset)),world=root.getWorldPosition(new THREE.Vector3());world.y+=supportY;
  root.position.copy(parent?parent.worldToLocal(world):world);for(const foot of active)foot.target.y+=supportY;
  root.updateWorldMatrix(true,true);for(const foot of active)solve(foot);
  if(blend<1){
   root.position.lerp(authoredRoot,1-blend);for(const [bone,authored]of authoredLegs)bone.quaternion.slerp(authored,1-blend);root.updateWorldMatrix(true,true);
   // Interpolation happens only on actual adjoining support, but audit the real soles once more: the small ship
   // roll can differ from the ordinary scalar floor. This correction adds no contact defect at the handover.
   let minimum=Infinity;for(const foot of active)minimum=Math.min(minimum,soleGap(foot,foot.bone.matrixWorld,sample));
   if(Number.isFinite(minimum)){const at=root.getWorldPosition(new THREE.Vector3());at.y-=minimum;root.position.copy(parent?parent.worldToLocal(at):at);root.updateWorldMatrix(true,true);}
  }
  diagnostics={pelvis,supportY,frameOffset,blend,terrainDemand,phaseWindow:authored?.window,phase:authored?.phase,wanted,baseY:base.y,feet:active.map(f=>({side:f.side,lift:f.lift,gap:f.gap,offset:f.offset,pitchCorrection:f.pitchCorrection,freedom:f.freedom,normal:f.normal.toArray(),floor:f.floor,target:f.target.toArray(),drop:f.drop,kneeDegrees:f.flex*180/Math.PI,samples:f.samples.length,edges:f.edges.length}))};
  frameOffset*=Math.exp(-Math.max(0,dt)*8);
  return true;
 }
 apply.reset=reset;
 apply.configure=meta=>{gaitPlanner.configure(meta);return apply;};
 apply.plan=state=>gaitPlanner.plan(state);
 Object.defineProperty(apply,'diagnostics',{get:()=>diagnostics});
 return apply;
}
