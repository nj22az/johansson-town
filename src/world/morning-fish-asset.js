import {assetURL} from '../assets.js';

export const MORNING_FISH_MODEL='models/shiosaki/morning-fish.glb?v=fish-frontage-1';

export async function fetchMorningFish(){
 const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const path=assetURL(MORNING_FISH_MODEL),r=await fetch(path,{signal:controller.signal});
  if(!r.ok)throw Error('Morning Fish model HTTP '+r.status);
  const model=(await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',path).href)).scene;
  return model;
 }finally{clearTimeout(timer);}
}

/** The authored model replaces visuals only; no new collider, prompt or save change. */
export function prepareMorningFish(model,{shadows=false}={}){
 const fixed=model.getObjectByName('MorningFish_Fixed'),shutter=model.getObjectByName('MorningFish_Shutter');
 if(!fixed||!shutter||Math.abs(shutter.position.y-2.151)>.001)throw Error('Morning Fish missing its authored shutter pivot');
 model.name='Morning Fish · Blender frontage';
 model.traverse(o=>{
  if(!o.isMesh)return;
  o.receiveShadow=true;o.castShadow=shadows;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   // This hand-authored hero storefront needs its packed normal maps and
   // wear highlights. The town's ordinary materials keep their cel ramp.
   mat.userData.keepPhysical=true;mat.userData.keepPhysicalStrict=true;
   if(mat.map)mat.map.anisotropy=4;
   if(mat.normalMap)mat.normalMap.anisotropy=4;
  }
 });
 shutter.name='Morning Fish · sliding service shutter';
 shutter.userData.dynamicProp=true;
 return {model,shutter};
}

export function disposeMorningFish(model){
 const geometry=new Set(),mats=new Set(),textures=new Set();
 model?.traverse(o=>{if(o.isMesh){geometry.add(o.geometry);for(const m of Array.isArray(o.material)?o.material:[o.material])mats.add(m);}});
 for(const m of mats){for(const v of Object.values(m))if(v?.isTexture)textures.add(v);m.dispose();}
 for(const g of geometry)g.dispose();
 for(const t of textures)t.dispose();
 model?.removeFromParent();
}
