import {MAINLAND,mainlandWorld,shiosakiLaunchPose,launchGangwayPlan,launchAisle,launchRail} from '../world/mainland-plan.js';
import {mainlandResidenceFor} from './mainland-residency.js';

const H=(h,m=0)=>h*60+m, DAY=1440;
const job=(first,last,note,release='blocked')=>Object.freeze({first,last,note,release});
/** Existing public commitments are not erased to make the ferry fit. */
export const MIGRANT_COMMITMENTS=Object.freeze({
 'Mrs Sato':job(H(5,30),H(15),'Fish before the stock pot; keeps the ramen counter and its wash-up.','shuttle'),
 'Nhung':job(H(8,45),H(17),'Minato emergency room and the after-hours telephone require island coverage.'),
 'Kōji':job(H(4,30),H(18,30),'The earliest launch lands after auction; ship relief weeks keep the working berth.'),
 Riku:job(H(8,15),H(15,30),'School is on his new shore once his guardians are rehoused.','household-gate'),
 'Miss Higa':job(H(8,15),H(15,48),'Teaches on the mainland and commutes from Minato; retain her household until a move is coordinated.'),
 Christina:job(H(6,45),H(20),'Coffee is served in the bathhouse lobby; Minato also needs her established J-Mart shifts.'),
 Erik:job(H(5,30),H(21),'Must cover the chief watch, sleeps aboard when on relief, late izakaya on shore days.'),
 'Ms Uezu':job(H(6,5),H(23,15),'Commutes at rota change; the week on and existing ship controls remain aboard.','rota'),
 'Ms Ganaha':job(H(8),H(22,15),'Laundry before post; the last launch leaves before her window closes.'),
 'Officer Mori':job(H(16),H(26),'Night patrol finishes the following day. Keep the public station and handover.'),
 Sverker:job(H(6),H(21),'The harbour office and night lines must stay covered.'),
});
export function migrantCommitment(name){
 const c=MIGRANT_COMMITMENTS[name],house=mainlandResidenceFor(name);if(!c||!house)return null;
 const latestIn=MAINLAND.departures.mainland.filter(t=>t+MAINLAND.duration<=c.first-3).at(-1)??null;
 const earliestHome=MAINLAND.departures.town.find(t=>t>=c.last+9)??null;
 return {...c,home:house.id,old:house.old,latestIn,earliestHome,
  canKeepDailyPublicWork:latestIn!==null&&earliestHome!==null};
}
export const ACTIVE_MIGRANTS=Object.freeze(['Mrs Sato','Ms Uezu']);
const actual=(side,after,before=DAY)=>MAINLAND.departures[side].find(t=>t>=after&&t<=before)??null;
const SATO_OUT=actual('mainland',H(4),H(5,2)),SATO_IN=actual('town',H(16,25),H(17));
const ROTA_OUT=actual('mainland',H(4),H(5,16)),ROTA_IN=actual('town',H(7),H(8));
const home={phase:'home',location:'mainland',activity:'at home on Fukugi Terrace'};
export const MIGRANT_LAUNCH_CALLS=Object.freeze({
 'Mrs Sato':Object.freeze({out:SATO_OUT,in:SATO_IN}),
 'Ms Uezu':Object.freeze({out:ROTA_OUT,in:ROTA_IN}),
});
const STAND_BEFORE=19, BOARD_BEFORE=2, ALIGHT_AFTER=2, WALK_AFTER=4;
function sailingPhase(m,departs,from,origin){
 if(departs===null)return null;
 const arrives=departs+MAINLAND.duration,to=from==='town'?'mainland':'town',trip={from,to,departs,arrives};
 if(m<departs-STAND_BEFORE||m>=arrives+WALK_AFTER)return null;
 if(m<departs-BOARD_BEFORE)return {...trip,phase:'walk-to-quay',location:from,elapsed:(m-departs+STAND_BEFORE)*60,origin};
 if(m<departs)return {...trip,phase:'board',location:from,elapsed:(m-departs+BOARD_BEFORE)*60};
 if(m<arrives)return {...trip,phase:'passage',location:'launch',progress:(m-departs)/MAINLAND.duration};
 if(m<arrives+ALIGHT_AFTER)return {...trip,phase:'alight',location:to,elapsed:(m-arrives)*60};
 return {...trip,phase:'walk-from-quay',location:to,elapsed:(m-arrives-ALIGHT_AFTER)*60};
}
/** Null yields straight back to the existing one-body planner. */
export function mainlandMigrantPhase(name,minutes){
 if(!Number.isFinite(minutes))return null;
 const m=((minutes%DAY)+DAY)%DAY,day=Math.floor(minutes/DAY),week=((Math.floor(day/7)%2)+2)%2,first=((day%7)+7)%7===0;
 if(name==='Mrs Sato'){
  if(SATO_OUT===null||SATO_IN===null)return null;
  if(m<SATO_OUT-STAND_BEFORE||m>=SATO_IN+MAINLAND.duration+WALK_AFTER)return {...home,rest:m>=H(20)||m<H(3,25)};
  return sailingPhase(m,SATO_OUT,'mainland','home')??sailingPhase(m,SATO_IN,'town','current');
 }
 if(name==='Ms Uezu'){
  if(ROTA_OUT===null||ROTA_IN===null)return null;
  if(week===1){
   if(!first||m>=ROTA_IN+MAINLAND.duration+WALK_AFTER)return {...home,rest:m>=H(22)||m<H(6)};
   return sailingPhase(m,ROTA_IN,'town','current'); // Last watch finished after the launch; spends that night aboard.
  }
  if(first){
   if(m<ROTA_OUT-STAND_BEFORE)return {...home,rest:m<H(4,15)};
   return sailingPhase(m,ROTA_OUT,'mainland','home');
  }
 }
 return null;
}
const clamp=t=>Math.max(0,Math.min(1,t));
const vec=(x,y,z)=>({x,y,z});
const finite=p=>p&&[p.x,p.y,p.z].every(Number.isFinite);
function point(p,groundAt){if(!p)return null;
 const a=Array.isArray(p)?{x:p[0],y:p.length===3?p[1]:undefined,z:p.at(-1)}:p;
 return Number.isFinite(a.x)&&Number.isFinite(a.z)?vec(a.x,a.y??groundAt(a.x,a.z),a.z):null;
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z);
const yaw=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z)+Math.PI;
const world=(x,y,z)=>{const [a,b]=mainlandWorld(x,z);return vec(a,y,b);};
const shore=port=>port==='town'?vec(MAINLAND.minato.stand[0],.098,MAINLAND.minato.stand[1]):world(0,0,-23);
const slot=Object.freeze({'Mrs Sato':[-.65,-2.84],'Ms Uezu':[.47,-1.58]}); // Vy uses +.62 on the after bench.
const onDeck=(p,x,z)=>vec(p.x+Math.cos(p.yaw)*x+Math.sin(p.yaw)*z,p.y,p.z-Math.sin(p.yaw)*x+Math.cos(p.yaw)*z);
const baseLaunch=(from,f)=>({...shiosakiLaunchPose(f,from),y:.35});
function route(points,elapsed,speed){
 if(!points?.length||points.some(p=>!finite(p)))return null;
 let remaining=elapsed*speed;
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],d=dist(a,b);if(d<.001)continue;
  if(remaining<d){const t=clamp(remaining/d);return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,z:a.z+(b.z-a.z)*t,yaw:yaw(a,b),walking:true};}
  remaining-=d;
 }
 const end=points.at(-1),before=points.at(-2);
 return {...end,yaw:before?yaw(before,end):0,walking:false};
}
const sum=points=>points.slice(1).reduce((a,p,i)=>a+dist(p,points[i]),0);
function board(name,trip,reverse,gangway,launchPose){
 const key=reverse?trip.to:trip.from,edge=shore(key),f=reverse?1:0,c=launchPose(trip.from,f)??baseLaunch(trip.from,f),
  [x,z]=slot[name],seat=onDeck(c,x,z),aisle=launchAisle(c,x),rail=launchRail(c);
 const course=[...gangway(key,edge,c,rail),aisle,seat];
 if(reverse)course.reverse();
 const speed=.83,travel=sum(course)/speed,window=(reverse?ALIGHT_AFTER:BOARD_BEFORE)*60;
 // Time the sit/stand ease at the real seat.
 const e=trip.elapsed,secs=reverse?Math.max(0,e-1.1):Math.max(0,e-Math.max(0,window-travel-1.1));
 const t=reverse?1-clamp(e/1.1):clamp((e-window+1.1)/1.1);
 if((reverse?e<1.1:e>window-1.1))return {...seat,yaw:c.yaw+Math.PI,walking:false,blend:t*t*(3-2*t)};
 return route(course,secs,speed);
}

/** One-body overlay for home and launch only; no new actors or save schema.
 * Invoke before castAI / neighbours. Supply a real registered home and
 * the ordinary same-shore navigation path. Unwired is always disabled. */
export function createMainlandMigrantService({person=()=>null,home:homeAt=()=>null,
 path=()=>null,groundAt=()=>0,townArrival=()=>null,isPlayer=()=>false,
 launchPose=baseLaunch,gangway=launchGangwayPlan, releaseActivity=()=>{}, isBodyAvailable=()=>true,
 enabled=()=>false}={}){
 const owned=new Map(),reports=new Map(),routes=new Map(),attempted=new Map(),probed=new Map();
 function relinquish(name){const o=owned.get(name);if(!o)return;
  const {p}=o,u=p.g.userData;delete u.mainlandCommuteControlled;delete u.mainlandMigrantPhase;
  for(const k of ['commuterAboard','socialPose','seatHeight','seatFront','chairBlend','floorHeight','sleeping','indoors'])delete u[k];
  u.walking=false;p.path=[];p.steps=[];p.phaseKey=null;p.initialised=true;
  owned.delete(name);reports.delete(name);routes.delete(name);attempted.delete(name);
 }
 function madeRoute(name,key,start,destination,port,minutes){
  const old=routes.get(name);
  if(old?.key===key)return old.line;
  if(!finite(start)||!finite(destination))return null;
  if(dist(start,destination)<.2)return [start,destination];
  const probe=key+':'+Math.floor(minutes);
  if(probed.get(name)===probe)return null;
  probed.set(name,probe);
  const walk=path({x:start.x,z:start.z},{x:destination.x,z:destination.z},port);
  if(!Array.isArray(walk)||!walk.length)return null;
  const line=walk.map(p=>point(p,groundAt));
  if(line.some(p=>!p)||dist(line.at(-1),destination)>.42)return null;
  const result=[start,...line,destination];routes.set(name,{key,line:result});return result;
 }
 function update(_dt,minutes){
  for(const name of ACTIVE_MIGRANTS){
   const h=migrantCommitment(name),p=person(name),a=mainlandMigrantPhase(name,minutes),g=p?.g;
   const door=enabled(name,h.home)?homeAt(name,h.home):null,hp=point(door?.door,groundAt);
   if(!a||!g||!hp||isPlayer(name)||!isBodyAvailable(p)||g.userData.aboardFerry||g.userData.inHome||g.userData.ferryShoreTask||
     g.userData.inRamen||g.userData.inIzakaya||g.userData.inOnsen||g.userData.inMarket||g.userData.inBookshop||g.userData.inWorkplace){
    relinquish(name);continue;
   }
   const day=Math.floor(minutes/DAY),key=a.phase+':'+(a.from||'mainland')+':'+day;
   // A bad walk cannot be papered over by boarding after it failed. A clock
   // arriving mid-crossing can place a first-load actor at the boat directly.
   const attempt=attempted.get(name);
   if(attempt?.blocked&&attempt.day===day&&(a.phase==='home'||attempt.trip===a.departs&&a.phase!=='walk-to-quay'))continue;
   let pose=null,activity='at home on Fukugi Terrace',visible=true;
   if(a.phase==='home'){
    pose={...hp,yaw:door.entryFacing??0};visible=false;activity=a.rest?'sleeping at home on Fukugi Terrace':'at home on Fukugi Terrace';
   }else if(a.phase==='walk-to-quay'){
    const end=shore(a.from),start=a.origin==='home'?hp:
     (g.position.x< -200||!p.initialised&&g.position.lengthSq?.()===0)?point(townArrival(name),groundAt):point(g.position,groundAt);
    pose=route(madeRoute(name,key,start,end,a.from,minutes),a.elapsed,.85);activity=pose?.walking?'walking to the Shiosaki launch':'waiting beside the launch';
   }else if(a.phase==='walk-from-quay'){
    const goal=a.to==='mainland'?hp:point(townArrival(name),groundAt);
    pose=route(madeRoute(name,key,shore(a.to),goal,a.to,minutes),a.elapsed,.88);activity=a.to==='town'?'walking off the pier towards Minato':'walking home from the Shiosaki port';
   }else if(a.phase==='board'||a.phase==='alight'){
    pose=board(name,a,a.phase==='alight',gangway,launchPose);
    activity=a.phase==='board'?'boarding the Shiosaki launch':'stepping ashore from the launch';
   }else if(a.phase==='passage'){
    const c=launchPose(a.from,a.progress)??baseLaunch(a.from,a.progress),[x,z]=slot[name];
    pose={...onDeck(c,x,z),yaw:c.yaw+Math.PI,walking:false,blend:1};
    activity='travelling aboard the Shiosaki launch';
   }
   if(!finite(pose)){relinquish(name);attempted.set(name,{trip:a.departs,day,blocked:true});continue;}
   attempted.set(name,{trip:a.departs,day,blocked:false});
   const u=g.userData;
   if(!owned.has(name)){
    releaseActivity(p,minutes);owned.set(name,{p});
    for(const k of ['standSeat','standPose','heldItem','tool','waking','roomTransition'])delete u[k];
   }
   const held=(u.chatHold||u.playerConversation)&&reports.get(name)?.phase===a.phase&&!['board','passage','alight'].includes(a.phase);
   if(!held){g.position.set(pose.x,pose.y,pose.z);g.rotation.y=pose.yaw??g.rotation.y;}
   g.visible=visible;u.mainlandCommuteControlled=true;u.mainlandMigrantPhase=a.phase;
   u.activity=activity;u.walking=!!pose.walking&&!held;u.place=a.location==='launch'?'shiosaki-ferry':visible?a.phase:'home';
   u.sleeping=!!a.rest;if(!visible)u.indoors='home';else delete u.indoors;
   if(a.phase==='passage')u.commuterAboard=true;else delete u.commuterAboard;
   if(pose.blend>0){u.floorHeight=0;u.socialPose='Sit';u.seatHeight=.346;u.seatFront=.19;u.chairBlend=pose.blend;}
   else if(!held)for(const k of ['socialPose','seatHeight','seatFront','chairBlend','floorHeight'])delete u[k];
   reports.set(name,{phase:a.phase,location:a.location,visible,x:g.position.x,z:g.position.z});
  }
 }
 return {update,invalidatePaths(){routes.clear();probed.clear();},release:()=>{for(const n of [...owned.keys()])relinquish(n);},
  owns:name=>owned.has(name),snapshot:()=>Object.fromEntries(reports)};
}
