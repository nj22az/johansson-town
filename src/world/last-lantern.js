import * as THREE from '../../vendor/three.module.js';
import {assetURL} from '../assets.js';
import {applyCelShading} from '../render/cel.js';
import {lanternGlow,poolGlow} from '../render/dusk.js';
import {createLightPools,createLampHalos} from './light-pools.js';
import {AIRPORT_ISLAND} from './airport-island.js';
import {airportWorld} from './airport-ground.js';
import {SEA_LEVEL} from './ocean.js';
import {LAST_LANTERN as L,LAST_LANTERN_TITLE,LAST_LANTERN_SHOP,LANTERN_SOLIDS,lanternIsland} from './last-lantern-plan.js';

const WOOD=[0xa77851,0xb47d54,0x966b4b,0xc19162,0xa68158];
export const LANTERN_MODEL='models/last-lantern/last-lantern-k1.glb';
const box=(group,name,size,p,color)=>{
 const m=new THREE.Mesh(new THREE.BoxGeometry(...size),new THREE.MeshStandardMaterial({color,roughness:.89}));
 m.name=name;m.position.set(...p);m.receiveShadow=true;m.userData.staticProp=true;
 group.add(m);return m;
};
function cabinRoot(root){
 const g=new THREE.Group();
 g.position.set(L.u,L.base,L.v);g.rotation.y=L.yaw;root.add(g);return g;
}
export function buildLastLanternFar(root){
 const g=cabinRoot(root);g.name='The Last Lantern · distant roofline';
 // Keep this removable. Static batching would copy the low-detail roof and deck
 // out of the group and leave them cutting through the real cabana on arrival.
 g.userData.dynamicProp=true;
 box(g,'Raised deck',[9.15,.42,5.95],[0,.14,.12],0xa37a50);
 box(g,'Sheltered counter',[5,1.1,.65],[0,.9,-.45],0x367b76);
 // Two roof pitches, with the same ridge direction and span as the Blender model.
 for(const side of [-1,1]){
  const m=box(g,'Thatch roof pitch',[9.1,.20,4.34],[0,3.84,side*1.72],0xb18a52);
  m.rotation.x=side*.65;
 }
 return g;
}

let source;
export async function fetchLastLantern(){
 if(!source)source=Promise.all([import('../../vendor/GLTFLoader.js'),import('meshoptimizer/decoder')])
  .then(([{GLTFLoader},{MeshoptDecoder}])=>new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(assetURL(LANTERN_MODEL)))
  .then(gltf=>gltf.scene).catch(err=>{source=null;throw err;});
 return (await source).clone(true);
}
export function lanternCollider([id,x,z,w,d,top]){
 const [wx,wz]=airportWorld(...lanternIsland(x,z));
 const atGround=id==='entry lantern';
 const minY=SEA_LEVEL+(atGround?L.base-.28:L.deckTop-.025);
 return {id:'Last Lantern '+id,x:wx,z:wz,yaw:AIRPORT_ISLAND.yaw+L.yaw,w,d,minY,height:top+.03};
}
export function buildLastLantern({world,register,onAction,loadModel=typeof Window!=='undefined'&&window instanceof Window?fetchLastLantern:null}){
 const root=world.airportIsland.group,g=cabinRoot(root);
 g.name=LAST_LANTERN_TITLE;
 const clock=minutes=>{
  const glow=lanternGlow(minutes);
  for(const material of lanterns)material.emissiveIntensity=.08+glow*.92;
  heads.update(glow);pools.update(poolGlow(minutes));
 };
 // One deck entry. Short landing laid over the sand and three solid timber treads.
 for(const [i,s] of L.steps.entries()){
  const n=i===3?4:1,w=s.x1-s.x0,d=(s.z1-s.z0)/n;
  for(let j=0;j<n;j++)
   box(g,i===3?'Landing plank':'Entry tread',[w,.12,d-.006],
       [0,s.top-L.base-.06,s.z0+(j+.5)*d],WOOD[(i+j)%WOOD.length]);
 }
 // The imported stair stringers were sized to the studio ground; these bear on Kitano sand.
 for(const x of [-.88,.88]){
  const beam=box(g,'Stair stringer',[.13,.14,1.04],[x,.02,3.60],0x815b3d);
  beam.rotation.x=.40;
 }
 for(const x of [-.93,.93])box(g,'Landing sleeper',[.18,.12,.84],[x,-.21,4.43],0x815b3d);
 world.colliders.push(...LANTERN_SOLIDS.map(lanternCollider));

 const lanterns=new Set();
 const heads=createLampHalos(g,[{x:-1.45,y:.884,z:4.10,size:.85}],{strength:.45});
 const pools=createLightPools(g,[
  {x:-.64,y:1.22-L.base,z:3.87,radius:.56},
  {x:-.44,y:L.deckTop-L.base,z:2.84,radius:.86},
 ],{strength:.28});
 (world.hourly??=[]).push(clock);
 const prompts=[];
 const worldPoint=(x,y,z)=>{const [a,b]=airportWorld(...lanternIsland(x,z));return [a,SEA_LEVEL+y,b];};
 const prompt=(x,z,label,action)=>{
  const o=new THREE.Object3D();
  o.position.set(...worldPoint(x,L.deckTop+1,z));o.userData.sameLevel=true;
  world.group.add(o);register(o,label,action);prompts.push(o);if(loadModel)o.userData.visualReady=false;return o;
 };
 prompt(...L.shop,'Order at The Last Lantern',()=>onAction('airport-shop',LAST_LANTERN_TITLE,LAST_LANTERN_SHOP)).userData.reach=2;
 // Keep the seat against its actual mesh position; stand in the clear guest aisle.
 for(const [i,x,z] of [[0,-.62,.69],[1,.65,.32],[2,1.94,.32],[3,-1.89,.29]]){
  const stand=z+.66;
  const a=prompt(x,z,'Sit on a bar stool',()=>onAction('seat',LAST_LANTERN_TITLE,'You sit in the shade and listen for the ferry across the bay.'));
  a.userData.reach=1.6;a.userData.promptPenalty=.28;
  a.userData.seat={id:`last-lantern-stool-${i}`,position:worldPoint(x,L.deckTop,z),stand:worldPoint(x,L.deckTop,stand),
   surfaceY:SEA_LEVEL+L.deckTop+.734,eyeY:SEA_LEVEL+L.deckTop+1.39,yaw:AIRPORT_ISLAND.yaw+L.yaw,pitch:0};
 }
 clock(world.minutes??720);
 const ready=loadModel?.().then(model=>{
  model.name='The Last Lantern · Blender cabana';
  model.traverse(o=>{
   if(!o.isMesh)return;
   o.receiveShadow=true;o.userData.walkSurface=false;
   if(o.material.name==='Lantern glow'){
    o.material=o.material.clone();o.material.emissive.set(0xff9a43);lanterns.add(o.material);
   }
  });
  // This asset is fetched only with the near district. It may resolve after Kitano's shading pass.
  applyCelShading(model);
  model.traverse(o=>{if(o.isMesh&&o.material.name==='Lantern glow')lanterns.add(o.material);});
  g.add(model);for(const p of prompts)p.userData.visualReady=true;clock(world.minutes??720);
  return model;
 }).catch(error=>{console.warn('The Last Lantern model could not load',error);return null;});
 return {group:g,ready};
}
