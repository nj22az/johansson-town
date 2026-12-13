import test from 'node:test';
import assert from 'node:assert/strict';
import {mainlandLandMass,shiosakiLaunchPose} from '../src/world/mainland-plan.js';
import {airportLandAt} from '../src/world/shiosaki-airport-plan.js';
import {airportShoreDistance} from '../src/world/airport-island.js';
test('the off-shore Shiosaki launch route clears Kitano and the airfield in both directions',()=>{
 for(const from of ['town','mainland'])for(let i=0;i<=7000;i++){
  const {x,z}=shiosakiLaunchPose(i/7000,from);
  assert.ok(!airportLandAt(x+318,z+280,6.25),'airfield: '+[x,z]);
  assert.ok(airportShoreDistance(x,z)>6.25,'Kitano shore: '+[x,z]);
  // The actual berth lies next to the pier; the hull/pier interface is checked
  // separately in shiosaki-berth.test.mjs, not by an over-conservative disc.
  if(Math.abs(x+313)>8||z< -313)
   assert.ok(!mainlandLandMass(x,z,5.25),'mainland shore: '+[x,z]);
 }
});
