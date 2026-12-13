import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildMainlandCivic} from '../src/world/mainland-civic.js';
import {mainlandWorld,mainlandSurface} from '../src/world/mainland-plan.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';
import {installDOM} from './fixtures.mjs';

test('Shiosaki courts: both intake porches and vehicle bay notices are accessible, but the wings stay enclosed',()=>{
 installDOM();
 const parent=new THREE.Group(),colliders=[],actions=new Map();
 const civic=buildMainlandCivic({parent,colliders,register:(a,b,c)=>actions.set(c.id,a)});
 assert.equal(actions.size,4);
 const blocked=(x,z)=>colliders.some(c=>Math.abs(x-c.x)<c.w/2+.29&&Math.abs(z-c.z)<c.d/2+.29);
 parent.updateMatrixWorld(true);
 for(const [id,x,z] of [['hospital',57.4,25],['police',61.6,9],['ambulance',65,23],['police-garage',55,11]]){
  const point=actions.get('shiosaki-'+id);
  assert.ok(point.userData.explicitReach);
  assert.ok(point.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(x,1,z))<point.userData.reach);
  for(let i=0;i<=100;i++){
   const v=16.5+(z-16.5)*i/100;
   assert.ok(mainlandSurface(...mainlandWorld(x,v),.29)&&!blocked(x,v),'Blocked '+id+' at '+v);
  }
  assert.ok(blocked(x,z+Math.sign(z-16.5)*1.5));
 }
 const lamp=civic.group.getObjectByName('Recessed intake light');
 civic.update(720);
 const day=lamp.material.emissiveIntensity;
 civic.update(1200);
 assert.ok(lamp.material.emissiveIntensity>day);
 const flags=nearCoplanar(parent,{ink:true});
 assert.equal(flags.length,0,flags.slice(0,6).map(describe).join('\n'));
});
