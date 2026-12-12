import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MAINLAND,mainlandWorld,shiosakiLaunchPose} from '../src/world/mainland-plan.js';
import {MAINLAND_SCHOOL as S,MAINLAND_SCHOOL_COLLIDERS as schoolSolids} from '../src/world/mainland-school.js';
import {VY_SCHOOL_FERRY as C,VY_SHIOSAKI_ROUTE,createVyMainlandCommute,vyCommutePhase,vyOnShiosakiLaunch,vyLaunchSeat} from '../src/people/vy-mainland-commute.js';

const close=(actual,expected)=>assert.ok(Math.abs(actual-expected)<.0001,`actual ${actual} expected ${expected}`);
function setup(settings={}){
 const g=new THREE.Group(),p={g,spec:{name:'Vy'},path:[],initialised:true};let paths=0,loads=0,releases=0;
 const ctrl=createVyMainlandCommute({person:()=>p,minatoHome:()=>[1.2,-44],minatoReturn:()=>[1.2,-46],groundAt:()=>.098,
  minatoPath:(_a,b)=>{paths++;return [[b.x,b.z]];},weekdayAt:()=>1,ensureMainland:()=>{loads++;},releaseActivity:()=>{releases++;},...settings});
 return {g,p,ctrl,counters:()=>({paths,loads,releases})};
}

test('Vy takes the real 07:20 and 16:00 services, not either island ferry or a new clock',()=>{
 assert.equal(C.departs,440);assert.equal(C.lands,465);
 assert.equal(C.returns,960);assert.equal(C.homePort,985);
 assert.equal(vyCommutePhase(440,1),'outbound-ferry');
 assert.equal(vyCommutePhase(465,1),'disembark-at-shiosaki');
 assert.equal(vyCommutePhase(960,1),'return-ferry');
 assert.equal(vyCommutePhase(985,1),'disembark-at-minato');
 for(const weekday of [0,6])for(const time of [C.leavesHome,C.departs,C.lesson,C.returns])assert.equal(vyCommutePhase(time,weekday),null);
 assert.equal(vyCommutePhase(C.released,5),null);
});
test('same canonical body walks, waits, boards, sits at the school and returns control',()=>{
 const {g,p,ctrl,counters}=setup(),update=t=>ctrl.update(1/60,t);
 assert.equal(update(C.leavesHome-.01),false);
 assert.equal(update(C.leavesHome+.15),true);
 assert.equal(g.userData.mainlandCommuteControlled,true);assert.equal(g.userData.walking,true);assert.ok(g.position.z<-44&&g.position.z>MAINLAND.minato.stand[1]);
 update(C.outboundQueue);assert.equal(g.userData.walking,false);assert.equal(g.position.z,MAINLAND.minato.stand[1]);
 update(C.departs-.055);assert.equal(g.userData.walking,true);assert.ok(g.position.x>MAINLAND.minato.stand[0]);
 for(const [time,from] of [[C.departs+4,'town'],[C.returns+4,'mainland']]){
  update(time);const centre=shiosakiLaunchPose(4/25,from),{x,z}=vyLaunchSeat(centre);close(g.position.x,x);close(g.position.z,z);assert.equal(g.userData.seatHeight,.346);
  assert.equal(g.userData.commuterAboard,true);assert.equal(g.userData.walking,false);
 }
 update(C.outboundDisembarked+.42);
 assert.equal(g.userData.commuterAboard,undefined);
 assert.ok(g.position.z>MAINLAND.origin[2]-23);
 update(C.lesson-.004);assert.ok(g.userData.chairBlend>0&&g.userData.chairBlend<1);
 update(C.lesson+11);const [sx,sz]=mainlandWorld(S.pupilSeat[0],S.pupilSeat[2]);
 close(g.position.x,sx);close(g.position.z,sz);assert.equal(g.userData.seatHeight,.396);
 assert.equal(g.userData.chairBlend,1);assert.equal(g.visible,true);
 assert.equal(g.userData.place,'mainland-school');
 update(C.dismissal+.03);assert.equal(g.userData.seatHeight,undefined);
 update(C.returnQueue);assert.equal(g.userData.walking,false);
 update(C.returnDisembarked+.16);assert.equal(g.userData.walking,true);
 assert.equal(update(C.released),false);assert.equal(g.userData.mainlandCommuteControlled,undefined);assert.equal(g.userData.seatHeight,undefined);
 assert.equal(p.phaseKey,null);
 assert.ok(counters().paths>=2);
});
test('time jump lands on the scheduled school pose without a duplicate or repeated terrain loading',()=>{
 const {g,ctrl,counters}=setup();
 ctrl.update(0,C.lesson+15);ctrl.update(.02,C.lesson+15.01);
 assert.deepEqual(counters(),{loads:1,releases:1,paths:0});
 assert.equal(ctrl.snapshot().seated,true);
 assert.equal(g.visible,true);
 ctrl.update(0,C.lesson+1440);assert.equal(counters().loads,2);
 ctrl.release();assert.equal(ctrl.snapshot(),null);
});
test('weekends, being the player and unavailable Minato paths do not steal the resident',()=>{
 let attempts=0;const bad=setup({minatoPath:()=>{attempts++;return [];}});
 for(let i=0;i<30;i++)assert.equal(bad.ctrl.update(.02,C.leavesHome+.01+i*.001),false);
 assert.equal(attempts,1);
 for(const settings of [{weekdayAt:()=>6},{isPlayer:()=>true}]){
  const {ctrl,g}=setup(settings);assert.equal(ctrl.update(0,C.lesson+11),false);
  assert.equal(g.userData.mainlandCommuteControlled,undefined);
 }
});
test('school run clears the campus solids and the ferry endpoint is on the launch, not under it',()=>{
 const scan=VY_SHIOSAKI_ROUTE.concat(S.classroomRoute.slice(1));
 for(let j=1;j<scan.length;j++){
  const a=scan[j-1],b=scan[j];
  for(let i=0;i<=100;i++){
   const x=a[0]+(b[0]-a[0])*i/100,z=a[2]+(b[2]-a[2])*i/100;
   assert.ok(!schoolSolids.some(c=>Math.abs(x-c.x)<c.w/2+.32&&Math.abs(z-c.z)<c.d/2+.32),`blocked at ${x},${z}`);
  }
 }
 const dock=vyOnShiosakiLaunch('town',1);
 const [edge0,edge1]=[MAINLAND.origin[0]+MAINLAND.pier.half,MAINLAND.origin[0]+MAINLAND.pier.half+2.0];
 assert.ok(dock.x>edge0&&dock.x<edge1,'launch is just off the pier, not past its end');
 assert.ok(dock.z>MAINLAND.origin[2]+MAINLAND.pier.front&&dock.z<MAINLAND.origin[2]+MAINLAND.pier.back);assert.equal(dock.y,.35);
});
