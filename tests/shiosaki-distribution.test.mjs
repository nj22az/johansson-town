import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildMainlandDistribution} from '../src/world/mainland-distribution.js';
import {SHIOSAKI_RETURNS_YARD as Y,SHIOSAKI_FREIGHT_DESK as F,MINATO_RETURNS_HANDOVER as H} from '../src/world/shiosaki-distribution-plan.js';
import {MAINLAND,mainlandSurface,mainlandWorld} from '../src/world/mainland-plan.js';
import {TRADE_ROUND} from '../src/commerce/trade-round.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';
import {standingHitsRect} from '../physics.js';

test('distribution does not send the live Minato driver to a passenger launch or cut local service',()=>{
 assert.deepEqual(TRADE_ROUND.empties.point,H);
 assert.deepEqual(H,TRADE_ROUND.load.at);
 assert.equal(TRADE_ROUND.empties.at,'11:30');
 assert.deepEqual(TRADE_ROUND.stops.map(x=>x.place),['izakaya','sato-ramen','port','boatyard']);
});

test('both mainland desks face walkable public approaches, with no stock in the public street',()=>{
 installDOM();
 const parent=new THREE.Group(),colliders=[],prompts=new Map();
 buildMainlandDistribution({parent,colliders,register:(o,_,d)=>prompts.set(d.id,{o,d})});
 const walk=(x,z)=>!colliders.some(c=>standingHitsRect(x,z,.29,0,c))&&mainlandSurface(...mainlandWorld(x,z),.29);
 const steps=(from,to)=>{
  for(let i=0;i<=24;i++)assert.ok(walk(from[0]+(to[0]-from[0])*i/24,from[1]+(to[1]-from[1])*i/24),[from,to,i]);
 };
 steps(F.connection,F.stand);steps(Y.access,Y.read);steps(Y.read,[Y.rect.maxX-1,20.4]);
 for(const id of [F.id,Y.id]){
  const {d,o}=prompts.get(id);
  assert.ok(o.userData.explicitReach);assert.match(d.text,/Minato/i);
 }
 assert.ok(colliders.some(s=>s.id==='crate-stacks'));
 assert.ok(colliders.some(s=>s.id==='freight-public-counter'));
 const flags=nearCoplanar(parent,{ink:true});
 assert.equal(flags.length,0,flags.slice(0,12).map(describe).join('\n'));
});
