import {FURNITURE_HEIGHTS} from '../furniture-standards.js';
import * as THREE from '../../../vendor/three.module.js';
import {createVendingMachine,VENDING_MACHINE} from '../vending.js';
import {beerOnSale} from '../../commerce/vending-catalogue.js';
import {japaneseSign} from '../okinawa/signs.js';
import {buildAvatar} from '../../avatars/build.js';
import {createAvatarAnimator} from '../../avatars/animate.js';
import {recipeFor} from '../../avatars/cast.js';
import {GANAHA,ganahaAtWindow} from '../../people/ganaha.js';
import {FERRY_FARE} from '../../island/services.js';
import {FERRY_TIMETABLE} from '../ferry-timetable.js';
import {serviceTime} from '../../people/commuter-schedule.js';
import {PORT_HALL_FINISH,paintHallFloor,paintHallPlywood,finishPortHall} from './port-hall-finish.js';
import {PORT_HALL_PLAN,portHallColliders,portHallSeats} from './port-hall-plan.js';

/**
 * The waiting hall of the Minato Port Building (port-building.js, docs/PORT-BUILDING-PLAN.md), revision W1: drawn in
 * CAD and rebuilt in Blender (the owner, 9 December 2026). The room you see is assets/models/port-hall/
 * minato-port-hall-w1.glb (tools/blender/build-port-hall-w1.py, from the CAD set in art/port-hall/cad/); this module
 * places what lives on it from the same measured plan (port-hall-plan.js): the seats, colliders, the live signs and
 * board, the glass, the fans, Ms Ganaha, the drinks machine and the wall clock's hands, which tell the town's time.
 * Until the model has loaded (and in the Node tests, which have no WebGL) a plain blockout of the plan stands in.
 *
 * One counter sells every way off the island: the shared passenger and car ferry to
 * Kitano-jima and the evening boat to Naha. Benches face the big windows onto the pier,
 * a departures board hangs over the counter, and the stairs go up to the Harbour
 * Office. Room contract: the door is on the +z wall, you enter facing -z (yaw 0).
 */
// open: the hall's hours, which its drinks machine's beer keeps (the terminal is open round the clock, town.js isOpen)
export const PORT_HALL=Object.freeze({w:PORT_HALL_PLAN.room.w,d:PORT_HALL_PLAN.room.d,h:PORT_HALL_PLAN.room.h,open:()=>true});
export const PORT_HALL_MODEL='models/port-hall/minato-port-hall-w1.glb';
const GOTHIC='"Hiragino Kaku Gothic ProN","Yu Gothic","Noto Sans CJK JP",system-ui,sans-serif';

function canvasTexture(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');if(ctx)draw(ctx,w,h);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t;
}

/** The wall clock's hands, on pivots at the dial's centre; the dial faces -z (into the hall), so a positive turn about
 *  z reads clockwise to someone looking at it. Returns setClock(minutes since midnight). */
export function portHallClock(parent,{x,y,z,radius}){
 const hands=new THREE.Group();hands.name='Wall clock hands';hands.position.set(x,y,z-.012);parent.add(hands);
 const ink=new THREE.MeshStandardMaterial({color:0x2b3436,roughness:.6});
 const hand=(name,length,width,depth,at)=>{const pivot=new THREE.Group();pivot.name=name;pivot.position.z=-at;hands.add(pivot);
  const m=new THREE.Mesh(new THREE.BoxGeometry(width,length+.04,depth),ink);m.position.y=length/2-.02;m.name=name+' blade';pivot.add(m);return pivot;};
 const hour=hand('Clock hour hand',radius*.52,.018,.004,0),minute=hand('Clock minute hand',radius*.78,.012,.004,.005);
 const cap=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.01,12),ink);cap.rotation.x=Math.PI/2;cap.position.z=-.01;hands.add(cap);
 return now=>{const m=((Number(now)||0)%1440+1440)%1440;minute.rotation.z=(m%60)/60*Math.PI*2;hour.rotation.z=(m/60%12)/12*Math.PI*2;};
}

const WEBGL=()=>typeof window!=='undefined'&&typeof document!=='undefined'&&typeof globalThis.WebGLRenderingContext!=='undefined';

/** Loads the Blender hall into `group` and retires the blockout; on failure the blockout stays. */
export async function loadPortHallModel(group,blockout,state){
 try{
  const [{GLTFLoader},{assetURL}]=await Promise.all([import('../../../vendor/GLTFLoader.js'),import('../../assets.js')]);
  const gltf=await new GLTFLoader().loadAsync(assetURL(PORT_HALL_MODEL));
  const bounds=new THREE.Box3().setFromObject(gltf.scene);
  if(bounds.isEmpty()||!bounds.min.toArray().concat(bounds.max.toArray()).every(Number.isFinite))throw Error('Invalid W1 hall bounds');
  gltf.scene.name='Port hall W1 / Blender from CAD PH-W1';
  gltf.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.userData.portHallW1=true;}});
  group.add(gltf.scene);group.remove(blockout);
  const geometries=new Set(),materials=new Set();
  blockout.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of[].concat(o.material||[])){materials.add(m);m.map?.dispose?.();}});
  for(const g of geometries)g.dispose();for(const m of materials)m.dispose();blockout.clear();
  Object.assign(state,{loaded:true,bounds:{min:bounds.min.toArray(),max:bounds.max.toArray()}});
  return true;
 }catch(error){state.error=String(error?.message||error);return false;}
}

export function buildPortHall({room,reg,collider=()=>{},action,naha=()=>{},upstairs=()=>{},loadModel=WEBGL()}){
 const PL=PORT_HALL_PLAN,C=PL.counter,ST=PL.stair,SE=PL.seating;
 const group=new THREE.Group();group.name='Minato Port Terminal waiting hall';room.add(group);
 const blockout=new THREE.Group();blockout.name='Port hall W1 blockout (until the Blender model loads)';group.add(blockout);
 const {w,d,h}=PORT_HALL,hw=w/2,hd=d/2;
 const mats=new Map(),mat=c=>{if(!mats.has(c))mats.set(c,new THREE.MeshStandardMaterial({color:c,roughness:.82}));return mats.get(c);};
 const box=(name,size,pos,c,{ry=0,parent=blockout}={})=>{const m=new THREE.Mesh(new THREE.BoxGeometry(...size),typeof c==='number'?mat(c):c);m.name=name;m.position.set(...pos);m.rotation.y=ry;m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;};
 // a box from room-frame bounds, into the blockout
 const span=(name,x0,x1,y0,y1,z0,z1,c)=>box(name,[x1-x0,y1-y0,z1-z0],[(x0+x1)/2,(y0+y1)/2,(z0+z1)/2],c);
 const panel=(name,pw,ph,pos,ry,draw,px=512,basic=false,parent=group)=>{const tex=canvasTexture(px,Math.round(px*ph/pw),draw);const m=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),basic?new THREE.MeshBasicMaterial({map:tex}):new THREE.MeshStandardMaterial({map:tex,roughness:.9}));m.name=name;m.position.set(...pos);m.rotation.y=ry;parent.add(m);return m;};
 const spot=(pos,label,fn)=>{const o=new THREE.Object3D();o.name=label;o.position.set(...pos);group.add(o);reg(o,label,fn,true);return o;};
 const F=PORT_HALL_FINISH;

 // ---- the blockout: the plan's main masses, plain, for the moment before the model arrives
 const floor=panel('Terrazzo floor',w,d,[0,.002,0],0,paintHallFloor,1024,false,blockout);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;
 span('Ceiling',-hw,hw,h,h+.04,-hd,hd,0xd8d2c4);
 span('Hall wall',-hw,hw,0,h,-hd-.08,-hd,F.wall);span('Hall wall',hw,hw+.08,0,h,-hd,hd,F.wall);
 span('Pier wall',-hw-.08,-hw,0,PL.pier.sill,-hd,hd,F.dado);span('Pier wall head',-hw-.08,-hw,PL.pier.head,h,-hd,hd,F.wall);
 const dx0=PL.doors.x-PL.doors.width/2,dx1=PL.doors.x+PL.doors.width/2;
 span('Door wall',-hw,dx0,0,h,hd,hd+.08,F.wall);span('Door wall',dx1,hw,0,h,hd,hd+.08,F.wall);span('Door head',dx0,dx1,PL.doors.height,h,hd,hd+.08,F.wall);
 for(const x of PL.frame.beams.x)span('Concrete beam',x-.15,x+.15,h-PL.frame.beams.depth,h,PL.frame.beams.fromZ,PL.frame.beams.toZ,F.concrete);
 span('Counter bulkhead',C.x0-.05,C.x1+.05,C.bulkhead.bottom,h,C.bulkhead.z0,C.bulkhead.z1,F.wall);
 span('Ticket counter',C.x0,C.x1,0,C.height-C.top,C.front-C.panel,C.front,0x7a5b40);
 span('Ticket counter top',C.x0-.05,C.x1+.05,C.height-C.top,C.height,C.back,C.front,0x6f5138);
 panel('Ticket counter plywood',C.x1-C.x0-.06,C.height-C.kick-C.top,[(C.x0+C.x1)/2,(C.height-C.top+C.kick)/2,C.front+.003],0,paintHallPlywood,1024,false,blockout);
 for(const p of PL.partitions)span('Back office partition',p.x-.05,p.x+.05,0,h,p.z0,p.z1,F.wall);
 const mid=C.windows[1],chairZ=C.clerkChairZ,seatH=FURNITURE_HEIGHTS.seat;
 span('Clerk chair seat',mid-.22,mid+.22,seatH-.06,seatH,chairZ-.21,chairZ+.21,0x2f4f5f);
 span('Clerk chair back',mid-.2,mid+.2,seatH+.05,seatH+.47,chairZ-.245,chairZ-.195,0x2f4f5f);
 for(const s of portHallSeats())span('Hall seat',s.x-.23,s.x+.23,SE.seatY-.03,SE.seatY+.03,s.z-.23,s.z+.23,s.row?F.olive:F.orange).position.set(s.x,SE.seatY,s.z);
 for(const row of SE.rows)for(const leg of SE.legsAt)for(const dx of [-.15,.15])span('Bench leg',row.x+dx-.018,row.x+dx+.018,0,SE.beamY,row.z+leg-.018,row.z+leg+.018,0xaab4ad);
 for(let i=0;i<ST.risers-1;i++){const z=ST.footZ-i*ST.going,y=(i+1)*ST.rise;span('Stair tread',ST.x0,ST.x1,y-.04,y,z-ST.going,z,0x8a6a4a);}

 // ---- what lives on the model: glass, the pier view, light
 const view=panel('View of the pier',PL.pier.bays[2][1]-PL.pier.bays[0][0],PL.pier.head-PL.pier.sill,[-hw-.17,(PL.pier.sill+PL.pier.head)/2,(PL.pier.bays[0][0]+PL.pier.bays[2][1])/2],Math.PI/2,(x,cw,ch)=>{
  // Sunlit Okinawan sky & horizon
  const sky=x.createLinearGradient(0,0,0,ch*.54);sky.addColorStop(0,'#6cb4de');sky.addColorStop(.7,'#b5dfee');sky.addColorStop(1,'#e6f2f0');x.fillStyle=sky;x.fillRect(0,0,cw,ch*.54);
  // Layered summer clouds
  x.fillStyle='rgba(252,250,244,0.92)';
  for(const [cx,cy,rx,ry] of [[.18,.2,.09,.045],[.25,.18,.07,.04],[.12,.22,.06,.032],[.68,.15,.11,.05],[.76,.17,.08,.04],[.6,.18,.065,.035]]){x.beginPath();x.ellipse(cx*cw,cy*ch,rx*cw,ry*ch,0,0,Math.PI*2);x.fill();}
  // Distant Kitano-jima silhouette & green headland
  x.fillStyle='#728d96';x.beginPath();x.moveTo(cw*.56,ch*.54);x.quadraticCurveTo(cw*.72,ch*.37,cw*.92,ch*.54);x.fill();
  x.fillStyle='#5c7b78';x.beginPath();x.moveTo(cw*.62,ch*.54);x.quadraticCurveTo(cw*.75,ch*.43,cw*.88,ch*.54);x.fill();
  // Turquoise strait with wave glints
  const sea=x.createLinearGradient(0,ch*.54,0,ch*.80);sea.addColorStop(0,'#1f9aa6');sea.addColorStop(.55,'#2eb8ba');sea.addColorStop(1,'#47cec2');x.fillStyle=sea;x.fillRect(0,ch*.54,cw,ch*.26);
  x.fillStyle='rgba(240,252,250,0.38)';
  for(let i=0;i<18;i++){const sx=((i*73)%92)/100*cw,sy=ch*(.57+(i%5)*.045);x.fillRect(sx,sy,cw*(.025+(i%3)*.015),ch*.007);}
  // Minato Maru moored at the outer pier: hull, boot-top, portholes, superstructure, bridge, funnel, mast
  x.fillStyle='#2a5864';x.fillRect(cw*.16,ch*.60,cw*.44,ch*.045);
  x.fillStyle='#f4f0e6';x.beginPath();x.moveTo(cw*.15,ch*.50);x.lineTo(cw*.61,ch*.50);x.lineTo(cw*.59,ch*.60);x.lineTo(cw*.17,ch*.60);x.closePath();x.fill();
  x.fillStyle='#3b6672';for(let p=0;p<7;p++){x.beginPath();x.arc(cw*(.21+p*.055),ch*.545,ch*.013,0,Math.PI*2);x.fill();}
  x.fillStyle='#f7f3ea';x.fillRect(cw*.28,ch*.40,cw*.20,ch*.10);
  x.fillStyle='#2e4c58';x.fillRect(cw*.30,ch*.425,cw*.16,ch*.038);
  x.fillStyle='#d8d2c4';x.fillRect(cw*.39,ch*.33,cw*.04,ch*.07);x.fillStyle='#c8392e';x.fillRect(cw*.39,ch*.345,cw*.04,ch*.022);
  x.strokeStyle='#4a5458';x.lineWidth=3;x.beginPath();x.moveTo(cw*.34,ch*.40);x.lineTo(cw*.34,ch*.29);x.stroke();
  // Concrete outer pier apron, yellow safety edge, and mooring bollards
  x.fillStyle='#d5cfc0';x.fillRect(0,ch*.78,cw,ch*.22);
  x.fillStyle='#b8b09e';x.fillRect(0,ch*.78,cw,ch*.02);
  x.fillStyle='#d4ad42';x.fillRect(0,ch*.805,cw,ch*.014);
  for(let b=.08;b<.96;b+=.19){x.fillStyle='#2b3436';x.fillRect(b*cw,ch*.735,cw*.022,ch*.065);x.fillStyle='#e8e3d5';x.fillRect(b*cw,ch*.745,cw*.022,ch*.014);}
 },1024,true);
 view.name='View of the pier';
 const glass=new THREE.MeshStandardMaterial({color:0xcfe4ea,roughness:.08,transparent:true,opacity:.12,depthWrite:false});
 for(const [z0,z1] of PL.pier.bays)box('Pier window glass',[.01,PL.pier.head-PL.pier.sill,z1-z0],[-hw-.09,(PL.pier.sill+PL.pier.head)/2,(z0+z1)/2],glass,{parent:group});
 box('Glass doors',[PL.doors.width-.1,PL.doors.height-.06,.02],[PL.doors.x,PL.doors.height/2,hd+.1],new THREE.MeshStandardMaterial({color:0xc8e1e8,roughness:.12,transparent:true,opacity:.24,depthWrite:false}),{parent:group});
 box('Counter screen',[C.x1-C.x0,C.screen.top-C.screen.bottom-.05,.012],[(C.x0+C.x1)/2,(C.screen.top+C.screen.bottom)/2,C.screen.z],new THREE.MeshStandardMaterial({color:0xd5e3da,roughness:.16,transparent:true,opacity:.2,depthWrite:false}),{parent:group});
 group.add(new THREE.HemisphereLight(0xf6f2e6,0x8a8478,1.65));
 const windowLight=new THREE.DirectionalLight(0xfff4df,1.25);windowLight.name='Soft light from the pier windows';windowLight.position.set(-4,2.6,1.5);group.add(windowLight);
 const lamp=new THREE.PointLight(0xfff2dc,.35,13,2);lamp.position.set(0,h-.4,0);group.add(lamp);
 const finish=finishPortHall({group,h,panel,plan:PL});
 const setClock=portHallClock(group,PL.clock);

 // ---- the ticket windows (one for each way off the island), their light-box signs and trays are the model's
 const cz=(C.front+C.back)/2,top=C.height,signY=(C.signBand.bottom+C.signBand.top)/2,face=C.screen.z+.014;
 collider(...portHallColliders()[0]);
 const windows=[
  {x:C.windows[0],title:'Cargo crossing',sub:'CARS WITH DRIVERS · ISLAND ERRANDS',go:()=>action('read','Cargo crossing','The same ferry carries passengers and occasional island deliveries. Drivers reverse their cars up its lowered ramp, stay aboard for the crossing, and drive off onto the cargo court. Some sailings carry no cars.')},
  {x:C.windows[1],title:'Kitano-jima ferry',sub:'KITANO-JIMA · '+(FERRY_FARE?'¥'+FERRY_FARE:'NO FARE THIS SEASON'),go:()=>action('airport-ferry')},
  {x:C.windows[2],title:'Evening boat to Naha',sub:'17:00–21:30 · WITH SUE',go:()=>naha()},
 ];
 for(const win of windows){
  panel('Counter window sign',1.9,.28,[win.x,signY,face],0,(x,cw,ch)=>{x.fillStyle='#e3d9c4';x.fillRect(0,0,cw,ch);x.fillStyle='#36463d';x.textAlign='center';x.textBaseline='middle';x.font=`700 ${ch*.38}px ${GOTHIC}`;x.fillText(japaneseSign(win.title)===win.title?win.title.toUpperCase():japaneseSign(win.title),cw/2,ch*.36);x.font=`600 ${ch*.18}px system-ui`;x.fillText(win.sub,cw/2,ch*.78);},512);
  win.spot=spot([win.x,1.25,C.front+.2],win.title==='Evening boat to Naha'?'Take the evening boat to Naha with Thuan':win.title==='Cargo crossing'?'Read about cargo crossings':'Buy a ticket: '+win.title,win.go);
 }
 // Ms Ganaha's place behind the middle window (people/ganaha.js): her chair, the ticket stock, the date stamp, the
 // telephone the izakaya rings and the parcel shelf are the model's. She is there from noon to 22:15.
 panel('Post counter plate',.72,.2,[mid,top+1.02,face],0,(x,cw,ch)=>{x.fillStyle='#c8102e';x.fillRect(0,0,cw,ch);x.fillStyle='#ffffff';x.textAlign='center';x.textBaseline='middle';
  x.font=`700 ${ch*.62}px ${GOTHIC}`;x.fillText('〒',cw*.12,ch*.5);x.font=`700 ${ch*.34}px system-ui`;x.fillText('POST & PARCELS',cw*.58,ch*.5);},512);
 const post=spot([mid-.5,1.25,C.front+.2],'Post and parcels',()=>action('read','Post and parcels · Port Terminal',GANAHA.post.text+(ganahaAtWindow(minutes)?'':' The window opens at noon.')));
 panel('Window closed plate',.72,.2,[mid,top+.32,face],0,(x,cw,ch)=>{x.fillStyle='#f6f1e2';x.fillRect(0,0,cw,ch);x.strokeStyle='#2b5a78';x.lineWidth=ch*.05;x.strokeRect(0,0,cw,ch);x.fillStyle='#2b3436';x.textAlign='center';x.textBaseline='middle';
  // Each line is fitted to the plate (never cut at its edges).
  const fit=(text,weight,size,y)=>{let px=size;do{x.font=`${weight} ${px}px system-ui`;}while(x.measureText(text).width>cw*.9&&--px>8);x.fillText(text,cw/2,y);};
  fit('WINDOW OPENS AT 12:00','700',ch*.34,ch*.34);fit('Morning tickets from the oiler at the gangway','600',ch*.22,ch*.72);},512);
 const closedPlate=group.getObjectByName('Window closed plate');
 // Offset slightly right of the glass speak grille so Ms Ganaha's face is unobstructed from the counter.
 const clerk=new THREE.Group();clerk.name='Ms Ganaha at the ticket window';clerk.position.set(mid+.26,0,chairZ);clerk.rotation.y=Math.PI;group.add(clerk);   // facing the window
 // Her face is painted on a canvas, so without a page (the room tests) the chair is empty.
 const ganaha=typeof document!=='undefined'&&document.createElement?buildAvatar(recipeFor(GANAHA.name),{shadows:false,faceSize:256}):null,ganahaMotion=ganaha&&createAvatarAnimator(ganaha);
 if(ganaha)clerk.add(ganaha.root);
 const talk=spot([mid+.45,1.25,C.front+.2],'Talk to Ms Ganaha',()=>action('ganaha',GANAHA.name,{buy:windows[1].go}));
 let time=0,minutes=720,vending=null;
 function tick(dt=0,now=720){
  time+=dt;minutes=now;finish.tick(time);setClock(now);const here=ganahaAtWindow(minutes);
  // the drinks machine's beer: the hall is open round the clock (town.js isOpen), so it keeps the night's 販売中止 hours
  // (vending-catalogue.js VENDING_BEER_HOURS: every alcohol machine's, indoors too)
  const beer=beerOnSale(minutes,{open:PORT_HALL.open(minutes)});if(vending&&vending.userData.beerSelling!==beer)vending.userData.beerOnSale(beer);
  clerk.visible=here;talk.visible=here;if(closedPlate)closedPlate.visible=!here;
  // Before noon her window sells nothing: the oiler sells the morning tickets at the gangway (people/ferry-crew.js).
  const hit=windows[1].spot.userData.hit;
  if(hit){hit.label=here?'Buy a ticket: Kitano-jima ferry':'Kitano-jima ferry: the window opens at 12:00';hit.fn=here?windows[1].go:()=>action('read','Kitano-jima ferry window','The window opens at noon. Until then the oiler sells tickets at the gangway on the outer pier, as each boat waits to sail.');}
  if(here)ganahaMotion?.update(dt,{speed:0,seated:true,seatHeight:FURNITURE_HEIGHTS.seat,pose:Math.floor(time/11)%4===3?'SitHold':'Sit',expression:'neutral'});
 }
 tick(0);

 // The departures board on the bulkhead: the town's actual services, cleanly spaced columns.
 const B=PL.departuresBoard;
 panel('Departures board',B.w,B.h,[B.x,B.y,C.bulkhead.z1+.014],0,(x,cw,ch)=>{
  x.fillStyle='#24342d';x.fillRect(0,0,cw,ch);x.strokeStyle='#c6bca7';x.lineWidth=ch*.045;x.strokeRect(0,0,cw,ch);x.fillStyle='#f0e9d8';x.textBaseline='middle';
  x.font=`700 ${ch*.15}px ${GOTHIC}`;x.textAlign='left';x.fillText(japaneseSign('Departures'),cw*.04,ch*.15);x.font=`600 ${ch*.1}px system-ui`;x.fillText('DEPARTURES',cw*.37,ch*.15);x.fillText('BERTH',cw*.73,ch*.15);
  x.strokeStyle='rgba(240,233,216,0.28)';x.lineWidth=2;x.beginPath();x.moveTo(cw*.03,ch*.23);x.lineTo(cw*.97,ch*.23);x.stroke();
  // The Minato Maru's sailings out of Minato (ferry-timetable.js), two to a row, then the Naha boat.
  const out=FERRY_TIMETABLE.filter(s=>s.from==='town'&&s.to==='airport').map(s=>serviceTime(s.departs));
  const shiosaki=FERRY_TIMETABLE.filter(s=>s.from==='town'&&s.to==='mainland').map(s=>serviceTime(s.departs)).join(' ');
  const rows=[[out.slice(0,2).join('  '),'KITANO-JIMA','Outer pier'],[out.slice(2).join('  '),'KITANO-JIMA','Cars & foot'],[shiosaki,'SHIOSAKI','Cars & foot'],['17:00','NAHA (evening)','Outer pier']];
  x.font=`600 ${ch*.095}px ui-monospace,monospace`;rows.forEach(([t,dest,where],i)=>{const y=ch*(.33+i*.155);x.fillStyle='#f6e6b8';x.fillText(t,cw*.04,y,cw*.30);x.fillStyle='#f0e9d8';x.fillText(dest,cw*.37,y,cw*.33);x.fillStyle='#c9d8cf';x.fillText(where,cw*.73,y,cw*.24);});
 },1024,true);
 spot([B.x,1.4,C.front+.55],'Read the departures board',()=>action('read','Ferry departures','The Minato Maru, the shared car and passenger ferry, crosses to Kitano-jima to her timetable and does not wait: out of Minato at 07:30, 08:45, 14:45 and 22:15, back from Kitano-jima at 08:08, 14:08, 21:38 and 22:45; her horn goes two minutes before she sails. Her Shiosaki car sailing leaves Minato at 10:10 and returns from the west linkspan at 11:40. The positioning trips run from Kitano at 09:32 and from Minato at 13:10. Buy a return passenger ticket at the airport-ferry window (Ms Ganaha, noon to 22:15; in the morning from the oiler at the gangway) and board from the outer pier. The evening boat to Naha opens at 17:00. Post and parcels are handled at the same window.'));

 // Two rows of five moulded seats facing the pier windows (the model draws them; the plan places them).
 for(const s of portHallSeats()){
  const seat=spot([s.x-.65,.9,s.z],'Sit in the ferry waiting hall',()=>action('seat','Ferry waiting hall','A seat by the pier windows while you wait for the boat.'));
  seat.userData.seat={id:'port-hall-'+s.row+'-'+s.i,position:[s.x,0,s.z],stand:[s.x-.85,0,s.z],surfaceY:SE.surfaceY,eyeY:1.18,yaw:Math.PI/2,pitch:0,front:.23};
 }
 for(const c of portHallColliders().slice(1))collider(...c);
 // The door wall: the map of the strait and Sakura's punch-card leaflets by the doors.
 const SM=PL.strait;
 panel('Map of the strait',SM.w,SM.h,[SM.x,SM.y,hd-.012],Math.PI,(x,cw,ch)=>{
  x.fillStyle='#bfe0e4';x.fillRect(0,0,cw,ch);x.strokeStyle='#6d7e7f';x.lineWidth=4;x.strokeRect(4,4,cw-8,ch-8);
  x.fillStyle='#e8dcb4';x.strokeStyle='#6b6450';x.lineWidth=3;
  x.beginPath();x.ellipse(cw*.28,ch*.55,cw*.14,ch*.2,-.3,0,7);x.fill();x.stroke();
  x.beginPath();x.ellipse(cw*.58,ch*.62,cw*.07,ch*.08,0,0,7);x.fill();x.stroke();
  x.fillRect(cw*.80,4,cw*.20-4,ch-8);x.strokeRect(cw*.80,4,cw*.20-4,ch-8);
  x.setLineDash([10,8]);x.strokeStyle='#c8392e';x.lineWidth=4;x.beginPath();x.moveTo(cw*.34,ch*.7);x.quadraticCurveTo(cw*.56,ch*.85,cw*.80,ch*.5);x.stroke();
  x.strokeStyle='#2b5a78';x.beginPath();x.moveTo(cw*.36,ch*.62);x.lineTo(cw*.52,ch*.62);x.stroke();x.setLineDash([]);
  // Compass rose (top-left)
  x.strokeStyle='#35494a';x.lineWidth=2.5;x.beginPath();x.arc(cw*.09,ch*.17,ch*.07,0,Math.PI*2);x.stroke();
  x.beginPath();x.moveTo(cw*.09,ch*.08);x.lineTo(cw*.09,ch*.26);x.stroke();
  x.fillStyle='#2b3436';x.font=`700 ${ch*.065}px system-ui`;x.textAlign='center';
  x.fillText('N',cw*.09,ch*.06);
  x.fillText('MINATO',cw*.28,ch*.56);x.fillText('KITANO-JIMA',cw*.58,ch*.78);
  x.fillText('MAINLAND',cw*.90,ch*.14,cw*.17);x.fillText('SHIOSAKI',cw*.90,ch*.52,cw*.17);
  x.fillText('THE STRAIT',cw*.46,ch*.11);
 },768);
 spot([SM.x,1.4,hd-.8],'Read the map of the strait',()=>action('read','Map of the strait','The Minato Maru uses the outer pier for Kitano-jima and Shiosaki. Shiosaki’s west linkspan takes vehicles; its passenger launch uses the older timber pier. Walk aboard with a return passenger ticket; working vehicles use the lowered bow ramp with their drivers. In the evening a separate boat goes to Naha. There is no road bridge to the airport.'));
 // Interactive pier window view: live countdown to the next ferry sailing
 spot([-hw+.75,1.35,0],'Look out at the ferry pier',()=>{
  const now=((minutes%1440)+1440)%1440;
  const next=FERRY_TIMETABLE.filter(s=>s.from==='town').sort((a,b)=>a.departs-b.departs).find(s=>s.departs>now);
  const msg=next
   ?`The Minato Maru lies alongside the outer pier in clear water. Next departure: ${serviceTime(next.departs)} to ${next.to==='mainland'?'Shiosaki':'Kitano-jima'} (${next.departs-now} min from now). Her horn sounds two minutes before casting off.`
   :'The outer pier is quiet for the night; the first morning Minato Maru crossing to Kitano-jima departs at 07:30.';
  action('read','Outer pier · Minato Maru',msg);
 });
 // Notice board on the east door wall: real printed notices + interactivity
 const NB=PL.noticeBoard;
 panel('Terminal notice board sheet',NB.x1-NB.x0-.06,NB.y1-NB.y0-.06,[(NB.x0+NB.x1)/2,(NB.y0+NB.y1)/2,hd-.032],Math.PI,(x,cw,ch)=>{
  x.fillStyle='#8c6b48';x.fillRect(0,0,cw,ch);
  const card=(rx,ry,rw,rh,hdr,col,lines)=>{
   x.fillStyle='#f6f0df';x.fillRect(rx*cw,ry*ch,rw*cw,rh*ch);
   x.fillStyle=col;x.fillRect(rx*cw,ry*ch,rw*cw,rh*ch*.22);
   x.fillStyle='#fff';x.font=`700 ${Math.round(ch*.055)}px system-ui`;x.textAlign='center';x.fillText(hdr,(rx+rw/2)*cw,(ry+rh*.15)*ch,rw*cw*.9);
   x.fillStyle='#2b302d';x.font=`600 ${Math.round(ch*.044)}px system-ui`;
   lines.forEach((l,i)=>x.fillText(l,(rx+rw/2)*cw,(ry+rh*(.38+i*.19))*ch,rw*cw*.88));
  };
  card(.05,.07,.42,.42,'FERRY HORN','#2b5a78',['2 min warning','before sailing','Board outer pier']);
  card(.53,.07,.42,.42,'TYPHOON','#a32c24',['Check radio','if wind > 15 m/s','Shelter: Town Hall']);
  card(.05,.54,.42,.40,'LOST ITEMS','#486652',['Ask Ms Ganaha','Noon – 22:15','or Police Box']);
  card(.53,.54,.42,.40,'NAHA BOAT','#3b4a68',['Evening sailing','17:00 – 21:30','Outer pier berth']);
 },512);
 spot([(NB.x0+NB.x1)/2,1.45,hd-.65],'Read the terminal notice board',()=>action('read','Port Terminal notice board','• Ferry horn: sounds two minutes before every Minato Maru departure.\n• Typhoon notice: crossings pause above 15 m/s sustained winds; shelter opens at Minato Town Hall.\n• Lost property: hand in or claim at Ms Ganaha’s window (12:00–22:15) or at the Police Box.\n• Evening boat to Naha: boards at the outer pier from 17:00.'));
 spot([PL.extinguisher.x,1.0,hd-.65],'Inspect the fire extinguisher',()=>action('read','Hall fire extinguisher','A red ABC dry-powder cylinder bolted beside the entrance doors. Its inspection tag is stamped by Minato Port Authority — next check due in October.'));
 spot([hw-.7,1.45,PL.poster.z],'Inspect the Kitano-jima travel poster',()=>action('read','Kitano-jima travel poster','“北野島へ · KITANO-JIMA” — a screen-printed island tourism poster showing the ferry crossing the turquoise strait toward the airport headland.'));
 const PS=PL.punchShelf;
 panel('Punch card notice',.55,.4,[PS.x,PS.h+.42,hd-.012],Math.PI,(x,cw,ch)=>{x.fillStyle='#f6e7c4';x.fillRect(0,0,cw,ch);x.fillStyle='#c8392e';x.fillRect(0,0,cw,ch*.28);x.fillStyle='#fff';x.font=`700 ${ch*.18}px system-ui`;x.textAlign='center';x.fillText('SAKURA',cw/2,ch*.18);x.fillStyle='#2b2b2b';x.font=`600 ${ch*.12}px system-ui`;x.fillText('FERRY PUNCH CARDS',cw/2,ch*.48);x.fillText('sold at Sakura',cw/2,ch*.68);x.fillText('honour box',cw/2,ch*.86);},256);
 spot([PS.x,1,PS.z-.5],'Look at the punch card shelf',()=>action('read','Ferry punch cards','Ferry punch cards are sold at Sakura. Sue keeps this shelf stocked with leaflets; the cards themselves are sold at Sakura, over the counter.'));
 // The stair up the east wall to the Harbour Office.
 panel('Harbour Office sign',.76,.20,[ST.x0-.05,2.08,-.85],-Math.PI/2,(x,cw,ch)=>{x.fillStyle='#3e463f';x.fillRect(0,0,cw,ch);x.strokeStyle='#c9be9e';x.lineWidth=4;x.strokeRect(4,4,cw-8,ch-8);x.fillStyle='#f3ecd8';x.font=`700 ${ch*.40}px system-ui`;x.textAlign='center';x.textBaseline='middle';x.fillText('HARBOUR OFFICE ↑',cw/2,ch/2,cw-28);},384);
 spot([ST.x0-.45,1.2,-.5],'Inspect the under-stair cupboard',()=>action('read','Under-stair storeroom','Locked. Spare life-jackets, mop buckets and timetable chalk live inside. The stairs to the Harbour Office start to your right, past the olive benches.'));
 spot([ST.x0-.35,1.2,ST.footZ-.75],'Go up to the Harbour Office',upstairs);
 // indoors on the hall's floor, so no concrete pad; its collider is its own footprint (it faces -x: its depth along x)
 const V=PL.vending;
 vending=createVendingMachine({pad:false});vending.position.set(V.x,0,V.z);vending.rotation.y=-Math.PI/2;group.add(vending);vending.userData.beerOnSale(beerOnSale(minutes,{open:PORT_HALL.open(minutes)}));collider(V.x,V.z,VENDING_MACHINE.size.depth+.04,VENDING_MACHINE.size.width+.04,1.9);
 spot([V.x-.65,1.1,V.z],'Buy a drink from the vending machine',()=>action('vending'));

 const model={loaded:false,error:null,pending:null};
 if(loadModel)model.pending=loadPortHallModel(group,blockout,model);
 return {bounds:{minX:-hw+.2,maxX:hw-.2,minZ:-hd+.2,maxZ:hd-.2},spawn:[0,0,hd-.7],exit:[0,1.1,hd-.04],yaw:0,portHall:true,tick,clerk,model,setClock};
}
