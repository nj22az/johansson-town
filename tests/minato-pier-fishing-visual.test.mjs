import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createMinatoFishingVisual,MINATO_FISHING_WATER_SPOTS} from '../src/world/minato-pier-fishing-visual.js';
import {OUTER_PIER,BREAKWATER} from '../src/world/layout.js';
test('the three floats are beyond the pier, inside the breakwater and framed on mobile',()=>{
 for(const a of [360/844,768/1024,1024/768,16/9]){
  const n=a<.82;const camera=new THREE.PerspectiveCamera(65,a,.15,640);
  camera.position.set(n?1.30:2.55,n?2.65:2.42,-84.30);
  MINATO_FISHING_WATER_SPOTS.forEach(([x,z],i)=>{
   assert.ok(z<OUTER_PIER.open-2&&z>BREAKWATER.z+BREAKWATER.thickness/2+1&&Math.abs(x)<4);
   camera.lookAt([-1,0,1][i],n?-.16:-.12,n?-94.2:-94.5);camera.updateMatrixWorld();
   const p=new THREE.Vector3(x,-.56,z).project(camera);
   assert.ok(Math.abs(p.x)<.92&&p.y>-.23&&p.y<.8);
  });
 }
});
test('all fishing phases update finite geometry and hide when done',()=>{
 const scene=new THREE.Scene(), rig=createMinatoFishingVisual(scene);
 for(const phase of ['ready','casting','waiting','bite','reeling','landed','missed']){
  for(let i=0;i<60;i++){
   rig.update({phase,age:i/60,time:360+i/60,spot:i%3,progress:i/60});
   scene.updateMatrixWorld(true);
   scene.traverse(o=>assert.ok(o.matrixWorld.elements.every(Number.isFinite)));
  }
 }
 assert.equal(scene.children.length,1);rig.hide();assert.equal(scene.children[0].visible,false);
});
