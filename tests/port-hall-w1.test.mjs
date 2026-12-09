import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {PORT_HALL_PLAN,portHallColliders,portHallSeats} from '../src/world/interiors/port-hall-plan.js';
import {buildPortHall,portHallClock,PORT_HALL_MODEL} from '../src/world/interiors/port-hall.js';

const url=p=>new URL('../'+p,import.meta.url);
const audit=JSON.parse(readFileSync(url('docs/qa/port-hall-w1/blender-audit.json')));

function glb(path){
 const b=readFileSync(path),len=b.readUInt32LE(12),json=JSON.parse(b.subarray(20,20+len).toString('utf8'));
 return {bytes:b.length,json};
}

test('the CAD set, the Blender build and the game read one plan (W1)',()=>{
 const design=JSON.parse(readFileSync(url('art/port-hall/cad/design-w1.json')));
 assert.deepEqual(design.plan,JSON.parse(JSON.stringify(PORT_HALL_PLAN)),'art/port-hall/cad/design-w1.json is stale: run node tools/export-port-hall-plan.mjs and the rebuild');
 assert.deepEqual(design.seats,portHallSeats());assert.deepEqual(design.colliders,portHallColliders());
 const cad=JSON.parse(readFileSync(url('art/port-hall/cad/audit-w1.json')));
 assert.equal(cad.dxf_errors,0);assert.deepEqual(cad.sheets,['PH-W1-01','PH-W1-02','PH-W1-03']);
 for(const f of ['art/port-hall/cad/PH-W1.dxf','art/port-hall/cad/PH-W1.pdf','art/port-hall/Minato_Port_Hall_W1.blend'])assert.ok(statSync(url(f)).size>1000,f);
 const S=PORT_HALL_PLAN.stair;assert.ok(Math.abs(S.risers*S.rise-PORT_HALL_PLAN.room.floorToFloor)<1e-9,'the stair rises floor to floor');
 assert.ok(2*S.rise+S.going>=.55&&2*S.rise+S.going<=.7,'a comfortable 2R+G');
});

test('the runtime model is the audited Blender export, inside the room and on budget',()=>{
 const {bytes,json}=glb(url('assets/'+PORT_HALL_MODEL));
 assert.equal(bytes,audit.runtime_bytes);assert.equal(audit.outward_faces_failed,0);
 let tris=0;const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 for(const mesh of json.meshes)for(const p of mesh.primitives){
  tris+=json.accessors[p.indices].count/3;const a=json.accessors[p.attributes.POSITION];
  for(let i=0;i<3;i++){min[i]=Math.min(min[i],a.min[i]);max[i]=Math.max(max[i],a.max[i]);}
 }
 assert.equal(tris,audit.runtime_triangles);assert.ok(tris<=60000);assert.ok(bytes<=2e6);
 assert.equal(json.meshes.reduce((n,m)=>n+m.primitives.length,0),audit.runtime_primitives);
 const {w,d,wall}=PORT_HALL_PLAN.room;
 assert.ok(min[0]>=-w/2-wall-1e-3&&max[0]<=w/2+wall+1e-3,'x within the walls');
 assert.ok(min[2]>=-d/2-wall-1e-3&&max[2]<=d/2+wall+1e-3,'z within the walls');
 assert.ok(min[1]>=-.151&&max[1]<6.5,'y from the slab to the stair hall');
});

test('the wall clock works: its hands follow the town minutes',()=>{
 const g=new THREE.Group(),set=portHallClock(g,PORT_HALL_PLAN.clock);
 const minute=g.getObjectByName('Clock minute hand'),hour=g.getObjectByName('Clock hour hand');
 set(3*60+15);assert.ok(Math.abs(minute.rotation.z-Math.PI/2)<1e-9);assert.ok(Math.abs(hour.rotation.z-3.25/12*Math.PI*2)<1e-9);
 set(12*60);assert.equal(minute.rotation.z,0);assert.equal(hour.rotation.z,0);
 set(18*60+30);assert.ok(Math.abs(hour.rotation.z-6.5/12*Math.PI*2)<1e-9);
 // a positive turn about z, seen from inside the hall (looking +z at a dial facing -z), is clockwise:
 set(3*60);const tip=new THREE.Vector3(0,.1,0).applyEuler(minute.rotation);set(3*60+15);const q=new THREE.Vector3(0,.1,0).applyEuler(minute.rotation);
 assert.ok(q.x<0,'quarter past points to the viewer\'s right, which is -x for someone facing +z');assert.ok(Math.abs(tip.x)<1e-9);
 installDOM();const room=new THREE.Group(),layout=buildPortHall({room,reg(){},action(){},collider(){}});
 layout.tick(0,10*60+10);assert.ok(Math.abs(room.getObjectByName('Clock minute hand').rotation.z-10/60*Math.PI*2)<1e-9,'the hall\'s tick sets it');
 assert.ok(room.getObjectByName('Port hall W1 blockout (until the Blender model loads)'),'without WebGL the blockout stands in');
 assert.equal(layout.model.pending,null,'and nothing is fetched in Node');
});
