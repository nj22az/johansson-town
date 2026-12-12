import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {createIslandPlay} from '../src/island/play.js';
import {QUICK_CROSSING} from '../src/world/ferry-quick-crossing.js';

function setup(prepare=async()=>{}){
 installDOM();
 const state={yen:1000,inventory:['Saved keepsake']};
 const placed=[],menus=[];let saved=0,aboard=false,timePassed=0;
 const world={group:new THREE.Group(),colliders:[],people:[],kitano:{loaded:false,prepare}};
 const play=createIslandPlay({world,player:new THREE.Object3D(),camera:new THREE.PerspectiveCamera(),
  activities:{state,save(){saved++;},close(){},menu(title){menus.push(title);}},
  aboard:()=>aboard,getMinutes:()=>720,getRain:()=>false,passTime:m=>{timePassed+=m;},place:(...args)=>placed.push(args)});
 return {play,state,placed,menus,board(){aboard=true;},get saved(){return saved;},get timePassed(){return timePassed;}};
}

test('quick travel places the player ashore once, without changing fares, time, or progress',async()=>{
 let loaded=false;
 const f=setup(async()=>{loaded=true;});
 assert.deepEqual(f.play.quickTravelOptions().map(d=>d.id),['airport']);
 assert.equal(await f.play.quickCrossing('town'),false);
 assert.equal(await f.play.quickCrossing('airport'),true);
 assert.equal(loaded,true);
 const q=QUICK_CROSSING.airport;assert.deepEqual(f.placed,[[...q.stand,q.ground,q.facing]]);
 assert.equal(f.saved,1);assert.equal(f.timePassed,0);assert.equal(f.state.island.journey.location,'airport');
 assert.equal(f.state.island.visits,0);assert.equal(f.state.yen,1000);assert.deepEqual(f.state.inventory,['Saved keepsake']);
 assert.equal(await f.play.quickCrossing('town'),true);
 assert.equal(f.state.island.journey.location,'town');
});

test('quick travel blocks re-entry and preserves the previous shore if loading fails',async()=>{
 let fail;const f=setup(()=>new Promise((_,reject)=>{fail=reject;}));
 const travel=f.play.quickCrossing('airport');
 assert.equal(f.play.cinematic,true);
 assert.equal(await f.play.quickCrossing('airport'),false);
 fail(new Error('offline'));assert.equal(await travel,false);
 assert.equal(f.state.island.journey.location,'town');
 assert.equal(f.play.active,false);assert.equal(f.saved,0);assert.equal(f.placed.length,0);
 assert.deepEqual(f.menus,['Quick Travel unavailable']);
 f.board();assert.deepEqual(f.play.quickTravelOptions(),[]);
 assert.equal(await f.play.quickCrossing('airport'),false);
});
