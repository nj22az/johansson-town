import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildKitahamaShopRoom} from '../src/world/interiors/kitahama-shop-room.js';
import {kitahamaShopOpen} from '../src/world/okinawa/kitahama-shop.js';
import {stockSpec} from '../src/commerce/shop-stock.js';
import {createActivities} from '../activities.js';

test('J-Mart shelf selections, lifts and sales are local to Christina and respect closing time',()=>{
 const ui=installDOM(),room=new T.Group(),hooks=new Map();
 let minute=0,view;
 const a=createActivities({say(){},onTime(){},onWeather(){},getMinutes:()=>minute,getSocialContext:()=>({inside:'kitahama-shop'})});
 const layout=buildKitahamaShopRoom({room,getMinutes:()=>minute,action:a.action,onInspectStock:v=>view=v,
  reg(o,label,fn,inside){assert.equal(inside,true);hooks.set(label,fn);}});
 try{
  const open=Array.from({length:7},(_,i)=>i*1440+1110).find(kitahamaShopOpen);
  const browse=hooks.get('Browse snacks');
  browse();assert.equal(view.canBuy(),false);
  const all=[];
  for(const [label,fn] of hooks)if(label.startsWith('Browse ')&&!label.includes('shirts')){
   fn();all.push(...view.selection);
  }
  assert.ok(new Set(all.map(item=>item.productId)).size>=30);
  assert.equal(new Set(all).size,all.length);
  for(const item of all){
   assert.ok(item.title);assert.ok(item.matrix.elements.every(Number.isFinite));
   item.lift(true);item.lift(false);
  }
  const yen=a.state.yen,sakura=JSON.stringify(a.state.sakura.stock);
  minute=open;browse();const items=view.selection,pack=items.at(-1),spec=stockSpec(pack.productId);
  assert.ok(view.canBuy());view.onBuy(pack);minute=0;
  ui.button('Buy · ¥'+spec.cost);assert.equal(a.state.yen,yen);
  minute=open;view.onBuy(pack);
  const button=document.querySelector('#activityActions').firstChild;
  button.onclick();button.onclick();
  assert.equal(a.state.yen,yen-spec.cost);
  assert.equal(a.state.inventory.at(-1),spec.name);
  browse();assert.ok(!view.selection.includes(pack));assert.equal(view.selection.length,items.length-1);
  assert.equal(JSON.stringify(a.state.sakura.stock),sakura);
 }finally{layout.dispose();}
});
