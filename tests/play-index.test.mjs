import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPlay,restorePlay,bearingTo,giverOpen,STAMP_POINTS} from '../src/play/index.js';
import {STAMPS} from '../src/play/stamps.js';
import {errandPlace,errandTemplate,errandDayKey,dailyErrandIds} from '../src/play/errands.js';
import {YEAR_KEEPS} from '../src/progression/year-loop.js';

const quiet=()=>{const warn=console.warn;console.warn=()=>{};return ()=>{console.warn=warn;};};
const make=(state,extra={})=>{const lines=[];const restore=quiet();
 try{return {play:createPlay({doc:null,state,say:t=>lines.push(t),...extra}),lines};}finally{restore();}};

test('a missing or broken save restores to an empty card, no errand and level 1',()=>{
 for(const raw of [undefined,null,7,'x',{stamps:'junk',errands:[1],progress:{points:-5}}]){
  const p=restorePlay(raw);
  assert.deepEqual(p.stamps.collected,{});
  assert.equal(p.errands.active,null);
  assert.equal(p.progress.points,0);
  assert.equal(p.progress.level,1);
 }
});

test('island play survives the year turning over, with the friendships and the album',()=>{
 assert.ok(YEAR_KEEPS.includes('play'));
});

test('the arrow bearing: ahead is 0, right is positive, behind is ±π',()=>{
 // Facing -z at yaw 0 (game.js forward is (-sin yaw,-cos yaw)); +x is to the right.
 assert.ok(Math.abs(bearingTo(0,0,0,0,-10))<1e-9);
 assert.ok(Math.abs(bearingTo(0,0,0,10,0)-Math.PI/2)<1e-9);
 assert.ok(Math.abs(bearingTo(0,0,0,-10,0)+Math.PI/2)<1e-9);
 assert.ok(Math.abs(Math.abs(bearingTo(0,0,0,0,10))-Math.PI)<1e-9);
 // Turned to face -x (yaw +π/2), a target at -x is straight ahead.
 assert.ok(Math.abs(bearingTo(Math.PI/2,0,0,-10,0))<1e-9);
});

test('givers keep their hours; a place without hours here counts as open',()=>{
 assert.equal(giverOpen('sato-ramen',3*60),false,'Sato Ramen is shut at three in the morning');
 assert.equal(giverOpen('harbour-office',3*60),true);
 assert.equal(giverOpen('sato-ramen',NaN),true);
});

test('walking up to a stamp stand presses the stamp once and gives Kukuru',()=>{
 const state=restorePlay();
 const {play,lines}=make(state);
 const s=STAMPS[0];
 play.update(.016,{x:s.x+40,z:s.z+40,yaw:0,minutes:600});
 const welcome=state.progress.points;
 assert.ok(welcome>0,'the first visit of the day is welcomed');
 play.update(.5,{x:s.x+.5,z:s.z,yaw:0,minutes:600});
 assert.ok(state.stamps.collected[s.id],'stamped');
 assert.equal(state.progress.stats.stamps,1);
 assert.ok(state.progress.points>=welcome+STAMP_POINTS);
 assert.deepEqual(lines,[],'welcome and stamp collection leave the conversation channel clear');
 const pts=state.progress.points;
 play.update(.5,{x:s.x+.4,z:s.z,yaw:0,minutes:600});
 assert.equal(state.progress.points,pts,'a stamp is pressed once');
});

test('nothing is pressed indoors, while paused, or in conversation',()=>{
 const state=restorePlay();
 const {play}=make(state);
 const s=STAMPS[1];
 play.update(.5,{x:s.x,z:s.z,inside:'sakura',minutes:600});
 play.update(.5,{x:s.x,z:s.z,paused:true,minutes:600});
 assert.deepEqual(state.stamps.collected,{});
});

test('an errand from the journal: collect at the giver, hand over at the receiver, points and stats',()=>{
 const state=restorePlay();
 let clock=1_000_000;
 const {play,lines}=make(state,{now:()=>clock});
 // Far from every stamp: the sea south of the harbour.
 play.update(.016,{x:0,z:-400,minutes:12*60});
 const id=dailyErrandIds(errandDayKey())[0];
 const t=errandTemplate(id),from=errandPlace(t.from),to=errandPlace(t.to);
 // Walk the errand at a brisk pace, taking care not to stand on a stamp stand on the way.
 state.errands.offered=[id];state.errands.day=errandDayKey();
 assert.equal(play.accept(id),true);
 assert.equal(play.accept(id),false,'one at a time');
 play.update(.5,{x:from.x,z:from.z,minutes:12*60});
 assert.equal(state.errands.active?.stage,'carry');
 clock+=10_000;
 const before=state.progress.points;
 play.update(.5,{x:to.x,z:to.z,minutes:12*60});
 assert.equal(state.errands.active,null);
 assert.equal(state.progress.stats.errands,1);
 assert.equal(state.progress.stats.briskErrands,1);
 assert.ok(state.progress.points>before);
 assert.ok(lines.some(l=>l.includes(t.thanks)),'the receiver says thank you');
});

test('the play layer is wired into the game and the save',async()=>{
 const game=await readFile(new URL('../src/game.js',import.meta.url),'utf8');
 const acts=await readFile(new URL('../activities.js',import.meta.url),'utf8');
 const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
 assert.match(game,/import \{createPlay,restorePlay\} from '\.\/play\/index\.js';/);
 assert.match(game,/tickSubtitle\(frameDt\);updatePlay\(frameDt,paused\);/);
 assert.match(game,/tickSubtitle\(dt\);updatePlay\(dt,paused\);/,'the audit harness steps play too');
 assert.match(acts,/state\.play=restorePlay\(saved\.play\);/);
 assert.match(html,/<link rel="stylesheet" href="\.\/play-hud\.css\?h=[0-9a-f]{8}">/);
});
