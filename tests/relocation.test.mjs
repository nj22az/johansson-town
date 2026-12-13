import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {townBoundsBlocked,standingHitsRect} from '../physics.js';
import {groundHeight} from '../src/world/layout.js';
import {createNavigation} from '../src/people/navmesh.js';
import {createColliderGrid} from '../src/world/collider-grid.js';
import {REHOUSED,relocatedDoor} from '../src/world/mainland-addresses.js';
import {MAINLAND} from '../src/world/mainland-plan.js';
import {activeResidentHome} from '../src/people/home-directory.js';
installDOM();globalThis.self=globalThis;
const {createTown}=await import('../src/world/town.js');const {createBusinesses}=await import('../src/world/businesses.js');
const {buildMainland}=await import('../src/world/mainland.js');
const sites=createBusinesses(),entries=[],actions=[],enter=s=>entries.push(s.id),register=(o,l,a)=>actions.push({o,l,a});
const world=createTown({scene:new THREE.Scene(),sites,mainland:true,mobile:true,shadows:false,register,enter,getPlayerPosition:()=>new THREE.Vector3()});
const district=buildMainland({parent:world.group,colliders:world.colliders,register,sites,enter});
const grid=createColliderGrid(world.colliders);
const blocked=(x,z,r)=>townBoundsBlocked(x,z,r)||grid.some(x,z,r,c=>!c.moving&&(!c.only||c.only==='resident')&&standingHitsRect(x,z,r,groundHeight(x,z),c));
const west=createNavigation(blocked,{step:.45,bounds:{minX:-370,maxX:-266,minZ:-306,maxZ:-220}}),east=createNavigation(blocked,{step:.45});
import {canonicalHomeId} from '../src/people/households.js';
import {createMainlandMigrantService,MIGRANT_LAUNCH_CALLS} from '../src/people/mainland-migrant-service.js';
import {KITAHAMA} from '../src/world/kitahama-layout.js';

for(const p of REHOUSED)test(p.names[0]+' has one physical home, a usable door and a real walk on both shores',()=>{
 const name=p.names[0],home=relocatedDoor(p.old),[x,,z]=home.door;
 assert.equal(KITAHAMA.plots.some(plot=>plot.id===p.old),false);
 assert.equal(actions.some(a=>a.o.name==='kitahama entrance:'+p.old),false);
 assert.deepEqual(sites.filter(s=>s.homeOwner===name).map(s=>s.id),[p.id]);
 assert.equal(canonicalHomeId('home-'+p.old),p.id);
 if(name==='Mrs Sato')assert.equal(canonicalHomeId('resident-home-mrs-sato'),p.id);
 for(const opts of [{},{sites}]){
  const card=activeResidentHome(name,opts);assert.equal(card.island,'mainland');
  assert.equal(card.target.id,p.id);assert.deepEqual(card.target.door,home.door);
 }
 const anchor=actions.find(a=>a.o.name===p.id);assert.ok(anchor);anchor.a();assert.equal(entries.at(-1),p.id);
 const work=name==='Mrs Sato'?[25,-39.6]:[8,-38];
 const [mx,,mz]=MAINLAND.origin,[tx,tz]=MAINLAND.minato.stand;
 for(const [nav,a,b] of [[west,{x,z},{x:mx,z:mz-23}],[east,{x:tx,z:tz},{x:work[0],z:work[1]}]]){
  for(const [from,to] of [[a,b],[b,a]]){
   const path=nav.path(from,to);assert.ok(path.length>1);assert.deepEqual(path.at(-1),[to.x,to.z]);
   for(const [xx,zz] of path)assert.equal(blocked(xx,zz,.32),false);
  }
 }
 const person={g:new THREE.Group(),initialised:true};
 const service=createMainlandMigrantService({person:n=>n===name?person:null,enabled:()=>true,groundAt:groundHeight,
  home:()=>home,path:(a,b,port)=>(port==='mainland'?west:east).path(a,b),townArrival:()=>work});
 const call=MIGRANT_LAUNCH_CALLS[name],ret=call.in+(name==='Ms Uezu'?7*1440:0);
 for(const t of [call.out,ret]){
  for(const [offset,phase] of [[-18,'walk-to-quay'],[-1,'board'],[1,'passage'],[25,'alight'],[28.99,'walk-from-quay']]){
   service.update(.016,t+offset);assert.equal(service.snapshot()[name]?.phase,phase);
  }
  const [a,b]=t===ret?[x,z]:work;
  assert.ok(Math.hypot(person.g.position.x-a,person.g.position.z-b)<.1,'arrives at exact threshold');
 }
 service.update(.016,ret+30);assert.equal(service.snapshot()[name].phase,'home');
});
