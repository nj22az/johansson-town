import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildCompactShop} from '../src/world/interiors/compact-shops.js';
import {createBusinesses} from '../src/world/businesses.js';
import {DOCK_WORKSHOP,DOCK_WORKSHOP_ROOM} from '../src/world/dock-workshop-layout.js';
import {ELECTRICAL_WORKSHOP_ITEMS} from '../src/workshop/electrical-workshop-items.js';
import {ELECTRICAL_WORKSHOP,ELECTRICAL_WORKSHOP_NOTES,ELECTRICAL_WORKSHOP_COLLIDERS} from '../src/workshop/electrical-workshop.js';
import {circleHitsRect} from '../physics.js';

/**
 * The dock workshop refitted as the owner's Swedish-standard electrical workshop (9 December 2026): his library's models
 * in one packed GLB, the room still walkable from the door to both staff marks and every prompt, and Chin's Form 3D
 * printer, Tetsuo's radio job and Star Port still where a player can use them.
 */
function room(){
 installDOM();
 const site={...createBusinesses().find(s=>s.id==='form3d'),...DOCK_WORKSHOP},group=new THREE.Group(),colliders=[],prompts=[],actions=[];
 const layout=buildCompactShop({site,room:group,reg:(o,label,fn)=>prompts.push({o,label,fn}),collider:(x,z,w,d,height,minY=0)=>colliders.push({x,z,w,d,height,minY}),action:(...a)=>actions.push(a),exit(){}});
 group.updateMatrixWorld(true);
 return {group,layout,colliders,prompts,actions};
}

test('the packed room is the library’s own models, true to its provenance and within budget',async()=>{
 const glb=await readFile(new URL('../assets/models/workshop/electrical-workshop.glb',import.meta.url));
 const provenance=JSON.parse(await readFile(new URL('../assets/models/workshop/electrical-workshop-provenance.json',import.meta.url),'utf8'));
 assert.equal(createHash('sha256').update(glb).digest('hex'),provenance.sha256,'repack with tools/pack-electrical-workshop.mjs');
 assert.equal(provenance.models,ELECTRICAL_WORKSHOP_ITEMS.length);
 assert.ok(provenance.triangles<200000&&glb.length<4*1024*1024,'a phone can carry it');
 const json=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)).toString());
 assert.deepEqual(json.nodes.map(n=>n.name),ELECTRICAL_WORKSHOP_ITEMS.map(i=>i.id),'one node, one mesh, one ink ID per model');
 assert.ok(ELECTRICAL_WORKSHOP_ITEMS.length>=80);
 for(const tag of Object.keys(ELECTRICAL_WORKSHOP_NOTES))assert.ok(ELECTRICAL_WORKSHOP_ITEMS.some(i=>i.tag===tag),tag+' is in the room');
});

test('every model stands inside the room, clear of the street door',()=>{
 const {minX,maxX,minZ,maxZ}=DOCK_WORKSHOP_ROOM.bounds,e=.02;
 for(const it of ELECTRICAL_WORKSHOP_ITEMS){
  assert.ok(it.min[0]>=minX-e&&it.max[0]<=maxX+e&&it.min[2]>=minZ-e&&it.max[2]<=maxZ+e,it.id+' inside the walls');
  if(it.group!=='ceiling')assert.ok(it.max[1]<2.75,it.id+' under the ceiling');
 }
 for(const c of ELECTRICAL_WORKSHOP_COLLIDERS)assert.ok(!(c.x+c.w/2>-.62&&c.x-c.w/2<.62&&c.z+c.d/2>2.4),c.id+' keeps the door clear');
});

test('the floor between the benches is clear: nothing stands in the middle of the room (the owner: traversable, no junk)',()=>{
 for(const c of ELECTRICAL_WORKSHOP_COLLIDERS)assert.ok(!(c.x+c.w/2>-2.7&&c.x-c.w/2<2.7&&c.z+c.d/2>-2.0&&c.z-c.d/2<2.3),c.id+' stands in the open floor');
 for(const it of ELECTRICAL_WORKSHOP_ITEMS)if(it.max[1]<.3&&it.min[1]>-.05)assert.fail(it.id+' lies on the floor');
});

test('door, staff marks and every prompt are reachable by a 35 cm body; the old quests keep their prompts',()=>{
 const r=room();
 try{
  const b=DOCK_WORKSHOP_ROOM.bounds,radius=.35,step=.15;
  const free=(x,z)=>x>=b.minX+radius&&x<=b.maxX-radius&&z>=b.minZ+radius&&z<=b.maxZ-radius&&!r.colliders.some(c=>c.height>.15&&c.minY<1.65&&circleHitsRect(x,z,radius,c));
  const [sx,,sz]=DOCK_WORKSHOP_ROOM.spawn;assert.ok(free(sx,sz),'spawn clear');
  const seen=new Set(['0,0']),points=[],queue=[[sx,sz]];
  for(let h=0;h<queue.length&&h<8000;h++){const [x,z]=queue[h];points.push([x,z]);for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx*step,nz=z+dz*step,k=Math.round((nx-sx)/step)+','+Math.round((nz-sz)/step);if(!seen.has(k)&&free(nx,nz)){seen.add(k);queue.push([nx,nz]);}}}
  for(const [name,mark] of Object.entries(DOCK_WORKSHOP_ROOM.staff))assert.ok(points.some(([x,z])=>Math.hypot(x-mark[0],z-mark[2])<.23),name+'’s mark is reachable');
  for(const label of ['Use Form 3D printer','Complete the airport radio service','Tune workshop radio','Play Star Port','Read the electrical safety checklist','Look at the frequency converter'])
   assert.ok(r.prompts.some(p=>p.label===label),label);
  for(const {o,label} of r.prompts){const pos=o.getWorldPosition(new THREE.Vector3());assert.ok(points.some(([x,z])=>Math.hypot(x-pos.x,z-pos.z)<1.8),label+' within reach');}
  assert.ok(points.length>400,'a working floor, not a corridor: '+points.length);
  const printer=r.group.getObjectByName('Form 3D printing machine'),p=printer.getWorldPosition(new THREE.Vector3());
  assert.ok(Math.abs(p.x-ELECTRICAL_WORKSHOP.form3d.x)<1e-6&&Math.abs(p.y-.91)<.01,'the printer stands on its bench');
 }finally{r.layout.workshop?.dispose();r.layout.dispose();}
});

test('the supply corner says what it is: Minato’s 60 Hz in, the Swedish 50 Hz out',()=>{
 const r=room();
 try{
  r.prompts.find(p=>p.label==='Look at the frequency converter').fn();
  const [kind,title,text]=r.actions.at(-1);assert.equal(kind,'inspect');assert.match(title,/converter/i);assert.match(text,/60 Hz/);assert.match(text,/50 Hz/);
 }finally{r.layout.workshop?.dispose();r.layout.dispose();}
});
