import {takeShopStock,stockSpec,openingDay} from './shop-stock.js';
import {sakuraOpenAt} from './sakura-rota.js';
import {shopEntry} from './sakura-economy.js';

/** Tickets reserve an attempt identity, not goods: a customer may buy the pack
 * before the gull arrives. Only a successful physical pickup debits real stock. */
export function createGullTheft({state,getMinutes,isRunning=()=>true,onChange=()=>{}}){
 const pending=new Map(),byBird=new Map();
 const live=()=>isRunning()&&Number.isFinite(getMinutes())&&sakuraOpenAt(getMinutes());
 function finish(ticket){if(!ticket)return;pending.delete(ticket.id);if(byBird.get(ticket.birdId)===ticket)byBird.delete(ticket.birdId);}
 function begin({birdId}={}){
  const shop=state.sakura;if(!shop||!live()||typeof birdId!=='string'||!/^[a-z][a-z0-9-]{0,31}$/.test(birdId))return null;
  if(byBird.has(birdId))return byBird.get(birdId);
  const count=shop.stock?.sandwich?.shelf;if(!Number.isSafeInteger(count)||count<=0)return null;
  const serial=Number.isSafeInteger(shop.gullVisitSerial)?shop.gullVisitSerial:0;if(serial>=999999999)return null;
  shop.gullVisitSerial=serial+1;
  const ticket={id:'gull-'+shop.gullVisitSerial,birdId,item:'sandwich',slot:count-1,day:openingDay(getMinutes())};
  pending.set(ticket.id,ticket);byBird.set(birdId,ticket);onChange();return ticket;
 }
 function commit(ticket){
  const shop=state.sakura;
  if(!ticket||pending.get(ticket.id)!==ticket)return {ok:false,reason:'No live visit'};
  if(!live()){finish(ticket);return {ok:false,reason:'Sakura is closed or the world is not running'};}
  const count=shop.stock?.sandwich?.shelf;
  if(openingDay(getMinutes())!==ticket.day||count-1!==ticket.slot){finish(ticket);return {ok:false,reason:'That physical sandwich is no longer on the shelf'};}
  if(shop.gullThefts?.includes(ticket.id)){finish(ticket);return {ok:false,reason:'Already taken'};}
  const claim=takeShopStock(state,'sandwich');if(!claim||claim.slot!==ticket.slot){finish(ticket);return {ok:false,reason:'Sold out'};}
  finish(ticket);shop.gullThefts=[...(shop.gullThefts||[]),ticket.id].slice(-128);
  shop.profit-=claim.unitCost;
  shopEntry(state,{minute:getMinutes(),kind:'Gull theft',item:stockSpec('sandwich').name,buyer:ticket.birdId,
   quantity:1,cost:claim.unitCost,profit:-claim.unitCost});
  onChange();return {ok:true,claim,id:ticket.id};
 }
 return {begin,commit,finish,get pending(){return pending.size;}};
}
