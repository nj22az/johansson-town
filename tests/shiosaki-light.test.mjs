import test from 'node:test';
import assert from 'node:assert/strict';
import {shiosakiLight} from '../src/render/shiosaki-light.js';
test('warm key, cooler shadow and reduced floor reflect clear coastal dusk only',()=>{
 const ink=shiosakiLight({day:.4,dusk:1}),day=shiosakiLight({day:1,dusk:0}),
 wet=shiosakiLight({day:.4,dusk:1,rain:true}),grey=shiosakiLight({day:.4,dusk:1,overcast:true});
 assert.equal(day.keyMix,0);assert.ok(ink.keyMix>.18&&ink.keyMix<.3);
 assert.ok(ink.shadowMix>day.shadowMix);
 assert.ok(ink.liftCut>0&&ink.liftCut<.25);
 assert.equal(wet.keyMix+wet.warmth+wet.cool+wet.ground+wet.liftCut,0);
 assert.ok(grey.keyMix>0&&grey.keyMix<ink.keyMix/2);
});
import * as THREE from '../vendor/three.module.js';
import {createTownSky} from '../src/render/sky.js';

test('Shiosaki evening gradient reuses one sky draw and is disabled by rain, cloud or interiors',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(),sky=createTownSky(scene);
 const shader={uniforms:{},fragmentShader:'#include <map_fragment>'};
 sky.mesh.material.onBeforeCompile(shader);
 const {shiosakiPaintMix:mix,shiosakiEveningMap:paint}=shader.uniforms;
 const dayMap=paint.value;
 for(const args of [[.5,false,false,0xffffff,false,0],[.5,true,false,0xffffff,false,1],
  [.5,false,false,0xffffff,true,1],[.5,false,true,0xffffff,false,1]]){
  sky.update(camera,...args);assert.equal(mix.value,0);assert.equal(paint.value,dayMap);
 }
 sky.update(camera,.5,false,false,0xffffff,false,1);
 assert.equal(mix.value,1);assert.notEqual(paint.value,dayMap);
 assert.equal(scene.children.length,1);
 const {width,height,data}=paint.value.image;
 const upper=(Math.floor(height*.79)*width)*4;
 const horizon=(Math.floor(height*.5)*width)*4;
 assert.ok(data[upper+2]>data[upper] && data[horizon]>data[horizon+2]);
 sky.update(camera,.3,true,false,0xffffff,false,1);
 assert.equal(mix.value,0);
});
