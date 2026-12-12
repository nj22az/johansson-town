import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {LAST_LANTERN as L,LAST_LANTERN_SHOP,LANTERN_TRAIL,LANTERN_FLOORS,LANTERN_SOLIDS,lanternIsland} from '../src/world/last-lantern-plan.js';
import {airportWorld,airportSurface,AIRPORT_LANDING} from '../src/world/airport-ground.js';
import {canStepBetween,standingHitsRect} from '../physics.js';
import * as THREE from '../vendor/three.module.js';
import {batchStaticProps} from '../src/render/static-props.js';
import {buildLastLanternFar,lanternCollider} from '../src/world/last-lantern.js';
import {tropicHeight,tropicalPlantings,TROPIC_PLACES} from '../src/world/tropical-island.js';
const at=([x,z])=>airportWorld(...lanternIsland(x,z));
const colliders=LANTERN_SOLIDS.map(lanternCollider);
function walk(name,route){
 let last=null;
 for(let i=1;i<route.length;i++){
  const [a,b]=[route[i-1],route[i]],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.045);
  for(let j=0;j<=n;j++){
   const x=a[0]+(b[0]-a[0])*j/n,z=a[1]+(b[1]-a[1])*j/n,f=airportSurface(x,z,name==="staff"?.35:.28);
   assert.ok(f,`${name} floor at ${i}:${j}`);
   if(last!==null)assert.ok(canStepBetween(last,f.y),`${name} step ${last} to ${f.y} at ${i}:${j}`);
   const hit=colliders.find(c=>standingHitsRect(x,z,name==="staff"?.35:.28,f.y,c));
   assert.ok(!hit,`${name} hit ${hit?.id} at ${i}:${j}`);last=f.y;
  }
 }
}
test('dry walk from ferry to the existing public trail and cabana counter; staff can go around the counter',()=>{
 walk('guest',[AIRPORT_LANDING,...[[-43,28],[-19,27],[-8,25],[-4,34],[-6,44],[-9,56],[-12,68],...LANTERN_TRAIL].map(p=>airportWorld(...p)),...L.guest.slice(1).map(at)]);
 walk('staff',L.staff.map(at));
 for(const f of LANTERN_FLOORS)for(const u of [f.minX,(f.minX+f.maxX)/2,f.maxX])for(const v of [f.minZ,(f.minZ+f.maxZ)/2,f.maxZ])assert.ok(tropicHeight(u,v)<=f.top+.003,`ground above ${f.id} at ${u},${v}`);
 assert.equal(airportSurface(...at([0,2.84])).id,'last-lantern-deck');
});
test('pub occupies Coral Bay’s existing business slot and purchase menu',()=>{
 assert.deepEqual(TROPIC_PLACES.beachBar,[L.u,L.v]);
 assert.deepEqual(LAST_LANTERN_SHOP.items,[['Umineko lager, cold bottle',300],['Shikuwasa juice',150]]);
 assert.equal(LAST_LANTERN_SHOP.id,'coral-bay-bar');
 const {palms,trees}=tropicalPlantings();
 assert.ok([...palms,...trees].every(p=>Math.hypot(p.u-L.u,p.v-L.v)>6.3));
});
test('game GLB has 27 named bottles, packed images and no diorama scenery',()=>{
 const bytes=readFileSync(new URL('../assets/models/last-lantern/last-lantern-k1.glb',import.meta.url));
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
 assert.equal(doc.nodes.filter(n=>n.name?.endsWith('• sculpted bottle')).length,27);
 assert.ok(doc.images.some(i=>i.name==='Original printed stock labels'&&i.bufferView>=0));
 assert.ok(doc.images.some(i=>i.name==='Painted salt-worn wood grain'&&i.bufferView>=0));
 assert.ok(!doc.nodes.some(n=>/Open ocean|Far bay|Dusk arrival|Entry step|Winding approach plank/.test(n.name||'')));
 assert.ok(bytes.length<2_700_000,`GLB is ${bytes.length} bytes`);
 const tris=doc.meshes.reduce((sum,m)=>sum+m.primitives.reduce((t,p)=>t+doc.accessors[p.indices].count/3,0),0);
 assert.ok(tris<175_000,`GLB has ${tris} triangles`);
});

test('the distant roof and deck cannot leak into permanent static batches',()=>{
 const island=new THREE.Group(),far=buildLastLanternFar(island);
 assert.equal(far.children.length,4);
 assert.equal(batchStaticProps(island).sourceMeshes,0);
 far.removeFromParent();
 assert.equal(island.children.length,0);
});
