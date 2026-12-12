/**
 * Late-Shōwa street-lamp poles for the shopping street and quay approach.
 *
 * Emissive-first: milk-glass heads glow from lanternGlow. No new PointLights —
 * MeshToonMaterial muddies with extra lights, and docs/DUSK.md forbids joining
 * the harbour globes with more of them. Poles share geometry/materials; heads
 * stay out of static batching so emissive can update each hour.
 */
import * as THREE from '../../vendor/three.module.js';
import {createKit} from './okinawa/kit.js';
import {harbourPost,streetBanner} from './minato-lanterns.js';
import {applyCelShading} from '../render/cel.js';
import {createLampGlow} from './light-pools.js';
import {MAIN_ROAD,SHOP_CROSSING_Z} from './main-road.js';
import {BOOKSHOP_WORKSHOP_PLOT} from './bookshop-workshop-layout.js';

/** Head emissive matches harbour.js lantern globes. */
export const LAMP_EMISSIVE=0xf0a65c;
export const LAMP_BASE_GLOW=0.12;
export const LAMP_GLOW_SCALE=0.85;
export const POLE_HEIGHT=4.2;
/** The pool of light on the footway under each head (light-pools.js), and the halo round the head. */
export const LAMP_POOL_RADIUS=3;
export const LAMP_HALO_SIZE=1.5;

/**
 * Poles sit at building corners on the west footway — street-side of the
 * facade (x≈-7.25 (street of facades)), never inside the wall. Arms reach the carriageway.
 */
export const STREET_LAMP_PLACEMENTS=Object.freeze([
 // Two west poles. Sakura-face zs dropped (south -34 quay opening; north -21 still on facade).
 // Gap Minato↔Sakura at -15.0: ≥1.5 m north of crossing strip end -16.5, south of Minato gable.
 // At the kerb like the Front-Row pole, not against the facade: there it stood in front of Sato Ramen's sign.
 {x:-5.6,z:-15.0,side:'west'}, // Minato↔Sakura gap (clear of the ramen circuit at x -4.35)
 {x:-5.45,z:-3.05,side:'west'}, // Front-Row south gable — street-side of WEST_FRONT -7.8
]);

const UTILITY_POLE_Z=new Set([-32,11,17]);

/**
 * Footway rectangles that must stay free of lamp poles (center x/z, full w/d metres).
 * West-pavement doors only — east kerb lamps sit past MAIN_ROAD.east and miss these.
 */
export const DOOR_KEEP_CLEAR=Object.freeze([
 // Narrow door-leaf bands — corners must stay legal; market uses live Sakura door.
 {id:'frontrow',x:MAIN_ROAD.pavementWest+0.65,z:BOOKSHOP_WORKSHOP_PLOT.z,w:1.6,d:1.6},
 {id:'market',x:-5.5,z:-26.8,w:1.6,d:1.6}, // live Sakura door ≈ (-5.5, -26.8)
 {id:'izakaya',x:MAIN_ROAD.pavementWest+0.5,z:-10.43,w:1.6,d:1.6},
]);

/** Sanity: placements stay off junctions and existing utility poles. */
export function placementsClearOfInfrastructure(placements=STREET_LAMP_PLACEMENTS){
 for(const p of placements){
  if(UTILITY_POLE_Z.has(p.z))return false;
  if(Math.abs(p.z-SHOP_CROSSING_Z)<1.2)return false;
  if(Math.abs(p.z+18)<1.2)return false;
 }
 return placementsClearOfShopDoors(placements);
}

/** Fail if any lamp sits inside a shop doorway / sidewalk-entrance keep-clear. */
export function placementsClearOfShopDoors(placements=STREET_LAMP_PLACEMENTS,zones=DOOR_KEEP_CLEAR){
 for(const p of placements){
  for(const zone of zones){
   if(Math.abs(p.x-zone.x)<=zone.w/2&&Math.abs(p.z-zone.z)<=zone.d/2)return false;
  }
 }
 return true;
}

function sharedMaterials(){
 // Pale milk-glass so cel soft-ramp keeps the shadow side light.
 const glass=new THREE.MeshStandardMaterial({
  color:0xe8d4b8,roughness:0.55,metalness:0.02,
  emissive:LAMP_EMISSIVE,emissiveIntensity:LAMP_BASE_GLOW,dithering:true,
 });
 return {glass};
}

/**
 * @param {{parent:THREE.Object3D,colliders?:Array,shadows?:boolean,mobile?:boolean,placements?:typeof STREET_LAMP_PLACEMENTS}} options
 * @returns {{group:THREE.Group,heads:THREE.Mesh[],placements:ReadonlyArray,count:number,pointLights:number,glow:object,update:(lanternGlow:number)=>void}}
 */
export function buildStreetLamps({parent,colliders=[],shadows=false,mobile=false,placements=STREET_LAMP_PLACEMENTS}={}){
 const group=new THREE.Group();group.name='street-glow-poles';
 const globe=new THREE.SphereGeometry(.22,16,12),waves=[];
 const mats=sharedMaterials();
 const heads=[],lampSpots=[];
 const pointLights=0; // emissive-only — no new PointLights

 for(const spot of placements){
  const toward=spot.side==='west'?1:-1; // arm toward carriageway
  const lamp=new THREE.Group();
  lamp.name=`street-lamp:${spot.side}:${spot.z}`;
  lamp.position.set(spot.x,0,spot.z);
  lamp.userData.streetLamp=true;
  lamp.userData.placement={...spot};

  const tipX=toward*1.15,tipY=POLE_HEIGHT-.35;
  const kit=createKit({shadows});
  kit.at(0,0,toward<0?Math.PI:0,()=>harbourPost(kit,POLE_HEIGHT,1.15,true));
  kit.finish(lamp,'Minato cast iron');
  waves.push(streetBanner(lamp,waves.length%2,POLE_HEIGHT,toward));

  // Own material instance so a future per-lamp flicker is possible; shared tint.
  const headMat=mats.glass.clone();
  const head=new THREE.Mesh(globe,headMat);
  head.name='street-lamp-head';
  head.position.set(tipX,tipY-0.12,0);
  head.scale.set(1,1.11,1);
  head.castShadow=false;head.receiveShadow=false;
  // Clock-driven: must not freeze into a static-prop batch.
  head.userData.dynamicProp=true;
  head.userData.streetLampHead=true;
  lamp.add(head);
  heads.push(head);
  // The pool on the footway lies under the head, out along the arm, not at the foot of the pole.
  lampSpots.push({head:{x:spot.x+tipX,y:tipY-.12,z:spot.z},ground:{x:spot.x+tipX,y:0,z:spot.z},radius:LAMP_POOL_RADIUS,size:LAMP_HALO_SIZE});

  void mobile; // reserved: optional cheap PointLights stay at zero for this PR

  if(colliders)colliders.push({x:spot.x,z:spot.z,w:0.36,d:0.36});
  group.add(lamp);
 }

 parent?.add(group);
 applyCelShading(group);
 // The light on the ground and round the head: decals and sprites, not lights (light-pools.js).
 const glow=createLampGlow(group,lampSpots,{pool:{strength:.65}});

 /**
  * @param {number} lanternGlow the heads, 0–1 (dusk.js lanternGlow)
  * @param {number} [poolGlow] the pools and halos, 0–1 (dusk.js poolGlow: the lantern glow as the daylight goes)
  */
 function update(lanternGlow=0,poolGlow=lanternGlow,time=0,wet=false){
  for(const wave of waves)wave(time,wet);
  const lit=Math.max(0,Math.min(1,lanternGlow));
  for(const head of heads){
   head.material.emissive.setHex(LAMP_EMISSIVE);
   head.material.emissiveIntensity=LAMP_BASE_GLOW+lit*LAMP_GLOW_SCALE;
  }
  glow.update(poolGlow);
 }
 update(0);

 return {
  group,
  heads,
  placements:placements.slice(),
  count:placements.length,
  pointLights,
  glow,
  update,
  road:MAIN_ROAD,
 };
}

// Galvanised quay pole with two caged sodium floods. Batch the steel and
// concrete together and keep only the lenses live on the harbour clock.
export function addQuayLamp(parent,heads,spots,{x=0,z,y=0,height=4.1,reach=.78,shadows=false}){
 const group=new THREE.Group(),kit=createKit({shadows});
 group.position.set(x,y,z);group.name='Quay floodlights';parent.add(group);
 const zinc=0x9aa4a6,steel=0x687579,cage=0x3c4245;
 kit.cyl(.28,.31,.16,0,.08,0,0xb3aea0);
 kit.cyl(.20,.22,.06,0,.19,0,steel);
 kit.cyl(.07,.12,height-.22,0,(height+.22)/2,0,zinc,{segments:12});
 for(const dx of [-.12,.12])for(const dz of [-.12,.12])kit.cyl(.022,.022,.05,dx,.24,dz,cage,{segments:6});
 kit.box(.19,.28,.12,0,1.9,-.127,steel);
 kit.rod([0,2,-.12],[0,height-.18,-.07],.018,cage);
 kit.cyl(.036,.036,reach*2+.38,0,height-.18,0,zinc,{rz:Math.PI/2});
 const glass=sharedMaterials().glass;
 for(const side of [-1,1]){
  const dx=side*reach,h=height-.52;
  kit.rod([0,h-.3,0],[dx*.8,height-.18,0],.024,steel);
  kit.cyl(.028,.028,.34,dx,h+.17,0,steel);
  kit.box(.46,.19,.3,dx,h,0,steel);
  kit.box(.5,.036,.34,dx,h+.106,0,zinc);
  for(const dz of [-.158,.158])kit.box(.5,.096,.028,dx,h-.065,dz,zinc,{rx:Math.sign(dz)*.4});
  for(const offset of [-.16,0,.16]){
   const hoop=new THREE.TorusGeometry(.141,.009,4,10,Math.PI);
   hoop.rotateZ(Math.PI);hoop.rotateY(Math.PI/2);
   kit.add(hoop,new THREE.Matrix4().makeTranslation(dx+offset,h-.095,0),cage);hoop.dispose();
  }
  for(const dz of [-.10,.10])kit.cyl(.009,.009,.36,dx,h-.194,dz,cage,{rz:Math.PI/2,segments:5});
  const lens=new THREE.Mesh(new THREE.SphereGeometry(.21,12,8),glass);
  lens.position.set(dx,h-.095,0);lens.scale.set(1,.29,.62);
  lens.userData.dynamicProp=true;lens.userData.quayLens=true;group.add(lens);heads.push(lens);
  spots.push({head:{x:x+dx,y:y+h-.13,z},ground:{x:x+dx,y,z},radius:3,size:1.45});
 }
 kit.finish(group,'Quay steel');
}
