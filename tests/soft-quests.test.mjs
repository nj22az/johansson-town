import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
 pickDailyQuests,ensureDailyQuests,recordFormSale,townDay,stockholmDayKey,SOFT_QUEST_POOL
} from '../src/progression/soft-quests.js';

test('same dayKey yields the same 1–2 picks from the fixed pool',()=>{
 const a=pickDailyQuests('2026-09-19');
 const b=pickDailyQuests('2026-09-19');
 assert.deepEqual(a,b);
 assert.ok(a.length===1||a.length===2);
 assert.ok(a.every(id=>SOFT_QUEST_POOL.includes(id)));
});

test('day change yields a fresh roll; mid-day reload keeps picks',()=>{
 const dayA=pickDailyQuests('2026-03-01');
 const dayB=pickDailyQuests('2026-03-02');
 // Different calendar keys must not be forced equal; assert reload stability instead.
 const state={lastDayKey:'2026-03-01',dailyQuests:dayA,dailyDone:{notice:true}};
 ensureDailyQuests(state,new Date('2026-03-01T15:00:00+01:00'));
 assert.equal(state.lastDayKey,'2026-03-01');
 assert.deepEqual(state.dailyQuests,dayA);
 assert.equal(state.dailyDone.notice,true);
 ensureDailyQuests(state,new Date('2026-03-02T08:00:00+01:00'));
 assert.equal(state.lastDayKey,'2026-03-02');
 assert.deepEqual(state.dailyQuests,dayB);
 assert.deepEqual(state.dailyDone,{});
});

test('no new printing tasks after the refit, legacy sales still recorded',()=>{
 assert.ok(!SOFT_QUEST_POOL.includes('form3_sell'));
 const state={};recordFormSale(state,4920);
 assert.equal(state.story.sold_model,true);
 assert.equal(state.story.sold_form_day,townDay(4920));
});
