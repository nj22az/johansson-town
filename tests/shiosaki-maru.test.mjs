import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {ferryServiceFixture} from './ferry-service-fixture.mjs';
import {createFerryRun,MARU_PORTS,FERRY_MOORING,FERRY_MOORINGS} from '../src/world/ferry.js';
import {FERRY_TIMETABLE,nextSailing} from '../src/world/ferry-timetable.js';
import {SHIOSAKI_MARU_COURSES} from '../src/world/shiosaki-maru-course.js';
import {LINKSPAN,linkspanSurface,linkspanLevel} from '../src/world/shiosaki-linkspan-plan.js';
import {mainlandLandMass,mainlandLocal,mainlandSurface,mainlandWorld} from '../src/world/mainland-plan.js';
import {shoreDistance} from '../src/world/ocean.js';
import {buildShiosakiLinkspan} from '../src/world/shiosaki-linkspan.js';
import {FERRY_RAMP} from '../src/world/ferry-model.js';
import {createTownTraffic,ferryLanes,SHIOSAKI_VEHICLE_BAY} from '../src/world/town-traffic.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';

test('third berth is in the existing daytime layover, not another ship or a displaced commuter call',()=>{
 const district=FERRY_TIMETABLE.filter(x=>x.id.startsWith('district'));
 assert.deepEqual(district.map(s=>[s.from,s.to]),[['airport','town'],['town','mainland'],['mainland','town'],['town','airport']]);
 assert.equal(nextSailing(10*60,'town','mainland').sailing.id,'district-out');
 assert.equal(nextSailing(11*60+20,'mainland','town').sailing.id,'district-in');
 assert.ok(district.at(-1).arrives<FERRY_TIMETABLE.find(x=>x.id==='in-1').departs-20);
});
test('both traverses clear mainland and Kitano land on the moving hull envelope',()=>{
 for(const [id,p] of Object.entries(SHIOSAKI_MARU_COURSES)){
  for(let t=0;t<p.duration;t+=.65){
   const {x,z,yaw}=p.pose(t);
   if(z>-114&&x>-83)continue; // existing Minato harbour path has its own hull tests
   for(const a of [-4.02,0,4.02])for(const b of [-17,0,17]){
    const X=x+a*Math.cos(yaw)+b*Math.sin(yaw),Z=z-a*Math.sin(yaw)+b*Math.cos(yaw);
    assert.ok(!mainlandLandMass(X,Z,.25)&&shoreDistance(X,Z)>.25,`${id} @ ${t}: ${X},${Z}`);
   }
  }
 }
});
test('the actual Maru ramp lands on the separate linkspan; car wheel heights connect to Market Street',()=>{
 installDOM();
 const group=new T.Group(),colliders=[],run=createFerryRun({parent:group,colliders});
 run.parkAt('mainland');run.update(.01,680,0);
 assert.equal(run.berth,'mainland');assert.equal(run.rampDown,1);
 const lan=ferryLanes(run.ferry,0,'mainland'),[x,z]=mainlandLocal(lan.ramp.x,lan.ramp.z);
 assert.ok(z>LINKSPAN.lip&&Math.abs(x-LINKSPAN.x)<.025,`ramp toe ${[x,z]}`);
 assert.ok(Math.abs(lan.ramp.y-LINKSPAN.level)<.12,`deck to ramp height: ${lan.ramp.y}`);
 assert.ok(FERRY_RAMP.flapWidth<LINKSPAN.roadWidth);
 for(const l of FERRY_MOORINGS.mainland){
  const [a]=mainlandLocal(l.pier[0],l.pier[2]);
  assert.ok((a-LINKSPAN.x)*FERRY_MOORING.fairleads[l.lead][0]>0,'short lines must not cross the ramp');
 }
 for(let y=LINKSPAN.lip+.1;y<6.35;y+=.1)assert.ok(Math.abs(mainlandSurface(...mainlandWorld(LINKSPAN.x,y))?.y-linkspanLevel(y))<1e-8);
 assert.ok(mainlandSurface(...mainlandWorld(SHIOSAKI_VEHICLE_BAY.x,SHIOSAKI_VEHICLE_BAY.z)));
 const g=new T.Group(),solids=[],b=buildShiosakiLinkspan({parent:g,colliders:solids,register(){}});
 const near=nearCoplanar(b.group,{ink:true});
 assert.equal(near.length,0,near.map(describe).join('\n'));
 for(const {x,z,w,d} of solids)if(z>=LINKSPAN.lip)assert.ok(Math.abs(x-LINKSPAN.x)-w/2>1.3);
});

// Clock, ship machinery, its existing crew and a single canonical driver
// perform the full departure/loading/making-fast sequence. Only the two
// short fixture road segments before boarding are accelerated by finish().
test('Tetsuo’s same truck and same driver reach Shiosaki and return on the existing car deck',()=>{
 const mon=4*1440,f=ferryServiceFixture({minute:mon+600});
 const driver=new T.Group();driver.name='Tetsuo';driver.userData.name='Tetsuo';
 driver.position.set(-30,0,30);f.group.add(driver);f.world.people.push({profile:{name:'Tetsuo'},g:driver});
 const cars=createTownTraffic({parent:f.group,colliders:f.world.colliders,ferry:f.run,people:()=>f.world.people});
 f.world.traffic=cars;
 const v=cars.islanders[0];
 cars.update(.1,mon+600);
 assert.equal(v.shipDestination,'mainland');
 cars.traffic.finish(v);assert.equal(v.where,'waiting-ferry');
 cars.prepareCrossing('mainland');assert.equal(v.transfer,'on');
 cars.traffic.finish(v);assert.equal(v.where,'aboard');
 f.until(()=>f.run.operation?.stage==='passage',{seconds:1100,step:.25});
 assert.equal(f.run.operation.destination,'mainland');assert.equal(cars.drivers.passengerClear(v),true);
 assert.equal(v.securing.straps,true);assert.equal(driver.parent,f.run.ferry);
 f.until(()=>f.run.operation?.stage==='opening-access',{seconds:1500,step:.25});
 assert.equal(f.run.berth,'mainland');assert.ok(f.run.operation.lines.every(l=>l.status==='fast'));
 f.until(()=>v.transfer==='off',{seconds:240,step:.25});
 assert.equal(cars.drivers.atWheel(v),true);
 f.until(()=>v.where==='mainland',{seconds:100,step:.25});
 const [x,z]=mainlandLocal(v.g.position.x,v.g.position.z);
 assert.ok(Math.abs(x-SHIOSAKI_VEHICLE_BAY.x)<.12&&Math.abs(z-SHIOSAKI_VEHICLE_BAY.z)<.12);
 // Advance through the alongside wait, never through an active passage.
 f.waitUntil(mon+11*60+32);
 assert.equal(f.run.berth,'mainland');
 f.until(()=>v.where==='waiting-ferry',{seconds:160,step:.25});
 assert.equal(v.shipDestination,'town');
 cars.prepareCrossing('town');
 f.until(()=>v.where==='aboard',{seconds:180,step:.25});
 f.until(()=>f.run.operation?.stage==='passage',{seconds:850,step:.25});
 assert.equal(f.run.operation.origin,'mainland');assert.equal(f.run.operation.destination,'town');
 assert.equal(v.securing.straps,true);assert.equal(cars.drivers.passengerClear(v),true);
 f.until(()=>f.run.operation?.stage==='opening-access',{seconds:1500,step:.25});
 assert.equal(f.run.berth,'town');
 f.until(()=>v.where==='quay',{seconds:450,step:.25});
 assert.equal(cars.drivers.has(v),false);assert.equal(driver.parent,f.group);
});
