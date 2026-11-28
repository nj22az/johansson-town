import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {RESIDENTS} from '../src/people/residents.js';
import {createResidentLedger} from '../src/people/resident-personalities.js';
import {restoreSakura} from '../src/commerce/sakura-economy.js';
import {createSakuraShop} from '../src/people/sakura-shop.js';

test('real shelf approaches admit a gull only when clear and reserve its brief low pickup for shoppers and player',()=>{
 installDOM();const scene=new THREE.Scene(),street=new THREE.Group();scene.add(street);
 const profile=RESIDENTS.find(person=>person.name==='Thuan'),g=new THREE.Group();g.userData={name:'Thuan',hit:{inside:false},visualReady:false};g.visible=false;street.add(g);
 const world={people:[{profile,g}]},state={yen:1200,inventory:[],sakura:restoreSakura(),residentLife:{}};let inside=false;
 const player=new THREE.Vector3(0,0,0),shop=createSakuraShop({world,scene,state,ledger:createResidentLedger(()=>state),register(object,label,fn,within){object.userData.hit={inside:within,fn,label};},action(){},exit(){},getMinutes:()=>600,getPlayerPosition:()=>player,isInside:()=>inside});
 try{
  shop.street(street,{position:[-11,0,-28],yaw:Math.PI/2});
  const pocket=new THREE.Vector3(...shop.display.unitApproaches.get('sandwich:23')),radius=.8;
  assert.equal(shop.pickupClear(pocket,radius),true);
  shop.group.add(g);g.visible=true;g.userData.inMarket=true;g.position.copy(pocket);
  assert.equal(shop.pickupClear(pocket,radius),false,'The actual clerk at the real package approach keeps the gull above the aisle');
  g.position.set(4.8,0,1.1);assert.equal(shop.pickupClear(pocket,radius),true,'Her real till position leaves the pickup clear');
  inside=true;player.copy(pocket);assert.equal(shop.pickupClear(pocket,radius),false,'Nils using the same shelf also has priority');
  player.set(0,0,3.2);assert.equal(shop.pickupClear(pocket,radius),true);
  const visitor={birdId:'shio',inside:true,reserving:true,pickupPocket:pocket,pickupRadius:radius};shop.setGullVisitors(()=>[visitor]);
  assert.equal(shop.gullBlocked(pocket.x,pocket.z,.28),true,'Manual movement and resident occupancy use the same finite reserved pocket');
  assert.equal(shop.gullBlocked(pocket.x+radius+.28+.001,pocket.z,.28),false,'The reservation stops at its real working clearance');
  assert.equal(shop.pickupClear(pocket,radius),true,'The bird never blocks its own people-only clearance check');
  visitor.reserving=false;assert.equal(shop.gullBlocked(pocket.x,pocket.z,.28),false,'A high waiting gull leaves the aisle available');
  visitor.reserving=true;visitor.inside=false;assert.equal(shop.gullBlocked(pocket.x,pocket.z,.28),false,'A gull outside or on the roof never blocks the shop');
 }finally{shop.display.dispose();}
});
