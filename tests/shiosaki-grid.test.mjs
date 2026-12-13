import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {standingHitsRect} from '../physics.js';
import {mainlandSurface,SHIOSAKI_STREETS} from '../src/world/mainland-plan.js';
import {buildMainland} from '../src/world/mainland.js';

test('Shiosaki map lines have walkable pavement at player radius',()=>{
 const parent=new THREE.Group(),colliders=[];
 buildMainland({parent,register(){},colliders,sites:[],enter(){}});
 const errors=[];
 for(const {name,points:[[x,z],[a,b]]} of SHIOSAKI_STREETS){
  const n=Math.ceil(Math.hypot(a-x,b-z)/.1);
  for(let i=0;i<=n;i++){
   const X=x+(a-x)*i/n,Z=z+(b-z)*i/n;
   const ground=mainlandSurface(X,Z,.32);
   const block=colliders.find(c=>standingHitsRect(X,Z,.32,0,c));
   if(!ground||ground.surface==='grass'||block){
    errors.push([name,X,Z,block?.id||ground?.surface]);break;
   }
  }
 }
 assert.deepEqual(errors,[]);
});
