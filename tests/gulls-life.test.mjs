import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {GULLS,buildGulls} from '../src/world/gulls.js';
import {GULL_HOME} from '../src/world/gull-home-layout.js';
import {GULL_LIFE} from '../src/world/gull-life.js';
import {SAKURA_UPPER_ROOF} from '../src/world/sakura-roof-layout.js';
import {createTown} from '../src/world/town.js';
import {createIslandBusinesses} from '../src/world/businesses.js';
import {installDOM} from './fixtures.mjs';
import {createSeagullLens} from '../src/input/seagull-camera.js';
import {PORT_BUILDING} from '../src/world/port-building.js';

const angle=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
let town;
function actualTown(){if(!town){installDOM();town=createTown({scene:new THREE.Scene(),sites:createIslandBusinesses(),mobile:true,shadows:false,register(){},enter(){},onAction(){}});}return town;}

// Actual static drawn triangles, including instance transforms. Small geometry
// blocks are a broad phase only; candidate distances use the original world
// triangles. Never confuse the town's walking colliders with these surfaces.
function drawnTownLensQuery(world){
 const excluded=new Set(world.people.map(person=>person.g)),topology=new WeakMap(),records=[],point=new THREE.Vector3(),instance=new THREE.Matrix4();let triangles=0,triangleQueries=0;
 world.group.updateWorldMatrix(true,true);world.group.traverse(mesh=>{
  if(!mesh.isMesh||mesh.isSkinnedMesh||!mesh.geometry?.attributes?.position||!(mesh.layers.mask&1))return;
  for(let parent=mesh;parent;parent=parent.parent)if(!parent.visible||excluded.has(parent)||parent.userData.dynamicProp||parent.userData.gullId||parent.userData.gullFood)return;
  // Raw Gerstner grids are not their rendered surface: see the retained
  // displaced-water diagnostic. This oracle covers static solid triangles.
  if(mesh.material?.uniforms?.uWaveAmp&&mesh.material.uniforms.uWaveDir)return;
  const geometry=mesh.geometry,position=geometry.attributes.position,index=geometry.index;
  let blocks=topology.get(geometry);if(!blocks){blocks=[];const start=geometry.drawRange.start,total=Math.min(index?.count??position.count,start+geometry.drawRange.count);
   for(let first=start;first<total;first+=128*3){const end=Math.min(total,first+128*3),box=new THREE.Box3();for(let i=first;i<end;i++)box.expandByPoint(point.fromBufferAttribute(position,index?index.getX(i):i));blocks.push({first,end,box});}topology.set(geometry,blocks);
  }
  for(let i=0;i<(mesh.isInstancedMesh?mesh.count:1);i++){const matrix=mesh.matrixWorld.clone();if(mesh.isInstancedMesh){mesh.getMatrixAt(i,instance);if(Math.abs(instance.determinant())<1e-12)continue;matrix.multiply(instance);}geometry.computeBoundingBox();const bounds=geometry.boundingBox.clone().applyMatrix4(matrix),parts=blocks.map(block=>({...block,bounds:block.box.clone().applyMatrix4(matrix)}));records.push({name:mesh.name,geometry,index,position,matrix,bounds,blocks:parts});triangles+=blocks.reduce((n,b)=>n+(b.end-b.first)/3,0);}
 });
 const v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],triangle=new THREE.Triangle(),near=new THREE.Vector3();
 return {records:records.length,triangles,get triangleQueries(){return triangleQueries;},distance(at){let bound=.075;for(const mesh of records){if(mesh.bounds.distanceToPoint(at)>.075)continue;for(const block of mesh.blocks){if(block.bounds.distanceToPoint(at)>.075)continue;for(let i=block.first;i+2<block.end;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(mesh.position,mesh.index?mesh.index.getX(i+k):i+k).applyMatrix4(mesh.matrix);triangle.set(...v);triangle.closestPointToPoint(at,near);const d=at.distanceTo(near);triangleQueries++;bound=Math.min(bound,d);assert.ok(d>.025,`actual lens is within25mm of drawn town ${mesh.name}: ${d}m at${JSON.stringify(at.toArray())}`);}}}return bound;}};
}
test('actual Sakura and office roof triangles support the nest and every whole gull foot',()=>{
 const world=actualTown();
 const frame=world.group.getObjectByName(GULL_HOME.frame);assert.ok(frame);frame.updateWorldMatrix(true,true);
 assert.equal(SAKURA_UPPER_ROOF.slab.top,6.99,'the home is on the upper roof, not the shop slab at4.01m');
 const ray=new THREE.Raycaster(),up=new THREE.Vector3(0,1,0),down=new THREE.Vector3(0,-1,0);
 for(const [label,point]of [['nest',GULL_HOME.nest],...GULL_HOME.roosts.map((p,i)=>['roost'+i,p])]){
  const at=new THREE.Vector3(...point).applyMatrix4(frame.matrixWorld);ray.set(at.clone().addScaledVector(up,.5),down);
  world.group.updateWorldMatrix(true,true);
  const hits=ray.intersectObject(world.group,true).filter(h=>h.face&&h.face.normal.clone().transformDirection(h.object.matrixWorld).y>.9&&h.point.y<=at.y+.001);
  assert.ok(hits.length,label+' has actual upward roof triangles');assert.ok(Math.abs(hits[0].point.y-at.y)<1e-5,label+' rests on the actual top');
 }
 const gulls=world.quietLife.gulls;assert.equal(gulls.observe().id,'shio');assert.equal(gulls.observe().home,GULL_HOME.name);
 for(const bird of gulls.birds){const roost=new THREE.Vector3(...GULL_HOME.roosts[GULLS.residents.findIndex(r=>r.id===bird.id)]).applyMatrix4(frame.matrixWorld);assert.ok(bird.root.position.distanceTo(roost.addScaledVector(up,GULL_LIFE.bodyHeight))<1e-8);
  for(const leg of bird.legs){const foot=new THREE.Box3().setFromObject(leg.foot);for(const x of [foot.min.x,foot.max.x])for(const z of [foot.min.z,foot.max.z]){
   ray.set(new THREE.Vector3(x,foot.min.y+.03,z),down);const hit=ray.intersectObject(world.group,true).find(h=>h.face&&h.face.normal.clone().transformDirection(h.object.matrixWorld).y>.9&&h.point.y<=foot.min.y+.001);
   assert.ok(hit&&Math.abs(hit.point.y-foot.min.y)<1e-5,bird.name+' whole webbed foot rests on real roof/cap triangles');
  }}
 }
 // Independent static fixtures at office arrival and final rest. The standing
 // contract must agree with the drawn upper roof, not an assumed interior/rim.
 const office=world.group.getObjectByName('Minato Port Building'),rest=buildGulls({group:new THREE.Group()});
 for(const end of [false,true]){for(const bird of rest.birds){const phase=bird.life.phases.find(p=>p.id==='office');bird.elapsed=phase.from+(end?phase.duration-1/600:0);}rest.update(0,720);
  for(const bird of rest.birds)for(const leg of bird.legs){assert.equal(leg.foot.userData.planted,true);const foot=new THREE.Box3().setFromObject(leg.foot);for(const x of [foot.min.x,foot.max.x])for(const z of [foot.min.z,foot.max.z]){ray.set(new THREE.Vector3(x,foot.min.y+.03,z),down);const hit=ray.intersectObject(office,true).find(h=>h.face&&h.face.normal.clone().transformDirection(h.object.matrixWorld).y>.9&&h.point.y<=foot.min.y+.001);assert.ok(hit&&Math.abs(hit.point.y-foot.min.y)<1e-5,`${bird.name} ${end?'final':'arrival'} whole foot has real upward office-roof support`);assert.ok(Math.abs(hit.point.y-GULL_LIFE.office.top)<1e-8,'declared office support equals the actual drawn roof top');}}
 }
});

test('actual gull bodies, visible eyes and smoothed lenses clear the assembled town and drawn surfaces',t=>{
 const world=actualTown(),gulls=world.quietLife.gulls,box=new THREE.Box3(),seen=new Set(),drawn=drawnTownLensQuery(world);let samples=0,minimumLensClearanceBound=.075;
 const solids=world.colliders.filter(c=>Number.isFinite(c.x)&&Number.isFinite(c.z)&&Number.isFinite(c.w)&&Number.isFinite(c.d));
 const P=PORT_BUILDING,roofRegion=new THREE.Box3(new THREE.Vector3(P.office.minX-.061,P.ground+.3+P.upper-.001,P.office.minZ+.939),new THREE.Vector3(P.office.maxX-.439,GULL_LIFE.office.top+.001,P.office.maxZ-.539)),roofTriangles=[],meshBounds=new THREE.Box3(),partBounds=new THREE.Box3(),vertices=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()],parts=new Map();let officePartSamples=0;
 world.group.getObjectByName('Minato Port Building').traverse(mesh=>{if(!mesh.isMesh)return;const p=mesh.geometry.attributes.position,index=mesh.geometry.index;for(let i=0;i<(index?.count??p.count);i+=3){for(let k=0;k<3;k++)vertices[k].fromBufferAttribute(p,index?index.getX(i+k):i+k).applyMatrix4(mesh.matrixWorld);meshBounds.setFromPoints(vertices);if(meshBounds.intersectsBox(roofRegion))roofTriangles.push({triangle:new THREE.Triangle(...vertices.map(v=>v.clone())),bounds:meshBounds.clone()});}});assert.ok(roofTriangles.length>10,'actual drawn upper office roof triangles are inspected');
 for(const bird of gulls.birds){const meshes=[];bird.root.traverse(mesh=>{if(mesh.isMesh){mesh.geometry.computeBoundingBox();meshes.push(mesh);}});parts.set(bird,meshes);}
 const officeBody=bird=>{if(!['office-flight','office','home-flight'].includes(bird.state.id))return;meshBounds.setFromObject(bird.root);if(!meshBounds.intersectsBox(roofRegion))return;for(const mesh of parts.get(bird)){partBounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld).expandByScalar(-.0001);for(const roof of roofTriangles)if(partBounds.intersectsBox(roof.bounds))assert.ok(!partBounds.intersectsTriangle(roof.triangle),`${bird.name} ${bird.state.id} u${bird.state.phase}: actual ${mesh.name} box enters actual upper office roof triangle`);officePartSamples++;}};
 const views=gulls.birds.flatMap(bird=>[10,20,60].map(hz=>({bird,hz,lens:createSeagullLens(),camera:new THREE.PerspectiveCamera(60,1.6,.025,250)}))),lensSamples={10:0,20:0,60:0};for(const view of views)view.lens.apply(view.camera,view.bird.observed,0);
 for(let frame=0;frame<=Math.ceil((Math.max(...gulls.birds.map(b=>b.life.duration))+121)*20);frame++){
  const ticks=frame===0?[0]:[frame*3-2,frame*3-1,frame*3];for(const tick of ticks){gulls.update(tick/60,720);for(const bird of gulls.birds)officeBody(bird);for(const view of views){if(tick%(60/view.hz))continue;view.lens.apply(view.camera,view.bird.observed,tick?1/view.hz:0);const point=view.camera.position;lensSamples[view.hz]++;for(const c of solids){const lo=c.minY??0,hi=lo+(c.height??2.4),dx=Math.max(c.x-c.w/2-point.x,0,point.x-c.x-c.w/2),dy=Math.max(lo-point.y,0,point.y-hi),dz=Math.max(c.z-c.d/2-point.z,0,point.z-c.z-c.d/2);assert.ok(dx*dx+dy*dy+dz*dz>.025**2,`${view.bird.name} ${view.bird.state.id}: actual${view.hz}Hz lens enters25mm of town solid`);}minimumLensClearanceBound=Math.min(minimumLensClearanceBound,drawn.distance(point));}}
  for(const b of gulls.birds){box.setFromObject(b.root);seen.add(b.id+':'+b.state.id);const eye=b.observed.eye;assert.equal(b.eye,b.eyes[1],'one fixed actual visible right eye owns the observation point');assert.ok(eye.distanceTo(b.eyes[1].getWorldPosition(new THREE.Vector3()))<1e-10,'observed eye is the actual visible-eye world position through flight, gaze and walking');
   for(const c of solids){const lo=c.minY??0,hi=lo+(c.height??2.4),x0=c.x-c.w/2,x1=c.x+c.w/2,z0=c.z-c.d/2,z1=c.z+c.d/2;
    if(box.max.y>lo+.001&&box.min.y<hi-.001&&box.max.x>x0+.001&&box.min.x<x1-.001&&box.max.z>z0+.001&&box.min.z<z1-.001)assert.fail(`${b.name} ${b.state.id} frame${frame}: actual drawn bird envelope crosses ${JSON.stringify(c)} bounds${JSON.stringify({min:box.min.toArray(),max:box.max.toArray()})}`);
    if(eye.y>lo+.001&&eye.y<hi-.001&&eye.x>x0-.025&&eye.x<x1+.025&&eye.z>z0-.025&&eye.z<z1+.025)assert.fail(`${b.name} ${b.state.id}: actual observation eye enters a solid`);
   }samples++;
  }
 }
 for(const b of gulls.birds)for(const p of b.life.phases)assert.ok(seen.has(b.id+':'+p.id),'the whole actual route is checked for '+b.name+' '+p.id);
 t.diagnostic(JSON.stringify({samples,solids:solids.length,lensSamples,drawnStaticInstances:drawn.records,drawnStaticTriangles:drawn.triangles,actualTriangleQueries:drawn.triangleQueries,officeRoofTriangles:roofTriangles.length,officePartSamples,minimumLensClearanceBound,method:'All4 complete cycles with real60Hz controller ticks and actual createSeagullLens at10/20/60Hz cadence. Every actual bird-part box clears drawn upper office roof triangles at60Hz; existing full body/eye sampled20Hz. Lenses clear925 solids and actual visible static town triangles including instance transforms; animated people/props/private sprites excluded, Gerstner water separately reconstructed. Beyond75mm bounds is a conservative lower bound; unchanged25mm solid clearance.'}));
});

test('complete gull routes keep continuous body, heading and wing motion through every life beat',t=>{
 const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],seen=new Set(),previous=new Map(),planted=new Map();let maxTravel=0,maxTurn=0,maxWing=0,swings=0,stanceFrames=0;
 for(let f=0;f<=Math.ceil((Math.max(...gulls.birds.map(b=>b.life.duration))+121)*60);f++){
  gulls.update(f/60,720);const s=bird.state;seen.add(s.id);
  for(const b of gulls.birds){const last=previous.get(b);if(last){const d=b.root.position.distanceTo(last.position),turn=angle(b.root.rotation.y,last.yaw);maxTravel=Math.max(maxTravel,d);maxTurn=Math.max(maxTurn,turn);
    assert.ok(d<.12,`${b.name} ${b.state.id} f${f}: ${d}m body step`);assert.ok(turn<.12,`${b.name} ${b.state.id} f${f}: ${turn}rad heading step`);
    b.wings.forEach((w,i)=>{for(const [name,bone]of [['inner',w.inner],['outer',w.outer]]){const a=last.wings[i][name].angleTo(bone.quaternion);maxWing=Math.max(maxWing,a);assert.ok(a<.15,`${b.name} ${b.state.id} f${f}: ${name} wing ${a}rad`);}});
   }
   previous.set(b,{position:b.root.position.clone(),yaw:b.root.rotation.y,wings:b.wings.map(w=>({inner:w.inner.quaternion.clone(),outer:w.outer.quaternion.clone()}))});
  }
  if(s.kind==='walk'){
   const floor=s.support==='market'?GULL_LIFE.market.floor:bird.root.position.y-GULL_LIFE.bodyHeight;
   for(const leg of bird.legs){const box=new THREE.Box3().setFromObject(leg.foot);assert.ok(box.min.y>=floor-1e-5,`${s.id} f${f}: foot below real floor`);if(box.min.y>floor+.005)swings++;
    const at=leg.foot.getWorldPosition(new THREE.Vector3()),before=planted.get(leg),on=leg.foot.userData.planted;
    if(on&&before?.on&&before.id===s.id)assert.ok(at.distanceTo(before.at)<1e-7,`${s.id} f${f}: planted webbed foot slides`);
    planted.set(leg,{at,on,id:s.id});
    const ankle=leg.lower.localToWorld(new THREE.Vector3(0,-.055,0));assert.ok(ankle.distanceTo(at)<1e-5,`${s.id} f${f}: leg loses its actual rigid foot ${JSON.stringify({error:ankle.distanceTo(at),side:leg.side,target:leg.foot.position.toArray(),hip:leg.upper.position.toArray(),root:bird.root.position.toArray(),yaw:s.yaw,phase:s.phase})}`);
   }
   assert.ok(bird.legs.some(l=>l.foot.userData.planted),`${s.id} f${f}: a walking bird retains a planted supporting foot`);stanceFrames++;
  }
 }
 for(const phase of bird.life.phases)assert.ok(seen.has(phase.id),'actual cycle reaches '+phase.id);
 assert.ok(swings>60&&stanceFrames>600,'the street/market locomotion includes real alternating steps');
 t.diagnostic(JSON.stringify({duration:bird.life.duration,maxTravel,maxTurn,maxWing,stanceFrames,swings}));
});

test('each catch transfers one real food prop at the actual bill, with no layer duplication or inventory mutation',()=>{
 for(const kind of ['sea','market']){
  const group=new THREE.Group(),gulls=buildGulls({group}),bird=gulls.birds[0],phase=bird.life.phases.find(p=>p.id===(kind==='sea'?'sea-catch':'market-peck'));
  bird.elapsed=phase.from+phase.duration*.5;gulls.update(0,720);const food=kind==='sea'?bird.seaFish:bird.marketFish,contact=bird.bill.getWorldPosition(new THREE.Vector3());
  assert.equal(food.visible,true);assert.ok(food.position.distanceTo(contact)<1e-8,'same visible fish reaches the exact actual bill');
  assert.ok(contact.distanceTo(new THREE.Vector3(...bird.state.foodAt[kind]))<1e-5,kind+' fish is not teleported to a different contact');
  assert.equal(group.children.filter(o=>o===food).length,1,'one scene object before/after transfer');
  food.traverse(o=>assert.equal(o.layers.mask,1,'food draws in town only, never the private pixel layer'));
  const swallow=bird.life.phases.find(p=>p.swallow===kind);bird.elapsed=swallow.from+swallow.duration*.4;gulls.update(0,720);
  const tip=bird.bill.getWorldPosition(new THREE.Vector3());assert.ok(food.position.distanceTo(tip)>.02,'fish visibly enters the bill before it clears');
  bird.elapsed=swallow.from+swallow.duration*.6;gulls.update(0,720);assert.equal(food.visible,false,'swallow has a visible end');
 }
});

test('clock changes finish an airborne route home; observing preserves the actor and camera-neutral API',()=>{
 const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0],observed=gulls.observe(),fields=[observed.eye,observed.forward,observed.velocity,observed.card];
 const flight=bird.life.phases.find(p=>p.id==='island-flight');bird.elapsed=flight.from+10;gulls.update(0,720);const before=bird.root.position.clone();
 gulls.update(1/60,1200);assert.ok(bird.root.position.distanceTo(before)<.12,'night clock jump does not snap bird to Sakura');assert.equal(bird.nightRest,false);
 for(let f=2;f<60*(bird.life.duration+3)&&!bird.nightRest;f++)gulls.update(f/60,1200);
 assert.equal(bird.nightRest,true);assert.ok(bird.root.position.distanceTo(bird.life.home)<1e-8,'night rests at real home');
 const home=bird.root.position.clone();gulls.update(10000,1200);assert.deepEqual(bird.root.position.toArray(),home.toArray(),'large elapsed-time change cannot teleport a resting bird');
 gulls.update(10000+1/60,420);assert.equal(bird.nightRest,false);assert.ok(bird.root.position.distanceTo(home)<.001);
 assert.equal(gulls.observe(),observed);assert.deepEqual([observed.eye,observed.forward,observed.velocity,observed.card],fields,'stable API objects');assert.equal(observed.card.visible,true,'observing does not take visibility ownership');
 assert.equal(gulls.observe('missing'),null);
});

test('dawn preserves the four existing identities and staggered departures after a night at home',()=>{
 const gulls=buildGulls({group:new THREE.Group()}),ids=gulls.birds.map(b=>b.root.uuid);gulls.update(0,1200);assert.ok(gulls.birds.every(b=>b.nightRest));
 for(let f=1;f<=60*25;f++)gulls.update(f/60,420);
 assert.equal(gulls.birds[0].state.id,'island-flight','Shio has begun the morning trip');assert.ok(gulls.birds.slice(1).every(b=>b.state.id==='home'),'the other birds retain their home departure interval rather than overlapping the same flight');
 for(let f=60*25+1;f<=60*65;f++)gulls.update(f/60,420);
 assert.equal(gulls.birds[1].state.id,'island-flight','Nagi follows on a later trip');assert.ok(gulls.birds.slice(2).every(b=>b.state.id==='home'));assert.deepEqual(gulls.birds.map(b=>b.root.uuid),ids,'waking never replaces an actor');
});

test('title-to-game time origin regression holds one frame then advances, without a wing phase pop',()=>{
 const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0];bird.elapsed=bird.life.phases.find(p=>p.id==='island-flight').from+10;gulls.update(40,720);
 const elapsed=bird.elapsed,position=bird.root.position.clone(),wings=bird.wings.flatMap(w=>[w.inner.quaternion.clone(),w.outer.quaternion.clone()]);
 gulls.update(0,720);assert.equal(bird.elapsed,elapsed,'the regression call does not advance the route');assert.ok(bird.root.position.distanceTo(position)<1e-10);bird.wings.flatMap(w=>[w.inner,w.outer]).forEach((w,i)=>assert.ok(w.quaternion.angleTo(wings[i])<1e-7,'animation phase stays continuous across clock origins'));
 gulls.update(1/60,720);assert.ok(Math.abs(bird.elapsed-elapsed-1/60)<1e-10,'the first positive gameplay tick resumes immediately');const next=bird.elapsed;gulls.update(1/60,720);assert.equal(bird.elapsed,next,'same timestamp still cannot advance');
 gulls.update(-10,720);assert.equal(bird.elapsed,next,'another lower epoch starts without advancing');gulls.update(-10+1/60,720);assert.ok(Math.abs(bird.elapsed-next-1/60)<1e-10);
});

test('the first real gameplay tick can start one gull visit after a high title time',()=>{
 const gulls=buildGulls({group:new THREE.Group()}),bird=gulls.birds[0];gulls.update(45,720);gulls.update(0,720);let attempts=0;gulls.setSakuraTheftAdapter({beginRaid(){attempts++;return null;}});bird.elapsed=bird.life.phases.find(p=>p.id==='street-walk').to-.001;
 gulls.update(1/60,720);assert.equal(attempts,1,'the actual positive tick crosses the authored trigger once');gulls.update(1/60,720);assert.equal(attempts,1,'a repeated render cannot retry the claim');
});
