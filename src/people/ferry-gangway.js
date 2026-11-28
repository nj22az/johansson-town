import * as THREE from '../../vendor/three.module.js';
import {createFerryWalk} from '../world/ferry-walk.js';
import {GANGWAY_LENGTH,GANGWAY_Z,halfBreadth,FERRY_DECKS} from '../world/ferry-model.js';
import {groundHeight,routeAt} from '../world/layout.js';
import {createFerryGroundSample,FERRY_CONTACT_DECK_CLEARANCE,FERRY_CONTACT_SHORE_CLEARANCE} from '../world/ferry-ground-sample.js';
import {stepHeadingTurn} from './heading-turn.js';

// A crossing, rather than somebody still walking to the pier, owns access. The ship must not stow a floor underneath it.
const crossings=new WeakMap();
const queues=new WeakMap();
const approaches=new WeakMap();
const approachSamples=new WeakMap();
const active=run=>{if(!crossings.has(run))crossings.set(run,new Set());return crossings.get(run);};
export const gangwayBusy=run=>!!crossings.get(run)?.size;
const point=g=>g.getWorldPosition(new THREE.Vector3());
const put=(g,p)=>{if(g.parent){g.parent.updateWorldMatrix(true,false);g.position.copy(g.parent.worldToLocal(p.clone()));}else g.position.copy(p);g.updateMatrixWorld(true);};
const planar=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const UP=new THREE.Vector3(0,1,0);
// A ship-parented body's local XYZ Euler angles can decompose near +/-pi at a shore handoff. Steer its actual world
// heading, and express that upright orientation in whichever parent now owns it, rather than accumulating Euler.y.
const headingOf=g=>{const forward=g.getWorldDirection(new THREE.Vector3());return Math.atan2(forward.x,forward.z);};
const faceWorld=(g,yaw)=>{
 const orientation=new THREE.Quaternion().setFromAxisAngle(UP,yaw);
 if(g.parent)orientation.premultiply(g.parent.getWorldQuaternion(new THREE.Quaternion()).invert());
 g.quaternion.copy(orientation);g.updateWorldMatrix(false,true);
};

/** The run calls this after its final hull/access pose. Controllers may have stepped earlier in the frame; carry the
 * actual support without advancing their route, gait or simulation twice. Shore-supported bodies are left alone. */
export function carryGangwayWalkers(run){
 for(const record of crossings.get(run)||[]){
  const support=record.gangwayWalk?.support;if(!support)continue;
  const facing=headingOf(record.g);support.object.updateWorldMatrix(true,false);
  put(record.g,support.object.localToWorld(support.at.clone()));faceWorld(record.g,facing);
 }
}

/** One supported, continuous transfer for passengers, crew and player. All public points are WORLD [x,y,z] arrays. */
export function createGangwayWalker(run,{radius=.22,speed=1.1}={}){
 const walk=createFerryWalk(run),ferry=run.ferry,gangway=ferry.userData.gangway;
 function access(){
  walk.update();
  const foot=gangway.localToWorld(new THREE.Vector3(GANGWAY_LENGTH,.03,0));
  const head=gangway.localToWorld(new THREE.Vector3(0,.03,0));
  // An alighter aims a real footfall onto the plank, beyond its 3 cm threshold. A point exactly on the two floors'
  // boundary can remain on the lower car deck and chase a millimetre of relative heave instead of stepping across.
  const entry=gangway.localToWorld(new THREE.Vector3(.06,.03,0));
  const out=foot.clone().sub(head);out.y=0;out.normalize();
  // Finish leaving beyond the plank: the last heel must be clear before its floor can be stowed.
  const shore=foot.clone().addScaledVector(out,FERRY_CONTACT_SHORE_CLEARANCE);shore.y=groundHeight(shore.x,shore.z);
  const deck=ferry.localToWorld(new THREE.Vector3(halfBreadth(GANGWAY_Z)-FERRY_CONTACT_DECK_CLEARANCE,FERRY_DECKS.car.y,GANGWAY_Z));
  const on=walk.floorAt(deck.x,deck.z,deck.y);if(on)deck.y=on.y;
  return {open:walk.partOpen('gangway')&&run.moored!==false,berth:run.berth,foot:foot.toArray(),head:head.toArray(),entry:entry.toArray(),deck:deck.toArray(),shore:shore.toArray()};
 }
 function cancel(record){
  const state=record.gangwayWalk||approachSamples.get(run)?.get(record);
  if(state&&record.g.userData.groundSample===state.sample){if(state.hadSample)record.g.userData.groundSample=state.previousSample;else delete record.g.userData.groundSample;}
  approachSamples.get(run)?.delete(record);
  active(run).delete(record);queues.get(run)?.delete(record);if(approaches.get(run)===record)approaches.delete(run);delete record.gangwayWalk;
 }
 function readyApproach(record){
  // A reserved shore boarder must be able to prepare the leading shoe before it meets the sloping foot. Deck alighters
  // have no shore queue; their sampler still begins at the inboard deck endpoint, clear of the ship's stair routes.
  if(queues.get(run)?.has(record)){
   if(!approachSamples.has(run))approachSamples.set(run,new Map());const saved=approachSamples.get(run);
   if(!saved.has(record)){
    const sample=createFerryGroundSample(run);saved.set(record,{sample,previousSample:record.g.userData.groundSample,hadSample:Object.hasOwn(record.g.userData,'groundSample')});
    record.g.userData.groundSample=sample;
   }
  }
  return true;
 }
 // Reserve the short queue-to-foot approach as well as the plank, without holding a sailing for somebody ashore.
 function available(record){
  if(active(run).size)return active(run).has(record);
  if(approaches.has(run))return approaches.get(run)===record?readyApproach(record):false;
  // A distant person may already have a stable waiting place, but cannot reserve the access before reaching it.
  if(queues.get(run)?.has(record)&&planar(point(record.g),new THREE.Vector3(...waitingPoint(record)))>.22)return false;
  approaches.set(run,record);return readyApproach(record);
 }
 function waitingPoint(record){
  if(!queues.has(run))queues.set(run,new Map());
  const queue=queues.get(run);if(!queue.has(record)){const used=new Set([...queue.values()].map(q=>q.slot));let slot=0;while(used.has(slot))slot++;queue.set(record,{slot});}
  const i=queue.get(record).slot,a=access();
  if(a.berth==='town'&&run.queueSpot){const [x,z]=run.queueSpot(i);return [x,groundHeight(x,z),z];}
  const foot=new THREE.Vector3(...a.foot),out=foot.clone().sub(new THREE.Vector3(...a.head));out.y=0;out.normalize();
  // Kitano's finger runs along the ship: its waiting line lies along that floor, clear of the end of the plank.
  const p=foot.clone().addScaledVector(out,.55).add(new THREE.Vector3(-out.z,0,out.x).multiplyScalar(.85*(i+1)));
  p.y=groundHeight(p.x,p.z);return p.toArray();
 }
 function start(record,direction){
  if(!record?.g||!['board','alight'].includes(direction))return false;
  if(record.gangwayWalk)return record.gangwayWalk.direction===direction;
  const a=access(),p=point(record.g),on=walk.floorAt(p.x,p.z,p.y);
  // The first 5 cm of the plank overlap the car deck, whose floor is a few centimetres lower. A manual walker there
  // legitimately stands on that nearest deck. Admit its actual finite, full-radius plank footprint within the same
  // step/solid checks; otherwise emergency clearance would wait forever for a floor-id change without taking a step.
  const supportedPlank=walk.move(p.x,p.y,p.z,p.x,p.z,radius,'gangway');
  const mid=supportedPlank?.ok&&supportedPlank.floor.id==='gangway';
  if(!a.open||(!mid&&planar(p,new THREE.Vector3(...a[direction==='board'?'foot':'deck']))>.35))return false;
  // One direction at a time through the narrow access, with no opposing bodies meeting on the plank.
  if(active(run).size||!mid&&approaches.has(run)&&approaches.get(run)!==record)return false;
  queues.get(run)?.delete(record);approaches.delete(run);
  const object=on&&(on.floor.part==='ship'?ferry:ferry.userData[on.floor.part]);
  const reserved=approachSamples.get(run)?.get(record),prepared=reserved&&record.g.userData.groundSample===reserved.sample?reserved:null;
  const sample=prepared?.sample||createFerryGroundSample(run);
  const previousSample=prepared?prepared.previousSample:record.g.userData.groundSample,hadSample=prepared?prepared.hadSample:Object.hasOwn(record.g.userData,'groundSample');
  approachSamples.get(run)?.delete(record);
  record.gangwayWalk={direction,berth:a.berth,index:mid?1:0,velocity:0,stage:'walking gangway',support:object?{object,at:object.worldToLocal(p.clone())}:null,sample,previousSample,hadSample};
  record.g.userData.groundSample=sample;
  active(run).add(record);return true;
 }
 function step(record,dt){
  const state=record.gangwayWalk;if(!state)return {done:false,blocked:'No gangway crossing has started',stage:'waiting for gangway',speed:0};
  const initial=access();if(!initial.open||initial.berth!==state.berth){state.velocity=0;return {done:false,blocked:'The gangway is unavailable',stage:'waiting on supported floor',speed:0};}
  // Crew may be parented to shore, ship or scene. Carry the actual support part even during a turn-only frame.
  // The player loop does the same before stepping; applying its already-current support pose is harmless.
  if(state.support){const {object,at}=state.support;object.updateWorldMatrix(true,false);put(record.g,object.localToWorld(at.clone()));}
  let used=0,moved=0,remaining=Math.min(.5,Math.max(0,dt));
  while(remaining>1e-8){
   const a=access();
   if(!a.open||a.berth!==state.berth){state.velocity=0;return {done:false,blocked:'The gangway is unavailable',stage:'waiting on supported floor',speed:0};}
   const names=state.direction==='board'?['foot','head','deck']:['entry','foot','shore'];
   const name=names[state.index],p=point(record.g),target=new THREE.Vector3(...(name==='shore'&&state.shore?state.shore:a[name])),d=planar(p,target);
   if(d<.0001){
    if(++state.index===names.length){cancel(record);return {done:true,blocked:null,stage:state.direction==='board'?'aboard':'ashore',speed:dt>0?moved/dt:0};}
    // Beyond the physical foot, the pier owns the destination. Chasing a clearance point recomputed from ship heave
    // makes its bearing flip under a nearly arrived person's feet and prevents an eased turn from ever settling.
    if(names[state.index]==='shore')state.shore=[...a.shore];
    continue;
   }
   const slice=Math.min(remaining,1/60),last=state.index===names.length-1;
   const heading=Math.atan2(-(target.x-p.x),-(target.z-p.z));
   const turning=stepHeadingTurn(state.headingTurn,headingOf(record.g),heading,slice);
   state.headingTurn=turning.state;faceWorld(record.g,turning.yaw);
   // Turn first. Moving sideways across the plank while still facing the pier is not a walking gait.
   if(!turning.done){state.velocity=0;remaining-=slice;used+=slice;continue;}
   const h=slice-turning.consumed;
   if(h<=1e-8){remaining-=slice;used+=slice;continue;}
   const surfaceDistance=p.distanceTo(target);
   const desired=Math.min(speed,last?Math.sqrt(2*speed/.35*surfaceDistance):speed);
   state.velocity+=Math.max(-speed/.35*h,Math.min(speed/.35*h,desired-state.velocity));
   const stride=Math.min(d,state.velocity*h*d/surfaceDistance),next=p.clone().lerp(target,stride/d);
   const support=walk.move(p.x,p.y,p.z,next.x,next.z,radius,['entry','foot'].includes(name)?'gangway':null);
   if(support?.ok)next.y=support.y;
   else if(!support&&['foot','shore'].includes(names[state.index])&&planar(next,new THREE.Vector3(...a.foot))<.86&&routeAt(next.x,next.z,radius)){
    const y=groundHeight(next.x,next.z);if(Math.abs(y-p.y)>.24){state.velocity=0;return {done:false,blocked:'The landing is not within a step',stage:'waiting on supported floor',speed:0};}next.y=y;
   }else{state.velocity=0;return {done:false,blocked:'The gangway route is obstructed',stage:'waiting on supported floor',speed:0};}
   if(!support&&record.g.parent===ferry&&ferry.parent){
    // Once on actual shore, its frame owns the body too. Later ship swell must not drag this last shore step.
    const facing=headingOf(record.g);ferry.parent.attach(record.g);faceWorld(record.g,facing);
    (record.actor||record.g.userData.character)?.last?.copy(record.g.position);
   }
   put(record.g,next);
   if(support?.ok){const object=support.floor.part==='ship'?ferry:ferry.userData[support.floor.part];state.support={object,at:object.worldToLocal(next.clone())};}else state.support=null;
   moved+=planar(p,next);used+=slice;remaining-=slice;
   if(stride===d){
    // Own arrival in the same footfall. Waiting until the next frame lets swell move the old target a fraction of a
    // millimetre and restart an unnecessary turn at a head/foot already crossed. Do not spend this footfall turning.
    if(++state.index===names.length){cancel(record);return {done:true,blocked:null,stage:state.direction==='board'?'aboard':'ashore',speed:dt>0?moved/dt:0};}
    if(names[state.index]==='shore')state.shore=[...a.shore];
    break;
   }
  }
  return {done:false,blocked:null,stage:'walking gangway',speed:used?moved/used:0};
 }
 return {access,start,step,cancel,available,waitingPoint};
}
