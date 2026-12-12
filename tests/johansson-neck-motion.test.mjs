import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './fixtures.mjs';
import {buildAvatar} from '../src/avatars/build.js';
import {createAvatarAnimator} from '../src/avatars/animate.js';
import {recipeFor} from '../src/avatars/cast.js';
import {kikkouSurface} from '../src/render/kikkou-ids.js';
installDOM();

test('Johansson has continuous head/body ink, but separate eyewear and other residents keep their lines',()=>{
 const j=buildAvatar(recipeFor('Johansson')),t=buildAvatar(recipeFor('Thuan'));
 try{
  assert.equal(kikkouSurface(j.face.head),kikkouSurface(j.body));
  assert.notEqual(kikkouSurface(t.face.head),kikkouSurface(t.body));
  const mask=j.face.head.geometry.getAttribute('ink');
  assert.ok(mask.array.some(n=>n<.1)&&mask.array.some(n=>n>.99));
  for(const look of ['swim','clothes']){
   j.wear(look);
   const bodies=j.root.children.filter(o=>o.isSkinnedMesh&&o.visible&&!o.userData.outline);
   assert.ok(bodies.some(o=>kikkouSurface(o)===kikkouSurface(j.face.head)));
  }
 }finally{j.dispose();t.dispose();}
});

test('walking keeps slight reciprocal swing and settles without whipping his head',()=>{
 const j=buildAvatar(recipeFor('Johansson')),a=createAvatarAnimator(j,{random:()=>.5});
 try{
  let head=0,swing=0,pelvis=0,armChange=0,previous=0;
  for(let i=0;i<190;i++){
   const speed=i<20?i/20*1.35:i<145?1.35:Math.max(0,1.35*(166-i)/21);
   a.update(1/60,{speed});
   const b=j.bones;
   if(i>35&&i<140){
    head=Math.max(head,Math.abs(b.head.rotation.y));
    pelvis=Math.max(pelvis,Math.abs(b.hips.rotation.y));
    swing=Math.max(swing,Math.abs(b.shoulderL.rotation.x-b.shoulderR.rotation.x));
    armChange=Math.max(armChange,Math.abs(b.shoulderL.rotation.x-previous));
   }
   previous=b.shoulderL.rotation.x;
  }
  assert.ok(swing>.30&&pelvis>.035,`swing=${swing}, pelvis=${pelvis}`);
  assert.ok(head<.09&&armChange<.13,`head=${head}, shoulder step=${armChange}`);
  assert.ok(Math.abs(j.bones.shoulderL.rotation.x)<.09);
 }finally{j.dispose();}
});
