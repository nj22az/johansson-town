import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {kitanoPaint,paintKitanoSlab,kitanoLandingArt} from '../src/world/kitano-painted-look.js';
import {TROPIC_OUTLINE,TROPIC_PLACES,TROPIC_TRAILS} from '../src/world/tropical-island.js';
import {AIRPORT_JETTY} from '../src/world/airport-island.js';

const recording=()=>{
 const text=[],points=[];
 const ctx={fillText:t=>text.push(t),lineTo:(x,y)=>points.push([x,y])};
 for(const fn of ['fillRect','strokeRect','beginPath','closePath','fill','stroke','ellipse','moveTo','arc','setLineDash'])ctx[fn]=()=>{};
 return {doc:{createElement:()=>({getContext:()=>ctx})},text,points};
};
test('material washes are cached colour textures, repeat in metres and need no added geometry',()=>{
 const {doc}=recording();
 const {map,metres}=kitanoPaint('concrete',doc);
 assert.strictEqual(kitanoPaint('concrete',doc).map,map);
 assert.equal(map.colorSpace,THREE.SRGBColorSpace);assert.equal(map.wrapS,THREE.RepeatWrapping);
 const g=new THREE.BoxGeometry(41,.04,14),m=new THREE.Mesh(g,new THREE.MeshStandardMaterial());
 const before=g.attributes.position.array.slice();paintKitanoSlab(m,'concrete',doc);
 assert.deepEqual(g.attributes.position.array,before);assert.equal(m.material.map,map);
 const uv=g.attributes.uv,n=g.attributes.normal,p=g.attributes.position;
 for(let i=0;i<uv.count;i++)if(n.getY(i)>.99){
  assert.ok(Math.abs(uv.getX(i)-p.getX(i)/metres)<.0001);
  assert.ok(Math.abs(uv.getY(i)-p.getZ(i)/metres)<.0001);
 }
});
test('arrival sign draws the same coastline, trail map and destinations the game uses',()=>{
 const {doc,text,points}=recording();
 const t=kitanoLandingArt({outline:TROPIC_OUTLINE,trails:TROPIC_TRAILS,places:TROPIC_PLACES,landing:AIRPORT_JETTY.landing,doc});
 assert.equal(t.image.width,1024);assert.equal(t.image.height,352);
 assert.ok(text.includes('北野島'));assert.ok(text.includes('Turtle Cove'));assert.ok(text.includes('PIER'));
 assert.ok(points.length>TROPIC_OUTLINE.length);
 for(const [x,y] of points)assert.ok(x>25&&x<990&&y>95&&y<327);
});
