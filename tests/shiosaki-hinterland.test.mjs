import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3,Raycaster} from '../vendor/three.module.js';
import {buildHinterland} from '../src/world/mainland-hinterland.js';
import {hinterlandAt,WEST_COAST} from '../src/world/mainland-hinterland-plan.js';
import {mainlandWorld,mainlandLandMass,SHIOSAKI_OUTLINE} from '../src/world/mainland-plan.js';
const g=new Group(),terrain=buildHinterland(g);
test('two batches under 26k triangles; no inverted or collapsed topography',()=>{
 assert.equal(g.children.length,2);
 let n=0;
 for(const {geometry:geo} of g.children){
  const p=geo.attributes.position,t=geo.index.array;
  for(let i=0;i<t.length;i+=3){
   const [a,b,c]=[0,1,2].map(j=>new Vector3().fromBufferAttribute(p,t[i+j]));
   const f=b.sub(a).cross(c.sub(a));
   assert.ok(f.length()>1e-6);
   if(geo===terrain.geometry)assert.ok(f.y>=0);
   n++;
  }
 }
 assert.ok(n<26000);
});
test('substantial inland relief, continuous sheltered coastal fill and no town or runway overlay',()=>{
 const at=(x,z)=>new Raycaster(new Vector3(x,300,z),new Vector3(0,-1,0)).intersectObject(terrain)[0]?.point.y;
 for(const [x,z] of [[-90,12],[-143,52],[4,145],[-17,240],[91,126],[-74,500]]){
  assert.ok(at(x,z)>3);assert.ok(mainlandLandMass(...mainlandWorld(x,z)));
 }
 for(const [x,z] of [[0,18],[26,51],[26,80],[150,46],[300,45],[-148,-83]])assert.equal(at(x,z),undefined);
 for(const x of [63,66,69])assert.ok(Math.abs(at(x,6)+.02)<.001);
});
test('skiff and chart share western waterline including hull margin',()=>{
 WEST_COAST.forEach(([x,z],i)=>{
  assert.deepEqual(SHIOSAKI_OUTLINE[i],mainlandWorld(x,z));
  assert.equal(hinterlandAt(x,z-1),false);
  assert.equal(hinterlandAt(x,z-1,2),true);
 });
});
