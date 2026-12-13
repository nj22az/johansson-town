import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {WAVE_REACH} from '../src/world/ocean.js';
import {TROPIC_PLACES,buildTropicalIsland,tropicHeight,tropicSurface,trailDistance,tropicalPlantings} from '../src/world/tropical-island.js';
import {KITANO_WILDLIFE,hermitPoint,hermitShelter,paperKitePoint} from '../src/world/kitano-wildlife.js';

test('Kitano hermits stay on sand above the modeled swell and clear of established trail, palms and rocks',()=>{
 const {rocks,palms,pandanus}=tropicalPlantings();
 for(const spec of KITANO_WILDLIFE.hermits){
  for(let t=0;t<16;t+=.08){
   for(const time of [720,1080]){
    const {u,v}=hermitPoint(spec,t,time);
    assert.equal(tropicSurface(u,v),'sand',spec.place);
    assert.ok(tropicHeight(u,v)>WAVE_REACH+.04,spec.place+' stays above the swell');
    assert.ok(trailDistance(u,v)>2,spec.place+' no path obstruction');
    for(const [list,radius] of [[rocks,.6],[palms,.34],[pandanus,.65]])
     assert.ok(list.every(o=>Math.hypot(u-o.u,v-o.v)>radius*o.scale+.12),spec.place+' clear of foliage and solid ground props');
   }
  }
 }
});

test('hermits retract gradually, remain hidden at the boundary, and return after a quiet pause',()=>{
 const state={cover:0,hold:0,withdrawn:false};
 hermitShelter(state,.23,1);assert.equal(state.cover,.5);
 hermitShelter(state,.25,1.4);assert.equal(state.cover,1);
 hermitShelter(state,1,3);assert.equal(state.cover,1);
 hermitShelter(state,.36,3);assert.ok(state.cover>0&&state.cover<1);
 hermitShelter(state,.9,3);assert.equal(state.cover,0);
});

test('paper kites visit real flowering shrubs, stay away from the deck and rise without clipping into terrain',()=>{
 for(const spec of KITANO_WILDLIFE.butterflies){
  assert.ok(tropicalPlantings().bushes.some(p=>p.kind>0&&Math.hypot(spec.u-p.u,spec.v-p.v)<.012),spec.place);
  for(let t=0;t<28;t+=.08){
   const calm=paperKitePoint(spec,t,0),alert=paperKitePoint(spec,t,1);
   assert.ok(calm.height>.8&&alert.height>calm.height+.74);
   assert.ok(trailDistance(calm.u,calm.v)>1.25,spec.place+' keeps flight off the footpath');
   assert.ok(tropicalPlantings().pandanus.every(p=>Math.hypot(calm.u-p.u,calm.v-p.v)>1.6*p.scale+.1),spec.place+' clears pandanus fronds');
   assert.ok(Math.hypot(calm.u-TROPIC_PLACES.lookout[0],calm.v-TROPIC_PLACES.lookout[1])>5,spec.place+' keeps flight clear of lookout');
  }
 }
});

test('Kitano streaming builds wildlife once and uses rotated island coordinates and active scene weather',()=>{
 const island=new THREE.Group();island.position.set(270,-.56,-290);island.rotation.y=-.22;
 const tropic=buildTropicalIsland(island,{plants:false});
 assert.equal(tropic.wildlife,null,'do not build with distant assets');
 tropic.addPlants();const wildlife=tropic.wildlife;assert.ok(wildlife);
 tropic.addPlants();assert.equal(tropic.wildlife,wildlife);
 const place=(u,v)=>island.localToWorld(new THREE.Vector3(u,1,v));
 assert.ok(wildlife.root.userData.dynamicProp);
 wildlife.tick(.016,720,place(-15,84.6));
 assert.deepEqual(wildlife.crabs.map(o=>o.root.visible),[true,false]);
 const crab=wildlife.crabs[0],along=place(crab.root.position.x,crab.root.position.z);
 let past=crab.root.position.clone();
 for(let i=0;i<60;i++){
  wildlife.tick(.016,720,along);
  assert.ok(crab.root.position.distanceTo(past)<.018,'no teleport during shelter');
  past.copy(crab.root.position);
 }
 assert.equal(crab.cover,1);assert.ok(crab.body.scale.x<.15);
 crab.root.updateWorldMatrix(true,true);
 const base=crab.root.getWorldPosition(new THREE.Vector3()).y;
 const shellBottom=new THREE.Box3().setFromObject(crab.shell,true).min.y;
 assert.ok(shellBottom-base>-.008&&shellBottom-base<.018,'closed shell sits on the beach, not buried in it');
 wildlife.tick(.016,720,place(KITANO_WILDLIFE.butterflies[1].u,KITANO_WILDLIFE.butterflies[1].v),false);assert.equal(wildlife.butterflies[1].root.visible,true);
 wildlife.tick(.016,720,place(KITANO_WILDLIFE.butterflies[1].u,KITANO_WILDLIFE.butterflies[1].v),true);assert.equal(wildlife.butterflies[1].root.visible,false);
 wildlife.tick(.016,1230,place(KITANO_WILDLIFE.butterflies[1].u,KITANO_WILDLIFE.butterflies[1].v),false);assert.equal(wildlife.butterflies[1].root.visible,false);
 wildlife.tick(.016,720,null);assert.equal(wildlife.root.visible,false);
 let triangles=0,draws=0;
 wildlife.root.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
  assert.ok(o.geometry.attributes.position.array.every(Number.isFinite));}});
 assert.ok(triangles<7200&&draws<=20,`${triangles} triangles in ${draws} draws across all habitats`);
});
