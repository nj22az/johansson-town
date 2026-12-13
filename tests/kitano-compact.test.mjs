import test from 'node:test';
import assert from 'node:assert/strict';
import {TROPIC_OUTLINE,TROPIC_PLACES,TROPIC_TRAILS,shoreSigned,tropicHeight,kitanoTerrainGeometry} from '../src/world/tropical-island.js';
import {AIRPORT_JETTY} from '../src/world/airport-island.js';
import {AIRPORT_CARGO_SURFACE,airportSurface,airportWorld} from '../src/world/airport-ground.js';
import {LANTERN_FLOORS} from '../src/world/last-lantern-plan.js';

const area=outline=>Math.abs(outline.reduce((a,[x,y],i)=>{
 const [u,v]=outline[(i+1)%outline.length];return a+x*v-y*u;
},0))/2;
const length=path=>path.slice(1).reduce((a,p,i)=>a+Math.hypot(p[0]-path[i][0],p[1]-path[i][1]),0);

test('Kitano loses its old eastern lobe without moving the working pier or the Lantern',()=>{
 const previous=17447; // original smoothed outline, in square metres
 assert.ok(area(TROPIC_OUTLINE)<previous*.76 && area(TROPIC_OUTLINE)>previous*.65);
 assert.ok(shoreSigned(93,64)<-20 && tropicHeight(91,64)<0);
 assert.deepEqual(AIRPORT_JETTY.landing,[-51,33]);
 for(const x of [-51,-35,-12])for(const z of [22,30,34])
  assert.equal(airportSurface(...airportWorld(x,z))?.y,AIRPORT_CARGO_SURFACE.y);
 for(const {id,minX,maxX,minZ,maxZ} of LANTERN_FLOORS){
  const u=(minX+maxX)/2,v=(minZ+maxZ)/2;
  assert.equal(airportSurface(...airportWorld(u,v))?.id,id);
  assert.ok(tropicHeight(u,v)>.9,'the pub stands above dry sand, not on the sea');
 }
});
test('the jungle route is shorter and every trail step is above sea level',()=>{
 assert.ok(length(TROPIC_TRAILS[2])+length(TROPIC_TRAILS[3])<70);
 assert.deepEqual(TROPIC_TRAILS[3].at(-1),TROPIC_PLACES.turtleCove);
 for(const route of TROPIC_TRAILS)for(let i=1;i<route.length;i++){
  const [a,b]=route[i-1],[x,z]=route[i],n=Math.ceil(Math.hypot(x-a,z-b)/.45);
  for(let j=0;j<=n;j++){
   const u=a+(x-a)*j/n,v=b+(z-b)*j/n;
   assert.ok(airportSurface(...airportWorld(u,v)),`Kept path on land at ${u}, ${v}`);
  }
 }
 const grid=kitanoTerrainGeometry();
 assert.ok(grid.index.count/3<19000,'the terrain cut also removes faces');
 assert.ok(grid.attributes.color.array.every(Number.isFinite));
 grid.dispose();
});
