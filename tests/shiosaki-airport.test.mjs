import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {SHIOSAKI_AIRPORT as A,mainlandAirportPose,airportWalkSurface,airportLandAt} from '../src/world/shiosaki-airport-plan.js';
import {mainlandWorld,mainlandSurface} from '../src/world/mainland-plan.js';
import {buildMainlandAirport} from '../src/world/mainland-airport.js';
import {createMainlandCrossing} from '../src/island/mainland-crossing.js';
import {restoreIsland,buyFlight,checkIn,boardFlight,ferryArrival,flightArrival} from '../src/island/services.js';
import {NAHA_ARRIVALS} from '../src/island/play.js';
import {airportSurface} from '../src/world/airport-ground.js';

test('mainland approach has a continuous public path, while the runway is fenced and cannot be walked',()=>{
 const parent=new THREE.Group(),colliders=[],actions=[];
 const a=buildMainlandAirport({parent,colliders,register:(...data)=>actions.push(data),doc:null});
 const blocked=(x,z)=>colliders.some(c=>Math.abs(x-c.x)<c.w/2+.24&&Math.abs(z-c.z)<c.d/2+.24&&c.minY<1.6);
 const route=[[21.3,16.75],[43,16.5],[96,16.5],[96,24.45]];
 for(let j=1;j<route.length;j++){
  const [x0,z0]=route[j-1],[x1,z1]=route[j];
  for(let i=0;i<=100;i++){
   const x=x0+(x1-x0)*i/100,z=z0+(z1-z0)*i/100;
   assert.ok(mainlandSurface(...mainlandWorld(x,z),.24)&&!blocked(x,z),'Blocked east approach '+x+' '+z);
  }
 }
 assert.equal(airportWalkSurface(A.runway.from+12,A.runway.z),null);
 assert.equal(airportLandAt(A.runway.from+12,A.runway.z),true);
 assert.equal(airportLandAt(500,-50,1),false);
 assert.equal(airportSurface(...mainlandWorld(A.counter[0],A.counter[2])),null);
 assert.deepEqual(actions.map(v=>v[2].id),['shiosaki-airport-directions','shiosaki-airport-check-in']);
 assert.equal(a.counter.userData.explicitReach,true);
 assert.ok(Math.hypot(a.counter.position.x-A.counter[0],a.counter.position.z-A.counter[2])<a.counter.userData.reach);
 assert.deepEqual([NAHA_ARRIVALS.x,NAHA_ARRIVALS.z],mainlandWorld(A.counter[0],A.counter[2]));
 for(const inb of [false,true])for(let i=0;i<100;i++){
  const p=mainlandAirportPose(i/99,inb);
  assert.ok(p.x>A.runway.from&&p.x<A.runway.to&&p.z===A.runway.z&&p.y>=1.13);
 }
 assert.equal(mainlandAirportPose(0,false).yaw,0);
 assert.equal(mainlandAirportPose(0,true).yaw,Math.PI);
 assert.ok(mainlandAirportPose(1,false).y>30);
 assert.equal(mainlandAirportPose(1,true).y,1.13);
});

test('existing tickets survive the move; an inbound flight saves a mainland terminal landing',()=>{
 const legacy={journey:{location:'airport',ticket:555,roundTrip:true,checked:true},visits:2};
 const state={island:restoreIsland(legacy),yen:2400};
 assert.equal(state.island.journey.location,'airport','legacy berth is still Kitano, not a flight arrival');
 assert.equal(state.island.journey.ticket,555);
 assert.equal(buyFlight(state,530).already,true);
 assert.equal(state.yen,2400);
 assert.equal(boardFlight(state,555).ok,true);
 flightArrival(state,'naha',600);
 assert.equal(state.island.journey.location,'naha');
 flightArrival(state,'mainland',645);
 const restored=restoreIsland(state.island);
 assert.equal(restored.journey.location,'mainland');
 assert.equal(restored.journey.airportArrival,true);
 assert.equal(restored.journey.ticket,null);
 assert.equal(restored.journey.roundTrip,true);
 assert.equal(restored.flights,1);
 ferryArrival(state,'airport',680);
 assert.equal(state.island.journey.airportArrival,undefined);
 assert.equal(state.island.journey.location,'airport');
 assert.equal(state.island.visits,3);

 const checkout={island:restoreIsland({journey:{location:'mainland'}}),yen:2400};
 assert.equal(buyFlight(checkout,520).ok,true);assert.equal(checkout.yen,1600);
 assert.equal(checkIn(checkout,521).ok,true);
 assert.equal(boardFlight(checkout,555).ok,true);
});

test('returning to a saved terminal loads the mainland and restores at the airport, not at the quay',async()=>{
 const state={island:restoreIsland({journey:{location:'mainland',airportArrival:true}})};
 let placed,done,opened=0;
 const c=createMainlandCrossing({world:{group:new THREE.Group(),colliders:[]},register(){},activities:{state,menu(){},close(){},save(){}},getMinutes:()=>720,
  passTime(){},place:(...a)=>placed=a,player:{position:new THREE.Vector3()},camera:new THREE.PerspectiveCamera(),sites:[],enter(){},
  onAirportCounter:()=>opened++,onBuilt:()=>{},veil:run=>{done=Promise.resolve().then(run);return done;}});
 assert.equal(c.recover(),true);
 await done;
 assert.equal(c.atShore,'mainland');
 assert.equal(opened,0,'restoring an airport save does not open or buy a ticket');
 assert.deepEqual(placed,[...mainlandWorld(A.counter[0],A.counter[2]),0,Math.PI]);
});
