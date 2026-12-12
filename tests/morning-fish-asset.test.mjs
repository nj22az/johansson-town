import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as THREE from '../vendor/three.module.js';
import {buildMainlandFishingTown} from '../src/world/mainland-fishing-town.js';

test('Blender export has embedded authored maps, bounded mesh cost and a physically placed shutter root',()=>{
 const b=readFileSync(new URL('../assets/models/shiosaki/morning-fish.glb',import.meta.url));
 assert.equal(b.toString('ascii',0,4),'glTF');
 const d=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
 assert.equal(d.meshes.length,11);
 assert.ok(d.images.length>=15&&d.images.every(im=>Number.isInteger(im.bufferView)&&!im.uri));
 assert.ok(d.materials.filter(m=>m.normalTexture).length>=6);
 const tris=d.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+d.accessors[p.indices].count/3,0);
 assert.ok(tris>=14500&&tris<20000);
 assert.ok(b.length<2400000);
 const shutter=d.nodes.find(n=>n.name==='MorningFish_Shutter');
 assert.ok(Math.abs(shutter.translation[1]-2.151)<.001);assert.equal(shutter.children.length,2);
});
test('loaded frontage replaces one visual group but not the physical prompt, and inherits the current shutter pose',async()=>{
 const group=new THREE.Group(),fixed=new THREE.Group(),shutter=new THREE.Group(),actions=[],colliders=[];
 fixed.name='MorningFish_Fixed';shutter.name='MorningFish_Shutter';shutter.position.y=2.151;group.add(fixed,shutter);
 const town=buildMainlandFishingTown({register:(...a)=>actions.push(a),colliders,loadModel:async()=>group,makeCanvas:()=>null});
 const solids=colliders.length;
 assert.equal(town.group.getObjectByName('Fish counter · lime').visible,true);
 town.update(1115);assert.equal(await town.ready,group);
 assert.equal(town.group.getObjectByName('Fish counter · lime').visible,false);
 assert.equal(shutter.visible,true);assert.equal(shutter.scale.y,1);
 town.update(615);assert.equal(shutter.visible,false);
 assert.equal(actions.length,2);assert.equal(colliders.length,solids);
 town.dispose();assert.equal(group.parent,null);
});
test('fallback remains usable when no heavy model is available',async()=>{
 const town=buildMainlandFishingTown({makeCanvas:()=>null,loadModel:null});
 assert.equal(await town.ready,null);
 town.update(1200);
 assert.equal(town.group.getObjectByName('Morning Fish · sliding service shutter').visible,true);
 assert.equal(town.group.getObjectByName('Fish counter · lime').visible,true);
 town.dispose();
});
