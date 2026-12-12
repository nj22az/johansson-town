import {assetURL} from '../../assets.js';

// Share each decode across the cards that use it. Existing paper designs
// remain in place when an offline browser cannot retrieve the new sheet.
const sheets=new Map();
function load(name){
 if(!globalThis.Image)return Promise.resolve(null);
 if(!sheets.has(name))sheets.set(name,new Promise(resolve=>{
  const image=new Image();
  const finish=value=>{
   clearTimeout(timer);
   image.onload=image.onerror=null;
   if(!value)sheets.delete(name);
   resolve(value);
  };
  const timer=setTimeout(()=>finish(null),6000);
  image.onerror=()=>finish(null);
  image.onload=()=>finish(image);
  image.src=assetURL('graphics/konbini/'+name+'.webp');
 }));
 return sheets.get(name);
}
export function readyIllustrations(){return Promise.all(sheets.values());}

export function paintSheet(map,name,draw){
 const canvas=map.image;
 let disposed=false;
 const cancel=()=>{disposed=true;};
 map.addEventListener('dispose',cancel);
 load(name).then(image=>{
  map.removeEventListener('dispose',cancel);
  if(!image||disposed)return;
  draw(canvas.getContext('2d'),image);
  map.needsUpdate=true;
  map.userData.sakuraPrint=name;
 });
 return map;
}

export function illustrate(map,name,source){
 return paintSheet(map,name,(ctx,image)=>{
  const {width,height}=map.image;
  ctx.clearRect(0,0,width,height);
  ctx.drawImage(image,...source,0,0,width,height);
 });
}
