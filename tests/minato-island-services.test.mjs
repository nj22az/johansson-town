import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';
import {buildSchool} from '../src/world/school.js';
import {buildClinic} from '../src/world/interiors/town-hall.js';
import {buildPoliceStationInterior} from '../src/world/interiors/police-station.js';
import {KOBAN} from '../src/world/police-station-layout.js';
import {nearCoplanar,longestView} from '../tools/near-coplanar.mjs';
import {KIKKOU_ROOMS} from '../src/render/kikkou-ids.js';

installDOM();
function buildService(build,id){
 const room=new THREE.Group(),actions=[],spots=new Map();
 build({site:{id},room,exit(){},collider(){},doctorIn:()=>false,
  reg(o,label,fn){assert.ok(!spots.has(label),label);spots.set(label,fn);},action(...values){actions.push(values);}});
 room.updateMatrixWorld(true);
 assert.equal(nearCoplanar(room,{maxDistance:longestView(room),minArea:.0005,ink:KIKKOU_ROOMS.has(id)}).length,0);
 assert.deepEqual(actions,[],'no interaction on entry');
 return {room,spots,run(label){assert.ok(spots.has(label),label);spots.get(label)();return actions.pop();}};
}

test('the hall has one emergency room with a door and a separate bell, still on the clinic id',()=>{
 const sites=[],prompts=new Map(),log=[];
 buildSchool({group:new THREE.Group(),colliders:[]},{relocated:true,sites,register(o,label,fn){prompts.set(label,fn);},
  enter(site){log.push(site.id);},onAction(...args){log.push(args);}});
 assert.equal(sites.find(s=>s.id==='clinic').title,'Minato Emergency Room');
 prompts.get('Ring the emergency room bell')();assert.match(log.pop()[2],/Shiosaki/);
 prompts.get('Go into the emergency room')();assert.deepEqual(log,['clinic']);
 const {room,run,spots}=buildService(buildClinic,'clinic');
 assert.equal(room.getObjectsByProperty('name','Examination couch').length,1);
 assert.equal(room.getObjectsByProperty('name','Cot castor').length,4);
 assert.equal(spots.has('Talk to Dr Nhung'),false);
 assert.match(run('Read the clinic hours')[2],/Shiosaki/);
 assert.match(run('Read the transfer board')[2],/Shiosaki/);
 assert.match(run('Sit down for a check-up')[2],/doctor is out/);
});

test('one island police office with one temporary cell, mainland handover and the original resident',()=>{
 assert.equal(KOBAN.id,'koban');assert.equal(KOBAN.resident,'Officer Mori');
 const {room,run}=buildService(buildPoliceStationInterior,KOBAN.id);
 assert.equal(room.getObjectsByProperty('name','Holding room plate').length,1);
 assert.match(run('Look into the holding room')[1],/Temporary holding cell/);
 for(const label of ['Read the handover sheet','Inspect the desk radio','Read the duty roster'])assert.match(run(label)[2],/Shiosaki/);
});
