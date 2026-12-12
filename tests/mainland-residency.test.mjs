import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MAINLAND_RESIDENCES,PERMANENT_MINATO,migratedMainlandDoor,residenceForNewPlan} from '../src/people/mainland-residency.js';
import {buildMainlandResidentialLane,mainlandHomeAt,mainlandHomeTarget,MAINLAND_HOME_PLOTS,RESIDENTIAL_LANES} from '../src/world/mainland-residential-lane.js';

test('five permanent Minato residents and eleven explicitly rehoused mainland residents',()=>{
 assert.deepEqual(PERMANENT_MINATO,['Johansson','Thuan','Thao','Tetsuo','Vy']);
 assert.equal(new Set(MAINLAND_RESIDENCES.flatMap(r=>r.names)).size,11);
 assert.ok(PERMANENT_MINATO.every(n=>residenceForNewPlan(n).island==='minato'));
 assert.equal(residenceForNewPlan('Chin').island,'aboard');
 assert.equal(residenceForNewPlan('Mr Fujita').island,'pending');
});
test('migration waits for a verified door and keeps shared public workplace IDs',()=>{
 const next=migratedMainlandDoor('resident-home-mrs-sato',{hasDoor:id=>id==='mainland-home-sato'});
 assert.equal(next,'mainland-home-sato');
 assert.equal(migratedMainlandDoor(next,{hasDoor:()=>true}),next);
 assert.equal(migratedMainlandDoor('kitahama-2'),'kitahama-2');
 for(const id of ['koban','office','ferry-chief-cabin','mayor-home'])assert.equal(migratedMainlandDoor(id,{hasDoor:()=>true}),id);
});
test('all eight houses have clear front walk-up from a real footpath',()=>{
 for(const a of MAINLAND_HOME_PLOTS){
  assert.ok(a.x-a.w/2>=-45&&a.x+a.w/2<=-19);
  assert.ok(a.z-a.d/2>=27&&a.z+a.d/2<=49);
  const [x,y,z]=a.approach;
  assert.ok(RESIDENTIAL_LANES.some(p=>Math.abs(p.x-x)<p.w/2&&Math.abs(p.z-z)<p.d/2));
  for(let i=0;i<=12;i++)assert.equal(mainlandHomeAt(x,z+(a.entrance[2]-z)*i/12,.45),null);
  assert.equal(mainlandHomeAt(a.x,a.z)?.id,a.id);
 }
});
test('shared door targets transform exactly once and use real family-room entry',()=>{
 const origin=[-318,0,-280],parent=new THREE.Group(),colliders=[],sites=[],anchors=[],entries=[];
 const lane=buildMainlandResidentialLane({parent,colliders,sites,origin,register:(...args)=>anchors.push(args),enter:s=>entries.push(s)});
 assert.equal(lane.group.parent,parent);assert.equal(sites.length,8);assert.equal(colliders.filter(c=>c.id.endsWith(':house')).length,8);assert.equal(anchors.length,8);
 for(let i=0;i<sites.length;i++){
  const [anchor,label,fn]=anchors[i],site=sites[i],at=anchor.getWorldPosition(new THREE.Vector3()),target=mainlandHomeTarget(site.id,{origin});
  assert.equal(at.x,target.door[0]);assert.equal(at.z,target.door[2]);assert.equal(site.familyHome.members.length,site.residents.length);
  assert.ok(!site.familyHome.members.some(m=>!m.purpose));assert.match(label,/^Visit /);fn();assert.equal(entries.at(-1),site);
  assert.ok(!colliders.some(c=>Math.abs(c.x-at.x)<c.w/2+.45&&Math.abs(c.z-at.z)<c.d/2+.45));
 }
 lane.dispose();assert.equal(sites.length,0);assert.equal(colliders.length,0);assert.equal(parent.children.length,0);
});

test('Minato reduction requires an actual replacement door and each occupant’s safe routine',async()=>{
 const {createMinatoHousingPhase}=await import('../src/people/mainland-residency.js');
 const door=id=>['mainland-home-uehara','mainland-home-uezu','mainland-home-sato','mainland-home-higa'].includes(id);
 const incomplete=createMinatoHousingPhase({hasDoor:door,readyAtNewHome:name=>name!=='Riku'});
 assert.deepEqual(incomplete.retiredPlotIds,['kitahama-8']);
 const ready=createMinatoHousingPhase({hasDoor:door,readyAtNewHome:()=>true});
 assert.deepEqual(ready.retiredPlotIds,['kitahama-3','kitahama-8']);
 assert.equal(ready.replacementFor('kitahama-3'),'mainland-home-uehara');
 for(const id of ['kitahama-1','kitahama-2','kitahama-flats','higa','koban','office','mayor-home'])assert.equal(ready.suppressPlot(id),false);
 assert.deepEqual(createMinatoHousingPhase().retiredPlotIds,[]);
});
