import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './fixtures.mjs';
import {buildAvatar,measure} from '../src/avatars/build.js';
import {recipeFor} from '../src/avatars/cast.js';
installDOM();
test('Johansson keeps his sculpt and complexion while his head reads less oversized',()=>{
 const r=recipeFor('Johansson'),m=measure(r),before=measure({...r,head:{...r.head,scale:.84}});
 assert.equal(r.head.form,'rugged');
 assert.equal(r.body.skin,'#f1cdb4');
 assert.equal(r.hair.style,'horseshoe');
 assert.equal(m.H,before.H);
 assert.ok(m.Rh/before.Rh<.9);
 assert.ok(m.leg>before.leg);
});
test('only Johansson loses the extra glow; his face and body retain the shared light floor',()=>{
 for(const [name,glow] of [['Johansson',false],['Thuan',true]]){
  const a=buildAvatar(recipeFor(name),{shadows:false});
  try{
   assert.equal(Boolean(a.face.head.material.emissiveMap),glow);
   assert.ok(a.face.head.material.userData.figureLight);
   assert.ok(a.body.material.userData.figureLight);
  }finally{a.dispose();}
 }
});
