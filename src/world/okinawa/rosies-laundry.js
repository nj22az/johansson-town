import * as THREE from '../../../vendor/three.module.js';
import {GLTFLoader} from '../../../vendor/GLTFLoader.js';
import {assetURL} from '../../assets.js';
import {registerDetail} from '../detail-stream.js';
import {laundryMachinesAt} from '../../commerce/coin-laundry.js';
import {createKit} from './kit.js';
import {fascia} from './signs.js';

// Existing west Main Street shop. Imported R12b stays at its authored metre
// scale; its entrance lines up with the old Main Street doorway.
export const ROSIES_ASSET='models/laundry/rosies-laundry-r12b-johansson.glb';
export const ROSIES_DETAIL='rosies-laundry-r12b';
export const ROSIES_SITE=Object.freeze({x:-8.4,y:.08,z:19.95,doorX:-.65,depth:8.05});
const S=ROSIES_SITE;
export const rosiesPoint=(x,z)=>[S.x+z,S.z-x];
export const rosiesLocal=(x,z)=>[S.z-z,x-S.x];
const rectangle=(id,x0,x1,z0,z1,height)=>{const [x,z]=rosiesPoint((x0+x1)/2,(z0+z1)/2);return {id:'rosies-'+id,x,z,w:z1-z0,d:x1-x0,height,minY:S.y};};

// Deliberately do not use a solid box round the imported enclosure. The
// entrance must be traversable and the glass front and service door must not.
export const rosiesColliders=()=>[
 rectangle('front-west',-1.94,-1.15,-.12,.14,2.52),
 rectangle('front-east',-.15,1.96,-.12,.14,2.52),
 {...rectangle('lintel',-1.15,-.15,-.12,.14,.36),minY:S.y+2.16},
 rectangle('window-wall',-1.94,-1.77,-8.12,-.10,2.52),
 rectangle('machine-wall',1.80,1.96,-8.16,-.10,2.52),
 rectangle('service-wall',-1.94,1.96,-8.18,-7.95,2.52),
 ...[[-2.167,-1.353],[-3.027,-2.213],[-3.887,-3.073],[-5.163,-4.297],[-6.073,-5.207],[-6.983,-6.117]].map(([a,b],i)=>rectangle('machine-'+(i+1),.94,1.84,a,b,i<3?.98:2.05)),
 rectangle('folding-table',-.87,.19,-5.99,-4.87,.75),
 rectangle('bench',-1.74,-1.25,-2.86,-1.265,.87),
];
export const ROSIES_MACHINES=Object.freeze({
 W1:{z:-1.76,y:.49},W2:{z:-2.62,y:.49},W3:{z:-3.48,y:.49},
 W4:{z:-6.55,y:.49},D1:{z:-4.73,y:.49},D2:{z:-5.64,y:.49},
});
const machineAt=id=>rosiesPoint(['D1','D2'].includes(id)?.57:.44,ROSIES_MACHINES[id].z);
export const ROSIES_STANDS=Object.freeze({
 ...Object.fromEntries(Object.keys(ROSIES_MACHINES).map(id=>[id,{at:machineAt(id),yaw:0}])),
 table:{at:rosiesPoint(-.35,-4.43),yaw:-Math.PI/2},
});
export const ROSIES_SEATS=Object.freeze([-1.72,-2.35].map((z,i)=>({
 key:'laundry-bench-'+i,at:rosiesPoint(-1.48,z),stand:rosiesPoint(-.92,z),height:.42,yaw:Math.PI,front:.23,
})));
let importedLayout=false;
export const rosiesLayoutActive=()=>importedLayout;

export function createRosiesVenue({world,legacyBuilding,legacyColliders,frontage,shadows,onActivate,getPlayerPosition}){
 const host=new THREE.Group();host.name="Rosie's Laundry R12b — west Main Street";
 host.position.set(S.x,S.y,S.z);host.rotation.y=Math.PI/2;host.visible=false;world.group.add(host);
 const state={host,loaded:false,active:false};
 let loading=null,loadFrames=null;
 const route=()=>{const p=getPlayerPosition?.();if(!p)return true;const [x,z]=rosiesLocal(p.x,p.z);return !(x>-2.76&&x<2.10&&z<.38&&z>-8.30);};
 // Mount all new meshes/collision in the same frame; never overlay two shops.
 const activate=()=>{
  if(state.active||!state.loaded||!route())return false;
  const replace=new Set(legacyColliders);
  for(let i=world.colliders.length-1;i>=0;i--)if(replace.has(world.colliders[i]))world.colliders.splice(i,1);
  world.colliders.push(...rosiesColliders());
  legacyBuilding.visible=false;frontage.group.visible=false;host.visible=true;
  importedLayout=state.active=true;world.passagesChanged=true;world.passagesChangedAt={at:rosiesPoint(S.doorX,0),radius:14};onActivate?.();
  return true;
 };
 const lights=()=>{
  // The town already supplies ambient light. Keep the tubes local and skip
  // shadow maps, including on iPhone, rather than importing film lighting.
  for(const z of [-1.24,-3.83,-6.42]){
   const l=new THREE.PointLight(0xfff2d9,4.4,4.1,2);l.position.set(0,2.06,z);host.add(l);
  }
  const kit=createKit({shadows:false});
  kit.sign(fascia({jp:'ロージーズ　コインランドリー',en:"Rosie's Laundry · open 24 hours",bg:'#e9f0f6',accent:'#3a6a9a'}),3.37,.30,0,2.34,.154,{name:"Rosie's Laundry street fascia",depth:.02,edge:0x345775});
  const {materials}=kit.finish(host,'Rosie street sign');
  for(const m of Object.values(materials))if(m.map){
   m.userData.keepPhysical=m.userData.keepPhysicalStrict=true;
   m.emissive.set(0xfff1d0);m.emissiveMap=m.map;m.emissiveIntensity=.33;
  }
 };
 const adapt=async()=>{
  if(state.loaded)return true;
  loading??=(async()=>{
   const {scene}=await new GLTFLoader().loadAsync(assetURL(ROSIES_ASSET));
   const b=new THREE.Box3().setFromObject(scene);
   if(b.max.x-b.min.x<3||b.max.z-b.min.z<7.5||b.min.y<-.3)throw Error('Unexpected Rosie scene bounds');
   scene.userData.walkSurface=false;
   host.userData.walkLevels=[{id:'rosies-laundry-floor',minX:S.x-S.depth,maxX:S.x+.03,minZ:S.z-1.84,maxZ:S.z+1.84,y:S.y}];
   scene.traverse(o=>{if(!o.isMesh)return;o.castShadow=shadows&&!o.material.transparent;o.receiveShadow=true;
    const materials=Array.isArray(o.material)?o.material:[o.material];
    for(const m of materials){
     m.userData.keepPhysical=m.userData.keepPhysicalStrict=true;
     // Keep the all-night shop legible when the outdoor lighting dims. LEDs
     // and fluorescent materials keep their Blender-authored emissions.
     if(!m.transparent&&m.color&&m.emissive&&m.emissive.getHex()===0){
      m.emissive.copy(m.color);m.emissiveMap=m.map||null;m.emissiveIntensity=.20;
     }
    }
   });
   host.add(scene);lights();
   // Reuse the game's live load meshes (the old shell stays hidden). World
   // orientations match because both shop groups turn by the same quarter-turn.
   loadFrames=frontage.machines.map(m=>{
    const mesh=m.load.clone(),{z,y}=ROSIES_MACHINES[m.id];mesh.position.set(1.015,y,z);mesh.scale.setScalar(.85);mesh.visible=false;
    host.add(mesh);return {id:m.id,mesh};
   });
   state.loaded=true;activate();return true;
  })().catch(error=>{loading=null;throw error;});
  return loading;
 };
 state.update=(minutes,wash)=>{
  if(!state.active)activate();
  if(loadFrames){
   const machines=laundryMachinesAt(minutes,wash),spin=(((minutes%1440)+1440)%1440)*60;
   for(const {id,mesh} of loadFrames){const kind=machines.find(m=>m.id===id)?.running;mesh.visible=!!kind;if(kind)mesh.rotation.x=spin*(kind==='wash'?4.4:5.2);}
  }
 };
 registerDetail(world,{id:ROSIES_DETAIL,priority:0,x:S.x,z:S.z-S.doorX,radius:36,requiredNearby:true,load:adapt});
 return state;
}
