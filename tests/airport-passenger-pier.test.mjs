import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {AIRPORT_ISLAND,AIRPORT_JETTY,AIRPORT_CARGO_TOP,AIRPORT_PASSENGER_PIER as P,buildAirportIsland} from '../src/world/airport-island.js';
import {airportWorld,airportLocal,airportSurface,AIRPORT_LANDING_HEIGHT} from '../src/world/airport-ground.js';
import {buildAirportVehicleYard} from '../src/world/airport-vehicle-yard.js';
import {AIRPORT_FERRY,AIRPORT_FERRY_PORTS,AIRPORT_PASSAGES} from '../src/world/airport-ferry.js';
import {CROSSING_MINUTES} from '../src/people/commuter-schedule.js';
import {FERRY_HULL,GANGWAY_LENGTH,halfBreadth,buildFerryModel} from '../src/world/ferry-model.js';
import {SEA_LEVEL} from '../src/world/ocean.js';

function berthModel(){
 installDOM();const ship=buildFerryModel(),port=AIRPORT_FERRY_PORTS.airport;
 ship.position.set(port.berth[0],SEA_LEVEL+FERRY_HULL.origin,port.berth[1]);ship.rotation.y=port.yaw;ship.updateMatrixWorld(true);
 ship.userData.setGangway(1);ship.userData.restGangway(port.height);ship.updateMatrixWorld(true);return ship;
}
function pierModel(){
 const island=buildAirportIsland({parent:new THREE.Group(),plants:false}),yard=buildAirportVehicleYard({airportIsland:island});
 island.group.updateMatrixWorld(true);return {island,floors:[island.jetty,island.passengerPier,yard.getObjectByName('Connected airport cargo asphalt')]};
}

test('Kitano has a drawn, radius-supported shore route to the exact rested H1 gangway foot',()=>{
 const ship=berthModel(),gangway=ship.userData.gangway,foot=gangway.localToWorld(new THREE.Vector3(GANGWAY_LENGTH,.03,0));
 const [u,v]=airportLocal(foot.x,foot.z),port=AIRPORT_FERRY_PORTS.airport;
 assert.ok(Math.hypot(u-P.foot[0],v-P.foot[1])<1e-6,'The plan must follow the actual transformed plank');
 assert.ok(Math.abs(foot.y-port.height)<1e-6,'The plank top rests on the new pier');
 assert.ok(u<AIRPORT_JETTY.minX&&v<AIRPORT_JETTY.minZ,'The former vehicle jetty cannot support this passenger foot');
 const waiting=gangway.worldToLocal(new THREE.Vector3(port.landing[0],port.height,port.landing[1]));
 assert.ok(Math.abs(waiting.z)>.72+.32,'The waiting point clears the plank and its rails');
 const {island,floors}=pierModel(),ray=new THREE.Raycaster(),route=[airportWorld(-51,30),airportWorld(-54,30),airportWorld(-54,P.foot[1]),port.landing,[foot.x,foot.z]];
 const piles=island.group.children.filter(o=>o.name==='Airport passenger pier pile');assert.ok(piles.length>=12,'The long concrete finger stands on real piles');
 for(const pile of piles){const bounds=new THREE.Box3().setFromObject(pile);assert.ok(bounds.min.y<SEA_LEVEL,'Piles continue below the water');assert.ok(Math.abs(bounds.max.y-(SEA_LEVEL+P.top-P.thickness))<1e-6,'Pile heads meet the slab underside');}
 let previous=null,step=0;
 for(let i=1;i<route.length;i++){
  const a=route[i-1],b=route[i],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.08);
  for(let k=0;k<=n;k++){
   const x=a[0]+(b[0]-a[0])*k/n,z=a[1]+(b[1]-a[1])*k/n,surface=airportSurface(x,z,.32);
   assert.ok(surface,'A complete 32 cm foot circle is supported at route step '+step);
   if(previous!==null)assert.ok(Math.abs(surface.y-previous)<=.24,'The joined slabs stay within one walking step');previous=surface.y;
   // The actual triangles support the centre and the full circular edge, including the 7 cm jetty seam.
   for(let p=-1;p<16;p++){
    const angle=p*Math.PI/8,r=p<0?0:.32,px=x+r*Math.cos(angle),pz=z+r*Math.sin(angle);
    ray.set(new THREE.Vector3(px,surface.y+.25,pz),new THREE.Vector3(0,-1,0));ray.far=.5;
    const hit=ray.intersectObjects(floors,false)[0];assert.ok(hit,'No drawn concrete below route circle at step '+step);
    assert.ok(Math.abs(hit.point.y-surface.y)<(p<0?1e-6:.071),'The sole stays on the drawn floor at step '+step);
   }
   step++;
  }
 }
 const outside=airportWorld(P.foot[0],P.minZ-.4);assert.equal(airportSurface(...outside,.32),null,'The pier does not invent support over the water');
 // A centreline walk is clear of the old rail: its southern opening must be drawn, not merely navigable in data.
 const cross=airportWorld(-54,AIRPORT_JETTY.minZ),direction=new THREE.Vector3(Math.sin(AIRPORT_ISLAND.yaw),0,Math.cos(AIRPORT_ISLAND.yaw));
 ray.set(new THREE.Vector3(cross[0],SEA_LEVEL+AIRPORT_JETTY.top+.85,cross[1]).addScaledVector(direction,-.5),direction);ray.far=1;
 const hits=ray.intersectObject(island.group,true);
 assert.equal(hits.length,0,'The old south rail must open at the passenger connection: '+hits.map(h=>h.object.name+' at '+h.distance.toFixed(3)+'m').join(', '));
});

const pointSegmentDistance=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(p[0]-a[0]-t*dx,p[1]-a[1]-t*dz);};
const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const intersects=(a,b,c,d)=>cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&Math.max(a[0],b[0])>=Math.min(c[0],d[0])&&Math.max(c[0],d[0])>=Math.min(a[0],b[0])&&Math.max(a[1],b[1])>=Math.min(c[1],d[1])&&Math.max(c[1],d[1])>=Math.min(a[1],b[1]);
function inside(p,polygon){let found=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const a=polygon[j],b=polygon[i];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])found=!found;}return found;}
function polygonGap(a,b){
 if(inside(a[0],b)||inside(b[0],a))return 0;let gap=Infinity;
 for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){
  const p=a[i],q=a[(i+1)%a.length],r=b[j],s=b[(j+1)%b.length];if(intersects(p,q,r,s))return 0;
  gap=Math.min(gap,pointSegmentDistance(p,r,s),pointSegmentDistance(q,r,s),pointSegmentDistance(r,p,q),pointSegmentDistance(s,p,q));
 }return gap;
}
// These are the actual 0.5 m loft stations of ferry-model.js, not a point at the ship's centre or a guessed beam.
const hull=[];for(let z=-FERRY_HULL.length/2;z<=FERRY_HULL.length/2+1e-6;z+=.5)hull.push([halfBreadth(z),z]);
const outline=hull.concat(hull.toReversed().map(([x,z])=>[-x,z]));

test('the real hull clears Kitano passenger concrete throughout approach, backing and the complete swing',t=>{
 let smallest=Infinity;
 for(const [destination,plan] of Object.entries(AIRPORT_PASSAGES)){
  const times=new Set([plan.duration,...plan.keyTimes]);for(let t=0;t<=plan.duration;t+=.25)times.add(t);
  for(const t of times){
   const pose=plan.pose(t),[u,v]=airportLocal(pose.x,pose.z);if(u< -130||u> -25||v< -15||v>70)continue;
   const yaw=pose.yaw-AIRPORT_ISLAND.yaw,c=Math.cos(yaw),s=Math.sin(yaw),at=outline.map(([x,z])=>[u+c*x+s*z,v-s*x+c*z]);
   const gap=polygonGap(at,P.outline);smallest=Math.min(smallest,gap);
   assert.ok(gap>=1,`${destination} ${pose.kind} at ${t.toFixed(2)}s: hull ${gap.toFixed(3)}m off the passenger pier`);
  }
 }
 assert.ok(Number.isFinite(smallest),'Both voyages were checked beside Kitano');
 t.diagnostic('Least hull clearance from the new concrete: '+smallest.toFixed(3)+' m');
});

test('the passenger finger preserves the existing bow vehicle landing and its clear approach',()=>{
 const port=AIRPORT_FERRY_PORTS.airport,[u,v]=airportLocal(...port.berth);
 assert.ok(Math.abs(u-(AIRPORT_JETTY.minX-1.9-FERRY_HULL.length/2))<1e-8);assert.ok(Math.abs(v-31)<1e-8);
 assert.equal(port.height,AIRPORT_LANDING_HEIGHT);assert.equal(port.height,SEA_LEVEL+AIRPORT_CARGO_TOP);
 assert.equal(AIRPORT_FERRY.duration,CROSSING_MINUTES,'The refined departure track preserves every published arrival');
 // The bow ramp keeps its whole existing 4.6 m width centred on v 31, separate from the passenger concrete.
 assert.ok(P.outline.every(([x,z])=>x>=AIRPORT_JETTY.minX||z<31-4.6/2),'The passenger finger stays off the vehicle approach');
 const {floors}=pierModel(),ray=new THREE.Raycaster();
 for(let u=AIRPORT_JETTY.minX+.4;u<=-48.5;u+=.25)for(const v of [29,31,33]){
  const [x,z]=airportWorld(u,v),surface=airportSurface(x,z,.32);assert.ok(surface,'The former bow vehicle route remains supported');
  ray.set(new THREE.Vector3(x,3,z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObjects(floors,false)[0];assert.ok(hit);assert.ok(Math.abs(hit.point.y-surface.y)<1e-6,'Vehicle landing floor at local '+[u,v]);
 }
});
