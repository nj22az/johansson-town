import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {TUNNEL,coachPose,railPoint} from '../src/world/shiosaki-tunnels.js';
import {buildMainlandStation,mainlandTrainAt} from '../src/world/mainland-station.js';
import {buildShiosakiTerrain} from '../src/world/mainland-terrain.js';

const station=buildMainlandStation();
const shell=station.group.getObjectByName('Shiosaki · twin curved rail bores');
const ground=buildShiosakiTerrain(new THREE.Group(),{loadArmour:null}).getObjectByName('Raised coral terrace behind seawall');
const ray=new THREE.Raycaster();
const v=(x,y,z)=>new THREE.Vector3(x,y,z);

test('both bores follow the track, clear the coach and carry real overburden',()=>{
 for(const s of [-1,1]){
  for(let d=TUNNEL.mouth+.5;d<TUNNEL.end-.1;d+=.44){
   const {x,z}=railPoint(s*d);
   ray.set(v(x,8e1,z),v(0,-1,0));
   const groundY=ray.intersectObject(ground)[0]?.point.y;
   const archY=ray.intersectObject(shell)[0]?.point.y;
   assert.ok(groundY>5.05&&archY>4.91&&archY<4.96,[x,z,groundY,archY].join());
  }
  for(let d=0;d<=TUNNEL.handoff;d+=.1){
   const {x,z,yaw}=coachPose(s*d);
   for(const dx of [-6.83,0,6.83])for(const dz of [-1.4,1.4]){
    const px=Math.abs(x+dx*Math.cos(yaw)+dz*Math.sin(yaw));
    const pz=z+dz*Math.cos(yaw)-dx*Math.sin(yaw);
    const offset=Math.abs(Math.hypot(Math.max(0,px-TUNNEL.mouth),pz-TUNNEL.axis-TUNNEL.radius)-TUNNEL.radius);
    assert.ok(Math.hypot(offset,3.49-TUNNEL.spring)<TUNNEL.bore-.1);
   }
  }
 }
});

test('each coach is geometrically occluded before the schedule changes visibility',()=>{
 for(const [time,absent] of [[428,427.99],[444,444.01]]){
  assert.equal(mainlandTrainAt(absent).visible,false);
  station.update(.1,{minutes:time});
  const coach=station.group.getObjectByName('Coastal Line motor coach');
  assert.equal(coach.visible,true);
  coach.updateWorldMatrix(true,true);
  for(const x of [-17,0,17])for(const z of [40,47.78])for(const y of [1.65,4.6]){
   const eye=v(x,y,z);
   for(const end of [-6.81,6.81])for(const side of [-1.37,1.37])for(const top of [.04,3.48]){
    const target=v(end,top,side).applyMatrix4(coach.matrixWorld);
    ray.set(eye,target.clone().sub(eye).normalize());
    const hit=ray.intersectObject(shell)[0];
    assert.ok(hit&&hit.distance<eye.distanceTo(target),[time,x,y,z,end,side,top].join());
   }
  }
 }
});
