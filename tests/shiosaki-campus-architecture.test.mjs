import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildMainlandSchool} from '../src/world/mainland-school.js';
import {buildMainlandAirport} from '../src/world/mainland-airport.js';
import {SHIOSAKI_AIRPORT as A} from '../src/world/shiosaki-airport-plan.js';

test('Blender roof batches are present before first draw and seat on the correct footprints',()=>{
 installDOM();
 const parent=new THREE.Group(),opt={parent,colliders:[],register(){},shadows:true};
 buildMainlandSchool(opt);
 buildMainlandAirport(opt);
 parent.traverse(o=>{if(o.geometry)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);});
 const roof=parent.getObjectByName('School · tiled hip and veranda');
 const hall=parent.getObjectByName('Terminal · three vaulted bays');
 const bounds=o=>new THREE.Box3().setFromObject(o);
 for(const batch of [roof,hall]){
  assert.ok(batch.castShadow&&batch.receiveShadow);
  assert.ok(batch.material.map&&batch.material.vertexColors);
  const a=batch.geometry.attributes;
  assert.equal(a.position.count,a.normal.count);
  assert.equal(a.position.count,a.color.count);
  assert.equal(batch.userData.kitSources.reduce((n,r)=>n+r.count,0),a.position.count);
  assert.ok(a.position.array.every(Number.isFinite));
  assert.ok(a.position.count/3<8000);
 }
 assert.equal(hall.position.x,A.terminal[0]);
 assert.equal(hall.position.z,A.terminal[1]);
 assert.ok(bounds(hall).max.y>5.6);
 const vertices=hall.geometry.attributes.position;
 for(let i=0;i<vertices.count;i++){
  if(Math.abs(vertices.getX(i))<14)assert.ok(vertices.getY(i)>2.65,"headroom in concourse");
 }
 assert.ok(bounds(roof).max.y>5&&bounds(roof).min.y>2);
 assert.ok(bounds(roof).min.z>26.2&&bounds(roof).min.z<26.4);
 const ray=new THREE.Raycaster();
 for(const post of parent.children.flatMap(g=>g.children).filter(o=>o.name==='Canopy column')){
  ray.set(new THREE.Vector3(post.position.x,7,post.position.z),new THREE.Vector3(0,-1,0));
  const hits=ray.intersectObject(hall);
  assert.ok(hits.some(h=>h.point.y>3.32));
 }
});

test('Secure apron windows show the apron without opening the walking barrier',()=>{
 const colliders=[],parent=new THREE.Group();
 buildMainlandAirport({parent,register(){},colliders,doc:null});
 parent.updateMatrixWorld(true);
 const [x,z]=A.terminal;
 for(const d of [-1,1]){
  const eye=new THREE.Vector3(x+d*10,1.63,z+4.4);
  const ray=new THREE.Raycaster(eye,new THREE.Vector3(0,0,1),0,1.9);
  const hits=ray.intersectObject(parent,true);
  assert.ok(hits.some(h=>h.object.name==='Office window glazing'));
  assert.ok(hits.every(h=>h.object.material.transparent));
  assert.ok(colliders.some(c=>c.id==='Terminal rear service wall'&&Math.abs(c.x-eye.x)<c.w/2&&c.height>eye.y));
 }
});
