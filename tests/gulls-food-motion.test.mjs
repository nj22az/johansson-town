import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildGulls} from '../src/world/gulls.js';
import {GULL_LIFE} from '../src/world/gull-life.js';
import {analyse,THRESHOLDS,JOINTS,EFFECTORS} from '../tools/animation-audit.mjs';
import {AUCTION_FLOOR,SHED_KIT} from '../src/world/fish-market.js';
import {EAST_QUAY} from '../src/world/okinawa/layout.js';
import {createTown} from '../src/world/town.js';
import {createIslandBusinesses} from '../src/world/businesses.js';
import {installDOM} from './fixtures.mjs';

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

test('every real market fish vertex and all walking/standing gull feet clear and stand on the actual drawn damp pad',t=>{
 installDOM();const world=createTown({scene:new THREE.Scene(),sites:createIslandBusinesses(),mobile:true,shadows:false,register(){},enter(){},onAction(){}}),market=world.group.getObjectByName('Okinawan quarters'),D=SHED_KIT.damp;assert.ok(market);market.updateWorldMatrix(true,true);
 // Inspect the real finished mesh, not a replacement box at the declared
 // height. The two upward faces span the full authored damp-pad footprint.
 const top=[],low=[],normal=new THREE.Vector3(),bounds=new THREE.Box3(),v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],lowRegion=new THREE.Box3(new THREE.Vector3(D.minX-.1,AUCTION_FLOOR-.05,D.minZ-.1),new THREE.Vector3(D.maxX+.1,AUCTION_FLOOR+.1,D.maxZ+.1));
 market.traverse(mesh=>{const p=mesh.geometry?.attributes?.position;if(!mesh.isMesh||!p||!mesh.visible||!(mesh.layers.mask&1))return;const index=mesh.geometry.index;for(let i=0;i<(index?.count??p.count);i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld);const triangle=new THREE.Triangle(...v);triangle.getNormal(normal);bounds.setFromPoints(v);if(bounds.intersectsBox(lowRegion))low.push({triangle:triangle.clone(),bounds:bounds.clone(),normal:normal.clone()});if(normal.y<.999)continue;if(Math.abs(bounds.min.x-D.minX)<1e-5&&Math.abs(bounds.max.x-D.maxX)<1e-5&&Math.abs(bounds.min.z-D.minZ)<1e-5&&Math.abs(bounds.max.z-D.maxZ)<1e-5)top.push(triangle.clone());}});
 assert.equal(top.length,2,'the real rendered damp pad supplies two upward top triangles');assert.ok(Math.abs(top.reduce((n,triangle)=>n+triangle.getArea(),0)-(D.maxX-D.minX)*(D.maxZ-D.minZ))<1e-4,'the full real patch is covered');
 const corners=top.map(triangle=>[triangle.a,triangle.b,triangle.c]),sameXZ=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)<1e-6,shared=corners[0].filter(a=>corners[1].some(b=>sameXZ(a,b))),unique=[];
 for(const corner of corners.flat()){if(!unique.some(p=>sameXZ(p,corner)))unique.push(corner);assert.ok((Math.abs(corner.x-D.minX)<1e-5||Math.abs(corner.x-D.maxX)<1e-5)&&(Math.abs(corner.z-D.minZ)<1e-5||Math.abs(corner.z-D.maxZ)<1e-5),'actual pad top vertices are the four rectangle corners');assert.ok(Math.abs(corner.y-corners[0][0].y)<1e-8,'the two real top triangles are coplanar');}
 assert.equal(unique.length,4);assert.equal(shared.length,2);assert.ok(Math.abs(shared[0].x-shared[1].x)>(D.maxX-D.minX)/2&&Math.abs(shared[0].z-shared[1].z)>(D.maxZ-D.minZ)/2,'the triangles share the interior rectangle diagonal, proving non-overlapping full coverage');
 const ray=new THREE.Ray(),down=new THREE.Vector3(0,-1,0),hit=new THREE.Vector3(),box=new THREE.Box3(),point=new THREE.Vector3(),surfaceAt=(x,z,{requirePad=true}={})=>{
  const r=requirePad?D:EAST_QUAY.shed;assert.ok(x>=r.minX-1e-5&&x<=r.maxX+1e-5&&z>=r.minZ-1e-5&&z<=r.maxZ+1e-5,requirePad?'every route/foot/loose-fish contact lies inside the actual damp patch':'carried fish overhang still has the actual shed slab below it');ray.origin.set(x,AUCTION_FLOOR+1,z);ray.direction.copy(down);let y=-Infinity;for(const {triangle,normal}of low)if(normal.y>.9&&ray.intersectTriangle(triangle.a,triangle.b,triangle.c,false,hit))y=Math.max(y,hit.y);assert.ok(Number.isFinite(y),'a real upward market triangle supports the sampled XZ, including the drain/grate');return y;
 };
 const actualTop=surfaceAt((D.minX+D.maxX)/2,(D.minZ+D.maxZ)/2);assert.equal(D.thickness,.005,'the existing drawn5mm pad thickness is preserved');assert.ok(Math.abs(actualTop-AUCTION_FLOOR-D.thickness)<1e-8);assert.ok(Math.abs(GULL_LIFE.market.floor-actualTop)<1e-8,'route support agrees with the real top, not the slab below');assert.equal(GULL_LIFE.market.drainClearance,.12);assert.equal(GULL_LIFE.market.z,SHED_KIT.drain.z+SHED_KIT.drain.width/2+GULL_LIFE.market.drainClearance,'the authored path is12cm north of the actual drain north edge');
 let minimum=Infinity,fishVertices=0,footCorners=0,plantedCorners=0,bottomVertices=0,footTriangleChecks=0;const sampled={},durations={},bottomCache=new WeakMap(),lastFoot=new WeakMap();
 const bottomOf=foot=>{if(bottomCache.has(foot))return bottomCache.get(foot);const points=[];foot.traverse(mesh=>{const p=mesh.geometry?.attributes?.position;if(!mesh.isMesh||!p)return;const index=mesh.geometry.index;for(let i=0;i<(index?.count??p.count);i+=3){const vertices=[0,1,2].map(k=>new THREE.Vector3().fromBufferAttribute(p,index?index.getX(i+k):i+k));new THREE.Triangle(...vertices).getNormal(normal);if(normal.y<-.999)for(const local of vertices)points.push({mesh,local});}});assert.ok(points.length>=6,'real webbed-foot bottom triangles are inspected');bottomCache.set(foot,points);return points;};
 const marketPhases=new Set(['market-walk','market-peck','market-leave','market-takeoff']),gulls=buildGulls({group:new THREE.Group()});let seconds=0;
 for(const bird of gulls.birds){const first=bird.life.phases.find(p=>p.id==='market-walk'),last=bird.life.phases.find(p=>p.id==='market-takeoff');bird.elapsed=first.from-1/60;seconds=Math.max(seconds,last.to-first.from);for(const id of ['market-flight',...marketPhases,'office-flight']){const phase=bird.life.phases.find(p=>p.id===id);durations[bird.id+':'+id]={duration:phase.duration,arcLength:phase.length??0};}}gulls.update(0,720);
 // One fixture followed by one uninterrupted sequence per bird preserves the
 // real pickup/recovery/grip state into leave/takeoff; never flatten/restart it.
 for(let frame=1;frame<=Math.ceil(seconds*60);frame++){gulls.update(frame/60,720);for(const bird of gulls.birds){const id=bird.state.id;if(!marketPhases.has(id))continue;sampled[bird.id+':'+id]=(sampled[bird.id+':'+id]||0)+1;assert.ok(Math.abs(bird.root.position.y-GULL_LIFE.bodyHeight-surfaceAt(bird.root.position.x,bird.root.position.z))<1e-8,'every actual market route sample uses real pad-top support');
   for(const leg of bird.legs){box.setFromObject(leg.foot,true);const planted=leg.foot.userData.planted;for(const x of [box.min.x,box.max.x])for(const z of [box.min.z,box.max.z]){const y=surfaceAt(x,z);assert.ok(box.min.y>=y-1e-5,'no whole-foot corner enters the actual drawn pad');if(planted){assert.ok(Math.abs(box.min.y-y)<1e-5,'every planted whole foot rests on actual upward triangles');plantedCorners++;}footCorners++;}
    // A narrow grate can lie wholly between the foot corners. Test its actual
    // triangles against the entire real rectangular webbed-foot local volume.
    leg.foot.traverse(mesh=>{if(!mesh.isMesh)return;mesh.geometry.computeBoundingBox();const inside=mesh.geometry.boundingBox.clone().expandByScalar(-1e-5),worldBounds=mesh.geometry.boundingBox.clone().applyMatrix4(mesh.matrixWorld),inverse=mesh.matrixWorld.clone().invert();for(const fitting of low){if(!worldBounds.intersectsBox(fitting.bounds))continue;const triangle=fitting.triangle.clone();triangle.a.applyMatrix4(inverse);triangle.b.applyMatrix4(inverse);triangle.c.applyMatrix4(inverse);assert.equal(inside.intersectsTriangle(triangle),false,`${bird.name} ${id}/${bird.state.phase}: actual drain/grate triangle enters the real whole foot`);footTriangleChecks++;}});
    for(const bottom of bottomOf(leg.foot)){point.copy(bottom.local).applyMatrix4(bottom.mesh.matrixWorld);const gap=point.y-surfaceAt(point.x,point.z);assert.ok(gap>=-1e-5,'actual foot-bottom vertices never enter the real pad');if(planted)assert.ok(Math.abs(gap)<1e-5,'every actual planted bottom vertex meets the drawn surface');bottomVertices++;}
    const at=leg.foot.getWorldPosition(new THREE.Vector3()),prior=lastFoot.get(leg.foot);if(bird.state.kind==='walk'&&planted&&prior?.planted&&prior.id===id)assert.ok(at.distanceTo(prior.at)<1e-7,'a continuously planted foot does not slide');lastFoot.set(leg.foot,{at,planted,id});assert.ok(leg.lower.localToWorld(new THREE.Vector3(0,-.055,0)).distanceTo(at)<1e-5,'the actual ankle remains joined to its foot');
   }
   if(bird.state.kind==='walk')assert.ok(bird.legs.some(leg=>leg.foot.userData.planted),'each walking bird retains an actual supporting foot');
   if(bird.marketFish.visible){bird.marketFish.updateWorldMatrix(true,true);bird.marketFish.traverse(mesh=>{const p=mesh.geometry?.attributes?.position;if(!mesh.isMesh||!p)return;for(let i=0;i<p.count;i++){point.fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld);const gap=point.y-surfaceAt(point.x,point.z,{requirePad:!bird.state.marketFish});minimum=Math.min(minimum,gap);assert.ok(gap>=-1e-5,`${bird.name} ${id}/${bird.state.phase}: actual fish vertex enters the real drawn market floor by${-gap}m`);fishVertices++;}});}
 }}
 for(const id of ['shio','nagi','sora','nami'])for(const phase of marketPhases)assert.ok(sampled[id+':'+phase]>50,'all four birds traverse every market walking/standing path over the real patch');assert.ok(fishVertices>10000&&plantedCorners>1000);t.diagnostic(JSON.stringify({actualTop,actualMinimumVertexFloorClearance:minimum,fishVertices,footCorners,plantedCorners,bottomVertices,footTriangleChecks,lowDrawnTriangles:low.length,sampled,durations,method:'Real assembled town-quarter pad/drain/grate/slab triangles; all four actual rigs continuously from walk through peck/recovery/leave/takeoff at60Hz, every current market walk/stand sample, every visible fish vertex, whole-foot corner and actual bottom-triangle vertex, plus entire local foot-volume/actual fitting-triangle overlap, unchanged1e-5m penetration/support,1e-7m no-slide and1e-5m ankle bounds.'}));
});

test('the same real fish has no orientation snap at either bill pickup',t=>{
 const results=[];
 for(const kind of ['sea','market']){
  const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],phase=bird.life.phases.find(p=>p.id===(kind==='sea'?'sea-catch':'market-peck')),fish=kind==='sea'?bird.seaFish:bird.marketFish;bird.elapsed=phase.from+phase.duration*.5-1/60;gulls.update(0,720);let prior=fish.quaternion.clone();
  let maximum=0;for(let i=1;i<60*4;i++){gulls.update(i/60,720);if(!fish.visible)break;const delta=prior.angleTo(fish.quaternion);maximum=Math.max(maximum,delta);assert.ok(delta<.15,`${kind} fish orientation changes ${delta}rad in one60Hz frame`);prior.copy(fish.quaternion);}results.push({kind,maxActualFishQuaternionPer60HzFrame:maximum});
 }t.diagnostic(JSON.stringify(results));
});
