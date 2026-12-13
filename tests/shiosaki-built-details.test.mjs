import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildMainlandSchool} from '../src/world/mainland-school.js';
import {buildShiosakiPlant} from '../src/world/mainland-power.js';

test('School artwork follows each board and the two rain leaders stay beside the outer columns',()=>{
 installDOM();
 const {group}=buildMainlandSchool();
 for(const kind of ['crest','entry','notice','chalk']){
  const sign=group.getObjectByName('School '+kind+' lettering');
  const {width,height}=sign.geometry.parameters;
  const canvas=sign.material.map.image;
  assert.ok(Math.abs(canvas.width/canvas.height-width/height)<.003,kind);
 }
 const parts=group.children.find(o=>o.userData.structureNames?.includes('Veranda rain downpipe'));
 // Sample the lower rings well below the swan neck.
 const p=parts.geometry.attributes.position,leaders=new Set();
 for(let i=0;i<p.count;i++){
  if(p.getY(i)>.15)continue;
  const x=p.getX(i),z=p.getZ(i);
  assert.ok(Math.abs(z-26.629)<.045);
  const post=x<35?28.15:40.86;
  assert.ok(Math.abs(x-post)<.045);leaders.add(post);
 }
 assert.equal(leaders.size,2);
});
test('Shiosaki service bay: a locked gate aligned with the shutter and a clear run for the sliding leaf',()=>{
 const colliders=[],parent=new THREE.Group();
 const plant=buildShiosakiPlant({parent,colliders,register(){}});
 const gate=colliders.find(c=>c.id==='shiosaki-plant-service-gate');
 const bounds=name=>new THREE.Box3().setFromObject(plant.getObjectByName(name));
 const shutter=bounds('Roller shutter and frame'),track=bounds('Recessed sliding gate track');
 assert.equal(gate.x,shutter.getCenter(new THREE.Vector3()).x);
 assert.ok(gate.w>shutter.max.x-shutter.min.x);
 assert.ok(track.max.x>gate.x+1.5*gate.w);
 assert.ok(track.max.z<bounds('Service gate guide post').min.z);
 assert.ok(bounds('Shiosaki plant sign backing').min.z>track.max.z);
 assert.ok(bounds('Shiosaki plant sign backing').max.y<bounds('Guide keeper').min.y);
 assert.equal(plant.children.filter(o=>o.name==='Service gate roller').length,2);
});
