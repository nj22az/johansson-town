import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildAvatar,HAND,handPoint} from '../src/avatars/build.js';
import {CAST_RECIPES,recipeFor} from '../src/avatars/cast.js';
import {createAvatarAnimator,GESTURES} from '../src/avatars/animate.js';
import {fitAvatarHeldProp,lowerLip,canSocket} from '../src/avatars/consume.js';
import {wristExcess,canRim,playCanDrink,forgetWays,levelWeights,DRINK_CAN,CAN_PARTS} from '../src/avatars/drink-can.js';
import {faceLayout} from '../src/avatars/face.js';
import {shapeHeadPoint} from '../src/avatars/head-profile.js';
import {createDrinkProp,disposeServing} from '../src/people/izakaya-beer.js';
installDOM();
const DT=1/60,UPPER=['spine','chest','neck','head','shoulderL','elbowL','handL','shoulderR','elbowR','handR'];
const observed={wristStep:0,jointTurn:0,angularStepChange:0,wristExcess:0,headTranslation:0,clavicleStep:0};
after(()=>console.log('Measured drink handoff maxima:',JSON.stringify(observed)));
function setup(name,seated){const a=buildAvatar(typeof name==='string'?recipeFor(name):name),anim=createAvatarAnimator(a,{initialTime:0,random:()=>.5}),state={seated,seatHeight:.42,pose:seated?'Drink':'DrinkStanding'};return {a,anim,state,headRest:a.bones.head.position.clone(),segments:[a.bones.elbowR.position.length(),a.bones.handR.position.length()]};}
function propAt(a,kind){const p=createDrinkProp(kind,{held:true});a.bones.handR.add(p);return p;}
// The real adapter order: actor.update animates first, then fits a generic vessel; a keyed can owns its own socket.
function frame(f,prop,elapsed,overrides={}){f.anim.update(DT,{...f.state,heldProp:prop,consumeElapsed:elapsed,...overrides});if(prop&&!f.anim.canCue&&!f.anim.beerCue)fitAvatarHeldProp(f.a,prop,f.anim.consumption?.lift||0);
 assert.ok(f.a.bones.head.position.distanceTo(f.headRest)<1e-8,'The head stays attached throughout the drink');
 assert.ok(Math.abs(f.a.bones.elbowR.position.length()-f.segments[0])<1e-8&&Math.abs(f.a.bones.handR.position.length()-f.segments[1])<1e-8,'The arm segments retain their actual lengths');return snapshot(f.a);}
function snapshot(a){a.root.updateMatrixWorld(true);const wrist=a.bones.handR.getWorldPosition(new THREE.Vector3()),shoulder=a.bones.shoulderR.getWorldPosition(new THREE.Vector3()),elbow=a.bones.elbowR.getWorldPosition(new THREE.Vector3());return {wrist,armExtension:shoulder.distanceTo(wrist)/(shoulder.distanceTo(elbow)+elbow.distanceTo(wrist)),head:a.bones.head.getWorldPosition(new THREE.Vector3()),headLocal:a.bones.head.position.clone(),shoulderLocal:a.bones.shoulderR.position.clone(),excess:Math.max(...['L','R'].map(s=>wristExcess(a.bones['hand'+s].quaternion,s))),q:UPPER.map(j=>a.bones[j].quaternion.clone())};}
function lips(a){const m=a.measure,L=faceLayout(a.recipe),theta=Math.PI*.28+L.mouthY/256*Math.PI*.58,phi=Math.PI/2-.95+L.mouthX/256*1.9;
 const v=shapeHeadPoint(new THREE.Vector3(-Math.cos(phi)*Math.sin(theta),Math.cos(theta),Math.sin(phi)*Math.sin(theta)),m.profile);return a.bones.head.localToWorld(new THREE.Vector3(v.x*m.Rh*m.headSX,m.headCentre-m.headY+v.y*m.Rh*m.headSY,v.z*m.Rh*.98+.025*m.k));}
const rimError=(a,p)=>p.localToWorld(new THREE.Vector3(0,p.userData.rimHeight,0)).distanceTo(lips(a));
function motionCheck(before,after,label,previousTurn=null){
 const step=after.wrist.distanceTo(before.wrist),head=after.headLocal.distanceTo(before.headLocal),turn=after.q.map((q,j)=>q.angleTo(before.q[j]));
 observed.wristStep=Math.max(observed.wristStep,step);observed.jointTurn=Math.max(observed.jointTurn,...turn);observed.wristExcess=Math.max(observed.wristExcess,after.excess);observed.headTranslation=Math.max(observed.headTranslation,head);observed.clavicleStep=Math.max(observed.clavicleStep,after.shoulderLocal.distanceTo(before.shoulderLocal));
 if(previousTurn)observed.angularStepChange=Math.max(observed.angularStepChange,...turn.map((v,j)=>Math.abs(v-previousTurn[j])));
 assert.ok(step<.03,`${label}: wrist step ${(step*1000).toFixed(2)}mm`);assert.ok(head<.01,`${label}: head translation step ${(head*1000).toFixed(2)}mm`);
 assert.ok(after.excess<.05,`${label}: anatomical wrist excess ${after.excess.toFixed(4)}rad`);
 assert.ok(after.shoulderLocal.distanceTo(before.shoulderLocal)<.01,`${label}: the real clavicle moves continuously`);
 turn.forEach((v,j)=>{assert.ok(v<.3,`${label}: ${UPPER[j]} turn ${v.toFixed(3)}rad (${(after.armExtension*100).toFixed(2)}% arm extension)`);if(previousTurn)assert.ok(Math.abs(v-previousTurn[j])<.06,`${label}: ${UPPER[j]} angular step change ${Math.abs(v-previousTurn[j]).toFixed(3)}rad`);});
 return {step,turn,change:previousTurn?Math.max(...turn.map((v,j)=>Math.abs(v-previousTurn[j]))):0};
}

test('the first authored coffee and hot-sake sip after a can reaches the lips on the same animator',t=>{
 let maximum=0;
 for(const name of ['Johansson','Thuan','Sverker'])for(const seated of [false,true]){
  const f=setup(name,seated);
  try{for(const kind of ['coffee','sake']){
   const can=propAt(f.a,'can');for(let i=0;i<36;i++)frame(f,can,2.4);disposeServing(can);
   const cup=propAt(f.a,kind);try{
    // The pre-existing grip suite advances its externally authored phases faster than wall time. Contact is still contact.
    for(const phase of [0,.45,1.2])for(let i=0;i<12;i++)frame(f,cup,phase);
    assert.equal(f.anim.canCue,null,'The old can releases ownership');const error=rimError(f.a,cup);maximum=Math.max(maximum,error);
    assert.ok(error<.015,`${name}/${kind}/${seated}: first sip ${(error*1000).toFixed(2)}mm off the lips`);
   }finally{disposeServing(cup);}
  }}finally{f.a.dispose();}
 }
 t.diagnostic('Maximum first-sip rim error: '+(maximum*1000).toFixed(3)+'mm');
});

test('the real rendered can pose eases into coffee without a wrist snap after the adapter fits it',t=>{
 let maximum=0;
 for(const name of ['Thuan','Sverker'])for(const seated of [false,true]){
  const f=setup(name,seated),can=propAt(f.a,'can');let cup;
  try{
   for(let i=0;i<60;i++)frame(f,can,2.4);let before=snapshot(f.a),turn=null;disposeServing(can);cup=propAt(f.a,'coffee');
   for(let i=0;i<36;i++){
    const after=frame(f,cup,i*DT),m=motionCheck(before,after,`${name}/${seated}/entry/${i}`,turn);
    if(i===0){assert.ok(after.wrist.distanceTo(before.wrist)<.0015,'The first frame starts at the actual wrist');assert.ok(Math.max(...m.turn)<.01,'The first frame keeps the rendered upper-body pose');}
    maximum=Math.max(maximum,m.step);before=after;turn=m.turn;
   }
  }finally{disposeServing(can);disposeServing(cup);f.a.dispose();}
 }
 t.diagnostic('Maximum entry wrist step: '+(maximum*1000).toFixed(3)+'mm');
});

test('interrupting the handoff returns from its current rendered pose, with no frozen or jumping wrist',t=>{
 let maximum=0;
 for(const name of ['Thuan','Sverker']){
  const f=setup(name,true),can=propAt(f.a,'can');let cup;
  try{
   for(let i=0;i<60;i++)frame(f,can,2.4);disposeServing(can);cup=propAt(f.a,'coffee');
   for(let i=0;i<8;i++)frame(f,cup,i*DT);let before=snapshot(f.a),turn=null;const start=before.wrist.clone();disposeServing(cup);
   for(let i=0;i<48;i++){
    const after=frame(f,null,0,{pose:'Sit'}),m=motionCheck(before,after,`${name}/interrupt/${i}`,turn);
    if(i===0)assert.ok(m.step<.0015,'An interruption begins at the pose actually displayed');maximum=Math.max(maximum,m.step);before=after;turn=m.turn;
   }
   assert.ok(before.wrist.distanceTo(start)>.02,'The released hand actually returns instead of freezing');
  }finally{disposeServing(can);disposeServing(cup);f.a.dispose();}
 }
 t.diagnostic('Maximum interrupted-release wrist step: '+(maximum*1000).toFixed(3)+'mm');
});

test('a bought-can gesture transfers ownership even when generic consumption is null',()=>{
 const f=setup('Johansson',false),can=propAt(f.a,'can');let cup;
 try{
  f.anim.play('DrinkCanOpened');for(let i=0;i<84;i++)frame(f,can,0,{pose:undefined});
  assert.equal(f.anim.consumption,null);assert.ok(f.anim.canCue?.w>.99,'The keyed gesture really owns the arm');
  const before=snapshot(f.a);f.anim.stop();disposeServing(can);cup=propAt(f.a,'coffee');const after=frame(f,cup,0);
  assert.ok(after.wrist.distanceTo(before.wrist)<.0015,'Bought-can transfer begins at the actual wrist');
  assert.ok(Math.max(...after.q.map((q,j)=>q.angleTo(before.q[j])))<.01,'Bought-can transfer preserves the actual starting pose');
  for(const phase of [0,.45,1.2])for(let i=0;i<12;i++)frame(f,cup,phase);
  assert.ok(rimError(f.a,cup)<.015,'The bought-can successor reaches its authored sip contact');
 }finally{disposeServing(can);disposeServing(cup);f.a.dispose();}
});

test('the ordinary coffee cycle keeps its authored arc and exact contact without the former elbow velocity step',t=>{
 let maximum=0;
 for(const name of ['Thuan','Sverker'])for(const seated of [false,true]){
  const f=setup(name,seated),cup=propAt(f.a,'coffee');
  try{
   for(let i=0;i<60;i++)frame(f,cup,0);let before=snapshot(f.a),turn=null;
   for(let i=0;i<=144;i++){
    const after=frame(f,cup,i*DT),m=motionCheck(before,after,`${name}/${seated}/coffee-only/${i}`,turn);maximum=Math.max(maximum,m.change);
    if(f.anim.consumption.lift===1)assert.ok(rimError(f.a,cup)<.015,'The corrected arc retains exact authored lip contact');before=after;turn=m.turn;
   }
  }finally{disposeServing(cup);f.a.dispose();}
 }
 t.diagnostic('Maximum coffee-only angular step change: '+maximum.toFixed(7)+'rad (former Sverker fault0.0611427rad)');
});

test('interrupting a keyed can at the lips eases the actual wrist back to rest',t=>{
 let maximum=0;
 for(const name of ['Thuan','Sverker']){
  const f=setup(name,true),can=propAt(f.a,'can');
  try{
   for(let i=0;i<60;i++)frame(f,can,1.2);let before=snapshot(f.a),turn=null;disposeServing(can);
   for(let i=0;i<60;i++){
    const after=frame(f,null,0,{pose:'Sit'}),m=motionCheck(before,after,`${name}/can-release/${i}`,turn);if(i===0)assert.ok(m.step<.0015,'Release starts at the actual keyed wrist');maximum=Math.max(maximum,m.step);before=after;turn=m.turn;
   }
  }finally{disposeServing(can);f.a.dispose();}
 }
 t.diagnostic('Maximum keyed-can release wrist step: '+(maximum*1000).toFixed(3)+'mm');
});

test('a second vessel after one Sit frame keeps the displayed pose and closes the extreme-body contact continuously',t=>{
 let maximum=0,error=0;
 const extreme={...CAST_RECIPES.Johansson,age:'adult',body:{...CAST_RECIPES.Johansson.body,height:1,proportion:'classic'},head:{...CAST_RECIPES.Johansson.head,size:1,form:'round'}};
 for(const who of ['Sverker',extreme]){
  const f=setup(who,true),headRest=f.a.bones.head.position.clone(),first=propAt(f.a,'draft');let second;
  try{
   for(let i=0;i<60;i++)frame(f,first,1.2);let before=snapshot(f.a),after=frame(f,null,0,{pose:'Sit'});
   assert.ok(after.wrist.distanceTo(before.wrist)<.0015,'The single Sit frame starts an eased release');before=after;disposeServing(first);second=propAt(f.a,'bottle');let turn=null;
   for(let i=0;i<24;i++){
    after=frame(f,second,1.2);const m=motionCheck(before,after,`second-vessel/${i}`,turn);if(i===0)assert.ok(m.step<.0015,'The new vessel starts at the last rendered wrist');
    assert.ok(f.a.bones.head.position.distanceTo(headRest)<1e-8,'The head stays attached at its exact rest translation');maximum=Math.max(maximum,m.step);before=after;turn=m.turn;
   }
   const miss=rimError(f.a,second);error=Math.max(error,miss);assert.ok(miss<.015,'The successor reaches the same strict authored lip contact');
  }finally{disposeServing(first);disposeServing(second);f.a.dispose();}
 }
 t.diagnostic('Second-vessel maximum wrist step '+(maximum*1000).toFixed(3)+'mm; final rim error '+(error*1000).toFixed(3)+'mm');
});

test('a displayed idle can keeps its actual source through keyed entry, the whole performance, fade-out and expiry',t=>{
 let maximum=0,first=0,contact=0;
 for(const who of ['Thuan','Johansson','Sverker','Vy'])for(const seated of [false,true])for(const move of ['DrinkCan','DrinkCanOpened']){
  const f=setup(who,seated),can=createDrinkProp('can',{held:true,sealed:move==='DrinkCan'});f.a.bones.handR.add(can);
  try{
   let before=null,turn=null;
   for(let i=0;i<30;i++){const after=frame(f,can,0,{pose:undefined});assert.ok(after.excess<.05,'The idle fitted can has a valid wrist');if(before)turn=after.q.map((q,j)=>q.angleTo(before.q[j]));before=after;}
   let oldCan=can.getWorldPosition(new THREE.Vector3());const lip=lowerLip(f.a).lower;let contacts=0;
   f.anim.play(move);
   // Include the final warm pose and the exact expiry frame; the older keyed no-pop suite starts after that first join.
   for(let i=0;i<Math.ceil(GESTURES[move]/DT)+65;i++){
    const after=frame(f,can,0,{pose:undefined}),m=motionCheck(before,after,`${who}/${seated}/${move}/${i}`,turn),at=can.getWorldPosition(new THREE.Vector3()),step=at.distanceTo(oldCan);
    maximum=Math.max(maximum,step);assert.ok(step<.03,`${who}/${seated}/${move}/${i}: can step ${(step*1000).toFixed(3)}mm`);
    if(i===0){first=Math.max(first,m.step,step);assert.ok(m.step<.0015&&step<.0015,'The first keyed frame keeps the fitted wrist and can');assert.ok(Math.max(...m.turn)<.01,'Zero keyed hand weight preserves the actual upper-body source');}
    const c=f.anim.canCue;if(c?.w>.99&&c.lip>.99){const error=can.localToWorld(canRim(can)).distanceTo(f.a.bones.head.localToWorld(lip.clone()));contact=Math.max(contact,error);assert.ok(error<.002,'The original strict keyed lower-lip contact remains intact');contacts++;}
    before=after;turn=m.turn;oldCan=at;
   }
   assert.ok(contacts>5,'The whole keyed drink actually reaches its authored contacts');assert.equal(f.anim.gesture,null,'The can performance really expires');
  }finally{disposeServing(can);f.a.dispose();}
 }
 t.diagnostic(`Whole keyed can maximum step ${(maximum*1000).toFixed(3)}mm; first displayed-source join ${(first*1000).toFixed(3)}mm; lip error ${(contact*1000).toFixed(3)}mm`);
});

test('interrupting and restarting the same displayed can preserves the real intermediate pose',t=>{
 let maximum=0,first=0;
 for(const who of ['Thuan','Johansson','Sverker','Vy'])for(const seated of [false,true]){
  const f=setup(who,seated),can=propAt(f.a,'can');
  try{
   let before=null,turn=null;for(let i=0;i<30;i++){const after=frame(f,can,0,{pose:undefined});if(before)turn=after.q.map((q,j)=>q.angleTo(before.q[j]));before=after;}
   const idle=f.a.root.worldToLocal(before.wrist.clone());assert.equal(f.anim.play('DrinkCanOpened'),true,'The first keyed action starts');let oldCan=can.getWorldPosition(new THREE.Vector3()),contact=false;
   const step=(label,source=false)=>{const after=frame(f,can,0,{pose:undefined}),m=motionCheck(before,after,`${who}/${seated}/${label}`,turn),at=can.getWorldPosition(new THREE.Vector3()),d=at.distanceTo(oldCan);maximum=Math.max(maximum,d);assert.ok(d<.03,`${label}: the actual can moves ${(d*1000).toFixed(3)}mm`);if(source){first=Math.max(first,m.step,d);assert.ok(m.step<.0015&&d<.0015&&Math.max(...m.turn)<.01,`${who}/${seated}/${label}: actual source wrist ${(m.step*1000).toFixed(3)}mm, can ${(d*1000).toFixed(3)}mm, joints ${m.turn.map((v,j)=>UPPER[j]+':'+v.toFixed(5)).join(', ')}`);}before=after;turn=m.turn;oldCan=at;};
   for(let i=0;i<Math.ceil(GESTURES.DrinkCanOpened/DT);i++){step('first/'+i,i===0);if(f.anim.canCue?.w>.99&&f.anim.canCue.lip>.99){contact=true;break;}}
   assert.ok(contact,'The interrupted source is really at the lips');f.anim.stop();for(let i=0;i<3;i++)step('idle interruption/'+i,i===0);
   assert.equal(f.anim.play('DrinkCanOpened'),true,'The restarted action starts instead of being ignored');let restartedContacts=0,restFrames=0;
   for(let i=0;i<Math.ceil(GESTURES.DrinkCanOpened/DT)+65;i++){step('restart/'+i,i===0);if(f.anim.canCue?.w>.99&&f.anim.canCue.lip>.99)restartedContacts++;
    if(f.anim.canCue?.w<.01&&f.anim.gestureTime>GESTURES.DrinkCanOpened*.8){restFrames++;assert.ok(f.a.root.worldToLocal(before.wrist.clone()).distanceTo(idle)<.03,'The keyed fade-out returns to its actual idle owner, rather than lifting back to its cached sip');}}
   assert.ok(restartedContacts>5,'The restarted performance actually completes its authored sip contacts');assert.equal(f.anim.gesture,null,'The restarted keyed performance really expires');
   assert.ok(restFrames>0,'The complete fade-out is sampled before the gesture expires');
   assert.ok(f.a.root.worldToLocal(before.wrist.clone()).distanceTo(idle)<.03,'After the full return the can is held at its actual idle height');
  }finally{disposeServing(can);f.a.dispose();}
 }
 t.diagnostic(`Interrupted/restarted can maximum step ${(maximum*1000).toFixed(3)}mm; source join ${(first*1000).toFixed(3)}mm`);
});

test('idle sealed and opened cans own only the right arm and leave ordinary acting and tab state alone',()=>{
 const ordinary=['root','hips','spine','chest','neck','head','shoulderL','elbowL','handL','thighL','kneeL','footL','thighR','kneeR','footR'];
 const savedRandom=Math.random;Math.random=()=>.5;
 const sameRotation=(a,b,label)=>{
  // q and -q are the same rotation. Compare components after choosing the same hemisphere, avoiding angleTo's acos noise.
  const sign=a.dot(b)<0?-1:1,error=Math.max(...a.toArray().map((v,i)=>Math.abs(v-sign*b.toArray()[i])));
  assert.ok(error<1e-8,`${label}: ordinary rotation changed (${error})`);
 };
 try{
  for(const who of ['Thuan','Johansson','Sverker','Vy'])for(const seated of [false,true])for(const sealed of [false,true]){
   const held=setup(who,seated),empty=setup(who,seated),can=createDrinkProp('can',{held:true,sealed});held.a.bones.handR.add(can);
   const seal=can.userData.sealed,sealState=seal?{off:seal.off,done:seal.done,ring:seal.ring.toArray()}:null,parts=[];
   can.traverse(part=>{if(part!==can)parts.push({part,parent:part.parent,position:part.position.toArray(),quaternion:part.quaternion.toArray(),scale:part.scale.toArray(),visible:part.visible});});
   try{
    for(let i=0;i<30;i++){
     const label=`${who}/${seated?'seated':'standing'}/${sealed?'sealed':'opened'}/idle${i}`;
     // Matching deterministic actors, including the real post-update fitter gate, with no consumption or gesture.
     frame(held,can,0,{pose:undefined});frame(empty,null,0,{pose:undefined});
     assert.equal(held.anim.consumption,null,label+' does not start generic consumption');
     assert.equal(held.anim.canCue,null,label+' does not start a keyed drink');
     assert.equal(held.anim.gesture,null,label+' does not start a gesture');
     for(const joint of ordinary){
      const a=held.a.bones[joint],b=empty.a.bones[joint];
      assert.ok(a&&b,label+' has ordinary core joint '+joint);
      sameRotation(a.quaternion,b.quaternion,label+'/'+joint);
      assert.ok(a.position.distanceTo(b.position)<1e-8,label+'/'+joint+' keeps its ordinary local position');
     }
     sameRotation(held.a.root.quaternion,empty.a.root.quaternion,label+'/body root');
     assert.ok(held.a.root.position.distanceTo(empty.a.root.position)<1e-8,label+' keeps its ordinary body placement');
     assert.ok(wristExcess(held.a.bones.handR.quaternion,'R')<.05,label+' has a valid actual held wrist');
     assert.equal(can.parent,held.a.bones.handR,label+' keeps the can in the actual right hand');
     const socket=canSocket(held.a.measure,can),expected=new THREE.Matrix4().compose(socket.position,socket.quaternion,new THREE.Vector3(1,1,1));
     assert.ok(Math.max(...can.matrix.elements.map((v,j)=>Math.abs(v-expected.elements[j])))<1e-8,label+' preserves the exact public can socket');
     assert.equal(can.userData.sealed,seal,label+' preserves opened/sealed state identity');
     if(seal){
      assert.equal(seal.off,sealState.off,label+' does not tear the tab');
      assert.equal(seal.done,sealState.done,label+' does not pocket the tab');
      assert.deepEqual(seal.ring.toArray(),sealState.ring,label+' does not move the tab ring in its local frame');
     }
     // Includes the actual sealed tab/opening and the opened can's visible lid/ring parts. World motion is permitted;
     // local part motion, reparenting, hiding or removal would be an opening side effect during an idle hold.
     for(const saved of parts){const part=saved.part;
      assert.equal(part.parent,saved.parent,label+'/'+part.name+' preserves its parent');
      assert.deepEqual(part.position.toArray(),saved.position,label+'/'+part.name+' preserves its local position');
      assert.deepEqual(part.quaternion.toArray(),saved.quaternion,label+'/'+part.name+' preserves its local rotation');
      assert.deepEqual(part.scale.toArray(),saved.scale,label+'/'+part.name+' preserves its local scale');
      assert.equal(part.visible,saved.visible,label+'/'+part.name+' preserves its visibility');
     }
    }
   }finally{disposeServing(can);held.a.dispose();empty.a.dispose();}
  }
 }finally{Math.random=savedRandom;}
});

test('full keyed can ownership preserves the original retarget independently of its actual cached source',t=>{
 const owned=Object.keys(DRINK_CAN.joints),savedRandom=Math.random;Math.random=()=>.5;
 const sameRotation=(a,b,label)=>{
  // Compare equivalent q/-q in one hemisphere; angleTo adds acos noise to an identity comparison.
  const av=a.toArray(),bv=b.toArray(),sign=a.dot(b)<0?-1:1;
  const error=Math.max(...av.map((v,i)=>Math.abs(v-sign*bv[i])));
  assert.ok(error<1e-8,`${label}: quaternion error ${error}`);
 };
 const sameMatrix=(a,b,label)=>{
  const error=Math.max(...a.elements.map((v,i)=>Math.abs(v-b.elements[i])));
  assert.ok(error<1e-8,`${label}: matrix error ${error}`);
 };
 const sameCues=(a,b,label)=>{
  assert.deepEqual(Object.keys(a).sort(),Object.keys(b).sort(),label+' cue fields');
  for(const key of Object.keys(a)){
   if(a[key]&&typeof a[key]==='object')sameCues(a[key],b[key],label+'/'+key);
   else if(typeof a[key]==='number')assert.ok(Math.abs(a[key]-b[key])<1e-8,`${label}/${key}: ${a[key]} versus ${b[key]}`);
   else assert.equal(a[key],b[key],label+'/'+key);
  }
 };
 const socketCheck=(f,p,label)=>{
  assert.equal(p.parent,f.a.bones.handR,label+' keeps the actual can in its right hand');
  const socket=canSocket(f.a.measure,p),expected=new THREE.Matrix4().compose(socket.position,socket.quaternion,new THREE.Vector3(1,1,1));
  sameMatrix(p.matrix,expected,label+'/actual hand socket');
 };
 const contacts=(f,p,cue,label)=>{
  f.a.root.updateMatrixWorld(true);
  const lip=p.localToWorld(canRim(p)).distanceTo(f.a.bones.head.localToWorld(lowerLip(f.a).lower.clone()));
  if(cue.lip>.99)assert.ok(lip<.002,`${label}: keyed lower-lip error ${(lip*1000).toFixed(4)}mm`);
  let ring=null;
  if(p.userData.sealed&&!p.userData.sealed.off){
   const seal=p.userData.sealed,hook=f.a.bones.handL.localToWorld(new THREE.Vector3(...handPoint(f.a.measure,'L',HAND.hookAt)));
   ring=hook.distanceTo(seal.tab.localToWorld(seal.ring.clone()));
   if(cue.ring>.99)assert.ok(ring<.002,`${label}: hooked finger/ring error ${(ring*1000).toFixed(4)}mm`);
  }
  for(const side of ['L','R'])assert.ok(wristExcess(f.a.bones['hand'+side].quaternion,side)<.05,label+' retains the strict '+side+' wrist anatomy');
  assert.ok(f.a.bones.head.position.distanceTo(f.headRest)<1e-8,label+' keeps the head at its exact local rest translation');
  assert.ok(Math.abs(f.a.bones.elbowR.position.length()-f.segments[0])<1e-8&&Math.abs(f.a.bones.handR.position.length()-f.segments[1])<1e-8,label+' retains the actual arm lengths');
  socketCheck(f,p,label);
  return {lip,ring};
 };
 const cases=[{sealed:true,time:.8,part:CAN_PARTS.open},{sealed:false,time:3.9,part:CAN_PARTS.drink},{sealed:false,time:7.15,part:CAN_PARTS.drink}];
 let comparisons=0,strictSourceContacts=0,ringComparisons=0;
 try{
  for(const who of ['Thuan','Johansson','Sverker','Vy'])for(const seated of [false,true])for(const spec of cases){
   const label=`${who}/${seated?'seated':'standing'}/${spec.sealed?'sealed':'opened'}/${spec.time}s`;
   const candidate=setup(who,seated),original=setup(who,seated),source=setup(who,seated);
   const candidateCan=createDrinkProp('can',{held:true,sealed:spec.sealed}),originalCan=createDrinkProp('can',{held:true,sealed:spec.sealed});
   // This third real rig supplies an actual alternate sip pose. Its can is open because it is already drinking.
   // Only its tracked joint rotations are transferred; the evaluated pair keeps identical time, body and held geometry.
   const sourceCan=createDrinkProp('can',{held:true});
   candidate.a.bones.handR.add(candidateCan);original.a.bones.handR.add(originalCan);source.a.bones.handR.add(sourceCan);
   try{
    for(let i=0;i<30;i++)for(const [f,p] of [[candidate,candidateCan],[original,originalCan],[source,sourceCan]])frame(f,p,0,{pose:undefined});
    assert.equal(candidateCan.userData.rimHeight,originalCan.userData.rimHeight,label+' uses the same actual rim height');
    assert.deepEqual(candidateCan.userData.grip,originalCan.userData.grip,label+' uses the same actual held geometry');
    assert.equal(!!candidateCan.userData.sealed,!!originalCan.userData.sealed,label+' uses the same opening state');
    // Obtain the source through the public full-weight retarget, never by sampling/copying authored tracks.
    forgetWays(source.a);
    const sourceCue=playCanDrink(source.a,sourceCan,5.6,1);
    assert.ok(sourceCue.lip>.99,label+' alternate source really is an authored lip contact');
    contacts(source,sourceCan,sourceCue,label+'/third-rig source');
    strictSourceContacts++;
    for(const joint of owned){
     assert.ok(candidate.a.bones[joint]&&original.a.bones[joint]&&source.a.bones[joint],label+' has tracked joint '+joint);
     assert.ok(candidate.a.bones[joint].position.distanceTo(source.a.bones[joint].position)<1e-8,label+'/'+joint+' has the same measured local geometry');
     candidate.a.bones[joint].quaternion.copy(source.a.bones[joint].quaternion);
    }
    // The real adapter already fitted this SAME candidate can during warm-up. Updating the bones carries that socket;
    // no invented world-space target or prop transform is substituted for the visible source.
    candidate.a.root.updateMatrixWorld(true);original.a.root.updateMatrixWorld(true);
    contacts(candidate,candidateCan,sourceCue,label+'/actual cached source');
    const frameBone=candidate.a.bones.shoulderR.parent,grasp=new THREE.Vector3(0,candidateCan.userData.grip?.height??.06,0);
    const under={grasp,position:frameBone.worldToLocal(candidateCan.localToWorld(grasp.clone())),
     quaternion:frameBone.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(candidate.a.bones.handR.getWorldQuaternion(new THREE.Quaternion())),
     elbow:frameBone.worldToLocal(candidate.a.bones.elbowR.getWorldPosition(new THREE.Vector3())),startPosition:null};
    assert.ok(candidate.a.bones.handR.getWorldPosition(new THREE.Vector3()).distanceTo(original.a.bones.handR.getWorldPosition(new THREE.Vector3()))>.02,label+' supplies a genuinely different measured starting wrist');
    assert.ok(Math.max(...owned.map(j=>candidate.a.bones[j].quaternion.angleTo(original.a.bones[j].quaternion)))>.05,label+' supplies genuinely different tracked source rotations');
    const unowned=Object.keys(candidate.a.bones).filter(j=>!owned.includes(j));
    const lowerBefore=unowned.map(j=>({j,q:candidate.a.bones[j].quaternion.clone(),p:candidate.a.bones[j].position.clone()}));
    for(const j of unowned){sameRotation(candidate.a.bones[j].quaternion,original.a.bones[j].quaternion,label+'/'+j+' identical unowned base');assert.ok(candidate.a.bones[j].position.distanceTo(original.a.bones[j].position)<1e-8,label+'/'+j+' identical unowned local position');}
    sameMatrix(candidate.a.root.matrixWorld,original.a.root.matrixWorld,label+'/identical body placement');
    const blend={in:spec.time-spec.part[0],out:spec.part[1]-spec.time};
    assert.deepEqual(levelWeights(blend),[1,1,1],label+' is genuinely inside full keyed ownership');
    // Reset both independent solver histories. The original call has no source layer and no blend argument at all.
    // It is the current default retarget, including its authorized contact-weight fixes, not frozen pre-repair output.
    // The candidate call still receives the real, different under-pose. Equality is the public ownership contract.
    forgetWays(candidate.a);forgetWays(original.a);
    const candidateCue=playCanDrink(candidate.a,candidateCan,spec.time,1,blend,under);
    const originalCue=playCanDrink(original.a,originalCan,spec.time,1);
    candidate.a.root.updateMatrixWorld(true);original.a.root.updateMatrixWorld(true);
    for(const joint of owned){const a=candidate.a.bones[joint],b=original.a.bones[joint];
     sameRotation(a.quaternion,b.quaternion,label+'/'+joint+' fully owned rotation');
     assert.ok(a.position.distanceTo(b.position)<1e-8,label+'/'+joint+' fully owned local position');
     sameMatrix(a.matrixWorld,b.matrixWorld,label+'/'+joint+' fully owned world pose');
    }
    for(const saved of lowerBefore){const a=candidate.a.bones[saved.j],b=original.a.bones[saved.j];sameRotation(a.quaternion,saved.q,label+'/'+saved.j+' remains unowned');sameRotation(a.quaternion,b.quaternion,label+'/'+saved.j+' original unowned rotation');assert.ok(a.position.distanceTo(saved.p)<1e-8&&a.position.distanceTo(b.position)<1e-8,label+'/'+saved.j+' remains at its actual unowned local position');}
    sameMatrix(candidateCan.matrixWorld,originalCan.matrixWorld,label+'/actual can world pose');
    sameMatrix(candidateCan.matrix,originalCan.matrix,label+'/actual can local pose');
    sameCues(candidateCue,originalCue,label+'/owned cues and contact corrections');
    const candidateContacts=contacts(candidate,candidateCan,candidateCue,label+'/candidate'),originalContacts=contacts(original,originalCan,originalCue,label+'/original');
    assert.ok(Math.abs(candidateContacts.lip-originalContacts.lip)<1e-8,label+' has identical real rim/lip distance');
    if(candidateContacts.ring!==null){assert.ok(originalContacts.ring!==null&&Math.abs(candidateContacts.ring-originalContacts.ring)<1e-8,label+' has identical real hooked-finger/ring distance');ringComparisons++;}
    comparisons++;
   }finally{for(const p of [candidateCan,originalCan,sourceCan])disposeServing(p);for(const f of [candidate,original,source])f.a.dispose();}
  }
  assert.equal(comparisons,24,'All canonical bodies, both postures and all three full-ownership samples were compared');
  assert.equal(strictSourceContacts,24,'Every alternate source independently satisfies the strict keyed lip contact');
  assert.equal(ringComparisons,8,'Every sealed sample compares its real hooked-finger/ring distance');
  // .8s is before ring contact and7.15s is halfway into the second lip contact. Their physical distances must equal
  // the original retarget; a full-contact2mm bound must not be imposed earlier than the authored contact itself.
  t.diagnostic(`${comparisons} measured paired full-ownership poses and rim/lip comparisons; ${strictSourceContacts} strict2mm actual sources; ${ringComparisons} actual finger/ring comparisons`);
 }finally{Math.random=savedRandom;}
});
