import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {celFrom} from '../src/render/cel.js';
import {applyWorldUV} from '../src/render/world-uv.js';
import {buildMainlandStation} from '../src/world/mainland-station.js';

test('toon conversion preserves uniquely unwrapped AO only for authored surfaces',()=>{
 const ao=new THREE.Texture();ao.channel=1;
 const normal=new THREE.MeshStandardMaterial({aoMap:ao});
 applyWorldUV(normal,1.55);
 const atlas=new THREE.MeshStandardMaterial({aoMap:ao,aoMapIntensity:.84});
 atlas.userData.authoredContactAtlas=true;
 applyWorldUV(atlas,1.55);
 const a=celFrom(atlas),n=celFrom(normal);
 assert.equal(a.aoMap,ao);assert.equal(a.aoMapIntensity,.84);assert.equal(n.aoMap,null);
 assert.notEqual(a.customProgramCacheKey(),n.customProgramCacheKey());
 for(const [m,isAtlas] of [[a,true],[n,false]]){
  const shader={uniforms:{},vertexShader:'#include <worldpos_vertex>',fragmentShader:'#include <lights_toon_pars_fragment>'};
  m.onBeforeCompile(shader);
  assert.match(shader.vertexShader,/vMapUv=/);
  assert.equal(shader.vertexShader.includes('vAoMapUv='),!isAtlas);
 }
});
test('paving samples a single metre-mapped atlas across all four palettes',()=>{
 const station=buildMainlandStation();
 const surfaces=station.group.children.filter(o=>o.name==='Shiosaki concourse · unwrapped paving');
 assert.equal(surfaces.length,4);
 let count=0;
 for(const {geometry} of surfaces){
  const p=geometry.getAttribute('position'),uv=geometry.getAttribute('uv1');
  count+=p.count/4;
  for(let i=0;i<p.count;i++){
   assert.ok(Math.abs((p.getX(i)+16)/32-uv.getX(i))<1e-6);
   assert.ok(Math.abs((44.91-p.getZ(i))/18.91-uv.getY(i))<1e-6);
   assert.ok(geometry.getAttribute('normal').getY(i)>.99);
  }
 }
 assert.equal(count,220);
 station.dispose();
});
