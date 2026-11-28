import * as THREE from '../../vendor/three.module.js';
import {FERRY_SHIP,FERRY_HEIGHTS,FERRY_DAY} from '../world/ferry-ship.js';
import {FERRY_ENGINE_ROOM} from '../world/ferry-interior.js';
import {FERRY_CASINGS} from '../world/ferry-model.js';
import {FERRY_CREW,FERRY_WATCH,FERRY_RELIEF,FERRY_WORKING_DAY,crewFor,onWatch} from './ferry-crew.js';
import {crewRoute,stepCrewRoute,crewBlocked,crewObstacleAt,crewLocalYaw,setCrewLocalYaw} from './ferry-crew-walk.js';
import {createFerryShoreCrew} from './ferry-shore-crew.js';
import {createMasterCommute} from './master-commute.js';
import {createGangwayWalker} from './ferry-gangway.js';
import {createShoreWalker,worldPoint} from './shore-walker.js';
import {wearEarDefenders} from '../avatars/ear-defenders.js';
export const BELOW_DECK_PLACES=Object.freeze(['engine-room','steering-gear']);
const HALF=FERRY_SHIP.length/2,Z=zy=>zy-HALF,Y=yk=>yk-FERRY_SHIP.draft;
const CAR=Y(FERRY_HEIGHTS.carDeck),PASS=Y(FERRY_HEIGHTS.passengerDeck),BRIDGE=Y(FERRY_HEIGHTS.bridgeDeck),FP=FERRY_ENGINE_ROOM.floor;
/** Work positions are actual walkable deck coordinates, in the ship's frame. */
export const CREW_POSTS=Object.freeze({
 wheelhouse:{pos:[.45,BRIDGE,Z(20.7)],yaw:Math.PI},
 'port-wing':{pos:[3.55,BRIDGE,Z(20.6)],yaw:Math.PI},
 'engine-room':{pos:[-3.1,FP,Z(10.4)],yaw:Math.PI/2},
 'steering-gear':{pos:[0,FP,Z(9.6)],yaw:0},
 stern:{pos:[1.2,CAR,Z(1.6)],yaw:0},
 bow:{pos:[3.55,FERRY_CASINGS.bowHouses.top+.06,16.35],yaw:Math.PI/2},
 // The starboard bow's mooring station, worked by the bosun where she lies bow-on (Kitano-jima: ferry.js KITANO_LINES).
 'starboard-bow':{pos:[-3.55,FERRY_CASINGS.bowHouses.top+.06,16.35],yaw:-Math.PI/2},
 gangway:{pos:[3.4,CAR,Z(12.6)],yaw:Math.PI},
 'car-deck':{pos:[0,CAR,Z(18.5)],yaw:Math.PI},
 ramp:{pos:[2.75,CAR,11.35],yaw:Math.PI},
 saloon:{pos:[0,PASS,Z(17.0)],yaw:Math.PI},
 purser:{pos:[-1.6,PASS,Z(8.6)],yaw:-Math.PI/2},
 kiosk:{pos:[1.4,PASS,Z(8.6)],yaw:Math.PI/2},
 mess:{pos:[1.6,BRIDGE,Z(14.55)],yaw:Math.PI},
 galley:{pos:[-1.6,BRIDGE,Z(15.2)],yaw:Math.PI/2},
 cabin:{pos:[1.4,BRIDGE,Z(9.55)],yaw:Math.PI/2},
});
const POST_SPOTS=Object.freeze({
 oiler:Object.freeze({'engine-room':{pos:[0,FP,Z(12.2)],yaw:-Math.PI/2}}),
 cook:Object.freeze({mess:CREW_POSTS.galley}),
});
// Just inside the authored cabin doors (ferry-interior.js bridge rooms), rather
// than one shared stand point for everybody retiring from a watch.
const cabinFor=post=>({pos:[post==='mate'?-.85:.85,BRIDGE,Z(post==='deck'?12.05:9.55)],yaw:post==='mate'?-Math.PI/2:Math.PI/2});
const PHASES=new Set(Object.keys(FERRY_WATCH));
export function watchPhase(run,minutes){
 const op=run.operation;
 if(op&&!['alongside','held'].includes(op.stage))return ['passage','departing'].includes(op.stage)?'crossing':op.stage==='arriving'||op.stage==='making-fast'?'arriving':'waiting';
 const m=((minutes%1440)+1440)%1440;
 if(m<FERRY_DAY.generators||m>=FERRY_DAY.shorePower)return 'night';
 const p=run.phase;return PHASES.has(p)?p:(p==='away'?'crossing':'waiting');
}
function stationFor(post,where){return POST_SPOTS[post]?.[where]||CREW_POSTS[where];}
export function crewPlaces(phase,minutes=0){
 const watch=FERRY_WATCH[phase]||{};
 return FERRY_CREW.map(c=>{const w=watch[c.post];if(!w)return null;const at=stationFor(c.post,w[0]);if(!at)return null;return {post:c.post,title:c.title,name:crewFor(c.post,minutes),where:w[0],doing:w[1],pos:at.pos,yaw:at.yaw};}).filter(Boolean);
}

/** One body per signed-on post, moving through the real ship before it can report a task complete. */
/**
 * Who keeps the chief engineer's watch (the owner, 21 October 2026, briefs/ferry-timetable.md): Johansson, the player,
 * only while he is aboard in the crew's working hours; otherwise Erik, the relief engineer. The ship's day never waits
 * for either: with Johansson on watch his tasks are done on the watch's own time, whatever the player is doing.
 */
export const chiefWatchHolder=({minutes,playerAboard,playerIsChief=true})=>playerIsChief&&playerAboard&&onWatch(minutes)?'player':'relief';
export function createFerryCrewAboard({run,characters,register,onAction,townBody:townBodyOf=()=>null,portShed,shoreParent,shoreColliders=[],playerIdentity=()=>null,playerAboard=()=>false}){
 const townBody=name=>townBodyOf(name)||(portShed?.fujita?.userData.name===name?portShed.fujita:null);
 const ferry=run.ferry,bodies=new Map(),records=new Map(),postOwners=new Map(),shore=createFerryShoreCrew({shoreParent,shoreColliders,characters,register,onAction,townBody});
 const gangway=createGangwayWalker(run,{radius:.32,speed:1.1}),shoreWalk=createShoreWalker(shoreColliders);
 const commute=portShed?.fujita&&FERRY_CREW.find(c=>c.post==='master').name===portShed.fujita.userData.name?createMasterCommute({shed:portShed,run,shoreColliders}):null;
 let phase=null,day=-1,operationId=null,chiefHolder=null,firstPlace=true,boardingApproach=null,exitApproach=null;
 const profiles=Object.fromEntries(FERRY_CREW.map(c=>[c.post,c]));
 const obstacles=()=>run.vehicleObstacles?.()||[];
 const roomBusy=g=>['inHome','inWorkplace','inRamen','inMarket','inIzakaya','inOnsen','inBookshop','inVehicle','roomTransition','playerConversation'].some(k=>g.userData[k]);
 const local=p=>{ferry.updateWorldMatrix(true,false);return ferry.worldToLocal(new THREE.Vector3(...p)).toArray();};
 const reparent=(g,parent)=>{g.updateWorldMatrix(true,false);parent.updateWorldMatrix(true,false);parent.attach(g);g.rotation.reorder('YXZ');};
 const controlled=name=>name===playerIdentity()||!!(townBody(name)?.userData.playerControlled||bodies.get(name)?.g.userData.playerControlled);
 function postOwner(post,owner){
  if(postOwners.get(post)===owner)return;postOwners.set(post,owner);
  for(const [id,r] of records)if(r.task.post===post)records.delete(id);
 }
 function yieldToPlayer(b){
  if(b.mode==='player-controlled')return;
  b.suspendedMode=b.mode;gangway.cancel(b);if(boardingApproach===b)boardingApproach=null;if(exitApproach===b)exitApproach=null;
  for(const [id,r] of records)if(r.b===b)records.delete(id);
  b.taskId=null;b.goalKey=null;b.mode='player-controlled';b.state='controlled by player';
  const u=b.g.userData;delete u.ferryCrewOwned;u.aboardFerry=false;
  if(b.originalCrew===undefined)delete u.ferryCrew;else u.ferryCrew=b.originalCrew;
  // The identity controller owns visibility/pose now. Keep its hidden canonical
  // body in place; no walk, attach or station placement is allowed during control.
  b.g.visible=false;
 }
 function resumeFromPlayer(b){
  const previous=b.suspendedMode;
  if(previous==='boarding'||previous==='alighting'){
   // A cancelled hidden body must not be revealed over a stowed/missing plank.
   const a=gangway.access();if(!a.open||a.berth!=='town'||!gangway.start(b,previous==='boarding'?'board':'alight')){b.g.visible=false;return false;}
   claim(b);b.mode=previous;b.g.userData.aboardFerry=previous==='alighting';
  }else if(b.g.parent===ferry){claim(b);b.mode='aboard';b.g.userData.aboardFerry=true;}
  else if(previous==='returning'){claim(b);b.mode='returning';}
  else {b.mode='ashore';b.state='ashore';}
  b.suspendedMode=null;b.goalKey=null;b.actor?.last?.copy(b.g.position);return true;
 }
 // Everyday locomotion: the existing gait supplies limb arcs/overlap. The approach and
 // gangway are physical routes, never a visibility hand-off between duplicate actors.
 function claim(b){
  const u=b.g.userData;u.ferryCrewOwned=true;u.ferryCrew=true;u.walking=false;u.sleeping=false;u.sleepBlend=0;u.socialPose='Idle';
  b.g.rotation.reorder('YXZ');
  for(const k of ['seatHeight','chairBlend','heldItem','heldPortion','indoors','floorHeight'])delete u[k];
  if(b.post==='master')u.onWatch=true;
  b.g.visible=true;
 }
 function body(c){
  if(bodies.has(c.name))return bodies.get(c.name);
  const existing=townBody(c.name),g=existing||new THREE.Group(),homeParent=existing?.parent||shoreParent||ferry.parent;
  const shoreBased=c.post==='master'||c.post==='oiler'||c.post==='bosun'||c.name===FERRY_RELIEF.chief.name;
  const livesAboard=c.post==='bosun'&&c.name!==FERRY_RELIEF.bosun.name||c.post==='chief'&&c.name!==FERRY_RELIEF.chief.name;
  if(!existing){g.name='Crew: '+c.name;g.userData.name=c.name;ferry.add(g);}
  const actor=existing?(existing.userData.character||(existing===portShed?.fujita?portShed.actor:null)):characters?.attach(g,c.name)||null;
  const a=new THREE.Object3D();a.name='Crew prompt: '+c.name;a.position.set(0,1.2,0);a.userData.sameLevel=true;g.add(a);
  const b={g,prompt:a,name:c.name,post:c.post,title:c.title,text:'',actor,homeParent,shoreBased,livesAboard,originalCrew:g.userData.ferryCrew,
   route:[],routeIndex:0,goal:null,where:c.where,taskId:null,state:'ashore',blocked:null,initialised:false,mode:shoreBased?'ashore':'aboard',shoreWalk:null};
  bodies.set(c.name,b);register?.(a,'Talk to '+c.name,()=>onAction?.('inspect',c.name,b.text));return b;
 }
 function destination(b,at,key){
  if(!at){b.blocked='Unknown crew station';b.state='blocked';return;}
  const occupied=obstacles(),stamp=occupied.map(c=>[c.id,c.x,c.z,c.w,c.d].join(',')).join('|');
  if(b.goalKey===key&&(!b.blocked||b.obstacleStamp===stamp))return;
  if(b.g.userData.climbing){b.deferred={at,key};return;}
  b.goalKey=key;b.goal=[...at.pos];b.yaw=at.yaw;b.blocked=null;b.routeIndex=0;b.obstacleStamp=stamp;b.headingTurn=null;b.headingPhase=null;b.turning=false;
  const plan=crewRoute(b.g.position.toArray(),b.goal,{obstacles:occupied});
  b.route=plan.path||[];b.blocked=plan.ok?null:plan.reason;b.state=plan.ok?'walking':'blocked';
 }
 function board(b){
  const a=gangway.access();
  // An active room must finish its own visible exit before the ferry can take
  // ownership. Borrowing a seated body would cut out that part of the journey.
  if(roomBusy(b.g)){b.state='waiting to leave room';return;}
  // Shore-based crew have Minato homes. If she is elsewhere they wait on their own
  // quay, rather than appearing aboard across the strait or on a closed gangway.
  if(!a?.open||a.berth!=='town')return;
  // A room may have released the resident since the record was requested. Their
  // real shore parent at the start of the walk is where this journey must return.
  b.homeParent=b.g.parent;
  claim(b);b.mode='approaching';b.state='walking to gangway';b.blocked=null;b.goalKey=null;
  b.approachLeg='queue';
  if(!(b.post==='master'&&commute))b.shoreWalk={g:b.g,route:[],index:0,search:null,blocked:null,goal:null};
  b.queuePoint=gangway.waitingPoint(b);planApproach(b,b.queuePoint);
 }
 function planApproach(b,target){
  b.shoreTarget=[...target];b.blocked=null;
  if(b.post==='master'&&commute)commute.beginBoard(target);
  else shoreWalk.plan(b.shoreWalk,target,{margin:24});
 }
 function release(b){
  gangway.cancel(b);if(boardingApproach===b)boardingApproach=null;if(exitApproach===b)exitApproach=null;
  if(b.homeParent)reparent(b.g,b.homeParent);
  b.actor?.last?.copy(b.g.position);
  b.g.userData.aboardFerry=false;b.goalKey=null;b.route=[];b.goal=null;b.taskId=null;b.mode='ashore';b.state='ashore';
  if(b.post==='master'&&commute){b.mode='returning';commute.beginReturn();return;}
  delete b.g.userData.ferryCrewOwned;
  if(b.originalCrew===undefined)delete b.g.userData.ferryCrew;else b.g.userData.ferryCrew=b.originalCrew;
  b.g.userData.walking=false;b.g.userData.climbing=false;
 }
 function initialise(b,c,seed){
  if(b.initialised)return;
  b.initialised=true;
  // Initial construction may represent a watch already in progress. Every subsequent
  // ownership change is walked; starting before sign-on exercises the entire approach.
  if((!b.shoreBased||firstPlace&&b.livesAboard||seed)&&!roomBusy(b.g)){
   claim(b);reparent(b.g,ferry);b.g.position.set(...c.pos);setCrewLocalYaw(b.g,c.yaw);b.mode='aboard';b.g.userData.aboardFerry=true;
   b.actor?.last?.copy(b.g.position);if(b.post==='master')commute?.markAboard();
  }else b.mode='ashore';
 }
 function place(minutes){
  const p=watchPhase(run,minutes),d=Math.floor(minutes/1440),m=((minutes%1440)+1440)%1440;
  phase=p;day=d;const op=run.operation,active=op?.tasks||[],wanted=new Map();
  if(op?.id!==operationId){operationId=op?.id??null;records.clear();}
  const holder=chiefWatchHolder({minutes,playerAboard:!!playerAboard(),playerIsChief:crewFor('chief',minutes)===playerIdentity()});
  if(holder!==chiefHolder){chiefHolder=holder;for(const [id,r] of records)if(r.task.post==='chief')records.delete(id);}
  for(const b of bodies.values())if(controlled(b.name))yieldToPlayer(b);else if(b.mode==='player-controlled')resumeFromPlayer(b);
  const early=m>=FERRY_WORKING_DAY.signOn&&m<FERRY_DAY.generators;
  const watches=crewPlaces(p==='night'&&early?'waiting':p,minutes);
  for(const watch of watches){
   if(watch.post==='chief'&&watch.name===playerIdentity()&&p==='night'&&!early)continue;
   if(watch.post==='bosun'&&p==='night'&&!early&&watch.name===FERRY_RELIEF.bosun.name)continue;
   let c=watch;
   if(watch.post==='chief'&&watch.name===playerIdentity()){
    if(holder==='player'){
     postOwner('chief','player');
     for(const t of active.filter(t=>t.post==='chief'))if(!records.has(t.id))records.set(t.id,{task:t,b:null,elapsed:0,done:false,player:true});
     c={...watch,name:FERRY_RELIEF.chief.name,post:'relief',title:'Relief engineer · off watch',where:'cabin',doing:'Off watch in his duty berth while the chief is aboard',...CREW_POSTS.cabin};
    }else c={...watch,name:FERRY_RELIEF.chief.name,title:'Relief engineer · chief’s working watch'};
   }
   if(controlled(c.name)){
    const aboard=!!playerAboard()&&onWatch(minutes);postOwner(c.post,aboard?'player':'unmanned');
    if(aboard)for(const t of active.filter(t=>t.post===c.post))if(!records.has(t.id))records.set(t.id,{task:t,b:null,elapsed:0,done:false,player:true});
    continue;
   }
   if(c.post!=='relief')postOwner(c.post,'npc:'+c.name);
   wanted.set(c.name,c);
  }
  // People whose home is aboard do not blink away when their work ends. They walk
  // the real ship to their cabin; shore-based holders make the reverse gangway route.
  for(const c of crewPlaces('waiting',minutes))if(!controlled(c.name)&&!wanted.has(c.name)&&['mate','deck','purser','cook'].includes(c.post))wanted.set(c.name,{...c,where:'cabin',doing:'Off watch, returning to crew accommodation',...cabinFor(c.post),resting:true});
  for(const c of wanted.values()){
   const b=body(c);b.post=c.post;b.title=c.title;b.wanted=true;
   if(b.mode==='player-controlled')continue;
   // A new watch may begin before a retiring crew member reaches the exit. They
   // resume from where they stand; no gangway transfer has started at this point.
   if(b.mode==='to-exit'){gangway.cancel(b);b.mode='aboard';b.goalKey=null;if(exitApproach===b)exitApproach=null;}
   if(b.resting&&!c.resting){b.g.visible=true;b.g.userData.sleeping=false;}
   b.resting=!!c.resting;
   initialise(b,c,firstPlace&&p!=='night'&&!early);
   if(b.mode==='ashore')board(b);
   const task=c.post==='relief'?null:active.find(t=>t.post===c.post),where=task?.station||c.where;
   const target=task?.target&&[task.target.x,task.target.y,task.target.z].every(Number.isFinite)?{pos:[task.target.x,task.target.y,task.target.z],yaw:stationFor(c.post,where)?.yaw??c.yaw}:c.resting?c:stationFor(c.post,where)||CREW_POSTS[where];
   b.where=where;b.taskId=task?.id??null;b.doing=task?.action||c.doing;b.nextDestination={at:target,key:task?.id||'watch:'+p+':'+d+':'+c.post+':'+where};
   if(b.mode==='aboard')destination(b,target,b.nextDestination.key);
   if(task&&!records.has(task.id))records.set(task.id,{task,b,elapsed:0,done:false});
   b.text=c.name+', '+c.title.toLowerCase()+' of the Minato Maru: '+b.doing+'. '+(c.name===FERRY_RELIEF.chief.name?FERRY_RELIEF.chief.why:profiles[c.post]?.why||'');
  }
  for(const b of bodies.values()){
   if(b.mode==='player-controlled')continue;
   if(!wanted.has(b.name)){
    b.wanted=false;b.taskId=null;
    if(b.mode==='aboard'||b.mode==='to-exit'){
     const a=gangway.access();
     if(a?.open&&a.berth==='town'&&b.shoreBased&&(!exitApproach||exitApproach===b)&&gangway.available(b)){exitApproach=b;b.mode='to-exit';b.state='walking to gangway';destination(b,{pos:local(a.deck),yaw:crewLocalYaw(b.g)},'alight:'+d);}
     else if(!b.shoreBased){b.where='cabin';b.doing='Off watch in crew accommodation';destination(b,CREW_POSTS.cabin,'cabin:'+d);}
    }
   }
  }
  firstPlace=false;
 }
 const atStation=b=>b.mode==='aboard'&&b.g.visible&&!b.blocked&&!b.turning&&(!Number.isFinite(b.yaw)||Math.abs(Math.atan2(Math.sin(crewLocalYaw(b.g)-b.yaw),Math.cos(crewLocalYaw(b.g)-b.yaw)))<1e-6)&&b.goal&&b.g.position.distanceTo(new THREE.Vector3(...b.goal))<.075&&!crewBlocked(b.g.position.toArray())&&!crewObstacleAt(b.g.position.toArray(),obstacles())&&b.routeIndex>=b.route.length;
 function taskAtStation(id){const r=records.get(id);if(r?.player)return true;return r?r.b.taskId===id&&r.b.goalKey===id&&atStation(r.b):shore.taskAtStation(id);}
 function taskReady(id){const r=records.get(id);if(r?.player)return r.done;return r?r.done&&taskAtStation(id):shore.taskReady(id);}
 function transfer(b,seconds,minutes){
  const u=b.g.userData;
  if(b.mode==='approaching'){
   const access=gangway.access(),openHere=access.open&&access.berth==='town';
   if(!openHere){
    gangway.cancel(b);
    if(b.approachLeg==='foot'){if(boardingApproach===b)boardingApproach=null;b.approachLeg='queue';planApproach(b,b.queuePoint);}
   }else if(b.approachLeg==='queue'){
    const q=gangway.waitingPoint(b);
    if(q.some((v,i)=>Math.abs(v-b.queuePoint[i])>.05)){b.queuePoint=q;planApproach(b,q);}
   }
   if(openHere&&b.approachLeg==='foot'&&!gangway.available(b)){
    if(boardingApproach===b)boardingApproach=null;b.approachLeg='queue';b.queuePoint=gangway.waitingPoint(b);planApproach(b,b.queuePoint);
   }
   const arrived=b.post==='master'&&commute?(commute.update(seconds,minutes)==='at-gangway'):shoreWalk.step(b.shoreWalk,seconds);
   b.blocked=b.post==='master'&&commute?commute.blocked:b.shoreWalk?.blocked;u.walking=!arrived&&!b.blocked;
   if(arrived&&b.approachLeg==='queue')b.state='waiting at gangway queue';
   u.activity=b.blocked?'Waiting for a clear quay route':arrived?'Waiting to sign on at the gangway':'Walking to the gangway to sign on';
   if(arrived&&!b.wanted)release(b);
   else if(arrived&&openHere&&b.approachLeg==='queue'&&(!boardingApproach||boardingApproach===b)&&gangway.available(b)){
    boardingApproach=b;b.approachLeg='foot';planApproach(b,gangway.access().foot);
   }else if(arrived&&b.approachLeg==='foot'&&gangway.start(b,'board')){
    boardingApproach=null;b.mode='boarding';b.state='walking gangway';
   }
  }else if(b.mode==='boarding'||b.mode==='alighting'){
   const result=gangway.step(b,seconds);b.blocked=result.blocked||null;b.state=result.stage||b.mode;u.walking=!result.done&&!b.blocked;
   u.activity=b.blocked?'Waiting on the gangway for a clear route':b.mode==='boarding'?'Walking aboard via the gangway':'Walking ashore via the gangway';
   if(result.done){
    if(b.mode==='boarding'){
     reparent(b.g,ferry);b.actor?.last?.copy(b.g.position);u.aboardFerry=true;b.mode='aboard';b.goalKey=null;b.blocked=null;commute&&b.post==='master'&&commute.markAboard();
     if(b.nextDestination)destination(b,b.nextDestination.at,b.nextDestination.key);
    }else release(b);
   }
  }else if(b.mode==='returning'){
   if(commute.update(seconds,minutes)==='ashore'){b.mode='ashore';delete u.ferryCrewOwned;if(b.originalCrew===undefined)delete u.ferryCrew;else u.ferryCrew=b.originalCrew;}
  }
 }
 const controller={place,bodies,taskAtStation,taskReady,shore,commute,
  update(dt,minutes){
   place(minutes);const seconds=Math.min(Math.max(dt,0),.5),op=run.operation;
   const lineWorkReady=!['letting-go','making-fast'].includes(op?.stage)||(op?.tasks||[]).every(t=>t.acknowledged);
   for(const b of bodies.values()){
    if(b.mode==='player-controlled')continue;
    if(['approaching','boarding','alighting','returning'].includes(b.mode)){transfer(b,seconds,minutes);continue;}
    if(b.mode==='ashore')continue;
    if(b.resting&&b.g.userData.sleeping)continue;
    b.g.visible=true;let stationTime=0;
    if(!b.blocked){
     const movement=stepCrewRoute(b,seconds,{obstacles:obstacles()});
     stationTime=movement.remainingTime||0;
     b.state=movement.arrived?'at station':movement.turning?'turning':movement.climbing?'climbing':'walking';b.g.userData.walking=movement.moved;
     if(movement.arrived)b.g.userData.climbing=false;
     if(b.deferred&&!b.g.userData.climbing){const next=b.deferred;b.deferred=null;destination(b,next.at,next.key);}
     if(b.mode==='to-exit'&&movement.arrived){if(gangway.start(b,'alight'))b.mode='alighting';continue;}
     if(b.resting&&movement.arrived){b.g.userData.sleeping=true;b.g.userData.walking=false;b.g.visible=false;b.state='resting in cabin';continue;}
    }else{b.state='blocked';b.g.userData.walking=false;b.g.userData.climbing=false;}
    const record=b.taskId&&records.get(b.taskId),arrived=record?taskAtStation(b.taskId):atStation(b);
    if(record&&arrived&&lineWorkReady){record.elapsed=Math.min(record.task.seconds||0,record.elapsed+stationTime);record.done=record.elapsed>=(record.task.seconds||0);b.state=record.done?'reported complete':'working';b.g.userData.socialPose=record.done?'Idle':'Interact';}
    else {b.g.userData.socialPose='Idle';if(record&&arrived)b.state='waiting for shore hand';}
    const below=b.g.position.y<CAR-.35;
    if(below!==b.earDefenders){b.earDefenders=below;if(b.actor?.avatar)wearEarDefenders(b.actor.avatar,below);}
    b.g.userData.activity=b.blocked?b.doing+' — waiting for a clear walking route':b.state==='walking'||b.state==='climbing'?'Going to '+b.where+' to '+b.doing.toLowerCase():b.doing;
   }
   for(const r of records.values())if(r.player&&!r.done){r.elapsed=Math.min(r.task.seconds||0,r.elapsed+seconds);r.done=r.elapsed>=(r.task.seconds||0);}
   shore.update(seconds,(op?.tasks||[]).filter(t=>t.post==='shore'),lineWorkReady,minutes);
  },
  get phase(){return phase;},get chiefWatch(){return chiefHolder;},
  snapshot(){return [...[...bodies.values()].filter(b=>b.g.userData.ferryCrewOwned&&b.g.visible).map(b=>{
   const r=b.taskId&&records.get(b.taskId),aboard=b.g.parent===ferry;return {name:b.name,post:b.post,title:b.title,pos:aboard?b.g.position.toArray():worldPoint(b.g),space:aboard?'ship':'world',where:b.where,earDefenders:!!b.earDefenders,
    task:b.taskId,action:b.doing,state:b.state,mode:b.mode,atStation:atStation(b),progress:r?Math.min(1,r.elapsed/Math.max(.01,r.task.seconds||0)):0,blocked:b.blocked,remainingWaypoints:Math.max(0,b.route.length-b.routeIndex)};
  }),...shore.snapshot()];},
 };
 run.bindCrewController?.(controller);return controller;
}
