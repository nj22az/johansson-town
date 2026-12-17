import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {standingHitsRect} from '../physics.js';
import {ROSIES_EQUIPMENT,rosiesEquipmentText} from '../src/commerce/rosies-equipment.js';
import {routeAt} from '../src/world/layout.js';
import {ROSIES_ASSET,ROSIES_SITE,ROSIES_STANDS,ROSIES_SEATS,rosiesColliders,rosiesPoint,rosiesLocal} from '../src/world/okinawa/rosies-laundry.js';

test('Rosie is the packaged R12b mobile game asset, with its packed labels and decor',()=>{
 const b=readFileSync(new URL('../assets/'+ROSIES_ASSET,import.meta.url));
 assert.equal(b.readUInt32LE(0),0x46546c67);
 assert.equal(b.length,b.readUInt32LE(8));assert.ok(b.length<9_000_000);
 const json=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)));
 assert.equal(json.asset.version,'2.0');assert.ok(json.meshes.length>40&&json.meshes.length<=60);
 for(const key of ['R12-Courtesy-Notice','Johansson-Machine-Plate-Atlas'])assert.ok(json.images.find(i=>i.name===key&&i.bufferView>=0));
 const tris=json.meshes.flatMap(m=>m.primitives).reduce((sum,p)=>sum+json.accessors[p.indices??p.attributes.POSITION].count/3,0);
 assert.ok(tris>80_000&&tris<120_000);
});
test('the street approach enters and exits at full width without opening other walls',()=>{
 const colliders=rosiesColliders();
 const hits=(x,z,r=.32,y=0)=>colliders.filter(a=>standingHitsRect(...rosiesPoint(x,z),r,y,a));
 const door=ROSIES_SITE.doorX;
 for(let z=1.3;z>-1.2;z-=.05){
  assert.ok(routeAt(...rosiesPoint(door,z),.32),'world ground at '+z);
  assert.deepEqual(hits(door,z).map(x=>x.id),[],'clear doorway at '+z);
 }
 assert.ok(hits(.16,.02).some(x=>x.id==='rosies-front-east'));
 assert.ok(hits(-1.5,.02).some(x=>x.id==='rosies-front-west'));
 assert.ok(hits(0,-7.95).some(x=>x.id==='rosies-service-wall'));
 assert.ok(hits(-1.8,-3.3).some(x=>x.id==='rosies-window-wall'));
 assert.ok(hits(-.35,-5.43).some(x=>x.id==='rosies-folding-table'));
 for(let z=-4.53;z>=-6.02;z-=.05)assert.deepEqual(hits(.57,z).map(x=>x.id),[],'continue between table and machines at '+z);
 for(const s of [...Object.values(ROSIES_STANDS),...ROSIES_SEATS])assert.deepEqual(hits(...rosiesLocal(...(s.stand||s.at))).map(x=>x.id),[]);
});

test('the equipment manual keeps Johansson model codes separate from station numbers',()=>{
 assert.deepEqual(ROSIES_EQUIPMENT.map(x=>x.sku),['JH-120','JH-T075','JH-W120','JH-D140']);
 const [iron,table,washer,dryer]=ROSIES_EQUIPMENT;
 assert.match(rosiesEquipmentText(iron),/1,200 W/);
 assert.match(rosiesEquipmentText(table),/1050 × 1125 × 750 mm/);
 assert.match(rosiesEquipmentText(washer),/Cabinet stations 01, 02, 03/);
 assert.match(rosiesEquipmentText(dryer),/14 kg per drum/);
 assert.match(rosiesEquipmentText(dryer),/actual in-game prices and cycles/);
 assert.ok(ROSIES_EQUIPMENT.every(x=>!x.stations.includes(x.sku)));
});
