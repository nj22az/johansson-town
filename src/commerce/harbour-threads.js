import * as THREE from '../../vendor/three.module.js';
import {buildAvatar} from '../avatars/build.js';
import {CAST_RECIPES} from '../avatars/cast.js';
import {playerRecipe,savePlayerRecipe} from '../avatars/actors.js';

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
 function preview(recipe,label){
  if(typeof WebGL2RenderingContext==='undefined')return;
  const a=buildAvatar(recipe,{shadows:false,faceSize:512});
  try{
   if(!renderer){
    renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
    renderer.setSize(640,388,false);renderer.setClearColor(0xe4f0e9);
   }
   const scene=new THREE.Scene(),sun=new THREE.DirectionalLight(0xfff6e8,2.2);
   sun.position.set(3,5,4);scene.add(a.root,new THREE.HemisphereLight(0xffffff,0xdfd7c8,2.1),sun);
   const h=a.height,half=h*.38,w=half*320/388;
   const camera=new THREE.OrthographicCamera(-w,w,half,-half,.1,12);
   camera.position.set(0,h*.66,4);camera.lookAt(0,h*.66,0);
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
   buttons.push(['Leave',close]);
   const hint=shop?'Johansson Mart':items.length===1?'Find more at Johansson Mart in Kitahama.':'Your collection';
   show(title,item.name+' · '+price+'\n'+hint+'   '+(i+1)+' / '+items.length,buttons);
   preview(dressed(r,item),item.name);
  }
  view(0);
 }
 return {open,dispose};
}
