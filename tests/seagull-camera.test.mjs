import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {createSeagullLens,createSeagullCamera} from '../src/input/seagull-camera.js';

const near=(a,b,tolerance=1e-9)=>assert.ok(a.distanceTo(b)<=tolerance,`${a.toArray()} differs from ${b.toArray()}`);
const bird=()=>({name:'Shio',activity:'Flying over the island',position:new THREE.Vector3(0,7,0),eye:new THREE.Vector3(0,7.08,.24),forward:new THREE.Vector3(0,0,1),velocity:new THREE.Vector3(),card:new THREE.Group()});
function fixture(reducedMotion=false){
 const camera=new THREE.PerspectiveCamera(65,1.6,.15,640);camera.position.set(4,1.7,-2);camera.rotation.set(.1,.3,0);
 let observed=bird();const events=new Map(),win={addEventListener(type,fn){const a=events.get(type)||[];a.push(fn);events.set(type,a);}};
 const view=createSeagullCamera({camera,getBird:()=>observed,doc:null,win,reducedMotion:()=>reducedMotion});
 return {camera,view,events,get bird(){return observed;},remove(){observed=null;}};
}

test('gull lens follows actual translation without chase lag and smooths head turns with an upright horizon',()=>{
 const camera=new THREE.PerspectiveCamera(),pose=bird(),lens=createSeagullLens();assert.equal(lens.apply(camera,pose),true);
 near(camera.position,pose.eye);near(camera.getWorldDirection(new THREE.Vector3()),pose.forward);
 const translation=new THREE.Vector3(13,4,-8);pose.position.add(translation);pose.eye.add(translation);lens.apply(camera,pose,1/60);near(camera.position,pose.eye);
 pose.forward.set(1,.2,0).normalize();const target=pose.forward.clone();let previous=camera.getWorldDirection(new THREE.Vector3()).angleTo(target);
 for(let i=0;i<120;i++){lens.apply(camera,pose,1/60);const direction=camera.getWorldDirection(new THREE.Vector3()),error=direction.angleTo(target);
  assert.ok(error<=previous+1e-8,'head turn approaches without overshoot');previous=error;
  assert.ok(Math.abs(new THREE.Vector3(1,0,0).applyQuaternion(camera.quaternion).y)<1e-9,'the horizon never banks');
 }
 assert.ok(previous<1e-6);const before=camera.position.clone();pose.eye.y+=.012;lens.apply(camera,pose,1/60);
 assert.ok(camera.position.y>before.y&&camera.position.y<pose.eye.y,'small head/wing offsets settle rather than shake the camera');
});

test('observation preserves the original lens, preferences and exact prior sprite visibility',()=>{
 for(const initiallyVisible of [true,false]){
  const f=fixture();f.bird.card.visible=initiallyVisible;const before={position:f.camera.position.clone(),rotation:f.camera.quaternion.clone(),near:f.camera.near,fov:f.camera.fov},at=f.bird.position.clone();
  assert.equal(f.view.enter(),true);assert.equal(f.view.enter(),false);assert.equal(f.bird.card.visible,false);assert.equal(f.camera.near,.025);assert.equal(f.camera.fov,before.fov);
  f.bird.position.x+=2;f.bird.eye.x+=2;f.view.update(1/60);near(f.bird.position,at.add(new THREE.Vector3(2,0,0)));
  assert.equal(f.view.leave(),true);near(f.camera.position,before.position);assert.deepEqual(f.camera.quaternion.toArray(),before.rotation.toArray(),'original quaternion restored exactly');assert.equal(f.camera.near,before.near);assert.equal(f.bird.card.visible,initiallyVisible);assert.equal(f.view.leave(),false);
 }
});

test('Hold view and reduced motion retain a static lens while the real gull keeps moving',()=>{
 const f=fixture(true);f.view.enter();assert.equal(f.view.held,true);const at=f.camera.position.clone(),q=f.camera.quaternion.clone();
 f.bird.position.x+=8;f.bird.eye.x+=8;f.camera.position.set(0,1.7,0);f.view.update(1/60);near(f.camera.position,at);assert.ok(f.camera.quaternion.angleTo(q)<1e-8);
 f.view.hold(false);f.view.update(1/60);near(f.camera.position,f.bird.eye);assert.equal(f.view.held,false);
 f.view.hold(true);const held=f.camera.position.clone();f.bird.position.x+=2;f.bird.eye.x+=2;f.view.update(1/60);near(f.camera.position,held);
});

test('Escape and an unavailable actor release observation and restore its ownership',()=>{
 const f=fixture();const card=f.bird.card,at=f.camera.position.clone();f.view.enter();let stopped=false;
 const event={code:'Escape',repeat:false,stopImmediatePropagation(){stopped=true;},preventDefault(){}};
 for(const listener of f.events.get('keydown'))listener(event);assert.ok(stopped);assert.equal(f.view.active,false);assert.equal(card.visible,true);near(f.camera.position,at);
 f.view.enter();f.remove();assert.equal(f.view.update(1/60),false);assert.equal(f.view.active,false);assert.equal(card.visible,true);
});
