import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {installDOM} from './fixtures.mjs';
import {recipeFor} from '../src/avatars/cast.js';
import {ISLAND_CAST,loadIslandCast} from '../src/avatars/island-cast.js';
import {buildAvatar} from '../src/avatars/build.js';
import {createAvatarAnimator} from '../src/avatars/animate.js';
import {THAO_LOOK_KEY,EVERYDAY,thaoLook,setThaoLook} from '../src/avatars/thao-wardrobe.js';
import * as THREE from '../vendor/three.module.js';

installDOM();
document.baseURI='https://test.invalid/johansson-town/';
const names=Object.keys(ISLAND_CAST);
test('The default cast loads each versioned local file once, with a working fallback before it arrives',async t=>{
 const before=buildAvatar(recipeFor('Thao'));
 assert.ok(before.body.visible&&!before.island);before.dispose();
 const downloaded=[];
 t.mock.method(globalThis,'fetch',async href=>{
  const url=new URL(href);
  assert.equal(url.origin,'https://test.invalid');
  const path=url.pathname.slice('/johansson-town/'.length);
  assert.equal(path,'assets/avatars/island/thao-outfits.bin');
  const bytes=await readFile(new URL('../'+path,import.meta.url));
  assert.equal(url.searchParams.get('v'),createHash('sha256').update(bytes).digest('hex').slice(0,10));
  downloaded.push(path);return new Response(bytes);
 });
 assert.deepEqual(await loadIslandCast({search:'?islandCast=0'}),[]);
 await Promise.all([loadIslandCast(),loadIslandCast()]);
 assert.equal(downloaded.length,names.length);
 assert.deepEqual((await loadIslandCast()).sort(),[...names].sort());
});
test('Thao wears the approved mesh and follows the game rig, expressions and wardrobe',async()=>{
 const name='Thao',r=recipeFor(name);
 const avatar=buildAvatar(r),second=buildAvatar(r);
 try{
  const {group}=avatar.island;
  assert.equal(group.name,'Island · '+name);
  assert.ok(group.visible&&!avatar.body.visible&&!avatar.face.head.visible);
  const skin=group.children[0].skeleton;
  assert.equal(skin.bones.length,53);assert.ok(skin.bones.includes(avatar.bones.head));
  assert.ok(skin.bones.includes(avatar.bones.kneeL));
  assert.equal(skin.bones.filter(b=>/0[1-3][LR]$/.test(b.name)).length,30);
  const bounds=()=>{
   avatar.root.updateMatrixWorld(true);skin.update();const box=new THREE.Box3();
   for(const part of group.children){
    assert.ok(part.material.userData.figureLight&&part.skeleton===skin);
    part.computeBoundingBox();box.union(part.boundingBox);
   }
   assert.ok([...box.min,...box.max].every(Number.isFinite));
   return box;
  };
  const b=bounds();
  assert.ok(Math.abs(avatar.height-1.50)<1e-6);
  assert.ok(Math.abs(b.min.y)<.01);
  assert.ok(b.max.y>avatar.height&&b.max.y<avatar.height+.03); // hair
  for(const outfit of ['swim','bath','afterbath']){
   avatar.wear(outfit);
   const barefoot=bounds();
   const scalp=group.children.find(p=>p.name.startsWith('01_')).boundingBox.max.y;
   assert.ok(Math.abs(barefoot.min.y)<.0001,outfit+' bare soles on the floor');
   assert.ok(Math.abs(scalp-barefoot.min.y-1.50)<.0001,outfit+' barefoot stature');
  }
  avatar.wear('clothes');
  const finger=skin.bones.find(b=>b.name==='Index02L'),before=finger.rotation.z;
  avatar.grip('L',1);assert.notEqual(finger.rotation.z,before);
  const shape=(g,k)=>{const part=g.children.find(p=>p.morphTargetDictionary?.[k]!==undefined);return part.morphTargetInfluences[part.morphTargetDictionary[k]];};
  avatar.paintFace({expression:'smile',blink:1,talk:1});
  assert.equal(shape(group,'Blink.L'),1);assert.equal(shape(second.island.group,'Blink.L'),0);
  assert.ok(shape(group,'Soften smile')<.15);
  const animator=createAvatarAnimator(avatar);
  for(const state of [{speed:1.4},{waving:true,talking:true},{seated:true,seat:'Sit',seatHeight:.45}]){
   for(let f=0;f<36;f++)animator.update(1/30,state);
   const pose=bounds();assert.ok(pose.max.y-pose.min.y>.8);
  }
  const face=group.children[0];
  const checkLook=(code,count,slot)=>{
   assert.equal(group.userData.outfit,code);
   assert.equal(group.children.length,count);
   assert.ok(group.visible&&!avatar.body.visible&&!avatar.face.head.visible);
   assert.equal(group.children[0],face);
   assert.ok(group.children.every(p=>p.skeleton===skin));
   assert.ok(group.children.some(p=>p.name.includes(slot)));
  };
  checkLook(EVERYDAY,13,'T1');
  for(const [request,code,slot] of [['swim','swim','T1'],['bath','towel','D1'],['afterbath','afterbath','D2']]){
   avatar.wear(request);checkLook(code,12,slot);bounds();
  }
  await setThaoLook('D3-S2');
  checkLook('afterbath',12,'D2');
  assert.equal(second.island.group.userData.outfit,'D3-S2');
  avatar.wear('clothes');checkLook('D3-S2',13,'D3');
  assert.equal(localStorage.getItem(THAO_LOOK_KEY),'D3-S2');
  assert.equal(thaoLook(),'D3-S2');
  await assert.rejects(setThaoLook('swim'));
  await assert.rejects(setThaoLook('Base'));
  checkLook('D3-S2',13,'D3');
  await setThaoLook('T3-B1-S3');checkLook('T3-B1-S3',13,'T3');
  avatar.paintFace({expression:'sleep',blink:0});
  assert.equal(shape(group,'Blink.R'),1);
  await setThaoLook(EVERYDAY);checkLook(EVERYDAY,13,'B2');
  const edited=buildAvatar({...r,outfit:{...r.outfit,topColour:'#987654'}});
  assert.ok(edited.island&&!edited.body.visible);
  const shirt=a=>a.island.group.children.find(p=>p.name.includes('T1')).geometry.attributes.color;
  assert.notEqual(shirt(edited).getX(0),shirt(avatar).getX(0));
  edited.dispose();
  const anotherFace=buildAvatar({...r,hair:{...r.hair,style:'crop'}});
  assert.ok(!anotherFace.island&&anotherFace.body.visible);anotherFace.dispose();
 }finally{avatar.dispose();second.dispose();}
});
