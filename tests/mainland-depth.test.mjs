import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildMainland} from '../src/world/mainland.js';
import {MAINLAND} from '../src/world/mainland-plan.js';
import {nearCoplanar} from '../tools/near-coplanar.mjs';
import {installDOM} from './fixtures.mjs';

test('Shiosaki streets, buildings and painted panels clear the outdoor colour and ink depth budget',()=>{
 // Include canvas signs and a train at the platform. Keep world coordinates:
 // testing individual builders at (0,0) misses the joins between districts.
 installDOM();
 const parent=new THREE.Group();
 const district=buildMainland({parent,register(){},colliders:[],sites:[],enter(){}});
 district.update(.01,435);
 for(const name of ['Coastal Line printed timetable','Raised coral terrace behind seawall','Coastal Line motor coach']){
  assert.ok(parent.getObjectByName(name)?.visible,name);
 }
 const pairs=nearCoplanar(parent,{ink:true});
 assert.equal(pairs.length,0,pairs.slice(0,8).map(f=>
  f.a+' / '+f.b+' at '+f.centre.join(', ')+' ('+(1000*f.gap).toFixed(2)+' mm)'
 ).join('\n'));
});

test('packed Blender fronts meet Harbour Lane without fighting retained props or the terrace',async(t)=>{
 // Exercise the real asynchronous switch, not just the temporary shop fronts.
 // Only the image decoder is stubbed: depth tests use the exported triangles.
 installDOM();
 const {readFileSync}=await import('node:fs');
 const prior={Window:globalThis.Window,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap,fetch:globalThis.fetch,location:globalThis.location};
 t.after(()=>Object.assign(globalThis,prior));
 globalThis.Window=Object;
 globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:512,height:512});
 globalThis.location={href:'https://test.local/'};
 const nativeFetch=globalThis.fetch;
 globalThis.fetch=(url,options)=>{
  if(typeof url==='string'&&url.startsWith(location.href)){
   const file=new URL('..'+new URL(url).pathname,import.meta.url);
   return Promise.resolve(new Response(readFileSync(file)));
  }
  return nativeFetch(url,options); // Blob URLs for the packed maps.
 };
 const parent=new THREE.Group();
 const district=buildMainland({parent,register(){},colliders:[],sites:[],enter(){}});
 const loaded=await Promise.all([district.town.ready,district.town.loftReady]);
 assert.ok(loaded.every(Boolean),'both packed storefronts loaded');
 // Include the terrain below and retained counters, signs and paving around them.
 const [x,,z]=MAINLAND.origin;
 const regions=[{minX:x-18,maxX:x+18,minZ:z+6,maxZ:z+17}];
 for(const minutes of [435,1200]){
  district.update(.01,minutes);
  const pairs=nearCoplanar(parent,{ink:true,regions});
  assert.equal(pairs.length,0,pairs.slice(0,5).map(f=>f.a+' / '+f.b+' at '+f.centre).join('\n'));
 }
});
