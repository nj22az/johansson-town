import {MAINLAND,mainlandWorld,shiosakiLaunchPose,launchAisle,launchRail,launchGangwayPlan} from '../world/mainland-plan.js';
import {MAINLAND_SCHOOL as S} from '../world/mainland-school.js';
import {townCalendarAt} from '../town-clock.js';
import {MAINLAND_SCHOOL_DAY as DAY,schoolWeekday,mainlandSchoolPhase,MAINLAND_SCHOOL_PHASES} from './mainland-school-day.js';

const at=(h,m=0)=>h*60+m;
const departs=MAINLAND.departures.town.find(m=>m>=at(7,18)&&m+MAINLAND.duration<=DAY.assembly),returns=MAINLAND.departures.mainland.find(m=>m>=DAY.dismissal);
export const VY_SCHOOL_FERRY=Object.freeze({
 leavesHome:at(7,11),outboundQueue:at(7,15),outboundBoard:at(7,18),departs,
 lands:departs+MAINLAND.duration,outboundDisembarked:at(7,47),schoolGate:at(8,9),enterClass:at(8,19),
 assembly:DAY.assembly,lesson:DAY.lesson,dismissal:DAY.dismissal,
 returnQueue:at(15,54),returnBoard:at(15,58),returns,homePort:returns+MAINLAND.duration,
 returnDisembarked:at(16,27),released:at(16,39),
});
export const HIGA_SCHOOL_FERRY=Object.freeze({...VY_SCHOOL_FERRY,
 leavesHome:at(7,6),outboundQueue:at(7,14),enterClass:at(8,18),dismissal:at(15,48),
});
const min=(m)=>((m%1440)+1440)%1440;
const clamp=t=>Math.max(0,Math.min(1,t));
const ease=t=>t*t*(3-2*t);
const fraction=(t,a,b)=>clamp((t-a)/(b-a));
const safe=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
const pos=(x,y,z)=>({x,y,z});
const yawOf=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)+Math.PI;
const worldPos=([x,y,z])=>{const [u,v]=mainlandWorld(x,z);return pos(u,y+MAINLAND.origin[1],v);};
const same=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.001;
const mstart=()=>pos(MAINLAND.minato.stand[0],.098,MAINLAND.minato.stand[1]);
export const VY_LAUNCH_SEAT=Object.freeze({x:.62,z:-2.84,height:.346,front:.19});

// The alley between the loft and the house's limestone windbreak. A straight walk
// down z=21 would run through the mint house. These points are shared by both walks.
export const VY_SHIOSAKI_ROUTE=Object.freeze([
 [0,0,-23],MAINLAND.landing,[0,0,16.75],[21.03,0,16.75],[21.03,0,21],...S.outdoorRoute.slice(1)
].map(Object.freeze));
const inland=VY_SHIOSAKI_ROUTE.map(worldPos),inClass=S.classroomRoute.map(worldPos);
const porch=inClass[0],deskSide=inClass.at(-1),deskSeat=worldPos(S.pupilSeat);
const schoolYard=worldPos([30.35,0,25.9]);

const routeCache=new WeakMap();
function routeMeasure(points){
 if(routeCache.has(points))return routeCache.get(points);
 const segments=[];let total=0;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],len=Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z);
  if(len>1e-4){segments.push({a,b,len,first:total});total+=len;}
 }
 const result={total,segments};routeCache.set(points,result);return result;
}
function routeAt(points,t){
 const {total,segments}=routeMeasure(points);
 if(!total)return {...points[0],yaw:0};
 const d=total*clamp(t),{a,b,len,first}=segments.find(s=>s.first+s.len>=d)??segments.at(-1);
 const v=clamp((d-first)/len);
 return {...pos(a.x+v*(b.x-a.x),a.y+v*(b.y-a.y),a.z+v*(b.z-a.z)),yaw:yawOf(a,b)};
}
const walking=(path,seconds,speed=1.04)=>{
 const {total}=routeMeasure(path),t=total?clamp(seconds*speed/total):1;
 return {...routeAt(path,t),walking:t>0&&t<1};
};
const walkIn=Object.freeze([schoolYard,...inClass]);
const walkOut=Object.freeze([...inClass].reverse().concat([...inland].reverse().slice(1)));
export const HIGA_CLASS_ROUTE=Object.freeze([...S.classroomRoute.slice(0,3),
 Object.freeze([38.73,0,31.28]),Object.freeze([38.73,0,33.85])]);
const higaClass=HIGA_CLASS_ROUTE.map(worldPos),higaStand=higaClass.at(-1);
const higaIn=[schoolYard,...higaClass],higaOut=[...higaClass].reverse().concat([...inland].reverse().slice(1));
/** Read the same launch path as the renderer. The caller can inject the live pose
 * (including bob); 0.34 metres above global ground datum is the authored deck. */
export function vyOnShiosakiLaunch(from,progress){
 const p=shiosakiLaunchPose(progress,from);return {...p,y:.35};
}
function passengerAt(centre,dx,dz){
 const c=Math.cos(centre.yaw),s=Math.sin(centre.yaw);
 return {...centre,x:centre.x+c*dx+s*dz,z:centre.z-s*dx+c*dz};
}
export function vyLaunchSeat(centre){return passengerAt(centre,VY_LAUNCH_SEAT.x,VY_LAUNCH_SEAT.z);}
export function vyCommutePhase(minutes,weekday=townCalendarAt(minutes).weekday,C=VY_SCHOOL_FERRY){
 const t=min(minutes);if(!schoolWeekday(weekday)||!Number.isFinite(t)||t<C.leavesHome||t>=C.released)return null;
 if(t<C.outboundQueue)return 'walk-to-minato-wharf';
 if(t<C.outboundBoard)return 'wait-at-minato-wharf';
 if(t<C.departs)return 'board-minato-launch';
 if(t<C.lands)return 'outbound-ferry';
 if(t<C.outboundDisembarked)return 'disembark-at-shiosaki';
 if(t<C.schoolGate)return 'walk-to-school';
 if(t<C.enterClass)return 'school-veranda';
 if(t<C.lesson)return 'enter-classroom';
 if(t<C.dismissal)return 'in-school';
 if(t<C.returnQueue)return 'walk-to-shiosaki-wharf';
 if(t<C.returnBoard)return 'wait-at-shiosaki-wharf';
 if(t<C.returns)return 'board-shiosaki-launch';
 if(t<C.homePort)return 'return-ferry';
 if(t<C.returnDisembarked)return 'disembark-at-minato';
 return 'walk-back-in-minato';
}

const activity={
 'walk-to-minato-wharf':'walking to the school ferry', 'wait-at-minato-wharf':'waiting for the school ferry',
 'board-minato-launch':'boarding the Shiosaki ferry', 'outbound-ferry':'on the ferry to school',
 'disembark-at-shiosaki':'stepping ashore in Shiosaki', 'walk-to-school':'walking from the ferry to school',
 'school-veranda':'changing shoes before assembly', 'enter-classroom':'heading to her desk',
 'in-school':'at her desk', 'walk-to-shiosaki-wharf':'walking to the ferry after school',
 'wait-at-shiosaki-wharf':'waiting for the ferry home','board-shiosaki-launch':'boarding the ferry home',
 'return-ferry':'on the ferry home', 'disembark-at-minato':'stepping ashore in Minato','walk-back-in-minato':'walking home from the school ferry',
};
const schoolPhases=new Set(['school-veranda','enter-classroom','in-school']);
const boatPhases=new Set(['outbound-ferry','return-ferry']);
const walkPhases=new Set(['walk-to-minato-wharf','board-minato-launch','disembark-at-shiosaki','walk-to-school',
 'enter-classroom','walk-to-shiosaki-wharf','board-shiosaki-launch','disembark-at-minato','walk-back-in-minato']);

export function createVyMainlandCommute({person=()=>null,minatoHome=()=>null,minatoReturn=minatoHome,groundAt=()=>0,
 minatoPath=()=>[],launchPose=vyOnShiosakiLaunch,ensureMainland=()=>{},isPlayer=()=>false,
 weekdayAt=m=>townCalendarAt(m).weekday,releaseActivity=()=>{},gangwayRoute=null,teacher=false}={}){
 const C=teacher?HIGA_SCHOOL_FERRY:VY_SCHOOL_FERRY,seatX=teacher?-.62:VY_LAUNCH_SEAT.x;
 const shipSeat=c=>passengerAt(c,seatX,VY_LAUNCH_SEAT.z);
 const entering=teacher?higaIn:walkIn,leaving=teacher?higaOut:walkOut;
 const marker=teacher?'commutingHiga':'commutingVy';
 let state=null,owned=null,lastDay=null,cachedIn=null,cachedOut=null,prepared=false,lastMinute=null,attemptIn=null,attemptOut=null;
 function reset(p){
  if(!p)return;const u=p.g.userData;
  for(const key of ['mainlandCommuteControlled',marker,'commuterAboard','socialPose','seatHeight','seatFront','chairBlend','floorHeight'])delete u[key];
  u.walking=false;
  p.path=[];p.steps=[];p.phaseKey=null;p.initialised=true;
 }
 function release(){if(owned)reset(owned);state=null;owned=null;}
 function fromMinato(raw){
  if(!raw)return null;const p=Array.isArray(raw)?{x:raw[0],z:raw.length===3?raw[2]:raw[1]}:raw;
  const y=groundAt(p.x,p.z);return safe({...p,y})?{x:p.x,y,z:p.z}:null;
 }
 function walkingRoute(from,to){
  if(!from||!to)return null;if(same(from,to))return [from];
  const course=minatoPath({x:from.x,z:from.z},{x:to.x,z:to.z});
  if(!course?.length)return null;
  const path=course.map(fromMinato);if(path.some(p=>!p))return null;
  // Do not fall back to a straight line or close a path across a solid teleported endpoint.
  if(Math.hypot(path.at(-1).x-to.x,path.at(-1).z-to.z)>.19)return null;
  return [from,...path];
 }
 function boardLine(shore,centre,elapsed,window,reverse=false,port='town'){
  const seat=shipSeat(centre),aisle=launchAisle(centre,seatX),rail=launchRail(centre);
  const shoreLink=gangwayRoute?.(port,shore,centre,rail)??launchGangwayPlan(port,shore,centre,rail);
  const approach=[...shoreLink,aisle,seat],route=reverse?approach.reverse():approach,{total}=routeMeasure(route);
  const transition=1.1,duration=total/.82,offset=teacher?14:0;
  if(reverse)elapsed=Math.max(0,elapsed-offset);else window=Math.max(0,window-offset);
  const begin=reverse?transition:Math.max(0,window-duration-transition);
  if(reverse&&elapsed<transition)return {...seat,yaw:centre.yaw+Math.PI,blend:1-ease(elapsed/transition),walking:false,seatKind:'launch'};
  if(!reverse&&elapsed>window-transition)return {...seat,yaw:centre.yaw+Math.PI,blend:ease((elapsed-(window-transition))/transition),walking:false,seatKind:'launch'};
  return walking(route,Math.max(0,elapsed-begin),.82);
 }
 function seatBlend(t,from,to,reverse=false){
  const u=ease(fraction(t,from,to)),blend=reverse?1-u:u;
  const p=routeAt([deskSide,deskSeat],blend);
  return {...p,yaw:S.pupilFacing,blend};
 }
 function update(_dt,minutes){
  const weekday=weekdayAt(minutes);const phase=vyCommutePhase(minutes,weekday,C),p=person(),g=p?.g;
  if(!phase||!g||isPlayer()||g.userData.inHome){release();return false;}
  const t=min(minutes),day=Math.floor(minutes/1440);
  if(lastDay!==day||lastMinute!==null&&minutes<lastMinute){
   cachedIn=null;cachedOut=null;attemptIn=null;attemptOut=null;prepared=false;lastDay=day;
  }
  lastMinute=minutes;
  const needsMainland=t>=C.departs&&t<C.homePort;
  if(needsMainland&&!prepared){ensureMainland();prepared=true;}
  const starting=mstart(),queue=teacher?pos(starting.x-.64,starting.y,starting.z):starting,pier=inland[0],readLaunch=(from,progress)=>launchPose(from,progress)??vyOnShiosakiLaunch(from,progress);
  let pose=null,walk=walkPhases.has(phase),detail=activity[phase],aboard=boatPhases.has(phase);
  switch(phase){
  case 'walk-to-minato-wharf':
   if(!cachedOut&&attemptOut!==Math.floor(t)){attemptOut=Math.floor(t);cachedOut=walkingRoute(fromMinato(minatoHome()),queue);}
   if(!cachedOut){release();return false;} // A measured routing failure is not a license to go through a wall.
   pose=walking(cachedOut,(t-C.leavesHome)*60);if(!pose.walking)detail=activity['wait-at-minato-wharf'];break;
  case 'wait-at-minato-wharf':pose={...queue,yaw:MAINLAND.minato.facing};break;
  case 'board-minato-launch':pose=boardLine(queue,readLaunch('town',0),(t-C.outboundBoard)*60,(C.departs-C.outboundBoard)*60);break;
  case 'outbound-ferry':pose={...shipSeat(readLaunch('town',fraction(t,C.departs,C.lands))),blend:1,seatKind:'launch'};break;
  case 'disembark-at-shiosaki':pose=boardLine(pier,readLaunch('town',1),(t-C.lands)*60,(C.outboundDisembarked-C.lands)*60,true,'mainland');break;
  case 'walk-to-school':pose=walking(inland,(t-C.outboundDisembarked)*60);if(!pose.walking)detail='waiting under the school veranda';break;
  case 'school-veranda':
   if(t<C.assembly)pose={...porch,yaw:0};
   else{pose=walking([porch,schoolYard],(t-C.assembly)*60);detail='morning assembly';}
   break;
  case 'enter-classroom':{
   if(teacher){pose=walking(entering,(t-C.enterClass)*60);detail='getting the harbour lesson ready';break;}
   const first=C.lesson-1/60;
   if(t<first)pose=walking(walkIn,(t-C.enterClass)*60);
   else{pose=seatBlend(t,first,C.lesson);walk=false;}
   break;
  }
  case 'in-school':
   if(teacher){pose={...higaStand,yaw:Math.PI/2,walking:false};detail=t>=DAY.dismissal?'marking the class’s work':'teaching Vy’s class at Shiosaki Elementary';break;}
   pose={...deskSeat,yaw:S.pupilFacing,blend:1};
   detail=MAINLAND_SCHOOL_PHASES[mainlandSchoolPhase(minutes,weekday)]?.replace(/[.]$/,'')||detail;
   break;
  case 'walk-to-shiosaki-wharf':{
   if(teacher){pose=walking(leaving,(t-C.dismissal)*60);if(!pose.walking)detail=activity['wait-at-shiosaki-wharf'];break;}
   const rise=C.dismissal+1/60;
   if(t<rise){pose=seatBlend(t,C.dismissal,rise,true);walk=false;}
   else {pose=walking(walkOut,(t-rise)*60);if(!pose.walking)detail=activity['wait-at-shiosaki-wharf'];}
   break;
  }
  case 'wait-at-shiosaki-wharf':pose={...pier,yaw:0};break;
  case 'board-shiosaki-launch':pose=boardLine(pier,readLaunch('mainland',0),(t-C.returnBoard)*60,(C.returns-C.returnBoard)*60,false,'mainland');break;
  case 'return-ferry':pose={...shipSeat(readLaunch('mainland',fraction(t,C.returns,C.homePort))),blend:1,seatKind:'launch'};break;
  case 'disembark-at-minato':pose=boardLine(starting,readLaunch('mainland',1),(t-C.homePort)*60,(C.returnDisembarked-C.homePort)*60,true);break;
  case 'walk-back-in-minato':
   if(!cachedIn&&attemptIn!==Math.floor(t)){attemptIn=Math.floor(t);cachedIn=walkingRoute(starting,fromMinato(minatoReturn()));}
   if(!cachedIn){release();return false;}
   pose=walking(cachedIn,(t-C.returnDisembarked)*60);break;
  }
  if(!safe(pose)){release();return false;}
  const u=g.userData;
  if(!owned){
   owned=p;releaseActivity(p);
   for(const key of ['standSeat','standPose','heldItem','tool','sleeping','waking','indoors'])delete u[key];
  }
  const holding=!!(u.playerConversation||u.chatHold),hold=holding&&state?.phase===phase&&!aboard;
  if(!hold){g.position.set(pose.x,pose.y,pose.z);if(Number.isFinite(pose.yaw))g.rotation.y=pose.yaw+(aboard?Math.PI:0);}
  g.visible=true;u.walking=(pose.walking??walk)&&!hold;u.mainlandCommuteControlled=true;u[marker]=phase;
  u.activity=detail;u.place=schoolPhases.has(phase)?'mainland-school':aboard?'shiosaki-ferry':phase;
  if(aboard)u.commuterAboard=true;else delete u.commuterAboard;
  if(pose.blend>0){
   u.floorHeight=0;u.socialPose='Sit';u.seatHeight=pose.seatKind==='launch'?VY_LAUNCH_SEAT.height:.396;u.seatFront=pose.seatKind==='launch'?VY_LAUNCH_SEAT.front:.18;u.chairBlend=pose.blend;
  }else if(!hold){
   for(const key of ['socialPose','seatHeight','seatFront','chairBlend','floorHeight'])delete u[key];
  }
  state={phase,x:g.position.x,y:g.position.y,z:g.position.z,aboard,seated:pose.blend===1,walking:u.walking};
  return true;
 }
 return {update,release,snapshot:()=>state?{...state}:null};
}
