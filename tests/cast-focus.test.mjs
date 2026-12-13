import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../vendor/three.module.js';
import {standingHitsRect} from '../physics.js';
import {CAST} from '../src/people/cast.js';
import {townCalendarAt} from '../src/town-clock.js';
import {MAINLAND,mainlandWorld} from '../src/world/mainland-plan.js';
import {MAINLAND_SCHOOL_COLLIDERS as solids} from '../src/world/mainland-school.js';
import {HIGA_SCHOOL_FERRY as C,HIGA_CLASS_ROUTE,createVyMainlandCommute} from '../src/people/vy-mainland-commute.js';
import {bathhouseCoffeeOpen,bathhouseAttendantAt} from '../src/people/bathhouse-duty.js';
import {communityBulletin} from '../src/people/community-bulletin.js';
import {canonicalDay} from '../src/people/canonical-day.js';
import {WORLD_CAST} from '../src/people/residents.js';
import {residentPlan} from '../src/people/social.js';
import {buildOnsenInterior} from '../src/world/interiors/onsen.js';

const day=Array.from({length:7},(_,i)=>i*1440).find(m=>townCalendarAt(m+720).weekday===1);

test('one existing teacher and one existing pupil take the same launch on distinct seats',()=>{
 assert.equal(CAST.length,23);
 assert.equal(C.departs,440);assert.equal(C.returns,960);
 const make=teacher=>{
  const g=new THREE.Group(), p={g,spec:{name:teacher?'Miss Higa':'Vy'}};
  const c=createVyMainlandCommute({teacher,person:()=>p,weekdayAt:()=>1,
   minatoHome:()=>[2,-45],minatoPath:(_a,b)=>[[b.x,b.z]]});
  return {g,c};
 };
 const {g,c}=make(true),vy=make(false);
 for(const minute of [441,962]){
  assert.ok(c.update(.1,minute));assert.ok(vy.c.update(.1,minute));
  assert.equal(g.userData.commutingVy,undefined);assert.equal(g.userData.commuterAboard,true);
  assert.ok(g.position.distanceTo(vy.g.position)>1.2,'no seat overlap');
 }
 const [tx,_,tz]=HIGA_CLASS_ROUTE.at(-1),[x,z]=mainlandWorld(tx,tz);
 c.update(.1,508);assert.equal(g.userData.place,'mainland-school');
 assert.deepEqual([g.position.x,g.position.z],[x,z]);assert.match(g.userData.activity,/teaching/);
 c.update(.1,941);assert.match(g.userData.activity,/marking/);
 c.update(.1,988);assert.equal(c.snapshot().phase,'walk-back-in-minato');
 assert.equal(c.update(.1,C.released),false);assert.equal(g.userData.mainlandCommuteControlled,undefined);
 for(let i=1;i<HIGA_CLASS_ROUTE.length;i++){
  const [a,y,b]=HIGA_CLASS_ROUTE[i-1],[u,_,v]=HIGA_CLASS_ROUTE[i];
  for(let n=0;n<=50;n++){
   const j=n/50,x=a+(u-a)*j,z=b+(v-b)*j;
   assert.ok(!solids.some(s=>standingHitsRect(x,z,.29,y,s)),`teacher path clear at ${x},${z}`);
  }
 }
});

test('weekday coffee and the bath attendant share one rota; the teacher has no evening shift',()=>{
 for(const t of [600,645,689]){
  assert.equal(bathhouseCoffeeOpen(day+t),true);assert.equal(bathhouseAttendantAt(day+t),'Christina');
  assert.equal(canonicalDay('Christina',day+t).place,'onsen-duty');
 }
 for(const t of [599,690,1200])assert.equal(bathhouseCoffeeOpen(day+t),false);
 assert.equal(bathhouseAttendantAt(day+1200),null);
 assert.equal(bathhouseAttendantAt(630,6),'Miss Higa');
 assert.notEqual(canonicalDay('Miss Higa',day+1100).place,'onsen');
});

test('the lobby order appears only during coffee service and refuses a stale confirmation',()=>{
 let m=day+630;const hits=[],actions=[];
 const layout=buildOnsenInterior({room:new THREE.Group(),reg:(o,label,fn)=>hits.push({o,label,fn}),action:(...a)=>actions.push(a),exit(){},getMinutes:()=>m});
 const h=hits.find(p=>p.label.includes('morning coffee'));assert.ok(h?.o.visible);
 h.fn();assert.equal(actions.at(-1)[0],'buy');assert.equal(actions.at(-1)[2].cost,300);
 const order=actions.at(-1)[2];m=day+690;layout.tick(0,m);
 assert.equal(h.o.visible,false);assert.equal(order.canBuy(),false);
 h.fn();assert.equal(actions.at(-1)[0],'inspect');
});

test('the bulletin changes on Monday, not every evening, and does not pull the doctor away',()=>{
 assert.equal(communityBulletin(day+600),communityBulletin(day+5*1440+600));
 assert.notEqual(communityBulletin(day+600),communityBulletin(day+7*1440+600));
 assert.doesNotMatch(communityBulletin(day+600),/Invalid Date|NaN/);
 const n=WORLD_CAST.find(p=>p.name==='Nhung');
 assert.equal(residentPlan(n,day+640).place,'work');
 for(let t=1020;t<1350;t+=10)assert.notEqual(residentPlan(n,day+t).place,'paper');
});

test('Miss Higa can walk from her actual Minato front door to the launch queue',async()=>{
 const {installDOM}=await import('./fixtures.mjs');installDOM();globalThis.self=globalThis;
 const {createTown}=await import('../src/world/town.js');
 const {createBusinesses}=await import('../src/world/businesses.js');
 const {createNavigation}=await import('../src/people/navmesh.js');
 const {townBoundsBlocked}=await import('../physics.js');
 const {groundHeight}=await import('../src/world/layout.js');
 const {activeResidentHome}=await import('../src/people/home-directory.js');
 const world=createTown({scene:new THREE.Scene(),sites:createBusinesses(),mobile:true,shadows:false,mainland:true,
   register(){},enter(){},onAction(){},getPlayerPosition:()=>null});
 const {x,z}=activeResidentHome('Miss Higa').target;
 const end={x:MAINLAND.minato.stand[0]-.64,z:MAINLAND.minato.stand[1]};
 const bins=new Map(),cell=4;
 for(const c of world.colliders){if(c.only)continue;const r=Math.hypot(c.w,c.d)/2+.6;
  for(let i=Math.floor((c.x-r)/cell);i<=Math.floor((c.x+r)/cell);i++)for(let j=Math.floor((c.z-r)/cell);j<=Math.floor((c.z+r)/cell);j++){
   const k=i+','+j;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(c);
  }
 }
 const blocked=(x,z,r)=>townBoundsBlocked(x,z,r)||(bins.get(Math.floor(x/cell)+','+Math.floor(z/cell))||[]).some(c=>standingHitsRect(x,z,r,groundHeight(x,z),c));
 const nav=createNavigation(blocked,{step:.45});
 const path=nav.path({x,z},end);assert.ok(path.length>0,'home is connected to the public queue');
 assert.ok(Math.hypot(path.at(-1)[0]-end.x,path.at(-1)[1]-end.z)<.19);
 const back=nav.path(end,{x,z});
 assert.ok(back.length>0&&Math.hypot(back.at(-1)[0]-x,back.at(-1)[1]-z)<.19);
});
