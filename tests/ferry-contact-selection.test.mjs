import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk,FERRY_FLOORS,FERRY_STEP} from '../src/world/ferry-walk.js';
import {createGangwayWalker} from '../src/people/ferry-gangway.js';
import {GANGWAY_LENGTH} from '../src/world/ferry-model.js';
import {groundHeight,routeAt} from '../src/world/layout.js';
import {createFerryGroundSample,ferryContactSample,FERRY_CONTACT_DECK_CLEARANCE,FERRY_CONTACT_SHORE_CLEARANCE} from '../src/world/ferry-ground-sample.js';

function fixture(berth){
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});assert.equal(run.parkAt(berth),true);run.update(1/60,600,0);
 const walk=createFerryWalk(run),transfer=createGangwayWalker(run,{radius:.32}),sample=createFerryGroundSample(run);
 const points=()=>{walk.update();const access=transfer.access(),head=new THREE.Vector3(...access.head),foot=new THREE.Vector3(...access.foot),out=foot.clone().sub(head);out.y=0;out.normalize();return {head,foot,out,deck:new THREE.Vector3(...access.deck),shore:new THREE.Vector3(...access.shore)};};
 const support=p=>{walk.update();const on=walk.floorAt(p.x,p.z,p.y,FERRY_STEP,0);p.y=on?.y??groundHeight(p.x,p.z);return p;};
 return {run,walk,transfer,sample,points,support};
}

for(const berth of ['town','airport'])test('manual shoe-contact selection stays finite at '+berth,async t=>{
 const f=fixture(berth);
 await t.test('prepares both joins before the centre reaches the plank',()=>{
  const {head,foot,out}=f.points();
  const shore=foot.clone().addScaledVector(out,.10);shore.y=groundHeight(shore.x,shore.z);
  assert.ok(routeAt(shore.x,shore.z,.28),'the manual player really can stand on this shore approach');
  assert.notEqual(f.walk.floorBelow(shore.x,shore.z,shore.y)?.floor.part,'gangway','the former centre-only selector is off');
  const leading=foot.clone().addScaledVector(out,-.05),drawn=f.sample(leading.x,leading.z,shore.y);
  assert.equal(drawn.floor,'gangway');assert.ok(drawn.y>shore.y+.001,'a leading shoe encounters real raised plank before its centre');
  assert.equal(ferryContactSample(f.run,shore),f.sample);
  const deck=f.support(head.clone().addScaledVector(out,-.10));
  assert.equal(f.walk.floorBelow(deck.x,deck.z,deck.y).floor.id,'car-deck','the reverse join also precedes centre-on-plank');
  assert.equal(ferryContactSample(f.run,deck),f.sample,'a trailing heel or leading toe keeps the real finite sampler');
 });
 await t.test('includes the exact shared whole-shoe clearances and stops beyond them',()=>{
  assert.equal(FERRY_CONTACT_DECK_CLEARANCE,.95);assert.equal(FERRY_CONTACT_SHORE_CLEARANCE,.70);
  const {deck,shore,out}=f.points();
  assert.equal(ferryContactSample(f.run,deck),f.sample,'the shared inboard endpoint stays fitted through its final frame');
  assert.equal(ferryContactSample(f.run,shore),f.sample,'the shared shore endpoint stays fitted through its final frame');
  assert.equal(ferryContactSample(f.run,f.support(deck.clone().addScaledVector(out,-.002))),null,'there is no indefinitely extended inboard region');
  const beyond=shore.clone().addScaledVector(out,.002);beyond.y=groundHeight(beyond.x,beyond.z);
  assert.equal(ferryContactSample(f.run,beyond),null,'ordinary shore grounding resumes after complete trailing clearance');
 });
 await t.test('uses the actual inside rail line without shrinking the valid manual corridor twice',()=>{
  const plank=f.run.ferry.userData.gangway;
  const admitted=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH/2,.03,.37));
  assert.ok(f.walk.floorAt(admitted.x,admitted.z,admitted.y,FERRY_STEP,.28),'the ordinary manual .28m capsule fits');
  assert.equal(ferryContactSample(f.run,admitted),f.sample);
  const outside=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH/2,.03,.661));
  assert.equal(ferryContactSample(f.run,outside),null,'the finite corridor never extends through its actual rail');
 });
 await t.test('rejects real upper/stair floors, excess height and unrelated shore',()=>{
  const {deck,shore,out}=f.points(),upper=f.walk.floorBelow(deck.x,deck.z,1e3);
  assert.ok(upper&&!['car-deck','gangway'].includes(upper.floor.id),'the same XZ has an actual higher ship floor');
  assert.equal(ferryContactSample(f.run,new THREE.Vector3(deck.x,upper.y,deck.z)),null,'nearby XZ cannot select another storey');
  const stair=FERRY_FLOORS.find(floor=>floor.id==='stair-p'),local=new THREE.Vector3((stair.x[0]+stair.x[1])/2,(stair.y[0]+stair.y[1])/2,(stair.z[0]+stair.z[1])/2),onStair=f.run.ferry.localToWorld(local);
  assert.equal(f.walk.floorAt(onStair.x,onStair.z,onStair.y).floor.id,'stair-p');
  assert.equal(ferryContactSample(f.run,onStair),null,'ordinary stair gait is not part of this contact overlay');
  assert.equal(ferryContactSample(f.run,shore.clone().add(new THREE.Vector3(0,FERRY_STEP+.001,0))),null,'selection requires a floor within the ordinary step height');
  const unrelated=shore.clone().addScaledVector(new THREE.Vector3(-out.z,0,out.x),.9);unrelated.y=groundHeight(unrelated.x,unrelated.z);
  assert.equal(ferryContactSample(f.run,unrelated),null,'adjacent pier ground is not an infinite landing region');
 });
 await t.test('tracks live swell while preserving sampler identity',()=>{
  for(const seconds of [.4,1.8,3.6]){
   f.run.update(1/60,600+seconds/60,seconds);const {head,foot}=f.points(),mid=head.clone().lerp(foot,.5);
   assert.equal(ferryContactSample(f.run,mid),f.sample);const actual=f.sample(mid.x,mid.z,mid.y);
   assert.equal(actual.floor,'gangway');assert.ok(Math.abs(actual.y-mid.y)<1e-8,'the selected sampler has current moving floor transforms');
  }
 });
 await t.test('closed or hidden access cannot activate contact nearby',()=>{
  const {foot}=f.points(),descriptor=Object.getOwnPropertyDescriptor(f.run,'gangwayOut');
  Object.defineProperty(f.run,'gangwayOut',{value:0,configurable:true});assert.equal(ferryContactSample(f.run,foot),null);
  Object.defineProperty(f.run,'gangwayOut',descriptor);f.run.ferry.visible=false;assert.equal(ferryContactSample(f.run,foot),null);
  f.run.ferry.visible=true;
 });
});
