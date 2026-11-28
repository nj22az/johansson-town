import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildGulls} from '../src/world/gulls.js';
import {GULL_LIFE} from '../src/world/gull-life.js';
import {analyse,THRESHOLDS,JOINTS,EFFECTORS} from '../tools/animation-audit.mjs';

function principles(rows,key,register){
 const pre=30,tail=60,n=pre+rows.length+tail,rec={move:'ActualGullFood',body:key,register,fps:60,n,start:pre,end:pre+rows.length-1,held:false,measure:{k:1,H:.3},joints:{},eff:{},scale:{body:new Float64Array(n).fill(1)},squashY:new Float64Array(n)};
 for(const name of JOINTS){const q=new Float64Array(n*4);for(let i=0;i<n;i++)q[i*4+3]=1;rec.joints[name]=q;}
 for(const name of EFFECTORS)rec.eff[name]=new Float64Array(n*3);
 for(let i=0;i<n;i++){const row=rows[Math.max(0,Math.min(rows.length-1,i-pre))];row[key].toArray(rec.eff.head,i*3);row.headQ.toArray(rec.joints.head,i*4);}
 return analyse(rec).checks;
}
function arc(rows,key,from,to){
 const near=t=>rows.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a),A=near(from)[key],B=near(to)[key],axis=B.clone().sub(A),chord=axis.length();axis.normalize();let deviation=0;
 for(const row of rows.filter(row=>row.t>=from&&row.t<=to)){const p=row[key].clone().sub(A);deviation=Math.max(deviation,p.addScaledVector(axis,-p.dot(axis)).length());}
 return {chord,deviation,ratio:deviation/chord};
}
function interval(rows,key,from,to){
 const samples=rows.map((row,i)=>({t:row.t,speed:i?(key==='body'?Math.abs(row.body-rows[i-1].body):row.headQ.angleTo(rows[i-1].headQ))*60:0})).filter(row=>row.t>=from&&row.t<=to),peak=Math.max(...samples.map(row=>row.speed)),moving=samples.filter(row=>row.speed>peak*.1);
 // A window may contain the start of the next opposite stroke. Measure the
 // first actual speed run, not the last unrelated sample after its rest.
 let last=0;while(last+1<moving.length&&moving[last+1].t-moving[last].t<1.01/60)last++;
 return {from:moving[0].t,to:moving[last].t,peak};
}

test('actual fish peck and both swallows have opposite preparation, visible curved paths and staggered body/head',t=>{
 const results=[];
 for(const id of ['market-peck','pier','office']){
  const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],phase=bird.life.phases.find(p=>p.id===id),head=bird.head.getObjectByName('Gull head'),torso=bird.body.getObjectByName('Gull body'),rows=[];head.geometry.computeBoundingBox();const centre=head.geometry.boundingBox.getCenter(new THREE.Vector3()),triangles=[],geometry=torso.geometry,p=geometry.attributes.position,index=geometry.index;
  for(let i=0;i<index.count;i+=3){const points=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,index.getX(i+k))),triangle=new THREE.Triangle(...points),normal=triangle.getNormal(new THREE.Vector3()),mid=triangle.getMidpoint(new THREE.Vector3());if(normal.dot(mid)<0)normal.negate();triangles.push({normal,point:points[0]});}
  bird.elapsed=phase.from;gulls.update(0,720);let maxHipPlane=-Infinity,maxHeadTurn=0;
  for(let i=0;i<=Math.round(phase.duration*60);i++){
   if(i)gulls.update(i/60,720);if(bird.state.id!==id)break;
   for(const leg of bird.legs){const hip=torso.worldToLocal(leg.upper.getWorldPosition(new THREE.Vector3()));for(const face of triangles){const signed=hip.clone().sub(face.point).dot(face.normal);maxHipPlane=Math.max(maxHipPlane,signed);assert.ok(signed<0,'every actual root-parented upper-leg origin stays inside the drawn torso triangles');}}
   for(const eye of bird.eyes)assert.ok(eye.position.distanceTo(centre)<.058+1e-6,'eye preparation stays on the real head surface');
   if(rows.length)maxHeadTurn=Math.max(maxHeadTurn,bird.head.quaternion.angleTo(rows.at(-1).headQ));
   rows.push({t:bird.state.phase*phase.duration,head:head.localToWorld(centre.clone()),bill:bird.bill.getWorldPosition(new THREE.Vector3()),headQ:bird.head.quaternion.clone(),body:bird.body.getWorldPosition(new THREE.Vector3()).y,eyeLook:bird.state.eyeLook});
  }
  const peck=id==='market-peck',prep=peck?[1.35,2.04]:[.9,1.59],main=peck?[2.02,3.46]:[1.53,3.03],recovery=peck?[3.75,6.09]:[phase.duration*.5,phase.duration-.66],bodyPrep=interval(rows,'body',...prep),headPrep=interval(rows,'head',...prep),bodyMain=interval(rows,'body',...main),headMain=interval(rows,'head',...main),bodyRecovery=interval(rows,'body',...recovery),headRecovery=interval(rows,'head',...recovery);
  const lags={prepareStart:(headPrep.from-bodyPrep.from)*60,prepareStop:(headPrep.to-bodyPrep.to)*60,mainStart:(headMain.from-bodyMain.from)*60,mainStop:(headMain.to-bodyMain.to)*60,recoveryStart:(headRecovery.from-bodyRecovery.from)*60,recoveryStop:(headRecovery.to-bodyRecovery.to)*60};
  t.diagnostic(JSON.stringify({id,lags,bodyPrep,headPrep,bodyMain,headMain,bodyRecovery,headRecovery}));
  for(const [name,lag]of Object.entries(lags))assert.ok(lag>=5-1e-6&&lag<=10+1e-6,`${id} ${name} actual body→head delay ${lag}frames`);
  const first=rows.find(row=>row.t>=.7),eye=rows.find(row=>row.eyeLook>1e-5),visibleHead=rows.find(row=>row.t>first.t&&row.head.distanceTo(first.head)>1e-7),eyeLead=(visibleHead.t-eye.t)*60;assert.ok(eyeLead>=6-1e-6&&eyeLead<=10+1e-6,`${id} eyes lead actual visible head ${eyeLead}frames`);
  const strokes={};for(const key of ['head','bill']){const checks=principles(rows,key,peck?'comedy':'everyday');assert.equal(checks.anticipation.result,'pass',`${id} ${key}: ${JSON.stringify(checks.anticipation)}`);assert.ok(['pass','n/a'].includes(checks.arcs.result),`${id} ${key}: ${JSON.stringify(checks.arcs)}`);strokes[key]={anticipation:checks.anticipation,arcs:checks.arcs,rawMain:arc(rows,key,peck?1.9:1.4,peck?3.45:3.016666666667),rawRecovery:arc(rows,key,...recovery)};}
  assert.ok(maxHeadTurn<.15,'actual head never snaps');results.push({id,maxHipPlane,maxHeadTurn,eyeLead,lags,strokes});
 }
 t.diagnostic(JSON.stringify({method:'Actual visible head/bill at60Hz through all three full food phases; unchanged published anticipation/arcs limits, actual torso mesh halfspaces and hierarchy intervals; no claim of complete creature standard',thresholds:{anticipation:THRESHOLDS.anticipationRatio,arcs:THRESHOLDS.arcBands},results}));
});

test('the real loose market fish and every held vertex stay above the actual auction floor',t=>{
 const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],phase=bird.life.phases.find(p=>p.id==='market-peck'),box=new THREE.Box3();bird.elapsed=phase.from-1/60;gulls.update(0,720);
 let minimum=Infinity;for(let i=1;i<=60*(phase.duration+1);i++){gulls.update(i/60,720);if(!bird.marketFish.visible)continue;box.setFromObject(bird.marketFish,true);minimum=Math.min(minimum,box.min.y-GULL_LIFE.market.floor);assert.ok(box.min.y>=GULL_LIFE.market.floor-1e-5,`actual fish triangles enter the floor at ${bird.state.id}/${bird.state.phase}: ${box.min.y-GULL_LIFE.market.floor}m`);}t.diagnostic(JSON.stringify({actualMinimumVertexFloorClearance:minimum}));
});

test('the same real fish has no orientation snap at either bill pickup',t=>{
 const results=[];
 for(const kind of ['sea','market']){
  const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],phase=bird.life.phases.find(p=>p.id===(kind==='sea'?'sea-catch':'market-peck')),fish=kind==='sea'?bird.seaFish:bird.marketFish;bird.elapsed=phase.from+phase.duration*.5-1/60;gulls.update(0,720);let prior=fish.quaternion.clone();
  let maximum=0;for(let i=1;i<60*4;i++){gulls.update(i/60,720);if(!fish.visible)break;const delta=prior.angleTo(fish.quaternion);maximum=Math.max(maximum,delta);assert.ok(delta<.15,`${kind} fish orientation changes ${delta}rad in one60Hz frame`);prior.copy(fish.quaternion);}results.push({kind,maxActualFishQuaternionPer60HzFrame:maximum});
 }t.diagnostic(JSON.stringify(results));
});
