import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {MINATO_SKIFF as S,newMinatoSkiffMotion,steerMinatoSkiff,minatoSkiffBlocked,createMinatoSkiff} from '../src/world/minato-skiff.js';
const step=(s,event,count,blocked)=>{for(let i=0;i<count;i++)steerMinatoSkiff(s,1/60,event,blocked);return s;};
const open=()=>false;
test('boat gathers way and turns smoothly; neutral coasts and reverse is slower',()=>{
 const s=newMinatoSkiffMotion();
 step(s,{steer:1},60,open);assert.ok(Math.abs(s.yaw-S.yaw)<1e-8);
 step(s,{throttle:1},60,open);assert.ok(s.speed>1&&s.speed<2);assert.ok(s.z<S.mooring[2]);
 step(s,{throttle:1,steer:1},80,open);assert.ok(Math.sin(s.yaw)<-.2,'helm right steers away from the pier');
 step(s,{throttle:1},600,open);assert.equal(s.speed,S.forward);
 step(s,{},60,open);assert.ok(s.speed>0&&s.speed<S.forward,'neutral coasts');
 step(s,{brake:true},160,open);assert.equal(s.speed,0);
 step(s,{throttle:-1},260,open);assert.equal(s.speed,-S.astern);
});
test('hull sweep will not cross a solid breakwater and the east route is open',()=>{
 const s=newMinatoSkiffMotion();assert.ok(!minatoSkiffBlocked(s.x,s.z,.82));
 assert.ok(minatoSkiffBlocked(0,-106,.82));assert.ok(!minatoSkiffBlocked(38,-106,.82));
 assert.ok(minatoSkiffBlocked(-20,-78,.82),'the service ferry keeps the west basin');
 s.x=13;s.z=-100;s.yaw=0;step(s,{throttle:1},300);
 assert.ok(s.z>-104&&s.z < -100);assert.ok(s.blocked);assert.equal(s.speed,0);
 const last=s.z;step(s,{throttle:-1},240);assert.ok(s.z>last+2,'reverse frees the bow');
 const east={...newMinatoSkiffMotion(),x:39,z:-100,yaw:0};step(east,{throttle:1},600);
 assert.ok(east.z<-120&&!east.blocked);
});
test('boarding, infinite sea coverage while exploring, and dismount keep shore save separate',()=>{
 const p=new THREE.Group(),sea=new THREE.Object3D();p.add(sea);sea.position.set(0,-.56,-150);
 let exits=0,registered=null;
 const boat=createMinatoSkiff({parent:p,ocean:sea,register:(o,name,fn)=>registered={o,name,fn},
  onDismount:([x,y,z])=>{assert.deepEqual([x,y,z],S.board);exits++;}});
 assert.ok(!boat.active);
 assert.equal(registered.o.position.x,S.board[0]);
 assert.ok(registered.name.startsWith('Board'));
 assert.ok(registered.fn()?.active);
 assert.ok(boat.active&&!boat.dock.visible);
 assert.equal(boat.board(),false);
 for(let i=0;i<60;i++)boat.update(1/60,{throttle:1,steer:-1});
 assert.equal(sea.position.x,boat.pose.x);assert.equal(sea.position.z,boat.pose.z);
 assert.ok(boat.pose.y>-.36&&boat.pose.y<-.18);
 assert.ok(boat.returnToPier());assert.ok(!boat.active&&boat.dock.visible);
 assert.deepEqual(sea.position.toArray(),[0,-.56,-150]);
 assert.equal(boat.returnToPier(),false);assert.equal(exits,1);
 boat.dispose();assert.equal(p.children.length,1);
});

test('manual helm model permits an uninterrupted passage east of the wall beyond the previous sea mesh',()=>{
 const s=newMinatoSkiffMotion();
 for(const [gx,gz] of [[22,-91],[38,-93],[44,-115],[63,-158],[70,-1200]]){
  let arrived=false;
  for(let f=0;f<25000;f++){
   const dx=gx-s.x,dz=gz-s.z,d=Math.hypot(dx,dz);if(d<1.6){arrived=true;break;}
   const desired=Math.atan2(-dx,-dz),a=desired-s.yaw;
   const steer=Math.max(-1,Math.min(1,-2.7*Math.atan2(Math.sin(a),Math.cos(a))));
   steerMinatoSkiff(s,1/60,{throttle:d<11?.46:.81,steer});
   assert.ok(!s.blocked);
  }
  assert.ok(arrived,`must reach ${gx}, ${gz}`);
 }
 assert.ok(s.z<-1190);
});
