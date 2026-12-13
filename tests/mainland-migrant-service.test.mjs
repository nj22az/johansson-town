import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MAINLAND} from '../src/world/mainland-plan.js';
import {mainlandHomeTarget} from '../src/world/mainland-residential-lane.js';
import {MAINLAND_RESIDENCES} from '../src/people/mainland-residency.js';
import {ACTIVE_MIGRANTS,MIGRANT_COMMITMENTS,MIGRANT_LAUNCH_CALLS,migrantCommitment,mainlandMigrantPhase,createMainlandMigrantService} from '../src/people/mainland-migrant-service.js';

const h=(a,b=0)=>a*60+b;
test('all eleven assignments are measured; blocked shifts are not silently shortened',()=>{
 assert.equal(Object.keys(MIGRANT_COMMITMENTS).length,11);
 assert.ok(MAINLAND_RESIDENCES.flatMap(h=>h.names).every(n=>migrantCommitment(n)?.home.startsWith('mainland-home-')));
 assert.equal(migrantCommitment('Kōji').latestIn,null);
 for(const n of ['Ms Ganaha','Officer Mori','Sverker','Erik','Christina']){
  assert.equal(migrantCommitment(n).earliestHome,null,n);
  assert.equal(mainlandMigrantPhase(n,h(21)),null,n);
 }
 for(const n of ['Nhung','Miss Higa']){assert.equal(migrantCommitment(n).release,'blocked');assert.equal(mainlandMigrantPhase(n,h(21)),null,n);}
 assert.equal(migrantCommitment('Mrs Sato').canKeepDailyPublicWork,true);
 assert.equal(migrantCommitment('Ms Uezu').release,'rota');
 assert.deepEqual(ACTIVE_MIGRANTS,['Mrs Sato','Ms Uezu']);
});
test('Sato’s two calls and Uezu’s week changes use only actual timetable entries',()=>{
 const s=MIGRANT_LAUNCH_CALLS['Mrs Sato'],u=MIGRANT_LAUNCH_CALLS['Ms Uezu'];
 for(const call of [s,u]){assert.ok(MAINLAND.departures.mainland.includes(call.out));assert.ok(MAINLAND.departures.town.includes(call.in));}
 assert.equal(mainlandMigrantPhase('Mrs Sato',h(4)).phase,'home');
 assert.equal(mainlandMigrantPhase('Mrs Sato',s.out-1).phase,'board');
 assert.equal(mainlandMigrantPhase('Mrs Sato',s.out+2).phase,'passage');
 assert.ok(s.out+MAINLAND.duration+4<=h(5,30));
 assert.equal(mainlandMigrantPhase('Mrs Sato',h(11)),null);
 assert.equal(mainlandMigrantPhase('Mrs Sato',h(15)),null);
 assert.equal(mainlandMigrantPhase('Mrs Sato',s.in+MAINLAND.duration).phase,'alight');
 assert.equal(mainlandMigrantPhase('Mrs Sato',h(21)).phase,'home');
 assert.equal(mainlandMigrantPhase('Ms Uezu',u.out+3).from,'mainland');
 assert.equal(mainlandMigrantPhase('Ms Uezu',h(6,5)),null);
 assert.equal(mainlandMigrantPhase('Ms Uezu',1440*2+h(21)),null);
 assert.equal(mainlandMigrantPhase('Ms Uezu',1440*7+u.in+4).from,'town');
 assert.equal(mainlandMigrantPhase('Ms Uezu',1440*8+h(6,5)).phase,'home');
});
function fixtures({enabled=true,path=(_from,to)=>[to]}={}){
 const models=Object.fromEntries(ACTIVE_MIGRANTS.map(name=>[name,{g:new THREE.Group()}]));
 const root=new THREE.Group(),releases=[];
 Object.values(models).forEach(p=>{root.add(p.g);p.g.position.set(1,.098,-70);});
 const service=createMainlandMigrantService({person:name=>models[name],home:(_,id)=>mainlandHomeTarget(id,{origin:MAINLAND.origin}),
  path,townArrival:()=>[2,-72],enabled:()=>enabled,releaseActivity:p=>releases.push(p)});
 return {service,models,root,releases};
}
test('uses the canonical actor: home, gangway, ferry seat, release to public routine',()=>{
 const {service:c,models,root,releases}=fixtures(),g=models['Mrs Sato'].g;
 c.update(.016,h(3,59));assert.equal(c.snapshot()['Mrs Sato'].phase,'home');assert.equal(g.visible,false);
 const x=g.position.x;assert.ok(x<MAINLAND.origin[0]);
 c.update(.016,h(4,27));assert.equal(c.snapshot()['Mrs Sato'].phase,'walk-to-quay');assert.equal(g.visible,true);
 c.update(.016,h(4,44));assert.equal(c.snapshot()['Mrs Sato'].phase,'board');
 c.update(.016,h(4,55));assert.equal(g.userData.commuterAboard,true);assert.equal(g.userData.chairBlend,1);assert.equal(g.parent,root);
 c.update(.016,h(5,12));assert.equal(g.userData.place,'walk-from-quay');assert.equal(g.userData.commuterAboard,undefined);
 c.update(.016,h(5,22));assert.equal(c.owns('Mrs Sato'),false);assert.equal(g.userData.mainlandCommuteControlled,undefined);
 assert.ok(releases.includes(models['Mrs Sato']));assert.equal(root.children.length,2,'no new actor');
});
test('fails closed without a route or home; no override of a borrowed shop actor or working crew',()=>{
 const {service:c,models}=fixtures({path:()=>null});
 c.update(1,h(4,30));assert.equal(c.owns('Mrs Sato'),false);
 c.update(1,h(4,46));assert.equal(c.owns('Mrs Sato'),false,'never jumps from blocked walk to the deck');
 const {service:d,models:m}=fixtures();
 m['Mrs Sato'].g.userData.inRamen=true;m['Ms Uezu'].g.userData.aboardFerry=true;
 d.update(1,h(4,52));assert.deepEqual(d.snapshot(),{});
 const off=fixtures({enabled:false});
 off.service.update(1,h(4,52));assert.deepEqual(off.service.snapshot(),{});
});
