import test from 'node:test';
import assert from 'node:assert/strict';
import {stepHeadingTurn,headingDifference} from '../src/people/heading-turn.js';
const DT=1/60;

test('a calm point-to-point turn is shortest-path, capped at3rad/s and flat at both ends',()=>{
 for(const [from,to] of [[0,Math.PI/2],[0,-Math.PI],[Math.PI-.03,-Math.PI+.03],[0,.01]]){
  let state=null,yaw=from,velocities=[],elapsed=0,firstPlan=null;
  for(let frame=0;frame<1000;frame++){
   const result=stepHeadingTurn(state,yaw,to,DT,{exact:true});firstPlan??=result.state;
   const velocity=Math.abs(headingDifference(yaw,result.yaw))/DT;
   assert.ok(velocity<=3+1e-10,'actual sampled angular speed stays capped');
   velocities.push(velocity);elapsed+=result.consumed;yaw=result.yaw;state=result.state;
   if(result.done)break;
  }
  assert.ok(Math.abs(headingDifference(yaw,to))<1e-12,'fixed endpoint is exact');
  assert.ok(elapsed>=.35-1e-10,'even a small intentional turn has a soft duration');
  assert.ok(Math.abs(elapsed-firstPlan.duration)<1e-10);
  const peak=Math.max(...velocities);
  assert.ok(velocities[0]<peak*.1,'turn eases out of the held pose');
  assert.ok(velocities.at(-1)<peak*.1,'turn eases into the held pose');
  const held=stepHeadingTurn(state,yaw,to,DT,{exact:true});assert.equal(held.done,true);assert.equal(held.consumed,0);assert.equal(held.yaw,yaw);
 }
});

test('small target jitter cannot restart forever; a material retarget rebases from the rendered pose',()=>{
 let state=null,yaw=0,doneAt=null;
 for(let frame=0;frame<100;frame++){
  const r=stepHeadingTurn(state,yaw,Math.PI/2+.009*Math.sin(frame),DT);state=r.state;yaw=r.yaw;
  if(r.done){doneAt=frame;break;}
 }
 assert.ok(doneAt!==null&&doneAt<65,'moving-frame jitter does not postpone arrival');
 const actual=yaw-.1,r=stepHeadingTurn(state,actual,-Math.PI/2,DT);
 assert.equal(r.state.from,actual,'the new turn starts from what is actually drawn');
 assert.ok(Math.abs(headingDifference(actual,r.yaw))<.001,'no catch-up snap after retarget');
 const exactTarget=yaw+.01;let exact=stepHeadingTurn(null,yaw,exactTarget,DT,{exact:true});
 for(let i=0;i<30&&!exact.done;i++)exact=stepHeadingTurn(exact.state,exact.yaw,exactTarget,DT,{exact:true});
 assert.equal(exact.done,true);assert.ok(Math.abs(headingDifference(exact.yaw,exactTarget))<1e-12,'new fixed station target settles exactly despite jitter tolerance');
});

test('an already aligned travelling heading does not wait or snap, while a fixed station still settles exactly',()=>{
 const r=stepHeadingTurn(null,.001,0,DT);
 assert.equal(r.done,true);assert.equal(r.yaw,.001);assert.equal(r.consumed,0);
 const heaved=stepHeadingTurn(r.state,.003,0,DT);
 assert.equal(heaved.done,true);assert.equal(heaved.yaw,.003);assert.equal(heaved.consumed,0,'minor heave does not schedule an invisible .35s turn');
 const station=stepHeadingTurn(null,.001,0,DT,{exact:true});
 assert.equal(station.done,false);assert.equal(station.state.duration,.35);assert.ok(station.yaw<.001&&station.yaw>0);
 const held=stepHeadingTurn(null,0,0,DT,{exact:true}),corrected=stepHeadingTurn(held.state,.01,0,DT,{exact:true});
 assert.equal(corrected.done,false);assert.equal(corrected.state.from,.01);assert.ok(corrected.yaw>0&&corrected.yaw<.01,'a small external pose correction eases from its actual heading, never snaps back to the completed state');
});

test('heading turn leaves unused frame time for translation and rejects invalid headings',()=>{
 let r=stepHeadingTurn(null,0,.3,.34);
 r=stepHeadingTurn(r.state,r.yaw,.3,.1);
 assert.equal(r.done,true);assert.ok(Math.abs(r.consumed-.01)<1e-12);
 assert.throws(()=>stepHeadingTurn(null,NaN,0,DT),/finite/);
});

test('small rendered-heading carriage during a turn never adds correction speed to the eased angular cap',()=>{
 let state=null,yaw=0,done=false;
 for(let frame=0;frame<150&&!done;frame++){
  const actual=yaw+.006*Math.sin(frame*.7),r=stepHeadingTurn(state,actual,Math.PI/2,DT);
  assert.ok(Math.abs(headingDifference(actual,r.yaw))<=3*DT+1e-10,'the authored turn is capped relative to the actual current rendered heading');
  yaw=r.yaw;state=r.state;done=r.done;
 }
 assert.equal(done,true,'small moving-frame carriage still reaches travelling facing tolerance');assert.ok(Math.abs(headingDifference(yaw,Math.PI/2))<=.02);
});
