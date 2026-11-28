import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createGullTheft} from '../src/commerce/gull-theft.js';
import {restoreSakura} from '../src/commerce/sakura-economy.js';
import {stockSpec,takeShopStock,webShelves} from '../src/commerce/shop-stock.js';
import {sakuraOpenAt} from '../src/commerce/sakura-rota.js';
import {buildSakuraInterior} from '../src/world/interiors/sakura-interior.js';
import {createGullSakuraTheft} from '../src/people/gull-sakura-theft.js';
import {GULL_HOME} from '../src/world/gull-home-layout.js';
import {createTownSections} from '../src/render/town-sections.js';
import {installDOM} from './fixtures.mjs';

const openMinute=Array.from({length:14},(_,day)=>day*1440+600).find(sakuraOpenAt);
function fixture(){
 let minutes=openMinute,running=true,saves=0;
 const state={minutes,yen:1200,inventory:['Rice crackers'],konbini:{basket:['sandwich']},sakura:restoreSakura()};webShelves(state,minutes);
 const theft=createGullTheft({state,getMinutes:()=>minutes,isRunning:()=>running,onChange(){saves++;}});
 return {state,theft,get saves(){return saves;},setTime(value){minutes=value;},run(value){running=value;}};
}

test('a successful gull pickup removes one real shelf unit once, with no player charge or reward',()=>{
 const f=fixture(),stock=f.state.sakura.stock.sandwich,before=stock.shelf,cash=f.state.sakura.cash;
 const ticket=f.theft.begin({birdId:'shio'});assert.equal(ticket.slot,before-1);assert.equal(stock.shelf,before,'planning does not hide or debit a package');
 assert.equal(f.theft.begin({birdId:'shio'}),ticket,'duplicate start reuses its visit');
 assert.equal(f.theft.commit(ticket).ok,true);assert.equal(stock.shelf,before-1);assert.equal(f.theft.commit(ticket).ok,false);assert.equal(stock.shelf,before-1);
 assert.equal(f.state.yen,1200);assert.deepEqual(f.state.inventory,['Rice crackers']);assert.deepEqual(f.state.konbini.basket,['sandwich']);assert.equal(f.state.sakura.cash,cash);
 const entry=f.state.sakura.journal.at(-1);assert.equal(entry.kind,'Gull theft');assert.equal(entry.quantity,1);assert.equal(entry.cost,stockSpec('sandwich').unitCost);assert.equal(entry.revenue,0);
 assert.equal(f.state.sakura.profit,-entry.cost);assert.deepEqual(f.state.sakura.gullThefts,[ticket.id]);
});

test('closed, paused, stale-day and customer-taken packages never debit another shelf unit',()=>{
 const f=fixture(),before=f.state.sakura.stock.sandwich.shelf;
 f.run(false);assert.equal(f.theft.begin({birdId:'shio'}),null);assert.equal(f.saves,0,'title/frozen views do not create a saved attempt');
 f.run(true);const bought=f.theft.begin({birdId:'shio'});takeShopStock(f.state,'sandwich');assert.equal(f.theft.commit(bought).ok,false);assert.equal(f.state.sakura.stock.sandwich.shelf,before-1,'the gull cannot take a different remaining package');
 const closed=f.theft.begin({birdId:'nagi'});f.setTime(Math.floor(openMinute/1440)*1440+1230);assert.equal(f.theft.commit(closed).ok,false);assert.equal(f.theft.begin({birdId:'nami'}),null);
 f.setTime(openMinute);const stale=f.theft.begin({birdId:'sora'});f.setTime(openMinute+2*1440);assert.equal(f.theft.commit(stale).ok,false);assert.equal(f.state.sakura.stock.sandwich.shelf,before-1);
});

test('depletion persists through saves and ordinary same-day updates; restocking retains its existing policy',()=>{
 const f=fixture(),capacity=stockSpec('sandwich').capacity;
 for(let i=0;i<capacity;i++)assert.equal(f.theft.commit(f.theft.begin({birdId:'shio'})).ok,true);
 assert.equal(f.state.sakura.stock.sandwich.shelf,0);assert.equal(f.theft.begin({birdId:'shio'}),null);assert.equal(webShelves(f.state,openMinute+.5),false);assert.equal(f.state.sakura.stock.sandwich.shelf,0);
 const saved=JSON.parse(JSON.stringify(f.state.sakura)),restored=restoreSakura(saved);assert.equal(restored.stock.sandwich.shelf,0);assert.equal(restored.gullVisitSerial,capacity);assert.deepEqual(restored.gullThefts,saved.gullThefts);
 const state={...f.state,sakura:restored};assert.equal(webShelves(state,openMinute+1440),true);assert.equal(state.sakura.stock.sandwich.shelf,capacity);
 const next=createGullTheft({state,getMinutes:()=>openMinute,isRunning:()=>true});assert.equal(next.commit({id:saved.gullThefts[0]}).ok,false,'a restored controller cannot replay an old pickup');
 assert.notEqual(next.begin({birdId:'shio'}).id,saved.gullThefts.at(-1),'saved attempt identities never restart');
});

test('the exact displayed sandwich body, flavour print and wrapper leave their counted slot, including the last unit',async()=>{
 installDOM();globalThis.self=globalThis;
 const room=new THREE.Group();room.position.set(-11.34,.18,-26.8);room.rotation.y=Math.PI/2;
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}}),f=fixture();display.updateStock(f.state.sakura.stock);room.updateMatrixWorld(true);
 const originals=['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper'].map(name=>room.getObjectByName(name));
 assert.ok(originals.every(Boolean),'real food, printed label and clear wrapper all exist');const capacity=stockSpec('sandwich').capacity;
 originals.forEach(mesh=>assert.equal(mesh.count,capacity,'every visible sandwich facing is counted stock'));
 const ticket=f.theft.begin({birdId:'shio'}),unit=display.stockUnit('sandwich',ticket.slot);assert.ok(unit);assert.equal(unit.children.length,3);
 const beforeBox=new THREE.Box3().setFromObject(unit,true);assert.ok(beforeBox.getSize(new THREE.Vector3()).length()>.07);
 for(let i=0;i<3;i++){
  assert.deepEqual(unit.children[i].geometry.attributes.position.array,originals[i].geometry.attributes.position.array,'the held unit is the exact food/wrapper geometry');
  assert.equal(unit.children[i].material,originals[i].material,'same actual package finish');
 }
 const from=new THREE.Color(),to=new THREE.Color();originals[0].getColorAt(ticket.slot,from);unit.children[0].getColorAt(0,to);assert.deepEqual(to.toArray(),from.toArray(),'same displayed flavour tint');
 const originalShift=originals[1].geometry.attributes.atlasShift,heldShift=unit.children[1].geometry.attributes.atlasShift;
 assert.deepEqual([heldShift.getX(0),heldShift.getY(0)],[originalShift.getX(ticket.slot),originalShift.getY(ticket.slot)],'same exact flavour print');
 assert.equal(f.theft.commit(ticket).ok,true);display.updateStock(f.state.sakura.stock);
 const matrix=new THREE.Matrix4();for(const mesh of originals){mesh.getMatrixAt(ticket.slot,matrix);assert.equal(matrix.determinant(),0,'the exact shelf unit physically disappears at debit');}
 assert.equal(display.stockUnit('sandwich',ticket.slot),null,'the removed physical slot cannot be copied again');
 for(let i=1;i<capacity;i++)assert.equal(f.theft.commit(f.theft.begin({birdId:'shio'})).ok,true);
 display.updateStock(f.state.sakura.stock);
 for(const mesh of originals)for(let slot=0;slot<mesh.count;slot++){mesh.getMatrixAt(slot,matrix);assert.equal(matrix.determinant(),0,'an empty stock count leaves no decorative sandwich behind');}
 assert.deepEqual(new THREE.Box3().setFromObject(unit,true).min.toArray(),beforeBox.min.toArray(),'removing shelf instances does not erase the actual held food');
 display.dispose();
});

test('the real display adapter requires bill contact and keeps a failed visitor’s real exit available',()=>{
 installDOM();globalThis.self=globalThis;
 const f=fixture(),scene=new THREE.Scene(),group=new THREE.Group(),room=new THREE.Group(),front=new THREE.Group(),gull=new THREE.Group();
 scene.add(group,room);group.add(front,gull);front.name=GULL_HOME.frame;room.position.set(-11.34,.18,-26.8);room.rotation.y=Math.PI/2;
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}});display.updateStock(f.state.sakura.stock);
 let bound=null,occupancy=null,visitors=[];
 const gulls={birds:[{id:'shio',root:gull}],setSakuraTheftAdapter(value){bound=value;},sakuraVisitors:()=>visitors};
 const world={group,quietLife:{gulls},shopDoors:[{group:front,amount:1}],quarters:{shutter:{open:1,setOccupancyCheck(value){occupancy=value;}}}};
 const shop={group:room,display,streetMounted:true,refreshStock(){display.updateStock(f.state.sakura.stock);},setGullVisitors(){}};
 const adapter=createGullSakuraTheft({world,scene,shop,state:f.state,getMinutes:()=>openMinute,isRunning:()=>true});assert.equal(adapter,bound);
 const before=f.state.sakura.stock.sandwich.shelf,miss=adapter.beginRaid({birdId:'shio'});assert.ok(miss,'a real aisle-facing triangle contact is found');
 const aisleNormal=new THREE.Vector3(1,0,0).transformDirection(room.matrixWorld);
 const actualHit=new THREE.Raycaster(miss.contactWorld.clone().addScaledVector(aisleNormal,.1),aisleNormal.clone().negate(),0,1).intersectObject(miss.object,true);
 assert.ok(actualHit.some(hit=>hit.point.distanceTo(miss.contactWorld)<1e-6),'contact lies on the actual aisle-facing packet triangle, not a guessed shelf height');
 assert.equal(adapter.commit(miss,miss.contactWorld.clone().add(new THREE.Vector3(.02,0,0))).ok,false);assert.equal(f.state.sakura.stock.sandwich.shelf,before,'a near miss does not take stock');
 assert.equal(adapter.access(miss).exteriorAmount,1,'a failed pickup retains its actual exit-door data');adapter.finish(miss);
 const ticket=adapter.beginRaid({birdId:'shio'}),box=new THREE.Box3().setFromObject(ticket.object,true);
 assert.equal(adapter.commit(ticket,ticket.contactWorld.clone()).ok,true);assert.equal(f.state.sakura.stock.sandwich.shelf,before-1);assert.equal(ticket.object.parent,scene);
 const after=new THREE.Box3().setFromObject(ticket.object,true);assert.ok(after.min.distanceTo(box.min)<1e-8&&after.max.distanceTo(box.max)<1e-8,'the exact unit keeps its first displayed pose at pickup');
 assert.equal(display.stockUnit('sandwich',ticket.slot),null);assert.equal(adapter.commit(ticket,ticket.contactWorld.clone()).ok,false,'duplicate pickup cannot duplicate a held package');
 visitors=[{birdId:'shio',inside:true,crossing:false,world:new THREE.Vector3(),local:new THREE.Vector3(0,.2,3.5)}];assert.equal(occupancy(),true,'an admitted gull holds the shutter clear');
 shop.streetMounted=false;room.add(gull);room.position.set(0,0,0);room.rotation.y=0;assert.equal(adapter.access(ticket).validFrame,true,'same interior frame can carry its admitted visitor');
 assert.ok(world.gullDoorTraffic()[0].distanceTo(visitors[0].local.clone().applyMatrix4(ticket.streetMatrix))<1e-8,'the outside leaves see the real frontage position through the room mapping');
 adapter.finish(ticket);display.dispose();
});

test('the stationary street renderer removes the actual counted sandwich, print and wrapper at pickup',()=>{
 installDOM();globalThis.self=globalThis;
 const scene=new THREE.Scene(),town=new THREE.Group(),room=new THREE.Group();scene.add(town);town.add(room);
 room.position.set(-11.34,.18,-26.8);room.rotation.y=Math.PI/2;
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}}),f=fixture();display.updateStock(f.state.sakura.stock);
 const parts=['Sakura sandwich goods','Sakura sandwich packaging','Sakura sandwich clear wrapper'].map(name=>room.getObjectByName(name));
 const originalBuffers=parts.map(mesh=>mesh.instanceMatrix),capacity=stockSpec('sandwich').capacity;
 const view=createTownSections({mobile:true}),camera=new THREE.PerspectiveCamera(),position=room.position.clone(),matrix=new THREE.Matrix4();
 let rendered;
 const renderer={render(){rendered=parts.map(mesh=>{
  let count=0;for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);if(matrix.determinant()!==0)count++;}
  return count;
 });}};
 const draw=()=>{view.render({renderer,scene,camera,town,position});parts.forEach((mesh,i)=>assert.equal(mesh.instanceMatrix,originalBuffers[i],'the real source buffer is restored after drawing'));return rendered;};
 try{
  assert.deepEqual(draw(),[capacity,capacity,capacity]);
  const ticket=f.theft.begin({birdId:'shio'}),unit=display.stockUnit('sandwich',ticket.slot),beforeBox=new THREE.Box3().setFromObject(unit,true);
  assert.equal(f.theft.commit(ticket).ok,true);display.updateStock(f.state.sakura.stock);
  assert.deepEqual(draw(),[capacity-1,capacity-1,capacity-1],'the same stationary view must submit no ghost food, print or wrapper');
  assert.deepEqual(new THREE.Box3().setFromObject(unit,true).min.toArray(),beforeBox.min.toArray(),'the carried real package is retained');
  for(let i=1;i<capacity;i++)assert.equal(f.theft.commit(f.theft.begin({birdId:'shio'})).ok,true);
  display.updateStock(f.state.sakura.stock);assert.deepEqual(draw(),[0,0,0],'an empty shelf also stays visibly empty in the cached street draw');
  webShelves(f.state,openMinute+1440);display.updateStock(f.state.sakura.stock);
  assert.deepEqual(draw(),[capacity,capacity,capacity],'normal next-day restocking reaches the same cached renderer');
 }finally{display.dispose();}
});
