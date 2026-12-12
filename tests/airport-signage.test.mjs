import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildAirportDistrict} from '../src/world/airport-district.js';
import {AIRPORT_ISLAND} from '../src/world/airport-island.js';
import {AIRPORT_SHOPS,AIRPORT_GATES} from '../src/world/airport-district-plan.js';
import {SEA_LEVEL} from '../src/world/ocean.js';

test('airport signs present their textured front to the actual customer and gate anchors',()=>{
 installDOM();
 const group=new THREE.Group(),island=new THREE.Group(),anchors=new Map(),benches=[];
 island.position.set(AIRPORT_ISLAND.x,SEA_LEVEL,AIRPORT_ISLAND.z);island.rotation.y=AIRPORT_ISLAND.yaw;group.add(island);
 const actions=new Map(),world={group,airportIsland:{group:island},colliders:[],minutes:721};
 let read;
 buildAirportDistrict({world,register:(a,label,action)=>{anchors.set(label,a);actions.set(label,action);if(label==='Sit on the bench')benches.push(a);},onAction(kind,title,text){read={kind,title,text};}});
 actions.get('Read the landing board')();
 assert.equal(read.kind,'read');assert.match(read.text,/Next scheduled boat to Minato: 14:08/);
 world.minutes=23*60;actions.get('Read the landing board')();
 assert.match(read.text,/tomorrow: 08:08/);
 group.updateMatrixWorld(true);
 const ray=new THREE.Raycaster();
 function facesCustomer(text,label){
  const sign=island.getObjectByName(text+' sign'),anchor=anchors.get(label);
  assert.ok(sign&&anchor,'Actual sign and interaction anchor exist for '+text);
  const centre=sign.getWorldPosition(new THREE.Vector3()),customer=anchor.getWorldPosition(new THREE.Vector3());
  customer.y=centre.y;
  const towardCustomer=customer.clone().sub(centre).normalize(),front=new THREE.Vector3(0,0,1).transformDirection(sign.matrixWorld);
  assert.ok(front.dot(towardCustomer)>.75,text+' is read from its mirrored back face');
  ray.set(customer,centre.clone().sub(customer).normalize());
  const hit=ray.intersectObject(sign,false)[0];
  assert.ok(hit,'The real interaction viewpoint sees '+text+' sign');
  assert.ok(hit.face.normal.clone().transformDirection(sign.matrixWorld).dot(towardCustomer)>.75,'Customer ray intersects the textured front of '+text);
 }
 for(const shop of AIRPORT_SHOPS)facesCustomer(shop.title,'Visit '+shop.title);
 for(const gate of AIRPORT_GATES)facesCustomer(gate.title,'Read gate '+gate.id);
 facesCustomer('CORAL BAY ↓  ·  HINATA LOOKOUT ↗','Read the island trail map');
 facesCustomer('KITANO-JIMA · ISLAND WALKS','Read the landing board');
 facesCustomer('CORAL BAY  /  HINATA','Read the trail fork sign');
 assert.deepEqual(AIRPORT_SHOPS.map(s=>s.items),[[['Departure coffee',100],['Airport noodle lunch',280]]]);
 assert.deepEqual(AIRPORT_GATES.map(g=>g.id),[1]);
 assert.equal(anchors.has('Visit Island Crafts'),false);
 assert.equal(anchors.has('Read gate 2'),false);
 assert.equal(island.getObjectByName('Rental parasol'),undefined);
 for(const {userData:{seat}} of benches){
  const [x,,z]=seat.position,[sx,,sz]=seat.stand;
  assert.ok((sx-x)*-Math.sin(seat.yaw)+(sz-z)*-Math.cos(seat.yaw)>1,seat.id+' must be used from its front');
 }
});
