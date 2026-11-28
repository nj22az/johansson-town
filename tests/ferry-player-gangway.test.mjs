import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {ferryServiceFixture} from './ferry-service-fixture.mjs';
import {AIRPORT_FERRY_PORTS} from '../src/world/airport-ferry.js';
import {FERRY_DECKS} from '../src/world/ferry-model.js';
import {createGangwayWalker,gangwayBusy} from '../src/people/ferry-gangway.js';
import {createPlayerFerryWalk} from '../src/island/ferry-player-walk.js';
import {FERRY_STEP} from '../src/world/ferry-walk.js';
import {groundHeight,routeAt} from '../src/world/layout.js';
import {headingDifference} from '../src/people/heading-turn.js';
const bodyHeading=player=>{const f=player.getWorldDirection(new THREE.Vector3());return Math.atan2(f.x,f.z);};

function assertEverydayHeading(samples,label,{approachTurn=true}={}){
 const episodes=[];let episode=[];
 for(const sample of [...samples,{velocity:0,dt:1/60}]){
  assert.ok(Math.abs(sample.velocity)<=3+1e-5,label+': angular speed is within the shared everyday cap');
  if(Math.abs(sample.velocity)>1e-4)episode.push(sample);
  else if(episode.length){episodes.push(episode);episode=[];}
 }
 const material=episodes.filter(e=>Math.abs(e.reduce((sum,s)=>sum+s.velocity*s.dt,0))>=.1);
 if(approachTurn)assert.ok(material.some(e=>e.some(s=>s.stage==='approach')),label+': the actual shore approach contains a measured turn');
 assert.ok(material.some(e=>e.some(s=>s.stage==='deck')),label+': the actual deck route contains a measured turn');
 for(const [i,e] of material.entries()){
  const peak=Math.max(...e.map(s=>Math.abs(s.velocity))),speeds=[0,...e.map(s=>s.velocity),0];
  assert.ok(e.length/60+2/60>=.35-1e-5,label+': turn '+i+' keeps the everyday minimum duration');
  assert.ok(Math.abs(e[0].velocity)<=peak*.5,label+': turn '+i+' eases in from stillness');
  assert.ok(Math.abs(e.at(-1).velocity)<=peak*.5,label+': turn '+i+' settles back to stillness');
  for(let k=1;k<speeds.length;k++)assert.ok(Math.abs(speeds[k]-speeds[k-1])<=peak*.5+1e-5,label+': turn '+i+' has no angular velocity step: '+JSON.stringify({k,peak,before:speeds[k-1],after:speeds[k],samples:e.slice(Math.max(0,k-4),k+3)}));
 }
}

for(const [berth,minute,action] of [['town',8*60+40,'airport-ferry'],['airport',14*60+3,'airport-return']]){
 for(const step of [.1,1/60])test('the player walks both ways across the supported '+berth+' gangway at '+Math.round(1/step)+' fps, without a placement or a camera cut',()=>{
  const frames=[],headings=[];let prepared=0,previousYaw=0;
  const f=ferryServiceFixture({minute,prepareFerryWalk:()=>prepared++,onWalkStep:frame=>{
   frames.push(frame);const dx=frame.to.x-frame.from.x,dz=frame.to.z-frame.from.z,horizontal=Math.hypot(dx,dz);
   if(step===1/60){const yaw=bodyHeading(f.player);headings.push({velocity:headingDifference(previousYaw,yaw)/frame.dt,dt:frame.dt,stage:frame.result.stage,position:frame.to.toArray(),turn:f.play.walkStatus.headingTurn});previousYaw=yaw;}
   assert.ok(horizontal<=1.1*frame.dt+1e-5,'Horizontal walking pace is never exceeded');
   f.walk.update();const support=f.walk.floorAt(frame.to.x,frame.to.z,frame.to.y,.24),before=f.walk.floorAt(frame.from.x,frame.from.z,frame.from.y,.24);
   if(support)assert.ok(Math.abs(support.y-frame.to.y)<.035,'The feet stay on the actual floor: '+JSON.stringify({floor:support.floor.id,supportY:support.y,from:frame.from.toArray(),to:frame.to.toArray(),stage:frame.result.stage}));
   else{assert.ok(routeAt(frame.to.x,frame.to.z,.32),'A passenger off the ship still stands on supported shore');assert.ok(Math.abs(groundHeight(frame.to.x,frame.to.z)-frame.to.y)<.035,'Shore movement keeps the feet at ground height');}
   if(before&&support&&before.floor.id!==support.floor.id)assert.ok(Math.abs(support.y-before.y)<=FERRY_STEP+1e-5,'An actual supported floor transition stays within the normal step height');
   else assert.ok(frame.to.distanceTo(frame.from)<=1.1*frame.dt+1e-5,'Smooth movement on one surface stays within the 3D pace: '+JSON.stringify({from:frame.from.toArray(),to:frame.to.toArray(),floor:before?.floor.id,after:support?.floor.id,stage:frame.result.stage}));
   if(horizontal>1e-4&&!frame.result.climb){const forward=new THREE.Vector3(0,0,-1).applyQuaternion(f.player.getWorldQuaternion(new THREE.Quaternion())),dot=(forward.x*dx+forward.z*dz)/horizontal;assert.ok(dot>.99,'The player faces the step: '+JSON.stringify({dot,from:frame.from.toArray(),to:frame.to.toArray(),forward:forward.toArray(),stage:frame.result.stage}));}
  }});
  const port=AIRPORT_FERRY_PORTS[berth];f.player.position.set(port.landing[0],port.height,port.landing[1]);
  previousYaw=bodyHeading(f.player);
  const start=f.player.position.clone(),camera=f.camera.position.clone(),look=f.camera.quaternion.clone(),access=createGangwayWalker(f.run,{radius:.32}).access();
  assert.equal(access.open,true);assert.equal(access.berth,berth);
  f.play.action(action);f.choose('Go aboard');
  assert.equal(prepared,1,'Leaving a room or seat and resetting input happens before planning');
  assert.equal(f.player.position.distanceTo(start),0,'The boarding button cannot place the player on deck');
  assert.equal(f.play.walking,true);assert.equal(f.play.cinematic,false);assert.equal(f.play.active,false);
  f.finishWalk({step});assert.ok(f.aboard());
  const local=f.run.ferry.worldToLocal(f.player.position.clone());assert.ok(local.distanceTo(new THREE.Vector3(...FERRY_DECKS.passenger))<1e-5,'The real deck route ends on the existing safe upper passenger deck');
  for(const name of ['foot','head','deck'])assert.ok(frames.some(frame=>frame.to.distanceTo(new THREE.Vector3(...access[name]))<.15),'Boarding visibly crosses the '+name);
  assert.ok(frames.some(frame=>frame.result.stage==='approach'),'The shore approach is walked');
  assert.ok(frames.some(frame=>frame.result.stage==='gangway'),'The actual gangway is crossed');
  assert.ok(frames.some(frame=>frame.result.stage==='deck'),'The passenger stairs and deck are walked');
  assert.deepEqual(f.camera.position.toArray(),camera.toArray());assert.deepEqual(f.camera.quaternion.toArray(),look.toArray());
  if(step===1/60)assertEverydayHeading(headings,berth+' boarding');
  assert.equal(f.arrivals.length,0,'Boarding uses no place/veil shortcut');
  frames.length=0;headings.length=0;previousYaw=bodyHeading(f.player);const aboardAt=f.player.position.clone();
  assert.equal(f.play.goAshore(),true);assert.equal(prepared,2);assert.equal(f.player.position.distanceTo(aboardAt),0,'The ashore button also starts a walk');
  f.finishWalk({step});assert.equal(f.aboard(),false);
  assert.ok(f.player.position.distanceTo(start)<.015,'The passenger reaches the supported shore landing');
  for(const name of ['deck','head','foot'])assert.ok(frames.some(frame=>frame.to.distanceTo(new THREE.Vector3(...access[name]))<.15),'Alighting visibly crosses the '+name);
  assert.equal(f.arrivals.length,0,'Alighting uses no placement shortcut');
  assert.deepEqual(f.camera.position.toArray(),camera.toArray());assert.deepEqual(f.camera.quaternion.toArray(),look.toArray());
  // Minato's landing continues straight out from the plank. A heading already
  // aligned must not invent an extra turn; the route's real deck turns still ease.
  if(step===1/60)assertEverydayHeading(headings,berth+' alighting',{approachTurn:berth!=='town'});
 });
}

test('an open boarding menu cannot board at a changed berth or through a closed gangway',()=>{
 const f=ferryServiceFixture({minute:8*60+40}),start=f.player.position.clone();
 f.play.action('airport-ferry');f.run.parkAt('airport');f.choose('Go aboard');
 assert.equal(f.play.walking,false);assert.equal(f.player.position.distanceTo(start),0);assert.equal(f.aboard(),false);
 const g=ferryServiceFixture({minute:8*60+40}),before=g.player.position.clone();
 g.play.action('airport-ferry');g.run.ferry.visible=false;g.choose('Go aboard');
 assert.equal(g.play.walking,false);assert.equal(g.player.position.distanceTo(before),0);assert.equal(g.aboard(),false);
});

test('an obstructed shore approach fails without crossing or falling back to a straight line',()=>{
 let started=0;const player=new THREE.Object3D(),boat=new THREE.Group();player.position.set(0,0,0);
 const transfer={access:()=>({open:true,berth:'town',foot:[3,0,0],head:[4,0,0],deck:[5,0,0]}),start(){started++;return true;},step(){return {done:true};}};
 const w=createPlayerFerryWalk({run:{ferry:boat,berth:'town'},player,transfer,sample:(x,z)=>({y:0,blocked:x>1&&x<2})});
 assert.equal(w.begin('board'),true);for(let i=0;i<500&&w.active;i++)w.step(.1);
 assert.equal(w.active,false);assert.match(w.status.blocked,/no clear walking route/i);assert.equal(started,0);assert.deepEqual(player.position.toArray(),[0,0,0]);
});

test('an approach stops ashore if access closes before the passenger reaches the gangway',()=>{
 let open=true,started=0;const player=new THREE.Object3D(),boat=new THREE.Group();
 const transfer={access:()=>({open,berth:'town',foot:[3,0,0],head:[4,0,0],deck:[5,0,0]}),start(){started++;return true;},step(){return {done:true};}};
 const w=createPlayerFerryWalk({run:{ferry:boat,berth:'town'},player,transfer,sample:()=>({y:0,blocked:false})});
 assert.equal(w.begin('board'),true);for(let i=0;i<100&&w.status.stage==='planning';i++)w.step(.1);
 w.step(.1);const at=player.position.clone();assert.equal(w.holdingAccess,false);
 open=false;w.step(.1);assert.equal(w.active,false);assert.match(w.status.blocked,/closed/);assert.equal(started,0);assert.equal(player.position.distanceTo(at),0);
});

test('the player waits for another crossing at a supported endpoint and retries without restarting the walk',()=>{
 let occupied=true,starts=0,cancels=0;const player=new THREE.Object3D(),boat=new THREE.Group();
 const transfer={access:()=>({open:true,berth:'town',foot:[.35,0,0],head:[1.35,0,0],deck:[2.35,0,0]}),start(){starts++;return !occupied;},step(){return {done:false};},cancel(){cancels++;}};
 const w=createPlayerFerryWalk({run:{ferry:boat,berth:'town'},player,transfer,sample:()=>({y:0,blocked:false})});
 assert.equal(w.begin('board'),true);for(let i=0;i<100&&w.status.stage!=='waiting-gangway';i++)w.step(.1);
 assert.equal(w.status.stage,'waiting-gangway');assert.equal(w.active,true);assert.equal(w.holdingAccess,false);assert.deepEqual(player.position.toArray(),[.35,0,0]);
 const at=player.position.clone();w.step(.1);assert.equal(player.position.distanceTo(at),0);assert.ok(starts>=2);
 occupied=false;w.step(.1);assert.equal(w.status.stage,'gangway');assert.equal(w.holdingAccess,true);
 w.cancel();assert.equal(cancels,1);assert.equal(w.active,false);assert.equal(player.position.distanceTo(at),0);
});

test('cancelling an actual player transfer releases the shared gangway reservation',()=>{
 const f=ferryServiceFixture({minute:8*60+40});f.play.action('airport-ferry');f.choose('Go aboard');
 f.until(()=>f.play.walkStatus.stage==='gangway',{seconds:60});assert.equal(gangwayBusy(f.run),true);
 const at=f.player.position.clone();f.play.cancelWalk();assert.equal(gangwayBusy(f.run),false);assert.equal(f.play.walking,false);assert.equal(f.player.position.distanceTo(at),0);
});

test('manual feet in the five-centimetre deck overlap walk clear before a berth replacement at either port',()=>{
 for(const [berth,minute] of [['town',8*60+40],['airport',14*60+3]]){
  const f=ferryServiceFixture({minute}),plank=f.run.ferry.userData.gangway;
  const at=plank.localToWorld(new THREE.Vector3(.02,.03,0));f.walk.update();
  const deck=f.walk.floorAt(at.x,at.z,at.y,.1);assert.ok(deck,'there is a real floor at the overlap');
  // Select the lower car deck exactly as ordinary manual walking does, rather than forcing the root onto the plank.
  const ship=f.run.ferry,local=ship.worldToLocal(at.clone());local.y=FERRY_DECKS.car.y;
  f.player.position.copy(ship.localToWorld(local));f.walk.update();
  assert.equal(f.walk.floorAt(f.player.position.x,f.player.position.z,f.player.position.y,.001)?.floor.id,'car-deck');
  const start=f.player.position.clone(),other=berth==='town'?'airport':'town';
  assert.equal(f.run.parkAt(other),false,'the production access guard protects an occupied manual footprint');
  assert.equal(f.run.berth,berth);assert.ok(f.play.walking,'the real emergency clearance starts');
  assert.equal(f.play.walkStatus.stage,'gangway','a lower overlapping floor cannot strand admission');
  assert.ok(f.player.position.distanceTo(start)<1e-8,'clearance starts without cutting to a floor');
  f.finishWalk({step:1/60});
  const end=createGangwayWalker(f.run,{radius:.32}).access().deck;
  assert.ok(f.player.position.distanceTo(new THREE.Vector3(...end))<.002,'the whole body walks to the safe inboard endpoint');
  assert.equal(gangwayBusy(f.run),false);assert.equal(f.arrivals.length,0);
  assert.equal(f.run.parkAt(other),true,'fully clear shoes release berth replacement');
 }
});

test('a clock jump also clears a manually occupied gangway before replacing the berth',()=>{
 const f=ferryServiceFixture({minute:8*60+40}),plank=f.run.ferry.userData.gangway;
 f.player.position.copy(plank.localToWorld(new THREE.Vector3(1,.03,0)));
 const future=14*60+3;
 f.run.update(1/60,future,1/60);
 assert.equal(f.run.berth,'town','the jump retains the actual occupied floor');
 assert.ok(f.play.walking,'manual occupancy starts the same supported emergency walk');
 for(let frame=2;frame<1800&&f.play.walking;frame++){
  const step=f.play.stepWalk(1/60);assert.equal(step.blocked,null);
  // Controller before final swell is the production order. Completion may then release the deferred berth update.
  f.run.update(1/60,future+frame/3600,frame/60);
 }
 assert.equal(f.play.walking,false,'the real clearance completes, rather than retaining a stale hold');
 assert.equal(f.run.berth,'airport','only fully clear feet release the deferred clock placement');
 assert.equal(f.arrivals.length,0);
});

test('a stowed vertical plank cannot mistake an upper-deck passenger for occupied access',()=>{
 const f=ferryServiceFixture({minute:8*60+40}),plank=f.run.ferry.userData.gangway;
 f.run.ferry.userData.setGangway(0);Object.defineProperty(f.run,'gangwayOut',{value:0});
 // This is above the actual car deck, but projects inside the stowed vertical plank's local rectangle.
 f.player.position.copy(plank.localToWorld(new THREE.Vector3(2,.03,0)));
 assert.equal(f.run.parkAt('airport'),true,'only a deployed walkable part can hold berth placement');
 assert.equal(f.play.walking,false,'stowed access cannot create an impossible clearance walk');
});

test('a player alighter waits upstairs while a separate controller owns the boarding approach and crossing',()=>{
 const f=ferryServiceFixture({minute:8*60+40}),other=createGangwayWalker(f.run,{radius:.22,speed:1.1}),body=new THREE.Object3D(),record={g:body},a=other.access();
 f.group.add(body);body.position.set(...a.foot);f.run.ferry.updateWorldMatrix(true,false);f.player.position.copy(f.run.ferry.localToWorld(new THREE.Vector3(...FERRY_DECKS.passenger)));
 assert.equal(other.available(record),true,'A separate controller owns the short shore approach');
 assert.equal(f.play.goAshore(),true);assert.equal(f.play.walkStatus.stage,'waiting-deck-access');
 const safe=f.run.ferry.worldToLocal(f.player.position.clone());
 for(let i=0;i<5;i++)f.tick(.1);
 assert.ok(f.run.ferry.worldToLocal(f.player.position.clone()).distanceTo(safe)<1e-6,'The player waits on the supported upper deck rather than at the shared endpoint');
 assert.equal(other.start(record,'board'),true);let done=false;
 for(let i=0;i<600&&!done;i++){
  done=other.step(record,.1).done;f.tick(.1);
  assert.ok(f.player.position.distanceTo(body.position)>.64,'Opposing controllers cannot put their waiting bodies on the same endpoint');
  if(!done)assert.equal(f.play.walkStatus.stage,'waiting-deck-access');
 }
 assert.equal(done,true,'The incoming passenger completes the actual supported gangway');
 assert.equal(f.play.walkStatus.stage,'deck','Only then may the player approach the gangway from inside');
 f.play.cancelWalk();
});

test('a player ferry turn resumes from an externally changed body heading while leaving the view camera alone',()=>{
 const f=ferryServiceFixture({minute:8*60+40}),camera=f.camera.quaternion.clone();
 f.play.action('airport-ferry');f.choose('Go aboard');
 f.until(()=>f.play.walkStatus.stage==='approach'&&Math.abs(headingDifference(0,bodyHeading(f.player)))>.05,{seconds:30,step:1/60});
 const actual=bodyHeading(f.player)+.4;f.player.quaternion.setFromAxisAngle(new THREE.Vector3(0,1,0),actual);
 f.tick(1/60);
 assert.ok(Math.abs(headingDifference(actual,bodyHeading(f.player)))<.01,'The next frame rebases gently from the rendered body, without restoring the stale turn pose');
 assert.deepEqual(f.camera.quaternion.toArray(),camera.toArray(),'The automatic body turn does not turn the view');
 f.finishWalk({step:1/60});assert.ok(f.aboard());
 assert.ok(f.run.ferry.worldToLocal(f.player.position.clone()).distanceTo(new THREE.Vector3(...FERRY_DECKS.passenger))<1e-5);
});
