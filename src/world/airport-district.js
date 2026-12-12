import * as THREE from '../../vendor/three.module.js';
import {benchSeat} from './seat-slots.js';
import {buildKitanoBench,KITANO_BENCHES} from './kitano-benches.js';
import {AIRPORT_PLAZA as P,AIRPORT_SHOPS,AIRPORT_GATES} from './airport-district-plan.js';
import {airportWorld,AIRPORT_HEIGHT,AIRPORT_PUBLIC_FLOORS} from './airport-ground.js';
import {TROPIC_OUTLINE,TROPIC_PLACES,TROPIC_TRAILS,tropicHeight,tropicalPlantings} from './tropical-island.js';
import {SEA_LEVEL} from './ocean.js';
import {KITANO_BOARD,kitanoLandingNotice} from './kitano-pier-life.js';
import {AIRPORT_ISLAND,AIRPORT_JETTY} from './airport-island.js';
import {TREE_REBUILD,treeBarkEnvelope,PALM_VARIANTS,FOREST_VARIANTS} from './tree-designs.js';
import {islandBuildMaterial,thatchRoof,bambooPost,corrugatedRoof,stripedAwning,shelfGoods} from './island-architecture.js';

import {kitanoLandingArt,paintKitanoSlab} from './kitano-painted-look.js';
import {buildLastLantern,buildLastLanternFar} from './last-lantern.js';

/** Kitano's working terminal and the public stopping places along its walking trail. */
const KIOSK_COLOUR=0x5fb7b0,KIOSK_ROOF=0x6f9a9c;
export function buildAirportDistrict({world,register,onAction}){
 const root=world.airportIsland.group,materials=new Map(),yaw=root.rotation.y;
 const material=c=>{if(!materials.has(c))materials.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.86}));return materials.get(c);};
 const ground=(u,v)=>Math.max(1.1,tropicHeight(u,v));
 const built=islandBuildMaterial(),piece=(name,geometry,x,y,z,turn=0)=>{const m=new THREE.Mesh(geometry,built);m.name=name;m.position.set(x,y,z);m.rotation.y=turn;root.add(m);return m;};
 // Everything here stands still, so it is drawn in a handful of batches (static-props.js).
 const box=(name,size,p,c,solid=false)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material(c));m.name=name;m.position.set(...p);m.userData.staticProp=true;root.add(m);if(solid){const [x,z]=airportWorld(p[0],p[2]);world.colliders.push({id:name,x,z,yaw,w:size[0],d:size[2],minY:SEA_LEVEL+p[1]-size[1]/2-.2,height:size[1]+.2});}return m;};
 const sign=(text,x,z,width=8,y=4,color=0x2f6f7a,turn=0)=>{const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160;const c=canvas.getContext('2d');c.fillStyle='#'+color.toString(16).padStart(6,'0');c.fillRect(0,0,1024,160);c.fillStyle='#fff6e0';c.font='bold 46px sans-serif';c.textAlign='center';c.fillText(text,512,98,995);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(width,1.2),new THREE.MeshBasicMaterial({map:t}));m.name=text+' sign';m.position.set(x,y,z);m.rotation.y=turn;root.add(m);
  // Read the right way round from behind as well: a second face, not the mirror of the first.
  const back=new THREE.Mesh(m.geometry,m.material);back.name=text+' sign back';back.rotation.y=Math.PI;back.position.z=-.01;m.add(back);return m;};
 const anchor=(x,z,label,kind,title,text,y=ground(x,z)+1)=>{const p=airportWorld(x,z),a=new THREE.Object3D();a.position.set(p[0],SEA_LEVEL+y,p[1]);world.group.add(a);register(a,label,()=>onAction(kind,title,typeof text==='function'?text():text));return a;};
 /** A bench and its seat. `facing` 1 looks toward -v (the runway), -1 toward +v (the sea). */
 const bench=(id,x,z,facing,title,text,level)=>{
  const floor=level??Math.max(...[-.9,.9].map(dx=>tropicHeight(x+dx,z)));
  const frontZ=z-1.1*facing,frontFloor=level??tropicHeight(x,frontZ);
  box('Island bench seat',[2.2,.12,.6],[x,floor+.46,z],0x9a6b45);box('Island bench back',[2.2,.5,.1],[x,floor+.75,z+.3*facing],0x9a6b45);
  for(const dx of [-.9,.9]){
   const toe=level??tropicHeight(x+dx,z),h=floor+.42-toe;
   box('Island bench leg',[.12,h,.5],[x+dx,toe+h/2,z],0x6a4a32);
  }
  const p=airportWorld(x,z),s=airportWorld(x,frontZ),seat=anchor(x,frontZ,'Sit on the bench','seat',title,text,frontFloor+1);
  const surfaceY=SEA_LEVEL+floor+.52;
  seat.userData.seat=benchSeat({id,position:[p[0],SEA_LEVEL+floor,p[1]],stand:[s[0],SEA_LEVEL+frontFloor,s[1]],surfaceY,eyeY:surfaceY+.72,yaw:yaw+(facing>0?0:Math.PI),pitch:0},{length:2.2,front:.3});
  world.colliders.push({id:'Island bench',x:p[0],z:p[1],yaw,w:2.2,d:.6,minY:SEA_LEVEL+floor-.12,height:.67});
 };
 // Public trail furniture is its own family, never airport waiting-room stock.
 const trailBench=(kind,id,x,z,title,text,level,variant=0)=>{
  const spec=KITANO_BENCHES[kind];
  const floor=level??Math.max(tropicHeight(x,z),...[-spec.support,spec.support].flatMap(dx=>[-.17,.17].map(dz=>tropicHeight(x+dx,z+dz))));
  const getFloor=(u,v)=>level??tropicHeight(u,v);
  const frontZ=z+1.1,frontFloor=getFloor(x,frontZ);
  const model=buildKitanoBench(kind,{variant,groundAt:(dx,dz)=>getFloor(x-dx,z-dz)-floor});
  model.name=id+' furniture';model.position.set(x,floor,z);model.rotation.y=Math.PI;root.add(model);
  const at=(u,v,h)=>{const [cx,cz]=airportWorld(u,v);return [cx,SEA_LEVEL+h,cz];};
  const seat=anchor(x,frontZ,'Sit on the bench','seat',title,text,frontFloor+1);
  const surfaceY=SEA_LEVEL+floor+spec.height;
  const places=[.36,-.36].map(offset=>({position:at(x+offset,z,floor),stand:at(x+offset,frontZ,getFloor(x+offset,frontZ))}));
  seat.userData.seat=benchSeat({id,position:at(x,z,floor),stand:at(x,frontZ,frontFloor),surfaceY,eyeY:surfaceY+.72,yaw:yaw+Math.PI,pitch:0},{length:spec.length,front:spec.front,places});
  const [cx,cz]=airportWorld(x,z+(spec.front-spec.back)/2);
  world.colliders.push({id:id+' furniture',x:cx,z:cz,yaw,w:spec.length,d:spec.front+spec.back,minY:SEA_LEVEL+floor-.12,height:spec.top+.12});
 };
 // The plaza: one paved floor from check-in to the kiosks, at the height its walk record gives.
 const plazaY=AIRPORT_PUBLIC_FLOORS[0].y-SEA_LEVEL;
 paintKitanoSlab(box('Airport terminal plaza',[P.maxX-P.minX,.12,P.maxZ-P.minZ],[(P.minX+P.maxX)/2,plazaY-.06,(P.minZ+P.maxZ)/2],0xe7e1ce),'concrete');
 // One staffed counter is enough for the commuter service; both practical purchases stay.
 const STOCK={kind:'cans',palette:[0x6b4a2e,0xe9e2d2,0xb8352e,0x2f5f8a]};
 AIRPORT_SHOPS.forEach(shop=>{
  const c=KIOSK_COLOUR,x=shop.x,z=shop.z,b=plazaY;
  box(shop.title+' back wall',[6,2.8,.14],[x,b+1.4,z+1.73],c);
  for(const dx of [-2.93,2.93])box(shop.title+' side wall',[.14,2.8,2.8],[x+dx,b+1.4,z+.4],c);
  box(shop.title+' counter',[5.6,1,.6],[x,b+.5,z-.75],0xf4ecd8);box(shop.title+' counter top',[5.8,.06,.75],[x,b+1.03,z-.75],0x8a6a46);
  {const [cx,cz]=airportWorld(x,z+.45);world.colliders.push({id:shop.title+' kiosk',x:cx,z:cz,yaw,w:6,d:3,minY:SEA_LEVEL+b-.2,height:3.2});}
  piece(shop.title+' shelves',shelfGoods({w:5.2,rows:3,seed:1,...STOCK}),x,b+.9,z+1.45);
  piece(shop.title+' roof',corrugatedRoof({w:6.8,d:4,pitch:.12,color:KIOSK_ROOF,seed:0}),x,b+3.05,z+.3);
  piece(shop.title+' awning',stripedAwning({w:5.8,depth:1.1,drop:.5,stripes:[0xf4ecd8,c]}),x,b+2.6,z-1.1,Math.PI);
  sign(shop.title,x,z-1.12,5.4,b+2.05,0x2f6f7a,Math.PI);
  anchor(x,z-3.6,'Visit '+shop.title,'airport-shop',shop.title,shop,b+1);
 });
 // The departure lounge: a thatched shelter on the plaza's east end, facing the runway.
 const [lx,lz]=TROPIC_PLACES.lounge;
 for(const [dx,dz] of [[-4,-3],[4,-3],[-4,3],[4,3]]){piece('Lounge bamboo post',bambooPost(3.3,.11),lx+dx,plazaY,lz+dz);const [cx,cz]=airportWorld(lx+dx,lz+dz);world.colliders.push({id:'Lounge post',x:cx,z:cz,yaw,w:.3,d:.3,minY:SEA_LEVEL+plazaY-.2,height:3.6});}
 piece('Departure lounge thatch',thatchRoof({w:8.6,d:6.6,height:2.3,overhang:.6,seed:4}),lx,plazaY+3.15,lz);
 for(let i=0;i<4;i++)bench('airport-gate-a'+i,lx+(i%2?2.3:-2.3),lz+(i<2?-1.2:1.6),1,'Departure lounge','You sit in the shade of the thatch and watch the windsock over the runway. The commuter to Naha boards from Gate 1.',plazaY);
 AIRPORT_GATES.forEach(gate=>{sign(gate.title,lx,lz-3.4,4.2,plazaY+2.7,0x2f6f7a);anchor(lx,lz-1.4,'Read gate '+gate.id,'read','Gate '+gate.id,'All Naha commuter flights use this gate. Buy your ticket and check in at the counter before departure.',plazaY+1);});
 sign('KITANO-JIMA AIRPORT',(P.minX+P.maxX)/2-6,P.minZ+.3,14,plazaY+3.2,0x2f6f7a,Math.PI);
 box('Airport sign posts',[.2,3.2,.2],[(P.minX+P.maxX)/2-12.6,plazaY+1.6,P.minZ+.3],0x7a5a3c);box('Airport sign posts',[.2,3.2,.2],[(P.minX+P.maxX)/2+.6,plazaY+1.6,P.minZ+.3],0x7a5a3c);
 // The trail head: a timber gateway over the path, its board read from the plaza.
 {const gy=ground(-4.5,P.maxZ+1.2);sign('CORAL BAY ↓  ·  HINATA LOOKOUT ↗',-4.5,P.maxZ+1.2,6.4,gy+2.9,0x6a5a3a,Math.PI);for(const dx of [-3.4,3.4])box('Trail gateway post',[.22,3.6,.22],[-4.5+dx,gy+1.8,P.maxZ+1.2],0x7a5a3c,true);box('Trail gateway beam',[7.2,.22,.26],[-4.5,gy+3.62,P.maxZ+1.2],0x7a5a3c);}
 anchor(-4.5,P.maxZ-.6,'Read the island trail map','read','Kitano-jima trails','Follow the sand trail to Coral Bay and The Last Lantern. At the fork take the uphill path for Hinata lookout; keep going over the hill for Turtle Cove. For the ferry, return through this plaza to the pier.',plazaY+1);
 // A ferry arrival board and a fork marker have a job: orient arrivals without sending them through the cargo stacks.
 function routeBoard(u,v,angle,label,text,caption,floor=tropicHeight(u,v)){
  const tone=0x365742;
  if(label==='Read the landing board'){
   const t=kitanoLandingArt({outline:TROPIC_OUTLINE,trails:TROPIC_TRAILS,places:TROPIC_PLACES,landing:AIRPORT_JETTY.landing});
   const edge=new THREE.MeshStandardMaterial({color:0x435758,roughness:.86});
   // The map and the timber edge are faces of one solid board. No coplanar decals.
   const printed=new THREE.MeshStandardMaterial({map:t,color:0xffffff,roughness:.84});
   const back=new THREE.MeshStandardMaterial({color:0x799086,roughness:.86});
   const m=new THREE.Mesh(new THREE.BoxGeometry(3.8,1.3,.085),[edge,edge,edge,edge,printed,back]);
   m.name=caption+' sign';m.position.set(u,floor+1.65,v);m.rotation.y=angle;root.add(m);
   const [x,z]=airportWorld(u,v);
   world.colliders.push({id:'Landing trail map panel',x,z,yaw:yaw+angle,w:3.8,d:.085,minY:SEA_LEVEL+floor+1,height:1.3});
  }else sign(caption,u,v,3.8,floor+1.65,tone,angle);
  const c=Math.cos(angle),s=Math.sin(angle);
  for(const d of [-1.68,1.68])box('Kitano trail sign post',[.12,1.8,.12],[u+c*d,floor+.9,v-s*d],0x72583d,true);
  anchor(u+s*1.1,v+c*1.1,label,'read','Kitano-jima',text,floor+.95);
 }
 const b=KITANO_BOARD;
 routeBoard(b.u,b.v,b.angle,'Read the landing board',()=>kitanoLandingNotice(world.minutes??720),'KITANO-JIMA · ISLAND WALKS',b.level);
 routeBoard(-8.8,45.4,Math.PI/2,'Read the trail fork sign','Continue downhill between the palms to Coral Bay and The Last Lantern. Turn uphill for Hinata lookout and Turtle Cove. Return uphill to the terminal plaza for the ferry.','CORAL BAY  /  HINATA',tropicHeight(-8.8,45.4));
 // The airport fence, all the way across the island, so the runway is never somewhere you walk.
 const F=TROPIC_PLACES.fence;let east=38;while(east<118&&tropicHeight(east+1,F)>.3)east++;
 for(let u=-52;u<=east;u+=4){const y=ground(u,F);box('Airport perimeter post',[.09,1.3,.09],[u,y+.65,F],0x81918a);if(u+4<=east){const y2=ground(u+4,F),rail=box('Airport perimeter rail',[4.05,.07,.08],[u+2,(y+y2)/2+1,F],0x81918a);rail.rotation.z=Math.atan2(y2-y,4);}}
 // The Hinata lookout: a timber deck on the hilltop, one bench looking out to sea.
 const [ox,oz]=TROPIC_PLACES.lookout,look=AIRPORT_PUBLIC_FLOORS.find(f=>f.id==='kitano-lookout'),deckY=look.y-SEA_LEVEL;
 box('Hinata lookout deck',[look.maxX-look.minX,1.2,look.maxZ-look.minZ],[ox,deckY-.6,oz],0x9c7650);
 // The east/west trail passes through two real gaps; the rest of the edge has colliding rails.
 for(const [dx,dz,w,d] of [[0,2.85,6,.12],[0,-2.85,6,.12],...[-2.95,2.95].flatMap(x=>[-2.05,2.05].map(z=>[x,z,.12,1.6]))])
  {for(const h of [.46,.99])box('Lookout rail',[w,.12,d],[ox+dx,deckY+h,oz+dz],0x795b3e);
   const [x,z]=airportWorld(ox+dx,oz+dz);world.colliders.push({id:'Lookout guard',x,z,yaw,w,d,minY:SEA_LEVEL+deckY,height:1.04});
   for(const t of [-.5,.5])box('Lookout rail post',[.14,1.05,.14],[ox+dx+(w>d?w*t:0),deckY+.525,oz+dz+(d>w?d*t:0)],0x795b3e);}
 trailBench('lookout','kitano-lookout',ox,oz+1,'Hinata lookout','The jungle drops away below you. Beyond the palms of Coral Bay the strait is every shade of blue, and across it Minato lies along its quay.',deckY);
 anchor(ox,oz-1.5,'Look out from Hinata','read','Hinata lookout','From up here you can count the town: the harbour office, the red roofs of the shopping street and the green dome of Mount Aoba behind them. A frigatebird hangs over the runway. The ferry is a white dot halfway across.',deckY+1);
 // Coral Bay: a quiet public beach, with a place to sit whether or not you buy a drink.
 const [bx,bz]=TROPIC_PLACES.coralBay;
 trailBench('beach','kitano-coral-bay-0',bx-2,bz,'Coral Bay','Warm sand, palm shade and water so clear you can see the ripples on the bottom. The Last Lantern is at the head of the beach.');
 trailBench('beach','kitano-coral-bay-1',bx+2.6,bz+.4,'Coral Bay','Warm sand, palm shade and water so clear you can see the ripples on the bottom. The Last Lantern is at the head of the beach.',undefined,1);
 anchor(bx,bz-1.8,'Read the Coral Bay notice','read','Coral Bay','Swimming between the palms only. The reef beyond the turquoise is for looking at, not standing on. For the last ferry, check the board at the landing.');
 world.lastLantern=buildLastLantern({world,register,onAction});
 const [tx,tz]=TROPIC_PLACES.turtleCove;
 trailBench('cove','kitano-turtle-cove',tx-3,tz+1.5,'Turtle Cove','A quiet seat above the inlet, out of the way of the beach path.');
 anchor(tx,tz,'Look into Turtle Cove','read','Turtle Cove','This sheltered inlet is a quiet spot at the east end of the trail. Please leave the shoreline undisturbed.',tropicHeight(tx,tz)+1);
 // Tree trunks are solid where people walk.
 const {palms,trees,pandanus,bananas,rocks}=tropicalPlantings();
 if(TREE_REBUILD){
  for(const [list,family,variants] of [[palms,'palm',PALM_VARIANTS],[trees,'broadleaf',FOREST_VARIANTS],[pandanus,'pandanus',[{}]],[bananas,'banana',[{}]]])for(const t of list){
   const options=variants[(t.kind??0)%variants.length],b=treeBarkEnvelope(family,options,2.2/t.scale),yaw=family==='palm'?-t.lean:t.turn;
   const cx=(b.minX+b.maxX)/2*t.scale,cz=(b.minZ+b.maxZ)/2*t.scale,co=Math.cos(yaw),si=Math.sin(yaw),[x,z]=airportWorld(t.u+co*cx+si*cz,t.v-si*cx+co*cz);
   world.colliders.push({id:'Island '+family+' trunk',treeFamily:family,x,z,yaw:yaw+AIRPORT_ISLAND.yaw,w:(b.maxX-b.minX)*t.scale+.04,d:(b.maxZ-b.minZ)*t.scale+.04,minY:SEA_LEVEL+t.y-.03,height:Math.max(2.2,Math.min((options.height||3.6)*.55,4.5))*t.scale});
  }
  for(const t of rocks.filter(r=>r.hill)){const [x,z]=airportWorld(t.u,t.v);world.colliders.push({id:'Island hill rock',x,z,yaw:0,w:1.4*t.scale,d:1.4*t.scale,minY:SEA_LEVEL+t.y-.2,height:1.2});}
 }else for(const [list,w,h] of [[palms,.5,4],[trees,.75,4.5],[pandanus,1.2,2.5],[bananas,.35,2],[rocks.filter(r=>r.hill),1.4,1.2]])for(const t of list){const [x,z]=airportWorld(t.u,t.v);world.colliders.push({id:'Island tree trunk',x,z,yaw:0,w:w*t.scale,d:w*t.scale,minY:SEA_LEVEL+t.y-.2,height:h});}
}

/**
 * The airport district as it is read from across the strait (kitano-on-demand.js), in the same places and colours: the
 * plaza, the refreshments roof, the lounge's and the beach bar's thatch, and the
 * lookout's deck. No prompts, no colliders: nobody stands there before the real district is built.
 */
export function buildAirportDistrictFar(world){
 const root=world.airportIsland.group,far=new THREE.Group();far.name='Kitano-jima distant airport district';root.add(far);
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.9}));return mats.get(c);};
 const box=(size,p,c)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),mat(c));m.position.set(...p);far.add(m);return m;};
 const plazaY=AIRPORT_PUBLIC_FLOORS[0].y-SEA_LEVEL;
 box([P.maxX-P.minX,.12,P.maxZ-P.minZ],[(P.minX+P.maxX)/2,plazaY-.06,(P.minZ+P.maxZ)/2],0xe7dcc2);
 AIRPORT_SHOPS.forEach(shop=>{box([6,2.8,2.8],[shop.x,plazaY+1.4,shop.z+.4],KIOSK_COLOUR);box([6.8,.25,4],[shop.x,plazaY+3.05,shop.z+.3],KIOSK_ROOF);});
 const thatch=0xc8a868,[lx,lz]=TROPIC_PLACES.lounge;box([8.6,1.2,6.6],[lx,plazaY+3.4,lz],thatch);
 buildLastLanternFar(far);
 const [ox,oz]=TROPIC_PLACES.lookout,look=AIRPORT_PUBLIC_FLOORS.find(f=>f.id==='kitano-lookout');box([look.maxX-look.minX,1.2,look.maxZ-look.minZ],[ox,look.y-SEA_LEVEL-.6,oz],0x9c7650);
 return far;
}
