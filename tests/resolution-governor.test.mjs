import test from 'node:test';
import assert from 'node:assert/strict';
import {createResolutionGovernor} from '../src/render/resolution-governor.js';
import {drawingDpr,graphicsProfile} from '../src/render/startup-recovery.js';
const run=(g,seconds,fps,active=true)=>{for(let i=0;i<seconds*fps;i++)g.sample(1/fps,{active});};
test('sustained overload reduces detail within bounds and sustained headroom restores it',()=>{
 const g=createResolutionGovernor();run(g,45,18);assert.ok(g.scale<1);assert.ok(g.scale>=2/3);
 const p=graphicsProfile({mobile:true,ios:true});
 assert.ok(drawingDpr({width:390,height:844,deviceDpr:3,profile:p,scale:g.scale})>=1);
 run(g,100,60);assert.equal(g.scale,1);
});
test('loading and hidden intervals do not lower quality; brief spikes do not cause pumping',()=>{
 const g=createResolutionGovernor();run(g,90,10,false);assert.equal(g.scale,1);
 run(g,2,15);run(g,10,60);assert.equal(g.scale,1);
 for(let i=0;i<10;i++){run(g,2,20);run(g,8,60);}assert.equal(g.scale,1);
});

for(const [device,w,h,deviceDpr] of [['iPhone 17',402,874,3],['iPad mini 7',744,1133,2]]){
 test(device+' reaches the native panel in either orientation and backs off under sustained load',()=>{
  const profile=graphicsProfile({ios:true,mobile:true,tablet:w>700});
  const g=createResolutionGovernor(profile);
  const ratio=(width=w,height=h)=>drawingDpr({width,height,deviceDpr,profile,scale:g.scale});
  assert.equal(profile.shadows,true);assert.equal(profile.shadowSize,1536);
  assert.equal(profile.samples,4);assert.ok(profile.preferHalfFloat&&profile.postprocess);
  assert.ok(ratio()<deviceDpr);
  run(g,30,60);
  for(const [a,b] of [[w,h],[h,w]]){
   assert.equal(ratio(a,b),deviceDpr);
   assert.ok(a*b*ratio(a,b)**2<=profile.pixelBudget);
  }
  run(g,30,30);assert.equal(ratio(),deviceDpr,'stable 30 Hz is not overload');
  run(g,45,21);assert.equal(ratio(),deviceDpr*.5);
  run(g,60,120);assert.equal(ratio(),deviceDpr);
 });
}
test('a large iPad scales from the capped buffer and never exceeds it',()=>{
 const profile=graphicsProfile({mobile:true,ios:true,tablet:true});
 const size=scale=>drawingDpr({width:1376,height:1032,deviceDpr:2,profile,scale});
 assert.ok(size(1)**2*1376*1032<=3400001);
 assert.ok(size(.9)<size(1));
 const safe=graphicsProfile({mobile:true,ios:true,tablet:true,safe:true});
 assert.ok(!safe.retina&&!safe.shadows&&safe.pixelBudget<=650000);
});
test('recurring long frames lower resolution even when the average looks playable',()=>{
 const g=createResolutionGovernor({retina:true});run(g,25,60);
 for(let i=0;i<450;i++)g.sample(i%4===0 ? .05 : 1/120);
 assert.ok(g.scale<1);
 const level=g.scale;run(g,40,60,false);assert.equal(g.scale,level);
 run(g,35,60);assert.equal(g.scale,1);
});
