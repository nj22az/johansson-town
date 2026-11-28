import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createFerryRun} from '../src/world/ferry.js';
import {createFerryWalk} from '../src/world/ferry-walk.js';
import {createGangwayWalker,gangwayBusy} from '../src/people/ferry-gangway.js';
import {createCastAI} from '../src/people/schedules.js';
import {RESIDENTS} from '../src/people/residents.js';
import {shiftFor} from '../src/people/commuter-schedule.js';
import {groundHeight,routeAt} from '../src/world/layout.js';
import {installDOM} from './fixtures.mjs';

const THUAN=RESIDENTS.find(p=>p.name==='Thuan'),DT=1/60;
function fixture({minutes=1290,berth='town',people=1,attends=()=>true}={}){
 installDOM();globalThis.self=globalThis;
 const parent=new THREE.Group(),run=createFerryRun({parent,colliders:[]});run.parkAt(berth);run.update(DT,minutes,0);
 const walk=createFerryWalk(run),access=createGangwayWalker(run,{radius:.32}),actors=Array.from({length:people},(_,i)=>{
  const profile=i?{...THUAN,name:'Day visitor',shift:shiftFor(THUAN)}:THUAN,g=new THREE.Group();
  g.userData={name:profile.name,visualReady:true};g.position.set(profile.work[0],0,profile.work[1]);parent.add(g);return {g,profile};
 });
 const player=new THREE.Group(),world={people:actors,homes:new Map(),ferry:run},saved={inventory:[],residentLocations:{}};
 const ai=createCastAI({world,player,state:()=>saved,paused:()=>false,collides:()=>false,attends});
 return {run,walk,access,actors,ai,physicalTime:0,firstHead:new THREE.Vector3(...access.access().head),headMotion:0};
}
function supported(f,g){
 f.walk.update();const p=g.getWorldPosition(new THREE.Vector3()),floor=f.walk.floorAt(p.x,p.z,p.y,.001);
 if(!floor){
  const foot=new THREE.Vector3(...f.access.access().foot);
  const leaving=f.actors.find(actor=>actor.g===g)?.gangwayWalk?.direction==='alight',limit=leaving ? .70001 : .35001;
  assert.ok(Math.hypot(p.x-foot.x,p.z-foot.z)<=limit&&routeAt(p.x,p.z,.32)&&Math.abs(p.y-groundHeight(p.x,p.z))<.001,'the approach or final whole-shoe clearance remains on actual shore within 1 mm: '+p.toArray());
 }
 assert.equal(f.walk.blocked(p.x,p.y,p.z,.32),false,'the full .32 m standing envelope clears the gangway and ship');
 return floor?.floor||{part:'shore',id:'shore'};
}
function frame(f,minutes,{heave=false}={}){
 f.walk.update();
 const before=f.actors.map(p=>{
  const world=p.g.getWorldPosition(new THREE.Vector3()),floor=f.walk.floorAt(world.x,world.z,world.y,.001)?.floor;
  const object=floor&&(floor.part==='ship'?f.run.ferry:f.run.ferry.userData[floor.part]);
  return {world,object,local:object?.worldToLocal(world.clone())};
 });
 if(heave){f.physicalTime+=DT;f.run.update(DT,minutes,f.physicalTime);f.walk.update();}
 const carried=before.map(p=>p.object?p.object.localToWorld(p.local):p.world);
 f.headMotion=Math.max(f.headMotion,new THREE.Vector3(...f.access.access().head).distanceTo(f.firstHead));
 f.ai.update(DT,minutes,true);
 for(let i=0;i<f.actors.length;i++){
  const g=f.actors[i].g;if(!g.userData.ferryGangwayOwned)continue;
  const after=g.getWorldPosition(new THREE.Vector3()),travel=after.clone().sub(carried[i]);
  supported(f,g);
  assert.ok(Math.hypot(travel.x,travel.z)<=1.10001*DT,'no frame jumps or shortcuts across the gangway');
  if(Math.hypot(travel.x,travel.z)>.00001){
   const face=g.getWorldDirection(new THREE.Vector3()).negate();face.y=0;travel.y=0;
   assert.ok(face.angleTo(travel)<.081,'each translating frame walks forward rather than sliding sideways');
  }
 }
}

test('the real scheduled Thuan walks onto the supported gangway before she is recorded away, including live ship motion',()=>{
 const f=fixture(),g=f.actors[0].g;assert.equal(f.actors[0].profile,THUAN);
 f.ai.update(0,1290,true);assert.equal(g.visible,true);
 for(let i=0;i<300&&!g.userData.ferryGangwayOwned;i++)frame(f,1290+i/6000,{heave:true});
 assert.equal(g.userData.ferryGangwayOwned,true,'she walks from the waiting place before claiming the gangway');
 let sawGangway=false,sawDeck=false,done=false;
 for(let i=0;i<2400;i++){
  frame(f,1290+i/6000,{heave:true});
  if(g.visible){const floor=supported(f,g);sawGangway||=floor.part==='gangway';sawDeck||=floor.part==='ship';}
  else{
   assert.equal(g.userData.place,'away');assert.ok(g.position.distanceTo(new THREE.Vector3(...f.access.access().deck))<.001,'she disappears only after the supported deck end');
   assert.ok(sawGangway&&sawDeck,'she visibly crossed the gangway and reached the ship');done=true;break;
  }
 }
 assert.equal(done,true,'Thuận completes the physical boarding');assert.equal(gangwayBusy(f.run),false);
 assert.ok(f.headMotion>.002,'the measured live gangway head really heaved and rolled during the test');
 for(let i=0;i<10;i++)f.ai.update(DT,1291+i/6000,true);
 assert.equal(g.visible,false,'the still-open ferry does not put a boarded passenger back on the pier');
});

test('Thuan arriving in Minato appears on deck and walks ashore, with no deck-to-pier teleport',()=>{
 const f=fixture({minutes:510}),g=f.actors[0].g;g.visible=false;
 f.ai.update(0,510,true);assert.equal(g.visible,true);assert.equal(g.userData.ferryGangwayOwned,true);
 assert.equal(supported(f,g).part,'ship','the arriving body starts inside the ferry');
 let sawGangway=false,ashore=false;
 for(let i=0;i<2400;i++){
  frame(f,510+i/6000);
  if(g.userData.ferryGangwayOwned)sawGangway||=supported(f,g).part==='gangway';
  else{
   assert.equal(g.visible,true);assert.ok(sawGangway);assert.ok(g.position.distanceTo(new THREE.Vector3(...f.access.access().shore))<.001,'the whole body clears the plank before the street resumes');ashore=true;break;
  }
 }
 assert.equal(ashore,true);const foot=g.position.clone();
 f.ai.update(DT,511,true);assert.ok(g.position.distanceTo(foot)<=1.4*DT+.00001,'street routing resumes from the real landing');
 assert.equal(gangwayBusy(f.run),false);
});

test('a closed gangway or a ferry waiting at Kitano never materialises a Minato arrival on shore',()=>{
 for(const berth of ['town','airport']){
  const f=fixture({minutes:510,berth}),g=f.actors[0].g;g.visible=false;
  if(berth==='town'){f.run.ferry.userData.setGangway(0);Object.defineProperty(f.run,'gangwayOut',{value:0});}
  for(let i=0;i<20;i++)f.ai.update(DT,510+i/60,true);
  assert.equal(g.visible,false,berth);assert.equal(g.userData.ferryGangwayOwned,undefined);assert.equal(gangwayBusy(f.run),false);
  f.ai.update(DT,545,true);assert.equal(g.visible,false,'a delayed arrival still needs the gangway after the ordinary arrival window');
 }
});

test('a scheduled passenger who misses closed access remains on the pier when the ferry leaves',()=>{
 const f=fixture({minutes:1319}),g=f.actors[0].g;
 f.run.ferry.userData.setGangway(0);Object.defineProperty(f.run,'gangwayOut',{value:0});
 f.ai.update(0,1319,true);assert.equal(g.visible,true);
 Object.defineProperty(f.run,'phase',{value:'leaving'});
 for(let i=0;i<60;i++)f.ai.update(DT,1320+i/60,true);
 assert.equal(g.visible,true);assert.equal(g.userData.place,'bus');assert.equal(g.userData.ferryGangwayOwned,undefined);
 assert.ok(Math.abs(g.position.y-groundHeight(g.position.x,g.position.z))<.001,'the missed-boat passenger remains on shore');
});

test('two scheduled passengers wait their turn and both complete the same physical gangway crossing',()=>{
 const f=fixture({people:2});f.ai.update(0,1290,true);let first=false,second=false;
 for(let i=0;i<4000;i++){
  frame(f,1290+i/6000);
  assert.ok(f.actors.filter(p=>p.g.userData.ferryGangwayOwned).length<=1,'the narrow gangway has one crossing owner');
  first||=!f.actors[0].g.visible;second||=!f.actors[1].g.visible;
  if(first&&second)break;
 }
 assert.ok(first&&second,'the next passenger advances when the front leaves the queue: '+JSON.stringify(f.actors.map(p=>({name:p.profile.name,position:p.g.position.toArray(),visible:p.g.visible,place:p.g.userData.place,queue:p.g.userData.busQueue,transfer:!!p.gangwayWalk}))));assert.equal(gangwayBusy(f.run),false);
});

test('the street scheduler leaves a crew-owned body alone and resumes at its real landing after release',()=>{
 const f=fixture({minutes:600,attends:()=>false}),g=f.actors[0].g;
 g.position.fromArray(f.access.access().foot);g.visible=false;Object.assign(g.userData,{ferryCrewOwned:true,place:'crew-duty',activity:'working aboard',tipsy:1,umbrella:0x123456});
 const before=g.position.clone(),data={...g.userData};f.ai.update(DT,600,true);
 assert.deepEqual(g.position.toArray(),before.toArray());assert.equal(g.visible,false);assert.deepEqual(g.userData,data);
 g.userData.ferryCrewOwned=false;g.visible=true;f.ai.update(DT,601,false);
 assert.ok(g.position.distanceTo(before)<=1.4*DT+.00001,'release does not restore an initial spawn or unseen destination');
 assert.equal(g.visible,true);
});

test('taking player control releases the scheduled crossing without moving the actor',()=>{
 const f=fixture(),g=f.actors[0].g;f.ai.update(0,1290,true);
 for(let i=0;i<300&&!g.userData.ferryGangwayOwned;i++)frame(f,1290+i/6000);
 assert.equal(g.userData.ferryGangwayOwned,true);assert.equal(gangwayBusy(f.run),true);
 const at=g.position.clone();g.userData.playerControlled=true;f.ai.update(DT,1291,true);
 assert.deepEqual(g.position.toArray(),at.toArray());assert.equal(g.userData.ferryGangwayOwned,undefined);
 assert.equal(g.userData.boarding,undefined);assert.equal(gangwayBusy(f.run),false);
});

test('a completed passenger returning late stays aboard until the real Minato gangway opens',()=>{
 const f=fixture(),g=f.actors[0].g;f.ai.update(0,1290,true);
 for(let i=0;i<2400&&g.visible;i++)frame(f,1290+i/6000);
 assert.equal(g.visible,false);
 f.run.ferry.userData.setGangway(0);Object.defineProperty(f.run,'gangwayOut',{value:0});
 f.ai.update(DT,1440+510,true);f.ai.update(DT,1440+545,true);
 assert.equal(g.visible,false,'the shop phase cannot substitute for physical alighting');
 Object.defineProperty(f.run,'gangwayOut',{value:1});f.run.ferry.userData.setGangway(1);f.run.update(DT,1440+546,0);
 f.ai.update(0,1440+546,true);
 assert.equal(g.visible,true);assert.equal(g.userData.ferryGangwayOwned,true);assert.equal(supported(f,g).part,'ship');
 for(let i=0;i<2400&&g.userData.ferryGangwayOwned;i++)frame(f,1440+546+i/6000);
 assert.equal(g.userData.ferryGangwayOwned,undefined);assert.equal(g.visible,true);
 assert.ok(g.position.distanceTo(new THREE.Vector3(...f.access.access().shore))<.001,'even a late arrival walks through the physical foot and clears the whole plank');
});
