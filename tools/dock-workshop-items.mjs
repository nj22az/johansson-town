// Every fitting in the dock workshop as a box in room metres, for the DW-2 clash check (src/workshop/dock-workshop-plan.js),
// its test and its CAD sheets: the packed library models (electrical-workshop-items.js), the Blender-built details
// (each node of workshop-lived-in.glb, from its accessor bounds) and everything compact-shops.js builds in code
// (the converter corner, the Star Port cabinet, the printer, the name board), less the shell itself.
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from '../tests/fixtures.mjs';
import {buildCompactShop} from '../src/world/interiors/compact-shops.js';
import {createBusinesses} from '../src/world/businesses.js';
import {DOCK_WORKSHOP} from '../src/world/dock-workshop-layout.js';
import {ELECTRICAL_WORKSHOP_ITEMS} from '../src/workshop/electrical-workshop-items.js';

const root=new URL('../',import.meta.url);

export function glbNodeBoxes(path){
 const b=readFileSync(new URL(path,root)),j=JSON.parse(b.subarray(20,20+b.readUInt32LE(12)).toString());
 return j.nodes.filter(n=>n.mesh!==undefined).map(n=>{
  if(n.translation||n.rotation||n.scale)throw Error(n.name+' is moved in the GLB: its bounds would not be room coordinates');
  const acc=j.meshes[n.mesh].primitives.map(p=>j.accessors[p.attributes.POSITION]);
  return {id:n.name,source:'lived-in',min:[0,1,2].map(i=>Math.min(...acc.map(a=>a.min[i]))),max:[0,1,2].map(i=>Math.max(...acc.map(a=>a.max[i])))};
 });
}

export function dockWorkshopItems(){
 installDOM();
 const site={...createBusinesses().find(s=>s.id==='form3d'),...DOCK_WORKSHOP},room=new THREE.Group();
 const layout=buildCompactShop({site,room,reg(){},collider(){},action(){},exit(){}});
 room.updateMatrixWorld(true);
 const items=ELECTRICAL_WORKSHOP_ITEMS.filter(i=>i.group!=='ceiling').map(i=>({id:i.id,source:'library',min:i.min,max:i.max}));
 items.push(...glbNodeBoxes('assets/models/workshop/workshop-lived-in.glb'));
 room.traverse(o=>{
  if(!o.isMesh||o.userData.dockShell||o.name==='Luminaire light pool')return;
  for(let p=o;p;p=p.parent)if(p.userData.dockShell)return;
  const box=new THREE.Box3().setFromObject(o);if(box.isEmpty())return;
  items.push({id:o.name||o.parent?.name||'mesh',source:'code',min:box.min.toArray(),max:box.max.toArray()});
 });
 layout.workshop?.dispose();layout.dispose();
 return items;
}
