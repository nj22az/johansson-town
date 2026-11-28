import * as THREE from '/workspace/nj22az.github.io/johansson-town/vendor/three.module.js';
import {createWalkingRoute} from '/workspace/nj22az.github.io/johansson-town/src/navigation/walking-route.js';
import {crewRoute,crewWalkSegment,crewBlocked,crewObstacleAt,crewFloorsAt,CREW_RADIUS} from '/workspace/nj22az.github.io/johansson-town/src/people/ferry-crew-walk.js';
import {createFerryWalk,FERRY_SOLIDS,FERRY_FLOORS,FERRY_STEP} from '/workspace/johansson-onsen-clearance/ferry-walk-allocation-free-runtime.mjs';
import {stepHeadingTurn,headingDifference} from '/workspace/nj22az.github.io/johansson-town/src/people/heading-turn.js';
import {firstApproachGeometry,createFirstApproachClock} from './surface-first-approach-clock-v08-runtime.mjs';

const EPS=1e-6,RADIUS=.32,SPEED=1.1,ACCEL=2.8;
const point=p=>p?.isVector3?p.clone():new THREE.Vector3(...p);
const distance=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
// The shared graph is cached for a crew member. These planning-only envelopes
// reserve the additional room required by the player's shoulders at its joins.
const clearance=FERRY_SOLIDS.filter(s=>s.part==='ship'&&s.walk).map((s,i)=>({id:'player-clearance-'+i,x:(s.x[0]+s.x[1])/2,z:(s.z[0]+s.z[1])/2,y:s.y[0],height:s.y[1]-s.y[0],w:s.x[1]-s.x[0]+2*(RADIUS-CREW_RADIUS),d:s.z[1]-s.z[0]+2*(RADIUS-CREW_RADIUS)}));

/**
 * Everyday boarding: a quiet start, a supported walk to the gangway, across it,
 * then up the ship's real stairs to the passenger deck. Alighting reverses those
 * stages. The ordinary player animator supplies the gait; this owns foot placement
 * and body heading while the player's view stays independent. A failed plan stays a failure.
 */
export function createPlayerFerryWalk({run,player,transfer,sample,prepare=()=>{},landing=()=>null,pace=null,turn=null,firstApproach=null}){
 const boat=run.ferry,record={g:player},feet=createFerryWalk(run),up=new THREE.Vector3(0,1,0);
 let walk=null,last={moving:false,speed:0,done:false,blocked:null,stage:null,climb:false},rejectedFirstApproach=null;
 const access=()=>transfer.access();
 const local=()=>{boat.updateWorldMatrix(true,false);return boat.worldToLocal(player.position.clone()).toArray();};
 const world=p=>{boat.updateWorldMatrix(true,false);return boat.localToWorld(new THREE.Vector3(...p));};
 const heading=()=>{const f=player.getWorldDirection(new THREE.Vector3());return Math.atan2(f.x,f.z);};
 const face=yaw=>{const q=new THREE.Quaternion().setFromAxisAngle(up,yaw);if(player.parent)q.premultiply(player.parent.getWorldQuaternion(new THREE.Quaternion()).invert());player.quaternion.copy(q);};
 const open=w=>{const a=access();return a.open&&a.berth===w.berth?a:null;};
 function restoreTurn(state){
  const cancel=state?.surfaceCancelPublished;if(cancel&&player.userData.surfaceTurn?.owner===cancel.owner){if(cancel.had)player.userData.surfaceTurn=cancel.value;else delete player.userData.surfaceTurn;}if(state)state.surfaceCancelPublished=null;
  const owner=state?.surfaceTurnOwner;if(!owner)return;
  if(player.userData.surfaceTurn?.owner===owner){const before=state.surfaceTurnPrevious;if(before?.had)player.userData.surfaceTurn=before.value;else delete player.userData.surfaceTurn;}
  state.surfaceTurnId=state.surfaceTurnOwner=state.surfaceTurnRetire=null;state.surfaceTurnPrevious=null;
 }
 function restorePreparedSurface(state,options={}){
  if(!turn||!state?.surfaceBefore||options.handoff||player.userData.surfaceMotionOwner!==state.surfaceOwner)return;
  const before=state.surfaceBefore,u=player.userData;for(const key of['surfacePlan','surfaceSpeed','groundSample','surfaceMotionOwner']){if(before[key].had)u[key]=before[key].value;else delete u[key];}
 }
 function cancelPhysicalTurn(state,options){
  if(!turn||!state)return true;if(options?.handoff&&(!options.owner||player.userData.surfaceMotionOwner!==options.owner||options.owner===state.surfaceOwner))throw new Error('A sampler handoff needs the explicit new current owner');if(typeof turn.cancel!=='function')throw new Error('A physical turn hook requires supported cancellation');
  const owner=state.surfaceTurnPhysicalOwner||state.surfaceTurnOwner||(state.surfaceCancelOwner||={}),result=turn.cancel(record,owner,options);
  if(result?.clock&&result.clock.owner!==owner)throw new Error('Cancellation returned a foreign turn owner');
  if(result?.clock&&(!player.userData.surfaceTurn||player.userData.surfaceTurn.owner===owner)){if(state.surfaceTurnOwner!==owner&&!state.surfaceCancelPublished)state.surfaceCancelPublished={owner,had:Object.hasOwn(player.userData,'surfaceTurn'),value:player.userData.surfaceTurn};player.userData.surfaceTurn=result.clock;}
  return result?.settled===true;
 }
 function stop(blocked=null,options={}){
  if(turn&&walk){walk.cancelReason=blocked;walk.cancelOptions=options;if(!cancelPhysicalTurn(walk,options)){walk.phase='cancelling-turn';walk.speed=0;return last={moving:false,speed:0,done:false,blocked:null,stage:'cancelling-turn',climb:false,selfDistance:0};}}
  const cancelled=transfer.cancel?.(record,options);if(cancelled===false&&walk){walk.phase='cancelling-turn';walk.speed=0;return last={moving:false,speed:0,done:false,blocked:null,stage:'cancelling-turn',climb:false,selfDistance:0};}
  restoreTurn(walk);restorePreparedSurface(walk,options);walk=null;player.userData.climbing=false;last={moving:false,speed:0,done:!blocked,blocked,stage:null,climb:false};return last;
 }
 function deckRoute(to,next){
  restoreTurn(walk);
  const vehicles=(run.vehicleObstacles?.()||[]).map(c=>({...c,w:c.w+2*(RADIUS-CREW_RADIUS),d:c.d+2*(RADIUS-CREW_RADIUS)}));
  const route=crewRoute(local(),to,{obstacles:[...clearance,...vehicles]});
  if(!route.ok)return stop(route.reason||'There is no clear walking route on the ferry.');
  // The cached graph admits joins within the ordinary step tolerance. Resolve
  // their actual wider-player floor now, including a stair's half-riser at its
  // foot/head, so completion never waits for an unprojected point below a tread.
  for(const p of route.path){
   if(p.climb)continue;
   const floor=crewFloorsAt(p.pos[0],p.pos[2],RADIUS).filter(f=>Math.abs(f.y-p.pos[1])<=.160001).sort((u,v)=>Math.abs(u.y-p.pos[1])-Math.abs(v.y-p.pos[1]))[0];
   if(!floor)return stop('The passenger route has no supported floor.');p.pos[1]=floor.y;
  }
  // The crew's graph also serves the wider player, but its joins are accepted
  // only if the player's entire standing envelope fits along them.
  const obstacles=run.vehicleObstacles?.()||[];
  if(route.path.some((p,i)=>p.climb?crewBlocked(p.pos,RADIUS)||crewObstacleAt(p.pos,obstacles,RADIUS):i&&!crewWalkSegment(route.path[i-1].pos,p.pos,RADIUS,obstacles)))return stop('The passenger walking route is too narrow.');
  walk.phase='deck';walk.path=route.path;walk.index=1;walk.next=next;walk.speed=0;walk.headingTurn=null;return true;
 }
 function startTransfer(direction,{clear=false}={}){
  let result;
  if(pace){const incoming=walk.phase==='approach'?walk.speed:(Number(player.userData.surfaceSpeed)||0);result=transfer.start(record,direction,turn?{initialSpeed:incoming,surfaceOwner:walk.surfaceOwner}:{initialSpeed:incoming});}
  else result=transfer.start(record,direction);
  if(result===false||result?.ok===false){
   if(!open(walk))return stop(result?.reason||'The passenger gangway is not open.');
   walk.phase='waiting-gangway';walk.clear=clear;return true;
  }
  walk.phase='gangway';walk.clear=clear;return true;
 }
 function shoreRoute(to,next){
  restoreTurn(walk);
  walk.phase='planning';walk.next=next;walk.speed=0;walk.headingTurn=null;
  walk.plan=createWalkingRoute({start:player.position,goal:point(to),cell:.35,sample:(x,z)=>sample(x,z,RADIUS)});
  return true;
 }
 function begin(direction,berth=run.berth,{clear=false}={}){
  if(walk)return false;
  const a=access();if(!a.open||a.berth!==berth)return false;
  const surfaceOwner=turn||firstApproach?{}:null,surfaceBefore=turn||firstApproach?Object.fromEntries(['surfacePlan','surfaceSpeed','groundSample','surfaceMotionOwner'].map(key=>[key,{had:Object.hasOwn(player.userData,key),value:player.userData[key]}])):null;
  if(firstApproach){
   if(direction!=='board'||clear||turn)throw new Error('V08 declares only the initial straight shore approach, not turns/alighting');
   const goal=transfer.waitingPoint?transfer.waitingPoint(record):a.foot,route=createWalkingRoute({start:player.position,goal:point(goal),cell:.35,sample:(x,z)=>sample(x,z,RADIUS)});
   // Pure planning finishes BEFORE the next native update; there are no extra warm poses.
   for(let i=0;i<200&&route.status!=='found'&&route.status!=='unreachable';i++)route.step(600);
   if(route.status!=='found'||route.reason!=='goal-reached'){rejectedFirstApproach={stage:'rejected-pure-route',status:route.status,reason:route.reason,start:player.position.toArray(),goal:point(goal).toArray(),done:false};return false;}
   const path=route.path.map(p=>({pos:[p.x,p.y,p.z]})),geometry=firstApproachGeometry(path,firstApproach.phase(record));if(!geometry){rejectedFirstApproach={stage:'rejected-declared-route-geometry',retainedRoute:path,phase:firstApproach.phase(record),done:false};return false;}
   const wanted=Math.atan2(-geometry.axis.x,-geometry.axis.z);if(Math.abs(headingDifference(heading(),wanted))>1e-12)throw new Error('First approach would require an unadmitted initial turn');
   const plan=prepare({direction,berth,surfaceOwner,route:path,geometry,stepSpanHorizontal:geometry.stepSpanHorizontal,postureDrop:.040497670094602485}),clock=createFirstApproachClock({geometry,plan});
   if(!clock)throw new Error('First approach has no exact body-derived root clock');
   player.userData.surfaceMotionOwner=surfaceOwner;record.surfaceMotionOwner=surfaceOwner;
   walk={direction,berth,phase:'first-approach-preparing',speed:0,clear:false,surfaceOwner,surfaceBefore,path,index:1,next:'queue',first:{geometry,clock,owner:{},tick:0,consumed:false}};
   return true;
  }
  if(pace)prepare(turn?{direction,berth,surfaceOwner}:{direction,berth});else prepare();if(turn){player.userData.surfaceMotionOwner=surfaceOwner;record.surfaceMotionOwner=surfaceOwner;}
  last={moving:false,speed:0,done:false,blocked:null,stage:null,climb:false};
  walk={direction,berth,phase:null,speed:0,clear,surfaceOwner,surfaceBefore,surfaceOwned:turn?{plan:player.userData.surfacePlan,sample:player.userData.groundSample}:null};
  if(clear)return startTransfer(direction,{clear})===true;
  if(direction==='alight'){
   // Reserve before approaching either end. Otherwise an alighter could wait
   // at the inboard endpoint while a boarder is walking straight toward it.
   if(transfer.available&&!transfer.available(record)){walk.phase='waiting-deck-access';return true;}
   return deckRoute(boat.worldToLocal(point(a.deck)).toArray(),'gangway')===true;
  }
  return transfer.waitingPoint?shoreRoute(transfer.waitingPoint(record),'queue'):shoreRoute(a.foot,'gangway');
 }
 function finishStage(){
  if(walk.phase==='approach'){
   if(walk.next==='queue'){walk.phase='waiting-access';return true;}
   return walk.next==='gangway'?startTransfer('board'):stop();
  }
  if(walk.phase==='gangway'){
   restorePreparedSurface(walk);
   if(walk.clear&&walk.direction==='board')return stop();
   if(walk.direction==='alight'){
    // Keep the short shore clearance exclusive too: the next boarder must not
    // reach the foot while this passenger is still standing on it.
    transfer.available?.(record);const to=landing(walk.berth);return to?shoreRoute(to,'done'):stop();
   }
   return deckRoute(boat.userData.passengerDeck||[1.3,boat.userData.deckY??1.01,.2],'done');
  }
  if(walk.phase==='deck'&&walk.next==='gangway')return startTransfer('alight');
  return stop();
 }
 function step(dt){
  if(!walk)return {...last,moving:false,speed:0,selfDistance:0};
  if(walk.phase==='cancelling-turn')return stop(walk.cancelReason,walk.cancelOptions);
  const from=player.position.clone(),elapsed=Math.min(.1,Math.max(0,dt));
  if(!elapsed)return {moving:false,speed:0,done:false,blocked:null,stage:walk.phase,climb:false};
  if(walk.first)return stepFirstApproach(elapsed,from);
  if(walk.phase==='waiting-deck-access'){
   const a=open(walk);if(!a)return stop('The passenger gangway has closed.');
   if(transfer.available(record))deckRoute(boat.worldToLocal(point(a.deck)).toArray(),'gangway');
   return {moving:false,speed:0,done:!walk,blocked:walk?null:last.blocked,stage:walk?.phase||null,climb:false};
  }
  if(walk.phase==='waiting-access'){
   const a=open(walk);if(!a)return stop('The passenger gangway has closed.');
   if(!transfer.available||transfer.available(record))shoreRoute(a.foot,'gangway');
   return {moving:false,speed:0,done:false,blocked:null,stage:walk.phase,climb:false};
  }
  if(walk.phase==='waiting-gangway'){
   startTransfer(walk.direction,{clear:walk.clear});
   return {moving:false,speed:0,done:!walk,blocked:walk?null:last.blocked,stage:walk?.phase||null,climb:false};
  }
  // An approach never holds the ship for a passenger still ashore. A stale menu
  // or a changed berth cannot start a crossing after access has closed.
  if(walk.phase!=='gangway'&&(walk.phase==='deck'&&walk.direction==='alight'||['planning','approach'].includes(walk.phase)&&walk.direction==='board')&&!open(walk))return stop('The passenger gangway has closed.');
  if(walk.phase==='planning'){
   walk.plan.step(600);
   if(walk.plan.status==='unreachable'||walk.plan.status==='found'&&walk.plan.reason!=='goal-reached')return stop('There is no clear walking route to the passenger gangway.');
   if(walk.plan.status==='found'){walk.path=walk.plan.path.map(p=>({pos:[p.x,p.y,p.z]}));walk.index=1;walk.plan=null;walk.phase='approach';}
   return {moving:false,speed:0,done:false,blocked:null,stage:walk.phase,climb:false};
  }
  if(walk.phase==='gangway'){
   const result=transfer.step(record,elapsed);
   if(result.blocked)return last={moving:false,speed:0,done:false,blocked:result.blocked,stage:'gangway',climb:false,selfDistance:result.selfDistance??0};
   if(result.done)finishStage();
   if(!walk&&last.blocked)return last;
   return last={moving:player.position.distanceTo(from)>EPS,speed:Math.hypot(player.position.x-from.x,player.position.z-from.z)/elapsed,done:!walk,blocked:null,stage:walk?.phase||null,climb:false,selfDistance:result.selfDistance??Math.hypot(player.position.x-from.x,player.position.z-from.z)};
  }
  if(walk.phase==='approach'&&walk.next==='gangway'){
   // The plank's foot moves slightly as its pitch follows the swell. Once the
   // actual plank supports the feet, its controller owns both height and route;
   // the cached shore path must not pull the feet back down to quay height.
   feet.update();const p=player.position,on=feet.floorAt(p.x,p.z,p.y,.035,RADIUS);
   if(on?.floor.part==='gangway'){
    startTransfer('board');
    if(!walk)return last;
    if(walk.phase==='gangway')return step(elapsed);
    return {moving:false,speed:0,done:false,blocked:null,stage:walk.phase,climb:false};
   }
  }
  let budget=elapsed,climb=false;
  while(walk&&budget>EPS&&walk.index<walk.path.length){
   const node=walk.path[walk.index],a=walk.phase==='deck'?local():player.position.toArray(),d=distance(a,node.pos);
   if(d<EPS){walk.index++;continue;}
   const facing=walk.phase==='deck'?world(node.pos):new THREE.Vector3(...node.pos),dx=facing.x-player.position.x,dz=facing.z-player.position.z;
   if(Math.hypot(dx,dz)>.001){
    const current=heading(),wanted=Math.atan2(-dx,-dz),delta=headingDifference(current,wanted);
    // Finish the current footfall before facing the next corner. Turning again
    // after a short final stride would leave that stride looking sideways.
    if(player.position.distanceTo(from)>EPS&&Math.abs(delta)>.02)break;
    const turning=stepHeadingTurn(walk.headingTurn,current,wanted,budget);
    if(turn&&(walk.surfaceTurnId||turning.turning)){
     // Do not mix a new physical turn into a frame that already translated.
     if(player.position.distanceTo(from)>EPS)break;
     if(!walk.surfaceTurnId){restoreTurn(walk);walk.surfaceTurnPrevious={had:Object.hasOwn(player.userData,'surfaceTurn'),value:player.userData.surfaceTurn};walk.surfaceTurnId={};walk.surfaceTurnOwner=walk.surfaceTurnId;walk.surfaceTurnPhysicalOwner=walk.surfaceTurnId;}
     const id=walk.surfaceTurnId;
     const accepted=turn(record,{id,currentYaw:current,targetYaw:wanted,remainingDistance:d,target:facing.toArray(),dt:budget});
     const clock=accepted?.clock;
     if(!accepted||!Number.isFinite(accepted.yaw)||typeof accepted.done!=='boolean'||!clock||!Object.isFrozen(clock)||clock.owner!==id||!Number.isFinite(clock.advance)||clock.advance<0||typeof clock.active!=='boolean'||typeof clock.holding!=='boolean')throw new Error('Physical player turn requires an accepted yaw and owned cumulative clock');
     player.userData.surfaceTurn=clock;face(accepted.yaw);walk.speed=0;
     if(accepted.done&&!accepted.blocked){walk.surfaceTurnRetire=id;walk.surfaceTurnId=null;walk.headingTurn=null;}
     // A hold, landing, and the terminal turn frame all consume this frame.
     // done includes the real landing and admission of the resumed stance.
     return last={moving:false,speed:0,done:false,blocked:accepted.blocked||null,stage:walk.phase,climb:false,selfDistance:0,turning:!accepted.done};
    }
    walk.headingTurn=turning.state;face(turning.yaw);budget-=turning.consumed;
    // The same everyday turn as the crew and gangway: flat angular velocity at
    // both ends, then the existing eased walking acceleration takes over.
    if(!turning.done){walk.speed=0;break;}
    if(budget<=EPS)break;
   }
   let remaining=d;for(let i=walk.index+1;i<walk.path.length;i++)remaining+=distance(walk.path[i-1].pos,walk.path[i].pos);
   const admitted=pace&&walk.phase==='approach'?pace(record):null;
   if(pace&&walk.phase==='approach'&&(!Number.isFinite(admitted)||admitted<=0))return last={moving:false,speed:0,done:false,blocked:'No physical walking pace is admitted',stage:walk.phase,climb:false};
   const maximum=admitted===null?SPEED:Math.min(SPEED,admitted),acceleration=admitted===null?ACCEL:maximum/.35;
   const stopping=walk.next==='done',target=Math.min(node.climb?.55:maximum,stopping?Math.sqrt(2*acceleration*remaining):maximum);
   walk.speed+=Math.max(-acceleration*budget,Math.min(acceleration*budget,target-walk.speed));
   const rate=Math.max(.001,walk.speed),amount=Math.min(d,rate*budget);let next=a.map((v,i)=>v+(node.pos[i]-v)*amount/d);
   if(walk.phase==='deck'){
    const obstacles=run.vehicleObstacles?.()||[];
    if(!node.climb){
     const source=crewFloorsAt(a[0],a[2],RADIUS).sort((u,v)=>Math.abs(u.y-a[1])-Math.abs(v.y-a[1]))[0];
     const supported=t=>{
      const p=a.map((v,i)=>v+(node.pos[i]-v)*t),floor=crewFloorsAt(p[0],p[2],RADIUS).filter(f=>Math.abs(f.y-p[1])<=.160001&&Math.abs(f.y-a[1])<=.240001).sort((u,v)=>Math.abs(u.y-p[1])-Math.abs(v.y-p[1]))[0];
      if(floor)p[1]=floor.y;return floor?{p,floor:floor.floor}:null;
     };
     const actual=supported(amount/d);
     if(!actual)return last={moving:false,speed:0,done:false,blocked:'The passenger route has no supported floor.',stage:'deck',climb:false};
     next=actual.p;
     const surfaceDistance=on=>{
      let threshold=0;
      if(source&&source.floor!==on.floor){
       const f=FERRY_FLOORS.find(f=>f.id===source.floor),y=Array.isArray(f.y)?f.y[0]+(f.y[1]-f.y[0])*(on.p[2]-f.z[0])/(f.z[1]-f.z[0]):f.y;
       threshold=on.p[1]-y;if(Math.abs(threshold)>FERRY_STEP+EPS)return Infinity;
      }
      return Math.hypot(on.p[0]-a[0],on.p[1]-a[1]-threshold,on.p[2]-a[2]);
     };
     // A graph edge can straddle a flat landing and a sloping stair. Interpolating
     // its endpoint heights would float over the landing. Stand on the actual
     // surface and shorten this stride to retain its measured 3D pace.
     if(surfaceDistance(actual)>amount+EPS){let lo=0,hi=amount/d,best=a;for(let k=0;k<14;k++){const mid=(lo+hi)/2,on=supported(mid);if(on&&surfaceDistance(on)<=amount){lo=mid;best=on.p;}else hi=mid;}next=best;}
    }
    if(node.climb?crewBlocked(next,RADIUS)||crewObstacleAt(next,obstacles,RADIUS):!crewWalkSegment(a,next,RADIUS,obstacles))return last={moving:false,speed:0,done:false,blocked:'The passenger walking route is obstructed.',stage:'deck',climb:false};
    player.position.copy(world(next));
   }else{
    const count=Math.max(1,Math.ceil(amount/.08));let previous=a[1];
    for(let i=1;i<=count;i++){
     const t=i/count,x=a[0]+(next[0]-a[0])*t,z=a[2]+(next[2]-a[2])*t,s=sample(x,z,RADIUS);
     if(s.blocked||!Number.isFinite(s.y)||Math.abs(s.y-previous)>.24+EPS)return last={moving:false,speed:0,done:false,blocked:'The route to the passenger gangway is obstructed.',stage:'approach',climb:false};
     previous=s.y;
    }
    player.position.set(next[0],previous,next[2]);
   }
   climb=!!node.climb;budget-=amount/rate;
   if(distance(next,node.pos)<EPS)walk.index++;
  }
  player.userData.climbing=climb;
  if(walk&&walk.index>=walk.path.length)finishStage();
  if(!walk&&last.blocked)return last;
  return last={moving:player.position.distanceTo(from)>EPS,speed:Math.hypot(player.position.x-from.x,player.position.z-from.z)/elapsed,done:!walk,blocked:null,stage:walk?.phase||null,climb,selfDistance:Math.hypot(player.position.x-from.x,player.position.z-from.z)};
 }
 function stepFirstApproach(dt,from){
  const current=walk,first=current.first,clock=first.clock;if(dt!==clock.dt)throw new Error('First approach requires its frozen60Hz clock');
  const fail=message=>last={moving:false,speed:0,done:false,blocked:message,stage:current.phase,climb:false,selfDistance:0};
  if(!open(current))return fail('The first retained shore approach lost actual ferry access.');
  if(!first.consumed){
   const preparation=firstApproach.preparation(record);if(preparation?.stage==='rejected')return fail('Actual preparation rejected the retained first approach.');
   if((preparation?.tick||0)<42)return last={moving:false,speed:0,done:false,blocked:null,stage:'first-approach-preparing',climb:false,selfDistance:0};
   if(preparation.tick!==42||preparation.stage!=='ready')return fail('The first approach missed its exact supported handoff tick.');
   if(firstApproach.consume(record,{clock,owner:first.owner})!==true)return fail('The whole first flight was not admitted and installed.');
   const installed=firstApproach.status(record);if(installed?.owner!==first.owner||installed.stage!=='installed-await-first-tick')return fail('Consume acknowledged without a real first approach installation.');
   first.consumed=true;current.surfaceOwner=first.owner;player.userData.surfaceMotionOwner=first.owner;record.surfaceMotionOwner=first.owner;
  }
  if(first.tick>=clock.totalTicks)return fail('A bounded supported queue endpoint requires its next explicit action.');
  const next=clock.rows[first.tick+1],previous=clock.rows[first.tick];if(player.position.distanceTo(previous.base)>1e-9)return fail('Actual root differs from retained shore schedule.');
  const amount=Math.hypot(next.base.x-from.x,next.base.z-from.z),count=Math.max(1,Math.ceil(amount/.08));let height=from.y;
  for(let i=1;i<=count;i++){const t=i/count,x=from.x+(next.base.x-from.x)*t,z=from.z+(next.base.z-from.z)*t,on=sample(x,z,RADIUS);if(on.blocked||!Number.isFinite(on.y)||Math.abs(on.y-height)>.24+EPS)return fail('The actual retained shore route is obstructed.');height=on.y;}
  if(Math.abs(height-next.base.y)>1e-12)return fail('The retained first approach left its declared flat real shore.');
  player.position.set(next.base.x,height,next.base.z);
  const selfDistance=Math.hypot(player.position.x-from.x,player.position.z-from.z);if(Math.abs(selfDistance-next.selfDistance)>1e-12)throw new Error('Actual first approach self distance differs from its admitted partial budget');
  first.tick++;current.speed=selfDistance/dt;player.userData.surfaceSpeed=current.speed;current.phase=first.tick>clock.count?'first-approach-queue-supported-tail':'first-approach';
  return last={moving:selfDistance>0,speed:current.speed,done:false,blocked:null,stage:current.phase,climb:false,selfDistance,approachCompleteReadyForNextAction:false};
 }
 // Capture partial approach/deck movement even when a later branch returns blocked; shared transfers already
 // provide their own distance excluding support carry. This extra field leaves all ordinary movement untouched.
 function advance(dt){
  const from=player.position.clone(),state=walk,result=step(dt);
  if(result.selfDistance===undefined)result.selfDistance=Math.hypot(player.position.x-from.x,player.position.z-from.z);
  // Retain the final consumed turn clock during a zero-travel pause. Clear it
  // only with the first real admitted translation; a missing callback cannot
  // accidentally insert one ordinary standing frame between the two actions.
  if(state?.surfaceTurnRetire&&result.selfDistance>0)restoreTurn(state);
  return result;
 }
 return {begin,step:advance,cancel:(options={})=>{if(walk?.first)throw new Error('V08 does not authorize discarding a supported first approach');return stop('Walking cancelled.',options);},access,
  get retainedFirstApproach(){const first=walk?.first;if(!first)return rejectedFirstApproach;const status=firstApproach.status(record);return{route:first.geometry.points.map(p=>p.toArray()),geometry:{length:first.geometry.length,stepSpanHorizontal:first.geometry.stepSpanHorizontal,phase0:first.geometry.phase0},clock:{count:first.clock.count,firstLanding:first.clock.firstLanding,totalTicks:first.clock.totalTicks,tailFrames:first.clock.tailFrames,dt:first.clock.dt,peak:first.clock.peak,cap:first.clock.cap,terminalPhase:first.clock.terminalPhase,rows:first.clock.rows.map(row=>({...row,base:row.base.toArray()}))},preparation:firstApproach.preparation(record),consumed:first.consumed,tick:first.tick,action:status,done:false,approachCompleteReadyForNextAction:status?.approachCompleteReadyForNextAction===true};},
  get active(){return !!walk;},get holdingAccess(){return !!walk&&(walk.phase==='gangway'||walk.phase==='deck'&&walk.direction==='alight');},
  get status(){const transferState=record.gangwayWalk,turn=transferState?.headingTurn||walk?.headingTurn;return {...last,stage:walk?.phase||last.stage,direction:walk?.direction||null,berth:walk?.berth||null,
   headingTurn:turn?{from:turn.from,target:turn.target,yaw:turn.yaw,duration:turn.duration,elapsed:turn.elapsed,waypoint:transferState?.index??walk?.index}:null};},
 };
}
