import {createActivities} from '../activities.js?snappy=1';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildSakuraInterior} from '../src/world/interiors/sakura-interior.js';
import {buildSakuraOfficeRoom} from '../src/world/interiors/sakura-office-room.js';
import {SHOP_STOCK,restoreShopStock} from '../src/commerce/shop-stock.js';
import {flavourShift} from '../src/world/interiors/store-advertising.js';

function inspectAll(selection){
 for(const entry of selection){
  const group=entry.model();
  assert.ok(group.userData.radius>0&&Number.isFinite(group.userData.radius),entry.title);
  group.userData.dispose();
 }
}

test('lift any stock slot with its own print, put it back and respect depletion',()=>{
 installDOM();
 let item;
 const room=new T.Group(),shop=buildSakuraInterior({room,reg(){},action(a,b,data){item=data;},exit(){}});
 const matrix=new T.Matrix4(),stock=restoreShopStock();
 for(const {id,capacity} of SHOP_STOCK){
  const body=room.getObjectByName('Sakura '+id+' goods'),art=room.getObjectByName('Sakura '+id+' packaging');
  assert.equal(art.count,capacity);
  const shifts=art.geometry.attributes.atlasShift;
  for(let i=0;i<capacity;i++){
   art.userData.pickStock(i);
   assert.equal(item.id,id);assert.equal(item.index,i);assert.equal(item.selection.length,capacity);
   const choice=item.selection[i],[du,dv]=flavourShift(id,choice.flavour);
   assert.ok(Math.hypot(du-shifts.getX(i),dv-shifts.getY(i))<1e-6);
   body.getMatrixAt(i,matrix);const before=matrix.clone();
   choice.lift(true);body.getMatrixAt(i,matrix);assert.equal(matrix.determinant(),0);
   choice.lift(false);body.getMatrixAt(i,matrix);assert.ok(matrix.equals(before));
  }
 }
 const chips=room.getObjectByName('Sakura chips goods');
 stock.chips.shelf=1;shop.updateStock(stock);chips.userData.pickStock(0);assert.equal(item.selection.length,1);
 stock.chips.shelf=0;shop.updateStock(stock);chips.userData.pickStock(0);assert.equal(item.selection.length,0);
 room.getObjectByName('Sakura medicine shelf').userData.pickStock(null,0);
 assert.ok(item.selection.length>10);inspectAll(item.selection);
 const food=room.getObjectByName('Sakura warmer food bodies');
 food.userData.pickStock(null,food.geometry.attributes.position.count/3-1);
 assert.equal(item.selection[item.index].title,'American dog');inspectAll(item.selection);
});
test('the decorations door offers all individual pieces after room batching',()=>{
 installDOM();
 let look,selection;
 const room=new T.Group();
 const office=buildSakuraOfficeRoom({room,reg(o,label,fn){if(label.includes('decorations store'))look=fn;},
  action(){},onInspectStock:data=>{selection=data.selection;}});
 office.tick(0,Date.UTC(2026,11,12)/60000);
 look();assert.equal(selection.length,5+12+36+4);
 assert.equal(new Set(selection.map(s=>s.title)).size,selection.length);
 inspectAll(selection);
 const winter=selection.at(-1).title;
 office.tick(0,Date.UTC(2027,0,1)/60000);look();
 assert.notEqual(selection.at(-1).title,winter);inspectAll(selection.slice(-4));
});

test('shop actions forward a selected copy, and inspection alone leaves the basket empty',()=>{
 installDOM();let item;
 const acts=createActivities({say(){},onWeather(){},onTime(){},getMinutes:()=>600,
  getSocialContext:()=>({inside:'market'}),onInspectShopGood:data=>{item=data;}});
 const room=new T.Group();
 buildSakuraInterior({room,reg(){},action:acts.action,exit(){}});
 room.getObjectByName('Sakura chips goods').userData.pickStock(5);
 assert.equal(item.index,5);assert.equal(item.productId,'chips');
 assert.ok(item.selection[5].flavour>0);
 assert.deepEqual(acts.state.konbini.basket,[]);
 item.onBuy();assert.deepEqual(acts.state.konbini.basket,['chips']);
 for(const [name,section] of [['Sakura backbar','Till counter'],['Sakura delivery display','Delivery shelf']]){
  room.children.find(o=>o.name===name&&o.userData.pickStock).userData.pickStock(0);
  assert.equal(item.section,section);inspectAll(item.selection);
 }
});

test('the hot case and oden shut with the till, and ordering uses the chosen snack and current clerk',()=>{
 installDOM();
 let item,minutes=600,available=true;
 const acts=createActivities({say(){},onWeather(){},onTime(){},getMinutes:()=>minutes,
  getSocialContext:()=>({inside:'market',thuanAvailable:available}),onInspectShopGood:data=>{item=data;}});
 const room=new T.Group(),shop=buildSakuraInterior({room,reg(){},action:acts.action,exit(){}});
 const food=room.getObjectByName('Sakura warmer food bodies'),pot=room.getObjectByName('Sakura oden pot');
 shop.updateLighting(minutes);
 const full=food.geometry.attributes.position.count;
 food.userData.pickStock(null,full/3-1);
 const portions=item.selection;
 assert.deepEqual([...new Set(portions.map(p=>p.snackId))],['nikuman','karaage','amedog']);
 const yen=acts.state.yen,order=portions.find(s=>s.snackId==='karaage');
 item.onOrder(order.snackId);
 assert.equal(acts.state.yen,yen-order.price);assert.equal(acts.state.inventory.at(-1),order.title);
 pot.userData.pickStock();inspectAll(item.selection);
 const cup=item.selection[0];assert.equal(cup.snackId,'oden');
 available=false;item.onOrder(cup.snackId);assert.equal(acts.state.yen,yen-order.price);
 available=true;minutes=1200;shop.updateLighting(minutes);
 assert.ok(food.geometry.drawRange.count<full);
 assert.equal(room.getObjectByName('Sakura oden broth').visible,false);
 item.onOrder(cup.snackId);assert.equal(acts.state.yen,yen-order.price);
 minutes=600;shop.updateLighting(minutes);assert.ok(food.geometry.drawRange.count>=full);
 item.onOrder(cup.snackId);assert.equal(acts.state.yen,yen-order.price-cup.price);
});

test('the selected cooler slides and seals once while the shopper inspects a bottle',()=>{
 installDOM();
 let item;const sounds=[],room=new T.Group();
 const shop=buildSakuraInterior({room,reg(){},action(a,b,data){item=data;},exit(){},foley:key=>sounds.push(key)});
 const tea=room.getObjectByName('Sakura tea goods');
 tea.userData.pickStock(0);tea.userData.pickStock(1);
 assert.equal(item.cooler,shop.refrigerator);
 item.cooler.update(.7);assert.ok(item.cooler.doors[0].amount>.9);
 item.cooler.update(3);item.cooler.update(1);
 assert.deepEqual(sounds,['slide','seal']);
});

test('comments change with the clerk, the day’s recommendation and the basket',()=>{
 installDOM();let item,minutes=600;
 const acts=createActivities({say(){},onWeather(){},onTime(){},getMinutes:()=>minutes,
  getSocialContext:()=>({inside:'market',thuanAvailable:true}),onInspectShopGood:data=>{item=data;}});
 const inspect=spec=>{acts.action('store-item',spec.name,spec);return item;};
 const lines=SHOP_STOCK.map(inspect);
 assert.ok(lines.every(i=>i.clerk==='Thuan'&&i.liftLine));
 assert.equal(new Set(lines.map(i=>i.liftLine)).size,lines.length);
 assert.equal(lines.filter(i=>i.staffPick).length,1);
 const chips=SHOP_STOCK.find(s=>s.id==='chips');
 const first=inspect(chips);first.onBuy();assert.equal(inspect(chips).basketCount,1);
 minutes=3*1440+600;const sunday=inspect(chips);
 assert.equal(sunday.clerk,'Nhung');assert.notEqual(sunday.liftLine,first.liftLine);
 minutes=2*1440+600;const saturday=inspect(chips);
 assert.equal(saturday.canTalk(),false);assert.equal(saturday.liftLine,null);
});

test('a packet stays inspectable at closing without a late sale or a lost basket',()=>{
 installDOM();let item,minutes=1199;
 const acts=createActivities({say(){},onWeather(){},onTime(){},getMinutes:()=>minutes,
  getSocialContext:()=>({inside:'market',thuanAvailable:true}),onInspectShopGood:data=>{item=data;}});
 const tea=SHOP_STOCK.find(s=>s.id==='tea');
 acts.action('store-item',tea.name,tea);
 assert.ok(item.canBuy());item.onBuy();
 const before=[...acts.state.konbini.basket];assert.equal(before.length,1);
 minutes=1200;assert.equal(item.canBuy(),false);item.onBuy();
 assert.deepEqual(acts.state.konbini.basket,before);
 minutes=1230;item=null;acts.action('store-item',tea.name,tea);
 assert.equal(item.productId,'tea');assert.equal(item.canBuy(),false);
});
