import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import { buildMainlandPort } from '../src/world/mainland-port.js';

function prop(x=10.1){
 const g=new THREE.Group(), m=new THREE.Mesh(new THREE.BoxGeometry(12,3,.4),new THREE.MeshStandardMaterial());
 m.position.set(x,1.5,-8.7);g.add(m);return {g,m};
}
function fallback(port){
 return port.group.getObjectByName('Port surfaces · quay-front');
}
test('Blender frontage replaces only the visual fallback without moving the port',async()=>{
 const plain=buildMainlandPort(),{g,m}=prop();
 const live=buildMainlandPort({loadQuay:()=>g});
 assert.equal(fallback(live).visible,true);
 assert.equal(await live.quayReady,true);
 assert.equal(fallback(live).visible,false);
 assert.equal(g.parent,live.group);
 assert.equal(m.material.userData.keepPhysicalStrict,true);
 assert.deepEqual(live.solids,plain.solids);
 assert.deepEqual(live.anchors.map(o=>o.position.toArray()),plain.anchors.map(o=>o.position.toArray()));
 assert.equal(live.surfaceAt(0,-18.5),0);
 let disposed=0;m.geometry.addEventListener('dispose',()=>disposed++);
 live.dispose();plain.dispose();assert.equal(disposed,1);
});
test('failed or out-of-place model never hides the playable fallback',async()=>{
 for(const loadQuay of [()=>Promise.reject(Error('offline')),()=>prop(20).g]){
  const port=buildMainlandPort({loadQuay});
  assert.equal(await port.quayReady,false);
  assert.equal(fallback(port).visible,true);
  port.dispose();
 }
});
test('late asset after unload is disposed and never attached',async()=>{
 let resolve,disposed=0;
 const {g,m}=prop();m.geometry.addEventListener('dispose',()=>disposed++);
 const port=buildMainlandPort({loadQuay:()=>new Promise(r=>resolve=r)});
 await Promise.resolve();
 port.dispose();
 resolve(g);
 assert.equal(await port.quayReady,false);
 assert.equal(g.parent,null);
 assert.equal(disposed,1);
});

test('packed fish frontage fits retained roof, signs and quay at daylight and dusk',async(t)=>{
 const {readFileSync}=await import('node:fs');
 const {installDOM}=await import('./fixtures.mjs');
 const {nearCoplanar}=await import('../tools/near-coplanar.mjs');
 const {fetchQuayFront}=await import('../src/world/mainland-port.js');
 const prior={Window:globalThis.Window,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap,fetch:globalThis.fetch,location:globalThis.location,window:globalThis.window,document:globalThis.document};
 t.after(()=>Object.assign(globalThis,prior));
 installDOM();
 globalThis.Window=Object;globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:512,height:512});
 const url='/johansson-town/assets/models/shiosaki/fish-landing.glb';
 const nativeFetch=globalThis.fetch;
 globalThis.fetch=(path,options)=>{
  if(typeof path==='string'&&path.startsWith('https:')&&new URL(path).pathname===url)
   return Promise.resolve(new Response(readFileSync(new URL('../assets/models/shiosaki/fish-landing.glb',import.meta.url))));
  return nativeFetch(path,options);
 };
 const port=buildMainlandPort({loadQuay:fetchQuayFront});
 assert.equal(await port.quayReady,true,'packed GLB loaded and its measured envelope was accepted');
 assert.equal(fallback(port).visible,false);
 for(const minutes of [435,1200]){
  port.update(minutes);
  const hits=nearCoplanar(port.group,{ink:true,regions:[{minX:3.3,maxX:17.2,minZ:-10.2,maxZ:-7.9}]});
  assert.equal(hits.length,0,hits.slice(0,8).map(hit=>hit.a+' / '+hit.b+' at '+hit.centre+' gap '+hit.gap).join('\n'));
 }
 port.dispose();
});
