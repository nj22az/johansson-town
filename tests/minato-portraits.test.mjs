import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {handleAt} from '../src/avatars/build.js';
import {helper,dangoPortrait,headTilt} from '../tools/minato-portraits.js';

test('portrait poses keep the skewer in the hand and the badge on the shirt',()=>{
 installDOM();
 const {group,avatar,snack}=dangoPortrait();
 group.updateMatrixWorld(true);
 const palm=avatar.bones.handR.localToWorld(new THREE.Vector3(...handleAt(avatar.measure,'R',.0038)));
 assert.ok(palm.distanceTo(snack.position)<.001);
 assert.equal(snack.children.length,4);
 const vy=helper();
 assert.equal(vy.recipe.outfit.top,'shirt');
 assert.ok(vy.bones.chest.children.some(o=>o.isMesh&&o.material.map));
 assert.equal(vy.body.skeleton.bones.includes(vy.bones.handL),true);
 const thuan=headTilt();
 assert.equal(thuan.root.rotation.y,0);
 assert.equal(thuan.face.head.receiveShadow,false);
});
