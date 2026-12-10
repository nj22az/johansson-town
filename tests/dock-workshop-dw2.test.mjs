import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {DOCK_WORKSHOP_PLAN,dockWorkshopClashes,dockWorkshopClearZones,dockWorkshopStreetWall} from '../src/workshop/dock-workshop-plan.js';
import {dockWorkshopItems} from '../tools/dock-workshop-items.mjs';
import {installDOM} from './fixtures.mjs';
import {buildCompactShop} from '../src/world/interiors/compact-shops.js';
import {createBusinesses} from '../src/world/businesses.js';
import {DOCK_WORKSHOP,DOCK_WORKSHOP_ROOM} from '../src/world/dock-workshop-layout.js';
import {buildDockWorkshop} from '../src/world/dock-workshop.js';

/**
 * DW-2 (the owner, 10 December 2026: "The interior walls in the workshop and the sign. All needs improvements now a
 * shelf is connected to a window etc"): the room is built from one plan, and nothing stands in front of a window, in
 * the door's swing or across the name board.
 */
test('no fitting enters the window, the door swing or the name board',()=>{
 const items=dockWorkshopItems();
 assert.ok(items.length>120,'the whole room is checked: '+items.length);
 assert.deepEqual(dockWorkshopClashes(items),[]);
});

test('the safety poster hangs over the Star Port cabinet, not behind it',()=>{
 const items=dockWorkshopItems(),poster=items.find(i=>i.id==='LW-poster'),cab=items.find(i=>i.id==='Star Port cabinet');
 assert.ok(poster.min[1]>cab.max[1]+.1,'poster bottom '+poster.min[1]+' over cabinet top '+cab.max[1]);
});

test('the street wall is built round real openings and its pieces cover it exactly once',()=>{
 const {room,door,window:w}=DOCK_WORKSHOP_PLAN,pieces=dockWorkshopStreetWall();
 const area=pieces.reduce((a,[x0,x1,y0,y1])=>a+(x1-x0)*(y1-y0),0),full=(room.w+2*room.wall)*room.h;
 assert.ok(Math.abs(area-(full-door.w*door.head-w.w*(w.head-w.sill)))<1e-9,'wall area less the two openings');
 for(const [x0,x1,y0,y1] of pieces)assert.ok(x1>x0&&y1>y0);
 assert.ok(w.x-w.w/2-w.frame>door.x+door.w/2,'the window stands clear of the door');
 assert.equal(dockWorkshopClearZones().length,3);
});

test('the shell: corners meet without overlap, the window has glass, the sun stays outside',()=>{
 installDOM();
 const site={...createBusinesses().find(s=>s.id==='form3d'),...DOCK_WORKSHOP},room=new THREE.Group();
 const layout=buildCompactShop({site,room,reg(){},collider(){},action(){},exit(){}});
 try{
  room.updateMatrixWorld(true);
  const walls=[];room.traverse(o=>{if(o.isMesh&&/^(Plaster rear wall|Side wall|Street wall)$/.test(o.name))walls.push(new THREE.Box3().setFromObject(o));});
  assert.equal(walls.length,1+2+6);
  for(let i=0;i<walls.length;i++)for(let j=i+1;j<walls.length;j++){const a=walls[i].clone().intersect(walls[j]);if(!a.isEmpty()){const s=a.getSize(new THREE.Vector3());assert.ok(Math.min(s.x,s.y,s.z)<1e-6,'walls '+i+' and '+j+' overlap');}}
  assert.ok(room.getObjectByName('Window glass'),'W1 is glazed');
  assert.equal(room.getObjectByName('Street window'),undefined,'the old window box glued to the wall is gone');
  const casing=[];room.traverse(o=>{if(o.userData.shadowOnly)casing.push(o);});
  assert.equal(casing.length,5);assert.ok(casing.every(o=>o.castShadow&&o.material.colorWrite===false));
  const sign=room.getObjectByName('Sign: CHIN & TETSUO ELECTRICAL'),map=sign.material[4].map.image;
  assert.ok(Math.abs(map.width/map.height-DOCK_WORKSHOP_PLAN.sign.w/DOCK_WORKSHOP_PLAN.sign.h)<.02,'the name board is lettered in its own proportions');
 }finally{layout.workshop?.dispose();layout.dispose();}
});

test('outside, the shed shows the same door and window and no shutter with nothing behind it',()=>{
 installDOM();
 const parent=new THREE.Group(),site={...DOCK_WORKSHOP,id:'form3d'};
 const shed=buildDockWorkshop({parent,site,colliders:[],register(){},enter(){}});
 assert.equal(shed.group.getObjectByName('Loading bay shutter'),undefined);
 const glass=shed.group.getObjectByName('Window glass');assert.ok(glass);
 assert.ok(Math.abs(glass.position.x-(site.x+DOCK_WORKSHOP_PLAN.window.x))<1e-9,'the window is where it is inside');
 const sign=shed.group.getObjectByName('Sign: DOCK ELECTRICAL & REPAIRS'),img=sign.material.map.image,g=sign.geometry.parameters;
 assert.ok(Math.abs(img.width/img.height-g.width/g.height)<.02,'the fascia is lettered in its own proportions');
 assert.ok(DOCK_WORKSHOP_ROOM.bounds.maxZ===DOCK_WORKSHOP_PLAN.room.d/2);
});
