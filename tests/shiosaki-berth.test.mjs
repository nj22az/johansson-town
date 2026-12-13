import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {standingHitsRect} from '../physics.js';
import {MAINLAND,SHIOSAKI_GATES as gates} from '../src/world/mainland-plan.js';
import {createColliderGrid} from '../src/world/collider-grid.js';
import {createMainlandCrossing} from '../src/island/mainland-crossing.js';
import {restoreIsland} from '../src/island/services.js';
import {createVyMainlandCommute,VY_SCHOOL_FERRY as C} from '../src/people/vy-mainland-commute.js';

const [X,,Z]=MAINLAND.origin;
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-5,`${x} != ${y}`);
async function harness(){
 const world={group:new THREE.Group(),colliders:[]},anchors=new Map(),player=new THREE.Group(),camera=new THREE.PerspectiveCamera();
 player.position.set(X,0,Z-12);
 let minute=C.lands,board;
 const activities={state:{island:restoreIsland()},save(){},close(){},menu:(_a,_b,items)=>{board=items[0][1];}};
 const trip=createMainlandCrossing({world,register:(o,l,f)=>anchors.set(l,f),activities,getMinutes:()=>minute,passTime:t=>minute+=t,place:(x,z,y)=>player.position.set(x,y,z),player,camera,sites:[],enter(){}});
 await trip.ensure();
 const grid=createColliderGrid(world.colliders);
 const blocked=({x,y,z})=>grid.some(x,z,.33,c=>standingHitsRect(x,z,.33,y,c));
 function check(open){
  const pier=trip.model.port.group;
  pier.updateWorldMatrix(true,true);
  gates.forEach((g,i)=>{
   assert.equal(blocked({x:X+2.65,y:0,z:Z+g}),open!==i);
   // Probe the actual rendered rails, brackets and gates across the full metre of brow.
   for(const dz of [-.5,0,.5]){
    const ray=new THREE.Raycaster(new THREE.Vector3(X+2,.93,Z+g+dz),new THREE.Vector3(1,0,0),0,1.3);
    assert.equal(ray.intersectObject(pier,true).length>0,open!==i);
   }
  });
  const brow=world.group.getObjectByName('Aluminium passenger brow');
  if(open===null){assert.ok(!brow?.visible);return;}
  assert.ok(brow.visible);
  for(const d of [-.5,.5])for(const side of [-.5,.5]){
   const pt=brow.localToWorld(new THREE.Vector3(side,0,d));
   near(pt.x,X+(d<0?2.1:3.65));near(pt.y,d<0?0:.35);near(Math.abs(pt.z-(Z+gates[open])),.5);
  }
 }
 return {check,blocked,trip,player,time(t){minute=t;trip.tick(0);},go(label){anchors.get(label)();board();}};
}
test('both timetable gates latch when clear; Vy crosses only the deployed brow, in both directions',async()=>{
 const h=await harness(),g=new THREE.Group(),p={g,spec:{name:'Vy'},path:[],initialised:true};
 const vy=createVyMainlandCommute({person:()=>p,weekdayAt:()=>1});
 near(gates[0],-21.94);near(gates[1],-17.66);
 for(const [index,start] of [[0,C.lands],[1,C.returns-.30]]){
  h.time(start);h.check(index);
  let onBrow=0;
  for(let n=0;n<360;n++){
   vy.update(.05,start+n/1200);
   const v=g.position;assert.ok(!h.blocked(v));
   if(v.x>X+2.1&&v.x<X+3.65){near(v.z,Z+gates[index]);near(v.y,(v.x-X-2.1)*.35/1.55);onBrow++;}
  }
  assert.ok(onBrow>25);h.time(start+5);h.check(null);
 }
});
test('a player boarding and landing uses the same open gates as the timetable',async()=>{
 const h=await harness();h.time(C.departs);
 for(const [i,label] of ['Read Shiosaki launch departures','Check mainland ferry departures'].entries()){
  h.go(label);
  let onBrow=0;
  for(let n=1;n<=241;n++){
   h.trip.tick(.05);
   const v=h.player.position;
   if(v.x>X+2.1&&v.x<X+3.65&&Math.abs(v.z-Z-gates[i])<.01){
    if(!onBrow)h.check(i);
    assert.ok(!h.blocked(v));near(v.y,(v.x-X-2.1)*.35/1.55);onBrow++;
   }
  }
  assert.ok(onBrow>4);
 }
});
test('fenders clear the real pier at plank height on either heading, including the outboard bitts',async()=>{
 const h=await harness();
 for(const [t,dir] of [[C.lands,1],[C.returnBoard,-1]]){
  h.time(t);
  const scene=h.trip.model.group.parent,boat=scene.getObjectByName('Shiosaki Minato passenger launch');
  boat.updateWorldMatrix(true,true);
  // A vertex-only check misses the cylinder walls: their end rings are above and below the planks.
  for(const z of [-3.23,.04]){
   const ray=new THREE.Raycaster(new THREE.Vector3(X+3,-.08,boat.position.z+dir*z),new THREE.Vector3(1,0,0));
   const hit=ray.intersectObject(boat,true)[0];
   assert.ok(hit&&hit.point.x-(X+3.2)>.05&&hit.point.x-(X+3.2)<.10);
  }
  const hull=boat.getObjectByName('Launch · hull, open well and wheelhouse');
  const box=new THREE.Box3().setFromObject(hull,true);
  assert.ok(box.min.x>X+3.24,'no penetration even at the outermost edge of the bitts');
 }
});
