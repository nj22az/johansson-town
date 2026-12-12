import { assetURL } from '../assets.js';
export const NET_LOFT_NAME='Net Loft · Blender shell and equipment';

export async function fetchNetLoft(){
 const {GLTFLoader}=await import('../../vendor/GLTFLoader.js');
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{
  const path=assetURL('models/shiosaki/net-loft.glb?v=net-loft-1');
  const r=await fetch(path,{signal:controller.signal});
  if(!r.ok)throw Error('Net Loft model HTTP '+r.status);
  return (await new GLTFLoader().parseAsync(await r.arrayBuffer(),new URL('.',path).href)).scene;
 }finally{clearTimeout(timer);}
}

export function prepareNetLoft(model,{shadows=false}={}){
 const root=model.getObjectByName('NetLoft_Authored');
 if(!root)throw Error('Net Loft missing authored root');
 let count=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  count++;
  o.receiveShadow=true;o.castShadow=shadows;
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   mat.userData.keepPhysical=true;mat.userData.keepPhysicalStrict=true;
   if(mat.map)mat.map.anisotropy=4;
   if(mat.normalMap)mat.normalMap.anisotropy=4;
  }
 });
 if(!count)throw Error('Net Loft has no mesh');
 model.name=NET_LOFT_NAME;
 return model;
}
