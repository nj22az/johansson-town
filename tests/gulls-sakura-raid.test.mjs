import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildGulls} from '../src/world/gulls.js';
import {GULL_HOME} from '../src/world/gull-home-layout.js';
import {buildSakuraInterior} from '../src/world/interiors/sakura-interior.js';
import {buildSakuraShell} from '../src/world/interiors/sakura-shell.js';
import {createGullSakuraTheft} from '../src/people/gull-sakura-theft.js';
import {restoreSakura} from '../src/commerce/sakura-economy.js';
import {webShelves} from '../src/commerce/shop-stock.js';
import {sakuraOpenAt} from '../src/commerce/sakura-rota.js';
import {installDOM} from './fixtures.mjs';
import {analyse,THRESHOLDS,JOINTS,EFFECTORS} from '../tools/animation-audit.mjs';
import {createSeagullLens} from '../src/input/seagull-camera.js';

// Feed actual 60Hz gull points into the unchanged published audit. Its 'head'
// effector slot is used separately for the visible head centre and the bill;
// other humanoid effectors remain still and no humanoid overlap claim is made.
function peckPrinciples(rows,key){
 const pre=30,tail=30,n=pre+rows.length+tail,rec={move:'SakuraGullPeck',body:'actual Shio '+key,register:'comedy',fps:60,n,start:pre,end:pre+rows.length-1,held:false,measure:{k:1,H:.3},joints:{},eff:{},scale:{body:new Float64Array(n).fill(1)},squashY:new Float64Array(n)};
 for(const name of JOINTS){const q=new Float64Array(n*4);for(let i=0;i<n;i++)q[i*4+3]=1;rec.joints[name]=q;}
 for(const name of EFFECTORS)rec.eff[name]=new Float64Array(n*3);
 for(let i=0;i<n;i++){const row=rows[Math.max(0,Math.min(rows.length-1,i-pre))];row[key].toArray(rec.eff.head,i*3);row.headQ.toArray(rec.joints.head,i*4);}
 return analyse(rec).checks;
}
function rawPeckArcs(rows,key){
 const near=t=>rows.reduce((a,b)=>Math.abs(b.t-t)<Math.abs(a.t-t)?b:a),stroke=(from,to,start,end)=>{const A=near(start)[key],B=near(end)[key],delta=B.clone().sub(A),chord=delta.length(),axis=delta.clone().normalize();let deviation=0;for(const row of rows.filter(r=>r.t>=from&&r.t<=to)){const v=row[key].clone().sub(A);deviation=Math.max(deviation,v.addScaledVector(axis,-v.dot(axis)).length());}return {chord,deviation,ratio:deviation/chord};};
 return {main:stroke(.5,1.7,.475,1.9),recovery:stroke(2.15,3.5,2.05,3.5)};
}

function fixture({available=true}={}){
 const group=new THREE.Group(),scene=new THREE.Group();scene.add(group);const shop=new THREE.Group();group.add(shop);shop.position.set(-11.34,.18,-26.8);shop.rotation.y=Math.PI/2;shop.updateWorldMatrix(true,true);
 const streetMatrix=shop.matrixWorld.clone(),gulls=buildGulls({group}),bird=gulls.birds[0],local=new THREE.Vector3(-6.39,1.51,.43),contactWorld=local.clone().applyMatrix4(streetMatrix),food=new THREE.Mesh(new THREE.BoxGeometry(.12,.12,.05),new THREE.MeshBasicMaterial());
 food.position.copy(new THREE.Vector3(local.x-.06,local.y,local.z).applyMatrix4(streetMatrix));food.quaternion.copy(shop.quaternion);food.updateMatrixWorld(true);
 const ticket={id:'test-theft-1',birdId:'shio',slot:23,shopGroup:shop,contactLocal:local,contactWorld,shelfY:1.44,streetMatrix,object:food,pickupPocket:new THREE.Vector3(-5.38,0,.43),pickupRadius:.8};
 const calls={begin:0,commit:0,finish:0,contact:null,outcome:null};let doors=0,streetMounted=true,shutter=1,open=true,pickupClear=true;
 gulls.setSakuraTheftAdapter({beginRaid({birdId}){if(birdId!=='shio')return null;calls.begin++;return ticket;},access(){shop.updateWorldMatrix(true,false);return {open,validFrame:true,streetMounted,exteriorAmount:doors,interiorAmount:doors,shutter,pickupClear};},commit(claim,at){calls.commit++;calls.contact=at.clone();assert.equal(claim,ticket);assert.ok(at.distanceTo(local.clone().applyMatrix4(shop.matrixWorld))<=.004,'the actual bill must reach the exact package');if(!available||!open)return {ok:false};scene.add(food);return {ok:true,object:food};},finish(claim,result){calls.finish++;calls.outcome=result;}});
 bird.elapsed=bird.life.phases.find(p=>p.id==='street-walk').to-1/120;gulls.update(0,720);let time=0;
 const step=(dt=1/60)=>{time+=dt;gulls.update(time,720);};
 return {group,scene,shop,streetMatrix,gulls,bird,ticket,food,calls,step,get time(){return time;},set doors(value){doors=value;},set streetMounted(value){streetMounted=value;},set shutter(value){shutter=value;},set open(value){open=value;},set pickupClear(value){pickupClear=value;}};
}

function actualStockFixture(count=24){
 installDOM();globalThis.self=globalThis;
 const scene=new THREE.Scene(),group=new THREE.Group(),frame=new THREE.Group(),room=new THREE.Group();scene.add(group,room);group.add(frame);frame.name=GULL_HOME.frame;frame.position.set(-7.45,0,-26.8);frame.rotation.y=Math.PI/2;
 room.position.set(-11.34,.18,-26.8);room.rotation.y=Math.PI/2;
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}}),minutes=Array.from({length:14},(_,day)=>day*1440+600).find(sakuraOpenAt),state={minutes,yen:1200,inventory:[],sakura:restoreSakura()};webShelves(state,minutes);state.sakura.stock.sandwich.shelf=count;display.updateStock(state.sakura.stock);display.frontDoor.set(.65);
 const gulls=buildGulls({group}),world={group,quietLife:{gulls},shopDoors:[{group:frame,amount:.65}],quarters:{shutter:{open:1,setOccupancyCheck(){}}}},shop={group:room,display,streetMounted:true,refreshStock(){display.updateStock(state.sakura.stock);},setGullVisitors(){}};
 let saved=0,time=0;const adapter=createGullSakuraTheft({world,scene,shop,state,getMinutes:()=>minutes,isRunning:()=>true,save(){saved++;}});
 const step=(dt=1/60)=>{time+=dt;gulls.update(time,minutes);};
 gulls.update(0,minutes);return {scene,group,frame,room,display,minutes,state,gulls,world,shop,adapter,step,get saved(){return saved;},get time(){return time;}};
}

test('one continuous real bird waits for doors, takes one exact unit and drops it before returning',t=>{
 const f=fixture(),uuid=f.bird.root.uuid,card=f.bird.drawn.card.uuid;
 const snapshot=()=>({position:f.bird.root.getWorldPosition(new THREE.Vector3()),quaternion:f.bird.root.getWorldQuaternion(new THREE.Quaternion()),wings:f.bird.wings.map(w=>({inner:w.inner.quaternion.clone(),outer:w.outer.quaternion.clone()}))});
 let previous=snapshot(),maxTravel=0,maxTurn=0,maxWing=0;
 const step=()=>{f.step();const now=snapshot(),travel=now.position.distanceTo(previous.position),turn=now.quaternion.angleTo(previous.quaternion);maxTravel=Math.max(maxTravel,travel);maxTurn=Math.max(maxTurn,turn);
  assert.ok(travel<.12,`${f.bird.state.id}: actual root moved ${travel}m in one60Hz frame`);assert.ok(turn<.12,`${f.bird.state.id}: actual heading turned ${turn}rad in one frame`);
  now.wings.forEach((w,i)=>{for(const name of ['inner','outer']){const delta=w[name].angleTo(previous.wings[i][name]);maxWing=Math.max(maxWing,delta);assert.ok(delta<.15,`${f.bird.state.id}: ${name} wing moved ${delta}rad in one frame`);}});previous=now;};
 step();assert.equal(f.calls.begin,1);
 for(let i=0;i<600&&f.bird.state.id!=='sakura-wait';i++)step();assert.equal(f.bird.state.id,'sakura-wait');
 const at=f.bird.root.getWorldPosition(new THREE.Vector3());for(let i=0;i<60;i++)step();assert.ok(f.bird.root.getWorldPosition(new THREE.Vector3()).distanceTo(at)<1e-8);assert.equal(f.calls.commit,0);
 f.doors=1;let visited=false,held=false,finished=false;
 for(let i=0;i<60*130;i++){step();visited||=f.bird.observed.insideShop;held||=f.bird.observed.heldSandwich;
  if(f.calls.commit){const count=f.calls.commit;for(let j=0;j<3;j++)f.gulls.update(f.time,720);assert.equal(f.calls.commit,count,'repeated/nonadvancing time cannot repeat the contact event');}
  if(f.calls.finish){finished=true;break;}}
 assert.ok(visited&&held&&finished,'the same bird enters, carries the unit and finishes');assert.equal(f.calls.commit,1);assert.equal(f.calls.finish,1);assert.equal(f.calls.outcome.outcome,'dropped');
 assert.equal(f.bird.root.uuid,uuid);assert.equal(f.bird.drawn.card.uuid,card);assert.equal(f.bird.root.parent,f.group);assert.equal(f.food.parent,f.group,'the exact package stays on the roof');
 const bounds=new THREE.Box3().setFromObject(f.food);assert.ok(Math.abs(bounds.min.y-6.99)<.001,'dropped package rests on Sakura’s roof');
 f.food.traverse(o=>assert.equal(o.layers.mask,1,'package is never duplicated into the bird’s private pixel render'));
 t.diagnostic(JSON.stringify({maxTravel,maxTurn,maxWing,method:'Actual world root quaternion/position and inner/outer wing quaternions at60Hz through the complete shop/drop/return excursion'}));
});

test('a real blocked shutter denies entry and admitted visitors wait for safe egress after closure',()=>{
 const f=fixture();f.doors=1;f.shutter=0;f.step();for(let i=0;i<60*6&&f.bird.state.id!=='sakura-wait';i++)f.step();assert.equal(f.bird.state.id,'sakura-wait');
 const at=f.bird.root.getWorldPosition(new THREE.Vector3());for(let i=0;i<60*2;i++)f.step();assert.equal(f.bird.observed.insideShop,false);assert.ok(f.bird.root.getWorldPosition(new THREE.Vector3()).distanceTo(at)<1e-8);assert.equal(f.calls.commit,0,'open glass leaves cannot admit a gull through the closed metal shutter');
 f.shutter=.65;for(let i=0;i<60*6&&f.bird.state.id!=='sakura-aisle';i++)f.step();assert.equal(f.bird.observed.insideShop,true);assert.equal(f.bird.state.id,'sakura-aisle','finish the admitted crossing before testing a later blocked exit');
 f.open=false;f.shutter=0;for(let i=0;i<60*50&&f.bird.state.id!=='sakura-exit-wait';i++)f.step();assert.equal(f.bird.state.id,'sakura-exit-wait');const local=f.bird.root.position.clone();for(let i=0;i<60;i++)f.step();assert.ok(f.bird.root.position.distanceTo(local)<1e-8,'an admitted gull waits on the real inside floor while the actual path is blocked');
 f.shutter=.65;for(let i=0;i<60*60&&!f.calls.finish;i++)f.step();assert.equal(f.calls.finish,1);assert.equal(f.calls.outcome.outcome,'empty');assert.equal(f.bird.root.parent,f.group,'after closure, an admitted visitor can leave through the actually held-open path');
});

test('a lost stock race exits empty with no stuck doorway or duplicate attempt',()=>{
 const f=fixture({available:false});f.doors=1;f.step();
 for(let i=0;i<60*130&&!f.calls.finish;i++)f.step();
 assert.equal(f.calls.commit,1);assert.equal(f.calls.finish,1);assert.equal(f.calls.outcome.outcome,'empty');assert.equal(f.bird.root.parent,f.group);assert.equal(f.bird.observed.heldSandwich,false);
});

test('the powered high wait is bounded, clears continuously and reserves only the actual low pickup',()=>{
 for(const release of [true,false]){
  const f=fixture(),shell=buildSakuraShell();f.shop.add(shell);f.doors=1;f.pickupClear=false;
  const triangles=[];f.shop.updateWorldMatrix(true,true);shell.traverse(o=>{if(!o.isMesh||/^sakura-floor/.test(o.name))return;const g=o.geometry,p=g.attributes.position,index=g.index,m=new THREE.Matrix4().copy(f.shop.matrixWorld).invert().multiply(o.matrixWorld);
   for(let i=0;i<(index?.count??p.count);i+=3){const points=[0,1,2].map(j=>new THREE.Vector3().fromBufferAttribute(p,index?index.getX(i+j):i+j).applyMatrix4(m));triangles.push({name:o.name,triangle:new THREE.Triangle(...points),bounds:new THREE.Box3().setFromPoints(points)});}
  });
  const snapshot=()=>({at:f.bird.root.getWorldPosition(new THREE.Vector3()),q:f.bird.root.getWorldQuaternion(new THREE.Quaternion()),wings:f.bird.wings.flatMap(w=>[w.inner.quaternion.clone(),w.outer.quaternion.clone()])});
  let previous=snapshot(),waitStart=null,waitFrames=0,flutter=0,reservedAfterContact=false;
  const box=new THREE.Box3(),inverse=new THREE.Matrix4(),eye=new THREE.Vector3(),near=new THREE.Vector3();
  for(let i=0;i<60*145&&!f.calls.finish;i++){
   f.step();const now=snapshot();assert.ok(now.at.distanceTo(previous.at)<.12,'wait entry/release/timeout preserves actual body continuity');assert.ok(now.q.angleTo(previous.q)<.12,'the empty timeout turns smoothly into the same exit curve');
   now.wings.forEach((q,j)=>{const delta=q.angleTo(previous.wings[j]);assert.ok(delta<.15,`${f.bird.state.id}: wait wing discontinuity ${delta}`);if(f.bird.state.id==='sakura-pocket-wait')flutter+=delta;});previous=now;
   const visitor=f.gulls.sakuraVisitors().find(v=>v.birdId==='shio');
   if(visitor?.inside){assert.equal(visitor.pickupPocket,f.ticket.pickupPocket,'the real display approach is shared, never replaced');assert.equal(visitor.pickupRadius,.8);assert.equal(visitor.reserving,['sakura-shelf','sakura-peck','sakura-retreat'].includes(f.bird.state.id));}
   if(f.calls.commit&&visitor?.reserving)reservedAfterContact=true;
   if(f.bird.state.id!=='sakura-pocket-wait')continue;
   waitFrames++;waitStart??=f.time;assert.equal(f.bird.state.kind,'flight');assert.equal(f.bird.shadow.visible,false);assert.ok(f.bird.legs.every(leg=>!leg.foot.userData.planted));assert.equal(visitor.reserving,false,'a high wait leaves the customer aisle available');assert.equal(f.calls.commit,0);
   f.shop.updateWorldMatrix(true,true);inverse.copy(f.shop.matrixWorld).invert();box.setFromObject(f.bird.root).applyMatrix4(inverse).expandByScalar(-.0001);eye.copy(f.bird.observed.eye).applyMatrix4(inverse);
   for(const solid of triangles){if(box.intersectsBox(solid.bounds))assert.ok(!box.intersectsTriangle(solid.triangle),'actual high-wait body clears '+solid.name);solid.triangle.closestPointToPoint(eye,near);assert.ok(eye.distanceTo(near)>.025,'actual high-wait eye clears fittings');}
   if(release&&f.time-waitStart>=2.137)f.pickupClear=true;
   assert.ok(f.time-waitStart<8.02,'occupied pickup has a bounded eight-second decision');
  }
  assert.ok(waitFrames>120&&flutter>.5,'the same airborne bird powers its wings through a real wait');assert.equal(f.calls.finish,1);assert.equal(f.calls.commit,release?1:0);assert.equal(f.calls.outcome.outcome,release?'dropped':'empty');assert.equal(reservedAfterContact,release,'a carried package keeps its working pocket until retreat');assert.equal(f.gulls.sakuraVisitors().length,0,'no pocket reservation leaks after the trip');
 }
});

test('the actual gull follows the persistent shop during room reparenting and waits for an aligned exit',()=>{
 const f=fixture();f.doors=1;f.step();for(let i=0;i<60*30&&!f.bird.observed.insideShop;i++)f.step();
 assert.equal(f.bird.observed.insideShop,true);assert.equal(f.bird.root.parent,f.shop);assert.equal(f.bird.drawn.card.parent,f.shop);
 f.scene.attach(f.shop);f.shop.position.set(0,0,0);f.shop.rotation.set(0,0,0);f.streetMounted=false;f.shop.updateWorldMatrix(true,true);
 for(let i=0;i<60*50&&f.bird.state.id!=='sakura-exit-wait';i++)f.step();
 assert.equal(f.bird.state.id,'sakura-exit-wait');const local=f.bird.root.position.clone();for(let i=0;i<30;i++)f.step();assert.ok(f.bird.root.position.distanceTo(local)<1e-8,'supported local wait while Nils owns the shop room');
 const visitor=f.gulls.sakuraVisitors().find(v=>v.birdId==='shio');assert.ok(visitor?.inside);assert.ok(visitor.world.distanceTo(f.bird.root.getWorldPosition(new THREE.Vector3()))<1e-8);assert.ok(visitor.exteriorWorld.distanceTo(visitor.local.clone().applyMatrix4(f.streetMatrix))<1e-8);
 f.group.add(f.shop);f.streetMatrix.decompose(f.shop.position,f.shop.quaternion,f.shop.scale);f.streetMounted=true;f.shop.updateWorldMatrix(true,true);
 for(let i=0;i<60*90&&!f.calls.finish;i++)f.step();assert.equal(f.calls.finish,1);assert.equal(f.bird.root.parent,f.group);assert.equal(f.bird.observed.insideShop,false);
});

test('the actual gull performance reaches the real counted sandwich and depletes its saved stock once',()=>{
 installDOM();globalThis.self=globalThis;
 const scene=new THREE.Scene(),group=new THREE.Group(),frame=new THREE.Group(),room=new THREE.Group();scene.add(group,room);group.add(frame);frame.name=GULL_HOME.frame;frame.position.set(-7.45,0,-26.8);frame.rotation.y=Math.PI/2;
 room.position.set(-11.34,.18,-26.8);room.rotation.y=Math.PI/2;
 const display=buildSakuraInterior({room,reg(){},action(){},exit(){}}),minutes=Array.from({length:14},(_,day)=>day*1440+600).find(sakuraOpenAt),state={minutes,yen:1200,inventory:[],sakura:restoreSakura()};webShelves(state,minutes);display.updateStock(state.sakura.stock);display.frontDoor.set(1);
 const gulls=buildGulls({group}),world={group,quietLife:{gulls},shopDoors:[{group:frame,amount:1}],quarters:{shutter:{open:1,setOccupancyCheck(){}}}},shop={group:room,display,streetMounted:true,refreshStock(){display.updateStock(state.sakura.stock);},setGullVisitors(){}};
 let saved=0;createGullSakuraTheft({world,scene,shop,state,getMinutes:()=>minutes,isRunning:()=>true,save(){saved++;}});
 const bird=gulls.birds[0],before=state.sakura.stock.sandwich.shelf;bird.elapsed=bird.life.phases.find(p=>p.id==='street-walk').to-1/120;gulls.update(0,minutes);let seenInside=false,carried=false,began=false,finished=false;
 for(let f=1;f<60*130;f++){gulls.update(f/60,minutes);began||=!!bird.raid;seenInside||=bird.observed.insideShop;carried||=bird.observed.heldSandwich;if(began&&!bird.raid){finished=true;break;}}
 assert.ok(seenInside&&carried&&finished,'actual package geometry is reached through the real performance');assert.equal(state.sakura.stock.sandwich.shelf,before-1);assert.equal(state.sakura.gullThefts.length,1);assert.equal(state.inventory.length,0);assert.equal(state.yen,1200);assert.ok(saved>0);
 const matrix=new THREE.Matrix4();room.getObjectByName('Sakura sandwich goods').getMatrixAt(before-1,matrix);assert.equal(matrix.determinant(),0,'the exact source stock instance disappears');
 const dropped=group.children.filter(o=>o.userData.gullTheftId);assert.equal(dropped.length,1,'one extracted real package remains beside the nest');assert.equal(dropped[0].children.length,3,'body, flavour print and clear wrapper stay together');assert.equal(bird.root.parent,group);display.dispose();
});

test('every counted sandwich position has clear actual geometry and prepared curved head and bill strokes',t=>{
 let sampled=0,heldSamples=0,maxNeckReach=0,minimumLensClearanceBound=.075;const principleResults=[],lensSamples={10:0,20:0,60:0};
 for(let count=1;count<=24;count++){
 const f=actualStockFixture(count),bird=f.gulls.birds[0],shell=buildSakuraShell();f.room.add(shell);for(const other of f.gulls.birds)other.elapsed=-10000;bird.elapsed=bird.life.phases.find(p=>p.id==='street-walk').to-1/120;
 // The builder merges its actual coloured triangles by fitting name. Inspect
 // those triangles, not the coarse walking collider that encloses the open case.
 const triangles=[],v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
 f.room.updateWorldMatrix(true,true);for(const source of [shell,f.display.frontDoor.group])source.traverse(o=>{if(!o.isMesh||/^sakura-floor/.test(o.name))return;
  const g=o.geometry,p=g.attributes.position,indices=g.index,m=new THREE.Matrix4().copy(f.room.matrixWorld).invert().multiply(o.matrixWorld);
  for(let i=0;i<(indices?.count??p.count);i+=3){for(let j=0;j<3;j++)v[j].fromBufferAttribute(p,indices?indices.getX(i+j):i+j).applyMatrix4(m);
   const triangle=new THREE.Triangle(...v.map(point=>point.clone())),bounds=new THREE.Box3().setFromPoints(v);triangles.push({name:o.name,triangle,bounds,lensBounds:bounds.clone().expandByScalar(.075)});
  }
 });
 const birdMeshes=[];bird.root.traverse(o=>{if(o.isMesh){o.geometry.computeBoundingBox();birdMeshes.push(o);}});
 const inverse=new THREE.Matrix4(),matrix=new THREE.Matrix4(),envelope=new THREE.Box3(),box=new THREE.Box3(),heldBox=new THREE.Box3(),eye=new THREE.Vector3(),nearest=new THREE.Vector3(),peckRows=[],headMesh=bird.head.getObjectByName('Gull head');headMesh.geometry.computeBoundingBox();const headCentre=headMesh.geometry.boundingBox.getCenter(new THREE.Vector3());let flutterFrames=0,insideFrames=0;
 const lenses=[10,20,60].map(hz=>({hz,lens:createSeagullLens(),camera:new THREE.PerspectiveCamera(60,1.6,.025,250)}));for(const view of lenses)view.lens.apply(view.camera,bird.observed,0);
 const lensPoint=new THREE.Vector3(),lensNear=new THREE.Vector3();let townTicks=0;
 const advance=dt=>{for(let tick=0;tick<Math.round(dt*60);tick++){f.step(1/60);townTicks++;f.room.updateWorldMatrix(true,false);inverse.copy(f.room.matrixWorld).invert();for(const view of lenses){if(townTicks%(60/view.hz))continue;view.lens.apply(view.camera,bird.observed,1/view.hz);lensPoint.copy(view.camera.position).applyMatrix4(inverse);lensSamples[view.hz]++;for(const solid of triangles){if(!solid.lensBounds.containsPoint(lensPoint))continue;solid.triangle.closestPointToPoint(lensPoint,lensNear);const distance=lensPoint.distanceTo(lensNear);minimumLensClearanceBound=Math.min(minimumLensClearanceBound,distance);assert.ok(distance>.025,`slot${count-1} ${bird.state.id} townTick${townTicks}: actual${view.hz}Hz lens enters25mm of ${solid.name}, distance${distance} point${JSON.stringify(lensPoint.toArray())}`);}}}};
 advance(1/60);let began=false,finished=false;for(let i=0;i<20*130;i++){advance(bird.state.id==='sakura-peck'?1/60:1/20);began||=!!bird.raid;if(began&&!bird.raid){finished=true;break;}if(!bird.observed.insideShop)continue;insideFrames++;
  f.room.updateWorldMatrix(true,true);inverse.copy(f.room.matrixWorld).invert();envelope.setFromObject(bird.root).applyMatrix4(inverse).expandByScalar(.025);assert.equal(bird.eye,bird.eyes[1],'the camera and trajectory use the same actual visible right eye');assert.ok(bird.observed.eye.distanceTo(bird.eyes[1].getWorldPosition(new THREE.Vector3()))<1e-10,'actual shelf gaze, neck reach and shop frame preserve the visible-eye observation point');eye.copy(bird.observed.eye).applyMatrix4(inverse);
  const held=bird.raid?.held?bird.raid.object:null;if(held){heldBox.setFromObject(held,true).applyMatrix4(inverse).expandByScalar(-.0001);envelope.union(heldBox);heldSamples++;}
  sampled++;maxNeckReach=Math.max(maxNeckReach,bird.state.headReach||0);
  if(bird.state.id==='sakura-peck'){flutterFrames++;assert.equal(bird.state.kind,'flight');assert.equal(bird.shadow.visible,false);assert.ok(bird.legs.every(leg=>!leg.foot.userData.planted),'the open aisle is not an invented shelf support');assert.ok(Math.abs(bird.neck.scale.x*bird.neck.scale.y*bird.neck.scale.z-.034*.034*.065)<1e-10,'neck extension preserves its volume');
   const head=headMesh.localToWorld(headCentre.clone()),bill=bird.bill.getWorldPosition(new THREE.Vector3());peckRows.push({t:bird.state.phase*4,head,bill,headQ:bird.head.quaternion.clone(),eyeLook:bird.state.eyeLook,eyes:bird.eyes.map(eye=>eye.position.clone())});
   assert.ok(f.room.worldToLocal(bill.clone()).x>=bird.raid.ticket.contactLocal.x-1e-5,'the curved bill never passes through the original package front before transfer');
   for(const visibleEye of bird.eyes)assert.ok(visibleEye.position.distanceTo(headCentre)<=.058+1e-6,'the actual dark eyes stay on the head surface');
  }
  for(const solid of triangles){if(!envelope.intersectsBox(solid.bounds))continue;
   for(const mesh of birdMeshes){matrix.multiplyMatrices(inverse,mesh.matrixWorld);box.copy(mesh.geometry.boundingBox).applyMatrix4(matrix).expandByScalar(-.0001);
    assert.ok(!box.intersectsTriangle(solid.triangle),`slot${count-1} ${bird.state.id} frame${i}: actual ${mesh.name} enters ${solid.name} triangle ${JSON.stringify(solid.triangle)} box${JSON.stringify({min:box.min,max:box.max})}`);
   }
   if(held&&heldBox.intersectsBox(solid.bounds))assert.ok(!heldBox.intersectsTriangle(solid.triangle),`slot${count-1} ${bird.state.id} frame${i}: exact body/print/wrapper package enters ${solid.name}`);
   solid.triangle.closestPointToPoint(eye,nearest);assert.ok(eye.distanceTo(nearest)>.025,'the actual first-person eye clears drawn fittings');
  }
 }
 assert.ok(insideFrames>300&&flutterFrames>200&&finished,'the full actual doorway/aisle/chiller/exit is sampled with peck at60Hz');assert.equal(f.state.sakura.stock.sandwich.shelf,count-1);assert.equal(f.state.sakura.gullThefts.length,1);
 for(const key of ['head','bill']){const checks=peckPrinciples(peckRows,key),rawArcs=rawPeckArcs(peckRows,key);assert.equal(checks.anticipation.result,'pass',`slot${count-1} ${key} anticipation: ${JSON.stringify(checks.anticipation)}`);assert.ok(['pass','n/a'].includes(checks.arcs.result),`slot${count-1} ${key} arcs: ${JSON.stringify(checks.arcs)}`);for(const [stroke,arc]of Object.entries(rawArcs))assert.ok(arc.ratio>=THRESHOLDS.arcBands.comedy[0]&&arc.ratio<=THRESHOLDS.arcBands.comedy[1],`slot${count-1} ${key} full ${stroke} arc ${arc.ratio}, including short visible paths below the audit travel floor`);principleResults.push({slot:count-1,effector:key,anticipation:checks.anticipation,arcs:checks.arcs,rawArcs});}
 const firstHead=peckRows[0].head,eyeFirst=peckRows.find(row=>row.eyeLook>1e-5),headFirst=peckRows.find(row=>row.head.distanceTo(firstHead)>1e-7);assert.ok(headFirst.t-eyeFirst.t>=6/60-1e-6&&headFirst.t-eyeFirst.t<=10/60+1e-6,'real eyes lead the actual visible head by6–10 game frames');
 assert.ok(bird.eyes.every(eye=>Math.abs(eye.position.y-.025)<1e-12&&Math.abs(eye.position.z-.095)<1e-12),'non-peck eyes return to their original surface positions');f.display.dispose();
 }
 assert.ok(heldSamples>24*100,'every exact real package is followed through extraction and the aisle');
 t.diagnostic(JSON.stringify({cases:24,sampled,heldSamples,maxNeckReach,minimumDoorOpening:.65,eyeClearance:.025,lensSamples,minimumLensClearanceBound,method:'Actual60Hz town/controller ticks; same drawn shell/door triangles and real createSeagullLens output at60Hz/20Hz/10Hz camera cadence, including the actual game100ms maximum frame step. Bird/package geometry sampled20Hz, peck/head/bill60Hz. Distances beyond75mm triangle bounds have that conservative lower bound; unchanged25mm lens/eye limit and published anticipation/arcs audit.',thresholds:{anticipation:THRESHOLDS.anticipationRatio,depth:THRESHOLDS.anticipationDepthMin,arcs:THRESHOLDS.arcBands.comedy},principleResults}));
});

test('four actual unopened nest reserves bound repeated theft without extra stock debits or hidden deletion',()=>{
 const f=actualStockFixture(),initial=f.state.sakura.stock.sandwich.shelf;
 for(let i=0;i<10*1800&&f.gulls.birds.some(b=>!b.nestReserve);i++)f.step(.1);
 assert.ok(f.gulls.birds.every(b=>b.nestReserve?.parent===f.group),'each gull completes one real package trip');
 const reserves=f.gulls.birds.map(b=>b.nestReserve),ids=reserves.map(o=>o.uuid),shelf=f.state.sakura.stock.sandwich.shelf;
 assert.equal(shelf,initial-4);assert.equal(f.state.sakura.gullThefts.length,4);assert.equal(new Set(ids).size,4);
 for(let i=0;i<10*(2*Math.max(...f.gulls.birds.map(b=>b.life.duration))+121);i++)f.step(.1);
 assert.equal(f.state.sakura.stock.sandwich.shelf,shelf);assert.equal(f.state.sakura.gullThefts.length,4);assert.equal(f.group.children.filter(o=>o.userData.gullTheftId).length,4);
 assert.deepEqual(f.gulls.birds.map(b=>b.nestReserve.uuid),ids);assert.ok(reserves.every(o=>o.parent===f.group&&o.visible),'the same observed real packages remain');assert.ok(f.gulls.birds.every(b=>b.cycle>=2),'normal harbour life continues through repeated cycles');f.display.dispose();
});
