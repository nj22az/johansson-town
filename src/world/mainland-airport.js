import {mountCampusShell} from './shiosaki-campus.js';
import {terminalRoof} from './shiosaki-campus-mesh.js';
import * as THREE from '../../vendor/three.module.js';
import {buildPlane} from './airport-island.js';
import {SHIOSAKI_AIRPORT as A,SHIOSAKI_AIRPORT_COAST as COAST,mainlandAirportPose,SHIOSAKI_AIRPORT_DEPARTURES} from './shiosaki-airport-plan.js';
import {applyWorldUV} from '../render/world-uv.js';
import {signRaster,signLine} from '../render/sign-layout.js';
const EDGE={plaster:'#cdc9b7',concrete:'#a39d8b',dark:'#374b4b',enamel:'#4f7170',roof:'#75847b',
 grass:'#89916d',asphalt:'#686b66',mark:'#c8caba',yellow:'#d7aa4f',glass:'#617978',clay:'#9f5d47',wood:'#83644a'};

function surfaceTexture(kind){
 const n=128,rgba=new Uint8Array(n*n*4);
 const salt=(x,y)=>{let h=Math.imul(x+971*y+43,0x9e3779b1);h=Math.imul(h^h>>>15,0x85ebca6b);return ((h^h>>>13)>>>0)/4294967296;};
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const u=x/n*2*Math.PI,v=y/n*2*Math.PI,i=(y*n+x)*4;
  const wash=(Math.cos(u+v*2)+Math.sin(v+Math.cos(u*2)))*.5;
  const detail=kind==='wood'?6*Math.sin(v*18+Math.sin(u*2)):kind==='roof'?3*Math.sin(u*16):0;
  const wear=kind==='plaster'?-(.5+wash*.5)*11*(Math.cos(v)*.5+.5):wash*4;
  const p=234+detail+wear+(salt(x,y)-.5)*(kind==='asphalt'?25:11);
  rgba[i]=p;rgba[i+1]=p;rgba[i+2]=p-2;rgba[i+3]=255;
 }
 const t=new THREE.DataTexture(rgba,n,n);t.name='Shiosaki Airport '+kind+' finish';t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
 t.generateMipmaps=true;t.minFilter=THREE.LinearMipmapLinearFilter;t.magFilter=THREE.LinearFilter;t.needsUpdate=true;
 return t;
}

export function buildMainlandAirport({parent,colliders,register,shadows=false,doc=globalThis.document}){
 const g=new THREE.Group();g.name='Shiosaki Airport · mainland';parent.add(g);
 const materials={};
 for(const [k,c] of Object.entries(EDGE)){
  const use=['concrete','grass','asphalt','plaster','wood','roof'].includes(k);
  materials[k]=new THREE.MeshStandardMaterial({color:c,map:use?surfaceTexture(k):null,roughness:k==='glass'?.62:.93});
  if(use)applyWorldUV(materials[k],{grass:4.4,plaster:3.1,wood:1.55,asphalt:2.7,roof:1.8,concrete:2.3}[k]);
 }
 const mesh=(name,geo,key,x,y,z,cast=false)=>{
  const o=new THREE.Mesh(geo,materials[key]);o.name=name;o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=shadows&&cast;g.add(o);return o;
 };
 const box=(n,x,y,z,w,h,d,m,cast=false)=>mesh(n,new THREE.BoxGeometry(w,h,d),m,x,y,z,cast);
 const fixed=(n,x,y,z,w,h,d,m)=>{box(n,x,y,z,w,h,d,m,true);colliders.push({id:n,x,z,w,d,height:h,minY:y-h/2});};
 const path=(n,x,z,w,d,m,y=.008)=>box(n,x,y-.03,z,w,.09,d,m);

 // The neck meets the existing headland at x=47; no floating airfield or hard
 // invisible edge in the public route. Aircraft surfaces live past visible fences.
 const shape=new THREE.Shape();COAST.forEach(([x,z],i)=>i?shape.lineTo(x,-z):shape.moveTo(x,-z));shape.closePath();
 const land=new THREE.ShapeGeometry(shape);land.rotateX(-Math.PI/2);
 mesh('Mainland airfield peninsula',land,'grass',0,-.042,0);
 const p=[],i=[];
 COAST.forEach(([x,z],n)=>{p.push(x,-.042,z,x,-.89,z);const j=n*2,k=(j+2)%(COAST.length*2);i.push(j,k,k+1,j,k+1,j+1);});
 const shore=new THREE.BufferGeometry();shore.setAttribute('position',new THREE.Float32BufferAttribute(p,3));shore.setIndex(i);shore.computeVertexNormals();
 mesh('Shiosaki airfield seawall and rock edge',shore,'concrete',0,0,0);
 // Butt the approach and kerbs against the forecourt at x=72.
 path('Eastern access road from Shiosaki',56.625,A.accessZ,30.75,5.6,'asphalt',.018);
 // Gaps align with the hospital forecourt and police station service entrance.
 for(const z of [13.52,19.48])for(const [a,b] of [[41.9,52],[68,72]])
  path('Access road kerb',(a+b)/2,z,b-a,.17,'concrete',.042);
 path('Terminal public forecourt',99,21.2,54,17.4,'concrete',.016);
 path('Service apron behind fence',104,37.4,55,14.4,'asphalt',.012);
 const R=A.runway;
 path('Airside runway', (R.from+R.to)/2,R.z,R.to-R.from,R.width,'asphalt',.015);
 // Only pave the gap between the apron edge and runway threshold.
 const apronEast=104+55/2;
 path('Apron taxiway throat',(apronEast+R.from)/2,40.35,R.from-apronEast,8.5,'asphalt',.015);
 const guides=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.012,1),materials.mark,36);
 guides.name='Runway threshold and centreline markings';const mark=new THREE.Object3D();
 for(let j=0;j<36;j++){
  const edge=j<12,side=j<6?1:-1,k=j%6;
  mark.position.set(edge?(side>0?R.from+7:R.to-7):R.from+29+(j-12)*17,.035,edge?R.z+(k-2.5)*2.4:R.z);
  mark.scale.set(edge?5.8:6.7,1,edge?.47:.19);mark.updateMatrix();guides.setMatrixAt(j,mark.matrix);
 }
 guides.computeBoundingSphere();g.add(guides);
 // Clear, open passenger forecourt: walk under the canopy to check in, but
 // the terminal's rear wall and continuous airside barrier stay secure.
 const [x,z]=A.terminal;
 // Keep the rear barrier and end walls solid to passengers. The outer bays
 // now have punched openings: apron, sky and passing aircraft show through.
 materials.glass=new THREE.MeshStandardMaterial({color:'#86c8c7',roughness:.23,transparent:true,opacity:.37,depthWrite:false});
 colliders.push({id:'Terminal rear service wall',x,z:z+5.25,w:28,d:.33,height:3.4,minY:0});
 box('Terminal rear service wall',x,1.69,z+5.25,15.92,3.38,.33,'plaster',true);
 for(const d of [-1,1]){
  const end=x+d*14,u=x+d*10;
  colliders.push({id:'Terminal end wall',x:end,z:z+2.2,w:.30,d:6.1,height:3.3,minY:0});
  box('Terminal end wall',end,.581,z+2.2,.30,1.144,6.1,'plaster',true);
  box('End beam',end,3.054,z+2.2,.328,.522,6.07,'plaster',true);
  for(const off of [-.705,4.935])box('Corner bearing pier',end,1.985,z+off,.364,1.68,.343,'concrete',true);
  for(let k=0;k<5;k++){
   const v=z-.52+(k+.5)*1.06;
   box('End light',end,1.974,v,.025,1.66,1.036,'glass');
   box('End light jamb',end,1.963,v-.53,.143,1.692,.051,'dark');
  }
  for(const h of [1.207,2.31,2.751])box('End light rail',end,h,z+2.128,.175,.064,5.384,'enamel');
  box('Apron glazing sill wall',u,.574,z+5.25,4.08,1.148,.33,'plaster',true);
  box('Apron window head',u,3.038,z+5.25,4.08,.693,.33,'plaster',true);
  box('Terminal shear pier',x+d*13.02,1.703,z+5.25,1.96,3.406,.33,'plaster',true);
  box('Office window glazing',u,1.921,z+5.24,4.08,1.57,.026,'glass');
  box('Office window drip edge',u,1.169,z+5.102,4.22,.086,.438,'concrete');
  for(const t of [-2.025,-.67,.67,2.025])box('Office window steel mullion',u+t,1.933,z+5.226,.064,1.59,.183,'enamel');
  for(const h of [1.247,2.235,2.665])box('Office window transom',u,h,z+5.208,4.07,.06,.154,'dark');
  box('Lower wall salt splash plinth',x+d*7.85,.237,z+5.062,11.9,.45,.10,'concrete');
 }
 mountCampusShell(g,'Terminal · three vaulted bays',terminalRoof,x,z,materials.roof.map,shadows);
 // The arched screen follows the eighteen folded bays above the secure wall.
 // One uninterrupted glass skin keeps internal pane edges out of the depth pass.
 const spanY=u=>5.7-1.42*(u/7.2)**2-.31;
 const panel=new THREE.Shape();
 panel.moveTo(-7.12,3.396);panel.lineTo(7.12,3.396);
 for(let i=9;i>=-9;i--){
  const u=Math.max(-7.12,Math.min(7.12,i*.8));
  panel.lineTo(u,spanY(u));
 }
 panel.closePath();
 const screen=new THREE.ShapeGeometry(panel);
 screen.rotateY(Math.PI);
 mesh('North light over the check-in hall',screen,'glass',x,0,z+5.206);
 box('Clerestory sill',x,3.405,z+5.222,14.18,.098,.253,'enamel');
 for(let i=-4;i<=4;i++){
  const u=i*1.6,h=spanY(u)-3.4;
  box('Clerestory jamb',x+u,3.4+h/2,z+5.21,.079,h,.105,'dark');
 }
 for(const q of [-13,-7.2,7.2,13]){
  fixed('Canopy column',x+q,1.57,z-2.28,.25,3.05,.24,'enamel');
  box('Column anchor shoe',x+q,.17,z-2.28,.34,.27,.31,'concrete');
 }
 for(const q of [-10.2,-4.7,4.7,10.2]){
  const lamp=box('Fixed passenger porch lamp',x+q,2.88,z+.44,.72,.078,.17,'mark');
  lamp.material=new THREE.MeshStandardMaterial({color:'#ddd8c3',emissive:'#ffe4b2',emissiveIntensity:.42});
 }
 fixed('Check-in counter',x,.50,z+2.84,4.7,1.0,.83,'wood');
 box('Laminate ledge and bag check',x,1.028,z+2.84,4.83,.083,.96,'concrete');
 box('Sill under check-in sign',x,1.29,z+2.38,1.0,.41,.071,'enamel');
 box('Central check-in shutter frame',x,1.92,z+4.989,6.52,1.94,.18,'dark');
 box('Check-in rear acoustic panel',x,1.95,z+4.89,6.25,1.67,.06,'wood');
 for(let i=0;i<24;i++)box('Ventilation grille slat',x,2.50-i*.015,z+4.847,6.09,.009,.038,'dark');
 for(const q of [-3.165,3.165])box('Counter side jamb',x+q,1.90,z+4.824,.14,1.94,.23,'enamel');
 for(let i=0;i<12;i++)box('Counter front replaceable boards',x+(i-5.5)*.371,.535,z+2.409,.35,.68,.038,'wood');
 box('Counter base strip',x,.128,z+2.408,4.72,.10,.060,'dark');
 box('Passenger bag scale platform',x+1.57,1.10,z+2.67,.80,.069,.51,'dark');
 box('Scale metal edge',x+1.57,1.133,z+2.404,.77,.029,.035,'enamel');
 // Inset the grid inside the forecourt; cross cuts stop at the through cuts.
 const joints=new THREE.InstancedMesh(new THREE.BoxGeometry(1,.003,1),materials.dark,17+10*18);
 joints.name='Saw-cut concrete expansion joints';
 let cut=0;
 function joint(x,z,w,d){
  mark.position.set(x,.033,z);mark.scale.set(w,1,d);mark.updateMatrix();joints.setMatrixAt(cut++,mark.matrix);
 }
 for(let i=1;i<18;i++)joint(72+i*3,21.2,.016,17.25);
 for(let i=0;i<18;i++)for(let j=0;j<10;j++)joint(73.5+i*3,13.21+j*1.8,2.984,.013);
 joints.computeBoundingSphere();g.add(joints);
 for(const q of [-8.7,8.7]){
  // Slatted timber on two steel trestles, with toe room and no fake
  // wooden box under the seat. The original physical footprint stays.
  colliders.push({id:'Terminal waiting bench',x:x+q,z:z+3.765,w:2.35,d:.62,height:.90,minY:.008});
  for(let i=0;i<4;i++)box('Waiting bench seat slat',x+q,.459,z+3.51+i*.106,2.35,.054,.084,'wood',true);
  for(let i=0;i<4;i++)box('Backrest timber slat',x+q,.54+i*.106,z+3.985,2.37,.066,.071,'wood');
  for(const side of [-.96,.96]){
   box('Bench trestle seat bearer',x+q+side,.407,z+3.665,.079,.049,.46,'enamel');
   for(const dz of [3.499,3.825]){
    box('Trestle leg',x+q+side,.218,z+dz,.052,.364,.051,'enamel');
    box('Masonry-mounted foot plate',x+q+side,.053,z+dz,.088,.036,.096,'dark');
   }
   box('Bench bracket',x+q+side,.684,z+4.042,.059,.552,.060,'enamel');
  }
 }
 const walk=path('Tactile boarding information approach',x,21.77,.38,5.24,'yellow',.040);
 walk.name='Public guide path terminates at check-in';
 // Direction bars and terminal warning studs are drawn into the tile face.
 // One surface defines the route: nothing is painted as a second plane.
 const tactileSize=128,tactileRows=256,tactilePixels=new Uint8Array(tactileSize*tactileRows*4);
 for(let row=0;row<tactileRows;row++)for(let col=0;col<tactileSize;col++){
  const u=(col+.5)/tactileSize,v=(row+.5)/tactileRows;
  const grain=((col*19+row*41+col*row*11)%23)/23-.5;
  const head=v<.111;
  const xx=head?((u*5)%1)-.5:Math.abs(((u*4)%1)-.5);
  const yy=head?((v*40)%1)-.5:Math.abs(((v*14)%1)-.5);
  const ridge=head?1-THREE.MathUtils.smoothstep(Math.hypot(xx,yy),.19,.25):
   (1-THREE.MathUtils.smoothstep(xx,.192,.25))*(1-THREE.MathUtils.smoothstep(yy,.415,.475));
  const strength=.81+ridge*.16+grain*.052,i=(row*tactileSize+col)*4;
  tactilePixels[i]=Math.round(222*strength);tactilePixels[i+1]=Math.round(183*strength);tactilePixels[i+2]=Math.round(86*strength);tactilePixels[i+3]=255;
 }
 const tileMap=new THREE.DataTexture(tactilePixels,tactileSize,tactileRows);
 tileMap.colorSpace=THREE.SRGBColorSpace;tileMap.needsUpdate=true;tileMap.generateMipmaps=true;
 tileMap.magFilter=THREE.LinearFilter;tileMap.minFilter=THREE.LinearMipmapLinearFilter;tileMap.anisotropy=4;
 const tactile=new THREE.MeshStandardMaterial({map:tileMap,roughness:.89});
 tactile.userData.keepPhysicalStrict=true;
 walk.material=tactile;
 function sign(name,jp,en,[xx,yy,zz],w,h){
  const panel=box(name+' panel back',xx,yy,zz,w+.08,h+.07,.085,'enamel');
  if(!doc?.createElement)return;
  const cv=doc.createElement('canvas'),s=signRaster(w,h),c=cv.getContext('2d');if(!c)return;
  cv.width=s.width;cv.height=s.height;
  c.fillStyle='#365c60';c.fillRect(0,0,cv.width,cv.height);c.textAlign='center';c.textBaseline='middle';
  signLine(c,jp,cv.width/2,cv.height*.34,cv.width-20,cv.height*.36,'sans-serif','#fff0d6');
  signLine(c,en,cv.width/2,cv.height*.71,cv.width-20,cv.height*.24,'sans-serif','#efe8d4');
  const map=new THREE.CanvasTexture(cv);map.colorSpace=THREE.SRGBColorSpace;
  // The text is the -Z face itself. Keep the opaque back and four edges in one draw.
  const geometry=panel.geometry;
  geometry.clearGroups();geometry.addGroup(0,30,0);geometry.addGroup(30,6,1);
  panel.name=name;panel.material=[materials.enamel,new THREE.MeshBasicMaterial({map})];
 }
 sign('Shiosaki Airport fascia','潮崎空港','SHIOSAKI AIRPORT',[x,3.066,z-2.27],6.35,.61);
 sign('Check-in lettering','搭乗受付','CHECK-IN · NAHA',[x,1.30,z+2.33],1.8,.33);
 sign('Passenger timetable board','出発案内','NAHA · ASK AT THE DESK',[x-5.25,1.80,z+4.98],2.42,.64);
 sign('Landside carriage instruction','お手荷物','ONE CABIN BAG',[x+5.16,1.79,z+4.98],1.96,.54);
 const junction=new THREE.Object3D();junction.position.set(45.2,1.0,17.86);junction.userData.explicitReach=true;junction.userData.reach=2;
 g.add(junction);register(junction,'Read airport walking directions',{id:'shiosaki-airport-directions',title:'Shiosaki Airport',text:'Follow this road east from the power station. The public forecourt and check-in desk are ahead. Airside access is closed to passengers on foot.'});
 sign('Airport direction board','空港 →','AIRPORT →',[45.2,1.66,18.95],1.93,.44);
 box('Airport direction sign pole',45.2,.80,18.95,.065,1.60,.07,'enamel');
 colliders.push({id:'airport-direction-post',x:45.2,z:18.95,w:.09,d:.11,height:1.75,minY:0});
 const counter=new THREE.Object3D();counter.position.set(...A.checkIn);
 counter.userData.reach=1.7;counter.userData.explicitReach=true;g.add(counter);
 register(counter,'Check in for the Naha flight',{id:'shiosaki-airport-check-in',title:'Shiosaki Airport',text:'Passenger service to Naha.'});
 // Fences mark the passenger edge in both visuals and walking rules.
 for(const [x,z,w,d] of [[98,12.02,56,.19],[125.98,20.7975,.19,17.365],[70.02,12.7075,.18,1.185],[70.02,24.68,.18,9.86]]){
  fixed('Public forecourt masonry windbreak',x,.36,z,w,.72,d,'concrete');
  box('Windbreak rounded coping',x,.748,z,w+.06,.05,w>d?d+.06:d-.06,'plaster');
 }
 const rails=new THREE.InstancedMesh(new THREE.BoxGeometry(.043,1.43,.045),materials.enamel,114);rails.name='Vertical bars of the airside fence';
 for(let j=0;j<114;j++){
  mark.position.set(69.7+j*.50,.86,29.63);mark.scale.set(1,1,1);mark.updateMatrix();rails.setMatrixAt(j,mark.matrix);
 }
 rails.computeBoundingSphere();g.add(rails);
 fixed('Airside concrete fence plinth',98.1,.10,29.63,57.1,.20,.14,'concrete');
 fixed('Airside fence clearance',98.1,1.48,29.63,57.1,.12,.105,'enamel');
 colliders.push({id:'airfield-public-barrier',x:98.1,z:29.63,w:57.1,d:.17,minY:0,height:1.6});
 const plane=buildPlane();plane.name='Shiosaki scheduled commuter aircraft';plane.visible=false;plane.userData.dynamicProp=true;g.add(plane);
 let times=SHIOSAKI_AIRPORT_DEPARTURES,seenDay=-1,key='',elapsed=-1;
 function update(dt,minutes,{suppress=false}={}){
  if(suppress){plane.visible=false;elapsed=-1;return;}
  const day=Math.floor(minutes/1440),m=minutes-day*1440;
  if(seenDay!==day){seenDay=day;key='';elapsed=-1;}
  const when=times.find(d=>m>=d-.15&&m<d+.35);
  if(when!==undefined&&key!==String(when)){key=String(when);elapsed=0;}
  if(elapsed>=0&&elapsed<18){elapsed+=Math.min(.1,Math.max(0,dt));const p=mainlandAirportPose(elapsed/18);plane.visible=true;plane.position.set(p.x,p.y-.17,p.z);plane.rotation.y=p.yaw;}
  else plane.visible=false;
 }
 return {group:g,update,setDepartures(t){times=t;},counter};
}
