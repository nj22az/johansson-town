import * as THREE from '../../vendor/three.module.js';

// Work is timed from arrival, never from a scheduled start across the room.
// The same room also appears rotated and translated behind the street glazing.
export function createSakuraRound(room,clerk,display){
 const data=clerk.userData,point=new THREE.Vector3(),hand={to:[0,0,0]},hands={R:hand};
 let station=null,elapsed=0;
 function release(){
  if(station==='counter'&&data.tool==='cloth')delete data.tool;
  if(data.workHands===hands)delete data.workHands;
  if(station==='oden')display.stir(0);
  station=null;elapsed=0;
 }
 function reach(x,y,z){
  room.localToWorld(point.set(x,y,z)).toArray(hand.to);
  data.workHands=hands;
 }
 function work(next,dt){
  if(next!==station)release();
  if(!next)return;
  station=next;elapsed+=dt;
  const t=elapsed%18;
  if(data.workHands===hands)delete data.workHands;
  if(next==='oden'){
   const a=Math.max(0,Math.min(1,(t-.65)/6));
   const grip=display.stir(Math.sin(a*Math.PI)**2*Math.sin(a*4*Math.PI));
   if(t<7.2&&grip){grip.toArray(hand.to);data.workHands=hands;}
   else data.socialPose='Think';
  }else if(next==='counter'){
   // Move the cloth along the clear edge, away from the hot dishes.
   reach(4.985+.018*Math.sin(3*t),.797,2.79+.065*Math.sin(2*t));
  }else if(next==='drinks'){
   if(t<5)display.accessShelf('beer');
   if(t>=.65&&t<5)reach(1.42+.06*Math.sin(t*2),1.12,-3.26);
   else data.socialPose='CounterIdle';
  }else if(next==='cartons'&&t<4){
   reach(.58,.58,-5.81);
  }
 }
 return {work,release};
}
