import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import * as THREE from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {buildGullNest} from '../src/world/gull-nest.js';
import {GULL_HOME} from '../src/world/gull-home-layout.js';

const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
test('the shipped original nest is the Blender output of the completed CAD design, with a real roof-contact underside',async()=>{
 const root=new URL('../',import.meta.url),designBytes=await readFile(new URL('art/props/gull-nest/design.json',root)),spec=JSON.parse(designBytes);
 const cad=JSON.parse(await readFile(new URL('art/props/gull-nest/cad-report.json',root))),report=JSON.parse(await readFile(new URL('art/props/gull-nest/blender-report.json',root)));
 assert.equal(cad.designSha256,sha(designBytes));assert.equal(report.designSha256,cad.designSha256);assert.equal(cad.dxfAuditErrors,0);assert.equal(cad.native.reopenedSketchesValid,true);
 const bytes=await readFile(new URL('assets/models/gull-nest.glb',root));assert.equal(sha(bytes),report.glbSha256);
 const {scene}=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'');scene.updateMatrixWorld(true);
 const box=new THREE.Box3().setFromObject(scene,true),size=box.getSize(new THREE.Vector3());assert.ok(Math.abs(box.min.y)<1e-7,'actual underside meets roof without a floating offset');
 assert.ok(size.x<=spec.outside[0]/1000+.0001&&size.x>.49);assert.ok(size.z<=spec.outside[1]/1000+.0001&&size.z>.42);assert.ok(size.y<=spec.outside[2]/1000+.0001&&size.y>.09);
 let triangles=0,meshes=0;scene.traverse(mesh=>{if(!mesh.isMesh)return;meshes++;triangles+=(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3;
  assert.ok(mesh.geometry.attributes.color,'original dry grass/wood colours are exported');assert.equal(mesh.material.map,null,'no photograph or external image texture');
  for(const key of ['position','normal'])for(const value of mesh.geometry.attributes[key].array)assert.ok(Number.isFinite(value),'finite visible geometry');
 });
 assert.equal(meshes,3,'three batched material meshes');assert.equal(triangles,report.triangles);assert.ok(triangles<20000,'one small static roof prop stays within its authored triangle budget');
});

test('nest mounting uses the actual Sakura storefront frame and remains a cartoon prop',()=>{
 const group=new THREE.Group(),frame=new THREE.Group();frame.name=GULL_HOME.frame;frame.position.set(12,0,5);frame.rotation.y=.7;group.add(frame);
 const world={group,details:[]},nest=buildGullNest(world);group.updateMatrixWorld(true);
 assert.equal(nest.root.parent,frame);assert.deepEqual(nest.root.position.toArray(),GULL_HOME.nest);
 const expected=new THREE.Vector3(...GULL_HOME.nest).applyMatrix4(frame.matrixWorld);assert.ok(nest.root.getWorldPosition(new THREE.Vector3()).distanceTo(expected)<1e-9);
 assert.equal(nest.root.layers.mask,1,'nest stays in the ordinary prop layer, not a pixel creature layer');assert.equal(world.details[0].requiredNearby,true);
});
