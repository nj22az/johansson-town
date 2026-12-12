import * as THREE from '../../vendor/three.module.js';
import {buildAvatar} from '../avatars/build.js';
import {CAST_RECIPES} from '../avatars/cast.js';
import {playerRecipe,savePlayerRecipe} from '../avatars/actors.js';

import {PARTS} from '../avatars/recipe.js';
import {labelFor} from '../avatars/wardrobe-catalogue.js';

const hairNames={sidepart:'Side part',sweptponytail:'Swept ponytail',longbraids:'Long braids',twinbuns:'Twin buns',longfringe:'Long fringe',softbob:'Soft bob',tiedback:'Tied back',softwave:'Soft wave',sweptmop:'Swept mop'};

// Only the top changes. Shorts, shoes, hat, belt and the player's face stay theirs.
const shirt=(id,name,price,top,topColour,accent,pattern='none',under='none')=>
 Object.freeze({id,name,price,fit:Object.freeze({top,topColour,accent,pattern,under})});
const original=CAST_RECIPES.Johansson.outfit;
export const SHIRTS=Object.freeze([
 shirt('tide','Tide stripe tee',480,'tee','#244868','#f4f1ea','stripes'),
 shirt('guava','Guava polo',780,'contrastpolo','#bd5344','#fff0d6'),
 shirt('moss','Market check shirt',980,'shirt','#397368','#e9d8a2','check'),
 shirt('ferry','Night ferry jacket',1150,'jacket','#243956','#e8ae48'),
 shirt('coral','Coral reef kariyushi',1080,'kariyushi','#a23d52','#fff1c8','aloha','tank'),
 shirt('lagoon','Lagoon hibiscus',980,'kariyushi','#007675','#fff2ab','aloha','tank'),
 shirt('sunset','Tangerine sunset',1080,'kariyushi','#cf592c','#ffe19d','aloha'),
 shirt('plum','Plum blossom night',1180,'kariyushi','#66385a','#ffbad2','aloha','tank'),
 shirt('surf','Sea glass',960,'kariyushi','#92cfc9','#04555c','aloha'),
 shirt('pine','Pineapple grove',990,'kariyushi','#f4be56','#854338','aloha','tank'),
 shirt('ink','Midnight ferry',1280,'kariyushi','#192e43','#d2f3ed','aloha'),
 shirt('shell','Shell pink',1050,'kariyushi','#efaba3','#aa293f','aloha','tank'),
 shirt('mangrove','Mangrove shade',1180,'kariyushi','#23543c','#edcb68','aloha'),
 shirt('home','Blue Hawaiian shirt',0,original.top,original.topColour,original.accent,original.pattern,original.under)
]);
export const restoreShirts=ids=>SHIRTS.filter(s=>s.price&&Array.isArray(ids)&&ids.includes(s.id)).map(s=>s.id);
export const wearing=(r,s)=>Object.entries(s.fit).every(([k,v])=>r.outfit[k]===v);
export const dressed=(r,s)=>({...r,outfit:{...r.outfit,...s.fit}});

// Render a front and a back view together. The live player is untouched until
// checkout. Reuse this context while browsing and release it on leaving.
export function fittingRoom({state,show,body,close,spend,save,changed}){
 let renderer;
 function dispose(){renderer?.dispose();renderer?.forceContextLoss();renderer=null;}
 function preview(recipe,label,portrait=false){
  if(typeof WebGL2RenderingContext==='undefined')return;
  const a=buildAvatar(recipe,{shadows:false,faceSize:512});
  try{
   if(!renderer){
    renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(640,388,false);renderer.setClearColor(0xe4f0e9);
   }
   const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xfff6e8,2.2);
   sun.position.set(3,5,4);scene.add(a.root,new THREE.HemisphereLight(0xffffff,0xdfd7c8,2.1),sun);
   const h=a.height,R=a.measure.Rh;
   const half=portrait?R*(recipe.outfit.hat==='straw'?2.45:2.08):h*.38,w=half*320/388;
   const y=portrait?a.measure.headCentre:h*.66;
   const camera=new THREE.OrthographicCamera(-w,w,half,-half,.1,12);
   camera.position.set(0,y,4);camera.lookAt(0,y,0);
   renderer.setScissorTest(true);
   for(const i of [0,1]){
    a.root.rotation.y=i?Math.PI-.42:.16;
    renderer.setViewport(i*320,0,320,388);renderer.setScissor(i*320,0,320,388);
    renderer.render(scene,camera);
   }
   const canvas=renderer.domElement;
   canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label+' · front and back');
   canvas.style.cssText='position:static;inset:auto;display:block;width:100%;max-width:43dvh;height:auto;margin:0 auto 12px;border-radius:16px';
   body.append(canvas);
  }catch{dispose();}finally{a.dispose();renderer?.renderLists.dispose();}
 }
 function mirror(slot){
  const r=playerRecipe(),hat=slot==='hat',choices=PARTS[slot];
  const title=hat?'Hats':'Hairstyles',current=hat?r.outfit.hat:r.hair.style;
  const label=id=>hat?labelFor('hat',id):hairNames[id]||id[0].toUpperCase()+id.slice(1);
  function tryOn(id,bare=false){
   const next=hat?{...r,outfit:{...r.outfit,hat:id}}:{...r,hair:{...r.hair,style:id}};
   const buttons=[['Apply '+(hat?'hat':'hairstyle'),()=>{
    savePlayerRecipe(next);
    const saved=playerRecipe();
    if((hat?saved.outfit.hat:saved.hair.style)!==id){
     show(title,'Could not save your look on this device.',[['Close',close]]);return;
    }
    changed();save();open(false);
   },id===current]];
   if(!hat&&r.outfit.hat!=='none')buttons.push([bare?'Preview with hat':'Preview without hat',()=>tryOn(id,!bare)]);
   buttons.push(['Back to wardrobe',()=>open(false)],['Leave',close]);
   show(title,bare?'Preview only · Your hat stays equipped.':'Choose a look at the mirror.',buttons);
   const select=document.createElement('select');
   select.setAttribute('aria-label',title);
   select.style.cssText='display:block;width:100%;margin:0 auto 10px;padding:10px;font:inherit;border:1px solid #769088;border-radius:12px;color:#23483f;background:#fff9e9';
   for(const choice of choices){
    const option=document.createElement('option');
    option.value=choice;option.textContent=label(choice)+(choice===current?' · Current':'');select.append(option);
   }
   select.value=id;select.onchange=()=>tryOn(select.value,bare);body.append(select);
   preview(bare?{...next,outfit:{...next.outfit,hat:'none'}}:next,label(id),true);
   select.focus();
  }
  tryOn(current);
 }
 function open(shop,canBuy=()=>true){
  const owns=s=>!s.price||state.shirts.includes(s.id);
  const items=shop?SHIRTS:SHIRTS.filter(owns);
  const title=shop?'Harbour Threads':'Bedroom wardrobe';
  function view(i){
   const item=items[i],r=playerRecipe(),owned=owns(item),on=wearing(r,item);
   const price=owned?'Owned':'¥'+item.price;
   function wear(){
    if(!owns(item)){
     if(!shop||!canBuy()){show(title,'The till is closed.',[['Leave',close]]);return;}
     // spend saves the receipt and wallet. Include ownership in the same save.
     state.shirts.push(item.id);
     if(!spend(item.price,'Harbour Threads · '+item.name)){state.shirts.pop();return;}
    }
    const next=dressed(playerRecipe(),item);
    savePlayerRecipe(next);
    if(!wearing(playerRecipe(),item)){
     show(title,'The shirt is yours, but the outfit could not be saved on this device.',[['Close',close]]);return;
    }
    changed();
    const saved=save();
    show(title,item.name+' · Now wearing'+(saved?'':' · Saving unavailable'),[['Done',close],['Keep browsing',()=>view((i+1)%items.length)]]);
   }
   const buttons=[[on?'Wearing now':owned?'Wear this shirt':'Buy & wear · '+price,wear,on]];
   if(items.length>1)buttons.push(['‹ Previous',()=>view((i+items.length-1)%items.length)],['Next ›',()=>view((i+1)%items.length)]);
   if(!shop)buttons.push(['Hairstyles',()=>mirror('hair')],['Hats',()=>mirror('hat')]);
   buttons.push(['Leave',close]);
   const hint=shop?'J-Mart':items.length===1?'Find more at J-Mart in Kitahama.':'Your collection';
   show(title,item.name+' · '+price+'\n'+hint+'   '+(i+1)+' / '+items.length,buttons);
   if(body&&items.length>2){
    const select=document.createElement('select');
    select.setAttribute('aria-label','Choose a shirt');
    select.style.cssText='display:block;width:100%;margin:0 auto 8px;padding:8px;font:inherit;border:1px solid #769088;border-radius:12px;color:#23483f;background:#fff9e9';
    items.forEach((s,j)=>{
     const option=document.createElement('option');
     option.value=String(j);option.textContent=s.name+(owns(s)?' · Owned':' · ¥'+s.price);select.append(option);
    });
    select.value=String(i);select.onchange=()=>view(Number(select.value));body.append(select);
   }
   preview(dressed(r,item),item.name);
  }
  view(0);
 }
 return {open,dispose};
}
