import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';

// Rainy nights that read as wet (the driving-towns skill: reflections "broken by aggregate and dry patches", light
// pooled on the shop threshold). ground-build.js lays a wet sheet over the paved ground when it rains.
const {mainStreetPlan}=await import('../src/world/ground-plan.js');
const {harbourPlan}=await import('../src/world/ground-plan-harbour.js');
const {OUTER_PIER}=await import('../src/world/layout.js');
const {MINATO_BERTH}=await import('../src/world/minato-berth.js');
const {buildGround}=await import('../src/world/ground-build.js');
const {upwardFaces,wetGroundMaterial,setWetSky,wetSky,WET}=await import('../src/world/wet-ground.js');
const {createLightPools}=await import('../src/world/light-pools.js');

test('the wet sheet is laid on the first rain, over the paved tops only, and hidden again when it dries',()=>{
 const parent=new THREE.Group();
 const ground=buildGround(parent,[mainStreetPlan(),harbourPlan({pier:OUTER_PIER,landing:MINATO_BERTH.landing})]);
 assert.equal(ground.wetGround.mesh,null,'nothing is built in dry weather');
 ground.setRain(true);
 const sheet=ground.wetGround.mesh;
 assert.ok(sheet?.visible,'rain shows the sheet');
 const pos=sheet.geometry.attributes.position;assert.ok(pos.count>100);
 // Every face of it lies flat (a road's top, not a kerb's face), a hair over the ground it wets.
 const n=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
 for(let i=0;i<pos.count;i+=3){a.fromBufferAttribute(pos,i);b.fromBufferAttribute(pos,i+1);c.fromBufferAttribute(pos,i+2);
  n.crossVectors(b.clone().sub(a),c.clone().sub(a)).normalize();assert.ok(n.y>.9,'only upward faces');}
 const paved=['road','lane','quay','pavers','concrete'].map(id=>ground.meshes.get(id)).filter(Boolean);
 assert.equal(pos.count,upwardFaces(paved).length/3);
 assert.ok(!ground.meshes.has('grass')||!upwardFaces([ground.meshes.get('grass')]).length||pos.count<upwardFaces([...paved,ground.meshes.get('grass')]).length/3,'grass is never wet-sheeted');
 assert.ok(sheet.userData.dynamicProp&&!sheet.castShadow,'kept out of the static merge and the shadows');
 assert.equal(sheet.material.polygonOffset,true);assert.equal(sheet.material.depthWrite,false);
 ground.setRain(false);assert.equal(sheet.visible,false,'dry, it is hidden');
});

test('the puddles hold the sky by day and go dark at night, and the shader carries its numbers',()=>{
 setWetSky(0);const dayC=wetSky();setWetSky(1);const nightC=wetSky();
 assert.ok(dayC.r+dayC.g+dayC.b>nightC.r+nightC.g+nightC.b+.5,'night puddles are darker');
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\nvec4 diffuseColor = vec4( diffuse, opacity );'};
 wetGroundMaterial().onBeforeCompile(shader);
 for(const v of [WET.puddleScale,WET.puddle[0],WET.wash,WET.pool])assert.ok(shader.fragmentShader.includes(v.toFixed(3)));
 assert.ok(!/\$\{|undefined|NaN/.test(shader.fragmentShader));
 assert.match(shader.fragmentShader,/grit/,'the grit breaks the reflection');
});

test('a pool of light is brighter on a wet street, and never past full',()=>{
 const pools=createLightPools(new THREE.Group(),[{x:0,y:0,z:0}],{strength:.5});
 pools.update(1);const dry=pools.material.opacity;
 pools.update(1,1.5);assert.ok(pools.material.opacity>dry);
 pools.update(1,9);assert.equal(pools.material.opacity,1);
 pools.update(0,1.5);assert.equal(pools.group.visible,false,'by day it is hidden however wet');
});
