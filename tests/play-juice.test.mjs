import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {
 clamp01,easeOutCubic,easeInCubic,easeInOutSine,easeOutBack,squashStretch,settlePulse,lifeAlpha,
 createTweenScheduler,seededRandom,createParticleField,PARTICLE_CAP,BURSTS,SPAWN_STAGGER,
 playSfx,SFX_NAMES,SFX_DESIGNS,MAX_VOICES,radialTextureData,glowAlpha,ringAlpha,TIMING,createJuice
} from '../src/play/juice.js';

// A minimal AudioContext: records what is scheduled, and throws where a real one would.
class FakeParam{constructor(v=0){this.value=v;this.events=[];}
 setValueAtTime(v,t){this.#check(v,t);this.events.push(['set',v,t]);return this;}
 linearRampToValueAtTime(v,t){this.#check(v,t);this.events.push(['lin',v,t]);return this;}
 exponentialRampToValueAtTime(v,t){this.#check(v,t);if(!(v>0))throw new RangeError('exponential ramp to '+v);this.events.push(['exp',v,t]);return this;}
 setTargetAtTime(v,t){this.events.push(['target',v,t]);return this;}
 cancelScheduledValues(){return this;}
 #check(v,t){if(!Number.isFinite(v)||!Number.isFinite(t))throw new TypeError('non-finite');}}
class FakeNode{constructor(ctx){this.ctx=ctx;this.outs=[];ctx.nodes.push(this);}connect(n){this.outs.push(n);return n;}disconnect(){this.outs=[];}}
class FakeContext{
 constructor({state='running'}={}){this.state=state;this.currentTime=0;this.sampleRate=8000;this.nodes=[];this.started=[];this.resumed=0;this.destination=new FakeNode(this);}
 resume(){this.resumed++;return Promise.resolve();}
 createGain(){const n=new FakeNode(this);n.gain=new FakeParam(1);return n;}
 createBiquadFilter(){const n=new FakeNode(this);n.type='lowpass';n.frequency=new FakeParam(350);n.Q=new FakeParam(1);n.gain=new FakeParam(0);return n;}
 createOscillator(){const n=new FakeNode(this);n.type='sine';n.frequency=new FakeParam(440);n.detune=new FakeParam(0);
  n.start=t=>{if(!Number.isFinite(t))throw new TypeError();this.started.push(['osc',n.frequency.events[0]?.[1]??n.frequency.value,t]);};n.stop=t=>{n.stopAt=t;};return n;}
 createBuffer(ch,len,sr){const data=new Float32Array(len);return {numberOfChannels:ch,length:len,sampleRate:sr,getChannelData:()=>data};}
 createBufferSource(){const n=new FakeNode(this);n.buffer=null;n.playbackRate=new FakeParam(1);n.start=t=>{this.started.push(['noise',0,t]);};n.stop=()=>{};return n;}
}

test('easings start at 0, end at rest at 1, and clamp outside',()=>{
 for(const f of [easeOutCubic,easeInCubic,easeInOutSine,t=>easeOutBack(t)]){
  assert.equal(f(0),0);assert.ok(Math.abs(f(1)-1)<1e-12);assert.equal(f(-1),f(0));assert.equal(f(2),f(1));
 }
 assert.equal(clamp01(-3),0);assert.equal(clamp01(3),1);
 // ease out is fast first, ease in slow first (slow-in-out-mastery)
 assert.ok(easeOutCubic(.2)>.2&&easeInCubic(.2)<.2);
 // the everyday overshoot is a micro-overshoot: under 5% (standard rule 5)
 let peak=0;for(let i=0;i<=1000;i++)peak=Math.max(peak,easeOutBack(i/1000));
 assert.ok(peak>1&&peak<1.05,'overshoot '+peak);
});

test('squash and stretch keeps the volume (3D) and the area (2D)',()=>{
 for(const a of [-.2,-.05,-.02,0,.02,.04,.1,.2]){
  const v=squashStretch(a);assert.ok(Math.abs(v.x*v.y*v.z-1)<1e-12,'volume at '+a);
  const s=squashStretch(a,2);assert.ok(Math.abs(s.x*s.y-1)<1e-12,'area at '+a);
  if(a<0)assert.ok(v.x>1,'what squashes widens');
 }
 const out={x:0,y:0,z:0};assert.equal(squashStretch(.03,3,out),out);
});

test('the settle pulse starts and ends at rest, stretches first and overshoots past rest by a little',()=>{
 assert.equal(settlePulse(0),0);assert.ok(Math.abs(settlePulse(1))<1e-12);
 let max=0,min=0;for(let i=0;i<=1000;i++){const v=settlePulse(i/1000);max=Math.max(max,v);min=Math.min(min,v);}
 assert.ok(Math.abs(max-1)<1e-3);assert.ok(min<0&&min>-.4,'micro-overshoot '+min);
 // flat as it comes to rest: the last 2% moves by under 0.1% of the peak
 assert.ok(Math.abs(settlePulse(.98))<5e-3);
 // in use: the text's 4% stretch is inside the everyday 2-5%
 assert.ok(TIMING.textStretch>=.02&&TIMING.textStretch<=.05);
});

test('fades rise once and then never rise again, ending at 0',()=>{
 let peaked=false,last=0;
 for(let i=0;i<=500;i++){const u=i/500,a=lifeAlpha(u);assert.ok(a>=0&&a<=1);
  if(peaked)assert.ok(a<=last+1e-12,'monotonic fade at '+u);if(a>=1)peaked=true;last=a;}
 assert.ok(peaked);assert.equal(lifeAlpha(1),0);assert.equal(lifeAlpha(0),0);
});

test('the tween scheduler ends exactly at its target, honours delay, cancel and its cap',()=>{
 const s=createTweenScheduler(4);const seen=[];let done=0;
 const id=s.add({from:2,to:5,duration:.3,delay:.1,ease:easeOutCubic,onUpdate:v=>seen.push(v),onDone:()=>done++});
 assert.ok(id>=0);
 s.update(.05);assert.equal(seen.length,0,'still in its delay');
 for(let i=0;i<30;i++)s.update(1/60);
 assert.equal(seen.at(-1),5);assert.equal(done,1);assert.equal(s.active,0);
 for(let i=1;i<seen.length;i++)assert.ok(seen[i]>=seen[i-1]);
 const ids=[0,1,2,3].map(()=>s.add({duration:1}));assert.ok(ids.every(i=>i>=0));
 assert.equal(s.add({duration:1}),-1,'full');
 assert.ok(s.cancel(ids[0]));assert.ok(!s.cancel(ids[0]),'a cancelled id is spent');
 assert.ok(s.add({duration:1})>=0);
});

test('particles: capped, every piece flies an arc, falls, fades and is gone',()=>{
 const f=createParticleField(PARTICLE_CAP),rng=seededRandom(3);
 for(let i=0;i<6;i++)f.spawn('levelup',0,1,0,rng);
 assert.ok(f.alive<=PARTICLE_CAP&&f.alive===PARTICLE_CAP,'capped at '+PARTICLE_CAP+': '+f.alive);
 assert.ok(Object.values(BURSTS).every(b=>b.count<=PARTICLE_CAP));
 f.clear();f.spawn('stamp',0,1,0,seededRandom(9));
 const i=0,path=[];
 for(let k=0;k<200&&f.live[i];k++){f.step(1/60);if(f.age[i]>0)path.push([f.px[i],f.py[i],f.pz[i]]);}
 // arc-mastery: the path leaves the chord between its ends by at least 10% of its length
 const a=path[0],b=path.at(-1),L=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
 let dev=0;for(const p of path){const t=((p[0]-a[0])*(b[0]-a[0])+(p[1]-a[1])*(b[1]-a[1])+(p[2]-a[2])*(b[2]-a[2]))/(L*L);
  dev=Math.max(dev,Math.hypot(p[0]-a[0]-t*(b[0]-a[0]),p[1]-a[1]-t*(b[1]-a[1]),p[2]-a[2]-t*(b[2]-a[2])));}
 assert.ok(dev/L>=.1,'arc '+(dev/L));
 // it rose, then came down (gravity)
 const top=Math.max(...path.map(p=>p[1]));assert.ok(top>a[1]+.1&&path.at(-1)[1]<top);
 for(let k=0;k<300;k++)f.step(1/60);
 assert.equal(f.alive,0);assert.equal(f.alpha(0),0);
});

test('particles leave staggered (no twins) and pop in before fading',()=>{
 const f=createParticleField(),n=f.spawn('deliver',0,0,0,seededRandom(5));
 const ages=[...f.age.slice(0,n)];assert.ok(new Set(ages).size===n);
 assert.ok(ages.every(a=>a<=0&&a>=-SPAWN_STAGGER));
 assert.equal(f.scale(0),0,'not yet out');
 for(let k=0;k<30;k++)f.step(1/60);
 const alive=[...Array(n).keys()].filter(i=>f.live[i]&&f.age[i]>0);assert.ok(alive.length>0);
 for(const i of alive){assert.ok(f.scale(i)>0);assert.ok(f.alpha(i)>0&&f.alpha(i)<=1);}
});

test('sfx without an AudioContext, or a suspended one, is a no-op that never throws',()=>{
 for(const name of [...SFX_NAMES,'nope'])assert.equal(playSfx(null,name),false);
 assert.equal(playSfx({},'stamp'),false);
 const j=createJuice({});for(const name of SFX_NAMES)assert.equal(j.sfx(name),false);
 const k=createJuice({audio:()=>{throw new Error('no audio');}});assert.equal(k.sfx('stamp'),false);
 const sleeping=new FakeContext({state:'suspended'});
 const s=createJuice({audio:sleeping});assert.equal(s.sfx('pickup'),false);assert.equal(sleeping.started.length,0);assert.ok(sleeping.resumed>0);
 // a context that breaks mid-way does not throw out of sfx
 const broken=new FakeContext();broken.createOscillator=()=>{throw new Error('gone');};
 assert.equal(createJuice({audio:broken}).sfx('levelup'),false);
});

test('every sfx schedules soft notes on a running context, quietly, and ends',()=>{
 for(const name of SFX_NAMES){
  const ctx=new FakeContext(),j=createJuice({audio:()=>ctx,now:()=>0});
  assert.equal(j.sfx(name),true,name);
  const osc=ctx.started.filter(s=>s[0]==='osc');assert.ok(osc.length>=1,name);
  // warm: every partial under 10 kHz, and the bus low-passed
  assert.ok(osc.every(([,f])=>f>40&&f<10000),name);
  assert.ok(ctx.nodes.some(n=>n.type==='lowpass'&&n.frequency.value<=4000));
  // every oscillator stops
  assert.ok(ctx.nodes.filter(n=>n.start&&n.frequency).every(n=>Number.isFinite(n.stopAt)));
  // nothing peaks over 1 on a gain envelope
  for(const n of ctx.nodes)if(n.gain)for(const e of n.gain.events)assert.ok(e[1]<=1);
 }
 // levelup lasts about 1.2 s: its last note starts by 0.6 s
 const last=Math.max(...SFX_DESIGNS.levelup.map(n=>n[1]+n[4]));assert.ok(last>1&&last<1.5,'levelup '+last);
});

test('sfx throttles repeats, respects the Sound setting and the voice cap',()=>{
 const ctx=new FakeContext();let t=0,on=true;
 const j=createJuice({audio:ctx,now:()=>t,enabled:()=>on});
 assert.equal(j.sfx('tick'),true);assert.equal(j.sfx('tick'),false,'throttled');
 t=.1;assert.equal(j.sfx('tick'),true);
 on=false;t=1;assert.equal(j.sfx('tick'),false);on=true;
 assert.equal(j.sfx('stamp',0),false,'silent volume');
 // a flood never sounds more than MAX_VOICES notes at once (currentTime stands still here)
 const flood=new FakeContext();let ft=0;const k=createJuice({audio:flood,now:()=>ft});
 for(let i=0;i<200;i++){ft+=2;k.sfx(SFX_NAMES[i%SFX_NAMES.length]);}
 const fundamentals=flood.nodes.filter(n=>n.start&&n.frequency).length;
 assert.ok(fundamentals<=MAX_VOICES*4,'oscillators '+fundamentals);
});

test('textures are soft: no hard edge in the glow or the ring',()=>{
 const g=radialTextureData(32,glowAlpha),r=radialTextureData(64,ringAlpha);
 assert.equal(g.length,32*32*4);
 const row=(d,s)=>{const out=[];const y=Math.floor(s/2);for(let x=0;x<s;x++)out.push(d[(y*s+x)*4+3]);return out;};
 for(const [d,s] of [[g,32],[r,64]]){const a=row(d,s);for(let i=1;i<a.length;i++)assert.ok(Math.abs(a[i]-a[i-1])<110,'step '+i);}
 assert.equal(ringAlpha(1.2),0);assert.ok(ringAlpha(.8)>.9);
});

test('createJuice in a scene: bursts, text, glow and rings, pooled, eased, disposed',()=>{
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(50,1,.1,500);camera.position.set(0,3,8);camera.lookAt(0,0,0);camera.updateMatrixWorld();
 const fakeCanvas=()=>({width:0,height:0,getContext:()=>({clearRect(){},fillText(){},strokeText(){}})});
 let reduced=false;
 const j=createJuice({THREE,scene,camera,reducedMotion:()=>reduced,random:seededRandom(2),createCanvas:fakeCanvas});
 const at=new THREE.Vector3(1,0,2);
 for(let i=0;i<5;i++)j.burst(at,{kind:'levelup',colour:0x88ccff});
 assert.ok(j.stats.particles<=PARTICLE_CAP);
 const mesh=scene.getObjectByName('juice-particles');assert.ok(mesh?.isInstancedMesh);assert.ok(mesh.material.userData.noInk);
 // pooled text: six sprites at most however many numbers rise
 for(let i=0;i<20;i++)j.floatText(at,'+'+i*10);
 assert.ok(scene.children.filter(o=>o.name==='juice-text').length<=6);
 const text=scene.children.find(o=>o.name==='juice-text');
 const objectsBefore=scene.children.length;
 const heights=[],opac=[];
 for(let k=0;k<Math.ceil(TIMING.textLife*60)+5;k++){j.update(1/60);if(text.visible){heights.push(text.position.y);opac.push(text.material.opacity);}}
 // rises with ease-out: never goes down, and the first half covers more than the second
 for(let i=1;i<heights.length;i++)assert.ok(heights[i]>=heights[i-1]-1e-9);
 const mid=Math.floor(heights.length/2);assert.ok(heights[mid]-heights[0]>heights.at(-1)-heights[mid]);
 // fades out monotonically once the exit begins, and is gone at the end
 const exitAt=Math.floor((TIMING.textLife-TIMING.textFade)*60)+1;for(let i=exitAt+1;i<opac.length;i++)assert.ok(opac[i]<=opac[i-1]+1e-9);
 assert.equal(j.stats.texts,0);assert.equal(text.visible,false);
 // no per-frame growth in the scene
 assert.equal(scene.children.length,objectsBefore);
 // particles all gone after their lives
 for(let k=0;k<200;k++)j.update(1/60);assert.equal(j.stats.particles,0);assert.equal(mesh.visible,false);
 // reduced motion: a glow, no particles, no travel
 reduced=true;assert.equal(j.burst(at,{kind:'stamp'}),0);assert.equal(j.stats.particles,0);assert.equal(j.stats.glows,1);
 const glow=scene.children.find(o=>o.name==='juice-glow'&&o.visible);const p0=glow.position.clone();
 for(let k=0;k<30;k++)j.update(1/60);assert.ok(glow.position.equals(p0));assert.ok(glow.material.opacity>0);
 for(let k=0;k<120;k++)j.update(1/60);assert.equal(j.stats.glows,0);
 // ring: arrives, breathes by 3% at most, hides, disposes
 reduced=false;
 const ring=j.ring(new THREE.Vector3(0,0,0));const g=scene.children.find(o=>o.name==='juice-ring');assert.ok(g);
 const scales=[];for(let k=0;k<60*6;k++){j.update(1/60);if(k>60)scales.push(g.children[0].scale.x);}
 const lo=Math.min(...scales),hi=Math.max(...scales);assert.ok(hi>lo,'breathes');assert.ok(hi/lo-1<=TIMING.ringBreathScale+1e-6,'amplitude '+(hi/lo-1));
 assert.ok(g.children[0].position.y>0,'lifted off the ground');
 ring.setPosition(new THREE.Vector3(4,0,4));assert.equal(g.position.x,4);
 ring.setVisible(false);for(let k=0;k<30;k++)j.update(1/60);assert.equal(g.visible,false);
 ring.setVisible(true);for(let k=0;k<30;k++)j.update(1/60);assert.equal(g.visible,true);
 // reduced motion: the ring stands still
 reduced=true;const still=[];for(let k=0;k<120;k++){j.update(1/60);still.push(g.children[0].scale.x);}assert.equal(Math.min(...still),Math.max(...still));
 ring.dispose();assert.ok(!scene.children.includes(g));ring.dispose();
 j.dispose();assert.equal(scene.children.length,0);
 // after dispose everything is a quiet no-op
 j.update(1/60);assert.equal(j.burst(at),0);assert.equal(j.floatText(at,'+1'),null);assert.equal(j.sfx('tick'),false);
});

test('without THREE or a scene, the visual calls are safe no-ops',()=>{
 const j=createJuice({});
 assert.equal(j.burst(new THREE.Vector3()),0);assert.equal(j.floatText(new THREE.Vector3(),'+20'),null);
 const r=j.ring(new THREE.Vector3());r.setPosition(new THREE.Vector3());r.setVisible(false);r.dispose();
 j.update(.016);j.dispose();
});
