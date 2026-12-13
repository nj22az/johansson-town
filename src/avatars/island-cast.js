import * as THREE from '../../vendor/three.module.js';
import {GLTFLoader} from '../../vendor/GLTFLoader.js';
import {assetURL} from '../assets.js';
import {celFrom} from '../render/cel.js';
import {joinKikkouSurface} from '../render/kikkou-ids.js';
import {baseRecipe} from './cast.js';
import {prepareThaoWardrobe,currentClothes,watchThao,thaoLook} from './thao-wardrobe.js';

// Only the dressed exports are shipped. These revisions are the first ten digits of each GLB's SHA-256.
export const ISLAND_CAST=Object.freeze({Thao:'c1f8274a96'});
const cast=new Map(),pending=new Map();
async function parseIslandModel(bytes){
 const {scene}=await new GLTFLoader().parseAsync(bytes,'');
 scene.updateMatrixWorld(true);
 const parts=[];
 scene.traverse(o=>{if(o.isSkinnedMesh)parts.push(o);});
 const joints=parts[0]?.skeleton.bones||[];
 const rest=Object.fromEntries(joints.map(b=>[b.name,b.getWorldPosition(new THREE.Vector3())]));
 for(const key of ['Hips','Neck','Head','UpperArm','Forearm','Hand','Thigh','Shin','Foot']){
  for(const side of ['Hips','Neck','Head'].includes(key)?['']:['L','R'])if(!rest[key+side])throw Error('Missing '+key+side);
 }
 if(!parts.every(p=>p.geometry.attributes.color&&p.skeleton.bones.length===joints.length))throw Error('Invalid character meshes');
 return {parts,rest,joints};
}
export async function loadIslandCast({timeout=9000,search=globalThis.location?.search||''}={}){
 if(new URLSearchParams(search).get('islandCast')==='0')return [];
 const tasks=Object.entries(ISLAND_CAST).map(([name,version])=>{
  if(cast.has(name))return;
  if(!pending.has(name))pending.set(name,(async()=>{
   const request=new AbortController(),timer=setTimeout(()=>request.abort(),timeout);
   try{
    if(name==='Thao'&&typeof DecompressionStream==='function'){
     try{cast.set(name,await prepareThaoWardrobe(parseIslandModel,request.signal));return;}
     catch(error){console.warn('Using Thao’s everyday outfit:',error.message);}
    }
    const path='avatars/island/'+name.toLowerCase()+'.glb?v='+version;
    const response=await fetch(assetURL(path),{signal:request.signal});
    if(!response.ok)throw Error('HTTP '+response.status);
    cast.set(name,await parseIslandModel(await response.arrayBuffer()));
   }catch(error){console.warn('Using the drawn model for '+name,error);}
   finally{clearTimeout(timer);pending.delete(name);}
  })());
  return pending.get(name);
 });
 await Promise.all(tasks);
 return [...cast.keys()];
}

// Deliberate custom faces in the maker still take precedence. Changing clothes keeps the approved character.
export function islandModel(recipe){
 const model=cast.get(recipe.name);
 if(!model)return null;
 const original=baseRecipe(recipe.name);
 return Object.keys(original).every(k=>k==='profile'||k==='swim'||k==='outfit'||JSON.stringify(original[k])===JSON.stringify(recipe[k]))?model:null;
}

// Thao's approved town bind measured 1.557391 m from ground to scalp.
// Apply her barefoot height to every segment, including seat and reach targets.
// The hair sits above the scalp. It does not determine the size of the face.
const THAO_REFERENCE=1.557391;
const THAO_SOLE=.002066628; // bare sole above the Blender origin, metres
export function islandMeasure(m){
 const k=m.H/THAO_REFERENCE,hipY=.704*k,neckY=1.168*k,headY=1.239*k;
 const foot=.086*k,thigh=(hipY-foot)/2,torso=neckY-hipY,Rh=(m.H-headY)/(2*m.headSY);
 return {...m,leg:hipY,foot,hipY,thigh,shin:thigh,torso,chestY:hipY+torso*.54,neckY,neck:headY-neckY,headY,
  Rh,headCentre:headY+Rh*m.headSY*.94,shoulderX:.163*k,shoulderY:neckY-.07*k,hipX:.084*k};
}

const V=THREE.Vector3,M=THREE.Matrix4;
const shift=p=>new M().makeTranslation(p.x,p.y,p.z);
const scale=(x,y=x,z=x)=>new M().makeScale(x,y,z);
const at=p=>shift(p.clone().negate());

// Bind in the game's arms-down pose. Inverse binds take an authoring-space point directly into
// its animated joint's local frame. The GLB's demonstration clip never runs over a game action.
function bindToTown(model,avatar){
 const {rest:r,joints}=model,{bones,measure:m}=avatar;
 const original=avatar.body.skeleton;
 const inverse=b=>original.boneInverses[original.bones.indexOf(b)];
 const anchor=b=>new V().setFromMatrixPosition(inverse(b).clone().invert());
 const matrices={},targets={},digits=[];
 function attach(key,bone,matrix){targets[key]=bone;matrices[key]=matrix;}
 const k=m.H/THAO_REFERENCE;
 const torso=shift(anchor(bones.hips)).multiply(scale(m.shoulderX/r.UpperArmL.x,m.torso/(r.Neck.y-r.Hips.y),k)).multiply(at(r.Hips));
 for(const key of ['Root','Hips','Spine','Chest','Neck','ClavicleL','ClavicleR']){
  const b=bones[key.startsWith('Clavicle')?'chest':key.toLowerCase()];
  attach(key,b,inverse(b).clone().multiply(torso));
 }
 const scalp=model.parts.find(p=>p.name.startsWith('01_')).geometry.attributes.position;
 const crown=new THREE.Box3().setFromBufferAttribute(scalp).max.y;
 const head=scale((m.H-m.headY)/(crown-r.Head.y)).multiply(at(r.Head));
 for(const key of ['Head','Bun'])attach(key,bones.head,head);
 for(const side of ['L','R']){
  const s=side==='L'?1:-1;
  function segment(a,b,from,to){
   const src=r[b+side].clone().sub(r[a+side]),target=anchor(bones[to+side]).sub(anchor(bones[from+side]));
   const size=target.length()/src.length();
   const q=new THREE.Quaternion().setFromUnitVectors(src.normalize(),target.normalize());
   const turn=new M().makeRotationFromQuaternion(q);
   attach(a+side,bones[from+side],turn.clone().premultiply(scale(k,size,k)).multiply(at(r[a+side])));
   return turn;
  }
  segment('Thigh','Shin','thigh','knee');segment('Shin','Foot','knee','foot');
  const foot=scale(m.foot/(r['Foot'+side].y-THAO_SOLE)).multiply(at(r['Foot'+side]));
  for(const key of ['Foot','Toe'])attach(key+side,bones['foot'+side],foot);
  segment('UpperArm','Forearm','shoulder','elbow');
  const hand=segment('Forearm','Hand','elbow','hand').multiply(scale(k)).multiply(at(r['Hand'+side]));
  attach('Hand'+side,bones['hand'+side],hand);
  for(const digit of ['Index','Middle','Ring','Little','Thumb']){
   let parent=bones['hand'+side],prior=new V();
   for(let j=1;j<=3;j++){
    const key=digit+'0'+j+side;if(!r[key])continue;
    const pivot=r[key].clone().applyMatrix4(hand),b=new THREE.Bone();
    b.name=key;b.position.copy(pivot).sub(prior);parent.add(b);
    attach(key,b,at(pivot).multiply(hand));digits.push({b,s,side,digit,j});
    prior=pivot;parent=b;
   }
  }
 }
 const skeleton=new THREE.Skeleton(joints.map(b=>targets[b.name]),joints.map(b=>matrices[b.name]));
 return {skeleton,digits};
}

export function wearIslandModel(model,avatar,shadows){
 const {skeleton,digits}=bindToTown(model,avatar),group=new THREE.Group(),keys=new Map();
 group.name='Island · '+avatar.recipe.name;
 const material=celFrom(new THREE.MeshStandardMaterial({vertexColors:true,side:THREE.DoubleSide}),{bands:'soft3'});
 const layers=[],custom=[],original=baseRecipe(avatar.recipe.name).outfit;
 const clothing=/^(08|09|10)/;
 // The head and all animated controls stay in place when garments change.
 // The body mesh follows the outfit, as each export removes only the covered faces.
 function add(part,layer=false){
  const mesh=new THREE.SkinnedMesh(part.geometry,material);
  if(part.morphTargetDictionary)mesh.morphTargetDictionary={...part.morphTargetDictionary};
  mesh.name=part.name;mesh.frustumCulled=false;mesh.castShadow=shadows;mesh.receiveShadow=false;
  mesh.bind(skeleton,new M());group.add(mesh);
  if(layer)layers.push(mesh);
  if(!/^(08_[TD]|09|10)/.test(mesh.name))joinKikkouSurface(mesh,group);
  for(const [key,i] of Object.entries(part.morphTargetDictionary||{}))keys.set(key,v=>{mesh.morphTargetInfluences[i]=v;});
 }
 for(const part of model.parts)if(!clothing.test(part.name))add(part);
 let displayed=null;
 function wear(context){
  let parts=currentClothes(context);
  if(!parts&&context==='clothes')parts=model.parts.filter(p=>clothing.test(p.name));
  if(!parts)return false;
  if(displayed===parts)return true;
  for(const node of layers)node.removeFromParent();
  for(const g of custom)g.dispose();
  layers.length=custom.length=0;
  for(const part of parts){
   // A colour chosen in the external Studio applies to the actual skinned garment.
   const key=/^08_[TD]/.test(part.name)?'topColour':/^09_D/.test(part.name)?'topColour':/^09/.test(part.name)?'bottomColour':/^10/.test(part.name)?'shoes':null;
   const tone=key&&avatar.recipe.outfit[key];
   if(context==='clothes'&&tone&&tone!==original[key]){
    const geometry=part.geometry.clone(),attr=geometry.attributes.color,tint=new THREE.Color(tone);
    const c=new THREE.Color();
    for(let i=0;i<attr.count;i++){
     c.fromBufferAttribute(attr,i).lerp(tint,.8);attr.setXYZ(i,c.r,c.g,c.b);
    }
    custom.push(geometry);add({name:part.name,geometry},true);
   }else add(part,true);
  }
  displayed=parts;
  group.userData.outfit=context==='clothes'?thaoLook():context;
  return true;
 }
 wear('clothes');
 const unwatch=watchThao(()=>{if(avatar.outfit==='clothes')wear('clothes');});
 avatar.root.add(group);
 const set=(key,v)=>keys.get(key)?.(THREE.MathUtils.clamp(v,0,1));
 function update({expression,blink=0,talk=0,accent=0}){
  const happy=['happy','laugh','laughing','joy','excited','smile','grin','pleased','love'].includes(expression);
  const sad=['sad','angry','frown','worried','upset'].includes(expression);
  const wide=['surprised','shocked','scared'].includes(expression);
  const grin=happy?.94:sad||wide?0:.18,closed=['sleep','sleeping','asleep'].includes(expression)?1:Number(blink)||0;
  set('Smile dimples',grin);set('Pout',sad&&!talk?.65:0);
  set('Soften smile',sad&&!talk?.35:1-Math.max(wide?.84:grin,talk*.95));
  for(const side of ['L','R']){
   set('Blink.'+side,closed);
   set('Cheek lift.'+side,(1-closed)*(grin*.36+(expression==='angry'?.29:0)));
   set('Brow up.'+side,wide?.97:sad?.14:grin*.22+accent*(side==='L'?.5:.28));
  }
 }
 function grip(which,amount,shape){
  for(const {b,s,side,digit,j} of digits)if(side===which){
   const bend=shape==='hook'&&digit!=='Index'?0:amount;
   b.rotation.z=-s*(digit==='Thumb'?.36:1)*(.08+bend*(j===2?1.3:1.02));
  }
 }
 for(const s of ['L','R'])grip(s,0);
 return {group,update,grip,wear,dispose(){unwatch();for(const g of custom)g.dispose();group.removeFromParent();skeleton.dispose();material.dispose();}};
}
