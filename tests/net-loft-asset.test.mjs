import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildMainlandFishingTown} from '../src/world/mainland-fishing-town.js';
import * as THREE from '../vendor/three.module.js';

test('Blender loft ships packed materials and fits its web budget',()=>{
 const b=readFileSync(new URL('../assets/models/shiosaki/net-loft.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');
 const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(d.nodes.filter(n=>n.name==='NetLoft_Authored').length,1);
 assert.ok(d.images.length>=13&&d.images.every(im=>Number.isInteger(im.bufferView)&&!im.uri));
 assert.ok(d.materials.filter(m=>m.normalTexture).length>=6);
 const tris=d.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+d.accessors[p.indices].count/3,0);
 assert.ok(tris>12000&&tris<28000);
 assert.ok(d.meshes.length<=11&&b.length<3000000);
});

test('missing loft root retains the original mesh and does not add a broken object',async()=>{
 const group=new THREE.Group(),original=console.warn;let warning;
 console.warn=(...v)=>{warning=v;};
 try{
  const town=buildMainlandFishingTown({makeCanvas:()=>null,loadLoft:async()=>group});
  assert.equal(await town.loftReady,null);
  assert.match(warning[0],/retaining working fallback/);
  assert.equal(town.group.getObjectByName('Net mending yard · cream').visible,true);
  assert.equal(group.parent,null);
  town.dispose();
 }finally{console.warn=original;}
});
