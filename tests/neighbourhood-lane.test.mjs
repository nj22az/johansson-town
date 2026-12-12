import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
installDOM();globalThis.self=globalThis;
const {createKit}=await import('../src/world/okinawa/kit.js');
const {NEIGHBOURHOOD_LANE,pipeRise,buildNeighbourhoodLane}=await import('../src/world/okinawa/neighbourhood-lane.js');
const {KITAHAMA}=await import('../src/world/kitahama-layout.js');

test('the cross lane reads as a residential lane: poles, paint, manholes, school sign, pipes',()=>{
 const kit=createKit(),group=new THREE.Group(),colliders=[],prompts=[];
 const {poles}=buildNeighbourhoodLane(kit,c=>colliders.push(c),{
  group,inspect:(x,y,z,label)=>prompts.push(label)});
 kit.finish(group,'Neighbourhood lane');
 // Three poles down the lane itself, on its north verge, wired in a chain.
 assert.equal(poles.length,3);
 for(const p of poles)assert.ok(Math.abs(p.z-(KITAHAMA.lane.maxZ-.25))<.01,'pole on the lane verge');
 assert.ok(poles.some(p=>p.anchors.length>=6),'transformer poles carry their anchors');
 // Edge lines are painted, not modelled.
 const paint=[];group.traverse(o=>{if(/edge line/.test(o.name))paint.push(o);});
 assert.ok(paint.length>=8,'worn edge lines: '+paint.length);
 // The school-route sign is lettered and solid.
 assert.ok(group.getObjectByName('School route sign (通学路)'),'school route sign drawn');
 assert.ok(colliders.some(c=>c.id==='school-route-sign'),'school route sign collider');
 assert.ok(prompts.includes('Read the school route sign'),'school route prompt');
 // The concrete pipes: stacked, hollow, collided, and with a reason to be there.
 const pipes=colliders.find(c=>c.id==='concrete-pipes');
 assert.ok(pipes,'pipes collider');
 const P=NEIGHBOURHOOD_LANE.pipes;
 assert.ok(Math.abs(Math.hypot(P.halfSpacing,pipeRise(P))-2*P.radius)<1e-6,'upper pipe touches both supports');
 assert.ok(Math.abs(pipes.x-NEIGHBOURHOOD_LANE.pipes.x)<.01&&pipes.height>2,'pipe stack is two pipes high');
 assert.match(NEIGHBOURHOOD_LANE.pipes.why,/gutter repair/,'pipes have an island reason, not a vacant lot');
 assert.ok(prompts.includes('Look at the concrete pipes'),'pipes prompt');
 // The curve mirror watches the school-route corner, solid, with its reason.
 const mirror=colliders.find(c=>c.id==='curve-mirror');
 assert.ok(mirror,'curve mirror collider');
 assert.ok(Math.abs(mirror.x-NEIGHBOURHOOD_LANE.mirror.x)<.01&&Math.abs(mirror.z-NEIGHBOURHOOD_LANE.mirror.z)<.01);
 assert.match(NEIGHBOURHOOD_LANE.mirror.why,/カーブミラー/);
 assert.ok(prompts.includes('Look in the curve mirror'),'curve mirror prompt');
 assert.ok(mirror.z>KITAHAMA.lane.minZ&&mirror.z<KITAHAMA.lane.minZ+1,'mirror on the lane corner, not in the carriageway centre');
 const box=new THREE.Box3().setFromObject(group);
 assert.ok(box.max.y>9,'pole line rises over the roofs: '+box.max.y.toFixed(1));
});
