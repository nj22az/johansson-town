import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {assetURL} from '../assets.js';
import {celFrom} from '../render/cel.js';
import {applyWorldUV} from '../render/world-uv.js';

/**
 * The lived-in pass on Chin & Tetsuo's workshop (owner, 9 December 2026: "make it feel lived in, add textures and
 * make it gorgeous", "retro game consoles in there that they work on, own brands", "build assets in Blender").
 *
 * workshop-lived-in.glb is built in Blender by tools/blender/workshop_lived_in.py: Tetsuo's retro console repair
 * bench on the back wall (Tanuki 16, Hoshizora SX, Gekko 8 and Minato Pocket, all invented), the cork board, calendar
 * and clock, coat hooks with Chin's jacket, the jobs whiteboard, the kitchenette shelf over the sink, the safety poster,
 * the exit sign and the cable trunking. Its meshes are authored in room coordinates, so the scene goes in unmoved.
 * The shell's paint, floor and ceiling are baked in Blender too (tools/blender/workshop_surfaces.py).
 */
export const WORKSHOP_LIVED_IN=Object.freeze({
 path:'models/workshop/workshop-lived-in.glb',
 surfaces:{wall:'graphics/workshop/workshop-wall.webp',floor:'graphics/workshop/workshop-floor.webp',ceiling:'graphics/workshop/workshop-ceiling.webp'},
 // The console bench stands against the back wall between the tool trolley and the HV test bench.
 consoleBench:Object.freeze({x:.525,z:-3.19,w:1.68,d:.65,height:.9}),
 consoles:Object.freeze({x:.5,y:1.0,z:-2.72})
});

export const CONSOLE_NOTE=Object.freeze({
 title:'Retro console repairs',
 text:'Tetsuo’s evening work: a Tanuki 16 with no picture (a dried-out capacitor on the video line, now swapped, colour bars on the old Ume Vision), a Minato Pocket with a torn screen ribbon, and on the shelf a Hoshizora SX whose lid sensor sticks, the Sato children’s Gekko 8 with a dead second pad, and Chin’s own Tanuki, tagged “do not sell”. Each one has a brown repair tag and a line on the whiteboard.',
 worker:'Tetsuo'
});

export function workshopLivedInColliders(){
 const b=WORKSHOP_LIVED_IN.consoleBench;
 return [{id:'LW-console-bench',x:b.x,z:b.z,w:b.w,d:b.d,height:b.height}];
}

const textures=new Map();
function surfaceTexture(path,repeatX,repeatY,offsetX=0,offsetY=0){
 const key=path+'/'+repeatX+'/'+repeatY;if(textures.has(key))return textures.get(key);
 const t=new THREE.TextureLoader().load(assetURL(path),undefined,undefined,()=>{});
 t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;
 t.repeat.set(repeatX,repeatY);t.offset.set(offsetX,offsetY);t.userData.sharedAsset=true;textures.set(key,t);return t;
}

/** Repaints the dock room's shell with the baked surfaces: projected in metres, so a wall bay is 4.2 m by the 2.75 m height. */
export function applyWorkshopSurfaces(room,{width=8.4,depth=7,height=2.75}={}){
 const S=WORKSHOP_LIVED_IN.surfaces;
 const make=(map,roughness,color=0xffffff)=>{const m=applyWorldUV(new THREE.MeshStandardMaterial({color,map,roughness,metalness:0,dithering:true}),1);m.userData.keepPhysical=true;return m;};
 const wall=make(surfaceTexture(S.wall,1/4.2,1/height),.86);
 const floor=make(surfaceTexture(S.floor,1/width,1/depth,.5,.5),.7,0xc4c7bd);
 const ceiling=make(surfaceTexture(S.ceiling,1/2.4,1/2.4),.95);
 let changed=0;
 room.traverse(o=>{
  if(!o.isMesh)return;
  if(o.name==='Workshop concrete floor'){o.material=floor;changed++;}
  else if(o.name==='Timber ceiling'){o.material=ceiling;changed++;}
  else if(o.name==='Plaster rear wall'||o.name==='Side wall'||o.name==='Street wall'){o.material=wall;changed++;}
 });
 return changed;
}

let request=null;
function loadLivedIn(){
 request??=new GLTFLoader().loadAsync(assetURL(WORKSHOP_LIVED_IN.path)).then(g=>{
  g.scene.traverse(o=>{
   if(!o.isMesh)return;
   // 'paint' carries vertex colours; 'print' is the atlas of paper, labels and screens, kept high-key like paper is.
   const toon=m=>celFrom(m,{bands:m.map?'soft3':3});
   o.material=Array.isArray(o.material)?o.material.map(toon):toon(o.material);
   o.castShadow=o.name!=='LW-trunking'&&o.name!=='LW-exit-sign';o.receiveShadow=true;o.userData.workshopModel=o.name;
  });
  return g.scene;
 }).catch(error=>{request=null;throw error;});
 return request;
}

/** Adds the Blender-built details and the console bench's collider; returns {holder,ready}. */
export function buildWorkshopLivedIn({room,collider}){
 const holder=new THREE.Group();holder.name='Workshop lived-in details';room.add(holder);
 for(const c of workshopLivedInColliders())collider?.(c.x,c.z,c.w,c.d,c.height);
 const ready=typeof window==='undefined'||!window.document?Promise.resolve(false):loadLivedIn().then(scene=>{if(!holder.parent)return false;holder.add(scene.clone());holder.userData.ready=true;return true;}).catch(error=>{holder.userData.loadError=true;console.warn('Workshop details unavailable',error);return false;});
 return {holder,ready};
}
