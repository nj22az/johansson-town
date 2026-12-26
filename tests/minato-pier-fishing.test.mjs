import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createPierFishing,awardPierLanding} from '../src/world/minato-pier-fishing.js';
const tick=(g,n)=>{while(n>1e-7){const dt=Math.min(.05,n);g.step(dt);n-=dt;}};
const cast=g=>{assert.equal(g.cast(),true);assert.equal(g.hook(),false);tick(g,2.4);assert.equal(g.state.phase,'bite');};
test('cast takes flight, wait, bite and can miss the hook, without rewarding',()=>{
 const g=createPierFishing({random:()=>0,onLand(){assert.fail('premature reward');}});cast(g);tick(g,3);assert.equal(g.state.phase,'missed');cast(g);
});
test('a reef fight rewards a chosen catch exactly once',()=>{
 const record=[],f={id:'aigo'};
 const g=createPierFishing({random:()=>0,selectCatch:i=>(assert.equal(i,2),f),onLand:x=>(record.push(x),{title:'Caught'})});
 g.select(2);cast(g);assert.equal(g.select(1),false);assert.equal(g.hook(),true);
 for(let i=0;i<8&&g.state.phase==='reeling';i++){g.setHeld(true);tick(g,1.08);g.setHeld(false);tick(g,.9);}
 assert.equal(g.state.phase,'landed');assert.equal(g.state.result.title,'Caught');tick(g,6);assert.deepEqual(record,[f]);
});
test('continuous reeling can snap the line and cancel cannot award afterwards',()=>{
 const g=createPierFishing({random:()=>0,onLand(){assert.fail('premature reward');}});
 g.select(2);cast(g);g.hook();g.setHeld(true);tick(g,8);assert.equal(g.state.phase,'missed');cast(g);g.hook();g.setHeld(true);tick(g,1);g.cancel();tick(g,30);assert.equal(g.state.phase,'closed');
});
test('keyboard or gamepad taps advance reeling without requiring a hold',()=>{
 const g=createPierFishing({random:()=>0});cast(g);g.hook();g.pulse();tick(g,.3);const advanced=g.state.progress;assert.ok(advanced>0);tick(g,.8);assert.ok(g.state.progress<advanced+.08);
});
test('long scheduling gaps cannot skip a bite, and junk delta is ignored',()=>{
 const g=createPierFishing({random:()=>0});g.cast();g.step(200);g.step(NaN);g.step(-3);assert.equal(g.state.phase,'casting');assert.ok(g.state.age<=.151);
});
test('existing save count, fish items and second-catch clue remain compatible',()=>{
 const state={fish:0,inventory:[],notes:[]};
 const deps={addItem:i=>state.inventory.push(i),note:i=>state.notes.push(i),fishItem:f=>'Existing fish: '+f.id};
 assert.equal(awardPierLanding(state,{id:'mijun'},deps),'fish');
 const resumed=JSON.parse(JSON.stringify(state));
 const resumedDeps={...deps,addItem:i=>resumed.inventory.push(i),note:i=>resumed.notes.push(i)};
 assert.equal(awardPierLanding(resumed,{id:'mijun'},resumedDeps),'page');
 assert.equal(awardPierLanding(resumed,{id:'mijun'},resumedDeps),'fish');
 assert.equal(resumed.fish,3);assert.equal(resumed.notes.length,1);
 assert.deepEqual(resumed.inventory,['Existing fish: mijun','Waterlogged page · Kings of Ben…','Existing fish: mijun']);
});
