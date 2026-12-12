import * as THREE from '../../vendor/three.module.js';
import {MAINLAND,mainlandWorld,mainlandSailing,shiosakiLaunchPose,shiosakiLaunchOnClock,launchGangwayPlan} from '../world/mainland-plan.js';
import {stamp,flightTimes} from './services.js';
import {SHIOSAKI_AIRPORT as A} from '../world/shiosaki-airport-plan.js';

const minatoSign=[2.92,-76.3];
const PIER_Y=.098,DECK_Y=.35,RIDE_SECONDS=12;
const smooth=t=>t*t*(3-2*t);
export function createMainlandCrossing({world,register,activities,getMinutes,passTime,place,player,camera,veil,
 sites,enter,onBuilt=()=>{},weekday=()=>1,shadows=false,onAirportCounter=()=>{},flightInProgress=()=>false}){
 const state=activities.state;
 let model=null,loading=null,crossing=null,atShore=null,boat=null,brow=null;
 const menu=activities.menu,close=activities.close;
 const loc=()=>state.island.journey.location;
 const setLoc=location=>{state.island.journey.location=location;delete state.island.journey.airportArrival;};
 const stand=kind=>kind==='mainland'?[...mainlandWorld(MAINLAND.landing[0],MAINLAND.landing[2]),0,Math.PI]:
  [...MAINLAND.minato.stand,PIER_Y,MAINLAND.minato.facing];
 function sign(){
  const o=new THREE.Group();o.name='Passenger launch sign · Shiosaki';o.position.set(minatoSign[0],PIER_Y,minatoSign[1]);world.group.add(o);
  const post=new THREE.Mesh(new THREE.CylinderGeometry(.036,.036,2.38,8),new THREE.MeshStandardMaterial({color:'#89908a'}));post.position.y=1.19;o.add(post);
  const material=new THREE.MeshStandardMaterial({color:'#f9eacb',side:THREE.DoubleSide});
  if(globalThis.document?.createElement){
   const cv=document.createElement('canvas');cv.width=512;cv.height=304;const c=cv.getContext('2d');
   if(c){c.fillStyle='#efe5cb';c.fillRect(0,0,512,304);c.fillStyle='#335d63';c.fillRect(0,0,512,140);c.fillStyle='#fff7e2';c.textAlign='center';c.font='bold 77px sans-serif';c.fillText('潮崎 行',256,100);
    c.fillStyle='#335d63';c.font='bold 46px sans-serif';c.fillText('SHIOSAKI',256,207);c.font='bold 25px sans-serif';c.fillText('PASSENGER LAUNCH · 25 MIN',256,266);
    material.map=new THREE.CanvasTexture(cv);material.map.colorSpace=THREE.SRGBColorSpace;material.color.set(0xffffff);
   }
  }
  const face=new THREE.Mesh(new THREE.PlaneGeometry(.92,.55),material);face.position.y=2.21;face.rotation.y=Math.PI/2;o.add(face);
  const anchor=new THREE.Object3D();anchor.position.set(-.42,1.10,0);anchor.userData.reach=1.85;anchor.userData.explicitReach=true;o.add(anchor);
  register(anchor,'Read Shiosaki launch departures',()=>showCrossing('town'));
  world.colliders.push({id:'shiosaki-ferry-post',x:minatoSign[0],z:minatoSign[1],w:.09,d:.09,height:2.45,minY:PIER_Y});
 }
 function buildBoat(){
  const g=new THREE.Group();g.name='Shiosaki Minato passenger launch';g.userData.dynamicProp=true;world.group.add(g);
  const hull=new THREE.MeshStandardMaterial({color:'#43666a',roughness:.7}),cream=new THREE.MeshStandardMaterial({color:'#e4ddc6',roughness:.8}),
   cabin=new THREE.MeshStandardMaterial({color:'#889f9b',roughness:.65}),window=new THREE.MeshStandardMaterial({color:'#243f4b',roughness:.55}),
   trim=new THREE.MeshStandardMaterial({color:'#533e31',roughness:.9});
  const box=(w,h,d,x,y,z,mat)=>{
   const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m;
  };
  const path=new THREE.Shape();path.moveTo(0,4.6);path.bezierCurveTo(1.34,3.8,1.76,1.45,1.62,-3.65);
  path.lineTo(-1.62,-3.65);path.bezierCurveTo(-1.76,1.45,-1.34,3.8,0,4.6);
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(path,{depth:.88,bevelEnabled:true,bevelSize:.12,bevelThickness:.14,bevelSegments:1,curveSegments:9}),hull);
  // Shape uses y for fore/aft; rotation lays it flat with the bow on +z.
  body.rotation.x=Math.PI/2;body.position.y=.79;g.add(body);
  const deck=new THREE.Mesh(new THREE.ShapeGeometry(path,9),cream);deck.rotation.x=Math.PI/2;deck.material.side=THREE.DoubleSide;deck.position.y=.804;g.add(deck);
  box(2.46,1.3,2.6,0,1.45,1,cabin);box(2.68,.14,2.82,0,2.15,1,cream);
  box(1.97,.45,.04,0,1.79,2.32,window);
  for(const x of [-1.245,1.245]){
   for(const z of [.2,1.38])box(.04,.40,.73,x,1.76,z,window);
   for(const z of [-2.99,-1.34])box(.06,.05,.79,x*1.17,1.55,z,cream);
   for(const z of [-3.38,-2.6,-1.74,-.94])box(.04,.75,.04,x*1.17,1.18,z,cream);
  }
  for(const z of [-2.84,-1.58])box(2.22,.10,.46,0,1.10,z,trim);
  box(.04,1.25,.04,0,2.72,.35,cream);
  box(.95,.04,.04,0,3.05,.35,cream);
  brow=new THREE.Group();brow.name='Aluminium passenger brow';brow.userData.dynamicProp=true;world.group.add(brow);
  for(const [w,h,d,x,y,z,paint] of [[1,.09,1,0,0,0,cabin],[.046,.05,1,-.46,.70,0,cream],[.046,.05,1,.46,.70,0,cream],
   [.044,.70,.035,-.46,.35,-.4,cream],[.044,.70,.035,.46,.35,-.4,cream],[.044,.70,.035,-.46,.35,.4,cream],[.044,.70,.035,.46,.35,.4,cream]]){
   const b=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),paint);b.position.set(x,y,z);brow.add(b);
  }brow.visible=false;
  g.visible=false;return g;
 }
 function positionBrow(p,port){
  const m=port==='mainland',z=p.z-2.14*Math.cos(p.yaw),shipSide={x:p.x-1.35*Math.abs(Math.cos(p.yaw)),y:DECK_Y,z};
  const ashore={x:m?MAINLAND.origin[0]+.65:2.55,y:m?0:PIER_Y,z};
  const [, , pier]=launchGangwayPlan(port,ashore,p,shipSide);
  const a=new THREE.Vector3(pier.x,pier.y,pier.z),b=new THREE.Vector3(shipSide.x,shipSide.y,shipSide.z);
  const arm=new THREE.Vector3().subVectors(b,a);if(arm.length()<.1)return;
  brow.position.copy(a).lerp(b,.5);brow.scale.z=arm.length();brow.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),arm.normalize());
  brow.visible=true;
 }
 function positionVessel(from,progress,alongside=false){
  boat??=buildBoat();
  const p=shiosakiLaunchPose(progress,from);boat.position.set(p.x,-.455,p.z);boat.rotation.y=p.yaw;boat.visible=true;brow.visible=false;
  if(alongside)positionBrow(p,progress>=.99?(from==='town'?'mainland':'town'):from);
  return {x:p.x,z:p.z,yaw:p.yaw};
 }
 function showData(v){
  if(!v)return;menu(v.title,v.text,[...(v.actions||[]).map(([label,action])=>[label,()=>showData(action())]),['Close',close]]);
 }
 function showCrossing(from){
  if(crossing)return;
  const next=mainlandSailing(from,getMinutes());
  const title=from==='town'?'Minato to Shiosaki':'Shiosaki to Minato';
  menu(title,'Passenger launch · 25 town minutes\n\nNext departure: '+stamp(next.departs)+'\nScheduled arrival: '+stamp(next.arrives)+'\n\nThe boat leaves on time; the Kitano ferry is a separate service.',[
   [next.wait>1?'Wait and board at '+stamp(next.departs):'Board the launch',()=>begin(from,next)],['Stay ashore',close]]);
 }
 function act(o,label,d){
  if(typeof d==='function')return d();
  const id=d?.id;
  if(id==='mainland-ferry-return')return showCrossing('mainland');
  if(id==='shiosaki-airport-check-in')return onAirportCounter();
  const args={minutes:getMinutes(),weekday:weekday(),spend:activities.spend,save:activities.save};
  const v=model?.station.interact(id,args)||model?.school.interact(id,args);
  if(v)return showData(v);
  if(id==='mainland-harbour-board'){
   const n=mainlandSailing('mainland',getMinutes());
   return showData({title:d.title,text:d.text+'\n\nNext Minato launch: '+stamp(n.departs)});
  }
  return showData({title:d?.title||label,text:d?.textAt?.(getMinutes())||d?.text||''});
 }
 function ensure(){
  if(model)return Promise.resolve(model);
  return loading??=import('../world/mainland.js').then(({buildMainland})=>{
   const stationState=state.island.station??={};
   model=buildMainland({parent:world.group,colliders:world.colliders,register:(o,l,d)=>register(o,l,()=>act(o,l,d)),sites,enter,stationState,shadows});
   onBuilt(model);return model;
  }).finally(()=>{loading=null;});
 }
 function begin(from,next){
  if(crossing)return;
  close();
  const start=()=>{
   if(next.wait>0)passTime(next.wait);
   crossing={from,next,elapsed:0};
  };
  if(from==='town'&&!model){
   void veil(()=>ensure().then(start).catch(()=>showData({title:'Launch delayed',text:'Shiosaki did not finish loading. You are still ashore.'})));
  }else start();
 }
 function tick(dt){
  model?.airport?.setDepartures(flightTimes(state));
  model?.update(dt,getMinutes(),{suppressAirport:flightInProgress()});
  if(!crossing){
   // Render scheduled traffic when near it; a viewer does not move the town clock.
   const active=shiosakiLaunchOnClock(getMinutes());
   if(active){
    const p=shiosakiLaunchPose(active.progress,active.from);
    if(Math.hypot(p.x-player.position.x,p.z-player.position.z)<175)positionVessel(active.from,active.progress,active.alongside);
    else if(boat){boat.visible=false;brow.visible=false;}
   }else if(boat){boat.visible=false;brow.visible=false;}
   return;
  }
  const r=crossing;r.elapsed+=Math.max(0,dt);
  const u=Math.min(1,r.elapsed/RIDE_SECONDS),p=positionVessel(r.from,smooth(u));r.pose={...p,y:DECK_Y};
  player.position.set(p.x-1.7*Math.sin(p.yaw)-.65*Math.cos(p.yaw),DECK_Y,p.z-1.7*Math.cos(p.yaw)+.65*Math.sin(p.yaw));
  camera.position.set(p.x+5*Math.cos(p.yaw)-7*Math.sin(p.yaw),4.3,p.z-5*Math.sin(p.yaw)-7*Math.cos(p.yaw));
  camera.lookAt(p.x+5*Math.sin(p.yaw),1.2,p.z+5*Math.cos(p.yaw));
  if(u===1){
   crossing=null;
   const difference=r.next.arrives-getMinutes();if(difference>0)passTime(difference);
   setLoc(r.next.destination);atShore=r.next.destination;place(...stand(atShore));activities.save();
  }
 }
 function recover(){
  if(loc()!=='mainland')return false;
  void veil(()=>ensure().then(()=>{
   atShore='mainland';
   if(state.island.journey.airportArrival)place(...mainlandWorld(A.counter[0],A.counter[2]),A.counter[1],Math.PI);
   else place(...stand('mainland'));
  }).catch(()=>{
   setLoc('town');atShore='town';place(...stand('town'));
  }));
  return true;
 }
 sign();
 return {ensure,tick,recover,vesselNear:(x,z,r)=>!!boat?.visible&&Math.hypot(x-boat.position.x,z-boat.position.z)<4.4+r,get active(){return !!crossing;},get model(){return model;},get phase(){return crossing?'mainland-launch':null;},
  livePose(from){return crossing?.from===from?crossing.pose:null;},
  get progress(){return crossing?{destination:crossing.next.destination,progress:crossing.elapsed/RIDE_SECONDS}:null;},get atShore(){return atShore;}};
}
