import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {installDOM} from './fixtures.mjs';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';
import {buildMainlandPort,fetchQuayFront,fetchHarbourShells} from '../src/world/mainland-port.js';

test('Blender pavilion and sawtooth retain the ferry controls, carry no duplicate roofs and clear both tides of light',async(t)=>{
 const prior={Window:globalThis.Window,self:globalThis.self,createImageBitmap:globalThis.createImageBitmap,fetch:globalThis.fetch,location:globalThis.location,window:globalThis.window,document:globalThis.document};
 t.after(()=>Object.assign(globalThis,prior));
 installDOM();
 globalThis.Window=Object;globalThis.self=globalThis;
 globalThis.createImageBitmap=async()=>({width:512,height:512});
 const nativeFetch=globalThis.fetch;
 globalThis.fetch=(path,options)=>{
  if(typeof path==='string'&&path.startsWith('https:')){
    const name=new URL(path).pathname.split('/').pop();
    if(['fish-landing.glb','harbour-shells.glb'].includes(name))return Promise.resolve(new Response(readFileSync(new URL('../assets/models/shiosaki/'+name,import.meta.url))));
  }
  return nativeFetch(path,options);
 };
 const fallback=buildMainlandPort({loadShells:null,loadQuay:null});
 const port=buildMainlandPort({loadShells:fetchHarbourShells,loadQuay:fetchQuayFront});
 t.after(()=>{port.dispose();fallback.dispose()});
 assert.equal(await port.quayReady,true);
 assert.equal(await port.shellsReady,true);
 assert.deepEqual(port.solids,fallback.solids);
 assert.deepEqual(port.anchors.map(a=>a.position.toArray()),fallback.anchors.map(a=>a.position.toArray()));
 assert.equal(port.group.getObjectByName('Port surfaces · harbour-shell').visible,false);
 for(const minutes of [435,1200]){
   port.update(minutes);
   const hits=nearCoplanar(port.group,{ink:true,regions:[{minX:-12.25,maxX:17.2,minZ:-10.2,maxZ:-1.1}]});
   assert.equal(hits.length,0,hits.slice(0,20).map(describe).join('\n'));
 }
});
