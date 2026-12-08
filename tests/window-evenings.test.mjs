import test from 'node:test';
import assert from 'node:assert/strict';
import {paneLitAt,WINDOW_EVENING,windowInteriorMaterial,setWindowLight} from '../src/render/window-interior.js';

// The town's windows keep an evening each (the driving-towns skill: "vary which windows are lit"), so the street
// does not switch on like one sign at dusk and stay lit until dawn.
const panes=Array.from({length:4000},(_,i)=>{const a=((i*0.6180339887)%1),b=((i*0.7548776662+.31)%1);return [a,b];});
const share=hour=>panes.filter(([a,b])=>paneLitAt(hour,a,b)).length/panes.length;

test('the windows come on one by one through the evening, and go out one by one',()=>{
 assert.equal(share(12),0,'nobody needs a light at noon');
 assert.equal(share(17),0,'none before a quarter past five');
 const early=share(18),full=share(20),late=share(23),small=share(2.5);
 assert.ok(early>.15&&early<.6,`some, not all, lit at six (${early})`);
 assert.equal(full,1,'every pane lit at eight');
 assert.ok(late>.25&&late<.75,`some gone to bed by eleven (${late})`);
 assert.ok(Math.abs(small-WINDOW_EVENING.owl)<.03,`about a tenth up all night (${small})`);
 assert.ok(share(5.5)>small&&share(5.5)<.45,'the early risers put a light on before dawn');
 assert.equal(share(7.5),0,'off again by daylight');
});

test('a window keeps its habits from one night to the next',()=>{
 for(const [a,b] of panes.slice(0,200))for(const h of [18,21,23.5,1,5.5])assert.equal(paneLitAt(h,a,b),paneLitAt(h,a,b));
 // Every pane is lit for some of the evening; none is lit the whole day.
 for(const [a,b] of panes.slice(0,500)){
  const hours=Array.from({length:96},(_,i)=>paneLitAt(i/4,a,b));
  assert.ok(hours.some(Boolean)&&!hours.every(Boolean));
 }
});

test('the shader runs the same evening as paneLitAt, and without a clock keeps every occupied room lit',()=>{
 const material=windowInteriorMaterial({name:'test'});
 const shader={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\nvec4 diffuseColor = vec4( diffuse, opacity );'};
 material.onBeforeCompile(shader);
 assert.match(shader.fragmentShader,/uniform float uHour;/);
 assert.match(shader.fragmentShader,/paneLit\(seed4,seed5\)/);
 for(const v of [WINDOW_EVENING.on[0],WINDOW_EVENING.off[0],WINDOW_EVENING.owl,WINDOW_EVENING.early,WINDOW_EVENING.wake[0]])
  assert.ok(shader.fragmentShader.includes(Number(v).toFixed(3)),`the shader carries ${v}`);
 assert.ok(!/\$\{|undefined|NaN/.test(shader.fragmentShader),'every constant was written in');
 setWindowLight(1);assert.equal(shader.uniforms.uHour.value,-1);
 setWindowLight(1,21*60+30);assert.equal(shader.uniforms.uHour.value,21.5);
 setWindowLight(1,-30);assert.equal(shader.uniforms.uHour.value,23.5);
});
