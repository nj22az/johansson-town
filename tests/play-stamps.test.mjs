import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import * as THREE from '../vendor/three.module.js';
import {installDOM} from './fixtures.mjs';

// The Shima stamp card (src/play/stamps.js): twenty ink stamp stations at public places round the town.
installDOM();globalThis.self=globalThis;
const S=await import('../src/play/stamps.js');
const {STAMPS,STAMP_QUARTERS,STAMP_MOTIFS,stampById,createStampState,normalizeStampState,nearbyStamp,collectStamp,nearestUncollected,quarterProgress,drawStampFace,buildStampMarkers,pressPose,STAMP_MOTION}=S;
const {WAYFINDING_AREAS,reservedWays}=await import('../src/world/wayfinding-posts.js');

const CJK=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

test('the card has 16-20 stamps with unique ids and motifs, spread over the five quarters, frozen',()=>{
 assert.ok(STAMPS.length>=16&&STAMPS.length<=20,`${STAMPS.length} stamps`);
 assert.equal(new Set(STAMPS.map(s=>s.id)).size,STAMPS.length,'unique ids');
 assert.equal(new Set(STAMPS.map(s=>s.motif)).size,STAMPS.length,'one motif each');
 assert.ok(Object.isFrozen(STAMPS)&&STAMPS.every(Object.isFrozen));
 assert.deepEqual([...STAMP_QUARTERS].sort(),WAYFINDING_AREAS.map(a=>a.name).sort(),'the signposts\' quarters');
 for(const q of STAMP_QUARTERS)assert.ok(STAMPS.filter(s=>s.quarter===q).length>=3,`${q} has at least three`);
 for(const s of STAMPS){
  assert.ok(STAMP_QUARTERS.includes(s.quarter),s.id);
  assert.ok(STAMP_MOTIFS.includes(s.motif),`${s.id}: ${s.motif} can be drawn`);
  assert.ok(Number.isFinite(s.x)&&Number.isFinite(s.z));
  assert.equal(stampById(s.id),s);
  // English for the player; Japanese only on the stamp's face label.
  assert.doesNotMatch(s.name,CJK);assert.doesNotMatch(s.flavour,CJK);assert.match(s.jp,CJK);
  assert.ok(s.flavour.length>20&&s.flavour.length<=100,`${s.id}: one line`);
  assert.doesNotMatch(`${s.id} ${s.name}`,/home|house|flat/i,'never a home');
 }
 assert.equal(stampById('nope'),null);
});

test('no stamp is within 1 m of another (in fact they are spread several metres apart)',()=>{
 let min=Infinity;
 for(const a of STAMPS)for(const b of STAMPS)if(a!==b)min=Math.min(min,Math.hypot(a.x-b.x,a.z-b.z));
 assert.ok(min>=1,`closest pair ${min.toFixed(2)} m`);
 assert.ok(min>=5,`closest pair ${min.toFixed(2)} m: stations are worth walking to`);
});

test('no real brand in any stamp string',async()=>{
 const rules=JSON.parse(await readFile(new URL('../data/studio/brand-rules.json',import.meta.url),'utf8'));
 const words=[...rules.brands,...rules.kana,...Object.keys(rules.contextual||{})].map(w=>w.toLowerCase());
 for(const s of STAMPS){const text=`${s.name} ${s.jp} ${s.flavour}`.toLowerCase();
  for(const w of words){const esc=w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');assert.doesNotMatch(text,new RegExp(`(^|[^a-z])${esc}([^a-z]|$)`),`${s.id}: ${w}`);}}
});

test('every station stands on walkable public ground in the built town, beside the way and clear of it',async()=>{
 const {createTown}=await import('../src/world/town.js');const {createBusinesses}=await import('../src/world/businesses.js');
 const {activeRoutes,groundHeight}=await import('../src/world/layout.js');
 const {nearest,inside}=await import('../src/world/wayfinding.js');const {onIslandLand}=await import('../src/world/coastal-ground.js');
 const scene=new THREE.Scene(),sites=createBusinesses();
 const world=createTown({scene,sites,townMode:'peninsula',mobile:true,shadows:false,register(){},enter(){},onAction(){},getPlayerPosition:()=>new THREE.Vector3()});
 scene.updateMatrixWorld(true);
 const routes=activeRoutes().filter(r=>r.points?.length>=2);
 const isHome=p=>/home|house|flat|heights/i.test(`${p.id||''} ${p.title||''} ${p.name||''}`);
 const homes=[...sites.filter(s=>isHome(s)&&s.door).map(s=>({id:s.id,x:s.door[0],z:s.door[2]})),...(world.landmarks||[]).filter(isHome)];
 assert.ok(homes.length>5,'the homes are known');
 const posts=world.signposts.posts.map(p=>p.spot);
 for(const s of STAMPS){
  const at=`${s.id} (${s.x}, ${s.z})`;
  assert.ok(onIslandLand(s.x,s.z),`${at}: on land`);
  const y=groundHeight(s.x,s.z);assert.ok(y>-.3&&y<1,`${at}: ground at street level (${y})`);
  const c=world.colliders.find(c=>inside(c,[s.x,0,s.z],.5));assert.equal(c,undefined,`${at}: clear of ${c?.id}`);
  for(const w of reservedWays())assert.ok(nearest(w.points,[s.x,s.z]).d>w.radius+.35,`${at}: outside a circuit's clear width`);
  for(const r of routes)assert.ok(nearest(r.points,[s.x,s.z]).d>Math.min((r.width||2)/2+.4,2.2),`${at}: off ${r.id}'s walking line`);
  const near=Math.min(...routes.map(r=>nearest(r.points,[s.x,s.z]).d));assert.ok(near<=4.5,`${at}: beside a way (${near.toFixed(1)} m)`);
  for(const h of homes)assert.ok(Math.hypot(h.x-s.x,h.z-s.z)>=6,`${at}: not at ${h.id}`);
  for(const d of sites.filter(d=>d.door))assert.ok(Math.hypot(d.door[0]-s.x,d.door[2]-s.z)>=1.8,`${at}: not in ${d.id}'s doorway`);
  for(const p of posts)assert.ok(Math.hypot(p[0]-s.x,p[1]-s.z)>=1.2,`${at}: at least 1.2 m off a signpost`);
 }
});

test('the card state survives junk',()=>{
 const empty={version:1,collected:{}};
 for(const junk of [undefined,null,0,42,'',' ','not json','[]','{"collected":[1,2]}',[],[1],{},{collected:null},{collected:'x'},{collected:[]},()=>1,true])
  assert.deepEqual(normalizeStampState(junk),empty,String(junk));
 const raw={collected:{'ferry-landing':'2026-12-01T09:30:00.000Z','sato-ramen':Date.UTC(2026,11,2),'old-quay':'yesterday','pine-walk':'2026-13-45',
  'turtle-pond':true,'nowhere':'2026-12-01T00:00:00Z','bus-terminus':{},'__proto__':'2026-12-01'},extra:1};
 const s=normalizeStampState(raw);
 assert.deepEqual(Object.keys(s.collected).sort(),['ferry-landing','sato-ramen']);
 assert.equal(s.collected['sato-ramen'],'2026-12-02T00:00:00.000Z');
 assert.deepEqual(normalizeStampState(JSON.stringify(raw)).collected['ferry-landing'],'2026-12-01T09:30:00.000Z');
 assert.deepEqual(createStampState(),empty);
 const a=createStampState(s);a.collected.x=1;assert.equal(s.collected.x,undefined,'a copy, not the same object');
 assert.deepEqual(normalizeStampState(JSON.parse(JSON.stringify(s))),s,'round trip');
});

test('collecting: fresh once, quarters complete, then the whole card',()=>{
 const st=createStampState(),now=new Date('2026-12-09T10:00:00Z'),total=STAMPS.length;
 const r=collectStamp(st,'ferry-landing',now);
 assert.deepEqual(r,{fresh:true,count:1,total,completedQuarter:null,completedAll:false});
 assert.equal(st.collected['ferry-landing'],'2026-12-09T10:00:00.000Z');
 assert.equal(collectStamp(st,'ferry-landing',now).fresh,false,'a second press is not fresh');
 assert.deepEqual(collectStamp(st,'no-such-stamp',now),{fresh:false,count:1,total,completedQuarter:null,completedAll:false});
 const harbour=STAMPS.filter(s=>s.quarter==='Harbour'&&s.id!=='ferry-landing');
 harbour.slice(0,-1).forEach(s=>assert.equal(collectStamp(st,s.id,now).completedQuarter,null));
 const last=collectStamp(st,harbour.at(-1).id,now);
 assert.equal(last.completedQuarter,'Harbour');assert.equal(last.completedAll,false);
 assert.deepEqual(quarterProgress(st).find(q=>q.quarter==='Harbour'),{quarter:'Harbour',have:harbour.length+1,total:harbour.length+1});
 assert.deepEqual(quarterProgress(st).map(q=>q.quarter),[...STAMP_QUARTERS]);
 assert.equal(quarterProgress(st).reduce((n,q)=>n+q.total,0),total);
 const rest=STAMPS.filter(s=>!st.collected[s.id]);let end;
 for(const s of rest)end=collectStamp(st,s.id,now);
 assert.equal(end.count,total);assert.equal(end.completedAll,true);assert.equal(end.completedQuarter,rest.at(-1).quarter);
 assert.equal(nearestUncollected(st,0,0),null,'nothing left to point at');
 assert.equal(nearbyStamp(st,STAMPS[0].x,STAMPS[0].z),null);
 // A card restored from a broken save still collects.
 const junk={collected:'oops'};assert.equal(collectStamp(junk,'pine-walk',now).fresh,true);
});

test('within reach, and the compass points at the nearest stamp still to collect',()=>{
 const st=createStampState(),f=stampById('front-row-books');
 assert.equal(nearbyStamp(st,f.x+1.5,f.z+1),f,'within 2.2 m');
 assert.equal(nearbyStamp(st,f.x+3,f.z),null,'3 m is too far');
 assert.equal(nearbyStamp(st,f.x+3,f.z,3.5),f,'a custom reach');
 let n=nearestUncollected(st,f.x+.5,f.z);assert.equal(n.stamp,f);assert.ok(Math.abs(n.distance-.5)<1e-9);
 collectStamp(st,f.id);
 assert.equal(nearbyStamp(st,f.x,f.z),null,'collected stamps are not offered again');
 n=nearestUncollected(st,f.x,f.z);assert.notEqual(n.stamp,f);
 const expect=STAMPS.filter(s=>s!==f).reduce((b,s)=>Math.hypot(s.x-f.x,s.z-f.z)<Math.hypot(b.x-f.x,b.z-f.z)?s:b);
 assert.equal(n.stamp,expect);
});

/** A context that records what is drawn and refuses non-finite numbers. */
function recorder(){
 const calls=[];
 const ctx=new Proxy({},{get:(o,k)=>k in o?o[k]:(...args)=>{for(const a of args)if(typeof a==='number')assert.ok(Number.isFinite(a),`${String(k)}(${args})`);calls.push([k,...args]);},set:(o,k,v)=>{o[k]=v;return true;}});
 return {ctx,calls};
}

test('every face draws, inked and not, with its names and its motif',()=>{
 for(const s of STAMPS)for(const inked of [false,true]){
  const {ctx,calls}=recorder();drawStampFace(ctx,s,256,{inked});
  const texts=calls.filter(c=>c[0]==='fillText').map(c=>c[1]);
  assert.ok(texts.includes(s.name.toUpperCase())&&texts.includes(s.jp),s.id);
  assert.ok(calls.filter(c=>['fill','stroke'].includes(c[0])).length>=4,`${s.id}: a motif`);
  assert.equal(ctx.fillStyle,inked?S.STAMP_INK.paper:S.STAMP_INK.ghost,'ends on its last colour');
 }
 // The same stamp inks the same way every time.
 const a=recorder(),b=recorder();drawStampFace(a.ctx,STAMPS[3],128,{inked:true});drawStampFace(b.ctx,STAMPS[3],128,{inked:true});
 assert.deepEqual(a.calls,b.calls);
});

test('the press keeps its volume, anticipates, lands with a squash and settles at rest',()=>{
 const P=STAMP_MOTION.press,end=pressPose(0).end;
 assert.ok(end>1&&end<1.6,`about a second (${end})`);
 let lowest=1,highest=0,impact=null;
 for(let t=0;t<=end+.05;t+=1/60){
  const p=pressPose(t);for(const k of ['y','depth','tip','sy','box'])assert.ok(Number.isFinite(p[k]));
  lowest=Math.min(lowest,p.sy);highest=Math.max(highest,p.y);
  if(p.inked&&impact===null)impact=t;
 }
 assert.ok(highest>=P.rise*.95,'it lifts before it presses');
 assert.ok(Math.abs(lowest-P.squash)<.01,'squashes on impact');
 assert.ok(P.anticipation/(P.drop+P.impact)>=.3&&P.anticipation/(P.drop+P.impact)<=.5,'anticipation 30-50% of the action');
 const rest=pressPose(end+.01);assert.deepEqual([rest.y,rest.depth,rest.tip,rest.sy,rest.box].map(v=>+v.toFixed(6)),[0,0,0,1,1]);
 assert.ok(Math.abs(impact-(P.anticipation+P.drop))<1/60+1e-9,'the face inks on impact');
});

test('the stations: a few shared meshes each, a glow nearby, and a press that settles to collected',()=>{
 const canvases=[];
 const makeCanvas=()=>{const c={width:0,height:0,ctx:recorder().ctx,getContext(){return this.ctx;}};canvases.push(c);return c;};
 const few=STAMPS.slice(0,4);
 const built=buildStampMarkers(THREE,few,{groundHeight:(x,z)=>.25,makeCanvas});
 assert.equal(built.group.children.length,few.length);assert.equal(canvases.length,few.length,'one canvas each');
 const geometries=new Set(),materials=new Set();
 for(const root of built.group.children){
  let meshes=0;root.traverse(o=>{if(o.isMesh){meshes++;geometries.add(o.geometry);[].concat(o.material).forEach(m=>materials.add(m));}});
  assert.ok(meshes<=20,`${meshes} meshes`);assert.equal(root.position.y,.25,'stands on the ground it is given');
  const box=new THREE.Box3().setFromObject(root);assert.ok(box.max.y-.25>1&&box.max.y-.25<1.8,'a stand about 1.1 m with the disc above');
 }
 assert.equal(geometries.size,5,'geometry shared');assert.equal(materials.size,4+few.length,'four shared materials and a face each');
 const st=createStampState(),m=built.markers[0],s=few[0];
 const glow=()=>m.face.emissiveIntensity;
 for(let i=0;i<120;i++)built.update(1/60,s.x+30,s.z,st);const far=glow();
 for(let i=0;i<120;i++)built.update(1/60,s.x+4,s.z,st);assert.ok(glow()>far+.2,'brightens within 8 m');
 // Turned toward the player, eased.
 assert.ok(Math.abs(Math.atan2(Math.sin(m.turn.rotation.y-Math.PI/2),Math.cos(m.turn.rotation.y-Math.PI/2)))<.05);
 assert.equal(built.markCollected(s.id),true);assert.equal(built.markCollected(s.id),false);
 let t=0;
 while(m.press&&t<3){built.update(1/60,s.x+1,s.z,st);t+=1/60;
  const v=m.disc.scale.x*m.disc.scale.y*m.disc.scale.z;assert.ok(Math.abs(v-1)<.01,`volume kept (${v})`);
  const b=m.boxPivot.scale;assert.ok(Math.abs(b.x*b.y*b.z-1)<.01);}
 assert.ok(t>1&&t<2,`the press plays and ends (${t.toFixed(2)} s)`);
 assert.deepEqual(m.disc.scale.toArray(),[1,1,1]);
 for(let i=0;i<180;i++)built.update(1/60,s.x+1,s.z,st);
 assert.ok(glow()<.15,'a quiet collected glow');
 // A stamp already on the card shows as collected without a press; far stations are not drawn.
 collectStamp(st,few[1].id);built.update(1/60,few[1].x,few[1].z,st);
 assert.equal(built.markers[1].collected,true);assert.equal(built.markers[1].press,null);
 built.update(1/60,5000,5000,st);assert.ok(built.group.children.every(r=>!r.visible));
 // Reduced motion: no float and no press.
 const calm=buildStampMarkers(THREE,few,{makeCanvas,reducedMotion:()=>true});
 const y0=(calm.update(.5,0,0,null),calm.markers[2].turn.position.y);calm.update(1.3,0,0,null);
 assert.equal(calm.markers[2].turn.position.y,y0);calm.markCollected(few[2].id);assert.equal(calm.markers[2].press,null);
 built.dispose();calm.dispose();
});
