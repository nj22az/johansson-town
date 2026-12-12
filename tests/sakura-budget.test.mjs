import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildSakuraInterior} from '../src/world/interiors/sakura-interior.js';

// The detail pass (October 2026) fills Sakura's shelves with flavours and its corners
// with fittings. It may only spend so much: before it began the shop built 783 draws
// and 255k triangles. Full shelves are instanced flavours, so they cost triangles,
// not draws; everything new is merged or instanced. The faithful source displays
// retain 124,972 painted triangles: reduced scan UVs visibly fractured both props.
// Fully loaded measurement is 435,172 triangles, leaving <15k headroom at450k.
// owned-display-lod.test exercises real async loaded geometry, not just this fixture.
const MOST_DRAWS=783+30,MOST_TRIANGLES=450000;

test('the shop interior keeps within its draw and triangle budget',async()=>{
 installDOM();
 const room=new THREE.Group(),display=buildSakuraInterior({room,reg(){},action(){},exit(){}});
 await display.ready?.();
 let draws=0,triangles=0;
 room.traverse(o=>{
  if(!o.isMesh||!o.visible)return;
  draws+=Array.isArray(o.material)?o.material.length:1;
  const g=o.geometry,t=(g.index?g.index.count:g.attributes.position.count)/3;
  triangles+=t*(o.isInstancedMesh?o.count:1);
 });
 assert.ok(draws<=MOST_DRAWS,`${draws} draws, budget ${MOST_DRAWS}`);
 assert.ok(triangles<=MOST_TRIANGLES,`${Math.round(triangles)} triangles, budget ${MOST_TRIANGLES}`);
});

test('every board shows its line in more than one flavour, and the extra facings are never stock',async()=>{
 installDOM();
 const room=new THREE.Group(),display=buildSakuraInterior({room,reg(){},action(){},exit(){}});
 const chips=room.getObjectByName('Sakura chips packaging');
 const shifts=new Set();for(let i=0;i<chips.count;i++)shifts.add(chips.geometry.attributes.atlasShift.getX(i).toFixed(4));
 assert.ok(shifts.size>=3,'Crisps stand in several flavours');
 // Selling out a line empties only its stock slots; the display facings stay.
 const stock=Object.fromEntries([...room.children].filter(o=>o.isInstancedMesh&&/ goods$/.test(o.name)).map(o=>[o.name.replace(/^Sakura | goods$/g,''),{shelf:0}]));
 display.updateStock(stock);
 const goods=room.getObjectByName('Sakura chips goods'),m=new THREE.Matrix4(),p=new THREE.Vector3();
 let shown=0;for(let i=0;i<goods.count;i++){goods.getMatrixAt(i,m);p.setFromMatrixScale(m);if(p.x>0)shown++;}
 assert.ok(shown>0&&shown===goods.count-24,'Only the 24 stocked crisps go when they sell out');
});

test('the delivery door has a clear trolley route and incoming cartons rest on timber',async()=>{
 installDOM();
 const room=new THREE.Group(),shop=buildSakuraInterior({room,reg(){},action(){},exit(){}});
 await shop.ready();
 for(const r of shop.layout.colliders){
  assert.ok(Math.abs(r.x-3.65)>=r.w/2+.32||r.z-r.d/2>=-4.1||r.z+r.d/2<=-6.57,'blocked by '+JSON.stringify(r));
 }
 const cases=room.children.filter(o=>o.isGroup&&Math.abs(o.position.z+6.1)<.16&&o.position.x>=0&&o.position.x<=1.2);
 assert.equal(cases.length,6);
 for(const c of cases)assert.ok(Math.abs(new THREE.Box3().setFromObject(c).min.y-.129)<.001);
 shop.dispose();
});

test('cold case tickets stay on the shelves and sliding doors clear one another',async()=>{
 installDOM();
 const {SAKURA_SHELVES}=await import('../src/world/interiors/sakura-layout.js');
 const room=new THREE.Group(),shop=buildSakuraInterior({room,reg(){},action(){},exit(){}});
 await shop.ready();
 const fridge=shop.refrigerator;
 const tickets=shop.advertising.labels.filter(l=>l.price&&SAKURA_SHELVES[l.id]?.fridge!=null);
 const shelves=Object.values(SAKURA_SHELVES).filter(s=>s.fridge!=null);
 assert.equal(tickets.length,shelves.reduce((n,s)=>n+s.levels.length,0));
 for(const amount of [0,.5,1]){
  const doors=fridge.doors.map(({door},i)=>{
   fridge.hold(i,amount);
   return new THREE.Box3().setFromObject(door);
  });
  for(const [i,d] of doors.entries()){
   assert.ok(doors.slice(i+1).every(other=>!d.intersectsBox(other)));
   for(const {position:[,,z]} of tickets)assert.ok(z<d.min.z&&z> -3.227);
  }
 }
 shop.dispose();
});
