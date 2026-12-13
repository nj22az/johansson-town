import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {readFileSync} from 'node:fs';
import {installDOM} from './fixtures.mjs';
import {buildMainlandResidentialLane,MAINLAND_HOME_PLOTS} from '../src/world/mainland-residential-lane.js';
import {SHIOSAKI_COOP,buildShiosakiCoop} from '../src/world/mainland-coop.js';
import {shiosakiStreetAt} from '../src/world/mainland-plan.js';
import {fetchShiosakiRemodel} from '../src/world/shiosaki-remodel-asset.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';

test('authored home shells leave addresses, door cells and circulation in the game',async(t)=>{
 const before=buildMainlandResidentialLane({parent:new THREE.Group(),colliders:[]});
 assert.equal(before.sites.length,8);
 assert.deepEqual(before.sites.map(s=>s.id),MAINLAND_HOME_PLOTS.map(p=>p.id));
 const {world,restore}=loadFixture(t);
 const after=buildMainlandResidentialLane({parent:world,colliders:[],loadHomes:()=>fetchShiosakiRemodel('fukugi-homes')});
 assert.equal(await after.ready,true,'measured packed shell accepted');
 assert.equal(after.group.getObjectByName('Fukugi Terrace · offline house shells').visible,false);
 assert.deepEqual(after.sites,before.sites);
 assert.deepEqual(after.colliders,before.colliders);
 const vao=after.group.getObjectByName('Fukugi_Authored');
 const batches=[];vao.traverse(o=>{if(o.isMesh)batches.push(o);});
 assert.ok(batches.length<=28);
 assert.ok(batches.every(b=>b.material.userData.keepPhysicalStrict));
 assert.ok(batches.filter(b=>b.material.map?.isTexture).length>=8);
 const homeDepth=nearCoplanar(after.group,{ink:true,regions:[{minX:-45,maxX:-18,minZ:29,maxZ:46}],maxDistance:23,minArea:.001});
 assert.deepEqual(homeDepth.map(describe),[],'no exposed joinery or roof overlaps at the neighborhood view distance');

 for(const p of MAINLAND_HOME_PLOTS){
  const lane=after.sites.find(s=>s.id===p.id);
  assert.deepEqual(lane.door,p.entrance);
 }
 void restore;
 after.dispose();before.dispose();
});
test('cold-store court is additional working frontage, not a blocking wall on the public street',async(t)=>{
 const {world}=loadFixture(t),colliders=[],seen=[];
 const yard=buildShiosakiCoop({parent:world,colliders,load:()=>fetchShiosakiRemodel('market-coop'),register:(...a)=>seen.push(a)});
 assert.equal(await yard.ready,true);
 assert.equal(yard.group.getObjectByName('Cold store · offline shell').visible,false);
 assert.equal(seen.length,1);assert.equal(seen[0][2].id,'shiosaki-coop-dispatch');
 assert.equal(shiosakiStreetAt(SHIOSAKI_COOP.reader[0],SHIOSAKI_COOP.reader[2])?.name,'Market Street');
 for(let z=8;z<=20;z+=.4)assert.ok(colliders.every(c=>Math.abs(-21-c.x)>=c.w/2+.34||Math.abs(z-c.z)>=c.d/2+.34));
 const flags=nearCoplanar(yard.group,{ink:true,regions:[{minX:-26,maxX:-22,minZ:9,maxZ:18.4}]});
 assert.deepEqual(flags.map(describe),[]);
 yard.dispose();
});
function loadFixture(t){
 const prior={Window:globalThis.Window,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap,fetch:globalThis.fetch,location:globalThis.location,window:globalThis.window,document:globalThis.document};
 const restore=()=>Object.assign(globalThis,prior);t.after(restore);
 const {fetch}=globalThis;
 installDOM();globalThis.Window=Object;globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:256,height:256});
 globalThis.fetch=(path,options)=>{
  if(typeof path==='string'&&path.startsWith('https:')&&/\/(?:fukugi-homes|market-coop)\.glb$/.test(new URL(path).pathname)){
   const basename=new URL(path).pathname.split('/').at(-1);
   return Promise.resolve(new Response(readFileSync(new URL('../assets/models/shiosaki/'+basename,import.meta.url))));
  }
  return fetch(path,options);
 };
 return {world:new THREE.Group(),restore};
}
