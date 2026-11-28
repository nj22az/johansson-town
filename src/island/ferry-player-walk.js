import * as THREE from '../../vendor/three.module.js';
import {createWalkingRoute} from '../navigation/walking-route.js';
import {crewRoute,crewWalkSegment,crewBlocked,crewObstacleAt,crewFloorsAt,CREW_RADIUS} from '../people/ferry-crew-walk.js';
import {createFerryWalk,FERRY_SOLIDS,FERRY_FLOORS,FERRY_STEP} from '../world/ferry-walk.js';
import {stepHeadingTurn,headingDifference} from '../people/heading-turn.js';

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
export function createPlayerFerryWalk({run,player,transfer,sample,prepare=()=>{},landing=()=>null}){
 const boat=run.ferry,record={g:player},feet=createFerryWalk(run),up=new THREE.Vector3(0,1,0);
 let walk=null,last={moving:false,speed:0,done:false,blocked:null,stage:null,climb:false};
 const access=()=>transfer.access();
 const local=()=>{boat.updateWorldMatrix(true,false);return boat.worldToLocal(player.position.clone()).toArray();};
 const world=p=>{boat.updateWorldMatrix(true,false);return boat.localToWorld(new THREE.Vector3(...p));};
 const heading=()=>{const f=player.getWorldDirection(new THREE.Vector3());return Math.atan2(f.x,f.z);};
 const face=yaw=>{const q=new THREE.Quaternion().setFromAxisAngle(up,yaw);if(player.parent)q.premultiply(player.parent.getWorldQuaternion(new THREE.Quaternion()).invert());player.quaternion.copy(q);};
 const open=w=>{const a=access();return a.open&&a.berth===w.berth?a:null;};
 function stop(blocked=null){transfer.cancel?.(record);walk=null;player.userData.climbing=false;last={moving:false,speed:0,done:!blocked,blocked,stage:null,climb:false};return last;}
 function deckRoute(to,next){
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
  const result=transfer.start(record,direction);
  if(result===false||result?.ok===false){
   if(!open(walk))return stop(result?.reason||'The passenger gangway is not open.');
   walk.phase='waiting-gangway';walk.clear=clear;return true;
  }
  walk.phase='gangway';walk.clear=clear;return true;
 }
 function shoreRoute(to,next){
  walk.phase='planning';walk.next=next;walk.speed=0;walk.headingTurn=null;
  walk.plan=createWalkingRoute({start:player.position,goal:point(to),cell:.35,sample:(x,z)=>sample(x,z,RADIUS)});
  return true;
 }
 function begin(direction,berth=run.berth,{clear=false}={}){
  if(walk)return false;
  const a=access();if(!a.open||a.berth!==berth)return false;
  prepare();
  last={moving:false,speed:0,done:false,blocked:null,stage:null,climb:false};
  walk={direction,berth,phase:null,speed:0,clear};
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
  if(!walk)return {...last,moving:false,speed:0};
  const from=player.position.clone(),elapsed=Math.min(.1,Math.max(0,dt));
  if(!elapsed)return {moving:false,speed:0,done:false,blocked:null,stage:walk.phase,climb:false};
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
   if(result.blocked)return last={moving:false,speed:0,done:false,blocked:result.blocked,stage:'gangway',climb:false};
   if(result.done)finishStage();
   if(!walk&&last.blocked)return last;
   return last={moving:player.position.distanceTo(from)>EPS,speed:Math.hypot(player.position.x-from.x,player.position.z-from.z)/elapsed,done:!walk,blocked:null,stage:walk?.phase||null,climb:false};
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
    walk.headingTurn=turning.state;face(turning.yaw);budget-=turning.consumed;
    // The same everyday turn as the crew and gangway: flat angular velocity at
    // both ends, then the existing eased walking acceleration takes over.
    if(!turning.done){walk.speed=0;break;}
    if(budget<=EPS)break;
   }
   let remaining=d;for(let i=walk.index+1;i<walk.path.length;i++)remaining+=distance(walk.path[i-1].pos,walk.path[i].pos);
   const stopping=walk.next==='done',target=Math.min(node.climb?.55:SPEED,stopping?Math.sqrt(2*ACCEL*remaining):SPEED);
   walk.speed+=Math.max(-ACCEL*budget,Math.min(ACCEL*budget,target-walk.speed));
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
  return last={moving:player.position.distanceTo(from)>EPS,speed:Math.hypot(player.position.x-from.x,player.position.z-from.z)/elapsed,done:!walk,blocked:null,stage:walk?.phase||null,climb};
 }
 return {begin,step,cancel:()=>stop('Walking cancelled.'),access,
  get active(){return !!walk;},get holdingAccess(){return !!walk&&(walk.phase==='gangway'||walk.phase==='deck'&&walk.direction==='alight');},
  get status(){const transferState=record.gangwayWalk,turn=transferState?.headingTurn||walk?.headingTurn;return {...last,stage:walk?.phase||last.stage,direction:walk?.direction||null,berth:walk?.berth||null,
   headingTurn:turn?{from:turn.from,target:turn.target,yaw:turn.yaw,duration:turn.duration,elapsed:turn.elapsed,waypoint:transferState?.index??walk?.index}:null};},
 };
}
