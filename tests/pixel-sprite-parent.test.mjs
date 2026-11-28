import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {pixelSprite} from '../src/render/pixel-sprite.js';

test('a pixel creature billboard uses the actual world lens in rotated shared-room frames',()=>{
 for(const scale of [1,1.4]){
  const scene=new THREE.Scene(),shop=new THREE.Group(),cameraParent=new THREE.Group(),root=new THREE.Group();scene.add(shop,cameraParent);
  shop.position.set(-11.34,.18,-26.8);shop.rotation.y=Math.PI/2;shop.scale.setScalar(scale);root.position.set(-5.3,1.5,.43);shop.add(root);
  cameraParent.position.set(3,2,-1);cameraParent.rotation.y=-.4;
  const camera=new THREE.PerspectiveCamera(65,1.6,.025,640);cameraParent.add(camera);camera.position.set(-8,4,-18);camera.rotation.set(-.15,.7,0);
  const sprite=pixelSprite(root,{dots:56,span:1.4,forward:.6,layer:26});shop.add(sprite.card);scene.updateMatrixWorld(true);
  // Actual render callback's placement also runs in override passes; no GPU is
  // needed to independently verify this world/local transform contract.
  scene.overrideMaterial=new THREE.MeshBasicMaterial();sprite.card.onBeforeRender({},scene,camera);
  const at=root.getWorldPosition(new THREE.Vector3()),view=camera.getWorldPosition(new THREE.Vector3()),direction=camera.getWorldDirection(new THREE.Vector3()),d=view.distanceTo(at),toward=Math.min(.6,d*.5);
  const expected=at.clone().addScaledVector(direction,-toward),actual=sprite.card.getWorldPosition(new THREE.Vector3());assert.ok(actual.distanceTo(expected)<1e-8,'sprite stays with the same actual bird, not a doubly transformed room coordinate');
  const q=sprite.card.getWorldQuaternion(new THREE.Quaternion()),viewQ=camera.getWorldQuaternion(new THREE.Quaternion());
  for(const axis of [new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0)])assert.ok(axis.clone().applyQuaternion(q).distanceTo(axis.clone().applyQuaternion(viewQ))<1e-8,'billboard faces the world camera in its parent frame');
  const actualScale=sprite.card.getWorldScale(new THREE.Vector3());for(const value of actualScale.toArray())assert.ok(Math.abs(value-(d-toward)/d)<1e-8,'parent scaling does not enlarge the rendered card');
  assert.equal(sprite.card.material.userData.noInk,true);assert.equal(sprite.card.userData.outline,undefined,'private one-dot ink remains visible under the whole-World beauty pass');
  sprite.target.dispose();sprite.card.geometry.dispose();sprite.card.material.dispose();scene.overrideMaterial.dispose();
 }
});
