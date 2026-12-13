import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {createAvatarActor,updateAvatarActor} from '../src/avatars/actors.js';
import {buildMainlandSchool} from '../src/world/mainland-school.js';
import {buildVyFamilyHome} from '../src/world/interiors/vy-room.js';
import {VY_SCHOOL_FERRY as C,createVyMainlandCommute} from '../src/people/vy-mainland-commute.js';

test('one satchel: bedroom, walk, launch, class, return, weekend',()=>{
 installDOM();
 const g=new T.Group(),p={g,spec:{name:'Vy'},path:[],initialised:true};
 const ctrl=createVyMainlandCommute({person:()=>p,minatoHome:()=>[1.2,-44],minatoReturn:()=>[1.2,-46],groundAt:()=>.098,minatoPath:(_a,b)=>[[b.x,b.z]]});
 const actor=createAvatarActor(g,'Vy'),room=new T.Group();
 const layout=buildVyFamilyHome({room,reg(){},action(){}}),school=buildMainlandSchool();
 const home=room.getObjectByName('Vy school satchel'),desk=school.group.getObjectByName('Vy school satchel');
 const {satchel,avatar:{bones,body}}=actor;
 assert.equal(satchel.parent,bones.chest);
 function check(minutes,where){
  ctrl.update(.03,minutes);layout.tick(.03,minutes);school.update(.03,{minutes});
  updateAvatarActor(actor,.03);
  assert.deepEqual([home,satchel,desk].filter(o=>o.visible),[where],String(minutes));
 }
 check(C.leavesHome-1,home);check(C.leavesHome+.2,satchel);
 check(C.departs+4,satchel);
 assert.equal(g.userData.chairBlend,1);
 // Sample real skinned vertices in the closed case during the sit and rise.
 const point=new T.Vector3();
 for(const blend of [0,.25,.5,.75,.9,1,.75,.5,.25,0]){
  g.userData.chairBlend=blend;updateAvatarActor(actor,.03);g.updateMatrixWorld(true);
  const inv=bones.chest.matrixWorld.clone().invert();
  for(let i=0;i<body.geometry.attributes.position.count;i++){
   body.getVertexPosition(i,point).applyMatrix4(body.matrixWorld).applyMatrix4(inv);
   if(Math.abs(point.x)<.085&&point.y>-.084&&point.y<.042&&point.z>.076&&point.z<.122)
    assert.fail('Intrusion at blend '+blend+' '+point.toArray());
  }
 }
 check(C.schoolGate,satchel);check(C.lesson,desk);check(C.dismissal,satchel);
 check(C.returns+2,satchel);check(C.released,home);check(2*1440+C.lesson,home);
 school.dispose();
});
