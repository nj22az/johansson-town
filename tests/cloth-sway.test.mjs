import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {clothSwayAngle,collectCloth,swayCloth} from '../src/world/cloth-sway.js';
import {batchStaticProps} from '../src/render/static-props.js';
import {buildMinatoFacade} from '../src/world/minato-facade.js';

test('noren sway is a calm breath, not a flap',()=>{
 let peak=0;
 for(let t=0;t<60;t+=.05)peak=Math.max(peak,Math.abs(clothSwayAngle(t,0)));
 assert.ok(peak>.04&&peak<.07,'a few degrees at most: '+peak);
 // Neighbouring panels are out of phase, so the movement travels along the pole.
 assert.notEqual(clothSwayAngle(1.3,0),clothSwayAngle(1.3,.9));
 // Eased, never snapping: the angle barely moves frame to frame.
 for(let t=0;t<20;t+=.1)assert.ok(Math.abs(clothSwayAngle(t+1/60,0)-clothSwayAngle(t,0))<.01);
});

test('Minato and ramen noren hang from their poles, stay live and sway',()=>{
 installDOM();
 const parent=new THREE.Group(),facade=buildMinatoFacade({parent});
 const cloth=collectCloth(parent);
 assert.equal(cloth.length,4,'three Minato panels and the ramen noren');
 batchStaticProps(parent);
 for(const {mesh} of cloth){
  assert.equal(mesh.layers.mask,1,'live cloth is never batched away');
  assert.equal(mesh.userData.renderBatch,undefined);
  // Pivoted at the top edge: the geometry hangs below the mesh origin.
  mesh.geometry.computeBoundingBox();
  assert.ok(mesh.geometry.boundingBox.max.y<=.001&&mesh.geometry.boundingBox.min.y<-.5);
 }
 const before=cloth.map(c=>c.mesh.rotation.x);
 swayCloth(cloth,2.4);
 assert.ok(cloth.some((c,i)=>Math.abs(c.mesh.rotation.x-before[i])>.01),'the breeze moves the panels');
 swayCloth(cloth,2.4+Math.PI/1.05);
 assert.ok(cloth.some((c,i)=>Math.abs(c.mesh.rotation.x-before[i])>.01),'and moves them back the other way');
 facade.lit(true,1,1);assert.equal(facade.noren.visible,true);
 facade.lit(false,1,0);assert.equal(facade.noren.visible,false,'opening hours still own the noren');
});
