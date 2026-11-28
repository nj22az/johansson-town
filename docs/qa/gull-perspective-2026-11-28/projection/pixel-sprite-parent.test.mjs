import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {pixelSprite} from '../src/render/pixel-sprite.js';
import {buildGulls} from '../src/world/gulls.js';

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
  const at=root.getWorldPosition(new THREE.Vector3()),view=camera.getWorldPosition(new THREE.Vector3()),direction=camera.getWorldDirection(new THREE.Vector3()),depth=at.clone().sub(view).dot(direction),toward=Math.max(0,Math.min(.6,depth*.5)),size=depth>0?(depth-toward)/depth:1;
  const expected=at.clone().sub(view).multiplyScalar(size).add(view),actual=sprite.card.getWorldPosition(new THREE.Vector3());assert.ok(actual.distanceTo(expected)<1e-8,'sprite stays on the actual camera-to-bird ray, not a doubly transformed room coordinate');
  const projected=actual.clone().project(camera),original=at.clone().project(camera);assert.ok(Math.hypot(projected.x-original.x,projected.y-original.y)<1e-8,'the toward shift preserves the bird centre in the image');
  const q=sprite.card.getWorldQuaternion(new THREE.Quaternion()),viewQ=camera.getWorldQuaternion(new THREE.Quaternion());
  for(const axis of [new THREE.Vector3(0,0,1),new THREE.Vector3(0,1,0)])assert.ok(axis.clone().applyQuaternion(q).distanceTo(axis.clone().applyQuaternion(viewQ))<1e-8,'billboard faces the world camera in its parent frame');
  const actualScale=sprite.card.getWorldScale(new THREE.Vector3());for(const value of actualScale.toArray())assert.ok(Math.abs(value-size)<1e-8,'parent scaling does not enlarge the rendered card');
  assert.equal(sprite.card.material.userData.noInk,true);assert.equal(sprite.card.userData.outline,undefined,'private one-dot ink remains visible under the whole-World beauty pass');
  sprite.target.dispose();sprite.card.geometry.dispose();sprite.card.material.dispose();scene.overrideMaterial.dispose();
 }
});

test('actual gull bill and body points share the real food perspective through the rendered pixel card',()=>{
 // Test the actual onBeforeRender path, including a rotated/scaled shop parent,
 // close off-axis perspectives, a shifted/zoomed projection and an orthographic
 // inspection lens. The independent oracle projects the same physical point
 // directly into the main camera, then through the private image and card.
 for(const orthographic of [false,true])for(const scale of [1,1.4])for(const distance of [1.1,3,24]){
  const scene=new THREE.Scene(),shop=new THREE.Group(),cameraParent=new THREE.Group();scene.add(shop,cameraParent);
  shop.position.set(-11.34,.18,-26.8);shop.rotation.y=Math.PI/2;shop.scale.setScalar(scale);
  const bird=buildGulls({group:shop}).birds[0];bird.root.position.set(-5.3,1.5,.43);bird.root.rotation.y=.35;bird.head.rotation.x=-.4;
  cameraParent.position.set(3,2,-1);cameraParent.rotation.y=-.4;scene.updateMatrixWorld(true);
  const at=bird.root.getWorldPosition(new THREE.Vector3()),camera=orthographic?new THREE.OrthographicCamera(-1.1,1.1,.75,-.75,.025,640):new THREE.PerspectiveCamera(65,1.6,.025,640);
  cameraParent.add(camera);camera.position.copy(cameraParent.worldToLocal(at.clone().add(new THREE.Vector3(distance*.5,distance*.25,distance))));camera.lookAt(at.clone().add(new THREE.Vector3(.28,.12,0)));
  camera.zoom=1.2;camera.setViewOffset(1600,1000,160,90,1280,800);camera.updateProjectionMatrix();camera.updateWorldMatrix(true,false);
  const sprite=bird.drawn;let renders=0,target=null;
  const renderer={shadowMap:{autoUpdate:true},autoClear:true,getRenderTarget:()=>target,setRenderTarget:value=>{target=value;},getClearColor:value=>value.set(0x123456),getClearAlpha:()=>1,setClearColor(){},clear(){},render(drawScene,lens){renders++;assert.equal(drawScene,scene);assert.equal(lens.layers.mask,1<<26);}};
  sprite.card.onBeforeRender(renderer,scene,camera);assert.equal(renders,1);assert.equal(target,null);assert.equal(renderer.shadowMap.autoUpdate,true);assert.equal(scene.background,null);
  const points=[bird.bill.getWorldPosition(new THREE.Vector3()),bird.head.getWorldPosition(new THREE.Vector3()),...bird.legs.map(leg=>leg.foot.getWorldPosition(new THREE.Vector3()))];
  for(const point of points){
   const image=point.clone().project(sprite.lens),through=new THREE.Vector3(image.x*.7,image.y*.7,0).applyMatrix4(sprite.card.matrixWorld).project(camera),direct=point.clone().project(camera);
   assert.ok(Math.hypot(through.x-direct.x,through.y-direct.y)<1e-8,`same physical point stays attached at ${distance}m, scale${scale}, ortho${orthographic}`);
  }
  const centre=sprite.card.getWorldPosition(new THREE.Vector3()).project(camera),original=at.clone().project(camera);assert.ok(Math.hypot(centre.x-original.x,centre.y-original.y)<1e-8,'off-axis toward placement preserves the actual projected centre');
  assert.equal(sprite.lens.isOrthographicCamera===true,orthographic);assert.equal(sprite.lens.near,camera.near);assert.equal(sprite.lens.far,camera.far);assert.deepEqual(sprite.lens.matrixWorld.elements,camera.matrixWorld.elements);
  assert.equal(sprite.target.width,56);assert.equal(sprite.target.height,56);assert.equal(sprite.target.texture.magFilter,THREE.NearestFilter);
  sprite.target.dispose();sprite.card.geometry.dispose();sprite.card.material.dispose();
 }
});
