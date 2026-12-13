import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as T from '../vendor/three.module.js';
import {GLTFLoader} from '../vendor/GLTFLoader.js';
import {buildShiosakiLaunch,LAUNCH_ORIGIN_Y,setLaunchSpeed} from '../src/world/shiosaki-launch.js';
import {VY_LAUNCH_SEAT as seat} from '../src/people/vy-mainland-commute.js';

const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b);
function checkHull(mesh){
 const bounds=new T.Box3().setFromObject(mesh,true);
 assert.ok(bounds.max.x<=1.743&&bounds.min.x>=-1.743);
 close(bounds.min.z,-3.65);close(bounds.max.z,4.6);
 assert.ok(bounds.max.y<=3.35);
 function top(x,z){
  const ray=new T.Raycaster(new T.Vector3(x,5,z),new T.Vector3(0,-1,0));
  return ray.intersectObject(mesh)[0].point.y+LAUNCH_ORIGIN_Y;
 }
 close(top(seat.x,seat.z),.35+seat.height);
 for(const side of [-1,1]){
  // One-metre gangway between the two stanchions with 4 cm to spare.
  for(let i=0;i<=24;i++)for(const x of [1.35,1.48,1.55])close(top(side*x,-2.68+1.08*i/24),.35);
 }
 for(let i=-12;i<=12;i++)assert.ok(top(i*.1,-2.14)<=.361);
}
test('Blender and synchronous launch use one deck, gate, seat and clearance envelope',async()=>{
 const launch=buildShiosakiLaunch();
 checkHull(launch.children[0]);
 const glb=await readFile(new URL('../assets/models/shiosaki/launch.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(glb).buffer,'');
 for(const [i,name] of ['paint','glass','lamps'].entries()){
  const mesh=scene.getObjectByName('Shiosaki_'+name);
  assert.ok(mesh.geometry.attributes.color);
  assert.deepEqual(mesh.matrix.elements,new T.Matrix4().elements);
  mesh.material=launch.children[i].material;
  if(i===0)checkHull(mesh);
 }
});
test('stern wash length and foam build with launch speed and vanish on both approaches',()=>{
 const launch=buildShiosakiLaunch(),wake=launch.getObjectByName('Launch · stern wash');
 assert.equal(wake.visible,false);
 setLaunchSpeed(launch,.3,.5);
 assert.equal(wake.visible,true);
 const length=wake.scale.z,foam=wake.material.uniforms.power.value;
 setLaunchSpeed(launch,1,.5);
 assert.ok(wake.scale.z>length&&wake.material.uniforms.power.value>foam);
 for(const [v,t] of [[1,0],[1,1],[0,.5]]){
  setLaunchSpeed(launch,v,t);assert.equal(wake.visible,false);
 }
});
