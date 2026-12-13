import * as THREE from '../../vendor/three.module.js';
import {assetURL} from '../assets.js';

export const remodelBrowser=()=>typeof globalThis.window?.fetch==='function'&&!!globalThis.document;
export async function fetchShiosakiRemodel(file){
 const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),19000);
 try{
  const path=assetURL('models/shiosaki/'+file+'.glb?v=remodel-1');
  const r=await fetch(path,{signal:controller.signal});
  if(!r.ok)throw Error('Shiosaki remodel model '+r.status);
  return (await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',path).href)).scene;
 }finally{clearTimeout(timer);}
}
export function disposeShiosakiRemodel(model){
 const mat=new Set(),tex=new Set(),geo=new Set();
 model?.traverse(o=>{if(!o.isMesh)return;
  geo.add(o.geometry);
  for(const entry of Array.isArray(o.material)?o.material:[o.material]){
   mat.add(entry);for(const v of Object.values(entry))if(v?.isTexture)tex.add(v);
  }
 });
 for(const g of geo)g.dispose();
 for(const m of mat)m.dispose();
 for(const t of tex){t.dispose();t.source?.data?.close?.();}
}
export function attachShiosakiRemodel({load,parent,fallback,anchor,box:[minX,maxX,minZ,maxZ],shadows}){
 let gone=false,asset=null;
 const ready=load?Promise.resolve().then(load).then(model=>{
  if(!model?.isObject3D)return false;
  const authored=model.getObjectByName(anchor);
  const aabb=new THREE.Box3().setFromObject(model);
  if(gone||!authored||aabb.isEmpty()||aabb.min.x<minX||aabb.max.x>maxX||aabb.min.z<minZ||aabb.max.z>maxZ||aabb.min.y<-.12||aabb.max.y>6.2){
   disposeShiosakiRemodel(model);return false;
  }
  model.traverse(o=>{
   if(!o.isMesh)return;
   o.castShadow=shadows;o.receiveShadow=true;
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    m.userData.keepPhysical=true;m.userData.keepPhysicalStrict=true;
    if(m.map)m.map.anisotropy=4;
   }
  });
  asset=model;parent.add(asset);fallback.visible=false;
  return true;
 }).catch(()=>false):Promise.resolve(false);
 return {ready,dispose(){
  gone=true;if(asset){asset.removeFromParent();disposeShiosakiRemodel(asset);asset=null;}
 }};
}
