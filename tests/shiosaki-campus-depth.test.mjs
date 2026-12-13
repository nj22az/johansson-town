import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildMainlandSchool} from '../src/world/mainland-school.js';
import {buildMainlandAirport} from '../src/world/mainland-airport.js';
import {buildShiosakiTerrain} from '../src/world/mainland-terrain.js';
import {nearCoplanar,describe} from '../tools/near-coplanar.mjs';

test('Shiosaki school and airfield clear the headland, including rendered lettering and ink',()=>{
 installDOM();
 const parent=new THREE.Group(),opts={parent,register(){},colliders:[]};
 buildShiosakiTerrain(parent);
 buildMainlandSchool({...opts,origin:[0,0,0]});
 buildMainlandAirport(opts);
 const bounds=name=>new THREE.Box3().setFromObject(parent.getObjectByName(name));
 const meet=(a,b)=>assert.ok(Math.abs(bounds(a).max.x-bounds(b).min.x)<.00001,a+' meets '+b);
 meet('Eastern access road from Shiosaki','Terminal public forecourt');
 meet('Service apron behind fence','Apron taxiway throat');
 meet('Apron taxiway throat','Airside runway');
 assert.ok(parent.getObjectByName('Shiosaki Airport fascia').material[1].map);
 assert.deepEqual(nearCoplanar(parent,{ink:true}).map(describe),[]);
});
