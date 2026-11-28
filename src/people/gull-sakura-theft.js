import * as THREE from '../../vendor/three.module.js';
import {createGullTheft} from '../commerce/gull-theft.js';
import {sakuraOpenAt} from '../commerce/sakura-rota.js';
import {stockSpec} from '../commerce/shop-stock.js';
import {SAKURA_SHELVES} from '../world/interiors/sakura-layout.js';
import {GULL_HOME} from '../world/gull-home-layout.js';

/** Bind the gull to the same live shop, package instances and saved stock as the
 * player. Copying a unit prepares geometry; it is drawn only after bill contact
 * removes that exact counted shelf slot. */
export function createGullSakuraTheft({world,scene,shop,state,getMinutes,isRunning,save=()=>{}}){
 const gulls=world.quietLife.gulls,sessions=new Map(),position=new THREE.Vector3();
 const ledger=createGullTheft({state,getMinutes,isRunning,onChange(){shop.refreshStock();save();}});
 const outsideDoor=world.shopDoors?.find(door=>door.group===world.group.getObjectByName(GULL_HOME.frame));
 const shutter=world.quarters?.shutter;
 const inside=(ticket)=>{const root=gulls.birds.find(bird=>bird.id===ticket.birdId)?.root;for(let at=root;at;at=at.parent)if(at===shop.group)return true;return false;};
 const refresh=ticket=>{
  shop.group.updateWorldMatrix(true,false);ticket.contactWorld.copy(ticket.contactLocal).applyMatrix4(shop.group.matrixWorld);
  if(!ticket.committed){const matrix=new THREE.Matrix4().multiplyMatrices(shop.group.matrixWorld,ticket.unitLocalMatrix);matrix.decompose(ticket.object.position,ticket.object.quaternion,ticket.object.scale);ticket.object.updateMatrixWorld(true);}
 };
 function beginRaid({birdId}={}){
  if(!shop.streetMounted)return null;
  const claim=ledger.begin({birdId});if(!claim)return null;if(sessions.has(claim.id))return sessions.get(claim.id);
  const object=shop.display.stockUnit('sandwich',claim.slot);if(!object){ledger.finish(claim);return null;}
  shop.group.updateWorldMatrix(true,false);object.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(object,true),centre=bounds.getCenter(new THREE.Vector3());
  const pickupPocket=new THREE.Vector3(...shop.display.unitApproaches.get('sandwich:'+claim.slot)),approach=pickupPocket.clone();
  approach.applyMatrix4(shop.group.matrixWorld);approach.y=centre.y;
  const ray=new THREE.Raycaster(approach,centre.clone().sub(approach).normalize(),0,3),hit=ray.intersectObject(object,true)[0];
  if(!hit){ledger.finish(claim);return null;}
  const contactLocal=shop.group.worldToLocal(hit.point.clone()),shelf=SAKURA_SHELVES.sandwich,perLevel=stockSpec('sandwich').capacity/shelf.levels.length;
  const ticket={...claim,claim,object,shopGroup:shop.group,contactLocal,contactWorld:hit.point.clone(),pickupPocket,pickupRadius:.8,
   shelfY:shelf.levels[Math.floor(claim.slot/perLevel)],streetMatrix:shop.group.matrixWorld.clone(),
   unitLocalMatrix:new THREE.Matrix4().copy(shop.group.matrixWorld).invert().multiply(object.matrixWorld),committed:false};
  object.userData.gullId=birdId;sessions.set(ticket.id,ticket);return ticket;
 }
 function access(ticket){
  if(!ticket||sessions.get(ticket.id)!==ticket)return {open:false,validFrame:false,exteriorAmount:0,interiorAmount:0,shutter:0};
  refresh(ticket);const validFrame=shop.streetMounted||inside(ticket);
  return {open:!!isRunning()&&sakuraOpenAt(getMinutes()),validFrame,exteriorAmount:outsideDoor?.amount||0,
   interiorAmount:shop.display.frontDoor?.amount||0,shutter:shutter?.open??0,contactWorld:ticket.contactWorld,
   shopMatrix:shop.group.matrixWorld,streetMounted:shop.streetMounted,
   pickupClear:validFrame&&shop.pickupClear?.(ticket.pickupPocket,ticket.pickupRadius)!==false};
 }
 function finish(ticket){if(!ticket)return;ledger.finish(ticket.claim);sessions.delete(ticket.id);}
 function commit(ticket,billWorld){
  const status=access(ticket);
  if(!status.open||!status.validFrame||!status.pickupClear||!billWorld||billWorld.distanceTo(ticket.contactWorld)>.004){ledger.finish(ticket?.claim);return {ok:false,reason:'The clear physical package has not been reached'};}
  // Keep the physical visit through its exit even when the pack was sold or the
  // shop closed. Releasing a stock claim must not remove the bird's doorway data.
  const result=ledger.commit(ticket.claim);if(!result.ok)return result;
  ticket.committed=true;scene.add(ticket.object);ticket.object.updateMatrixWorld(true);
  return {...result,object:ticket.object};
 }
 const visitors=()=>gulls.sakuraVisitors?.()||[];
 shop.setGullVisitors(visitors);
 shutter?.setOccupancyCheck(()=>visitors().some(visitor=>visitor.inside||visitor.crossing));
 const adapter={beginRaid,access,commit,finish};gulls.setSakuraTheftAdapter(adapter);
 world.gullDoorTraffic=()=>visitors().map(visitor=>{
  if(visitor.exteriorWorld)return visitor.exteriorWorld;
  if(visitor.inside&&visitor.local){const ticket=[...sessions.values()].find(ticket=>ticket.birdId===visitor.birdId);if(ticket)return position.copy(visitor.local).applyMatrix4(ticket.streetMatrix).clone();}
  return visitor.world||visitor;
 });
 return adapter;
}
