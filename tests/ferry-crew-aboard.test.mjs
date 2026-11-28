import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {createGangwayWalker,gangwayBusy} from '../src/people/ferry-gangway.js';
import {createNeighbours} from '../src/people/neighbours.js';
import {FERRY_WATCH,FERRY_CREW} from '../src/people/ferry-crew.js';
import {FERRY_MANNING} from '../src/world/ferry-ship.js';
import {groundHeight} from '../src/world/layout.js';
import {createHomeResidents} from '../src/people/home-residents.js';
import {residentPlan} from '../src/people/social.js';
import {activeResidentHome} from '../src/people/home-directory.js';
import {castMember} from '../src/people/cast.js';
import {buildResidentHome} from '../src/world/interiors/resident-home.js';
import {circleHitsRect} from '../physics.js';
import {installDOM} from './fixtures.mjs';
import {crewPlaces,createFerryCrewAboard,watchPhase,CREW_POSTS} from '../src/people/ferry-crew-aboard.js';

function alongside(berth='town'){
 const parent=new THREE.Group(),colliders=[];
 const run=createFerryRun({parent,colliders});run.parkAt(berth);run.update(1/60,600,0);
 const walk=createFerryWalk(run);walk.update();
 return {run,walk,parent,colliders};
}

test('every post of every phase stands on one of her floors, facing its work',()=>{
 const {run,walk}=alongside();run.ferry.updateMatrixWorld(true);
 for(const phase of Object.keys(FERRY_WATCH)){
  for(const c of crewPlaces(phase,0)){
   const p=new THREE.Vector3(...c.pos).applyMatrix4(run.ferry.matrixWorld),f=walk.floorAt(p.x,p.z,p.y,.3);
   assert.ok(f,`${phase}: ${c.name} at ${c.where} stands on a floor (${c.pos})`);
   assert.ok(Math.abs(f.y-p.y)<.3,`${phase}: ${c.name} at ${c.where} is at the floor's height`);
   assert.ok(!walk.blocked(p.x,f.y,p.z,.2),`${phase}: ${c.name} at ${c.where} is not inside a wall`);
  }
 }
 for(const [where,at] of Object.entries(CREW_POSTS)){
  const p=new THREE.Vector3(...at.pos).applyMatrix4(run.ferry.matrixWorld),f=walk.floorAt(p.x,p.z,p.y,.3);
  assert.ok(f&&!walk.blocked(p.x,f.y,p.z,.2),where+' is a usable watch or operation station');
 }
});

test('all eight declared posts are aboard by day; the established overnight residents remain aboard',()=>{
 const {run}=alongside();
 assert.equal(watchPhase(run,600),'waiting');assert.equal(watchPhase(run,23*60+30),'night');assert.equal(watchPhase(run,5*60),'night');
 assert.deepEqual(crewPlaces('waiting',600).map(c=>c.post),FERRY_MANNING.map(c=>c.post));
 assert.deepEqual(crewPlaces('night',23*60+30).map(c=>c.post).sort(),['bosun','chief']);
 for(const phase of ['waiting','arriving','crossing']){
  const places=crewPlaces(phase,700);assert.equal(places.length,8);
  for(let i=0;i<places.length;i++)for(let j=i+1;j<places.length;j++)assert.ok(new THREE.Vector3(...places[i].pos).distanceTo(new THREE.Vector3(...places[j].pos))>.4,phase+': distinct physical posts');
 }
});

test('the master keeps the same visible actor aboard and walks every part of signing off',()=>{
 const {run,walk,parent}=alongside(),attached=[],town=new THREE.Group();parent.add(town);town.visible=true;
 const crew=createFerryCrewAboard({run,characters:{attach:(g,name)=>attached.push(name)},register(){},onAction(){},townBody:name=>name==='Mr Fujita'?town:null});
 crew.update(1/60,600);
 assert.deepEqual(attached.sort(),FERRY_CREW.map(c=>c.name).filter(n=>n!=='Mr Fujita').sort(),'the existing master is never attached as a duplicate');
 assert.equal(crew.snapshot().length,8);assert.equal(town.visible,true);assert.equal(town.userData.aboardFerry,true);
 const master=crew.bodies.get('Mr Fujita');assert.equal(master.g,town);assert.equal(town.parent,run.ferry);
 const before=town.getWorldPosition(new THREE.Vector3());crew.update(.1,1410);
 assert.ok(town.getWorldPosition(new THREE.Vector3()).distanceTo(before)<=.12,'sign-off starts at the station, not the pier');
 assert.equal(town.userData.aboardFerry,true,'ownership remains aboard until the actual gangway is crossed');
 let gangwaySeen=false;
 for(let i=0;i<3000&&(master.mode!=='ashore'||crew.snapshot().some(c=>!['bosun','chief'].includes(c.post)));i++){
  const at=town.getWorldPosition(new THREE.Vector3());crew.update(.1,1410+i/600);walk.update();
  const next=town.getWorldPosition(new THREE.Vector3());assert.ok(next.distanceTo(at)<=.121,'each step is physically bounded');
  const floor=walk.floorAt(next.x,next.z,next.y,.2);gangwaySeen||=floor?.floor.part==='gangway';
  assert.equal(town.visible,true,'the person remains visible throughout the exit');
 }
 assert.equal(master.mode,'ashore');assert.ok(gangwaySeen,'the exit crosses the rendered gangway floor');
 assert.equal(town.parent,parent);assert.equal(town.userData.aboardFerry,false);assert.equal(town.userData.ferryCrewOwned,undefined);
 const clearShore=createGangwayWalker(run).access().shore;assert.ok(town.getWorldPosition(new THREE.Vector3()).distanceTo(new THREE.Vector3(...clearShore))<.15,'the last heel clears the physical plank before shore ownership resumes');
 assert.deepEqual(crew.snapshot().map(c=>c.post).sort(),['bosun','chief'],'aboard residents have reached their actual cabin doors');
});

test('the eight posts are held by the roster’s people: no job-role body, no anonymous duplicate beside a named one',()=>{
 const {run}=alongside();const attached=[];
 const crew=createFerryCrewAboard({run,characters:{attach:(g,name)=>attached.push(name)},register(){},onAction(){}});
 crew.update(1/60,600);
 const names=crew.snapshot().map(c=>c.name);
 assert.deepEqual(new Set(names),new Set(['Mr Fujita','Ryo','Johansson','Chin','Ms Uezu','Ren','Aya','Jun']));
 assert.equal(new Set(names).size,8,'one body per post');
 for(const old of ['Chief officer','Deck hand','Purser','Cook-steward','Bus driver','Mr Higa Jr'])assert.ok(!attached.includes(old),old+' has no body aboard');
 for(const c of crew.snapshot())assert.equal(crew.bodies.get(c.name).text.includes(c.name),true,c.name+'’s prompt names them');
});

test('the bosun’s relief sleeps at home: the crew cabin is the signed-on bosun’s at night',()=>{
 const {run}=alongside();
 const crew=createFerryCrewAboard({run,characters:{attach(){}},register(){},onAction(){}});
 crew.update(1/60,23*60+30);assert.deepEqual(crew.snapshot().map(c=>c.name).sort(),['Johansson','Ms Uezu']);
 const reliefNight=createFerryCrewAboard({run,characters:{attach(){}},register(){},onAction(){}});
 reliefNight.update(1/60,7*1440+23*60+30);assert.deepEqual(reliefNight.snapshot().map(c=>c.name),['Johansson'],'Kōji is at home outside his watch, never seeded into a cabin');
 const reliefDay=createFerryCrewAboard({run,characters:{attach(){}},register(){},onAction(){}});
 reliefDay.update(1/60,7*1440+600);assert.equal(reliefDay.snapshot().find(c=>c.post==='bosun').name,'Kōji','and holds the post by day on his week');
});

test('Johansson as player is never duplicated: Erik keeps the day watch while he is ashore and returns ashore at night',()=>{
 const {run,parent}=alongside(),shore=new THREE.Group();parent.add(shore);
 const crew=createFerryCrewAboard({run,playerIdentity:()=> 'Johansson',townBody:name=>name==='Erik'?shore:null,characters:{attach(){}},register(){},onAction(){}});
 crew.update(1/60,600);
 assert.equal(crew.snapshot().length,8);assert.ok(!crew.snapshot().some(p=>p.name==='Johansson'));
 const relief=crew.snapshot().find(p=>p.post==='chief');assert.equal(relief.name,'Erik');assert.equal(shore.userData.aboardFerry,true);
 assert.match(crew.bodies.get('Erik').text,/Erik Turner/,'the prompt tells his own biography');
 const at=shore.getWorldPosition(new THREE.Vector3());crew.update(.1,1410);
 assert.ok(shore.getWorldPosition(new THREE.Vector3()).distanceTo(at)<=.12);assert.equal(shore.userData.aboardFerry,true);
 for(let i=0;i<3000&&shore.userData.ferryCrewOwned;i++)crew.update(.1,1410+i/600);
 assert.equal(shore.userData.aboardFerry,false);assert.equal(shore.parent,parent);assert.equal(crew.bodies.get('Erik').g,shore);
});

for(const [name,post,week] of [['Chin','oiler',0],['Erik','chief',0],['Kōji','bosun',7]]){
 test(name+' signs on by walking the supported gangway with the original shore actor',()=>{
  const {run,parent,walk,colliders}=alongside(),g=new THREE.Group(),gangway=createGangwayWalker(run);
  const foot=gangway.access().foot;parent.add(g);g.userData.name=name;
  const x=foot[0]+1.5,z=foot[2]-.7;g.position.set(x,groundHeight(x,z),z);
  const attach=[];const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,
   playerIdentity:()=> 'Johansson',townBody:n=>n===name?g:null,characters:{attach:(_g,n)=>{attach.push(n);return null;}},register(){},onAction(){}});
  crew.update(.1,week*1440+364.8);
  const original=g.getWorldPosition(new THREE.Vector3());let crossed=false,sawApproach=false,sawDeck=false;
  for(let i=0;i<4200;i++){
   const minute=week*1440+365+i/600,before=g.getWorldPosition(new THREE.Vector3());
   crew.update(.1,minute);walk.update();
   const after=g.getWorldPosition(new THREE.Vector3());assert.ok(after.distanceTo(before)<=.121,name+' has no position cut');
   const b=crew.bodies.get(name);if(!b)continue;
   assert.equal(b.g,g,'the ship uses the original shore actor');assert.equal(g.visible,true);
   sawApproach||=b.mode==='approaching';sawDeck||=b.mode==='aboard';
   const on=walk.floorAt(after.x,after.z,after.y,.2);crossed||=on?.floor.part==='gangway';
   if(b.mode==='boarding'){
    assert.ok(on,'feet are supported while crossing the access');
    assert.equal(walk.blocked(after.x,after.y,after.z,.32),false,'the full adult transfer envelope clears rails, doors and vehicles');
   }
   if(b.mode==='aboard'&&b.state==='at station')break;
  }
  const b=crew.bodies.get(name);assert.ok(sawApproach&&crossed&&sawDeck,'shore approach, gangway and ship route are all observed');
  assert.equal(b.post,post);assert.equal(b.mode,'aboard');assert.equal(b.state,'at station');assert.equal(g.parent,run.ferry);
  assert.equal(g.userData.aboardFerry,true);assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(original)>2);
  assert.ok(!attach.includes(name),'no second model was attached for '+name);
 });
}

test('closed access leaves shore-based crew ashore without acknowledging a station',()=>{
 const {run,parent,colliders}=alongside('airport'),g=new THREE.Group();parent.add(g);g.userData.name='Chin';g.position.set(1,.1,-42);
 const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,townBody:n=>n==='Chin'?g:null,characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,364.8);const before=g.getWorldPosition(new THREE.Vector3());
 for(let i=0;i<100;i++)crew.update(.1,365+i/600);
 const b=crew.bodies.get('Chin');assert.equal(b.mode,'ashore');assert.equal(g.parent,parent);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(before)<1e-9);assert.equal(g.userData.aboardFerry,undefined);
 assert.equal(crew.snapshot().some(c=>c.name==='Chin'),false,'an absent motorman cannot be reported aboard');
});

test('the weekly bosun change walks the incoming shore actor aboard instead of seeding a new record at station',()=>{
 const {run,parent,colliders,walk}=alongside(),gangway=createGangwayWalker(run),foot=gangway.access().foot;
 const shore=new Map(['Kōji','Ms Uezu'].map((name,i)=>{
  const g=new THREE.Group();g.userData.name=name;parent.add(g);const x=foot[0]+1.5,z=foot[2]-.7-i;
  g.position.set(x,groundHeight(x,z),z);return [name,g];
 }));
 const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,townBody:n=>shore.get(n),characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,7*1440+600);assert.equal(crew.bodies.get('Kōji').mode,'aboard');assert.equal(crew.bodies.has('Ms Uezu'),false);
 const g=shore.get('Ms Uezu'),before=g.getWorldPosition(new THREE.Vector3());crew.update(.1,14*1440+365);
 assert.equal(crew.bodies.get('Ms Uezu').g,g);assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(before)<=.12,'first record creation during play is not a station teleport');
 assert.equal(g.parent,parent);assert.equal(g.userData.aboardFerry,undefined);
 let crossed=false;
 for(let i=0;i<4200;i++){
  const at=g.getWorldPosition(new THREE.Vector3());crew.update(.1,14*1440+365+i/600);walk.update();
  const next=g.getWorldPosition(new THREE.Vector3());assert.ok(next.distanceTo(at)<=.121);
  crossed||=walk.floorAt(next.x,next.z,next.y,.2)?.floor.part==='gangway';
  if(crew.bodies.get('Ms Uezu').mode==='aboard'&&crew.bodies.get('Ms Uezu').state==='at station')break;
 }
 assert.ok(crossed);assert.equal(g.parent,run.ferry);assert.equal(g.userData.aboardFerry,true);
});

for(const [name,week,before] of [['Erik',0,329],['Kōji',7,349]]){
 test(name+' leaves the real home controller through its door before ferry ownership starts',()=>{
  installDOM();const {run,parent,colliders}=alongside(),room=new THREE.Group(),roomColliders=[],home=activeResidentHome(name),member=castMember(name);
  const profile={name,age:member.age,role:member.purpose,canonicalDay:true,home:[home.target.x,home.target.z],start:365,retire:1320};
  const site={id:home.id,homeOwner:name,homeOwners:[name],title:name+' at home'};
  const box=(size,pos,color,p)=>{const g=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshBasicMaterial({color}));g.position.set(...pos);p.add(g);return g;};
  const layout=buildResidentHome({site,profile,room,box,reg(){},action(){},exit(){},collider:(x,z,w,d,height)=>roomColliders.push({x,z,w,d,height})});
  const bounds=layout.bounds,collides=(x,z,r)=>x<bounds.minX+r||x>bounds.maxX-r||z<bounds.minZ+r||z>bounds.maxZ-r||roomColliders.some(c=>circleHitsRect(x,z,r,c));
  const g=new THREE.Group();g.userData={name,hit:{inside:false},indoors:'home'};g.position.set(profile.home[0],groundHeight(...profile.home),profile.home[1]);parent.add(g);
  const person={profile,g},world={people:[person],homeNeighbours:[],homes:new Map()},guests=createHomeResidents({world,parent:room,collides});
  const minute=week*1440+before;assert.equal(residentPlan(profile,minute).place,'home');
  guests.enter({...site,...layout},minute);for(let i=0;i<300;i++)guests.update(.1,minute);
  assert.equal(g.userData.inHome,true);assert.ok(g.parent===room);
  const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,playerIdentity:()=> 'Johansson',townBody:n=>n===name?g:null,characters:{attach(){return null;}},register(){},onAction(){}});
  crew.update(.1,minute);assert.equal(residentPlan(profile,week*1440+365).place,'ferry','the actual canonical/home planner requests departure');
  let released=false,claimed=false;
  for(let i=0;i<1800&&!claimed;i++){
   guests.update(.1,week*1440+365);
   if(!g.userData.inHome)released=true;
   crew.update(.1,week*1440+365+i/600);
   if(g.userData.inHome){assert.ok(g.parent===room);assert.equal(g.userData.ferryCrewOwned,undefined,'the ferry never steals a room-owned actor');}
   if(g.userData.ferryCrewOwned){assert.ok(released,'normal room exit happens before ownership');claimed=true;}
  }
  assert.ok(released&&claimed,'unseating, indoor walk, doorway release and ferry claim all complete');
  const b=crew.bodies.get(name);assert.ok(b.g===g);assert.ok(b.homeParent===parent,'the ferry returns to the real shore parent, not the old interior');
  assert.equal(b.mode,'approaching');assert.equal(g.userData.inHome,undefined);assert.ok(g.parent===parent);
  guests.restore();
 });
}

test('shore crew queue separately and only one crew member approaches the gangway foot at a time',()=>{
 const {run,parent,colliders}=alongside(),foot=createGangwayWalker(run).access().foot,names=['Chin','Erik','Kōji'];
 const shore=new Map(names.map((name,i)=>{
  const g=new THREE.Group();g.userData.name=name;parent.add(g);const x=foot[0]+2.5,z=foot[2]-2-i*1.1;g.position.set(x,groundHeight(x,z),z);return [name,g];
 }));
 const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,playerIdentity:()=> 'Johansson',townBody:n=>shore.get(n),characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,7*1440+364.8);let sawQueuedPair=false,sawCrossing=false;
 for(let i=0;i<6000;i++){
  crew.update(.1,7*1440+365+i/600);const people=names.map(n=>crew.bodies.get(n)).filter(Boolean);
  assert.ok(people.filter(b=>b.mode==='approaching'&&b.approachLeg==='foot').length<=1,'only one crew shore approach owns the foot');
  assert.ok(people.filter(b=>b.mode==='boarding').length<=1,'the access is crossed one person at a time');
  sawCrossing||=people.some(b=>b.mode==='boarding');
  const waiting=people.filter(b=>b.state==='waiting at gangway queue'&&b.mode==='approaching'&&b.approachLeg==='queue');
  for(let j=0;j<waiting.length;j++)for(let k=j+1;k<waiting.length;k++){
   sawQueuedPair=true;assert.ok(waiting[j].g.getWorldPosition(new THREE.Vector3()).distanceTo(waiting[k].g.getWorldPosition(new THREE.Vector3()))>.6,'waiting crew never stand on the same spot');
  }
  if(people.length===3&&people.every(b=>b.mode==='aboard'&&b.state==='at station'))break;
 }
 assert.ok(sawQueuedPair&&sawCrossing,'the shared queue and traversal were both exercised');
 for(const name of names){const b=crew.bodies.get(name);assert.equal(b.mode,'aboard');assert.equal(b.state,'at station');assert.ok(b.g===shore.get(name));}
});

test('a crew member who misses access remains on the same quay and releases the foot reservation',()=>{
 const {run,parent,colliders}=alongside(),gangway=createGangwayWalker(run),foot=gangway.access().foot,g=new THREE.Group();
 g.userData.name='Chin';parent.add(g);g.position.set(foot[0]+1.5,groundHeight(foot[0]+1.5,foot[2]-.7),foot[2]-.7);
 const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,townBody:n=>n==='Chin'?g:null,characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,364.8);for(let i=0;i<300&&crew.bodies.get('Chin')?.approachLeg!=='foot';i++)crew.update(.1,365+i/600);
 const b=crew.bodies.get('Chin');assert.equal(b.approachLeg,'foot');assert.equal(b.mode,'approaching');
 const before=g.getWorldPosition(new THREE.Vector3());run.parkAt('airport');crew.update(.1,366);
 assert.equal(b.approachLeg,'queue');assert.equal(b.mode,'approaching');assert.ok(g.parent===parent);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(before)<=.121,'the actor stays on the original quay');
 assert.equal(b.gangwayWalk,undefined);assert.equal(g.userData.aboardFerry,undefined);
 const other={g:new THREE.Group()};assert.equal(gangway.available(other),true,'the missed shore approach cannot reserve the other berth');gangway.cancel(other);
});

test('a crew alighter stays at the duty station while another controller approaches or crosses the gangway',()=>{
 const {run,parent}=alongside(),master=new THREE.Group(),other=new THREE.Group();parent.add(master,other);
 const crew=createFerryCrewAboard({run,townBody:n=>n==='Mr Fujita'?master:null,characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,600);const b=crew.bodies.get('Mr Fujita'),station=master.getWorldPosition(new THREE.Vector3());
 const external=createGangwayWalker(run,{radius:.32}),boarder={g:other},q=external.waitingPoint(boarder);other.position.set(...q);
 assert.equal(external.available(boarder),true,'another controller reserves the shore approach first');
 for(let i=0;i<20;i++){crew.update(.1,1410);assert.equal(b.mode,'aboard');assert.ok(master.getWorldPosition(new THREE.Vector3()).distanceTo(station)<1e-9,'the alighter waits at his distinct station');}
 other.position.set(...external.access().foot);assert.equal(external.start(boarder,'board'),true);
 for(let i=0;i<20;i++){
  external.step(boarder,.1);crew.update(.1,1410);assert.equal(b.mode,'aboard');
  assert.ok(master.getWorldPosition(new THREE.Vector3()).distanceTo(station)<1e-9,'an active boarder cannot meet a waiting crew actor at deck endpoint');
 }
 external.cancel(boarder);other.removeFromParent();crew.update(.1,1410);
 assert.equal(b.mode,'to-exit','the supported exit route starts once the other controller releases access');
 assert.ok(master.getWorldPosition(new THREE.Vector3()).distanceTo(station)<=.12);
 crew.update(.1,600);assert.equal(b.mode,'aboard','a returning duty request cancels an unstarted alight');
 const next={g:new THREE.Group()};assert.equal(external.available(next),true,'duty reversal releases the exit approach reservation');external.cancel(next);
});

for(const [name,post,station,week] of [['Chin','oiler','engine-room',0],['Kōji','bosun','car-deck',7]]){
 test('playing as '+name+' yields the hidden canonical crew body and keeps an explicit player/unmanned watch',()=>{
  const {run,parent}=alongside(),g=new THREE.Group();g.userData.name=name;parent.add(g);
  let identity='Johansson',aboard=false,op=null;Object.defineProperty(run,'operation',{configurable:true,get:()=>op});
  const crew=createFerryCrewAboard({run,playerIdentity:()=>identity,playerAboard:()=>aboard,townBody:n=>n===name?g:null,characters:{attach(){return null;}},register(){},onAction(){}});
  const minute=week*1440+600;crew.update(.1,minute);const b=crew.bodies.get(name);assert.ok(b.g===g);assert.equal(b.mode,'aboard');
  op={id:'identity-watch',stage:'preparing',tasks:[{id:'controlled-post',post,station,seconds:.3,action:'Keep the actual watch'}]};crew.update(.1,minute);
  identity=name;g.userData.playerControlled=true;g.visible=false;
  const point=g.getWorldPosition(new THREE.Vector3()),orientation=g.getWorldQuaternion(new THREE.Quaternion());crew.update(.1,minute);
  assert.equal(g.visible,false);assert.equal(g.userData.ferryCrewOwned,undefined);assert.equal(g.userData.aboardFerry,false);assert.equal(b.mode,'player-controlled');
  assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-12);assert.ok(g.getWorldQuaternion(new THREE.Quaternion()).angleTo(orientation)<1e-7);
  assert.equal(crew.taskAtStation('controlled-post'),false,'the shore player leaves this named post genuinely unmanned');assert.equal(crew.taskReady('controlled-post'),false);
  assert.equal(crew.snapshot().some(p=>p.name===name),false,'there is no visible duplicate beside the player');
  aboard=true;crew.update(.1,minute);assert.equal(crew.taskAtStation('controlled-post'),true);assert.equal(crew.taskReady('controlled-post'),false,'the player watch still has its real work duration');
  crew.update(.3,minute);assert.equal(crew.taskReady('controlled-post'),true);assert.equal(g.visible,false);assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-12);
  identity='Johansson';g.userData.playerControlled=false;g.visible=true;crew.update(.1,minute);
  assert.ok(crew.bodies.get(name).g===g);assert.equal(b.mode,'aboard');assert.equal(g.userData.ferryCrewOwned,true);assert.equal(g.visible,true);
  assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<=.119,'identity release resumes from the original physical position without seeding');
  assert.equal(crew.taskReady('controlled-post'),false,'a new holder cannot inherit the old player watch completion');
 });
}

test('taking control mid-gangway releases access, stays hidden while the floor is away and resumes from the same supported point',()=>{
 const {run,parent,colliders}=alongside(),access=createGangwayWalker(run),foot=access.access().foot,g=new THREE.Group();parent.add(g);g.userData.name='Chin';
 g.position.set(foot[0]+1.5,groundHeight(foot[0]+1.5,foot[2]-.7),foot[2]-.7);let identity='Johansson';
 const crew=createFerryCrewAboard({run,shoreParent:parent,shoreColliders:colliders,playerIdentity:()=>identity,townBody:n=>n==='Chin'?g:null,characters:{attach(){return null;}},register(){},onAction(){}});
 crew.update(.1,364.8);let b;
 for(let i=0;i<900;i++){
  crew.update(.1,365+i/600);b=crew.bodies.get('Chin');const q=run.ferry.userData.gangway.worldToLocal(g.getWorldPosition(new THREE.Vector3()));
  if(b?.mode==='boarding'&&q.x>1&&q.x<3)break;
 }
 assert.equal(b.mode,'boarding');assert.equal(gangwayBusy(run),true);
 identity='Chin';g.userData.playerControlled=true;g.visible=false;const point=g.getWorldPosition(new THREE.Vector3());crew.update(0,366);
 assert.equal(b.mode,'player-controlled');assert.equal(g.visible,false);assert.equal(g.userData.ferryCrewOwned,undefined);assert.equal(gangwayBusy(run),false);assert.equal(g.userData.groundSample,undefined);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-12);
 run.parkAt('airport');identity='Johansson';g.userData.playerControlled=false;g.visible=true;crew.update(.1,366);
 assert.equal(g.visible,false,'identity release cannot reveal a body over the missing town plank');assert.equal(b.mode,'player-controlled');assert.equal(gangwayBusy(run),false);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-12);
 run.parkAt('town');crew.update(0,366);assert.equal(b.mode,'boarding');assert.equal(g.visible,true);assert.equal(g.userData.ferryCrewOwned,true);assert.equal(gangwayBusy(run),true);
 assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-8,'the body is revealed only on the same real floor, never repositioned to an endpoint');
 for(let i=0;i<1800&&b.mode!=='aboard';i++)crew.update(.1,366+i/600);
 assert.equal(b.mode,'aboard');assert.equal(gangwayBusy(run),false);assert.ok(b.g===g);
});

test('the real neighbour controller cannot show or move a player-controlled shore crew identity',()=>{
 installDOM();const neighbours=createNeighbours({parent:new THREE.Group()}),g=neighbours.entities.find(g=>g.userData.name==='Kōji');assert.ok(g);
 neighbours.update(0,7*1440+600);g.userData.playerControlled=true;g.visible=false;
 const point=g.getWorldPosition(new THREE.Vector3()),rotation=g.quaternion.clone();for(let i=0;i<30;i++)neighbours.update(.1,7*1440+600+i/600);
 assert.equal(g.visible,false);assert.ok(g.getWorldPosition(new THREE.Vector3()).distanceTo(point)<1e-12);assert.ok(g.quaternion.angleTo(rotation)<1e-7);
});
