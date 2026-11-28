import * as THREE from '../../vendor/three.module.js';
import {pixelSprite} from '../render/pixel-sprite.js';
import {GULL_HOME} from './gull-home-layout.js';
import {GULL_LIFE,createGullLife,gullEase,gullPointAt,gullTangentAt} from './gull-life.js';
import {groundHeight} from './layout.js';
import {createGullSakuraRaid} from './gull-sakura-raid.js';
import {alignGullSeaCatch} from './gull-water.js';
/**
 * The harbour's gulls (the owner, 27 November 2026: "Then make the seagull", in the shark's look, as Tama is). They are
 * umineko (ウミネコ, the black-tailed gull: "sea cat", for its mewing call), the gull of every Japanese harbour: white, a
 * slate-grey back and wings with black tips, a black band across the tail, a yellow bill with a red and black spot at its
 * tip. They circle over the east quay because the fish auction and the boats are there (the scraps; the storyteller's
 * "feeding a gull" on the pier, feed/places.js).
 *
 * Each is a small 3D bird drawn as a pixel sprite (render/pixel-sprite.js). It moves to the animation standard: it flaps
 * in bursts and glides between them (the wings ease from one to the other), the outer wing comes a beat after the inner
 * (overlap: the tip follows through), the body rises a little on each downstroke, and it banks into its turn.
 */
export const GULLS=Object.freeze({
 why:'Over the east quay: the fish auction and the boats are there, and with them the scraps.',
 count:4,centre:Object.freeze([9,-39]),radius:Object.freeze([22,10]),height:8,rise:1.3,speed:.035,
 flap:Object.freeze({hz:2.4,cycle:7,flapping:2.2,ease:.45,inner:.55,outer:.42,lag:.75,dihedral:.1}),
 layers:Object.freeze([26,27,28,29]),
 residents:Object.freeze([Object.freeze({id:'shio',name:'Shio'}),Object.freeze({id:'nagi',name:'Nagi'}),Object.freeze({id:'sora',name:'Sora'}),Object.freeze({id:'nami',name:'Nami'})]),
});

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t);

function buildGull(i){
 const root=new THREE.Group();root.name='Harbour gull (umineko)';root.userData.dynamicProp=true;
 const WHITE=new THREE.Color(0xf3f1ea),GREY=new THREE.Color(0x6c7884),BLACK=new THREE.Color(0x24222a),YELLOW=new THREE.Color(0xe8c43a),RED=new THREE.Color(0xc8402e);
 const paint=(g,at)=>{const p=g.attributes.position,c=new Float32Array(p.count*3),v=new THREE.Vector3();for(let k=0;k<p.count;k++){v.fromBufferAttribute(p,k);at(v).toArray(c,k*3);}g.setAttribute('color',new THREE.BufferAttribute(c,3));return g;};
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.9});material.name='Harbour gull';
 const mesh=(g,name)=>{const m=new THREE.Mesh(g,material);m.name=name;return m;};
 const body=new THREE.Group();root.add(body);
 body.add(mesh(paint(new THREE.SphereGeometry(1,16,12).scale(.075,.068,.2),v=>v.y>.035&&Math.abs(v.x)<.05&&v.z<.12?GREY:WHITE),'Gull body'));
 const neck=mesh(paint(new THREE.SphereGeometry(1,12,8),()=>WHITE),'Gull neck');neck.position.set(0,.025,.14);neck.scale.set(.034,.034,.065);body.add(neck);
 const head=new THREE.Group();head.position.set(0,.035,.14);body.add(head);
 head.add(mesh(paint(new THREE.SphereGeometry(.058,14,10).translate(0,.01,.06),()=>WHITE),'Gull head'));
 // The bill: yellow, its tip red below and black above, as an umineko's is.
 head.add(mesh(paint(new THREE.ConeGeometry(.014,.07,8).rotateX(Math.PI/2).translate(0,0,.145),v=>v.z>.16?(v.y<0?RED:BLACK):YELLOW),'Gull bill'));
 const eyes=[];for(const s of [-1,1]){const eye=mesh(paint(new THREE.SphereGeometry(.009,6,5),()=>BLACK),'Gull eye');eye.position.set(s*.04,.025,.095);head.add(eye);eyes.push(eye);}
 // The observation point is the same visible right eye, including its small
 // look-before-peck movement. Keep one actual eye throughout the whole trip.
 const eye=eyes[1];
 const bill=new THREE.Object3D();bill.name='Gull food contact';bill.position.set(0,0,.18);head.add(bill);
 // The tail: white, a black band across it.
 body.add(mesh(paint(new THREE.BoxGeometry(.13,.014,.11).translate(0,.005,-.23),v=>v.z<-.255?BLACK:WHITE),'Gull tail'));
 const wings=[];
 for(const s of [-1,1]){
  const inner=new THREE.Group();inner.position.set(s*.06,.03,.03);body.add(inner);
  inner.add(mesh(paint(new THREE.BoxGeometry(.3,.012,.14).translate(s*.15,0,0),()=>GREY),'Gull inner wing'));
  const outer=new THREE.Group();outer.position.set(s*.3,0,0);inner.add(outer);
  outer.add(mesh(paint(new THREE.BoxGeometry(.28,.01,.11).translate(s*.14,0,-.01),v=>Math.abs(v.x)>.17?BLACK:GREY),'Gull outer wing'));
  wings.push({side:s,inner,outer});
 }
 const legs=[];
 for(const side of [-1,1]){
  const upper=new THREE.Group();upper.position.set(side*.038,-.02,-.025);root.add(upper);
  upper.add(mesh(paint(new THREE.CylinderGeometry(.008,.007,.065,6).translate(0,-.0325,0),()=>WHITE),'Gull upper leg'));
  const lower=new THREE.Group();lower.position.y=-.065;upper.add(lower);
  lower.add(mesh(paint(new THREE.CylinderGeometry(.006,.005,.055,6).translate(0,-.0275,0),()=>YELLOW),'Gull lower leg'));
  const foot=new THREE.Group();root.add(foot);
  foot.add(mesh(paint(new THREE.BoxGeometry(.045,.012,.06).translate(0,0,.015),()=>YELLOW),'Gull webbed foot'));
  legs.push({side,upper,lower,foot});
 }
 const waterEyeBasis={joint:head.position.clone(),eye:eye.position.clone()};
 return {root,body,neck,head,eyes,eye,bill,wings,legs,waterEyeBasis};
}

/** The gulls over the harbour. `update(time)` each frame (seconds). */
export function buildGulls(world,{waterSurface=null}={}){
 const F=GULLS.flap,birds=[],frame=world.group.getObjectByName(GULL_HOME.frame),fallback=new THREE.Object3D();
 fallback.position.fromArray(GULL_HOME.fixtureFrame.position);fallback.rotation.y=GULL_HOME.fixtureFrame.yaw;fallback.updateMatrixWorld(true);
 const homeFrame=frame||fallback;homeFrame.updateWorldMatrix(true,false);const frameOrigin=homeFrame.getWorldPosition(new THREE.Vector3());
 const foodGeometry=new THREE.SphereGeometry(1,10,7).scale(.055,.011,.019),tailGeometry=new THREE.ConeGeometry(.021,.04,3).rotateZ(Math.PI/2).scale(1,.5,1).translate(-.064,0,0);
 const fishMaterial=new THREE.MeshStandardMaterial({color:0xba6361,roughness:.75}),fishTailMaterial=new THREE.MeshStandardMaterial({color:0x6b4f68,roughness:.8});
 const makeFish=(name)=>{const fish=new THREE.Group();fish.name=name;fish.userData.dynamicProp=true;fish.userData.gullFood=true;
  fish.add(new THREE.Mesh(foodGeometry,fishMaterial),new THREE.Mesh(tailGeometry,fishTailMaterial));fish.traverse(o=>o.layers.set(0));world.group.add(fish);return fish;};
 for(let i=0;i<GULLS.count;i++){const b=buildGull(i);world.group.add(b.root);
  const drawn=pixelSprite(b.root,{name:'Harbour gull, drawn',dots:56,span:1.4,fps:24,layer:GULLS.layers[i],centre:[0,0,0],forward:.6,far:120});
  world.group.add(drawn.card);const home=new THREE.Vector3(...GULL_HOME.roosts[i]).applyMatrix4(homeFrame.matrixWorld),life=createGullLife({home,frameOrigin,birdIndex:i}),identity=GULLS.residents[i];
  b.root.userData.gullId=identity.id;drawn.card.userData.gullId=identity.id;
  const shadow=new THREE.Mesh(new THREE.CircleGeometry(.15,16),new THREE.MeshBasicMaterial({color:0x25383d,transparent:true,opacity:.14,depthWrite:false}));shadow.name=identity.name+' contact shadow';shadow.rotation.x=-Math.PI/2;shadow.material.userData.noInk=true;world.group.add(shadow);
  shadow.userData.gullId=identity.id;
  const observed={...identity,activity:'Resting at Sakura',phase:'home',position:new THREE.Vector3(),eye:new THREE.Vector3(),forward:new THREE.Vector3(0,0,1),velocity:new THREE.Vector3(),card:drawn.card,home:GULL_HOME.name,heldFish:false,heldSandwich:false,insideShop:false,insideSakura:false};
  const visitor={birdId:identity.id,world:new THREE.Vector3(),local:new THREE.Vector3(),exteriorWorld:new THREE.Vector3(),inside:false,crossing:false,active:false,reserving:false,pickupPocket:null,pickupRadius:0};
  birds.push({...b,...identity,drawn,life,elapsed:-i*40,launchDelay:i*40,cycle:0,raidTried:-1,raid:null,nestReserve:null,visitor,state:{},observed,shadow,phase:i*1.8,nightRest:false,bank:0,flapEnvelope:0,foodLift:{sea:null,market:null},worldYaw:life.homeYaw,previous:new THREE.Vector3(),seaFish:makeFish(identity.name+' sea catch'),marketFish:makeFish(identity.name+' spare market gurukun')});}
 let previousTime=null,motionTime=0,first=true,theftAdapter=null;
 const q=new THREE.Quaternion(),tip=new THREE.Vector3();
 function footPose(b,state){
  const flight=state.kind==='flight'||state.kind==='dive',fold=flight?gullEase(state.spread):0,H=GULL_LIFE.bodyHeight;
  const p=b.life.phases.find(p=>p.id===state.id),previous=b.life.phases[b.life.phases.indexOf(p)-1];b.root.updateWorldMatrix(true,false);
  const pointAt=(curve,distance)=>{const length=curve.getLength(),u=THREE.MathUtils.clamp(distance/length,0,1),v=gullPointAt(curve,u),t=gullTangentAt(curve,u);if(distance<0)v.addScaledVector(t,distance);if(distance>length)v.addScaledVector(t,distance-length);return {v,t,yaw:Math.atan2(t.x,t.z)};};
  const walkFoot=(phase,progress,side)=>{
   const stride=GULL_LIFE.walkStride,stance=GULL_LIFE.walkStance,d=phase.length*gullEase(progress),offset=side>0?(.5*stride*stance+.025)/stride:0,cycle=d/stride+offset,k=Math.floor(cycle),part=cycle-k;
   const startContact=(k-offset)*stride+.5*stride*stance,lastContact=phase.length-.025;
   let contact=Math.min(startContact,lastContact),lift=0,planted=true;
   if(part>=stance){const u=(part-stance)/(1-stance);contact=THREE.MathUtils.lerp(contact,Math.min(startContact+stride,lastContact),gullEase(u));lift=GULL_LIFE.walkLift*Math.sin(Math.PI*u)**2;planted=false;}
   const at=pointAt(phase.curve,contact);at.v.x+=Math.cos(at.yaw)*side*.038;at.v.z-=Math.sin(at.yaw)*side*.038;
   at.v.y=(phase.support==='market'?GULL_LIFE.market.floor:groundHeight(at.v.x,at.v.z))+.006+lift;
   return {...at,planted};
  };
  const standAt=(phase,side)=>{const at=phase.curve?gullPointAt(phase.curve,0):phase.point,yaw=phase.startYaw??phase.yaw??0,v=new THREE.Vector3(side*.038,-H+.006,-.025).applyAxisAngle(new THREE.Vector3(0,1,0),yaw).add(at);return {v,yaw,planted:true};};
  for(const leg of b.legs){let target=new THREE.Vector3(leg.side*.038,-H+.006,-.025),yaw=0,planted=!flight;
   if(state.kind==='walk'){
    const at=walkFoot(p,state.phase,leg.side),start=standAt(p,leg.side),firstStepDistance=(GULL_LIFE.walkStance*GULL_LIFE.walkStride/2-.025)*.8,u=gullEase(state.walkDistance/firstStepDistance);
    // The first left step is taken from the previous rest, while the right foot
    // stays on its exact world contact. Later stance positions are fixed in world.
    if(leg.side<0&&u<1){at.v.lerpVectors(start.v,at.v,u);at.v.y+=GULL_LIFE.walkLift*Math.sin(Math.PI*u)**2;at.planted=u===0;}
    target.copy(b.root.worldToLocal(at.v));yaw=at.yaw-state.yaw;planted=at.planted;
   }else if(state.kind==='rest'&&previous?.kind==='walk'&&state.phase*p.duration<1){
    const at=walkFoot(previous,1,leg.side),left=walkFoot(previous,1,-1),firstSide=left.planted?1:-1,index=leg.side===firstSide?0:1,u=gullEase((state.phase*p.duration-index*.5)/.5),end=target.clone().applyMatrix4(b.root.matrixWorld);
    at.v.lerp(end,u);at.v.y+=GULL_LIFE.walkLift*Math.sin(Math.PI*u)**2;target.copy(b.root.worldToLocal(at.v));yaw=(1-u)*(at.yaw-state.yaw);planted=u===0?at.planted:u===1;
   }
   target.y=THREE.MathUtils.lerp(target.y,-.045,fold);target.z=THREE.MathUtils.lerp(target.z,-.09,fold);leg.foot.position.copy(target);leg.foot.rotation.y=yaw;leg.foot.userData.planted=planted;
   const a=.065,c=.055,start=leg.upper.position,dir=target.clone().sub(start),d=THREE.MathUtils.clamp(dir.length(),Math.abs(a-c)+1e-5,a+c-1e-5);dir.normalize();
   const pole=new THREE.Vector3(0,0,1).addScaledVector(dir,-dir.z).normalize(),along=(a*a-c*c+d*d)/(2*d),height=Math.sqrt(Math.max(0,a*a-along*along)),knee=dir.clone().multiplyScalar(along).addScaledVector(pole,height);
   leg.upper.quaternion.setFromUnitVectors(new THREE.Vector3(0,-1,0),knee.clone().normalize());
   leg.lower.quaternion.copy(leg.upper.quaternion).invert().multiply(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,-1,0),dir.multiplyScalar(d).sub(knee).normalize()));
  }
 }
 function update(time,minutes=null){
  // Title preview and gameplay have separate time origins. A regression starts
  // a new epoch without advancing this call; the next positive step then moves.
  const dt=previousTime===null?0:THREE.MathUtils.clamp(time-previousTime,0,.1);previousTime=time;motionTime+=dt;
  const m=Number.isFinite(minutes)?((minutes%1440)+1440)%1440:null,night=m!==null&&(m<360||m>=1140);
  for(const b of birds){
   if(first&&night){b.elapsed=0;b.nightRest=true;}
   if(night&&b.elapsed<=b.life.phases[0].to){b.elapsed=0;b.nightRest=true;}
   if(b.nightRest&&!night){b.nightRest=false;b.elapsed=-b.launchDelay;}
   const before=b.elapsed;
   if(!b.nightRest&&!b.raid){b.elapsed+=dt;if(b.elapsed>=b.life.duration){b.elapsed-=b.life.duration;b.cycle++;if(night){b.elapsed=0;b.nightRest=true;}}}
   const raidAt=b.life.phases.find(p=>p.id==='street-walk').to;
   // An unopened real package beside this bird's nest is already a food reserve.
   // Keep it visible and leave the shop alone rather than accumulating wrappers.
   if(theftAdapter&&dt>0&&!b.nestReserve?.parent&&!birds.some(other=>other.raid)&&b.raidTried!==b.cycle&&before<raidAt&&b.elapsed>=raidAt){
    b.raidTried=b.cycle;const start=b.life.sample(raidAt,{},time).position,ticket=theftAdapter.beginRaid?.({birdId:b.id,cycle:b.cycle,at:start.clone()});
    if(ticket){b.elapsed=raidAt;b.raid=createGullSakuraRaid({bird:b,ticket,adapter:theftAdapter,world,start});}
   }
   let s;if(b.raid){const result=b.raid.update(dt,time,b.state);if(result.done){if(b.raid.object&&!b.raid.held)b.nestReserve=b.raid.object;b.raid=null;s=b.life.sample(b.elapsed,b.state,time);}else s=result.state;}else s=b.life.sample(b.elapsed,b.state,time);
   const turn=dt?Math.atan2(Math.sin(s.yaw-b.worldYaw),Math.cos(s.yaw-b.worldYaw))/dt:0;b.worldYaw=s.yaw;b.root.getWorldPosition(b.previous);
   const bank=s.kind==='flight'?THREE.MathUtils.clamp(-turn*.13,-.25,.25)*s.spread:0;b.bank+=(bank-b.bank)*(1-Math.exp(-dt*5));
   if(waterSurface)alignGullSeaCatch(s,b,time,waterSurface);
   const at=s.position.clone();b.root.position.copy(b.root.parent?b.root.parent.worldToLocal(at):at);const yawQ=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),s.yaw);b.root.quaternion.copy(b.root.parent?b.root.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(yawQ):yawQ);
   b.body.rotation.set(s.pitch,0,b.bank);b.head.rotation.set(s.headPitch,s.headYaw,0);const reach=s.headReach||0,side=s.headSide||0,neckDirection=new THREE.Vector3(side,0,.13+reach),neckLength=neckDirection.length()/2,neckRadius=.034*Math.sqrt(.065/neckLength);b.head.position.set(side,.035,.14+reach);b.neck.position.set(side/2,.025,.14+reach/2);b.neck.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),neckDirection.normalize());b.neck.scale.set(neckRadius,neckRadius,neckLength);
   for(const eye of b.eyes){eye.position.y=.025-.001*(s.eyeLook||0);eye.position.z=.095+.004*(s.eyeLook||0);}
   // Flapping in bursts and gliding between them, eased from one to the other.
   const c=((motionTime+b.phase*3.1)%F.cycle+F.cycle)%F.cycle,w=smooth(c/F.ease)*(1-smooth((c-F.flapping)/F.ease));
   const beat=(motionTime+b.phase)*F.hz*Math.PI*2;
   const flying=s.kind==='flight'||s.kind==='dive',gate=s.hoverRamp??gullEase(s.phase/.08)*(1-gullEase((s.phase-.92)/.08)),targetFlap=flying&&s.kind!=='dive'?(s.hover?1:w)*gate:0;
   // A high wait can end at any wingbeat. Ease its actual flight effort into
   // the next action instead of snapping an active wing to a phase's zero.
   b.flapEnvelope+=(targetFlap-b.flapEnvelope)*(1-Math.exp(-dt*12));const flap=flying&&s.kind!=='dive'?b.flapEnvelope*s.spread:0;
   // A brief powered flutter steadies the bill at the real package. Wings keep
   // working while the torso holds its height; this is no unsupported shelf perch.
   b.body.position.y=(s.hover?0:flap*.012*Math.sin(beat+Math.PI/2))-s.crouch;b.body.position.z=s.bodyLean||0;
   // A quiet breath does not move planted feet. Landing compression preserves volume.
   const settle=s.kind==='rest'?Math.sin(Math.PI*Math.min(1,s.phase*s.duration/.65))**2*.025:0,breath=s.id==='home'?Math.sin((motionTime+b.phase)/4.8*Math.PI*2)*.008:0,sy=1-settle+breath;
   b.body.scale.set(1/Math.sqrt(sy),sy,1/Math.sqrt(sy));
   for(const g of b.wings){
    g.inner.rotation.y=g.side*(1-s.spread)*1.12;g.outer.rotation.y=g.side*(1-s.spread)*1.4;
    const amplitude=g.side<0?.9:1;
    g.inner.rotation.z=g.side*(F.dihedral+flap*F.inner*amplitude*Math.sin(beat));
    // the tip a beat behind the arm, and held a little up in the glide
    g.outer.rotation.z=g.side*(flap*F.outer*amplitude*Math.sin(beat-F.lag)+(1-flap)*.06);
   }
   footPose(b,s);b.root.updateWorldMatrix(true,true);
   b.observed.position.copy(b.root.getWorldPosition(tip));b.observed.eye.copy(b.eye.getWorldPosition(tip));b.head.getWorldQuaternion(q);b.observed.forward.set(0,0,1).applyQuaternion(q).normalize();
   b.observed.velocity.copy(b.observed.position).sub(b.previous).multiplyScalar(dt?1/dt:0);b.observed.activity=b.nightRest?'Roosting at home on Sakura':s.activity;b.observed.phase=s.id;b.observed.heldFish=s.seaFish||s.marketFish;
   b.shadow.visible=s.kind==='rest'||s.kind==='walk';const shadowAt=b.observed.position.clone();shadowAt.y-=GULL_LIFE.bodyHeight-.004;b.shadow.position.copy(b.shadow.parent?b.shadow.parent.worldToLocal(shadowAt):shadowAt);
   const food=(object,kind,held)=>{
    object.visible=held||kind==='sea'&&s.id==='sea-catch'&&s.phase<.5||kind==='market'&&['market-flight','market-walk','market-peck'].includes(s.id)&&!held;
    if(!held)b.foodLift[kind]=null;if(!object.visible)return;
    if(held){b.bill.getWorldPosition(object.position);const billQ=b.bill.getWorldQuaternion(new THREE.Quaternion()),target=billQ.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI/2));
     if(s.swallow===kind)object.position.addScaledVector(new THREE.Vector3(0,0,1).applyQuaternion(billQ),-.09*(s.swallowProgress??0));
     // Keep the actual fish flat at pickup; turn it in the bill only after the
     // tail has lifted clear of the water/floor. The same object changes grip.
     const surface=s.foodAt[kind]?.[1]??object.position.y;if(b.foodLift[kind]===null&&object.position.y>=surface+.08)b.foodLift[kind]=0;
     if(b.foodLift[kind]!==null)b.foodLift[kind]+=dt;
     object.quaternion.identity().slerp(target,gullEase((b.foodLift[kind]??0)/.6));}
    else{object.position.fromArray(s.foodAt[kind]);object.quaternion.identity();}
   };
   food(b.seaFish,'sea',s.seaFish);food(b.marketFish,'market',s.marketFish);
   b.raid?.afterPose(dt);b.observed.heldSandwich=!!b.raid?.held;b.observed.insideSakura=b.observed.insideShop=!!b.raid?.inside;
   const v=b.visitor;v.active=!!b.raid;v.inside=!!b.raid?.inside;v.crossing=!!b.raid?.crossing;v.reserving=v.inside&&!!b.raid?.reserving;v.pickupPocket=v.inside?b.raid?.ticket.pickupPocket||null:null;v.pickupRadius=v.inside?b.raid?.ticket.pickupRadius||0:0;v.world.copy(b.observed.position);
   if(b.raid){const {shopGroup}=b.raid.ticket;v.local.copy(v.world);if(v.inside)shopGroup.worldToLocal(v.local);else v.local.applyMatrix4(b.raid.streetMatrix.clone().invert());v.exteriorWorld.copy(v.local).applyMatrix4(b.raid.streetMatrix);}
  }
  if(m!==null)first=false;
 }
 update(0);
 return {birds,update,home:GULL_HOME,waterSurface,observe(id='shio'){return birds.find(b=>b.id===id)?.observed||null;},setSakuraTheftAdapter(adapter){theftAdapter=adapter||null;},sakuraVisitors(){return birds.filter(b=>b.visitor.active).map(b=>b.visitor);}};
}
