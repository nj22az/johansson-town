import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createActivities} from '../activities.js';
import {installDOM} from './fixtures.mjs';
import {playerRecipe} from '../src/avatars/actors.js';
import {normalizeRecipe} from '../src/avatars/recipe.js';
import {SHIRTS,restoreShirts,wearing,dressed,fittingRoom} from '../src/commerce/harbour-threads.js';
import {addPlayer} from '../src/save.js';
import {buildKitahamaShopRoom} from '../src/world/interiors/kitahama-shop-room.js';
import {kitahamaShopOpen} from '../src/world/okinawa/kitahama-shop.js';
import {openYear} from '../src/progression/year-loop.js';

test('browse without changing, buy once, wear at the mirror and keep the original shirt',()=>{
 const ui=installDOM();let changes=0;
 const start=()=>createActivities({say(){},onTime(){},onWeather(){},onShirtChange:()=>changes++});
 let a=start();
 const original=playerRecipe();
 assert.ok(wearing(original,SHIRTS.at(-1)));
 for(const s of SHIRTS){
  const next=normalizeRecipe(dressed(original,s));
  assert.ok(wearing(next,s),s.name);
  for(const key of ['bottom','shoes','hat','footwear','bottomColour'])assert.equal(next.outfit[key],original.outfit[key]);
 }
 a.action('clothing-shop');ui.button('Next ›');ui.button('Leave');
 assert.equal(changes,0);assert.deepEqual(a.state.shirts,[]);
 a.action('clothing-shop');ui.button('Next ›');
 const stale=document.querySelector('#activityActions').children[0];
 ui.button('Buy & wear · ¥780');stale.onclick();
 assert.equal(changes,1);assert.ok(wearing(playerRecipe(),SHIRTS[1]));
 assert.deepEqual(a.state.shirts,['guava']);ui.button('Done');
 a=start();assert.deepEqual(a.state.shirts,['guava']);
 assert.ok(wearing(playerRecipe(),SHIRTS[1]));
 a.action('bedroom-wardrobe');ui.button('Next ›');ui.button('Wear this shirt');ui.button('Done');
 assert.deepEqual(playerRecipe().outfit,original.outfit);
 a.action('clothing-shop');ui.button('Next ›');ui.button('Wear this shirt');
 assert.ok(wearing(playerRecipe(),SHIRTS[1]));
 assert.deepEqual(openYear({loopYear:1997,shirts:a.state.shirts}).saved.shirts,['guava']);
 addPlayer(localStorage,'Neighbour');assert.deepEqual(start().state.shirts,[]);
 assert.deepEqual(restoreShirts(['bad','tide','tide','home']),['tide']);
});

test('refused payment and a closed till leave the outfit and collection alone',()=>{
 installDOM();const state={shirts:[]};let buttons,charges=0;
 const room=fittingRoom({state,show:(t,m,b)=>buttons=b,spend:()=>{charges++;return false;}});
 room.open(true,()=>false);buttons[0][1]();assert.equal(charges,0);
 room.open(true);buttons[0][1]();assert.equal(charges,1);
 assert.deepEqual(state.shirts,[]);assert.ok(wearing(playerRecipe(),SHIRTS.at(-1)));
});

test('the clothing display is inside the Mart and keeps its hours',()=>{
 installDOM();const room=new THREE.Group(),calls=[],hooks=new Map();
 let minute=0;
 const layout=buildKitahamaShopRoom({room,reg:(o,label,fn)=>hooks.set(label,fn),getMinutes:()=>minute,action:(...args)=>calls.push(args)});
 const browse=hooks.get('Browse shirts · Harbour Threads');
 const bounds=new THREE.Box3().setFromObject(room.getObjectByName('Harbour Threads · wall display'));
 assert.ok(bounds.min.z>.85&&bounds.max.z<2.2&&bounds.max.x<.4);
 browse();assert.equal(calls.at(-1)[0],'read');
 minute=Array.from({length:7},(_,i)=>i*1440+1110).find(kitahamaShopOpen);
 browse();assert.equal(calls.at(-1)[0],'clothing-shop');
 layout.dispose();
});

test('both hanger arms enter the fabric at the shoulders and the hook meets the wood',async()=>{
 installDOM();
 const {shirtDisplay,samples}=await import('../src/world/interiors/shirt-display.js');
 const rail=shirtDisplay();rail.updateMatrixWorld(true);
 assert.ok(SHIRTS.filter(s=>s.fit.pattern==='aloha'&&s.price).length>=9);
 assert.equal(samples.length,2);
 for(const {id} of samples){
  const shirt=rail.getObjectByName('Sample · '+id),hanger=rail.getObjectByName('Hanger · '+id);
  const hook=rail.getObjectByName('Hook · '+id);
  assert.equal(shirt.children.filter(o=>o.name==='Camp collar').length,2);
  assert.ok(shirt.geometry.index.count/3<4000,'shop cloth triangle budget per sample');
  const frontAt=(x,y)=>{
   const origin=shirt.position.clone().add(new THREE.Vector3(x,y,1));
   return new THREE.Raycaster(origin,new THREE.Vector3(0,0,-1)).intersectObject(shirt,false)[0].point.z;
  };
  assert.ok(frontAt(0,.20)<shirt.position.z,'open neck shows the inside back');
  const folds=[.02,.04,.06,.08,.10,.12].map(x=>frontAt(x,-.18));
  assert.ok(Math.max(...folds)-Math.min(...folds)>.006,'fabric drapes below the chest');
  assert.ok(new THREE.Box3().setFromObject(hanger).intersectsBox(new THREE.Box3().setFromObject(hook)));
  for(const side of [-1,1]){
   const origin=shirt.position.clone().add(new THREE.Vector3(side*.145,.218,1));
   const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,0,-1));
   const front=o=>ray.intersectObject(o)[0].point.z;
   const fabric=front(shirt),wood=front(hanger);
   assert.ok(fabric>wood&&fabric-wood<.025,'the shirt covers the hanger on both sides');
  }
 }
});

test('the bedroom mirror preserves bald and hatted looks independently',()=>{
 const ui=installDOM();let changes=0;
 const a=createActivities({say(){},onTime(){},onWeather(){},onShirtChange:()=>changes++});
 const initial=playerRecipe();
 function choose(menu,id){
  ui.button(menu);
  const select=document.querySelector('#activityBody').lastChild;
  assert.ok(select.children.some(o=>o.value===id));
  assert.ok(!select.children.some(o=>['kerchief','headband'].includes(o.value)));
  select.value=id;select.onchange();
 }
 a.action('bedroom-wardrobe');
 choose('Hats','workcap');ui.button('Apply hat');
 choose('Hairstyles','bald');ui.button('Preview without hat');
 assert.equal(playerRecipe().hair.style,initial.hair.style);
 ui.button('Apply hairstyle');
 assert.equal(playerRecipe().outfit.hat,'workcap');
 choose('Hats','none');ui.button('Apply hat');ui.button('Leave');
 assert.equal(playerRecipe().hair.style,'bald');assert.equal(playerRecipe().outfit.hat,'none');
 assert.equal(playerRecipe().outfit.top,initial.outfit.top);assert.equal(changes,3);
 assert.deepEqual(a.state.shirts,[]);
});
