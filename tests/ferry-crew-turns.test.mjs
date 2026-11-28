import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {crewPlaces,CREW_POSTS,createFerryCrewAboard} from '../src/people/ferry-crew-aboard.js';
import {crewRoute,stepCrewRoute,crewBlocked,crewWalkSegment,crewLocalYaw,setCrewLocalYaw} from '../src/people/ferry-crew-walk.js';
import {headingDifference} from '../src/people/heading-turn.js';
import {GANGWAY_Z,halfBreadth,FERRY_DECKS} from '../src/world/ferry-model.js';
const DT=1/60,deck=[halfBreadth(GANGWAY_Z)-.95,FERRY_DECKS.car.y,GANGWAY_Z];

test('real deck-to-duty and reverse routes turn before moving, including stairs and the forecastle ladder',()=>{
 const stations=[...crewPlaces('waiting',600).filter(c=>['master','oiler','bosun'].includes(c.post)),{post:'deck-ladder',pos:CREW_POSTS.bow.pos,yaw:CREW_POSTS.bow.yaw}];
 for(const station of stations)for(const reverse of [false,true]){
  const start=reverse?station.pos:deck,goal=reverse?deck:station.pos,finalYaw=reverse?Math.PI/2:station.yaw;
  const plan=crewRoute(start,goal);assert.ok(plan.ok,station.post+': '+plan.reason);
  const g=new THREE.Group();g.position.fromArray(start);setCrewLocalYaw(g,reverse?station.yaw:Math.PI/2);
  const b={g,route:plan.path,routeIndex:0,yaw:finalYaw};let arrived=false,turned=false,climbed=false,totalTravel=0;
  for(let frame=0;frame<18000&&!arrived;frame++){
   const before=g.position.clone(),index=b.routeIndex,yaw=crewLocalYaw(g),r=stepCrewRoute(b,DT),travel=g.position.distanceTo(before),angle=Math.abs(headingDifference(yaw,crewLocalYaw(g)));
   assert.equal(b.blocked,undefined,station.post+' follows its unchanged validated route');
   assert.ok(angle<=3*DT+1e-9,station.post+' has no corner/station angular snap');
   assert.ok(travel<=1.18*DT+1e-9,station.post+' retains authored translation cap');
   assert.equal(crewBlocked(g.position.toArray()),false,'no turn crosses a wall');
   if(travel>1e-7){
    const horizontal=g.position.clone().sub(before);horizontal.y=0;
    if(!r.climbing&&horizontal.length()>.0001){
     const face=new THREE.Vector3(0,0,-1).applyQuaternion(g.quaternion);face.y=0;
     assert.ok(face.normalize().dot(horizontal.normalize())>=Math.cos(.08)-1e-9,'translation faces the actual path within .08rad');
     assert.ok(crewWalkSegment(before.toArray(),g.position.toArray()),'moving feet keep the validated floor sweep');
    }
   }else if(angle>1e-7)turned=true;
   // A single frame may traverse adjacent collinear grid cells or a supported
   // stair/landing vertex. Measure that actual polyline, not its shorter chord.
   let last=before;for(let i=index;i<b.routeIndex;i++){const p=new THREE.Vector3(...plan.path[i].pos);totalTravel+=last.distanceTo(p);last=p;}totalTravel+=last.distanceTo(g.position);
   climbed||=r.climbing;arrived=r.arrived;
  }
  assert.equal(arrived,true,station.post+' arrives after honest turn time');assert.equal(turned,true,'route includes stationary anticipation before direction changes');
  assert.ok(g.position.distanceTo(new THREE.Vector3(...goal))<1e-9,'exact physical endpoint');
  assert.ok(Math.abs(headingDifference(crewLocalYaw(g),finalYaw))<1e-12,'fixed station facing settles exactly');
  const pathLength=plan.path.slice(1).reduce((sum,p,i)=>sum+new THREE.Vector3(...p.pos).distanceTo(new THREE.Vector3(...plan.path[i].pos)),0);
  assert.ok(Math.abs(totalTravel-pathLength)<1e-7,'turning never shortens/replaces the authored route');
  if(station.post==='deck-ladder')assert.equal(climbed,true,'both directions retain the explicit ladder');
 }
});

test('a coarse frame credits only time left AFTER the final station turn, never turn time as work',()=>{
 const run={ferry:new THREE.Group(),phase:'waiting',operation:null,bindCrewController(){}};
 const crew=createFerryCrewAboard({run,characters:{attach(){return null;}},register(){}});crew.update(DT,600);
 const b=crew.bodies.get('Chin'),at=b.g.position.clone();setCrewLocalYaw(b.g,Math.PI/2);
 const job={id:'coarse-settle-work',post:'oiler',station:'engine-room',seconds:.5,target:{x:at.x,y:at.y,z:at.z},action:'Inspect the machinery'};
 run.operation={id:'coarse-turn-test',stage:'preparing',tasks:[job]};
 for(let frame=0;frame<4;frame++)crew.update(.5,600);
 assert.equal(crew.taskAtStation(job.id),true,'the eased π turn settles in1.9635s');assert.equal(crew.taskReady(job.id),false,'the .5s job is not completed by counting the final turning frame');
 const earned=crew.snapshot().find(c=>c.name==='Chin').progress*.5;
 assert.ok(Math.abs(earned-(2-1.875*Math.PI/3))<1e-9,'only the exact unused part of the2s is work');
 crew.update(.5-earned-1e-5,600);assert.equal(crew.taskReady(job.id),false,'a job cannot finish even10µs early');
 crew.update(2e-5,600);assert.equal(crew.taskReady(job.id),true);
});

test('station work waits for the completed eased facing and keeps its full authored work duration',()=>{
 const run={ferry:new THREE.Group(),phase:'waiting',operation:null,bindCrewController(){}};
 const crew=createFerryCrewAboard({run,characters:{attach(){return null;}},register(){}});crew.update(DT,600);
 const b=crew.bodies.get('Chin'),at=b.g.position.clone();setCrewLocalYaw(b.g,Math.PI/2);
 const job={id:'settle-before-work',post:'oiler',station:'engine-room',seconds:.5,target:{x:at.x,y:at.y,z:at.z},action:'Inspect the machinery'};
 run.operation={id:'turn-work-test',stage:'preparing',tasks:[job]};
 let arrived=false,workFrames=0,turnFrames=0;
 for(let frame=0;frame<300&&!crew.taskReady(job.id);frame++){
  const yaw=crewLocalYaw(b.g);crew.update(DT,600);
  assert.ok(Math.abs(headingDifference(yaw,crewLocalYaw(b.g)))<=3*DT+1e-9);
  assert.ok(b.g.position.distanceTo(at)<1e-12,'a pure station turn does not move the feet');
  if(!crew.taskAtStation(job.id)){turnFrames++;assert.equal(crew.snapshot().find(c=>c.name==='Chin').progress,0,'turn time cannot count as task work');assert.equal(crew.taskReady(job.id),false);}
  else {arrived=true;workFrames++;assert.ok(Math.abs(headingDifference(crewLocalYaw(b.g),-Math.PI/2))<1e-12);}
 }
 assert.equal(arrived,true);assert.ok(turnFrames>30);assert.ok(workFrames>=30,'the full .5s job follows the settled facing');assert.equal(crew.taskReady(job.id),true);
});
