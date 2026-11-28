import test from 'node:test';
import assert from 'node:assert/strict';
import {installDOM} from './fixtures.mjs';

test('the studio ident waits for a gesture, shares one town audio context and respects mute during decoding',async()=>{
 installDOM();document.baseURI='https://example.test/johansson-town/';
 const originalFetch=globalThis.fetch,oldWindow=globalThis.window;
 let contexts=0,starts=0,requested=[],finishDecode,lastSource;
 const node=()=>({gain:{value:0,setTargetAtTime(){}},pan:{value:0},connect(){return this;},disconnect(){}});
 class Context{
  constructor(){contexts++;this.destination={};this.currentTime=0;}
  createGain(){return node();}createStereoPanner(){return node();}
  resume(){return Promise.resolve();}
  createBufferSource(){return lastSource={...node(),start(){starts++;}};}
  decodeAudioData(){return new Promise(resolve=>{finishDecode=()=>resolve({duration:2.2});});}
 }
 globalThis.window={AudioContext:Context};
 globalThis.fetch=async url=>{requested.push(String(url));return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)};};
 try{
  const {playStudioIdent,townAudio}=await import('../src/audio/town-audio.js?studio-audio-test');
  assert.equal(contexts,0,'importing the title audio does not autoplay or create a context');assert.deepEqual(requested,[]);
  const first=playStudioIdent();await new Promise(resolve=>setImmediate(resolve));
  assert.equal(contexts,1);assert.deepEqual(requested,['https://example.test/johansson-town/assets/audio/studio/johansson-ident.mp3']);assert.equal(starts,0);
  townAudio.setEnabled(false);finishDecode();assert.equal(await first,false);assert.equal(starts,0,'muting during loading prevents deferred playback');
  townAudio.setEnabled(true);assert.equal(await playStudioIdent(),true);assert.equal(starts,1);assert.equal(contexts,1,'the ident uses the same context');
  assert.equal(requested.length,1,'the decoded cue is reused');
  document.hidden=true;assert.equal(await playStudioIdent(),false);document.hidden=false;
  assert.equal(await playStudioIdent(),false);assert.equal(starts,1,'resuming a hidden tab cannot overlap an unfinished source');
  lastSource.onended();assert.equal(await playStudioIdent(),true);assert.equal(starts,2,'replay becomes available when the source actually ends');
  townAudio.setEnabled(false);lastSource.onended();
  assert.equal(await playStudioIdent(),false);assert.equal(starts,2,'muted title stays silent');
 }finally{globalThis.fetch=originalFetch;globalThis.window=oldWindow;}
});

test('the loading badge reads saved mute for the active player, including the previous-save fallback',async()=>{
 installDOM();
 const {titleSoundEnabled}=await import('../title-menu.js?studio-sound-test');
 const {SAVE_KEY,PLAYERS_KEY,PREV_SUFFIX,slotKey}=await import('../src/save.js');
 assert.equal(titleSoundEnabled(),true);
 localStorage.setItem(SAVE_KEY,JSON.stringify({sound:false}));assert.equal(titleSoundEnabled(),false);
 localStorage.setItem(PLAYERS_KEY,JSON.stringify({active:'player-muted',players:[{id:'player-muted',name:'Muted'}]}));
 localStorage.setItem(slotKey('player-muted'),'invalid');
 localStorage.setItem(slotKey('player-muted')+PREV_SUFFIX,JSON.stringify({sound:false}));assert.equal(titleSoundEnabled(),false);
 localStorage.setItem(slotKey('player-muted'),JSON.stringify({sound:true}));assert.equal(titleSoundEnabled(),true);
});
