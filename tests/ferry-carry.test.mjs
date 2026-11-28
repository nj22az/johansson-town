import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {holdFerrySupport,carryFerrySupport,playerFerryFloor} from '../src/world/ferry-carry.js';
import {GANGWAY_LENGTH,FERRY_DECKS} from '../src/world/ferry-model.js';
import {createFerryGroundSample} from '../src/world/ferry-ground-sample.js';

test('swell carries a walker in the gangway hinge frame with exact plank contact, rather than the hull frame',()=>{
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});run.parkAt('town');run.update(.01,600,0);
 const walk=createFerryWalk(run),plank=run.ferry.userData.gangway,p=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH*.65,.03,0));
 const original=plank.worldToLocal(p.clone());let oldHullError=0;
 for(let i=1;i<=180;i++){
  const held=holdFerrySupport(run,walk,p),hull=run.ferry.worldToLocal(p.clone());assert.equal(held.part,'gangway');
  run.update(1/30,600+i/1800,i/30);const wrong=run.ferry.localToWorld(hull);carryFerrySupport(held,p);
  assert.ok(plank.worldToLocal(p.clone()).distanceTo(original)<1e-10,'feet retain their exact plank position');
  walk.update();assert.ok(Math.abs(walk.floorAt(p.x,p.z,p.y,.001).y-p.y)<1e-9);
  oldHullError=Math.max(oldHullError,Math.abs(plank.worldToLocal(wrong).y-.03));
 }
 assert.ok(oldHullError>.0001,'the fixture distinguishes the former hull-only carry');
});
test('standing physics and walking retain the same floor at the overlapping gangway/car-deck join',()=>{
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});run.parkAt('town');run.update(.01,600,0);
 const walk=createFerryWalk(run);walk.update();
 const onPlank=run.ferry.userData.gangway.localToWorld(new THREE.Vector3(.04,.03,0));
 const local=run.ferry.worldToLocal(onPlank.clone());local.y=FERRY_DECKS.car.y;const feet=run.ferry.localToWorld(local);
 const standing=playerFerryFloor(walk,feet,.32,false),landing=playerFerryFloor(walk,feet,.32,true);
 assert.equal(standing.floor.id,'car-deck');assert.ok(Math.abs(standing.y-feet.y)<1e-6);
 assert.equal(landing.floor.id,'gangway');assert.ok(landing.y-standing.y>.002,'the fixture has a real overlapping threshold');
 assert.equal(walk.move(feet.x,feet.y,feet.z,feet.x,feet.z,.32).floor.id,standing.floor.id,'physics agrees with the next supported walking step');
 const ontoPlank=walk.move(feet.x,feet.y,feet.z,feet.x,feet.z,.32,'gangway');
 assert.equal(ontoPlank.floor.id,'gangway','an explicit alighting footfall may take the real raised plank instead of retaining the lower overlapping deck');
 assert.ok(Math.abs(ontoPlank.y-landing.y)<1e-8,'preference never invents a floor height');
});
test('shoe samples use the actual moving finite plank and adjoining shore, never its infinite plane',()=>{
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});run.parkAt('town');run.update(.01,600,0);
 const sample=createFerryGroundSample(run),plank=run.ferry.userData.gangway;
 for(let i=0;i<20;i++){
  run.update(1/30,600+i/1800,i/30);sample.prepare();
  const mid=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH*.5,.03,0)),on=sample(mid.x,mid.z,mid.y+.1),normal=new THREE.Vector3(0,1,0).transformDirection(plank.matrixWorld);
  assert.equal(on.floor,'gangway');assert.ok(Math.abs(on.y-mid.y)<1e-8);assert.ok(new THREE.Vector3(...on.normal).angleTo(normal)<1e-7);
  const foot=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH,.03,0)),out=foot.clone().sub(mid);out.y=0;out.normalize();
  const clear=foot.clone().addScaledVector(out,.7),shore=sample(clear.x,clear.z,foot.y);
  assert.equal(shore.floor,'shore');assert.deepEqual(shore.normal,[0,1,0]);assert.ok(Math.abs(shore.y-foot.y)<1e-8);
  const side=plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH*.5,.03,1.1));
  assert.equal(sample(side.x,side.z,mid.y),null,'there is no phantom plank outside its rails');
 }
});
