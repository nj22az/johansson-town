import * as THREE from '../../vendor/three.module.js';
import {MAIN_ROAD} from './main-road.js';
import {OUTER_PIER,groundHeight} from './layout.js';
import {EAST_QUAY} from './okinawa/layout.js';
import {AUCTION_FLOOR,SHED_KIT} from './fish-market.js';
import {PORT_BUILDING} from './port-building.js';
import {SEA_LEVEL,waveHeight} from './ocean.js';

// Calm harbour life with one small comedy beat: an unsold gurukun dropped during
// sorting is irresistible. These food props never change stock or player inventory.
// Walk north of the real trench drain:12cm leaves room for the3.8cm lateral
// leg spacing, the whole sole and the existing curve bend, not just the body.
const MARKET_DRAIN_CLEARANCE=.12;
export const GULL_LIFE=Object.freeze({
 bodyHeight:.12,walkStride:.11,walkStance:.6,walkLift:.025,flightSpeed:5.8,walkSpeed:.24,wingClearance:1.2,
 seaFish:Object.freeze([20,-91]),market:Object.freeze({x:(EAST_QUAY.shed.minX+EAST_QUAY.shed.maxX)/2,z:SHED_KIT.drain.z+SHED_KIT.drain.width/2+MARKET_DRAIN_CLEARANCE,floor:AUCTION_FLOOR+SHED_KIT.damp.thickness,drainClearance:MARKET_DRAIN_CLEARANCE}),
 office:Object.freeze({x:(PORT_BUILDING.office.minX+PORT_BUILDING.office.maxX-.5)/2,z:(PORT_BUILDING.office.minZ+1+PORT_BUILDING.office.maxZ-.6)/2,
  top:PORT_BUILDING.ground+.3+PORT_BUILDING.upper+.55}),
 foodWhy:'A small unsold gurukun fell beside the auction lots while the catch was sorted. The gull takes that spare fish, not a customer’s purchase or a merged display fish.',
 register:'Everyday flight and walking; the market glance and peck are a quiet comedy beat.',
});

export const gullEase=t=>{t=THREE.MathUtils.clamp(t,0,1);return t*t*t*(t*(t*6-15)+10);};
export const gullPointAt=(curve,u,target=new THREE.Vector3())=>curve.getPoint(THREE.MathUtils.clamp(curve.getUtoTmapping(THREE.MathUtils.clamp(u,0,1)),0,1),target);
export const gullTangentAt=(curve,u,target=new THREE.Vector3())=>curve.getTangent(THREE.MathUtils.clamp(curve.getUtoTmapping(THREE.MathUtils.clamp(u,0,1)),0,1),target);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const turn=(a,b,w)=>a+wrap(b-a)*w;
const V=p=>new THREE.Vector3(...p);
const H=GULL_LIFE.bodyHeight;
export const GULL_BILL_TIP=Object.freeze([0,.035,.32]);

// The visible head centre is .06m ahead of its joint; the bill contact is .18m.
// Two small offsets give each point its own organic arc instead of overbending
// the shorter head stroke to the bill's larger travel. Both are zero at contact.
export function gullHeadArc(out,headHeight,billHeight,q,side=1){
 const envelope=Math.sin(Math.PI*q)**2,head=side*headHeight*envelope,bill=side*billHeight*envelope;
 out.headYaw=Math.asin(THREE.MathUtils.clamp((bill-head)/.12,-.95,.95));
 out.headSide=1.5*head-.5*bill;
}
const headPoint=(pitch,crouch,point)=>V(point).applyAxisAngle(new THREE.Vector3(1,0,0),pitch).add(new THREE.Vector3(0,.035-crouch,.14));
const headArcs=(fromPitch,fromCrouch,toPitch,toCrouch)=>[[0,.01,.06],[0,0,.18]].map(point=>headPoint(fromPitch,fromCrouch,point).distanceTo(headPoint(toPitch,toCrouch,point))/3);

function fishPeckPose(out,seconds,angle){
 // Comedy: finish the landing first, then eyes, an upward counter and the
 // downward peck. Torso/head are8game frames apart; contact is held at3.6s.
 const before=-.16,up=-.008,down=.025,main=headArcs(before,up,angle,down),back=headArcs(angle,down,0,0);
 out.eyeLook=gullEase((seconds-1.25)/.1)*(1-gullEase((seconds-6.2)/.5));
 const bodyPrepare=gullEase((seconds-1.4)/.5),headPrepare=gullEase((seconds-1.533333333333)/.5);
 out.crouch=up*bodyPrepare;out.headPitch=before*headPrepare;out.preparation=seconds>=1.4&&seconds<2.033333333333;
 if(seconds>=1.9)out.crouch=THREE.MathUtils.lerp(up,down,gullEase((seconds-1.9)/1.416666666667));
 if(seconds>=2.033333333333){const q=gullEase((seconds-2.033333333333)/1.416666666667);out.headPitch=THREE.MathUtils.lerp(before,angle,q);gullHeadArc(out,...main,q);}
 if(seconds>=3.75)out.crouch=down*(1-gullEase((seconds-3.75)/2.2));
 if(seconds>=3.883333333333){const q=1-gullEase((seconds-3.883333333333)/2.2);out.headPitch=angle*q;gullHeadArc(out,...back,q,-1);}
 if(seconds>=6.083333333333){const settle=Math.sin(Math.PI*THREE.MathUtils.clamp((seconds-6.083333333333)/.616666666667,0,1))**2;out.headPitch=-.012*settle;out.crouch=-.001*settle;out.headSide=.001*settle;}
}

function fishSwallowPose(out,seconds,duration){
 // Everyday: a small down preparation before looking up to swallow. Keep the
 // original midpoint disappearance, then let the head follow the torso home.
 const before=.18,down=.006,up=-.006,angle=-.6,main=headArcs(before,down,angle,up),back=headArcs(angle,up,0,0),release=duration*.5;
 out.eyeLook=gullEase((seconds-.8)/.1)*(1-gullEase((seconds-(duration-.8))/.5));
 out.crouch=down*gullEase((seconds-.95)/.45);out.headPitch=before*gullEase((seconds-1.083333333333)/.45);out.preparation=seconds>=.95&&seconds<1.533333333333;
 if(seconds>=1.4)out.crouch=THREE.MathUtils.lerp(down,up,gullEase((seconds-1.4)/1.483333333333));
 if(seconds>=1.533333333333){const q=gullEase((seconds-1.533333333333)/1.483333333333);out.headPitch=THREE.MathUtils.lerp(before,angle,q);gullHeadArc(out,...main,q);}
 out.swallowProgress=gullEase((seconds-1.533333333333)/(release-1.533333333333));
 const recovery=duration-release-.8;
 if(seconds>=release)out.crouch=up*(1-gullEase((seconds-release)/recovery));
 if(seconds>=release+.133333333333){const q=1-gullEase((seconds-release-.133333333333)/recovery);out.headPitch=angle*q;gullHeadArc(out,...back,q,-1);}
 const settleAt=release+.133333333333+recovery;
 if(seconds>=settleAt){const settle=Math.sin(Math.PI*THREE.MathUtils.clamp((seconds-settleAt)/(duration-settleAt),0,1))**2;out.headPitch=.012*settle;out.crouch=.001*settle;out.headSide=-.001*settle;}
}

/** One reproducible route for one existing bird. Coordinates are real world metres.
 * Sampling does not mutate world objects, use randomness or depend on playback order.
 */
export function createGullLife({home,frameOrigin,birdIndex=0}){
 const i=birdIndex,homeYaw=Math.PI/2,homePoint=home.clone().add(new THREE.Vector3(0,H,0));
 const seaX=GULL_LIFE.seaFish[0]+i*.7,seaZ=GULL_LIFE.seaFish[1],divePitch=.55;
 const billOffset=V(GULL_BILL_TIP).applyAxisAngle(new THREE.Vector3(1,0,0),divePitch);
 const catchPoint=new THREE.Vector3(seaX,SEA_LEVEL+.02-billOffset.y,seaZ-billOffset.z);
 const seaStart=new THREE.Vector3(seaX,5,seaZ-4),seaEnd=new THREE.Vector3(seaX,5,seaZ+4);
 const pier=new THREE.Vector3(-.6+i*.4,groundHeight(0,OUTER_PIER.z-11.9)+H,OUTER_PIER.z-11.9);
 const streetX=MAIN_ROAD.pavementWest+1.35+i*.055,streetStart=new THREE.Vector3(streetX,0,frameOrigin.z-4),streetEnd=new THREE.Vector3(streetX+.35,0,frameOrigin.z-1.9);
 streetStart.y=groundHeight(streetStart.x,streetStart.z)+H;streetEnd.y=groundHeight(streetEnd.x,streetEnd.z)+H;
 const M=GULL_LIFE.market,market=new THREE.Vector3(M.x,M.floor+H,M.z),marketStand=new THREE.Vector3(M.x-.8+i*.05,M.floor+H,M.z+.05);
 const office=new THREE.Vector3(GULL_LIFE.office.x+i*.28,GULL_LIFE.office.top+H,GULL_LIFE.office.z);
 const phases=[];
 const hold=(id,activity,duration,point,yaw,extra={})=>phases.push({id,activity,duration,kind:'rest',point,yaw,...extra});
 const travel=(id,activity,duration,points,{kind='flight',startYaw=null,endYaw=null,startSupport=null,endSupport=null,...extra}={})=>{
  const anchors=points.map(p=>p.clone?.()||V(p)),curve=new THREE.CatmullRomCurve3(anchors,false,'centripetal');curve.arcLengthDivisions=400;
  const length=curve.getLength();duration=Math.max(duration,length*1.875/(kind==='walk'?GULL_LIFE.walkSpeed:GULL_LIFE.flightSpeed));
  const flightHeadings=[];let facing=startYaw??0;
  if(kind==='flight')for(let k=0;k<anchors.length;k++){
   let a=k-1,b=k+1;while(a>=0&&Math.hypot(anchors[a].x-anchors[k].x,anchors[a].z-anchors[k].z)<.01)a--;
   while(b<anchors.length&&Math.hypot(anchors[b].x-anchors[k].x,anchors[b].z-anchors[k].z)<.01)b++;
   const from=anchors[a<0?k:a],to=anchors[b>=anchors.length?k:b],angle=k===0&&startYaw!==null?startYaw:k===anchors.length-1&&endYaw!==null?endYaw:Math.atan2(to.x-from.x,to.z-from.z);
   facing+=wrap(angle-facing);flightHeadings.push(facing);
  }
  const headings=[];let yaw=startYaw??0;
  for(let k=0;k<=512;k++){
   // In a near-vertical climb the tiny horizontal tangent can reverse while
   // the intended heading stays forward. Read the next few metres of flight,
   // rather than spinning the bird (and its POV) around that singularity.
   const u=k/512,look=kind==='walk'?0:1.5/length,t=look?gullPointAt(curve,Math.min(1,u+look)).sub(gullPointAt(curve,Math.max(0,u-look))):gullTangentAt(curve,u);
   if(Math.hypot(t.x,t.z)>.001)yaw+=wrap(Math.atan2(t.x,t.z)-yaw);headings.push(yaw);
  }
  let takeoffClear=null,landingClear=null;
  if(startSupport!==null)for(let k=0;k<=400;k++)if(gullPointAt(curve,k/400).y>=startSupport+H+GULL_LIFE.wingClearance){takeoffClear=k/400;break;}
  if(endSupport!==null)for(let k=400;k>=0;k--)if(gullPointAt(curve,k/400).y>=endSupport+H+GULL_LIFE.wingClearance){landingClear=k/400;break;}
  phases.push({id,activity,duration,kind,curve,length,headings,flightHeadings,startYaw,endYaw,endHeading:endYaw===null?null:yaw+wrap(endYaw-yaw),startSupport,endSupport,takeoffClear,landingClear,...extra});
 };
 hold('home','Resting beside the nest on Sakura',20,homePoint,homeYaw,{support:'sakura-roof'});
 hold('look-out','Looking toward the harbour',1.2,homePoint,homeYaw,{support:'sakura-roof',preparation:true});
 travel('island-flight','Flying over the island',68,[homePoint,[homePoint.x,12,homePoint.z],[-4,22,-5],[18,31,28],[0,34,65],[-32,28,43],[-43,23,-10],[-24,19,-65],seaStart],{startYaw:homeYaw,endYaw:0,startSupport:home.y});
 // Two matching cubic halves share a horizontal catch tangent. The bill reaches
 // the actual wave surface; the body and gliding wings remain above it.
 const down=new THREE.CubicBezierCurve3(seaStart,seaStart.clone().add(new THREE.Vector3(0,0,.5)),catchPoint.clone().add(new THREE.Vector3(0,0,-.7)),catchPoint);
 const up=new THREE.CubicBezierCurve3(catchPoint,catchPoint.clone().add(new THREE.Vector3(0,0,.7)),seaEnd.clone().add(new THREE.Vector3(0,0,-.5)),seaEnd);
 phases.push({id:'sea-catch',activity:'Skimming for a fish',duration:6.8,kind:'dive',down,up,seaX,seaZ,catchPoint,divePitch});
 travel('pier-flight','Carrying a fish to the pier',14,[seaEnd,[14,8,-85],[5,5,-83],pier],{startYaw:0,endYaw:0,endSupport:pier.y-H,seaFish:true});
 hold('pier','Swallowing the catch on the pier',8,pier,0,{support:'pier',swallow:'sea'});
 travel('street-flight','Flying toward Main Street',18,[pier,[pier.x,7,pier.z+3],[-2,11,-49],[streetX,8,frameOrigin.z-8],[streetX+.55,3.3,frameOrigin.z-4.1],streetStart],{startYaw:0,endYaw:0,startSupport:pier.y-H,endSupport:streetStart.y-H});
 travel('street-walk','Walking along Main Street',20,[streetStart,[streetX+.025,streetStart.y,(streetStart.z+streetEnd.z)/2],streetEnd],{kind:'walk',startYaw:0,endYaw:0,support:'street'});
 hold('market-look','Watching the fish market',2.4,streetEnd,0,{support:'street',preparation:true});
 // Enter through the open south side below the eaves, midway between columns.
 // A flight from above the shed to its floor would cut through its real roof.
 travel('market-flight','Approaching the fish market',18,[streetEnd,[streetEnd.x,9,streetEnd.z],[6,12,-38],[19,10,-49],[M.x,3,-49],[M.x,1.3,-47.7],market],{startYaw:0,endYaw:-Math.PI/2,startSupport:streetEnd.y-H,endSupport:M.floor});
 travel('market-walk','Looking for an unattended fish',6,[market,market.clone().add(new THREE.Vector3(-.1,0,0)),marketStand.clone().add(new THREE.Vector3(.08,0,-.06)),marketStand],{kind:'walk',startYaw:-Math.PI/2,endYaw:0,support:'market'});
 hold('market-peck','Stealing a fallen gurukun',7.2,marketStand,0,{support:'market',marketFish:true,peck:true});
 travel('market-leave','Taking the fish out of the shed',6,[marketStand,marketStand.clone().add(new THREE.Vector3(0,0,.04)),market.clone().add(new THREE.Vector3(-.1,0,.12)),market],{kind:'walk',startYaw:0,endYaw:Math.PI,support:'market',marketFish:true});
 hold('market-takeoff','Looking toward the harbour office',1.2,market,Math.PI,{support:'market',preparation:true,marketFish:true});
 travel('office-flight','Flying to the harbour office',16,[market,[M.x,1.3,-47.7],[M.x,3,-49],[22,10,-51],[office.x,12,-48],[office.x,10,office.z],office],{startYaw:Math.PI,endYaw:Math.PI/2,startSupport:M.floor,endSupport:GULL_LIFE.office.top,marketFish:true});
 hold('office','Finishing the fish on the harbour office',7,office,Math.PI/2,{support:'office-roof',swallow:'market'});
 travel('home-flight','Returning to Sakura',18,[office,[office.x,12,office.z],[5,15,-44],[-8,15,-42],[homePoint.x,11,homePoint.z],homePoint],{startYaw:Math.PI/2,endYaw:homeYaw,startSupport:GULL_LIFE.office.top,endSupport:home.y});
 let duration=0;for(const p of phases){p.from=duration;duration+=p.duration;p.to=duration;}
 const tangent=new THREE.Vector3();
 const peckAngle=Math.asin((H+.035-.025-.012)/.18),marketFishZ=marketStand.z+.14+.18*Math.cos(peckAngle);
 function sample(elapsed,out={},waveTime=elapsed){
  const time=elapsed<0?0:elapsed%duration,p=phases.find(p=>time<p.to)||phases.at(-1),t=THREE.MathUtils.clamp((time-p.from)/p.duration,0,1),u=gullEase(t);
  out.position??=new THREE.Vector3();out.id=p.id;out.activity=p.activity;out.kind=p.kind;out.phase=t;out.time=time;out.duration=p.duration;out.support=p.support||null;out.preparation=p.preparation||false;out.walkDistance=p.kind==='walk'?p.length*u:0;out.spread=0;out.pitch=0;out.bank=0;out.crouch=0;out.headPitch=0;out.headYaw=0;out.bodyLean=0;out.headReach=0;out.headSide=0;out.eyeLook=0;out.hover=false;out.hoverRamp=null;out.seaFish=false;out.marketFish=false;out.swallow=null;out.swallowProgress=0;out.fishContact=false;
  if(p.curve){gullPointAt(p.curve,u,out.position);gullTangentAt(p.curve,u,tangent);const flat=Math.hypot(tangent.x,tangent.z),at=u*512,lo=Math.floor(at),yaw=THREE.MathUtils.lerp(p.headings[lo],p.headings[Math.min(512,lo+1)],at-lo);
   out.yaw=p.startYaw===null?yaw:THREE.MathUtils.lerp(p.startYaw,yaw,gullEase(t/.13));if(p.endHeading!==null)out.yaw=THREE.MathUtils.lerp(out.yaw,p.endHeading,gullEase((t-.87)/.13));
   if(p.kind==='flight'){const at=THREE.MathUtils.clamp(p.curve.getUtoTmapping(u),0,1)*(p.flightHeadings.length-1),lo=Math.floor(at);out.yaw=THREE.MathUtils.lerp(p.flightHeadings[lo],p.flightHeadings[Math.min(lo+1,p.flightHeadings.length-1)],gullEase(at-lo));}
   out.pitch=p.kind==='flight'?-Math.atan2(tangent.y,flat)*.8*gullEase(t/.1)*(1-gullEase((t-.9)/.1)):0;
   out.spread=p.kind==='flight'?1:0;
   // Flare from actual support clearance, like the wings. A time-only flare
   // can leave the bill pointed through a roof during quintic slow arrival;
   // takeoff also keeps the tail upright until it has physically lifted clear.
   if(p.startSupport!==null&&(p.takeoffClear===null||u<p.takeoffClear)){const clear=gullEase((out.position.y-p.startSupport-H)/GULL_LIFE.wingClearance);out.spread*=clear;out.pitch*=clear;}
   if(p.endSupport!==null&&(p.landingClear===null||u>p.landingClear)){const clear=gullEase((out.position.y-p.endSupport-H)/GULL_LIFE.wingClearance);out.spread*=clear;out.pitch*=clear;}
   out.seaFish=!!p.seaFish;out.marketFish=!!p.marketFish;
  }else if(p.kind==='dive'){
   const half=t<.5?p.down:p.up,v=t<.5?t*2:t*2-1;half.getPoint(v,out.position);out.yaw=0;
   const influence=Math.sin(Math.PI*t)**4,water=waveHeight(p.seaX,p.seaZ,waveTime);
   out.position.y+=(water-SEA_LEVEL)*influence;out.pitch=p.divePitch*influence;out.spread=1;out.seaFish=t>=.5;out.fishContact=Math.abs(t-.5)<1e-8;
  }else{out.position.copy(p.point);out.yaw=p.yaw;
   out.marketFish=!!p.marketFish;
   if(p.preparation){out.crouch=.025*Math.sin(Math.PI*t)**2;out.headYaw=.18*Math.sin(Math.PI*t);}
   if(p.peck){fishPeckPose(out,t*p.duration,peckAngle);out.marketFish=t>=.5;out.fishContact=Math.abs(t-.5)<1e-8;}
   if(p.swallow){out.swallow=p.swallow;fishSwallowPose(out,t*p.duration,p.duration);out.seaFish=p.swallow==='sea'&&t<.5;out.marketFish=p.swallow==='market'&&t<.5;}
  }
  if(p.kind==='walk')out.position.y=groundHeight(out.position.x,out.position.z)+H;
  if(p.support==='market')out.position.y=M.floor+H;
  if(p.id==='sea-catch')out.activity=t<.5?'Diving for a fish':'A fish in the bill';
  out.foodAt={sea:[seaX,waveHeight(seaX,seaZ,waveTime)+.02,seaZ],market:[marketStand.x,M.floor+.012,marketFishZ]};
  return out;
 }
 return {phases,duration,home:homePoint,homeYaw,seaCatch:catchPoint,marketStand,sample};
}
