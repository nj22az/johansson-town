// SOURCE ONLY, UNRUN. Root must review fixture/private export suffix and budgets.
import test from 'node:test';
import {assert,runtimeModules,saveProof} from './fixture.mjs';
import {evaluateSourceReference,SAMPLED_JOINTS} from './oracle.mjs';

const EPS=Number.EPSILON,GAMMA256=256*EPS/(1-256*EPS),CAP=1e-10;
const inf=v=>Math.max(...v.map(Math.abs)),sub=(a,b)=>a.map((v,i)=>v-b[i]),
 mv=(A,x)=>A.map(row=>row.reduce((s,v,i)=>s+v*x[i],0)),
 plain=bundle=>Object.fromEntries(Object.entries(bundle).map(([n,q])=>[n,q.toArray()]));
function rigFor(THREE,metadata){
 const root=new THREE.Group(),bones={};
 for(const [name,b]of Object.entries(metadata.bones)){
  const node=new THREE.Object3D();node.name=name;node.position.fromArray(b.position);
  node.quaternion.fromArray(b.quaternion);node.scale.fromArray(b.scale);bones[name]=node;
 }
 for(const [name,b]of Object.entries(metadata.bones))(b.parent?bones[b.parent]:root).add(bones[name]);
 root.updateMatrixWorld(true);return {root,bones,measure:{k:metadata.k}};
}
function posedReference(THREE,rig,metadata){
 const wrist=n=>new THREE.Vector3().setFromMatrixPosition(rig.bones[n].matrixWorld),R=wrist('handR'),L=wrist('handL'),
  chest=rig.bones.chest.matrixWorld.clone().invert(),head=rig.bones.head.matrixWorld.clone().invert();
 return {R:R.clone().applyMatrix4(chest).divideScalar(metadata.k).toArray(),
  L:L.applyMatrix4(chest).divideScalar(metadata.k).toArray(),
  mouth:R.applyMatrix4(head).sub(new THREE.Vector3(...metadata.lowerLip)).divideScalar(metadata.k).toArray()};
}
function residual(A,x,b,normA){
 const r=sub(mv(A,x),b),denominator=normA*inf(x)+inf(b),absolute=inf(r);
 assert.ok(Number.isFinite(denominator)&&denominator>0);
 return {absolute,denominator,backwardError:absolute/denominator,raw:r};
}
function certify(oracle,metadata,reference,name){
 const isHead=name==='mouth',frame=isHead?'head':'chest',A=oracle.matrices.world[frame],D=oracle.diagnostics[frame],
  xOracle=isHead?oracle.points.rightInHead:name==='R'?oracle.points.rightInChest:oracle.points.leftInChest,
  b=name==='L'?oracle.points.leftWristWorld:oracle.points.rightWristWorld,
  local=reference.map((v,i)=>v*metadata.k+(isHead?metadata.lowerLip[i]:0)),x=[...local,1],
  a=residual(A,x,b,D.matrixInfinityNorm),o=residual(A,xOracle,b,D.matrixInfinityNorm),
  condition=D.matrixInfinityNorm*D.inverseInfinityNorm,
  forwardBound=D.inverseInfinityNorm*(a.absolute+o.absolute+GAMMA256*(a.denominator+o.denominator))/metadata.k,
  error=inf(sub(reference,oracle.reference[name]));
 return {error,forwardBound,condition,inverseInfinityNorm:D.inverseInfinityNorm,runtimeResidual:a,oracleResidual:o};
}
function requireCertificate(c){
 assert.ok(Number.isFinite(c.condition)&&c.condition*GAMMA256<1,'Nonvacuous independent inverse conditioning');
 assert.ok(c.runtimeResidual.backwardError<=GAMMA256,'Runtime/posed homogeneous residual backward budget');
 assert.ok(c.oracleResidual.backwardError<=GAMMA256,'Independent point solve backward budget');
 assert.ok(Number.isFinite(c.forwardBound)&&c.forwardBound>0&&c.forwardBound<=CAP,'Forward bound below fixed source-reference ceiling');
 assert.ok(c.error<=c.forwardBound&&c.error<=CAP,'Reference agrees within propagated floating-point identity budget');
}
function oracleInverseResiduals(oracle){
 const result={};
 for(const frame of ['chest','head']){
  const D=oracle.diagnostics[frame],A=oracle.matrices.world[frame],inverse=oracle.matrices[frame+'Inverse'],
   pointXs=frame==='chest'?[oracle.points.rightInChest,oracle.points.leftInChest]:[oracle.points.rightInHead],
   pointBs=frame==='chest'?[oracle.points.rightWristWorld,oracle.points.leftWristWorld]:[oracle.points.rightWristWorld],
   xs=[...pointXs,...[0,1,2,3].map(c=>inverse.map(row=>row[c]))],
   bs=[...pointBs,...[0,1,2,3].map(c=>[0,1,2,3].map(r=>+(r===c)))];
  result[frame]=xs.map((x,i)=>residual(A,x,bs[i],D.matrixInfinityNorm));
 }
 return result;
}
function timesFor(motion){
 const cases=new Map(),add=(t,kind)=>{if(!cases.has(t))cases.set(t,[]);cases.get(t).push(kind);},times=motion.times;
 times.forEach((t,i)=>{add(t,'native-knot:'+i);add(Math.fround(t),'Float32-knot:'+i);});
 for(let i=0;i<times.length-1;i++){
  add((times[i]+times[i+1])/2,'native-half:'+i);
  add((Math.fround(times[i])+Math.fround(times[i+1]))/2,'Float32-half:'+i);
  add((2*times[i]+times[i+1])/3,'offgrid-third:'+i);
 }
 for(const t of [-.125,.7833333333333333,.8166666666666667,6.61666666666666,7.183333333333325,8.55,times.at(-1)+.125])add(t,'explicit-offgrid-or-clamp');
 return [...cases].sort(([a],[b])=>a-b);
}

test('actual shared Float32 Q bundle, posed hierarchy and independent homogeneous oracle agree',async t=>{
 const {THREE,runtime}=await runtimeModules(),metadata=runtime.DRINK_CAN.props.can.made.referenceFK,
  rig=rigFor(THREE,metadata),proof={status:'INCOMPLETE',budget:{gamma256:GAMMA256,sourceReferenceCeilingM:CAP},cases:[]};
 let maxError=0,maxBound=0,maxOldGuideResidual=0,nonunitSamples=0;
 try{
  for(const [time,kinds]of timesFor(runtime.DRINK_CAN)){
   const bundle=runtime.__proofSamplePose(time),before=plain(bundle),row={time,kinds,sampledQ:before};
   proof.cases.push(row);
   assert.deepStrictEqual(Object.keys(bundle).sort(),[...SAMPLED_JOINTS].sort());
   for(const q of Object.values(before)){
    q.forEach(v=>assert.ok(Object.is(v,Math.fround(v)),'Exact raw Float32 output, no post-SLERP normalization'));
    if(q.reduce((s,v)=>s+v*v,0)!==1)nonunitSamples++;
   }
   const oracle=evaluateSourceReference(metadata,before),actual=runtime.__proofSourceReference(bundle);
   runtime.__proofPoseAt(rig,time,1,bundle);
   for(const [name,q]of Object.entries(before))assert.deepStrictEqual(rig.bones[name].quaternion.toArray(),q,'weight1 copies shared components EXACTLY');
   const posed=posedReference(THREE,rig,metadata),refs=Object.fromEntries(Object.entries(actual).map(([n,v])=>[n,v.toArray()]));
   Object.assign(row,{reference:refs,oracle:oracle.reference,posed,inverseResiduals:oracleInverseResiduals(oracle),points:{},oldGuideResiduals:{}});
   for(const values of Object.values(row.inverseResiduals))for(const r of values)assert.ok(r.backwardError<=GAMMA256,'Independent inverse/point-column residual');
   for(const name of ['R','L','mouth']){
    row.points[name]={runtime:certify(oracle,metadata,refs[name],name),posed:certify(oracle,metadata,posed[name],name)};
    requireCertificate(row.points[name].runtime);requireCertificate(row.points[name].posed);
    const old=runtime.__proofLegacyPathAt(runtime.DRINK_CAN.reach[name],time).toArray(),residual=inf(sub(refs[name],old));
    row.oldGuideResiduals[name]=residual;maxOldGuideResidual=Math.max(maxOldGuideResidual,residual);
    maxError=Math.max(maxError,row.points[name].runtime.error,row.points[name].posed.error);
    maxBound=Math.max(maxBound,row.points[name].runtime.forwardBound,row.points[name].posed.forwardBound);
   }
   const untouched=Object.fromEntries(Object.entries(actual).map(([n,v])=>[n,v.toArray()]));
   for(const name of ['R','L','mouth'])runtime.__proofReachAt(name,time,actual).multiplyScalar(7).add(new THREE.Vector3(1,2,3));
   assert.deepStrictEqual(Object.fromEntries(Object.entries(actual).map(([n,v])=>[n,v.toArray()])),untouched,'Goal-side mutation cannot corrupt reference vectors');
   runtime.__proofReferenceForTarget(bundle,metadata.k);
   assert.deepStrictEqual(plain(bundle),before,'FK/pose/reference consumers do not mutate shared samples');
  }
  assert.ok(nonunitSamples>0,'Actual input exercises the non-perfect-unit Float32 representation');
  proof.status='PURE_SOURCE_REFERENCE_IDENTITY_NOT_MOTION_ACCEPTANCE';
  proof.summary={cases:proof.cases.length,maxError,maxBound,maxOldGuideResidual,nonunitSamples};
  t.diagnostic(JSON.stringify(proof.summary));
 }catch(error){proof.error={name:error.name,message:error.message,stack:error.stack};throw error;}
 finally{saveProof('source-reference-grid',proof);}
});

test('actual finite-domain errors reject before can bone or prop mutation',async()=>{
 const {THREE,runtime}=await runtimeModules(),meta=runtime.DRINK_CAN.props.can.made.referenceFK,
  results={status:'INCOMPLETE',cases:[]};
 const snapshot=(rig,prop)=>({nodes:Object.fromEntries(Object.entries(rig.bones).map(([n,b])=>[n,
  {p:b.position.toArray(),q:b.quaternion.toArray(),s:b.scale.toArray(),matrix:b.matrix.toArray(),world:b.matrixWorld.toArray(),dirty:b.matrixWorldNeedsUpdate}])),
  prop:{p:prop.position.toArray(),q:prop.quaternion.toArray(),s:prop.scale.toArray(),matrix:prop.matrix.toArray(),world:prop.matrixWorld.toArray(),dirty:prop.matrixWorldNeedsUpdate}});
 try{
  for(const kind of ['finite-k-reciprocal-overflow','finite-offset-squared-domain','finite-target-k-squared-domain']){
   const rig=rigFor(THREE,meta),prop=new THREE.Group();rig.bones.handR.add(prop);rig.root.updateMatrixWorld(true);
   const before=snapshot(rig,prop),oldK=meta.k,oldPosition=meta.bones.handR.position,oldTargetK=rig.measure.k;
   try{
    if(kind==='finite-k-reciprocal-overflow')meta.k=Number.MIN_VALUE;
    else if(kind==='finite-offset-squared-domain')meta.bones.handR.position=[Number.MAX_VALUE,...oldPosition.slice(1)];
    else rig.measure.k=Number.MAX_VALUE;
    for(const [entry,call]of [['restCan',()=>runtime.restCan(rig,prop)],['playCanDrink',()=>runtime.playCanDrink(rig,prop,3.2,1)]]){
     let message=null;
     assert.throws(()=>{try{call();}catch(e){message=e.message;throw e;}},/Unrepresentable (?:scaled )?authored reference FK/);
     assert.deepStrictEqual(snapshot(rig,prop),before,'Rejection precedes target pose/prop mutation');
     results.cases.push({kind,entry,message,targetUnchanged:true});
    }
   }finally{meta.k=oldK;meta.bones.handR.position=oldPosition;rig.measure.k=oldTargetK;}
  }
  results.status='INVALID_DATA_REJECTED_BEFORE_POSE_NOT_ACTOR_ACCEPTANCE';
 }catch(error){results.error={name:error.name,message:error.message};throw error;}
 finally{saveProof('invalid-before-mutation',results);}
});

// Source-only numerical conformance budget; no contact/animation threshold is altered.
// No actor/model build, clock replay, body export, solver-source variant or render.
