import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildWarehouse,buildWarehouseShell,WAREHOUSE,WAREHOUSE_PLACE} from '../src/world/warehouse.js';
import {createTown} from '../src/world/harbour.js?snappy=1';
import {drawTownMap} from '../src/world/map.js?snappy=1';
import {routeAt} from '../src/world/layout.js?snappy=1';
import {circleHitsRect,sweepFraction} from '../physics.js?snappy=1';
import {installDOM} from './fixtures.mjs';
import {createIslandBusinesses as createBusinesses} from '../src/world/businesses.js';
import {HARBOUR_OFFICE} from '../src/world/business-layout.js';
import {WAREHOUSE_FITTINGS,WAREHOUSE_PLOT} from '../src/world/warehouse-layout.js';
import {buildFerryModel,FERRY_HULL,FERRY_RAMP} from '../src/world/ferry-model.js';
import {BERTH_X,BERTH_Z} from '../src/world/ferry-paths.js';
import {shipMotion} from '../src/world/ferry.js';
import {SEA_LEVEL} from '../src/world/ocean.js';
import {MINATO_BERTH} from '../src/world/minato-berth.js';
import {TOWN_WALK_PLOTS,plotCircuit} from '../src/world/architecture-plan.js';
import {canonicalDestination} from '../src/people/canonical-day.js';
import {TRADE_ROUND} from '../src/commerce/trade-round.js';
import {COAST_WALK} from '../src/world/island-plan.js';
test('the kit warehouse is a grounded tin shed that fits the quay plot and faces the street',()=>{
 installDOM();
 const shell=buildWarehouseShell(),bounds=new THREE.Box3().setFromObject(shell);let draws=0;
 shell.traverse(o=>{if(!o.isMesh)return;draws++;assert.ok(!o.material.map,'Painted, not photographed: '+o.name);});
 assert.ok(draws>0&&draws<12,'Batched by finish');
 assert.ok(Math.abs(bounds.min.y)<.01,'Grounded');
 assert.ok(bounds.min.x>-19&&bounds.max.x<-11,'Whole frontage is set west of the ferry approach');
 assert.ok(bounds.min.z>-45.4&&bounds.max.z<-36.4,'Roof fits the inland quay plot');
 assert.ok(bounds.max.y>5.4&&bounds.max.y<6.2,'Eave and ridge at the collider height');
});
test('warehouse and consolidated office share a reachable quay',async()=>{
 installDOM();const registered=[];
 const world=createTown({scene:new THREE.Scene(),sites:createBusinesses(),mobile:true,register:(o,label,fn)=>registered.push({o,label,fn}),onAction(){}});
 const blocked=(x,z)=>!routeAt(x,z,.32)||world.colliders.some(c=>circleHitsRect(x,z,.32,c));
 assert.equal(world.colliders.some(c=>c.x===13.7&&c.w===6.4),false,'The harbour office replaces the eastern cold store');
 assert.ok(world.group.getObjectByName('Consolidated harbour office'));assert.ok(world.colliders.some(c=>c.x===HARBOUR_OFFICE.x&&c.w===HARBOUR_OFFICE.width));
 assert.equal(world.colliders.some(c=>c.x===-13.7&&c.w===6.4),false,'Old western shed collider removed');
 const [x,,z]=WAREHOUSE_PLACE.exitPosition;
 const path=[[0,-46],[0,z],[x,z]];
 for(let i=1;i<path.length;i++)assert.equal(sweepFraction({x:path[i-1][0],z:path[i-1][1]},{x:path[i][0],z:path[i][1]},blocked),1,'Walk from main street to warehouse');
 for(let z=-49;z<=-48;z+=.2)assert.equal(world.colliders.some(c=>circleHitsRect(-18,z,.32,c)),false,'No collision intrudes into the western approach');
 assert.ok(world.colliders.some(c=>circleHitsRect(WAREHOUSE.x,WAREHOUSE.z,.32,c)),'Warehouse walls block movement');
 assert.ok(registered.find(a=>a.label==='Enter Harbour Warehouse'));
 assert.ok(world.group.getObjectByName('warehouse-street-door'));
 assert.ok(world.group.getObjectByName('warehouse-entrance'));
 const before=JSON.stringify(world.colliders);
 assert.equal(await world.warehouse.load(),true);assert.equal(world.warehouse.status,'ready');assert.equal(JSON.stringify(world.colliders),before);
 assert.ok(world.group.getObjectByName('Harbour Warehouse kit exterior'),'Built in code from the first frame');
 assert.ok(world.group.getObjectByName('warehouse-street-door'));
});

test('the complete warehouse moves with its doors, signs, light and delivery approach',()=>{
 installDOM();const labels=[],world={group:new THREE.Group(),colliders:[]};
 buildWarehouse(world,{label:(jp,en,position)=>labels.push({jp,en,position})});
 assert.deepEqual([WAREHOUSE.x,WAREHOUSE.z],[-15.2,-41]);
 assert.ok(world.colliders[0].w>=6.14&&world.colliders[0].d>=8.21,'Collision coverage grows to the real projections, never shrinks');
 assert.deepEqual(world.group.getObjectByName('warehouse-street-door').position.toArray(),WAREHOUSE_FITTINGS.streetDoor);
 assert.deepEqual(world.group.getObjectByName('warehouse-entrance').position.toArray(),WAREHOUSE_FITTINGS.entranceMarker);
 assert.deepEqual(labels.find(label=>label.en==='ENTRANCE').position,WAREHOUSE_FITTINGS.entranceLabel);
 const lamp=world.group.getObjectByName('Harbour Warehouse kit exterior').userData.lamp;
 for(const object of [world.group.getObjectByName('Harbour Warehouse kit exterior'),world.group.getObjectByName('warehouse-street-door')]){
  object.updateWorldMatrix(true,true);const point=new THREE.Vector3();
  object.traverse(mesh=>{if(!mesh.isMesh)return;const vertices=mesh.geometry.getAttribute('position');for(let i=0;i<vertices.count;i++){
   point.fromBufferAttribute(vertices,i).applyMatrix4(mesh.matrixWorld);if(point.y<=.24||point.y>2.7)continue;
   // Merged kit positions are Float32 world coordinates (a few micrometres at this quay).
   assert.ok(world.colliders.some(c=>Math.abs(point.x-c.x)<=c.w/2+1e-5&&Math.abs(point.z-c.z)<=c.d/2+1e-5&&point.y<=c.height+1e-5),`Actual wall/door vertex has collision coverage at ${point.toArray()}`);
  }});
 }
 assert.deepEqual(world.group.getObjectByName('Lamp halo').position.toArray(),[lamp.x,lamp.y,lamp.z]);
 const pool=world.group.getObjectByName('Lamp light pool');assert.equal(pool.position.x,lamp.x+1.1);assert.equal(pool.position.z,lamp.z);
 assert.deepEqual(canonicalDestination('Kōji','warehouse'),WAREHOUSE_FITTINGS.loading);
 assert.deepEqual(TRADE_ROUND.load.at,WAREHOUSE_FITTINGS.loading);
 const blocked=(x,z)=>world.colliders.some(c=>circleHitsRect(x,z,.32,c));
 for(const destination of [WAREHOUSE_PLACE.exitPosition.filter((_,i)=>i!==1),WAREHOUSE_FITTINGS.loading]){
  assert.equal(sweepFraction({x:0,z:destination[1]},{x:destination[0],z:destination[1]},blocked),1,'Street-to-working-front approach stays clear');
 }
 const plot=TOWN_WALK_PLOTS.find(plot=>plot.id==='warehouse');
 assert.deepEqual([plot.minX,plot.maxX,plot.minZ,plot.maxZ],[WAREHOUSE_PLOT.minX,WAREHOUSE_PLOT.maxX,WAREHOUSE_PLOT.minZ,WAREHOUSE_PLOT.maxZ]);
 const workshop=plotCircuit(TOWN_WALK_PLOTS.find(plot=>plot.id==='dock-workshop')),warehouse=plotCircuit(plot),sakura=plotCircuit(TOWN_WALK_PLOTS.find(plot=>plot.id==='sakura'));
 assert.equal(warehouse[0][0],workshop[1][0],'Shared western lane centreline');
 assert.equal(warehouse[2][1],sakura[0][1],'Shared north lane centreline');
 // The actual projecting corrugations, rather than a bare rectangle, must clear the full walking radius.
 assert.ok(warehouse[2][1]-(WAREHOUSE.z+WAREHOUSE.halfDepth+.03)>.95);
 // Keep the complete coastal corridor at 2.4 m, including its former diagonal
 // past the shed. The full-town architecture test also floods its connection.
 for(let i=1;i<COAST_WALK.length;i++){
  const a=COAST_WALK[i-1],b=COAST_WALK[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.1);
  for(let j=0;j<=n;j++){
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n;
   assert.equal(world.colliders.some(c=>circleHitsRect(x,z,1.2,c)),false,`Full coastal corridor misses actual shed projections at ${x},${z}`);
  }
 }
});

test('the moved footing clears the drawn H1 ramp throughout raising and lowering',t=>{
 installDOM();const world={group:new THREE.Group(),colliders:[]};buildWarehouse(world);
 const footing=new THREE.Box3().setFromObject(world.group.getObjectByName('Warehouse concrete footing'),true);
 const ferry=buildFerryModel({shadows:false}),ramp=ferry.userData.ramp,landing=MINATO_BERTH.landing;
 const slope=Math.asin((SEA_LEVEL+FERRY_HULL.origin+FERRY_HULL.freeboard-landing.top-.05)/FERRY_RAMP.leaf);
 const distance=b=>Math.hypot(Math.max(0,footing.min.x-b.max.x,b.min.x-footing.max.x),Math.max(0,footing.min.z-b.max.z,b.min.z-footing.max.z));
 let minimum=Infinity,north=-Infinity,west=Infinity;
 ferry.rotation.order='YXZ';
 for(const time of [0,4,8,12,18,24]){
  const motion=shipMotion(BERTH_X,BERTH_Z,time,0);ferry.position.set(BERTH_X,motion.y,BERTH_Z);ferry.rotation.set(motion.pitch,0,motion.roll);
  for(let i=0;i<=100;i++){
   ferry.userData.setRamp(i/100,slope);ferry.updateMatrixWorld(true);const bounds=new THREE.Box3().setFromObject(ramp,true);
   minimum=Math.min(minimum,distance(bounds));north=Math.max(north,bounds.max.z);west=Math.min(west,bounds.min.x);
  }
  ferry.userData.restRamp(landing.top);minimum=Math.min(minimum,distance(new THREE.Box3().setFromObject(ramp,true)));
 }
 assert.ok(minimum>=1.6,`Full moving ramp keeps 1.6 m clear of actual footing: ${minimum.toFixed(3)} m`);
 // The north part of the actual landing is narrower under the flap. Even its full-width
 // rectangular envelope is clear of the footing, rather than running beneath it.
 const fixed=new THREE.Box3(new THREE.Vector3(landing.minX,landing.top-landing.thickness,landing.minZ),new THREE.Vector3(landing.maxX,landing.top,landing.maxZ));
 assert.ok(distance(fixed)>1,'Footing stands more than a metre clear of the complete fixed landing envelope');
 t.diagnostic(`Drawn ramp sweep: west ${west.toFixed(3)}, north ${north.toFixed(3)}; minimum footing clearance ${minimum.toFixed(3)} m; fixed landing envelope ${distance(fixed).toFixed(3)} m`);
});
test('the full live World moves both old-town warehouse signs with the shed',async()=>{
 installDOM();globalThis.self=globalThis;
 // The base harbour/buildWarehouse fixture omits dressOldTown: build the live
 // World so an independently authored fascia cannot remain at the old plot.
 const {createTown:createWorld}=await import('../src/world/town.js');
 const world=createWorld({scene:new THREE.Scene(),sites:createBusinesses(),mobile:false,shadows:false,
  register(){},enter(){},onAction(){},getPlayerPosition:()=>new THREE.Vector3()});
 world.group.updateMatrixWorld(true);
 const signs=[['warehouse sign',WAREHOUSE_FITTINGS.fasciaSign,[3.58,4.55,-1.7],[3.8,.9,.06]],
  ['warehouse co-op sign',WAREHOUSE_FITTINGS.cooperativeSign,[3.12,2,1.2],[.6,.9,.02]]];
 for(const [name,placement,relative,size] of signs){
  const sign=world.group.getObjectByName(name);assert.ok(sign,`Active old-town ${name} exists`);
  const position=sign.getWorldPosition(new THREE.Vector3());
  for(let i=0;i<3;i++)assert.ok(Math.abs(position.getComponent(i)-placement[i])<1e-9,`${name} follows the shared placement`);
  assert.ok(Math.abs(position.x-WAREHOUSE.x-relative[0])<1e-9,`${name} keeps its established frontage projection`);
  assert.equal(position.y,relative[1]);
  assert.ok(Math.abs(position.z-WAREHOUSE.z-relative[2])<1e-9,`${name} keeps its established position along the wall`);
  assert.deepEqual([sign.geometry.parameters.width,sign.geometry.parameters.height,sign.geometry.parameters.depth],size,'Sign dimensions retained');
  const normal=new THREE.Vector3(0,0,1).transformDirection(sign.matrixWorld);assert.ok(normal.x>1-1e-9,'Sign still faces Main Street');
 }
 const supports=world.group.getObjectByName('warehouse fascia supports'),mounts=world.group.getObjectByName('warehouse co-op sign mounts');
 assert.ok(supports&&mounts,'Both signs have physical fittings');
 const front=WAREHOUSE.x+WAREHOUSE.halfWidth,fasciaBack=WAREHOUSE_FITTINGS.fasciaSign[0]-.03,shell=world.group.getObjectByName('Harbour Warehouse kit exterior');
 const cast=(object,x,y,z,direction)=>new THREE.Raycaster(new THREE.Vector3(x,y,z),new THREE.Vector3(direction,0,0),0,1).intersectObject(object,true)[0];
 for(const z of WAREHOUSE_FITTINGS.fasciaSupportZ){
  const contact=cast(supports,fasciaBack+.02,4.7,z,-1);assert.ok(contact,'Actual bracket upright is drawn behind fascia');
  assert.ok(Math.abs(contact.point.x-fasciaBack)<1e-5,'Upright touches actual fascia back face');
  const wall=cast(shell,front+.1,4.04,z,-1),plate=cast(supports,front-.1,4.04,z,1);
  assert.ok(wall&&plate,'Actual tin rib and bracket wall plate are drawn');
  assert.ok(Math.abs(wall.point.x-plate.point.x)<1e-5,'Bracket plate bears on actual wall rib');
 }
 const [cx,cy,cz]=WAREHOUSE_FITTINGS.cooperativeSign,cooperativeBack=cx-.01;
 assert.ok(cooperativeBack-(front+.03)>=.01-1e-9,'Enamel back clears rib tops by 10 mm');
 for(const dy of [-.34,.34])for(const dz of [-.21,.21]){
  const contact=cast(mounts,cooperativeBack+.02,cy+dy,cz+dz,-1);assert.ok(contact,'Actual enamel mounting stud is drawn');
  assert.ok(Math.abs(contact.point.x-cooperativeBack)<1e-5,'Stud touches actual enamel back face');
 }
});
test('the warehouse shell is immediately ready; visitor map names the landmark',async()=>{
 installDOM();const world={group:new THREE.Group(),colliders:[]};const state=buildWarehouse(world);
 assert.equal(state.status,'ready');assert.ok(world.group.getObjectByName('Harbour Warehouse kit exterior'));
 assert.ok(world.colliders.some(c=>circleHitsRect(WAREHOUSE.x,WAREHOUSE.z,.32,c)));
 const labels=[],ctx=document.createElement('canvas').getContext('2d');ctx.fillText=t=>labels.push(t);
 drawTownMap(ctx,680,640,{landmarks:[WAREHOUSE_PLACE]});
 assert.ok(labels.some(t=>t.includes('Harbour Warehouse')));
});

test('J-Coffee banner fits the blank quay end without covering the working doors',async()=>{
 installDOM();
 const {J_COFFEE_BANNER:S}=await import('../src/world/j-coffee-advertising.js');
 const world={group:new THREE.Group(),colliders:[]};buildWarehouse(world);
 const group=world.group.getObjectByName('J-Coffee warehouse wall banner');
 const print=group.getObjectByName('J-Coffee · A little island time');
 assert.equal(print.geometry.parameters.width/print.geometry.parameters.height,3);
 assert.equal(print.material.toneMapped,false);
 assert.equal(print.material.map.colorSpace,THREE.SRGBColorSpace);
 const bounds=new THREE.Box3().setFromObject(group);
 assert.ok(bounds.min.x>WAREHOUSE.x-3.07&&bounds.max.x<WAREHOUSE.x+3.07,'Fits the end wall');
 assert.ok(bounds.min.y>1&&bounds.max.y<4.2,'Clears the plinth and eave');
 assert.ok(bounds.max.z<WAREHOUSE.z-WAREHOUSE.halfDepth-.03,'Clear of the corrugations');
 assert.ok(bounds.min.z>WAREHOUSE.z-WAREHOUSE.halfDepth-.15,'Wall-mounted, not in the ferry lane');
 assert.equal(S.position[0],WAREHOUSE.x);
 const {readFile}=await import('node:fs/promises');
 const bytes=await readFile(new URL('../assets/'+S.file,import.meta.url));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');assert.ok(bytes.length<200000);
});
