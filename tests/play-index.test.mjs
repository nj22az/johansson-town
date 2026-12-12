import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createPlay,restorePlay,bearingTo,giverOpen,STAMP_POINTS} from '../src/play/index.js';
import {STAMPS} from '../src/play/stamps.js';
import {errandPlace,errandTemplate,errandDayKey} from '../src/play/errands.js';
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

test('loading, walking, and waiting at a stand do not award anything; pressing it once does',()=>{
 const state=restorePlay();
 let saves=0;
 const {play,lines}=make(state,{save:()=>saves++});
 const s=STAMPS[0],original=structuredClone(state);
 for(let i=100;i>=0;i--)play.update(.5,{x:s.x+i,z:s.z,y:0,minutes:600});
 for(let i=0;i<80;i++)play.update(.5,{x:s.x,z:s.z,y:0,minutes:800});
 assert.deepEqual(state,original);
 assert.equal(saves,0);
 assert.equal(lines.length,0);
 assert.equal(play.useStamp(s.id),true);
 assert.ok(state.stamps.collected[s.id]);
 assert.equal(state.progress.stats.stamps,1);
 assert.ok(state.progress.points>=STAMP_POINTS);
 assert.deepEqual(lines,[],'stamp collection leaves the dialogue channel clear');
 const pts=state.progress.points;
 assert.equal(play.useStamp(s.id),false);
 assert.equal(state.progress.points,pts);
 assert.equal(saves,1);
});

test('pressing from out of reach, upstairs, indoors or while paused does nothing',()=>{
 const state=restorePlay();
 const {play}=make(state);
 const s=STAMPS[1];
 for(const view of [{x:s.x+3},{y:2},{inside:'sakura'},{paused:true}]){
  play.update(.5,{x:s.x,z:s.z,y:0,minutes:600,...view});
  assert.equal(play.useStamp(s.id),false);
 }
 assert.deepEqual(state.stamps.collected,{});
 assert.equal(state.progress.points,0);
});

test('an accepted errand requires a local, explicit pickup and handover',()=>{
 const state=restorePlay();
 let clock=1_000_000;
 const {play,lines}=make(state,{now:()=>clock});
 const id='bento-office',t=errandTemplate(id),from=errandPlace(t.from),to=errandPlace(t.to);
 state.errands.offered=[id];state.errands.day=errandDayKey();
 assert.equal(play.accept(id),true);
 assert.equal(play.accept(id),false,'one at a time');
 play.update(.5,{x:from.x,z:from.z,minutes:3*60});
 assert.equal(play.useErrand(t.from),false,'cannot collect at a closed door');
 play.update(.5,{x:from.x,z:from.z,minutes:12*60});
 assert.equal(state.errands.active?.stage,'pickup','arriving does not pick it up');
 assert.equal(play.useErrand(t.to),false,'wrong door');
 assert.equal(play.useErrand(t.from),true);
 assert.equal(state.errands.active?.stage,'carry');
 clock+=10_000;
 play.update(.5,{x:to.x,z:to.z,minutes:12*60});
 assert.equal(state.errands.active?.stage,'carry','arriving does not deliver');
 assert.equal(state.progress.points,0);
 assert.equal(play.useErrand(t.to),true);
 assert.equal(state.errands.active,null);
 assert.equal(state.progress.stats.errands,1);
 assert.equal(state.progress.stats.briskErrands,1);
 assert.ok(state.progress.points>0);
 assert.equal(play.useErrand(t.to),false,'does not double award');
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
