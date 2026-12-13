import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {SHIOSAKI_BANKS} from '../src/world/mainland-landform.js';
import {buildShiosakiTerrain} from '../src/world/mainland-terrain.js';
import {SHIOSAKI_STREETS} from '../src/world/mainland-plan.js';

const colliders=[];
const g=buildShiosakiTerrain(new THREE.Group(),{colliders,loadArmour:null});
test('planted banks have surveyed solids and keep street, court, rail, school and power access',()=>{
 const zones=[...SHIOSAKI_STREETS.map(r=>r.route),[-37,-22.2,8.3,21],[-50,50,48,54],[22,43,18,42],[31,47,-5,13]];
 for(const [name,l,r,s,n,rows] of SHIOSAKI_BANKS){
  const c=colliders.find(q=>q.id==='Shiosaki bank · '+name);
  assert.deepEqual([c.x,c.z,c.w,c.d,c.height],[(l+r)/2,(s+n)/2,r-l,n-s,rows*.235]);
  for(const [x,X,z,Z] of zones)assert.ok(r+.65<x||l-.65>X||n+.65<z||s-.65>Z,name);
 }
});
test('windbreak landforms and their vegetation fit two batches within twenty thousand triangles',()=>{
 let faces=0;
 for(const name of ['Shiosaki · battered windbreak terraces and prop roots','Shiosaki · salt-pruned pandanus']){
  const mesh=g.getObjectByName(name);
  const p=mesh.geometry.attributes.position;
  assert.ok(p.array.every(Number.isFinite));
  faces+=p.count/3;
 }
 assert.ok(faces<20000);
});
