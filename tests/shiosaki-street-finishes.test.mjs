import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {SHIOSAKI_STREETS} from '../src/world/mainland-plan.js';
import {buildShiosakiStreetSurface,SHIOSAKI_DRAIN_INLETS} from '../src/world/mainland-streets.js';
import {buildMainlandResidentialLane,MAINLAND_HOME_PLOTS} from '../src/world/mainland-residential-lane.js';

test('inlet frames replace road faces at true footprint and height',()=>{
 const paved=SHIOSAKI_STREETS.filter(r=>r.pave);
 const surface=buildShiosakiStreetSurface(paved);
 const p=surface.geometry.attributes.position,uv=surface.geometry.attributes.uv;
 const groups=surface.geometry.groups;
 assert.deepEqual(groups.map(g=>g.materialIndex),[0,1,2]);
 assert.equal(groups.reduce((sum,g)=>sum+g.count,0),p.count);
 assert.ok(p.count/3<14000,'street finish is batched and capped');
 const seen=new Set();
 const contains=(b,x,z)=>x>b[0]&&x<b[1]&&z>b[2]&&z<b[3];
 for(const {start,count,materialIndex:k} of groups)for(let i=start;i<start+count;i+=3){
  const n=[i,i+1,i+2];const m=axis=>n.reduce((sum,j)=>sum+p[axis](j),0)/3;
  const slot=SHIOSAKI_DRAIN_INLETS.find(({bounds})=>contains(bounds,m('getX'),m('getZ')));
  if(k===2){
   assert.ok(slot,'the steel material stays inside a defined grate');
   seen.add(slot.name);
   for(const j of n){
    assert.ok(Math.abs(p.getY(j)-.006)<1e-6,'grates sit flush with the road');
    assert.ok(uv.getX(j)>=0&&uv.getX(j)<=1&&uv.getY(j)>=0&&uv.getY(j)<=1);
   }
  }else if(n.every(j=>Math.abs(p.getY(j)-.006)<1e-6)){
   assert.equal(slot,undefined,'no road face underneath the grate');
  }
 }
 assert.equal(seen.size,5);
 assert.equal(new Set(surface.material.map(m=>m.map.uuid)).size,3);
});
test('occupied Fukugi wind walls enclose a yard without blocking the entrance or footway',()=>{
 const lane=buildMainlandResidentialLane({parent:new THREE.Group(),colliders:[]});
 const walls=lane.colliders.filter(c=>c.id.endsWith(':wind-wall'));
 assert.equal(walls.length,4);
 for(const p of MAINLAND_HOME_PLOTS){
  for(const wall of walls.filter(w=>w.id.startsWith(p.id))){
   assert.ok(Math.abs(wall.x-p.entrance[0])>wall.w/2+.38);
   assert.ok(Math.abs(wall.z-p.approach[2])>wall.d/2+1.05);
  }
 }
});
