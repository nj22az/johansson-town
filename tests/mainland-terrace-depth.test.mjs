import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildMainlandResidentialLane} from '../src/world/mainland-residential-lane.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';

test('Fukugi Terrace has no same-facing depth conflicts, including exterior house plates',()=>{
 // Exercise the textured path without depending on the browser runner.
 const draw=new Proxy({}, {get(target,key){
  if(key==='measureText')return text=>({width:String(text).length*12});
  if(key==='createLinearGradient'||key==='createRadialGradient')return ()=>({addColorStop(){}});
  return target[key]??(()=>{});
 }});
 const original=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>draw})};
 const lane=buildMainlandResidentialLane({parent:new THREE.Group(),colliders:[]});
 try{
  assert.ok(lane.sites.length>0);
  assert.deepEqual(nearCoplanar(lane.group,{ink:true}).map(describe),[]);
 }finally{
  lane.dispose();
  if(original===undefined)delete globalThis.document;else globalThis.document=original;
 }
});
