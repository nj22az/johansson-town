import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createLinuxLife} from '../src/desktop/life.js';
import {flatGroundLifePose} from '../src/desktop/life-placement.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {createFerryCrewAboard} from '../src/people/ferry-crew-aboard.js';
import {FERRY_DECKS,GANGWAY_LENGTH} from '../src/world/ferry-model.js';
import {AIRPORT_FERRY_PORTS} from '../src/world/airport-ferry.js';

function ferryFixture(berth='town'){
 const scene=new THREE.Group(),run=createFerryRun({parent:scene,colliders:[]});
 run.parkAt(berth);run.update(1/60,600,2.7);
 const chin=new THREE.Group();chin.userData.name='Chin';scene.add(chin);
 const crew=createFerryCrewAboard({run,shoreParent:scene,townBody:name=>name==='Chin'?chin:null,characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(1/60,600);
 const walk=createFerryWalk(run);walk.update();
 assert.equal(chin.parent,run.ferry);assert.equal(chin.userData.aboardFerry,true);
 const at=chin.getWorldPosition(new THREE.Vector3());assert.ok(walk.floorAt(at.x,at.z,at.y,.3,.32),'the real crew station has a supporting ferry floor');
 return {scene,run,walk,chin};
}

function lifeFixture(f,{active='Johansson',people={}}={}){
 const player=new THREE.Object3D();f.scene.add(player);player.position.set(0,0,12);
 const state={desktopLife:{version:2,active,people,tempers:{}}},outside=[],homes=[];
 let atHome=false,yaw=.4;
 const pose=()=>{f.walk.update();return flatGroundLifePose(player.getWorldPosition(new THREE.Vector3()),{yaw,atHome,ferryWalk:atHome?null:f.walk});};
 const entityPose=()=>{f.walk.update();return flatGroundLifePose(f.chin.getWorldPosition(new THREE.Vector3()),{quaternion:f.chin.getWorldQuaternion(new THREE.Quaternion()),ferryWalk:f.walk});};
 const life=createLinuxLife({state,names:['Chin'],getMinutes:()=>600,getPose:pose,getEntityPose:entityPose,
  applyIdentity:name=>{f.chin.userData.playerControlled=name==='Chin';f.chin.visible=name!=='Chin';},
  spawnHome:async(person,sleep)=>{homes.push({name:person.name,sleep});atHome=true;player.position.set(-5,0,8);yaw=0;return {position:[0,.5,0],stand:[1,0,0],axis:'z'};},
  spawnOutside:point=>{outside.push(point);if(!point.homeBedside){atHome=false;player.position.set(point.x,0,point.z);yaw=point.yaw;}},
  menu(){},close(){},save(){},say(){}});
 return {life,state,player,outside,homes,pose,entityPose,setRoom:value=>{atHome=value;}};
}

for(const berth of ['town','airport']){
 test('selecting ferry-supported Chin at '+berth+' uses his home, not a flat spawn under the ship',async()=>{
  const f=ferryFixture(berth),l=lifeFixture(f),crewPosition=f.chin.getWorldPosition(new THREE.Vector3());
  assert.equal(l.entityPose(),null);await l.life.select('Chin');
  assert.equal(l.life.active,'Chin');assert.deepEqual(l.homes,[{name:'Chin',sleep:false}]);assert.deepEqual(l.outside,[]);
  assert.equal(l.state.desktopLife.people.Chin.checkpoint.atHome,true);
  assert.ok(f.chin.getWorldPosition(new THREE.Vector3()).distanceTo(crewPosition)<1e-10,'possession does not move the canonical ferry body');
 });

 test('starting a saved Chin identity without a land checkpoint at '+berth+' also uses his home',async()=>{
  const f=ferryFixture(berth),l=lifeFixture(f,{active:'Chin'});
  assert.equal(await l.life.start(),true);assert.deepEqual(l.homes,[{name:'Chin',sleep:false}]);assert.deepEqual(l.outside,[]);
 });
}

test('checkpointing aboard the real ship or gangway retains the previous safe land checkpoint',async()=>{
 const f=ferryFixture(),l=lifeFixture(f);l.life.checkpoint();
 const safe={...l.state.desktopLife.people.Johansson.checkpoint};
 const shipPoint=f.run.ferry.localToWorld(new THREE.Vector3(...FERRY_DECKS.passenger));l.player.position.copy(shipPoint);
 assert.equal(l.pose(),null);l.life.checkpoint();assert.deepEqual(l.state.desktopLife.people.Johansson.checkpoint,safe);
 const plank=f.run.ferry.userData.gangway;l.player.position.copy(plank.localToWorld(new THREE.Vector3(GANGWAY_LENGTH*.55,.03,0)));
 assert.equal(l.pose(),null);l.life.checkpoint();assert.deepEqual(l.state.desktopLife.people.Johansson.checkpoint,safe);
 await l.life.select('Chin');assert.deepEqual(l.state.desktopLife.people.Johansson.checkpoint,safe,'switching while on the plank also keeps the safe checkpoint');
 await l.life.select('Johansson');assert.deepEqual(l.outside.at(-1),safe,'returning to the identity restores its safe land checkpoint');
});

test('an existing safe land checkpoint takes precedence over a ferry-supported canonical body',async()=>{
 const f=ferryFixture(),safe={x:0,z:12,yaw:.8,atHome:false},l=lifeFixture(f,{people:{Chin:{checkpoint:safe}}});
 await l.life.select('Chin');assert.deepEqual(l.outside,[safe]);assert.deepEqual(l.homes,[]);
});

test('a crew member still ashore remains selectable, with heading derived from the world quaternion',async()=>{
 const f=ferryFixture(),parent=new THREE.Group();parent.rotation.order='YXZ';parent.rotation.set(.08,.7,-.06);parent.position.set(0,0,10);f.scene.add(parent);
 parent.add(f.chin);f.chin.position.set(0,0,0);f.chin.rotation.set(.05,.25,.03);f.chin.userData.ferryCrewOwned=true;f.chin.userData.aboardFerry=false;
 const l=lifeFixture(f),point=l.entityPose(),forward=new THREE.Vector3(0,0,1).applyQuaternion(f.chin.getWorldQuaternion(new THREE.Quaternion()));
 assert.ok(point);assert.ok(Math.abs(point.yaw-Math.atan2(forward.x,forward.z))<1e-12);
 assert.ok(Math.abs(point.yaw-f.chin.rotation.y)>.5,'the rotated parent makes local yaw observably wrong');
 await l.life.select('Chin');assert.deepEqual(l.outside,[point]);assert.deepEqual(l.homes,[],'crew ownership alone does not force a shore actor home');
 const port=AIRPORT_FERRY_PORTS.town,p=new THREE.Vector3(port.landing[0],port.height,port.landing[1]);f.walk.update();
 assert.ok(flatGroundLifePose(p,{ferryWalk:f.walk}),'the actual shore landing remains a land checkpoint');
});

test('room and home checkpoints retain the existing flat-ground policy',async()=>{
 const f=ferryFixture(),l=lifeFixture(f);l.setRoom(true);l.player.position.set(0,0,12);l.life.checkpoint();
 assert.deepEqual(l.state.desktopLife.people.Johansson.checkpoint,{x:0,z:12,yaw:.4,atHome:true});
 const restored=lifeFixture(f,{active:'Chin',people:{Chin:{checkpoint:{x:-5,z:8,yaw:.2,atHome:true}}}});
 assert.equal(await restored.life.start(),true);assert.deepEqual(restored.homes,[{name:'Chin',sleep:false}]);assert.deepEqual(restored.outside,[]);
});
