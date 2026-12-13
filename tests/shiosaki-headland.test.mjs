import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildShiosakiTerrain} from '../src/world/mainland-terrain.js';
import {onMainlandGround} from '../src/world/mainland-plan.js';
import {isAirportConnector} from '../src/world/shiosaki-airport-plan.js';

const g=buildShiosakiTerrain(new THREE.Group(),{loadArmour:null});
const ground=g.getObjectByName('Raised coral terrace behind seawall');
const beds=g.getObjectByName('Shiosaki · exposed coral limestone beds');
const trunks=g.getObjectByName('Fukugi trunks rooted into the ridge soil');
const foliage=g.getObjectByName('Continuous wind-shaped fukugi canopy above the ridge');
const m=new THREE.Matrix4(),point=new THREE.Vector3();

test('roots straddle the actual triangulated surface and crowns meet stems',()=>{
 assert.equal(trunks.count,foliage.count);
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(let i=0;i<trunks.count;i++){
  trunks.getMatrixAt(i,m);
  const {x,y,z}=point.set(0,-.5,0).applyMatrix4(m);
  ray.ray.origin.set(x,40,z);
  const soil=ray.intersectObject(ground)[0].point.y;
  assert.ok(y<soil&&soil<point.set(0,.5,0).applyMatrix4(m).y);
  foliage.getMatrixAt(i,m);
  point.applyMatrix4(m.invert());
  assert.ok(point.length()<.4);
 }
});
test('outcrops and rootstock clear pedestrian and airport corridors; three draw calls under 28k triangles',()=>{
 let faces=0;
 for(const mesh of [beds,trunks,foliage]){
  const p=mesh.geometry.attributes.position;
  faces+=(mesh.geometry.index??p).count*(mesh.count??1)/3;
  for(let i=0;i<(mesh.count??1);i++){
   if(mesh.isInstancedMesh)mesh.getMatrixAt(i,m);else m.identity();
   for(let j=0;j<p.count;j++){
    const {x,y,z}=point.fromBufferAttribute(p,j).applyMatrix4(m);
    assert.ok(Number.isFinite(x+y+z));
    assert.ok(!isAirportConnector(x,z));
    if(mesh!==foliage)assert.ok(!onMainlandGround(x,z));
   }
  }
 }
 assert.ok(faces<28000);
});
