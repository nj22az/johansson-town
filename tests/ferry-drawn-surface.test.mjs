import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {GANGWAY_LENGTH,GANGWAY_PLATE,GANGWAY_TREADS,GANGWAY_SURFACES} from '../src/world/ferry-model.js';
import {FERRY_H1_ENABLED} from '../src/world/ferry-engine-room-plan.js';
import {createFerryGroundSample} from '../src/world/ferry-ground-sample.js';
import {groundHeight,routeAt} from '../src/world/layout.js';
import {readGangwayDrawnSupports,raycastGangwaySupport,makeDrawnGangwayQuery} from './ferry-drawn-surface-fixture.mjs';

function fixture(berth){
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});assert.equal(run.parkAt(berth),true);run.update(1/60,600,0);
 return {run,plank:run.ferry.userData.gangway,sample:createFerryGroundSample(run),walk:createFerryWalk(run)};
}
const centre=face=>face.localCorners.reduce((sum,p)=>sum.add(new THREE.Vector3(...p)),new THREE.Vector3()).multiplyScalar(.25);
function compare(f,p,label){
 f.sample.prepare();const expected=raycastGangwaySupport(f.run,p.x,p.z),actual=f.sample(p.x,p.z,p.y+.1);
 assert.ok(expected,label+' has actual merged triangles under it');assert.equal(actual?.floor,'gangway',label+' selects the finite gangway');
 assert.ok(Math.abs(actual.y-expected.y)<1e-6,label+' agrees with actual drawn-solid ray height: '+(actual.y-expected.y));
 assert.ok(new THREE.Vector3(...actual.normal).angleTo(new THREE.Vector3(...expected.normal))<1e-7,label+' returns the actual face normal');
 assert.ok(new THREE.Vector3(...actual.supportNormal).angleTo(new THREE.Vector3(...expected.supportNormal))<1e-7,label+' retains the actual broad tread normal');
 const indexed=makeDrawnGangwayQuery(f.run,readGangwayDrawnSupports(f.run))(p.x,p.z,p.y+.1);
 assert.ok(indexed&&Math.abs(indexed.y-expected.y)<1e-7,label+' independently indexed actual-face query agrees with the triangle ray');
 assert.ok(new THREE.Vector3(...indexed.normal).angleTo(new THREE.Vector3(...expected.normal))<1e-7,label+' indexed query returns the actual face normal');
 return {expected,actual};
}

test('gangway solid descriptors preserve the original plate and all anti-slip boxes',()=>{
 assert.equal(GANGWAY_TREADS.length,FERRY_H1_ENABLED?16:8);assert.equal(GANGWAY_SURFACES.length,GANGWAY_TREADS.length+1);
 assert.deepEqual(GANGWAY_PLATE.size,[GANGWAY_LENGTH,.06,1.4]);assert.deepEqual(GANGWAY_PLATE.position,[GANGWAY_LENGTH/2,0,0]);
 for(const [i,tread] of GANGWAY_TREADS.entries()){
  assert.deepEqual(tread.size,[.04,.03,1.36]);assert.deepEqual(tread.position,[.15+i*.25,.045,0]);
  assert.equal(tread.top,.06);assert.equal(tread.bottom,.03);assert.ok(Object.isFrozen(tread)&&Object.isFrozen(tread.size)&&Object.isFrozen(tread.position)&&Object.isFrozen(tread.x)&&Object.isFrozen(tread.z));
 }
 assert.ok(Object.isFrozen(GANGWAY_SURFACES)&&Object.isFrozen(GANGWAY_TREADS)&&Object.isFrozen(GANGWAY_PLATE));
});

for(const berth of ['town','airport'])test('finite shoe support matches actual merged gangway solids at '+berth,async t=>{
 const f=fixture(berth),faces=readGangwayDrawnSupports(f.run),topFaces=faces.filter(face=>face.localNormal[1]>.99),treads=topFaces.filter(face=>face.feature==='tread');
 await t.test('independent mesh topology includes every real raised strip and excludes entire rail solids',()=>{
  assert.equal(topFaces.length,GANGWAY_TREADS.length+1);assert.equal(treads.length,GANGWAY_TREADS.length);
  assert.ok(faces.every(face=>face.localBounds.max[1]<.1),'no tall post bottom can masquerade as a low support');
  const rawRay=new THREE.Raycaster();
  for(const [i,face] of treads.entries()){
   const p=centre(face).applyMatrix4(f.plank.matrixWorld),{expected}=compare(f,p,'tread '+i);
   // This second path uses THREE.Raycaster on the actual merged BufferGeometry, not the extracted quad reader.
   rawRay.set(p.clone().add(new THREE.Vector3(0,.25,0)),new THREE.Vector3(0,-1,0));
   const hit=rawRay.intersectObjects(f.plank.children,true)[0];assert.ok(hit,'actual merged mesh ray hits strip '+i);
   assert.ok(Math.abs(hit.point.y-expected.y)<1e-6,'triangle reader and actual merged mesh ray agree');
  }
 });
 await t.test('plate gaps, full width and sloped top projections retain their own finite heights',()=>{
  for(const [x,z] of [[.27,0],[2.05,.695],[2.05,-.695]]){
   const p=new THREE.Vector3(x,.03,z).applyMatrix4(f.plank.matrixWorld),{expected}=compare(f,p,'plate gap '+x+','+z);
   assert.equal(expected.face.feature,'plate','no global raised plane bridges the actual gaps or side margins');
  }
  for(const face of treads){
   const min=face.localBounds.min,max=face.localBounds.max;
   for(const x of [min[0]+.001,max[0]-.001])compare(f,new THREE.Vector3(x,max[1],0).applyMatrix4(f.plank.matrixWorld),'sloped strip edge '+x);
  }
 });
 await t.test('upward-facing tilted riser wedges are actual solid support, with separate posture normal',()=>{
  const risers=faces.filter(face=>face.feature==='tread'&&Math.abs(face.localNormal[0])>.99);
  assert.equal(risers.length,GANGWAY_TREADS.length,'each real pitched cleat has one upward-facing end');
  for(const [i,face] of risers.entries()){
   const p=centre(face).applyMatrix4(f.plank.matrixWorld),{expected,actual}=compare(f,p,'projected riser '+i);
   assert.ok(Math.abs(expected.face.localNormal[0])>.99,'vertical world ray encounters the real side, not its top projection');
   assert.ok(new THREE.Vector3(...actual.normal).angleTo(new THREE.Vector3(...actual.supportNormal))>1,'tiny steep risers do not become the preferred whole-shoe orientation');
  }
 });
 await t.test('boundaries retain all finite raised face edges and their genuine normals',()=>{
  const edges=f.sample.boundaries().filter(edge=>edge.part==='gangway'),raised=edges.filter(edge=>edge.raised);
  assert.equal(edges.length,faces.length*4);assert.equal(new Set(raised.map(edge=>edge.surfaceId)).size,GANGWAY_TREADS.length);
  assert.ok(raised.every(edge=>edge.feature==='tread'&&edge.localTop===.06&&edge.faceId&&Object.isFrozen(edge.normal)&&Object.isFrozen(edge.supportNormal)));
  for(const edge of edges){assert.ok(Math.abs(new THREE.Vector3(...edge.normal).length()-1)<1e-12);assert.ok(edge.normal[1]>.15);}
 });
 await t.test('no infinite, exterior or high-storey gangway support is invented',()=>{
  for(const local of [[GANGWAY_LENGTH/2,.03,1.1],[GANGWAY_LENGTH+1,.03,0]]){
   const p=new THREE.Vector3(...local).applyMatrix4(f.plank.matrixWorld);assert.equal(raycastGangwaySupport(f.run,p.x,p.z),null);
   assert.notEqual(f.sample(p.x,p.z,p.y)?.floor,'gangway','outside the finite visible solids');
  }
  const p=centre(treads[4]).applyMatrix4(f.plank.matrixWorld);assert.notEqual(f.sample(p.x,p.z,p.y+2)?.floor,'gangway','another storey cannot select the plank');
 });
 await t.test('all support transforms track actual swell while movement floors retain their original plane',()=>{
  const face=treads[4],local=centre(face),initial=local.clone().applyMatrix4(f.plank.matrixWorld);let motion=0;
  for(const seconds of [.4,1.8,3.6]){
   f.run.update(1/60,600+seconds/60,seconds);f.sample.prepare();f.walk.update();const p=local.clone().applyMatrix4(f.plank.matrixWorld);motion=Math.max(motion,p.distanceTo(initial));compare(f,p,'moving tread at '+seconds);
   const movement=new THREE.Vector3(local.x,.03,local.z).applyMatrix4(f.plank.matrixWorld),floor=f.walk.floorAt(movement.x,movement.z,movement.y,.001,0);
   assert.equal(floor.floor.id,'gangway');assert.ok(Math.abs(floor.y-movement.y)<1e-8,'movement capsule continues to use the authored continuous plate plane');
   const reference=f.sample.movementFloor(movement.x,movement.z,movement.y);
   assert.equal(reference.floor,'gangway');assert.equal(reference.part,'gangway');assert.ok(Math.abs(reference.y-floor.y)<1e-8,'torso reference uses the same real finite movement floor');
   assert.ok(new THREE.Vector3(...reference.normal).angleTo(new THREE.Vector3(...f.sample(p.x,p.z,p.y+.1).supportNormal))<1e-7,'reference retains the broad plate normal');
   assert.ok(f.sample(p.x,p.z,p.y+.1).y-reference.y>.025,'raised strips remain genuine shoe obstacles above the torso reference');
  }
  assert.ok(motion>1e-5,'this fixture really changed the moving gangway pose');
 });
 await t.test('live rolling foot edges use the higher of real pier ground and actual plate solids',()=>{
  let overlaps=0,shoreWins=0;
  for(const seconds of [0,.4,1.8,3.6,5.4,7.2]){
   f.run.update(1/60,600+seconds/60,seconds);f.sample.prepare();
   for(const x of [GANGWAY_LENGTH-.005,GANGWAY_LENGTH-.001,GANGWAY_LENGTH,GANGWAY_LENGTH+.001])for(const z of [-.695,.695]){
    const p=new THREE.Vector3(x,.03,z).applyMatrix4(f.plank.matrixWorld),drawn=raycastGangwaySupport(f.run,p.x,p.z),ground=routeAt(p.x,p.z,0)?groundHeight(p.x,p.z):null;
    if(!drawn||ground===null||Math.abs(p.y-ground)>.6)continue;overlaps++;
    const actual=f.sample(p.x,p.z,p.y),height=Math.max(drawn.y,ground);
    assert.ok(Math.abs(actual.y-height)<1e-6,'a shoe cannot be placed below either real support at the shared foot');
    if(ground>drawn.y+1e-7){shoreWins++;assert.equal(actual.floor,'shore');assert.deepEqual(actual.normal,[0,1,0]);}
   }
  }
  assert.ok(overlaps>0,'the real finite pier overlaps this foot edge');assert.ok(shoreWins>0,'live roll actually lowered a plate corner below the real pier');
 });
 await t.test('closing or hidden access clears prepared solid supports without extending contact ownership',()=>{
  const descriptor=Object.getOwnPropertyDescriptor(f.run,'gangwayOut');Object.defineProperty(f.run,'gangwayOut',{value:0,configurable:true});f.sample.prepare();assert.equal(f.sample.boundaries().filter(edge=>edge.part==='gangway').length,0);
  Object.defineProperty(f.run,'gangwayOut',descriptor);f.sample.prepare();assert.ok(f.sample.boundaries().some(edge=>edge.raised));
  f.run.ferry.visible=false;f.sample.prepare();assert.equal(f.sample.boundaries().filter(edge=>edge.part==='gangway').length,0);assert.equal(readGangwayDrawnSupports(f.run).length,0,'hidden actual meshes cannot be reported as visible support');
 });
});
