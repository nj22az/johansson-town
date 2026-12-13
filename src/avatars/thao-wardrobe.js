import {assetURL} from '../assets.js';
import {unpackOutfit} from './thao-pack.js';

export const THAO_PACK_VERSION='fa77251da2';
export const THAO_LOOK_KEY='johansson-town-thao-outfit';
export const EVERYDAY='T1-B2-S1';
const isLook=code=>typeof code==='string'&&/^(T[1-5]-B[1-5]|D[1-3])-S[1-3]$/.test(code);
const activities=['swim','towel','afterbath'];
const worn=new Set();
let wardrobe=null,selection=0;
function saved(){
 try{const code=globalThis.localStorage?.getItem(THAO_LOOK_KEY);if(isLook(code))return code;}catch{}
 return EVERYDAY;
}
export function thaoLook(){return wardrobe?.code??EVERYDAY;}

// A single download contains only dressed exports. Decode the current look and the
// three automatic changes up front so wear() can remain synchronous during play.
export async function prepareThaoWardrobe(parse,signal){
 const response=await fetch(assetURL('avatars/island/thao-outfits.bin?v='+THAO_PACK_VERSION),{signal});
 if(!response.ok)throw Error('Wardrobe HTTP '+response.status);
 const bytes=await response.arrayBuffer();
 const read=async code=>parse(await unpackOutfit(bytes,code));
 const code=saved(),main=await read(code);
 const clothes=async key=>{
  const model=await read(key);
  return model.parts.filter(p=>/^0[89]|^10/.test(p.name));
 };
 const special=new Map(await Promise.all(activities.map(async key=>[key,await clothes(key)])));
 wardrobe={code,clothes,special,parts:main.parts.filter(p=>/^0[89]|^10/.test(p.name))};
 return main;
}
export function currentClothes(context){
 return context==='clothes'?wardrobe?.parts:wardrobe?.special.get(context);
}
export function watchThao(f){worn.add(f);return ()=>worn.delete(f);}

export async function setThaoLook(code){
 if(!isLook(code))throw Error('Choose a dressed outfit.');
 if(!wardrobe)throw Error('Wardrobe unavailable.');
 const id=++selection;
 if(code===wardrobe.code)return code;
 const next=await wardrobe.clothes(code);
 if(id!==selection)return wardrobe.code;
 const previous=wardrobe.parts;
 // A blocked write must not be reported to the player as a saved outfit.
 globalThis.localStorage?.setItem(THAO_LOOK_KEY,code);
 wardrobe.code=code;wardrobe.parts=next;
 for(const refresh of worn)refresh();
 for(const part of previous)part.geometry.dispose();
 globalThis.dispatchEvent?.(new Event('johansson-appearance-change'));
 return code;
}
