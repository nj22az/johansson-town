import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {buildMainlandFishingTown,MAINLAND_TOWN,mainlandMarketStatus,mainlandFishCounterText} from '../src/world/mainland-fishing-town.js';

const make=()=>{
 const parent=new THREE.Group(),colliders=[],actions=[];
 const town=buildMainlandFishingTown({parent,colliders,register:(object,label,action)=>actions.push({object,label,action}),makeCanvas:()=>null});
 parent.updateMatrixWorld(true);
 return {...town,parent,colliders,actions};
};
const foot=(x,z,c,r=.30)=>Math.abs(x-c.x) < c.w/2+r && Math.abs(z-c.z) < c.d/2+r && c.minY<1.6 && c.minY+c.height>0;
const route=(a,b,c,q=0.3)=>{
 for(let t=0;t<=100;t++){
  const [x,z]=a.map((v,i)=>v+(b[i]-v)*t/100);
  assert.ok(c.every(s=>!foot(x,z,s,q)),`clear at ${x.toFixed(2)},${z.toFixed(2)}`);
 }
};
test('harbour lane leads to the station at full pedestrian width',()=>{
 const t=make();
 for(let x=-2.49;x<=2.49;x+=.21)route([x,5],[x,27],t.colliders,0);
 assert.ok(t.colliders.length>=12);
 assert.ok(t.colliders.every(c=>c.x-c.w/2>=-28&&c.x+c.w/2<=28&&c.z-c.d/2>=5&&c.z+c.d/2<=27));
 t.dispose();assert.equal(t.parent.children.length,0);
});
test('both noticeboards have clear approaches and physical front faces in reach',()=>{
 const t=make();
 assert.deepEqual(t.actions.map(x=>x.action.id),['mainland-fish-counter','mainland-net-loft']);
 t.actions.forEach(({object},i)=>{
  const {board,approach}=i===0?MAINLAND_TOWN.market:MAINLAND_TOWN.loft;
  const [x,,z]=approach;
  route([0,z],[x,z],t.colliders);
  assert.ok(Math.hypot(board[0]-x,board[2]-z)<object.userData.reach);
  const position=new THREE.Vector3(x,1.56,z);
  const ray=new THREE.Raycaster(position,object.position.clone().sub(position).normalize(),0,2.15);
  assert.equal(ray.intersectObject(object).length>0,true);
  const near=ray.intersectObjects(t.group.children);
  assert.ok(near[0]?.object===object,'noticeboard not occluded; first intersection: '+near[0]?.object.name);
  assert.equal(object.userData.explicitReach,true);
 });
 t.dispose();
});
test('counter tells the same clock story across dates and midnight',()=>{
 for(const [when,status] of [[349,'closed'],[350,'landing'],[519,'landing'],[520,'open'],[819,'open'],[820,'cleanup'],[869,'cleanup'],[870,'closed'],[1440,'closed'],[1440*19+520,'open']])assert.equal(mainlandMarketStatus(when),status);
 assert.match(mainlandFishCounterText(521),/ice/);
 assert.match(mainlandFishCounterText(871),/closed/);
});
test('painted finishes are shared and the district fits a modest mesh and triangle budget',()=>{
 const t=make(),meshes=t.group.children.filter(o=>o.isMesh);
 const triangles=meshes.reduce((n,m)=>n+(m.geometry.index?.count??m.geometry.attributes.position.count)/3,0);
 const textures=new Set(meshes.map(m=>m.material.map).filter(Boolean));
 assert.equal(textures.size,4);
 assert.ok(meshes.length<75,`unexpected ${meshes.length} meshes`);
 assert.ok(triangles<18000,`unexpected ${triangles} triangles`);
 t.dispose();
});
test('the fish bay physically follows the clock without placing a prop in the lane',()=>{
 const t=make(),{group,update,snapshot}=t;
 const shutter=group.getObjectByName('Morning Fish · sliding service shutter');
 const cover=group.getObjectByName('Morning Fish · rolled-out counter cover');
 const catchMeshes=group.children.filter(x=>x.name.startsWith('Morning catch · '));
 assert.ok(shutter&&cover&&catchMeshes.length===4);
 update(10*60+15);
 assert.equal(snapshot().status,'open');
 assert.equal(shutter.visible,false);
 assert.ok(catchMeshes.every(x=>x.visible));
 assert.equal(cover.visible,false);
 update(14*60);
 assert.equal(snapshot().status,'cleanup');
 assert.equal(cover.visible,true);
 assert.ok(catchMeshes.every(x=>!x.visible));
 update(869);assert.equal(shutter.scale.y,.5);
 update(18*60+35);
 assert.equal(snapshot().status,'closed');
 assert.equal(shutter.scale.y,1);
 assert.equal(shutter.visible,true);
 const box=new THREE.Box3().setFromObject(shutter);
 assert.ok(box.max.x< -6.5 && box.min.y>=1.03 && box.max.y<=2.16);
 update(1440+351);assert.equal(shutter.scale.y,.5);
 assert.equal(cover.visible,false);
 t.dispose();
});
test('architectural pigments use metres rather than stretching one swatch over a facade',()=>{
 const t=make();
 for(const mesh of t.group.children.filter(o=>o.material?.map))
  assert.ok(mesh.material.userData.worldTextureScale>=1.45&&mesh.material.userData.worldTextureScale<=2.6);
 t.dispose();
});

test('authored Net Loft replaces only the visuals; props, signs, collisions and actions survive',async()=>{
 const parent=new THREE.Group(),colliders=[],actions=[];
 const loader=()=>{const model=new THREE.Group(),root=new THREE.Group();
  root.name='NetLoft_Authored';root.add(new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshStandardMaterial()));
  model.add(root);return model;};
 const town=buildMainlandFishingTown({parent,colliders,loadLoft:loader,register:(o,l,a)=>actions.push(a),makeCanvas:()=>null});
 const before=JSON.stringify(colliders);
 assert.ok(town.group.children.filter(x=>x.name.startsWith('Net mending yard · ')).every(x=>x.visible));
 const loft=await town.loftReady;
 assert.ok(loft?.visible);
 assert.ok(town.group.children.filter(x=>x.name.startsWith('Net mending yard · ')).every(x=>!x.visible));
 assert.ok(town.group.getObjectByName('MENDING NOTES').visible);
 assert.ok(actions.some(a=>a.id==='mainland-net-loft'));
 assert.equal(JSON.stringify(colliders),before);
 town.dispose();assert.equal(loft.parent,null);
});

test('the Net Loft fascia reads cleanly in front of the shelter, not through the gutter',()=>{
 const t=make(),s=t.group.getObjectByName('NET LOFT');
 assert.ok(s.position.x<6.57);
 const origin=new THREE.Vector3(4.0,s.position.y,s.position.z);
 const ahead=new THREE.Raycaster(origin,new THREE.Vector3(1,0,0),0,3);
 assert.equal(ahead.intersectObjects(t.group.children)[0]?.object,s);
 t.dispose();
});
