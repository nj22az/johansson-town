import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MAINLAND_SCHOOL as S,MAINLAND_SCHOOL_COLLIDERS as C,buildMainlandSchool} from '../src/world/mainland-school.js';
import {MAINLAND_SCHOOL_DAY as D,mainlandSchoolPhase,schoolClock} from '../src/people/mainland-school-day.js';
const blocks=(x,z,r=.32)=>C.find(c=>Math.abs(x-c.x)<c.w/2+r&&Math.abs(z-c.z)<c.d/2+r);
function verifyPath(route){
 for(let i=1;i<route.length;i++){
  const [x0,,z0]=route[i-1],[x1,,z1]=route[i];
  for(let k=0;k<=60;k++){
   const x=x0+(x1-x0)*k/60,z=z0+(z1-z0)*k/60;
   assert.equal(blocks(x,z),undefined,`clear at ${x.toFixed(2)},${z.toFixed(2)}`);
  }
 }
}
test('real gate, veranda and classroom aisles stay continuous with a .32m player radius',()=>{
 verifyPath(S.outdoorRoute);
 verifyPath(S.classroomRoute);
 assert.equal(blocks(22.25,24).id,'west yard wall north');
 assert.equal(blocks(28,34).id,'classroom gable');
 assert.equal(blocks(S.pupilSeat[0],S.pupilSeat[2]).id,'school chair','seat is intentional, standing point is beside it');
 assert.ok(Math.abs(S.pupilFacing+Math.PI/2)<1e-6,'desk points east to the blackboard');
});
test('action anchors are physically reachable; the board becomes live, not a quest prompt',()=>{
 const scene=new THREE.Scene(),colliders=[{id:'unchanged'}],reg=[];
 const school=buildMainlandSchool({parent:scene,colliders,origin:[17,3,-99],register:(o,label,data)=>reg.push({o,label,data})});
 assert.equal(reg.length,2);
 for(const {o,data} of reg){
  const pos=o.getWorldPosition(new THREE.Vector3());
  assert.equal(pos.y,4.13);
  assert.equal(blocks(pos.x-17,pos.z+99),undefined);
  assert.equal(o.userData.explicitReach,true);
  assert.match(data.id,/^mainland-school-/);
 }
 assert.equal(school.interact('none'),null);
 assert.match(school.interact('mainland-school-day',{minutes:D.lesson,weekday:4}).text,/Morning lessons/);
 assert.match(school.interact('mainland-school-day',{minutes:D.lesson,weekday:6}).text,/No classes/);
 assert.match(school.interact('mainland-school-work').text,/waterline/);
 assert.ok(colliders.slice(1).every(c=>c.minY===3));
 const rendered=school.group.children.filter(o=>o.isMesh);
 const clock=school.group.getObjectByName('Working veranda clock');
 const hand=clock.children.at(-1),angle=hand.rotation.z;
 school.update(0,{minutes:12*60+32});assert.notEqual(hand.rotation.z,angle);
 assert.ok(rendered.length<65,`static meshes: ${rendered.length}`);
 school.dispose();
 assert.deepEqual(colliders,[{id:'unchanged'}]);
 assert.equal(scene.children.length,0);
});
test('day phases retain the class schedule, Saturdays and Sundays have no lessons',()=>{
 assert.equal(schoolClock(-1),1439);
 assert.equal(mainlandSchoolPhase(D.doorsOpen-1,2),'closed');
 assert.equal(mainlandSchoolPhase(D.assembly,2),'assembly');
 assert.equal(mainlandSchoolPhase(D.assembly+1440,2),'assembly');
 assert.equal(mainlandSchoolPhase(D.serving-1,2),'lesson');
 assert.equal(mainlandSchoolPhase(D.serving,2),'serving');
 assert.equal(mainlandSchoolPhase(D.cleaning,2),'cleaning');
 assert.equal(mainlandSchoolPhase(D.dismissal,2),'after');
 assert.equal(mainlandSchoolPhase(D.dismissal,0),'weekend');
 assert.equal(mainlandSchoolPhase(D.closes,2),'closed');
});
