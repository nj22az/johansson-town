import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {createGangwayWalker,gangwayBusy} from '../src/people/ferry-gangway.js';
import {timetableBerth} from '../src/world/ferry-timetable.js';
import {groundHeight,routeAt} from '../src/world/layout.js';

function fixture(){
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});run.parkAt('town');run.update(1/60,600,0);
 const walker=createGangwayWalker(run,{radius:.32}),walk=createFerryWalk(run),g=new THREE.Group();parent.add(g);
 return {parent,run,walker,walk,g,record:{g,route:['keep crew navigation'],routeIndex:7}};
}
function cross(f,direction){
 const {walker,walk,g,record}=f;assert.equal(walker.start(record,direction),true);
 let done=false,seen=false,sawFoot=false,peak=0,first=0;
 for(let i=0;i<1200;i++){
  const before=g.getWorldPosition(new THREE.Vector3()),step=walker.step(record,1/60),after=g.getWorldPosition(new THREE.Vector3());
  assert.equal(step.blocked,null);walk.update();const floor=walk.floorAt(after.x,after.z,after.y,.001);
  assert.ok(floor||routeAt(after.x,after.z,.32)&&Math.abs(after.y-groundHeight(after.x,after.z))<.001,'every intermediate step has a real ferry floor or actual shore exactly under its soles');
  assert.ok(!walk.blocked(after.x,after.y,after.z,.32),'the full player envelope clears rails, gate and ship');
  const pace=Math.hypot(after.x-before.x,after.z-before.z)*60;peak=Math.max(peak,pace);if(i===0)first=pace;
  assert.ok(pace<=1.10001,'no shore-to-deck cut or unbounded frame');seen||=floor?.floor.part==='gangway';sawFoot||=after.distanceTo(new THREE.Vector3(...walker.access().foot))<.02;
  if(pace>.001){const face=g.getWorldDirection(new THREE.Vector3()).multiplyScalar(-1),travel=after.clone().sub(before);face.y=0;travel.y=0;assert.ok(face.angleTo(travel)<.081,'every travelling step faces forward along its route');}
  if(step.done){done=true;break;}
 }
 assert.ok(done&&seen&&sawFoot,'the person visibly crosses the actual gangway and its physical foot');assert.ok(first<peak*.2,'the walk starts gently');
 assert.deepEqual(record.route,['keep crew navigation']);assert.equal(record.routeIndex,7);
 assert.equal(gangwayBusy(f.run),false,'arrival releases the departure hold');
 assert.equal(g.userData.groundSample,undefined,'the floor sampler releases only at the fully clear endpoint');
 const end=new THREE.Vector3(...walker.access()[direction==='board'?'deck':'shore']);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(end)<.001);
}

test('the same supported gangway walk boards and alights a radius .32 person, including a ship-parented actor',()=>{
 const f=fixture();f.g.position.set(...f.walker.access().foot);cross(f,'board');
 f.run.ferry.attach(f.g);cross(f,'alight');
});
test('a person already on the gangway walks to the selected nearer safe end without returning to its start',()=>{
 for(const direction of ['board','alight']){
  const f=fixture(),a=f.walker.access(),at=new THREE.Vector3(...a.foot).lerp(new THREE.Vector3(...a.head),.45);f.g.position.copy(at);
  const to=new THREE.Vector3(...a[direction==='board'?'head':'foot']);
  f.g.rotation.y=Math.atan2(-(to.x-at.x),-(to.z-at.z));
  assert.equal(f.walker.start(f.record,direction),true);const before=f.g.position.clone();f.walker.step(f.record,.1);
  assert.ok(f.g.position.distanceTo(to)<before.distanceTo(to),'first step heads toward the selected end');
  f.walker.cancel(f.record);assert.equal(gangwayBusy(f.run),false);
 }
});
test('the actual gangway approach turns gently at both ends before a forward stride',()=>{
 const f=fixture(),access=f.walker.access(),foot=new THREE.Vector3(...access.foot),head=new THREE.Vector3(...access.head);
 f.g.position.copy(foot);const heading=Math.atan2(-(head.x-foot.x),-(head.z-foot.z));f.g.rotation.y=heading-Math.PI/2;
 assert.equal(f.walker.start(f.record,'board'),true);const changes=[];let moving=false;
 for(let frame=0;frame<240;frame++){
  const before=f.g.getWorldQuaternion(new THREE.Quaternion()),step=f.walker.step(f.record,1/60),after=f.g.getWorldQuaternion(new THREE.Quaternion());
  assert.equal(step.blocked,null);changes.push(before.angleTo(after));
  assert.ok(changes.at(-1)<=3/60+1e-6,'the actual body turn never exceeds the everyday3rad/s cap');
  if(step.speed>.001){moving=true;break;}
 }
 assert.ok(moving,'turning completes and the supported walk starts');
 const active=changes.filter(v=>v>1e-6),peak=Math.max(...active);
 assert.ok(active.length>20,'a quarter turn is visibly timed, not cut to its next direction');
 assert.ok(active[0]<peak*.2&&active.at(-1)<peak*.2,'the real pose leaves and reaches its heading with flat endpoint spacing');
 f.walker.cancel(f.record);
});
test('closed access and distant actors cannot start, and opposing crossings wait without changing position',()=>{
 const f=fixture(),a=f.walker.access();f.g.position.set(...a.foot);const other={g:new THREE.Group()};f.parent.add(other.g);other.g.position.set(...a.deck);
 assert.equal(f.walker.start(f.record,'board'),true);const at=other.g.position.clone();
 assert.equal(f.walker.start(other,'alight'),false);assert.deepEqual(other.g.position.toArray(),at.toArray());
 assert.equal(gangwayBusy(f.run),true);f.walker.cancel(f.record);
 f.g.position.x+=10;assert.equal(f.walker.start(f.record,'board'),false);
 f.run.ferry.userData.setGangway(0);Object.defineProperty(f.run,'gangwayOut',{value:0});f.g.position.set(...a.foot);
 assert.equal(f.walker.start(f.record,'board'),false);assert.equal(gangwayBusy(f.run),false);
});
test('queue admission reserves only one foot approach, reuses released space and does not hold a sailing',()=>{
 const f=fixture(),one={g:new THREE.Group()},two={g:new THREE.Group()};
 const first=f.walker.waitingPoint(one),second=f.walker.waitingPoint(two);assert.notDeepEqual(first,second);
 assert.equal(f.walker.available(one),false,'a distant approach cannot reserve the access');one.g.position.set(...first);two.g.position.set(...second);
 assert.equal(f.walker.available(one),true);
 assert.equal(f.walker.available(two),false);assert.equal(gangwayBusy(f.run),false,'waiting ashore never delays departure');
 f.walker.cancel(one);assert.equal(f.walker.available(two),true);
 const third={g:new THREE.Group()};assert.deepEqual(f.walker.waitingPoint(third),first,'vacated physical space is reused');
 f.walker.cancel(two);f.walker.cancel(third);
});
test('a reserved shore approach prepares real foot support early and restores its prior sampler on cancel or completion',()=>{
 const f=fixture(),prior=()=>({y:0,normal:[0,1,0]}),foreign=()=>null;
 f.g.userData.groundSample=prior;f.g.position.set(...f.walker.waitingPoint(f.record));
 assert.equal(f.walker.available(f.record),true);const prepared=f.g.userData.groundSample;
 assert.notEqual(prepared,prior);assert.equal(typeof prepared.prepare,'function','anticipation can query the actual finite slope before contact');
 assert.equal(gangwayBusy(f.run),false,'an equipped shore approach does not hold the sailing');
 f.walker.cancel(f.record);assert.equal(f.g.userData.groundSample,prior,'cancelling before the plank restores the original owner');
 f.g.position.set(...f.walker.waitingPoint(f.record));assert.equal(f.walker.available(f.record),true);
 f.g.position.set(...f.walker.access().foot);assert.equal(f.walker.start(f.record,'board'),true);
 assert.equal(f.g.userData.groundSample,prepared,'the same floor source continues across approach-to-plank ownership');
 let done=false;for(let frame=0;frame<1200;frame++)if(f.walker.step(f.record,1/60).done){done=true;break;}
 assert.ok(done);assert.equal(f.g.userData.groundSample,prior,'completed traversal restores the pre-approach callback, never its own callback');
 f.g.position.set(...f.walker.waitingPoint(f.record));assert.equal(f.walker.available(f.record),true);
 f.g.userData.groundSample=foreign;f.walker.cancel(f.record);assert.equal(f.g.userData.groundSample,foreign,'cancellation cannot overwrite a newer component’s callback');
});
test('a shore-parented walker keeps exact support during live swell, including frames spent turning',()=>{
 const f=fixture(),a=f.walker.access();f.g.position.copy(new THREE.Vector3(...a.foot).lerp(new THREE.Vector3(...a.head),.45));
 assert.equal(f.walker.start(f.record,'board'),true);
 let sawTurn=false;
 for(let i=1;i<450;i++){
  f.run.update(1/60,600+i/3600,i/60);const step=f.walker.step(f.record,1/60);f.walk.update();const p=f.g.getWorldPosition(new THREE.Vector3());
  assert.equal(step.blocked,null);assert.ok(f.walk.floorAt(p.x,p.z,p.y,.001),'feet remain on the moving drawn floor');
  sawTurn||=step.speed===0;if(step.done)break;
 }
 assert.ok(sawTurn,'the fixture includes a turn before walking');assert.equal(gangwayBusy(f.run),false);
});
test('production controller-before-swell order keeps exact support and upright world heading through both parent handoffs',()=>{
 const f=fixture(),up=new THREE.Vector3(0,1,0);let sawShoreHandoff=false;
 for(const berth of ['town','airport'])for(const direction of ['board','alight']){
  assert.equal(f.run.parkAt(berth),true);f.run.update(1/60,600,0);
  f.parent.attach(f.g);f.g.position.set(...f.walker.access()[direction==='board'?'foot':'deck']);f.g.quaternion.identity();
  if(direction==='alight')f.run.ferry.attach(f.g);
  assert.equal(f.g.rotation.order,'XYZ','ordinary crew roots use XYZ decomposition');
  assert.equal(f.walker.start(f.record,direction),true);let done=false,shore=null;
  for(let frame=1;frame<1500;frame++){
   const step=f.walker.step(f.record,1/60);assert.equal(step.blocked,null);
   if(f.record.gangwayWalk?.shore){shore??=[...f.record.gangwayWalk.shore];assert.deepEqual(f.record.gangwayWalk.shore,shore,'the pier clearance destination stays fixed after leaving the physical foot');}
   // On completion the caller takes ownership of deck walking/ship parenting; this helper no longer carries it.
   if(step.done&&direction==='board'){done=true;break;}
   // This is advanceTown's actual order, not the simpler run-before-controller fixture.
   f.run.update(1/60,600+frame/3600,frame/60);f.walk.update();
   const p=f.g.getWorldPosition(new THREE.Vector3()),floor=f.walk.floorAt(p.x,p.z,p.y,.001,.32);
   assert.ok(floor||routeAt(p.x,p.z,.32)&&Math.abs(p.y-groundHeight(p.x,p.z))<.001,`${berth}/${direction}/${frame}: exact current drawn support after swell`);
   const actualUp=up.clone().applyQuaternion(f.g.getWorldQuaternion(new THREE.Quaternion()));
   assert.ok(actualUp.dot(up)>1-1e-10,`${berth}/${direction}/${frame}: no ship-parent Euler tip or upside-down shore handoff`);
   if(step.done){done=true;break;}
  }
  assert.ok(done,`${berth}/${direction}: full crossing completes`);
  if(direction==='alight'){
   assert.equal(f.g.parent,f.parent,'actual shore owns the completed alighter');assert.ok(shore);
   assert.ok(f.g.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...shore))<.001,'the final strict endpoint is the captured supported shore point, not the ship’s oscillating bearing');
   sawShoreHandoff=true;
  }
 }
 assert.ok(sawShoreHandoff);
});
test('a clock jump defers berth replacement until the visible crossing clears, then releases it normally',()=>{
 const f=fixture(),town=Array.from({length:1440},(_,i)=>i).find(m=>timetableBerth(m)==='town'),airport=Array.from({length:1440},(_,i)=>i).find(m=>timetableBerth(m)==='airport');
 f.run.keepTimetable();f.run.update(.01,town,0);f.g.position.set(...f.walker.access().foot);
 assert.equal(f.walker.start(f.record,'board'),true);assert.equal(f.run.parkAt('airport'),false,'direct berth replacement cannot steal an occupied floor');
 f.run.update(1/60,airport,1/60);assert.equal(f.run.berth,'town');
 for(let i=2;i<900&&gangwayBusy(f.run);i++){
  f.run.update(1/60,airport+i/3600,i/60);const step=f.walker.step(f.record,1/60);assert.equal(step.blocked,null);assert.equal(f.run.berth,'town');
 }
 assert.equal(gangwayBusy(f.run),false);f.run.update(1/60,airport+.3,16);assert.equal(f.run.berth,'airport','deferred timetable placement resumes without a stale hold');
});
test('a held preparation keeps the fully deployed gangway as a supported moving floor',()=>{
 const f=fixture(),a=f.walker.access();f.g.position.copy(new THREE.Vector3(...a.foot).lerp(new THREE.Vector3(...a.head),.5));
 assert.equal(f.walker.start(f.record,'board'),true);
 Object.defineProperty(f.run,'operation',{value:{stage:'held',heldFrom:'preparing'}});Object.defineProperty(f.run,'phase',{value:'preparing'});
 for(let i=1;i<=30;i++){
  f.run.update(1/60,600+i/3600,i/60);f.walk.update();assert.equal(f.walk.partOpen('gangway'),true);
  const step=f.walker.step(f.record,1/60);assert.equal(step.blocked,null);const p=f.g.getWorldPosition(new THREE.Vector3());
  assert.ok(f.walk.floorAt(p.x,p.z,p.y,.001),'a machinery hold cannot remove the still-drawn floor');
 }
 f.walker.cancel(f.record);
});
