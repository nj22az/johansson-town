import * as THREE from '../../vendor/three.module.js';
import {assetURL} from '../assets.js';
import {SHIOSAKI_GATES,shoreZ} from './mainland-plan.js';
import {applyWorldUV} from '../render/world-uv.js';
import {signRaster,signLine} from '../render/sign-layout.js';
import {mergeGeometries} from '../../vendor/BufferGeometryUtils.js';

// Locally surveyed in metres, with z increasing from the water into town.
export const MAINLAND_PORT_PLAN=Object.freeze({
 shoreZ:-12,arrival:Object.freeze([0,0,-8]),publicHalfWidth:2,
 pier:Object.freeze({x:0,z:-18.5,width:6.4,length:13,top:0}),
 shelter:Object.freeze({x:-7.9,z:-5.5,width:6.9,depth:4.7}),
 fishHouse:Object.freeze({x:10.1,z:-5.5,width:12.4,depth:6.8}),
});
const PLAN=MAINLAND_PORT_PLAN;
const TOUR=Object.freeze({
 crossing:{id:'mainland-ferry-return',title:'Passenger ferry',text:'Ferry tickets and departures are handled at the mainland landing.'},
 board:{id:'mainland-harbour-board',title:'Harbour wayfinding',text:'Town and railway station: follow the lane inland. Fish landing: east of the pier, under the red roof. Ferry boarding: straight down the timber pier.'},
 ledger:{id:'mainland-fish-ledger',title:'Fish landing tally',text:'The crews weigh the catch here and record it by boat. The blue boxes keep it cold; the grey channels drain meltwater away from the public lane.'},
});
const rand=s=>()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
function texture(doc,name,w,h,paint,all){
 const canvas=doc?.createElement?.('canvas');if(!canvas)return null;
 canvas.width=w;canvas.height=h;const c=canvas.getContext?.('2d');if(!c)return null;
 paint(c,w,h);const t=new THREE.CanvasTexture(canvas);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;t.name=name;all.push(t);return t;
}
function materialSet(doc,all){
 const finishes={};
 for(const name of ['timber','lime','concrete','sandstone']){
  finishes[name]=texture(doc,'Mainland port • '+name,256,128,(c,w,h)=>{
   const r=rand(6379+name.length);c.fillStyle='#eee4d0';c.fillRect(0,0,w,h);
   for(let i=0;i<99;i++){
    const x=r()*w,y=r()*h;c.globalAlpha=.07+r()*.16;c.fillStyle=i%3===0?'#fff5dc':'#8c8170';
    if(name==='timber'){c.strokeStyle=c.fillStyle;c.lineWidth=.8+r()*2;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(w*.37,y-6+r()*12,w*.67,y-7+r()*14,w,y);c.stroke();}
    else{c.beginPath();c.ellipse(x,y,1+r()*(name==='lime'?30:12),1+r()*4,0,0,Math.PI*2);c.fill();}
   }
   c.globalAlpha=1;
  },all);
 }
 return finishes;
}
const B=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
const C=(a,b,h,n=10)=>new THREE.CylinderGeometry(a,b,h,n);
const Q=(a,b,n=10)=>new THREE.TorusGeometry(a,b,6,n);
const colour=(a,b,t)=>new THREE.Color(a).lerp(new THREE.Color(b),t);
function gable(w,yTop,zFront,zBack,roofRise){
 const p=[-w/2,yTop,zFront,0,yTop+roofRise,zFront,w/2,yTop,zFront,
 -w/2,yTop,zBack,w/2,yTop,zBack,0,yTop+roofRise,zBack];
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.computeVertexNormals();return g;
}

export const fetchQuayFront=()=>fetchPortModel('fish-landing');
export const fetchHarbourShells=()=>fetchPortModel('harbour-shells');
async function fetchPortModel(asset){
 const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const path=assetURL(`models/shiosaki/${asset}.glb?v=1`);
  const r=await fetch(path,{signal:controller.signal});
  if(!r.ok)throw Error('Shiosaki quay model HTTP '+r.status);
  return (await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',path).href)).scene;
 }finally{clearTimeout(timer);}
}
function disposeQuayFront(root){
 const materials=new Set(),textures=new Set(),geometries=new Set();
 root.traverse(o=>{
  if(!o.isMesh)return;
  geometries.add(o.geometry);
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   materials.add(mat);
   for(const v of Object.values(mat))if(v?.isTexture)textures.add(v);
  }
 });
 for(const g of geometries)g.dispose();
 for(const m of materials)m.dispose();
 for(const t of textures){t.dispose();t.source?.data?.close?.();}
}

export function buildMainlandPort({parent,colliders=[],register=()=>{},doc=globalThis.document,
 loadQuay=typeof globalThis.window?.fetch==='function'&&doc===globalThis.document?fetchQuayFront:null,
 loadShells=typeof globalThis.window?.fetch==='function'&&doc===globalThis.document?fetchHarbourShells:null,shadows=false}={}){
 const group=new THREE.Group();group.name='Mainland port · passenger and fish landing';parent?.add(group);
 const batches=new Map(),materials=new Set(),textures=[],anchors=[],ownedSolids=[],finishes=materialSet(doc,textures);
 const signs=[],lamps=[];
 const quayFallback=[],shellFallback=[];let quayModel=null,shellModel=null,removed=false,withinShell=false;
 const matrix=new THREE.Matrix4(),euler=new THREE.Euler(),quat=new THREE.Quaternion(),pos=new THREE.Vector3(),unit=new THREE.Vector3(1,1,1);
 function material(options){const m=new THREE.MeshStandardMaterial(options);materials.add(m);return m;}
 function mesh(name,g,m,x,y,z,rx=0,ry=0,rz=0){
  const o=new THREE.Mesh(g,m);o.name=name;o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.receiveShadow=true;group.add(o);return o;
 }
 function part(finish,g,x,y,z,c,rx=0,ry=0,rz=0){
  if(withinShell&&finish!=='quay-front')finish='harbour-shell';
  const plain=g.index?g.toNonIndexed():g;
  if(plain!==g)g.dispose();
  if(!plain.attributes.uv)plain.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(plain.attributes.position.count*2),2));
  pos.set(x,y,z);euler.set(rx,ry,rz);matrix.compose(pos,quat.setFromEuler(euler),unit);plain.applyMatrix4(matrix);
  const a=new Float32Array(plain.attributes.position.count*3),v=new THREE.Color(c);
  for(let i=0;i<a.length;i+=3){a[i]=v.r;a[i+1]=v.g;a[i+2]=v.b;}
  plain.setAttribute('color',new THREE.BufferAttribute(a,3));
  if(!batches.has(finish))batches.set(finish,[]);batches.get(finish).push(plain);
 }
 const box=(f,x,y,z,w,h,d,c)=>part(f,B(w,h,d),x,y,z,c);
 const post=(f,x,z,base,top,w,c)=>box(f,x,(base+top)/2,z,w,top-base,w,c);
 function beam(f,a,b,w,c){
  const [x,y,z]=a,[u,v,q]=b,d=new THREE.Vector3(u-x,v-y,q-z);
  if(d.lengthSq()<1e-8)return;
  quat.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());const ang=new THREE.Euler().setFromQuaternion(quat);
  part(f,C(w/2,w/2,d.length(),7),(x+u)/2,(y+v)/2,(z+q)/2,c,ang.x,ang.y,ang.z);
 }
 function solid(id,x,z,w,d,height,minY=-.02){const s={id:'Mainland port • '+id,x,z,w,d,yaw:0,height,minY};colliders.push(s);ownedSolids.push(s);return s;}
 function action(x,y,z,label,data){
  const o=new THREE.Object3D();o.name=label;o.position.set(x,y,z);o.userData.reach=1.85;o.userData.sameLevel=true;
  group.add(o);anchors.push(o);register(o,label,data);return o;
 }
 function sign({name,x,y,z,w,h,fill='#143b46',headline,sub='',stripe='#d4a961',normalZ=-1,reverseFace=false,quayBack=false}){
  if(!reverseFace)box(quayBack?'quay-front':'timber',x,y,z,w+.14,h+.12,.095,0x513b2b);
  const {width,height}=signRaster(w,h);
  const t=texture(doc,name,width,height,(c,W,H)=>{
   c.fillStyle=fill;c.fillRect(0,0,W,H);c.strokeStyle=stripe;c.lineWidth=4;c.strokeRect(10,11,W-20,H-22);
   const compact=w/h<1.6;
   c.textBaseline='middle';c.textAlign='center';
   signLine(c,headline,W/2,sub?H*.37:H/2,W-34,compact?48:68,'system-ui, sans-serif','#fff3d4');
   if(sub)signLine(c,sub,W/2,H*.71,W-34,29,'system-ui, sans-serif','#eeddad');
  },textures);
  const m=material({color:t?0xffffff:0x17424a,map:t,roughness:.88,emissive:0xffe6a3,emissiveIntensity:0,emissiveMap:t??null});
  const o=mesh(name,new THREE.PlaneGeometry(w,h),m,x,y,z+normalZ*.066,0,normalZ===-1?Math.PI:0);
  signs.push(o);return o;
 }
 function lamp(x,y,z){
  box('iron',x,y+.12,z,.37,.075,.22,0x413b32);box('iron',x,y-.13,z,.30,.05,.22,0x413b32);
  const m=material({color:0xe9cc9d,roughness:.9,emissive:0xffac55,emissiveIntensity:0});
  lamps.push(mesh('Protected warm ferry light',B(.25,.20,.16),m,x,y,z));
 }
 function roof(x,z,w,d,wallY,rise,quayFront=false){
  const half=d/2+.46,len=Math.hypot(half,rise),tilt=Math.atan2(rise,half);
  for(const s of [-1,1]){
   const rz=s*half/2,y=wallY+rise/2;
   part('terracotta',B(w+.95,.11,len),x,y,z+rz,0x9b563d,s*tilt,0,0);
   // Continuous cupped rows (not a field of separate tiny roof ornaments).
   for(let u=-w/2-.40,k=0;u<=w/2+.43;u+=.285,k++){
    const c=colour(0xa34b35,0xc97953,[.24,.59,.78,.44,.63][k%5]);
    part('terracotta',C(.081,.081,len+.096,7),x+u,y+.063,z+rz,c,Math.PI/2+s*tilt);
   }
   box(quayFront&&s===-1?'quay-front':'timber',x,wallY-.012,z+s*half,w+1,.13,.14,0x67503c);
  }
  part('terracotta',C(.116,.116,w+1.02,9),x,wallY+rise+.064,z,0xc1835e,0,0,Math.PI/2);
  part('lime',gable(d,wallY-.025,-w/2,w/2,rise),x,0,z,0xe6cc9f,0,Math.PI/2);
 }
 function tiedCrate(x,z,w,d,h,y=0,c=0x48827f){
  box('timber',x,y+h*.50,z,w*.98,h,d*.98,c);
  for(const zDir of [-1,1]){
   box('timber',x,y+h-.019,z+zDir*d*.505,w+.035,.075,.022,0x294e4d);
   box('timber',x,y+.06,z+zDir*d*.505,w+.045,.07,.022,0x294e4d);
   for(const u of [-.29,.29])box('timber',x+u*w,y+h*.52,z+zDir*d*.54,.045,h*.78,.023,0x6da599);
  }
 }
 const {pier:p,shelter:s,fishHouse:f}=PLAN;
 // Stone threshold and narrow dashed safety edge. The walking top at y=0 is part of the shared ground plan.
 box('concrete',0,-.17,-10.65,7.15,.338,2.7,0xcdc0a3);
 for(let i=0;i<42;i++){
  const z=-25+(i+.5)*13/42;
  box('timber',0,-.073,z,6.4,.146,.299,colour(0x877b65,0xaf9e80,(i*17%29)/28));
 }
 for(const x of [-2.7,0,2.7])box('timber',x,-.206,-18.48,.21,.23,13.07,0x6c5a43);
 // The two directions use opposite sides of the launch. One sliding leaf
 // per call position; the other remains latched even while loading.
 const gates=[],jamb=.80,gateMetal=material({color:0xe4ac4b,roughness:.65});
 function rail(x,a,b,id){
  for(const y of [.48,.93])box('timber',x,y,(a+b)/2,.085,.12,b-a,0x8e7a5d);
  solid(id,x,(a+b)/2,.23,b-a+.23,1.04);
 }
 const [inZ,outZ]=SHIOSAKI_GATES;
 for(const x of [-2.84,2.84]){
  const posts=x<0?[-24.5,-21.5,-18.5,-15.5,-12.52]:
   [-24.5,inZ-jamb,inZ+jamb,outZ-jamb,outZ+jamb,-15.5,-12.52];
  for(const z of posts){
   post('timber',x,z,-.96,-.146,.26,0x5c4a36);post('timber',x,z,-.146,1.03,.146,0x675a42);
   box('iron',x,.93,z,.23,.075,.23,0x4c4940);
  }
 }
 rail(-2.84,-24.5,-12.52,'Pier west rail');
 for(const [a,b] of [[-24.5,inZ-jamb],[inZ+jamb,outZ-jamb],[outZ+jamb,-12.52]])rail(2.84,a,b,'Pier east rail');
 for(const z of SHIOSAKI_GATES){
  const leaf=new THREE.Group();leaf.name='Sliding brow gate · '+(z===inZ?'arrivals':'departures');
  leaf.userData.dynamicProp=true;leaf.position.set(2.65,0,z);group.add(leaf);
  const bars=[];
  for(const y of [.48,.93])bars.push(B(.056,.06,1.66).translate(0,y,0));
  for(const d of [-.80,-.4,0,.4,.80])bars.push(B(.048,.45,.048).translate(0,.705,d));
  leaf.add(new THREE.Mesh(mergeGeometries(bars),gateMetal));bars.forEach(b=>b.dispose());
  for(const d of [-jamb,jamb])for(const y of [.48,.93])box('iron',2.73,y,z+d,.095,.087,.13,0x45473c);
  const barrier=solid(leaf.name,leaf.position.x,z,.072,1.66,1.02);barrier.moving=true;
  gates.push({z,leaf,barrier});
  // Anti-slip amber margins leading from the painted stop line to the opening.
  for(const side of [-1,1])box('iron',2.09,.004,z+side*.573,1.82,.008,.055,0xe3b44b);
  box('iron',1.18,.004,z,.065,.008,1.19,0xe3b44b);
 }
 function setBrow(localZ=null){
  for(const g of gates){
   const open=Number.isFinite(localZ)&&Math.abs(localZ-g.z)<.03;
   g.barrier.z=g.leaf.position.z=g.z-(open?1.65:0);
  }
 }
 for(const y of [.48,.93])box('timber',0,y,-24.76,5.75,.12,.085,0x8e7a5d);
 solid('Pier end rail',0,-24.76,5.86,.19,1.04);
 for(const x of [-3.02,3.02])for(const z of (x>0?[-23.44,-16.24]:[-22.8,-17.35])){
  part('iron',C(.13,.16,.28,10),x,.106,z,0x414c48);
  part('iron',C(.22,.15,.085,10),x,.246,z,0x414c48);
  part('iron',Q(.31,.097,12),x,-.135,z,0x3e4543,0,Math.PI/2); // hung alongside, below the walking surface
 }
 // Enamel water-level staff bolted to a pile, facing the boat channel.
 const staffZ=-15.59;
 post('timber',2.995,staffZ,-.95,.58,.17,0x645843);
 box('lime',3.092,-.198,staffZ,.015,1.43,.178,0xe6ddbd);
 for(let i=0;i<13;i++){
  const y=-.85+i*.1,major=i%5===0;
  box('iron',3.102,y,staffZ+(major?0:.029),.008,.016,major?.173:.113,0x344c47);
 }
 // The quay face follows the actual shore profile, not a row of floating
 // blocks at z = -12. The thin coping is entirely seaward of the walk surface.
 for(const side of [-1,1]){
  const ends=Array.from({length:27},(_,i)=>side*(3.28+21.08*i/26));
  for(let i=1;i<ends.length;i++){
   const x0=ends[i-1],x1=ends[i],x=(x0+x1)/2;
   const z0=shoreZ(x0),z1=shoreZ(x1),z=(z0+z1)/2;
   const turn=-Math.atan2(z1-z0,x1-x0)+(side<0?Math.PI:0);
   const length=Math.hypot(x1-x0,z1-z0);
   part('sandstone',B(length-.010,.65,.16),x,-.456,z-.078,0x928779,0,turn,0);
   for(let j=0;j<2;j++){
    const t=((i+7*j)*13%23)/22;
    part('sandstone',B(length-.043,.224,.258),x,-.446+j*.238,z-.151,
     colour(j===0?0x777e70:0xa99c80,j===0?0xa2a089:0xc3b89e,t),0,turn,0);
   }
   part('sandstone',B(length-.012,.079,.304),x,-.079,z-.185,0xbeb393,0,turn,0);
  }
 }
 // Passenger waiting shelter: street-facing opening and genuine seating height.
 const x=s.x,z=s.z;
 box('concrete',x,-.085,z,7.25,.182,5.02,0xc8b48e);
 withinShell=true;
 roof(x,z,s.width,s.depth,2.8,.87);
 for(const u of [x-3.18,x+3.18])for(const v of [z-2.03,z+2.03]){
  post('timber',u,v,0,2.83,.21,0x69543e);solid('Shelter column',u,v,.24,.24,2.82);
 }
 box('lime',x,1.24,z-2.07,6.43,2.48,.21,0xe3cda6);solid('Shelter windbreak',x,z-2.07,6.44,.22,2.47);
 for(const u of [x-2.10,x+.78]){
  box('timber',u,.447,z-1.42,2.33,.092,.48,0xa48460);
  box('timber',u,.78,z-1.62,2.35,.20,.09,0x85694d);
  for(const a of [-.93,.93])box('timber',u+a,.218,z-1.42,.12,.43,.39,0x604e36);
  solid('Passenger bench',u,z-1.42,2.34,.50,.92);
 }
 box('timber',x,2.52,z+2.03,6.51,.24,.26,0x6a543f);
 withinShell=false;
 sign({name:'Passenger Landing',x,y:2.33,z:z+2.21,w:3.58,h:.58,headline:'フェリーのりば',sub:'PASSENGER LANDING',normalZ:1});
 sign({name:'Pier-facing shelter sign',x,y:1.75,z:z-2.20,w:2.86,h:.53,headline:'待合所',sub:'WAITING SHELTER'});
 lamp(x-2.8,2.6,z+2.21);lamp(x+2.8,2.6,z+2.21);
 sign({name:'Board · Harbour wayfinding',x:-3.52,y:1.55,z:-7.1,w:1.88,h:.77,headline:'↑ 駅　待合所 →',sub:'↑ STATION    SHELTER →'});
 sign({name:'Board · Minato boarding',x:-3.52,y:1.55,z:-7.1,w:1.88,h:.77,headline:'↗ 港行き',sub:'↗ MINATO  •  BOARD AT PIER',normalZ:1,reverseFace:true});
 for(const q of [-4.18,-2.86])post('timber',q,-7.10,0,1.105,.105,0x70553e);
 solid('Harbour guide posts',-3.52,-7.10,2.02,.22,1.93);
 action(-3.67,1.05,-8.04,'Read the harbour guide',TOUR.board);
 action(0,1.05,-10.31,'Check mainland ferry departures',TOUR.crossing);
 // A roofed workhouse beside the water. Three working bays: rinse, weigh and stack.
 const a=f.x,b=f.z;
 box('concrete',a,-.093,b,f.width+.35,.2,f.depth+.28,0xb9b4a1);
 withinShell=true;
 roof(a,b,f.width,f.depth,3.14,1.01,true);
 withinShell=false;
 box('lime',a,1.43,b+3.21,f.width,.287*10,.20,0xd7c8a9);solid('Fish house back wall',a,b+3.21,f.width,.22,2.87);
 // Actual rear bearing line: pilasters carry a header below the overhang.
 // Timber louvres fill the ventilation opening without sealing the wet work bay.
 for(const u of [a-5.8,a-2.95,a,a+2.95,a+5.8])
  box('lime',u,1.545,b+3.095,.175,3.09,.11,0xcbbb9e);
 box('timber',a,3.164,b+3.105,f.width-.16,.152,.173,0x65533d);
 for(const py of [2.923,2.992,3.061])
  part('timber',B(f.width-.18,.051,.121),a,py,b+3.178,0x826b50,-.34,0,0);

 for(const u of [a-5.94,a+5.94]){
  box('lime',u,.47,b,.17,.94,6.48,0xd6c6a9);solid('Fish house side wall',u,b,.22,6.50,.95);
 }
 for(const u of [a-5.94,a-1.96,a+1.96,a+5.94]){
  post('quay-front',u,b-3.17,0,3.16,.22,0x6e5542);
  solid('Fish house column',u,b-3.17,.23,.24,3.1);
  box('harbour-shell',u,2.84,b+.12,.1,.10,6.26,0x775d42);
 }
 for(const z0 of [b-1.88,b+.92]){
  box('iron',a,.012,z0,10.87,.014,.078,0x53605a);
  for(let i=0;i<32;i++)box('concrete',a-5.2+i*.333,.021,z0,.05,.012,.093,0xb1a78f);
 }
 box('quay-front',a,2.90,b-3.17,12.18,.25,.27,0x775d42);
 sign({name:'Fisheries landing sign',x:a,y:2.73,z:b-3.29,w:3.70,h:.58,fill:'#3c544e',quayBack:true,headline:'水揚げ場',sub:'FISH LANDING'});
 // Work table: drainage gap and braced legs. The tally can be read from its clear west side.
 const tx=a-1.92,tz=b+.27;
 for(const u of [-.96,.96])for(const v of [-.37,.37])post('timber',tx+u,tz+v,.012,.96,.095,0x5d513f);
 for(const v of [-.31,.31])box('timber',tx,.36,tz+v,2.14,.095,.073,0x5d513f);
 box('timber',tx,.945,tz,2.42,.09,.96,0xab8760);
 box('iron',tx-.41,1.016,tz-.04,.57,.047,.45,0xa6afa6);
 box('iron',tx-.41,1.074,tz+.12,.30,.082,.117,0x586967);
 box('lime',tx+.65,1.00,tz+.04,.29,.023,.34,0xe8dcb9);
 for(let i=0;i<7;i++)box('iron',tx+.65,1.013,tz-.08+i*.035,.21,.004,.006,0x6a7590);
 solid('Weighing and tally table',tx,tz,2.44,.98,.995);
 action(tx-1.75,1.05,tz,'Read the fish landing tally',TOUR.ledger);
 for(const [u,v,h] of [[a+2.05,b+1.98,.43],[a+3.22,b+1.98,.56],[a+4.35,b+1.98,.43]]){
  tiedCrate(u,v,.91,.64,h,0);
  if(u!==a+4.35)tiedCrate(u,v,.86,.61,.41,h,0x589081);
  solid('Stacked insulated fish boxes',u,v,.94,.67,h+(u!==a+4.35?.41:0));
 }
 // Rope is sized for a small fishing vessel and kept on a rack above the damp floor.
 const rackX=a+3.45,rackZ=b+2.92;
 box('timber',rackX,1.33,rackZ,4.14,.20,.12,0x61563f);
 for(let j=0;j<3;j++){
  const u=rackX-1.25+j*1.12,r=.29+j*.035;
  box('iron',u,1.4,rackZ-.13,.15,.18,.23,0x484e43);
  for(let i=0;i<4;i++)part('rope',Q(r+i*.013,.029,17),u,1.05+i*.021,rackZ-.17-i*.036,colour(0x897249,0xc6aa72,i/4),0,0,-.09);
 }
 // Concrete wash point and hose on the east jamb (away from passengers and the walk).
 box('concrete',a+5.18,.40,b-.94,.88,.79,.68,0x9c9b82);
 box('iron',a+5.18,.825,b-.94,.78,.10,.55,0x9aa9a0);
 beam('iron',[a+5.27,.85,b-.72],[a+5.27,1.08,b-.72],.046,0x495c58);
 beam('iron',[a+5.27,1.08,b-.72],[a+5.27,1.08,b-.90],.046,0x495c58);
 part('rope',Q(.275,.034,22),a+5.66,1.01,b-.91,0x5f7060,0,Math.PI/2);
 solid('Wash point',a+5.18,b-.94,.91,.76,1.09);
 lamp(a-3.8,2.65,b-3.27);lamp(a+3.8,2.65,b-3.27);
 // The small wooden dory is hauled onto braced rollers for repairs. Its hull
 // has a shallow keel, separate clinker strakes, and real working thwarts.
 const dockX=20.15,dockZ=-6.45,stations=[[-2.16,.10,.53],[-1.60,.52,.62],[-.73,.79,.48],[.2,.82,.39],[1.2,.68,.39],[1.91,.54,.43]];
 function hullBand(lo,hi){
  const vertices=[];
  const point=([z,w,y],f,side)=>[side*w*(.36+.64*f),y-.32+.32*f+(f===0?.025:0),z];
  for(const side of [-1,1])for(let i=1;i<stations.length;i++){
   const j=stations[i-1],k=stations[i],a=point(j,lo,side),b=point(j,hi,side),c=point(k,hi,side),d=point(k,lo,side);
   if(side===-1)vertices.push(...a,...c,...b,...a,...d,...c);else vertices.push(...a,...b,...c,...a,...c,...d);
  }
  const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));geo.computeVertexNormals();return geo;
 }
 for(let i=0;i<5;i++){
  const g=hullBand(i*.198,(i+1)*.201);
  // Two sides of the timber are visible from the dock and over the gunwale.
  const inside=g.clone();const p=inside.attributes.position;
  for(let j=0;j<p.count;j+=3){const q=new THREE.Vector3().fromBufferAttribute(p,j+1);p.setXYZ(j+1,p.getX(j+2),p.getY(j+2),p.getZ(j+2));p.setXYZ(j+2,q.x,q.y,q.z);}
  inside.computeVertexNormals();
  const paint=colour(0x437d74,0x71a497,i/5);
  part('limed paint',g,dockX,0,dockZ,paint);part('limed paint',inside,dockX,0,dockZ,0xbe9c74);
 }
 for(const side of [-1,1])for(let i=1;i<stations.length;i++){
  const [z,w,y]=stations[i-1],[Z,W,Y]=stations[i];
  beam('timber',[dockX+side*w,y,dockZ+z],[dockX+side*W,Y,dockZ+Z],.073,0x654e35);
 }
 // Close the bow stem and transom. Both are solid timbers, not open holes in the hull.
 for(const [z,w,y,front] of [[...stations[0],true],[...stations.at(-1),false]]){
  const put=(name,side,tint,dz)=>{
   const p=[-w*.36,y-.295,z+dz,w*.36,y-.295,z+dz,w,y,z,-w,y,z],g=new THREE.BufferGeometry();
   g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setIndex(side?[0,2,1,0,3,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
   part(name,g,dockX,0,dockZ,tint);
  };
  put('limed paint',front,0x588f82,0);
  put('timber',!front,0xb58d62,front?.015:-.015);
 }
 box('timber',dockX,.112,dockZ+.15,.68,.052,2.9,0x987651);
 for(const [z,w,y] of [[-1.42,.84,.40],[-.55,1.43,.34],[.78,1.38,.33],[1.89,1.06,.40]])
  box('timber',dockX,y,dockZ+z,w,.071,z>1.8?.08:.35,0xc0a074);
 for(const z of [-1.12,1.14]){
  box('timber',dockX,.09,dockZ+z,2.1,.18,.27,0x70553e);
  for(const x of [-.50,.50])box('timber',dockX+x,.215,dockZ+z,.34,.264,.19,0x947651);
 }
 solid('Dory on maintenance rollers',dockX,dockZ-.14,2.18,4.27,.68);
 // Yellow edge on the working side of the road, flush with the ground, not a blocking barrier.
 for(let i=0;i<8;i++)box('concrete',3.31,.021,-11.53+i*1.14,.06,.008,.70,0xb7a371);

 for(const [finish,parts] of batches){
  const g=mergeGeometries(parts,false);for(const q of parts)q.dispose();
  const m=material({vertexColors:true,map:finishes[finish==='quay-front'?'timber':finish]??null,roughness:.92});
  if(m.map&&['lime','concrete','sandstone'].includes(finish)){
   m.map.wrapS=m.map.wrapT=THREE.RepeatWrapping;
   applyWorldUV(m,finish==='sandstone'?1.31:1.75);
  }
  const o=mesh('Port surfaces · '+finish,g,m,0,0,0);
  o.castShadow=!['concrete','sandstone'].includes(finish);
  if(finish==='quay-front')quayFallback.push(o);
  if(finish==='harbour-shell')shellFallback.push(o);
 }
 // Independent visual swaps: either file may fail, and procedural geometry
 // retains identical collision, light fittings, timetable and interaction points.
 function installPortAsset(load,shell){
  return load?Promise.resolve().then(load).then(model=>{
  if(!model?.isObject3D)return false;
  let meshes=0;
  model.traverse(o=>{
   if(!o.isMesh)return;
   meshes++;
   o.castShadow=shadows;o.receiveShadow=true;
   for(const mat of Array.isArray(o.material)?o.material:[o.material]){
    mat.userData.keepPhysical=true;mat.userData.keepPhysicalStrict=true;
    if(mat.map)mat.map.anisotropy=4;
   }
  });
  const aabb=new THREE.Box3().setFromObject(model);
  const invalid=shell?
   aabb.min.x< -12.3||aabb.min.x> -11||aabb.max.x>17.5||aabb.max.x<16||aabb.min.z< -10||aabb.max.z> -1||aabb.min.y<-.12||aabb.max.y<4.7||aabb.max.y>5.9:
   aabb.min.x<3||aabb.max.x>17.5||aabb.min.z< -10||aabb.max.z> -7.5||aabb.min.y<-.12||aabb.max.y>3.7;
  if(removed||!meshes||aabb.isEmpty()||invalid){
   disposeQuayFront(model);return false;
  }
  model.name=shell?'Shiosaki · Blender pavilion and auction hall':'Shiosaki · Blender fish landing frontage';
  group.add(model);if(shell)shellModel=model;else quayModel=model;
  for(const o of shell?shellFallback:quayFallback)o.visible=false;
  return true;
 }).catch(()=>false):Promise.resolve(false);
 }
 const quayReady=installPortAsset(loadQuay,false),shellsReady=installPortAsset(loadShells,true);
 const update=(minutes)=>{
  if(!Number.isFinite(minutes))return;
  const h=((minutes%1440)+1440)%1440/60;
  const light=Math.max(THREE.MathUtils.smoothstep(h,17.4,19.1),1-THREE.MathUtils.smoothstep(h,5.0,6.7));
  for(const o of lamps)o.material.emissiveIntensity=light*.92;
  for(const o of signs)o.material.emissiveIntensity=light*.12;
 };
 const dispose=()=>{
  removed=true;
  if(shellModel){shellModel.removeFromParent();disposeQuayFront(shellModel);shellModel=null;}
  if(quayModel){quayModel.removeFromParent();disposeQuayFront(quayModel);quayModel=null;}
  group.removeFromParent();group.traverse(n=>{if(n.isMesh)n.geometry.dispose();});
  for(const m of materials)m.dispose();for(const t of textures)t.dispose();
  for(const s of ownedSolids){const i=colliders.indexOf(s);if(i>=0)colliders.splice(i,1);}
 };
 return {group,quayReady,shellsReady,update,setBrow,dispose,anchors,solids:ownedSolids,
  surfaceAt:(x,z)=>Math.abs(x-p.x)<=p.width/2&&Math.abs(z-p.z)<=p.length/2?p.top:null};
}
