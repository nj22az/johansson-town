import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {standingHitsRect,townBoundsBlocked} from '../physics.js';
import {groundHeight} from '../src/world/layout.js';
import {MAINLAND,SHIOSAKI_LAUNCH_PATH,shiosakiLaunchPose,shiosakiLaunchOnClock,launchRail} from '../src/world/mainland-plan.js';
import {MINATO_SKIFF as skiff} from '../src/world/minato-skiff.js';
import {CARGO_CALLS,cargoPose,CARGO_BOAT} from '../src/world/cargo-shipping.js';
import {BREAKWATER as wall,OUTER_PIER as pier} from '../src/world/layout.js';
import {shoreDistance} from '../src/world/ocean.js';
import {createMainlandCrossing} from '../src/island/mainland-crossing.js';
import {createTownSections} from '../src/render/town-sections.js';

const length=SHIOSAKI_LAUNCH_PATH.slice(1).reduce((sum,[x,z],i)=>{
 const [a,b]=SHIOSAKI_LAUNCH_PATH[i];return sum+Math.hypot(x-a,z-b);
},0);
const wallGap=(x,z)=>Math.hypot(Math.max(0,wall.minX-x,x-wall.maxX),Math.max(0,Math.abs(z-wall.z)-wall.thickness/2));
// Projection on the four separating axes of a yawed launch and a fixed box.
// Use the entire enclosing rectangle, not a few test points down the keel.
function margin({x,z,yaw},cx,cz,w,d){
 const s=Math.sin(yaw),c=Math.cos(yaw);
 return Math.max(...[[1,0],[0,1],[s,c],[c,-s]].map(([u,v])=>
  Math.abs((x+.35*s-cx)*u+(z+.35*c-cz)*v)-w/2*Math.abs(u)-d/2*Math.abs(v)
  -1.88*Math.abs(u*c-v*s)-4.45*Math.abs(u*s+v*c)));
}
test('Minato launch envelope contains the model, sweeps outside both breakwater heads, pier and skiff',()=>{
 const group=new THREE.Group(),player=new THREE.Object3D();player.position.set(0,0,-80);
 const run=createMainlandCrossing({world:{group,colliders:[]},player,register(){},activities:{state:{}},getMinutes:()=>MAINLAND.departures.town[0]-1});
 run.tick(0);
 const model=group.getObjectByName('Shiosaki Minato passenger launch');
 model.remove(model.getObjectByName('Launch · stern wash')); // Water is not hull.
 model.position.set(0,0,0);model.rotation.set(0,0,0);
 const bounds=new THREE.Box3().setFromObject(model,true);
 assert.ok(bounds.min.x>=-1.88&&bounds.max.x<=1.88&&bounds.min.z>=-4.1&&bounds.max.z<=4.8,JSON.stringify(bounds));
 const [mx,,mz]=skiff.mooring,n=Math.ceil(length/.05);
 for(const from of ['town','mainland']){
  const rail=launchRail(shiosakiLaunchPose(from==='town'?0:1,from));
  assert.ok(Math.abs(rail.z-mz)>2.2+.5,'full width of lowered brow clears skiff');
  for(let i=0;i<=n;i++){
   const p=shiosakiLaunchPose(i/n,from);
   // A 5.2 m disc contains every heading, including the bevel, at turns.
   // Distance to a solid can drop at most .05 m between these samples.
   assert.ok(wallGap(p.x,p.z)>5.2+5+.05,'five metres of clear water all around the breakwater');
   assert.ok(shoreDistance(p.x,p.z)>5.2+1+.05,'Minato & Kitano shores');
   assert.ok(margin(p,pier.x,pier.z,pier.width,pier.length)>1,'outer pier');
   assert.ok(margin(p,mx,mz,1.68,4.4)>.55,'moored skiff');
  }
 }
});
test('scheduled launch clears the cargo vessel, even at the 16:25 arrival and 16:30 departure',()=>{
 for(const call of CARGO_CALLS)for(let t=call.arrival;t<call.gone;t+=1/60){
  const launch=shiosakiLaunchOnClock(t);if(!launch)continue;
  const p=shiosakiLaunchPose(launch.progress,launch.from),q=cargoPose(t);
  const x=p.x-q.x,z=p.z-q.z,c=Math.cos(q.yaw),s=Math.sin(q.yaw);
  const gap=Math.hypot(Math.max(0,Math.abs(x*c-z*s)-CARGO_BOAT.beam/2),Math.max(0,Math.abs(x*s+z*c)-CARGO_BOAT.length/2));
  assert.ok(gap>5.2+1,'cargo separation at '+t);
 }
});
test('Minato wall and both complete beacons stay rendered together without widening street visibility',async()=>{
 installDOM();globalThis.self=globalThis;
 const {createTown}=await import('../src/world/town.js'),{createBusinesses}=await import('../src/world/businesses.js');
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),position=new THREE.Vector3();
 const {group:town,colliders}=createTown({scene,kitano:'distant',townMode:'peninsula',mobile:true,sites:createBusinesses(),shadows:false,register(){},enter(){},onAction(){},getPlayerPosition:()=>position});
 // Walk down the clear lane past the pier fixture, then out to the skiff prompt.
 const [bx,by,bz]=skiff.board;
 for(let i=0;i<=100;i++){
  const x=1.6+Math.max(0,i-90)/10*(bx-1.6),z=-76.4+Math.min(i/90,1)*(bz+76.4);
  assert.ok(!townBoundsBlocked(x,z,.32)&&Math.abs(groundHeight(x,z)-by)<.01);
  assert.ok(!colliders.some(o=>standingHitsRect(x,z,.32,by,o)),`clear skiff access at ${x},${z}`);
 }
 const marks=town.children.filter(o=>o.name.startsWith('harbour-instances:breakwater:'));
 const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
 for(const mobile of [false,true]){
  const sections=createTownSections({mobile});
  for(const [x,z] of [[0,-50],[9,-79],[48,-104],[4,-169],[-104,-206],[4,-169],[48,-104],[9,-79]]){
   camera.position.set(x,8,z);camera.lookAt(0,0,wall.z);position.set(x,0,z);
   sections.render({scene,camera,town,position,renderer:{render(){
    assert.equal(marks.reduce((n,m)=>n+(m.visible?m.count:0),0),5);
    for(const a of [-27,0,27]){
     ray.ray.origin.set(a,20,wall.z);
     const hit=ray.intersectObjects(marks,false)[0];
     assert.ok(Math.abs(hit.point.y-(a===0?1.23:7.35))<.001);
    }
    if(x===-104)assert.ok(sections.stats.culled>0);
   }}});
  }
 }
});
