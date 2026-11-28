import * as THREE from '../../vendor/three.module.js';
import {groundHeight} from './layout.js';
import {GULL_HOME} from './gull-home-layout.js';
import {GULL_LIFE,gullEase,gullPointAt,gullHeadArc} from './gull-life.js';
import {CHILLER,SAKURA_SHELVES} from './interiors/sakura-layout.js';

const V=p=>p?.clone?.()||new THREE.Vector3(...p),UP=new THREE.Vector3(0,1,0);
const yawBetween=(a,b,w)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*w;

/** A continuous excursion through the existing shop, using one real stock ticket.
 * The commerce adapter owns availability, exact unit extraction and durable debit.
 */
export function createGullSakuraRaid({bird,ticket,adapter,world,start}){
 const shop=ticket.shopGroup;if(!shop?.isObject3D)throw Error('Gull raid requires the actual persistent Sakura shop');
 shop.updateWorldMatrix(true,false);const streetMatrix=ticket.streetMatrix?.isMatrix4?ticket.streetMatrix.clone():Array.isArray(ticket.streetMatrix)?new THREE.Matrix4().fromArray(ticket.streetMatrix):shop.matrixWorld.clone(),streetForward=new THREE.Vector3(0,0,1).transformDirection(streetMatrix),streetYaw=Math.atan2(streetForward.x,streetForward.z);
 const contact=V(ticket.contactLocal),shelf=Number(ticket.shelfY),H=GULL_LIFE.bodyHeight;
 if(!Number.isFinite(shelf))throw Error('Gull raid requires the actual selected sandwich shelf height');
 const angle=Math.asin(THREE.MathUtils.clamp((shelf+H+.035-contact.y)/.18,-.95,.95));
 // The chiller decks step back as they rise. This point is in the open aisle,
 // not on a board: the gull must flutter here rather than plant unsupported feet.
 // Keep the full wing stroke in front of the real price rails/canopy, even when
 // the last exposed pack is in the deeper row. The gull extends its drawn neck
 // to reach that pack; its torso does not enter the shelves.
 const pickupX=Math.max(contact.x+.34,CHILLER.x1-.035),reachDistance=pickupX-contact.x-(.14+.18*Math.cos(angle)),pickup=new THREE.Vector3(pickupX,shelf+H,contact.z),aisleHeight=2.1,aisle=new THREE.Vector3(-5.3,aisleHeight,contact.z);
 // Quiet comic reach: an actual counter-pose, then a lateral curve toward the
 // middle of the real bay. Each visible point gets a third of its own chord;
 // the short head path must not borrow the bill's larger arc.
 const preparePitch=-.07,prepareReach=-.018,axis=new THREE.Vector3(1,0,0),joint=(pitch,reach,point)=>V(point).applyAxisAngle(axis,pitch).add(new THREE.Vector3(0,.035,.14+reach));
 const headRest=joint(0,0,[0,.01,.06]),billRest=joint(0,0,[0,0,.18]),headPrepared=joint(preparePitch,prepareReach,[0,.01,.06]),billPrepared=joint(preparePitch,prepareReach,[0,0,.18]),headContact=joint(angle,reachDistance,[0,.01,.06]),billContact=joint(angle,reachDistance,[0,0,.18]);
 const reachArc=[headPrepared.distanceTo(headContact)/3,billPrepared.distanceTo(billContact)/3],returnArc=[headRest.distanceTo(headContact)/3,billRest.distanceTo(billContact)/3],arcSide=Math.sign(SAKURA_SHELVES.sandwich.z-contact.z)||1;
 // A long reach gets a slightly longer thought than a pack at the front. The
 // prepared story pose and exact2s transfer stay shared across the real case.
 const reachStart=.45+.05*gullEase((headPrepared.distanceTo(headContact)-.075)/.125);
 const localDoor=new THREE.Vector3(0,H,3.91),insideDoor=new THREE.Vector3(0,H,3.2),insideAir=new THREE.Vector3(0,1.1,3.2);
 const doorWorld=localDoor.clone().applyMatrix4(shop.matrixWorld),outward=new THREE.Vector3(0,0,1).transformDirection(shop.matrixWorld),outside=doorWorld.clone().addScaledVector(outward,.95);
 outside.y=groundHeight(outside.x,outside.z)+H;
 const homeFrame=world.group.getObjectByName(GULL_HOME.frame);homeFrame?.updateWorldMatrix(true,false);
 const fixture=new THREE.Matrix4().compose(V(GULL_HOME.fixtureFrame.position),new THREE.Quaternion().setFromAxisAngle(UP,GULL_HOME.fixtureFrame.yaw),new THREE.Vector3(1,1,1));
 const nestLocal=new THREE.Vector3(...GULL_HOME.nest).add(new THREE.Vector3(.5+GULLSIndex(bird)*.16,H,.6)),dropRoot=nestLocal.clone().applyMatrix4(homeFrame?.matrixWorld||fixture);
 const frameYaw=homeFrame?Math.atan2(new THREE.Vector3(0,0,1).transformDirection(homeFrame.matrixWorld).x,new THREE.Vector3(0,0,1).transformDirection(homeFrame.matrixWorld).z):GULL_HOME.fixtureFrame.yaw,dropYaw=frameYaw+Math.PI;
 const originalParent=bird.root.parent,parents=new Map([bird.root,bird.drawn.card,bird.shadow].map(o=>[o,o.parent]));
 let elapsed=0,index=0,inside=false,attempted=false,object=null,finished=false,released=false,drop=null,lastAccess=null;
 const phases=[];
 const travel=(id,activity,duration,points,{space='shop',startYaw=0,endYaw=0,spread=.45,...extra}={})=>{
  const curve=new THREE.CatmullRomCurve3(points.map(V),false,'centripetal');curve.arcLengthDivisions=200;
  phases.push({id,activity,duration,curve,space,startYaw,endYaw,spread,...extra});
 };
 const hold=(id,activity,point,{space='shop',yaw=0,duration=null,...extra}={})=>phases.push({id,activity,duration,point:V(point),space,startYaw:yaw,endYaw:yaw,spread:0,...extra});
 const worldInYaw=Math.atan2(-outward.x,-outward.z),worldOutYaw=worldInYaw+Math.PI;
 travel('sakura-approach','Looking through Sakura’s door',4.5,[start,start.clone().add(new THREE.Vector3(0,.7,.35)),outside],{space:'world',startYaw:0,endYaw:worldInYaw,spread:.45});
 hold('sakura-wait','Waiting for Sakura’s door',outside,{space:'world',yaw:worldInYaw,wait:'entry'});
 travel('sakura-enter','Slipping through the open shop door',3,[shop.worldToLocal(outside.clone()),localDoor.clone().add(new THREE.Vector3(0,.5,0)),insideAir],{startYaw:Math.PI,endYaw:Math.PI,spread:.15,crossing:'in'});
 travel('sakura-aisle','Flying above Sakura’s front aisle',8,[insideAir,[0,aisleHeight,2.65],[-3.3,aisleHeight,2.75],[-5.3,aisleHeight,2.75],aisle],{startYaw:Math.PI,endYaw:-Math.PI/2});
 hold('sakura-pocket-wait','Waiting above the aisle for a clear sandwich shelf',aisle,{yaw:-Math.PI/2,wait:'pickup',hover:true,spread:.45});
 travel('sakura-shelf','Fluttering toward the sandwich chiller',4,[aisle,[-5.3,pickup.y+.04,contact.z],[-5.55,pickup.y,contact.z],pickup],{startYaw:-Math.PI/2,endYaw:-Math.PI/2,spread:1,hover:true});
 hold('sakura-peck','Taking an egg sandwich in a flutter',pickup,{yaw:-Math.PI/2,duration:4,peck:true,hover:true,spread:1});
 travel('sakura-retreat','Carrying the sandwich out of the chiller',4,[pickup,[-5.55,pickup.y,contact.z],[-5.3,pickup.y+.04,contact.z],aisle],{startYaw:-Math.PI/2,endYaw:0,spread:1,hover:true});
 travel('sakura-out-aisle','Returning to the shop entrance',8,[aisle,[-5.3,aisleHeight,2.75],[0,aisleHeight,2.75],insideDoor],{startYaw:0,endYaw:0,landing:true});
 hold('sakura-exit-wait','Waiting to leave Sakura',insideDoor,{yaw:0,wait:'exit'});
 travel('sakura-exit','Leaving through the open shop door',3,[insideDoor,localDoor.clone().add(new THREE.Vector3(0,.4,0)),shop.worldToLocal(outside.clone())],{startYaw:0,endYaw:0,spread:.15,crossing:'out'});
 travel('sakura-carry-home','Taking the sandwich back to the nest',17,[outside,[outside.x+1,3, outside.z],[outside.x+2,11,outside.z],[dropRoot.x,11,dropRoot.z],dropRoot],{space:'world',startYaw:worldOutYaw,endYaw:dropYaw,spread:1,landing:true});
 hold('sakura-drop','Putting the sandwich beside the nest',dropRoot,{space:'world',yaw:dropYaw,duration:3,drop:true});
 travel('sakura-return','Returning to the harbour walk',14,[dropRoot,[dropRoot.x,11,dropRoot.z],[start.x+.6,3.3,start.z],start],{space:'world',startYaw:dropYaw,endYaw:0,spread:1,landing:true});

 const frameYawNow=()=>{shop.updateWorldMatrix(true,false);const forward=new THREE.Vector3(0,0,1).transformDirection(shop.matrixWorld);return Math.atan2(forward.x,forward.z);};
 const sameFrame=()=>lastAccess?.streetMounted===true&&shop.matrixWorld.elements.every((value,i)=>Math.abs(value-streetMatrix.elements[i])<1e-8);
 function reparent(on){if(inside===on)return;inside=on;for(const [o,parent]of parents)(on?shop:parent||originalParent).attach(o);}
 function cancelBeforeEntry(){const retreat=new THREE.CatmullRomCurve3([outside.clone(),outside.clone().lerp(start,.5).add(new THREE.Vector3(0,.6,0)),start.clone()],false,'centripetal');phases.splice(index+1,phases.length,{id:'sakura-empty-return',activity:'The shop is closed; returning to the walk',duration:4.5,curve:retreat,space:'world',startYaw:worldInYaw,endYaw:0,spread:.45});}
 function update(dt,time,out={}){
  if(finished)return {done:true,state:out};lastAccess=adapter.access?.(ticket)||{};
  let p=phases[index];const openDoors=(lastAccess.exteriorAmount??0)>=.65&&(lastAccess.interiorAmount??0)>=.65&&(lastAccess.shutter??0)>=.65;
  if(!p.crossing||openDoors&&(inside||sameFrame()))elapsed+=dt;
  if(p.wait){
   if(p.wait==='pickup'){
    if(lastAccess.open!==false&&lastAccess.validFrame!==false&&lastAccess.pickupClear===true){index++;elapsed=0;p=phases[index];}
    else if(elapsed>=8||lastAccess.open===false){const heading=p.endYaw,spread=p.spread;index=phases.findIndex(phase=>phase.id==='sakura-out-aisle');elapsed=0;p=phases[index];p.startYaw=heading;p.incomingSpread=spread;}
   }else{
    const clear=(p.wait==='exit'||lastAccess.open!==false)&&sameFrame()&&openDoors;
    if(clear){index++;elapsed=0;p=phases[index];}
    else if(p.wait==='entry'&&elapsed>12){cancelBeforeEntry();index++;elapsed=0;p=phases[index];}
   }
  }else while(elapsed>=p.duration){elapsed-=p.duration;index++;if(index>=phases.length){finished=true;adapter.finish?.(ticket,{outcome:object?'dropped':'empty',object});return {done:true,state:out};}p=phases[index];if(p.wait){elapsed=0;break;}}
  const u=p.duration?THREE.MathUtils.clamp(elapsed/p.duration,0,1):0,w=gullEase(u);out.position??=new THREE.Vector3();if(p.curve)gullPointAt(p.curve,w,out.position);else out.position.copy(p.point);
  let yaw=yawBetween(p.startYaw,p.endYaw,w);
  const local=out.position.clone();if(p.space==='shop'){shop.updateWorldMatrix(true,false);const useStreet=p.crossing&&!inside;out.position.applyMatrix4(useStreet?streetMatrix:shop.matrixWorld);yaw+=useStreet?streetYaw:frameYawNow();}
  if(p.crossing==='in'&&local.z<3.91&&sameFrame())reparent(true);
  if(p.crossing==='out'&&local.z>3.91&&sameFrame())reparent(false);
  out.id=p.id;out.activity=p.activity;out.kind=p.curve||p.hover?'flight':'rest';out.phase=u;out.duration=p.duration||1;out.yaw=yaw;out.pitch=0;out.bank=0;out.spread=p.spread;out.crouch=0;out.headPitch=0;out.headYaw=0;out.bodyLean=0;out.headReach=0;out.headSide=0;out.eyeLook=0;out.seaFish=false;out.marketFish=false;out.swallow=null;out.foodAt={};out.walkDistance=0;out.support=null;out.preparation=false;out.hover=!!p.hover;out.hoverRamp=p.wait==='pickup'?gullEase(elapsed/.6):null;
  if(p.landing)out.spread*=1-gullEase((u-.65)/.35);if(p.takeoff)out.spread*=gullEase(u/.35);
  const phaseIndex=phases.indexOf(p),prior=phases[phaseIndex-1],beforeSpread=p.incomingSpread??(prior?.hover||prior?.curve&&!prior.landing?prior.spread:0);
  if(p.curve)out.spread=THREE.MathUtils.lerp(beforeSpread,out.spread,gullEase(u/.15));
  if(p.id==='sakura-approach'||p.id==='sakura-exit'||p.id==='sakura-empty-return')out.spread*=1-gullEase((u-.75)/.25);
  if(p.space==='world'&&p.curve){const first=p.curve.points[0],last=p.curve.points.at(-1);
   if(p.id==='sakura-approach'||p.id==='sakura-carry-home'||p.id==='sakura-return')out.spread*=gullEase((out.position.y-first.y)/GULL_LIFE.wingClearance);
   if(p.landing)out.spread*=gullEase((out.position.y-last.y)/GULL_LIFE.wingClearance);
  }
  if(p.peck){const t=u*p.duration;out.eyeLook=gullEase(t/.1)*(1-gullEase((t-3.5)/.5));
   if(t<reachStart){const q=gullEase((t-.1)/.35);out.headPitch=preparePitch*q;out.headReach=prepareReach*q;out.preparation=t>=.1;}
   else if(t<1.7){const q=gullEase((t-reachStart)/(1.7-reachStart));out.headPitch=THREE.MathUtils.lerp(preparePitch,angle,q);out.headReach=THREE.MathUtils.lerp(prepareReach,reachDistance,q);gullHeadArc(out,...reachArc,q,arcSide);}
   else if(t<=2.15){out.headPitch=angle;out.headReach=reachDistance;}
   else if(t<3.5){const q=1-gullEase((t-2.15)/1.35);out.headPitch=angle*q;out.headReach=reachDistance*q;gullHeadArc(out,...returnArc,q,-arcSide);}
   else{const settle=Math.sin(Math.PI*(t-3.5)/.5)**2;out.headPitch=-.012*settle;out.headReach=-.002*settle;out.headSide=arcSide*returnArc[0]*.08*settle;}
  }
  if(p.drop)out.headYaw=.12*Math.sin(Math.PI*u);
  if(!object&&p.id==='sakura-retreat')out.activity='Backing away from the sandwich chiller empty-beaked';
  if(!object&&p.id==='sakura-carry-home')out.activity='Returning to Sakura’s roof empty-beaked';
  if(!object&&p.drop)out.activity='Looking around beside the nest';
  return {done:false,state:out,inside,readyToPick:p.peck&&u>=.5&&!attempted,readyToDrop:p.drop&&u>=.5&&!released,held:!!object&&!released};
 }
 function afterPose(dt){
  if(!(dt>0)||finished)return;const p=phases[index],u=p.duration?elapsed/p.duration:0;
  if(p.peck&&u>=.5&&!attempted){attempted=true;const contactWorld=bird.bill.getWorldPosition(new THREE.Vector3()),result=adapter.commit?.(ticket,contactWorld);
   if(result?.ok&&result.object){object=result.object;object.userData.gullId=bird.id;object.userData.gullTheftId=ticket.id;object.traverse(o=>o.layers.set(0));bird.bill.attach(object);}
  }
  if(p.drop&&u>=.5&&!released){released=true;if(object){world.group.attach(object);drop={object,velocity:0,roof:dropRoot.y-H};}}
  if(drop){const body=new THREE.Box3().setFromObject(drop.object),floor=drop.roof,travel=drop.velocity*dt+.5*9.81*dt*dt;drop.velocity+=9.81*dt;drop.object.position.y-=Math.min(travel,Math.max(0,body.min.y-floor));if(body.min.y-travel<=floor+.0001)drop=null;}
 }
 return {ticket,streetMatrix,update,afterPose,get inside(){return inside;},get crossing(){return !!phases[index]?.crossing;},get reserving(){return !finished&&['sakura-shelf','sakura-peck','sakura-retreat'].includes(phases[index]?.id);},get object(){return object;},get done(){return finished;},get held(){return !!object&&!released;}};
}
const GULLSIndex=bird=>Math.max(0,['shio','nagi','sora','nami'].indexOf(bird.id));
