import test from 'node:test';
import assert from 'node:assert/strict';
import {RIDE,rideSamples} from '../tools/ride-through.mjs';
import {activeRoutes,routeAt} from '../src/world/layout.js';

// The ride-through (tools/ride-through.mjs) is a browser run; this checks its plan without one.
test('the ride covers each leg both ways at a second a sample, slowly at a stop, and once on a wet night',()=>{
 assert.equal(RIDE.legs.length>=3,true);
 assert.ok(RIDE.slowStep<RIDE.step/3,'the slow approach is a walk');
 assert.ok(RIDE.night.rain&&RIDE.night.minutes>=20*60,'the wet pass is after dark, in rain');
 for(const leg of [...RIDE.legs,RIDE.slow]){
  const s=rideSamples(leg.points,RIDE.step);
  assert.ok(s.length>=3,leg.name);
  // Every sample is somewhere you can be: on a street, a footway or a walk of the plan.
  for(const [x,z] of s)assert.ok(routeAt(x,z,.6),`${leg.name}: ${x.toFixed(1)}, ${z.toFixed(1)} is on a way`);
  // Facing along the leg: yaw turns forward into (-sin, -cos).
  const [a,b]=[leg.points[0],leg.points.at(-1)],[,,yaw]=s[0],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
  assert.ok(Math.abs(-Math.sin(yaw)-(b[0]-a[0])/d)<1e-9&&Math.abs(-Math.cos(yaw)-(b[1]-a[1])/d)<1e-9);
 }
 assert.ok(activeRoutes().length>10);
});
