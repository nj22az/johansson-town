import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {SHIOSAKI_BREAKWATER as plan,mainlandLandMass,mainlandSurface,mainlandWorld,mainlandLocal,shoreZ,shiosakiLaunchPose,distanceToShiosakiBreakwater} from '../src/world/mainland-plan.js';
import {buildShiosakiTerrain} from '../src/world/mainland-terrain.js';
import {buildShiosakiBreakwater,fetchArmour,SHIOSAKI_ARMOUR_PLACEMENTS as units} from '../src/world/mainland-breakwater.js';
import {installDOM} from './fixtures.mjs';

test('the east arm ties into land and prevents the player skiff passing through its armour',()=>{
 const [landX,landZ]=plan.spine[0],end=plan.spine.at(-1);
 assert.ok(landZ>shoreZ(landX));
 assert.equal(mainlandSurface(...mainlandWorld(...end)),null,'no accidental walking strip across the water');
 assert.ok(mainlandLandMass(...mainlandWorld(...end)));
 assert.equal(mainlandLandMass(...mainlandWorld(7,-24),1.25),false,'approach water remains navigable');
 for(const {x,z} of units)assert.ok(mainlandLandMass(...mainlandWorld(x,z),.75));
 const terrain=buildShiosakiTerrain(new THREE.Group());
 assert.equal(terrain.getObjectByName('Salt-streaked angular rock at both shoulders'),undefined);
 assert.ok(terrain.getObjectByName('East wavebreaker · rubble core and two bedding shelves'));
});
test('both directions clear the wavebreaker by more than five metres at the hull envelope',()=>{
 let clearance=Infinity;
 for(const direction of ['town','mainland'])for(let i=0;i<=2000;i++){
  const pose=shiosakiLaunchPose(i/2000,direction);
  const local=mainlandLocal(pose.x,pose.z);
  // 4.9 m contains the loaded launch hull, deck fittings and fenders in either heading.
  clearance=Math.min(clearance,distanceToShiosakiBreakwater(...local)-plan.navigationRadius-4.9);
 }
 assert.ok(clearance>5,'minimum clearance '+clearance);
});
test('the real packed Blender blocks fit the ledges and appear only after complete decoding',async(t)=>{
 const {readFileSync}=await import('node:fs');
 const prior={Window:globalThis.Window,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap,fetch:globalThis.fetch,location:globalThis.location,window:globalThis.window,document:globalThis.document};
 t.after(()=>Object.assign(globalThis,prior));
 const {fetch}=globalThis;
 installDOM();globalThis.Window=Object;globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:512,height:512});
 globalThis.fetch=(path,options)=>{
  if(typeof path==='string'&&path.startsWith('https:')&&new URL(path).pathname.endsWith('/shiosaki-armour.glb'))
   return Promise.resolve(new Response(readFileSync(new URL('../assets/models/shiosaki/shiosaki-armour.glb',import.meta.url))));
  return fetch(path,options);
 };
 const root=new THREE.Group(),arm=buildShiosakiBreakwater(root,{loadArmour:fetchArmour});
 assert.equal(arm.fallback.visible,true);
 assert.equal(await arm.ready,true);
 assert.equal(arm.fallback.visible,false);
 const loaded=root.getObjectByName('Armour · Blender concrete units');
 assert.deepEqual(loaded.children.map(o=>o.count),[11,10,15]);
 let triangles=0;
 for(const batch of loaded.children){
  assert.ok(batch.material.map?.isTexture);
  assert.ok(batch.geometry.boundingBox.min.y>=-.025,'each shape originates at its bed');
  triangles+=batch.count*(batch.geometry.index?.count??batch.geometry.attributes.position.count)/3;
 }
 assert.ok(triangles<58000,'mobile armour budget, got '+triangles);
});
test('offline has a coherent armour silhouette and keeps the navigation mask',async()=>{
 const root=new THREE.Group(),arm=buildShiosakiBreakwater(root,{loadArmour:()=>Promise.reject(Error('offline'))});
 assert.equal(await arm.ready,false);
 assert.equal(arm.fallback.visible,true);
 assert.equal(arm.fallback.children.reduce((sum,o)=>sum+o.count,0),units.length);
});
