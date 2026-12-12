import test from 'node:test';
import assert from 'node:assert/strict';
import {KITANO_BOARD_ROUNDS,KITANO_LAST_BOAT,kitanoBoardRound,kitanoLandingNotice,kaiPierLine,kitanoPlaceAt} from '../src/world/kitano-pier-life.js';
import {FERRY_TIMETABLE,FERRY_PREPARE_MINUTES} from '../src/world/ferry-timetable.js';
import {KITANO_SHORE_ZONES,kitanoSurfLevel} from '../src/audio/kitano-shore.js';
import {airportWorld,AIRPORT_LANDING} from '../src/world/airport-ground.js';
import {TROPIC_PLACES} from '../src/world/tropical-island.js';

test('Kitano keeps board rounds away from sailing preparation and actual call windows',()=>{
 const arrival=FERRY_TIMETABLE.find(s=>s.id==='out-0').arrives;
 const departure=FERRY_TIMETABLE.find(s=>s.id==='in-1').departs;
 assert.equal(KITANO_BOARD_ROUNDS.length,2);
 for(const [a,b] of KITANO_BOARD_ROUNDS){
  assert.ok(a>arrival+15&&b<departure-FERRY_PREPARE_MINUTES-5);
  assert.ok(kitanoBoardRound(a+1440));assert.equal(kitanoBoardRound(b),false);
 }
});
test('the landing notice and Kai distinguish a due sailing from tomorrow’s first boat',()=>{
 assert.match(kitanoLandingNotice(721),/Next scheduled boat to Minato: 14:08/);
 assert.match(kitanoLandingNotice(KITANO_LAST_BOAT),/22:45/);
 assert.match(kitanoLandingNotice(KITANO_LAST_BOAT+1),/tomorrow: 08:08/);
 assert.match(kaiPierLine({minutes:KITANO_LAST_BOAT-1}),/22:45/);
 assert.match(kaiPierLine({minutes:KITANO_LAST_BOAT+1}),/08:08 tomorrow/);
 assert.match(kaiPierLine({minutes:560,rest:'at board'}),/check the board/);
 assert.match(kaiPierLine({minutes:720,rest:'at lunch'}),/lunch tin/);
 assert.match(kaiPierLine({minutes:560,rest:'at board',task:{id:'line'}}),/lines a little room/);
});
test('surf fades out away from each bay and cannot bleed into the pier or lookout',()=>{
 for(const z of KITANO_SHORE_ZONES){
  assert.equal(kitanoSurfLevel(...z.at),z.gain);
  assert.ok(kitanoSurfLevel(z.at[0]+z.radius/2,z.at[1])<z.gain*.3);
  assert.equal(kitanoSurfLevel(z.at[0],z.at[1]+z.radius+1),0);
 }
 assert.equal(kitanoSurfLevel(...airportWorld(...TROPIC_PLACES.lookout)),0);
 assert.equal(kitanoSurfLevel(...AIRPORT_LANDING),0);
 assert.equal(kitanoSurfLevel(0,0),0);
});

test('Kitano knows its own districts on foot, independent of how the player arrived',()=>{
 assert.equal(kitanoPlaceAt(-51,33),'Ferry landing');
 assert.equal(kitanoPlaceAt(-7,22),'Kitano market square');
 assert.equal(kitanoPlaceAt(-40,50),'Kitano hamlet');
 assert.equal(kitanoPlaceAt(...TROPIC_PLACES.coralBay),'Coral Bay');
 assert.equal(kitanoPlaceAt(...TROPIC_PLACES.lookout),'Hinata lookout');
 assert.equal(kitanoPlaceAt(...TROPIC_PLACES.turtleCove),'Turtle Cove');
});
