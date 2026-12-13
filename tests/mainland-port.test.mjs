import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MAINLAND_PORT_PLAN as plan,buildMainlandPort} from '../src/world/mainland-port.js';

const touches=(x,z,c,r=0)=>Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r;

test('port deck reaches the shore and leaves through circulation clear including spawn',()=>{
 const colliders=[],parent=new THREE.Group(),{group,solids,surfaceAt,dispose}=buildMainlandPort({parent,colliders});
 assert.equal(group.parent,parent);assert.equal(colliders.length,solids.length);
 assert.ok(colliders.length>=12);
 assert.deepEqual(plan.arrival,[0,0,-8]);
 for(let z=-24.25;z<=5;z+=.25)for(let x=-2;x<=2;x+=.5){
  assert.ok(!solids.some(c=>touches(x,z,c,.33)),`clear passenger path at ${x} ${z}`);
  assert.equal(surfaceAt(x,z),z<=-12?0:null);
 }
 assert.equal(surfaceAt(3.21,-21),null);
 assert.equal(surfaceAt(0,-25.1),null);
 assert.ok(solids.some(c=>touches(2.84,-20,c,.33)),'waterside rail has collision');
 assert.ok(solids.some(c=>touches(0,-24.76,c,.33)),'end rail has collision');
 dispose();assert.equal(parent.children.length,0);assert.equal(colliders.length,0);
});

test('each authored port action is reached from a clear physical point',()=>{
 const handlers=[],port=buildMainlandPort({register:(o,label,data)=>handlers.push({o,label,data})});
 assert.deepEqual(handlers.map(({data})=>data.id),['mainland-harbour-board','mainland-ferry-return','mainland-fish-ledger']);
 for(const {o,label,data} of handlers){
  assert.ok(label&&data.title&&data.text);
  assert.equal(o.parent,port.group);
  assert.ok(!port.solids.some(c=>touches(o.position.x,o.position.z,c,.31)),label);
  assert.ok(o.userData.reach<=2 && o.userData.sameLevel);
 }
 port.dispose();
});

test('authored geometry is batched, lit after sunset, and resets at daytime',()=>{
 const port=buildMainlandPort(),meshes=port.group.children.filter(o=>o.isMesh);
 const lamps=meshes.filter(o=>o.name==='Protected warm ferry light');
 assert.equal(lamps.length,4);assert.ok(meshes.length<=18);
 port.update(12*60);assert.ok(lamps.every(l=>l.material.emissiveIntensity===0));
 port.update(20*60);assert.ok(lamps.every(l=>l.material.emissiveIntensity>.85));
 port.update(27*60);assert.ok(lamps.every(l=>l.material.emissiveIntensity>.85));
 port.update(13*60);assert.ok(lamps.every(l=>l.material.emissiveIntensity===0));
 port.dispose();
});
