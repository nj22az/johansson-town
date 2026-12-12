import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildAirportIsland,AIRPORT_ISLAND} from '../src/world/airport-island.js';
import {onIslandLand} from '../src/world/coastal-ground.js';

test('Kitano is on the horizon and retains its ferry pier without simulating an airport',()=>{
 const parent=new THREE.Group(),island=buildAirportIsland({parent});
 const A=AIRPORT_ISLAND,fromQuay=Math.hypot(A.x,A.z+45),fromBeach=Math.hypot(A.x-40,A.z);
 assert.ok(fromQuay>300&&fromQuay<420&&fromBeach>300&&fromBeach<420,'It is far across the strait, inside the far plane');
 assert.equal(onIslandLand(A.x,A.z),false,'The island stays across the strait');
 for(const dx of [-53,0,85])assert.equal(onIslandLand(A.x+dx,A.z),false,'The Kitano shore is separate');
 // The section renderer must not cull it for being far from every street.
 assert.equal(island.group.userData.horizon,true);
 const names=[];island.group.traverse(o=>names.push(o.name));
 assert.equal(island.plane,undefined);
 assert.ok(!names.some(n=>/runway|hangar|commuter|airport/i.test(n)));
 assert.equal(island.jetty.name,'Kitano-jima ferry pier');
 // And the ferry will have somewhere to tie up: the dock is at the island's shore, facing the town.
 const [dx,dz]=A.dock;assert.ok(Math.hypot(dx,dz)<Math.hypot(A.x,A.z),'The dock faces away from the town');
});
