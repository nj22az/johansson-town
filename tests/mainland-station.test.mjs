import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {STATION_PLAN,STATION_DEPARTURES,mainlandTrainAt,buildMainlandStation,stationSignRaster} from '../src/world/mainland-station.js';

test('coastal service has a stable first and last departure, eased track movement and safe stationary door motion',()=>{
 assert.deepEqual([STATION_DEPARTURES[0],STATION_DEPARTURES.at(-1)],[440,1220]);
 assert.equal(mainlandTrainAt(0).visible,false);
 assert.equal(mainlandTrainAt(427).phase,'between trains');
 assert.equal(mainlandTrainAt(428).phase,'approaching');
 assert.ok(mainlandTrainAt(429.2).x>mainlandTrainAt(429.1).x);
 assert.deepEqual([mainlandTrainAt(430).doors,mainlandTrainAt(433).doors,mainlandTrainAt(435).doors,mainlandTrainAt(440).doors,mainlandTrainAt(441).doors],[0,0,1,0,0]);
 assert.equal(mainlandTrainAt(435).x,0);
 assert.ok(mainlandTrainAt(442).x>0);
 assert.equal(mainlandTrainAt(1226).departure,null);
});

test('public breezeway and waiting room routes lead to physical guarded platform',()=>{
 const colliders=[],registered=new Map(),parent=new THREE.Group(),origin=[30,.9,-900];
 const station=buildMainlandStation({parent,origin,colliders,register:(o,l,a)=>registered.set(a.id,{o,l,a})});
 const blocks=(x,z,r=.22)=>colliders.some(c=>Math.abs(c.x-origin[0]-x)<c.w/2+r&&Math.abs(c.z-origin[2]-z)<c.d/2+r&&c.minY<origin[1]+1.5&&c.minY+c.height>origin[1]);
 for(let z=26.5;z<38.3;z+=.18)assert.equal(blocks(0,z),false,'clear breezeway at '+z);
 for(let x=0;x>-8;x-=.15)assert.equal(blocks(x,33),false,'waiting hall doorway at '+x);
 assert.equal(blocks(0,STATION_PLAN.gate[1]),true);
 assert.equal(blocks(0,STATION_PLAN.platformEdge),true);
 assert.equal(registered.size,6);
 for(const id of ['station-ticket','station-board','station-gate','station-seat','station-train','station-line-map']){
  const {o}=registered.get(id);assert.ok(o.userData.reach>=1.5);
 }
 station.dispose();assert.equal(parent.children.length,0);assert.equal(colliders.length,0);
});

test('ticket interaction charges only on explicit purchase and opens gate physically only after validation',()=>{
 const colliders=[];const s=buildMainlandStation({colliders});
 let account=200;
 const opts={minutes:435,spend:n=>{if(account<n)return false;account-=n;return true;}};
 assert.match(s.interact('station-board',opts).text,/07:20.+Inlet Mouth/);
 assert.equal(account,200);
 assert.equal(s.interact('station-gate',opts).actions.length,0);
 assert.match(s.interact('station-ticket',{...opts,spend:()=>false}).actions[0][1]().title,/Not enough/);
 assert.equal(s.snapshot().purchased,false);
 s.interact('station-ticket',opts).actions[0][1]();
 assert.equal(account,20);
 assert.equal(s.interact('station-ticket',opts).actions.length,0);
 s.interact('station-gate',opts).actions[0][1]();
 s.update(.2,opts);assert.equal(s.snapshot().gateOpen,false);
 s.update(1,opts);assert.equal(s.snapshot().gateOpen,true);
 assert.match(s.interact('station-train',opts).title,/motor coach/);
 assert.equal(colliders.find(c=>c.id.endsWith('track edge guard')).w,36);
 assert.match(s.interact('station-board',{...opts,minutes:1300}).text,/^Tomorrow:/);
 s.dispose();
});

test('after saving, the same issued ticket and gate authorization survive a new station instance',()=>{
 const state={};let saves=0,charges=0;
 const options={minutes:436,spend:()=>{charges++;return true;},save:()=>{saves++;}};
 const first=buildMainlandStation({state});
 first.interact('station-ticket',options).actions[0][1]();
 first.interact('station-gate',options).actions[0][1]();
 first.dispose();
 const reloaded=buildMainlandStation({state});
 assert.equal(reloaded.snapshot().gateOpen,true);
 assert.match(reloaded.interact('station-ticket',options).title,/Ticket in hand/);
 assert.equal(reloaded.interact('station-ticket',options).actions.length,0);
 assert.equal(saves,2);assert.equal(charges,1);
 reloaded.dispose();
});

test('the station name, wayfinding and departure panels keep square texels',()=>{
 for(const [w,h] of [[4.54,.70],[2.46,.65],[1.11,.61],[3.64,.72]]){
  const raster=stationSignRaster(w,h);
  assert.ok(Math.abs(raster.width-raster.height*w/h)<=.5);
 }
});

test('browser-material pass creates all five paint maps and readable service graphics',()=>{
 const original=globalThis.document,labels=[];
 const gradient={addColorStop(){}};
 const ctx=new Proxy({measureText:s=>({width:s.length*25}), fillText:s=>labels.push(s), createRadialGradient:()=>gradient},
  {get(target,key){return target[key]??(()=>{});}});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const s=buildMainlandStation({shadows:true});
  const maps=new Map(), graphics=new Set(), roof=[];
  s.group.traverse(o=>{if(o.material?.map?.name)maps.set(o.material.map.name,o.material);graphics.add(o.name);
   if(o.name==='Standing-seam aluminium shell')roof.push(o);});
  assert.ok(roof.length>=3&&roof.every(o=>o.castShadow),'main canopies cast real shadows');
  assert.equal(maps.get('Shiosaki plaster paint')?.userData.worldTextureScale,2.5);
  assert.equal(maps.get('Shiosaki glass paint')?.userData.worldTextureScale,undefined,'glass preserves its authored reflection coordinates');
  for(const kind of ['glass','timber','plaster','aggregate','roof'])assert.ok(maps.has('Shiosaki '+kind+' paint'));
  for(const name of ['Coastal Line printed timetable','Physical coastal route map','Concourse platform direction'])
   assert.ok(graphics.has(name));
  for(const label of ['07:20','20:20','North Cape','YOU ARE HERE'])assert.ok(labels.includes(label));
  s.dispose();
 }finally{if(original===undefined)delete globalThis.document;else globalThis.document=original;}
});
