import {AIRPORT_FERRY_PORTS} from '../world/airport-ferry.js';
import {PORT_SHED} from '../world/fujita-layout.js';
import {createShoreWalker,worldPoint,setWorldPoint,distance,SHORE_SPEED} from './shore-walker.js';
import {crewWorldYaw,setCrewWorldYaw} from './ferry-crew-walk.js';

/**
 * Everyday, calm: the master's own body walks from his chair to the real gangway,
 * and from its shore foot back to his chair. ferry-crew-aboard owns the intervening
 * gangway/deck/stair route and reparents this same group without changing its world
 * pose. Neither a watch flag nor a blocked route can move him across a missing leg.
 * The shed routine yields while onWatch, including the walk home after duty.
 */
export function createMasterCommute({shed,run,shoreColliders=[]}){
 const g=shed.fujita,S=PORT_SHED,walker=createShoreWalker(shoreColliders);
 const chair=[S.chair[0],S.y+.02,S.chair[1]-.08],p=AIRPORT_FERRY_PORTS.town,landing=[p.landing[0],p.height,p.landing[1]];
 const exempt=c=>!!c.portShed&&Math.abs(c.x-S.chair[0])<.01&&Math.abs(c.z-S.chair[1])<.01;
 const b={g,route:[],index:0,search:null,blocked:null,goal:null,state:'ashore'};
 let state='ashore';const chairYaw=crewWorldYaw(g);
 function leaveChair(){
  const u=g.userData;for(const k of ['seatHeight','heldItem','heldPortion','chairBlend','hatOff'])delete u[k];
  u.sleeping=false;u.sleepBlend=0;u.socialPose='Idle';u.tipsy=0;u.onWatch=true;setCrewWorldYaw(g);g.visible=true;
 }
 function beginBoard(foot=landing){leaveChair();state='to-ship';walker.plan(b,foot,{margin:24,exempt});}
 function markAboard(){leaveChair();state='aboard';}
 function beginReturn(){leaveChair();state='to-shed';walker.plan(b,chair,{margin:24,exempt});}
 function update(dt){
  const u=g.userData;
  if(state==='to-ship'&&walker.step(b,dt))state='at-gangway';
  if(state==='to-shed'&&walker.step(b,dt))state='settling';
  if(state==='settling'){
   const at=worldPoint(g),d=distance(at,chair),stride=Math.min(d,Math.min(Math.max(dt,0),.5)*SHORE_SPEED);
   if(d<=.005||stride>=d){setWorldPoint(g,chair);setCrewWorldYaw(g,chairYaw);state='ashore';u.onWatch=false;}
   else setWorldPoint(g,at.map((v,i)=>v+(chair[i]-v)*stride/d));
  }
  u.walking=!b.blocked&&['to-ship','to-shed','settling'].includes(state);
  u.activity=b.blocked?'Waiting for a clear quay route':state==='to-ship'?'walking to the gangway to sign on':state==='at-gangway'?'at the gangway, signing on':state==='to-shed'||state==='settling'?'signed off, walking back to his shed':u.activity;
  return state;
 }
 return {beginBoard,markAboard,beginReturn,update,get state(){return state;},get blocked(){return b.blocked;},chair,landing};
}
