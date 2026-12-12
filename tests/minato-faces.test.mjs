import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './fixtures.mjs';
import {recipeFor,RESIDENT_NAMES} from '../src/avatars/cast.js';
import {cartoonFace,createLineReading} from '../src/avatars/minato-faces.js';
import {buildAvatar} from '../src/avatars/build.js';
import {createAvatarAnimator} from '../src/avatars/animate.js';
installDOM();

test('the town has bounded drawings without changing save data or visitors',()=>{
 for(const name of RESIDENT_NAMES){
  const r=recipeFor(name),saved=JSON.stringify(r),p=cartoonFace(r);
  for(const n of [p.eyes.size,p.eyes.spacing,p.eyes.width,p.brows.size,p.blush,p.mouth.width])assert.ok(n>=0&&n<=1,name);
  assert.equal(JSON.stringify(r),saved);
 }
 const visitor=recipeFor('Harbour visitor');
 assert.equal(cartoonFace(visitor),visitor);
 assert.equal(createLineReading('Harbour visitor'),null);
});
test('held speech drawings, pause, recovery and different tempos',()=>{
 const times=[];
 for(const name of ['Vy','Johansson']){
  const read=createLineReading(name),frames=Array.from({length:120},()=>read(1/60,true));
  assert.deepEqual(new Set(frames.map(f=>f.syllable)),new Set(['narrow','round','wide','']));
  times.push(frames.findIndex(f=>f.syllable==='wide'));
  assert.ok(frames.some(f=>f.nod<0)&&frames.some(f=>f.nod>.05));
  assert.equal(read(1/60,false).syllable,'');
  for(let i=0;i<60;i++)read(1/60,false);
  assert.equal(read(1/60,false).nod,0);
 }
 assert.ok(times[0]<times[1]);
});
test('eyes find a speaker early and changing vowels invalidate the painted mouth',()=>{
 const a=buildAvatar(recipeFor('Thao')),anim=createAvatarAnimator(a);
 try{
  a.root.rotation.y=0;
  anim.update(.03,{gaze:[1,a.measure.headCentre,2],talking:true});
  assert.ok(a.faceState.look[0]>.1);
  assert.equal(a.faceState.syllable,'narrow');
  assert.equal(a.paintFace({syllable:'narrow'}),false);
  assert.equal(a.paintFace({syllable:'wide'}),true);
  anim.update(.02,{talking:false});
  assert.equal(a.faceState.talk,0);
 }finally{a.dispose();}
});
