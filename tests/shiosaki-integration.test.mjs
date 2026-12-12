import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {standingHitsRect,townBoundsBlocked} from '../physics.js';
import {groundHeight} from '../src/world/layout.js';
import {MAINLAND,mainlandWorld,mainlandSurface,mainlandSailing,SHIOSAKI_STREETS,shiosakiLaunchPose} from '../src/world/mainland-plan.js';
import {buildMainland} from '../src/world/mainland.js';
import {minatoSupply} from '../src/world/mainland-power.js';
import {createMainlandCrossing} from '../src/island/mainland-crossing.js';
import {restoreIsland} from '../src/island/services.js';

const root=()=>new THREE.Group(),radius=.32;
const at=(x,z)=>{const [a,b]=mainlandWorld(x,z);return [a,groundHeight(a,b),b];};
test('physical pier, market lane, station arrival, school turns and home turn share one measured mainland terrain',()=>{
 const scene=root(),colliders=[],register=()=>{},sites=[];
 const w=buildMainland({parent:scene,colliders,register,sites,enter:()=>{}});
 function sweep(points){
  for(let i=1;i<points.length;i++){const a=points[i-1],b=points[i],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.12);
   for(let j=0;j<=n;j++){const u=j/n,x=a[0]+u*(b[0]-a[0]),z=a[1]+u*(b[1]-a[1]),[X,y,Z]=at(x,z);
    assert.ok(!townBoundsBlocked(X,Z,radius),`land at ${x} ${z}`);
    const blocker=colliders.find(c=>standingHitsRect(X,Z,radius,y,c));assert.equal(blocker?.id,undefined,`clear route at ${x} ${z}`);
   }
  }
 }
 sweep([[0,-23],[0,26.8]]);
 sweep([[0,16.75],[21.03,16.75],[21.03,21],[22.6,21]]);
 sweep([[0,25.6],[-20.7,25.6],[-20.7,29.2]]);
 assert.equal(sites.length,8);
 assert.equal(mainlandSurface(...mainlandWorld(0,60)),null,'forest ridge');
 assert.equal(mainlandSurface(...mainlandWorld(54,41)),null,'limestone flank');
 assert.equal(mainlandSurface(...mainlandWorld(13,-15)),null,'the rest is sea');
 assert.equal(mainlandSurface(...mainlandWorld(0,-22))?.y,0,'pier is level');
 assert.ok(scene.getObjectByName('Shiosaki · limestone headland'));
 w.update(.2,17*60);
});
test('one launch alternates ports without overlapping its timetable; cable and standby are different supplies',()=>{
 const events=['town','mainland'].flatMap(port=>MAINLAND.departures[port].map(departs=>({port,departs}))).sort((a,b)=>a.departs-b.departs);
 events.slice(1).forEach((e,i)=>{assert.notEqual(e.port,events[i].port);assert.ok(e.departs>=events[i].departs+MAINLAND.duration);});
 assert.equal(mainlandSailing('town',7*60+17).arrives,7*60+45);
 assert.equal(mainlandSailing('mainland',15*60+31).departs,16*60);
 assert.deepEqual([shiosakiLaunchPose(0).x,shiosakiLaunchPose(1,'mainland').x],[8.9,8.9]);
 assert.equal(minatoSupply(),'mainland-cable');assert.equal(minatoSupply({cable:false}),'emergency-generator');
 assert.equal(minatoSupply({cable:false,standby:false}),'outage');
});
test('the return button, clock, and save change only after deliberate boarding and actual arrival',async()=>{
 const group=root(),world={group,colliders:[]},positions=[],anchors=new Map(),menus=[],sites=[];
 const player=new THREE.Object3D(),camera=new THREE.PerspectiveCamera();
 let minutes=7*60+11,saves=0,veilReady;
 const state={island:restoreIsland()},activities={state,save:()=>{saves++;},close:()=>{},spend:()=>true,menu:(title,text,buttons)=>menus.push({title,text,buttons})};
 const runtime=createMainlandCrossing({world,register:(o,l,f)=>anchors.set(l,f),activities,getMinutes:()=>minutes,passTime:t=>{minutes+=t;},place:(...p)=>positions.push(p),player,camera,veil:f=>{veilReady=Promise.resolve().then(f);return veilReady;},sites,enter:()=>{}});
 assert.equal(runtime.model,null);assert.equal(state.island.journey.location,'town');
 anchors.get('Read Shiosaki launch departures')();assert.equal(saves,0);
 assert.match(menus.at(-1).text,/07:20/);menus.at(-1).buttons[0][1]();await veilReady;
 assert.ok(runtime.active);runtime.tick(6);assert.equal(positions.length,0);assert.equal(state.island.journey.location,'town');
 runtime.tick(6);assert.ok(!runtime.active);assert.equal(state.island.journey.location,'mainland');assert.equal(saves,1);
 assert.deepEqual(positions[0].slice(0,2),mainlandWorld(0,-8));
 assert.equal(restoreIsland(state.island).journey.location,'mainland');
 anchors.get('Check mainland ferry departures')();menus.at(-1).buttons[0][1]();
 runtime.tick(12);assert.equal(saves,2);assert.equal(state.island.journey.location,'town');
 assert.deepEqual(positions[1].slice(0,2),MAINLAND.minato.stand);
});
