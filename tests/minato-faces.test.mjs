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

import {measure} from '../src/avatars/build.js';
import {shapeHeadPoint} from '../src/avatars/head-profile.js';
import {drawnEye,eyeShape} from '../src/avatars/eyes3d.js';
import {paintedEyes} from '../src/avatars/face.js';
import {castPerformance} from '../src/avatars/minato-faces.js';

test('individual silhouettes and lid curves survive a change of expression',()=>{
 const seen=new Map();
 function unique(group,name,shape){
  const key=group+JSON.stringify(shape);
  assert.ok(!seen.has(key),name+' shares '+group+' with '+seen.get(key));
  seen.set(key,name);
 }
 for(const name of RESIDENT_NAMES){
  const r=recipeFor(name),m=measure(r),p=cartoonFace(r),e=drawnEye(p,m);
  const widths=[-.8,-.6,-.35,-.1,.15,.4,.65].map(y=>
   shapeHeadPoint({x:Math.sqrt(1-y*y),y,z:0},m.profile).x);
  // Remove scale so differently sized copies of the same head fail.
  unique('silhouette',name,widths.map(w=>Math.round(100*w/widths[3])));
  unique('smile',name,p.mouth.drawing.slice(0,3));
  unique('gasp',name,p.mouth.drawing.slice(3));
  const acting=castPerformance(name);
  unique('line reading',name,[acting.pace,acting.tilt]);
  if(!e){assert.equal(name,'Mr Fujita');assert.equal(p.eyes.style,'squint');continue;}
  assert.deepEqual(paintedEyes(p).drawn,e);
  for(const mood of ['open','wide','worry','shock']){
   const s=eyeShape(p.eyes.style,mood,null,e);
   unique(mood,name,[s.topAmp,s.botAmp,s.corner,s.pTop,s.pBot]);
   assert.ok(s.rx>0&&s.iry>0&&s.rx<17&&s.ry<=17);
  }
 }
});

test('Thuan and Vy have independent face parts and wardrobe overrides still work',()=>{
 const [a,b]=['Thuan','Vy'].map(n=>cartoonFace(recipeFor(n)));
 assert.notDeepEqual(a.brows.curve,b.brows.curve);
 assert.notDeepEqual(a.mouth.curves.rest,b.mouth.curves.rest);
 assert.notDeepEqual(a.mouth.curves.smile,b.mouth.curves.smile);
 assert.ok(a.eyes.drawn.corner>b.eyes.drawn.corner);
 for(const name of ['Thuan','Vy']){
  const r=recipeFor(name);
  const changed=cartoonFace({...r,brows:{...r.brows,style:'thick'},mouth:{...r.mouth,style:'flat'}});
  assert.equal(changed.brows.curve,null);
  assert.equal(changed.mouth.curves,null);
  assert.equal(changed.cheekWidth,cartoonFace(r).cheekWidth);
 }
});

test('every resident has individual brows and smile curves without locking wardrobe choices',()=>{
 const brows=new Set(),smiles=new Set(),rests=new Set();
 for(const name of RESIDENT_NAMES){
  const r=recipeFor(name),a=cartoonFace(r);
  const check=(set,curve,length)=>{
   assert.equal(curve.length,length,name);
   assert.ok(curve.every(Number.isFinite),name);
   assert.ok(!set.has(JSON.stringify(curve)),name);
   set.add(JSON.stringify(curve));
  };
  check(brows,a.brows.curve,14);
  check(smiles,a.mouth.curves.smile,8);
  if(a.mouth.curves.rest)check(rests,a.mouth.curves.rest,8);
  else assert.ok(['grin','cat','teeth'].includes(a.mouth.style),name);
  const edited=cartoonFace({...r,brows:{...r.brows,style:'none'},mouth:{...r.mouth,style:'open'===r.mouth.style?'soft':'open'}});
  assert.equal(edited.brows.curve,null,name);
  assert.equal(edited.mouth.curves,null,name);
 }
});
