import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {circleHitsRect} from '../physics.js';
import {suppliedRoomBoundsBlocked} from '../src/world/supplied-rooms.js';
import {buildSakuraInterior} from '../src/world/interiors/sakura-interior.js';
import {createRetailClerk} from '../src/people/retail-clerk.js';
import {createSakuraRound} from '../src/people/sakura-round.js';
import {standNow} from '../src/people/stand-points.js';

test('Sakura clerk walks to work, releases props on call and greets only a present regular',()=>{
 installDOM();
 const room=new T.Group(),g=new T.Group(),person={profile:{name:'Thuan'},g};
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}}),L=display.layout;
 display.updateLighting(600);
 room.add(g);room.rotation.y=.7;room.position.set(6,0,9);
 g.userData.inMarket=true;g.position.set(...L.staff);
 let minutes=540,called=false,job=null,ready=false;
 const service=createRetailClerk({person,room,layout:L,round:createSakuraRound(room,g,display),
  collides:(x,z,r)=>suppliedRoomBoundsBlocked(L,x,z,r)||L.colliders.some(c=>circleHitsRect(x,z,r,c)),
  getMinutes:()=>minutes,called:()=>called,getWork:()=>job,completeWork(){job=null;},cancelWork(){assert.fail();}});
 const tick=()=>{service.update(.05);display.refrigerator.update(.05);};
 function until(check,label){
  for(let i=0;i<800&&!check();i++)tick();
  assert.ok(check(),label+' at '+g.position.toArray());
 }
 for(const station of ['oden','counter','drinks','cartons']){
  called=false;
  for(minutes=552;minutes<1200;minutes++)if(standNow('Thuan',minutes,'sakura','sakura-floor')?.point.station===station)break;
  assert.ok(minutes<1200);
  until(()=>g.userData.workHands,station);
  if(station==='oden'){
   for(let i=0;i<32;i++)tick();
   const grip=room.getObjectByName('Sakura oden wood grip');
   assert.deepEqual(g.userData.workHands.R.to,grip.getWorldPosition(new T.Vector3()).toArray());
  }
  if(station==='counter')assert.equal(g.userData.tool,'cloth');
  if(station==='cartons'){
   job={type:'checkout',chat:['Another freight book?','Yes.'],customer:{profile:{name:'Sverker'}},record:{item:'notebook'},ready:()=>ready,position:L.staff,yaw:L.staffYaw};
  }else called=true;
  tick();assert.equal(g.userData.workHands,undefined);assert.equal(g.userData.tool,undefined);
  until(()=>job?service.phase==='checkout-pay':g.userData.activity==='ready at the till','return from '+station);
 }
 assert.equal(g.userData.residentSpeech,undefined);
 ready=true;tick();assert.match(g.userData.residentSpeech.text,/freight book/);
 until(()=>!job,'payment');
 tick();assert.equal(g.userData.residentSpeech,undefined);
});
