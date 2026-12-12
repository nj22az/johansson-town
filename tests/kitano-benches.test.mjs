import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildKitanoBench,KITANO_BENCHES} from '../src/world/kitano-benches.js';
import {installDOM} from './fixtures.mjs';

test('Kitano bench variants support both sitters at the drawn top and front edge',()=>{
 installDOM();
 for(const kind of Object.keys(KITANO_BENCHES)){
  const spec=KITANO_BENCHES[kind],model=buildKitanoBench(kind);
  model.updateMatrixWorld(true);
  for(const x of [-.36,0,.36]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x,spec.height+.02,0),new THREE.Vector3(0,-1,0),0,.05);
   const hit=ray.intersectObject(model,true)[0];
   assert.ok(hit,kind+' has a board below the sitter');
   assert.ok(Math.abs(hit.point.y-spec.height)<.001,kind+' seat rests at surveyed height');
   const flat=()=>ray.intersectObject(model,true).filter(h=>h.face.normal.y>.99);
   ray.ray.origin.z=-spec.front+.008;assert.ok(flat().length,kind+' holds the front of the seat');
   ray.ray.origin.z=-spec.front-.011;assert.equal(flat().length,0,kind+' keeps shins beyond the front edge');
  }
  const backRay=new THREE.Raycaster(new THREE.Vector3(0,.82,-1),new THREE.Vector3(0,0,1),0,1.5);
  assert.equal(backRay.intersectObject(model,true).length>0,kind==='beach');
 }
});

test('each Kitano bench keeps drawable texture coordinates and a light static geometry budget',()=>{
 installDOM();
 for(const kind of Object.keys(KITANO_BENCHES)){
  const model=buildKitanoBench(kind,{groundAt:(x,z)=>x*.07-z*.1});
  let tris=0;model.traverse(mesh=>{
   if(!mesh.isMesh)return;
   if(mesh.name==='Bench ground contact wash'){assert.equal(mesh.material.depthWrite,false);assert.equal(mesh.material.userData.noInk,true);}
   else assert.equal(mesh.material.vertexColors,true);
   const {position,normal,uv}=mesh.geometry.attributes;
   assert.equal(normal.count,position.count);assert.equal(uv.count,position.count);
   assert.ok(position.array.every(Number.isFinite));
   assert.ok(uv.array.every(Number.isFinite));
   tris+=(mesh.geometry.index?.count??position.count)/3;
  });
  assert.ok(tris<=800,kind+' fits the per-bench triangle budget: '+tris);
  assert.ok(model.children.length<=4,kind+' uses no more than four local draws');
  for(const s of [-1,1]){
   const x=s*KITANO_BENCHES[kind].support;
   const ray=new THREE.Raycaster(new THREE.Vector3(x,.24,-1),new THREE.Vector3(0,0,1),0,1.5);
   assert.ok(ray.intersectObject(model,true).length,kind+' is supported at both ends');
  }
 }
});
